import { execFile } from 'node:child_process';
import { access, mkdir, readFile, writeFile } from 'node:fs/promises';
import { Data, Effect } from 'effect';
import type { Exit } from 'effect';
import { homedir } from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';

import { isRecord, parseJsonRecord } from '@/lib/primitives.js';
import type { JsonRecord } from '@/lib/primitives.js';

// oxlint-disable-next-line strict-void-return -- unused ChildProcess return.
const execFileAsync = promisify(execFile);

export const getCacheDir = (): string => {
  const xdg = process.env.XDG_CACHE_HOME?.trim();
  if (xdg !== undefined && xdg !== '') {
    return xdg;
  }
  return path.join(homedir(), '.cache');
};

export const getMaestriaCacheDir = (): string => path.join(getCacheDir(), 'maestria');

export const getVersionCacheFile = (): string => path.join(getMaestriaCacheDir(), 'versions.json');

export class CommandError extends Data.TaggedError('CommandError')<{
  readonly command: string;
  readonly message: string;
}> {}

const MAX_FAILURE_DETAIL = 1000;

const readFailureField = (error: unknown, field: string): string => {
  if (typeof error !== 'object' || error === null) {
    return '';
  }
  const value: unknown = Reflect.get(error, field);
  return typeof value === 'string' ? value.trim() : '';
};

/**
 * Timeout kills carry no stderr, so attached child output is used when present.
 */
const describeRunFailure = (timeoutMs: number, error: unknown): string => {
  const stderr = readFailureField(error, 'stderr');
  const stdout = readFailureField(error, 'stdout');
  const detail = (stderr === '' ? stdout : stderr)
    .split('\n')
    // Bundled host CLIs print their internal stack frames; they bury the actual error.
    .filter((line) => !/^\s+at\s/u.test(line))
    .join('\n')
    .trim()
    .slice(0, MAX_FAILURE_DETAIL);
  const suffix = detail === '' ? '' : `: ${detail}`;
  if (typeof error === 'object' && error !== null) {
    const record = error as { code?: unknown; killed?: unknown; signal?: unknown };
    if (record.killed === true) {
      const signal = typeof record.signal === 'string' ? record.signal : 'SIGTERM';
      return `Command timed out after ${timeoutMs}ms (${signal})${suffix}`;
    }
    if (typeof record.code === 'number') {
      return `Command failed with exit code ${record.code}${suffix}`;
    }
  }
  const fallback = error instanceof Error ? error.message : String(error);
  return suffix === '' ? fallback : `${fallback}${suffix}`;
};

export const run = (
  cmd: string,
  args: string[],
  timeoutMs = 30_000,
  cwd?: string,
): Effect.Effect<string, CommandError> =>
  Effect.tryPromise({
    catch: (error) =>
      new CommandError({
        command: `${cmd} ${args.join(' ')}`,
        message: describeRunFailure(timeoutMs, error),
      }),
    try: async (signal) => {
      const { stdout } = await execFileAsync(cmd, args, {
        cwd,
        encoding: 'utf-8',
        signal,
        timeout: timeoutMs,
      });
      return stdout.trim();
    },
  });

export const readTextFile = (filePath: string): Effect.Effect<string, CommandError> =>
  Effect.tryPromise({
    catch: (error) =>
      new CommandError({
        command: `read ${filePath}`,
        message: String(error),
      }),
    try: async () => await readFile(filePath, 'utf-8'),
  });

export const fileExists = (filePath: string): Effect.Effect<boolean> =>
  Effect.tryPromise(async () => {
    await access(filePath);
    return true;
  }).pipe(Effect.catchEager(() => Effect.succeed(false)));

export const commandExists = (cmd: string): Effect.Effect<boolean> =>
  run('which', [cmd]).pipe(
    Effect.map((out: string) => out.length > 0),
    Effect.catchEager(() => Effect.succeed(false)),
  );

const forgetWhenDone = async <A, E>(
  runs: Map<string, Promise<Exit.Exit<A, E>>>,
  key: string,
  started: Promise<Exit.Exit<A, E>>,
): Promise<void> => {
  await started;
  if (runs.get(key) === started) {
    runs.delete(key);
  }
};

/**
 * Runs `effect` once per `key` and hands every caller the same result. With
 * `untilDone`, the key is forgotten once the run ends, so only concurrent callers share it.
 */
export const shareRun = <A, E>(
  runs: Map<string, Promise<Exit.Exit<A, E>>>,
  key: string,
  effect: Effect.Effect<A, E>,
  { untilDone = false }: { untilDone?: boolean } = {},
): Effect.Effect<A, E> =>
  Effect.suspend(() => {
    let pending = runs.get(key);
    if (pending === undefined) {
      pending = Effect.runPromiseExit(effect);
      runs.set(key, pending);
      if (untilDone) {
        void forgetWhenDone(runs, key, pending);
      }
    }
    const result = pending;
    return Effect.flatten(Effect.promise(async () => await result));
  });

const latestVersions = new Map<string, Promise<Exit.Exit<string>>>();
let versionCacheWrites: Promise<void> = Promise.resolve();

const readVersionCache = async (): Promise<JsonRecord> => {
  try {
    return parseJsonRecord(await readFile(getVersionCacheFile(), 'utf-8')) ?? {};
  } catch {
    return {};
  }
};

/** Writes run one at a time so concurrent lookups cannot drop each other's entries. */
const editVersionCache = (
  edit: (cache: JsonRecord) => JsonRecord | undefined,
): Effect.Effect<void> =>
  Effect.promise(async () => {
    const previous = versionCacheWrites;
    versionCacheWrites = (async () => {
      await previous;
      const next = edit(await readVersionCache());
      if (next === undefined) {
        return;
      }
      try {
        await mkdir(getMaestriaCacheDir(), { recursive: true });
        await writeFile(getVersionCacheFile(), JSON.stringify(next));
      } catch {
        // The cache is only an offline fallback; a failed write loses nothing else.
      }
    })();
    await versionCacheWrites;
  });

const cachedVersion = (pkg: string): Effect.Effect<string> =>
  Effect.promise(async () => {
    const cache = await readVersionCache();
    const entry = cache[pkg];
    return isRecord(entry) && typeof entry.version === 'string' ? entry.version : '';
  });

/** The registry's latest version, shared by every caller until an update invalidates it. */
export const npmViewVersion = (pkg: string): Effect.Effect<string> =>
  shareRun(
    latestVersions,
    pkg,
    Effect.gen(function* npmViewVersionEffect() {
      const version = yield* run('npm', ['view', pkg, 'version'], 5000).pipe(
        Effect.catchEager(() => Effect.succeed('')),
      );
      if (version === '') {
        return yield* cachedVersion(pkg);
      }
      yield* editVersionCache((cache) => ({ ...cache, [pkg]: { version } }));
      return version;
    }),
  );

export const invalidateVersionCache = (pkg: string): Effect.Effect<void> =>
  Effect.suspend(() => {
    latestVersions.delete(pkg);
    return editVersionCache((cache) => {
      const { [pkg]: removed, ...rest } = cache;
      return removed === undefined ? undefined : rest;
    });
  });
