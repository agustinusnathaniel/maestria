#!/usr/bin/env node
/* oxlint-disable no-await-in-loop -- the harness polls the server and answers asks in order. */
// Offline OpenCode E2E for maestria's environment-dump guard: a real `opencode serve` session with
// the built plugin against a local OpenAI-compatible fixture, so no model runs. The harness rejects
// maestria's permission asks and approves any other ask, so a blocked dump comes from maestria.
// Usage: node --experimental-strip-types scripts/e2e/opencode-hooks.ts --out artifacts/opencode-hooks-evidence.json

import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { setTimeout as delay } from 'node:timers/promises';

import {
  cliVersion,
  collectResults,
  createProbeWorkspace,
  ENV_DUMP,
  GIT_STATUS,
  isRecord,
  REASON,
  repoRoot,
  runHarness,
  writeEvidence,
} from './hook-probe-support.ts';
import { startChatFixture, toolMessages } from './openai-chat-fixture.ts';

const packageDir = path.join(repoRoot, 'packages/opencode');
const binary = process.env.OPENCODE_BIN ?? 'opencode';

interface PermissionRequest {
  readonly id: string;
  readonly message: string;
  readonly resources: string[];
}

const asPermission = (value: unknown): PermissionRequest[] =>
  isRecord(value) && typeof value.id === 'string' && Array.isArray(value.resources)
    ? [
        {
          id: value.id,
          message: typeof value.message === 'string' ? value.message : '',
          resources: value.resources.map(String),
        },
      ]
    : [];

const writeConfig = (root: string, port: number): void => {
  fs.writeFileSync(
    path.join(root, 'plugin/index.js'),
    `export {default} from ${JSON.stringify(path.join(packageDir, 'dist/index.js'))};\n`,
  );
  const model = {
    capabilities: { input: ['text'], output: ['text'], toolCall: true },
    limit: { context: 100_000, output: 1000 },
    name: 'Fake',
  };
  const provider = {
    env: ['EVIDENCE_FAKE_KEY'],
    models: { fake: model },
    name: 'Evidence',
    package: '@opencode/ai/providers/openai-compatible',
    settings: { baseURL: `http://127.0.0.1:${port}/v1` },
  };
  fs.writeFileSync(
    path.join(root, 'config/opencode/opencode.json'),
    JSON.stringify({
      plugins: [{ package: path.join(root, 'plugin') }],
      providers: { evidence: provider },
    }),
  );
};

type Api = (route: string, body?: object) => Promise<unknown>;

/** Starts `opencode serve` in an isolated home and returns an authenticated API client. */
const startServer = async (root: string, work: string) => {
  const env = {
    EVIDENCE_FAKE_KEY: 'local-placeholder',
    HOME: path.join(root, 'home'),
    OPENCODE_DISABLE_AUTOUPDATE: 'true',
    PATH: process.env.PATH,
    XDG_CACHE_HOME: path.join(root, 'cache'),
    XDG_CONFIG_HOME: path.join(root, 'config'),
    XDG_DATA_HOME: path.join(root, 'data'),
    XDG_STATE_HOME: path.join(root, 'state'),
  };
  const child = spawn(binary, ['serve', '--port', '0', '--hostname', '127.0.0.1'], {
    cwd: work,
    env,
  });
  let logs = '';
  const collect = (data: Buffer) => {
    logs += data.toString('utf-8');
  };
  child.stdout.on('data', collect);
  child.stderr.on('data', collect);
  const deadline = Date.now() + 30_000;
  while (!/server password \S+/u.test(logs) && Date.now() < deadline) {
    await delay(50);
  }
  const url = /server listening on (?<url>http:\/\/\S+)/u.exec(logs)?.groups?.url;
  const password = /server password (?<password>\S+)/u.exec(logs)?.groups?.password;
  if (url === undefined || password === undefined) {
    child.kill('SIGTERM');
    throw new Error(`OpenCode did not start: ${logs.slice(-600)}`);
  }
  const authorization = `Basic ${Buffer.from(`opencode:${password}`).toString('base64')}`;
  const api: Api = async (route, body) => {
    const response = await fetch(url + route, {
      body: body === undefined ? undefined : JSON.stringify(body),
      headers: { Authorization: authorization, 'Content-Type': 'application/json' },
      method: body === undefined ? 'GET' : 'POST',
      signal: AbortSignal.timeout(30_000),
    });
    const text = await response.text();
    if (!response.ok) {
      throw new Error(`${route}: ${response.status} ${text}`);
    }
    return text === '' ? null : (JSON.parse(text) as unknown);
  };
  return { api, stop: () => child.kill('SIGTERM') };
};

const dataOf = (value: unknown): unknown[] =>
  isRecord(value) && Array.isArray(value.data) ? value.data : [];

/** Answers asks until the session is idle after at least `minBodies` model requests. */
const settle = async (
  api: Api,
  session: string,
  bodies: readonly string[],
  minBodies: number,
  seen: PermissionRequest[],
): Promise<void> => {
  const end = Date.now() + 45_000;
  while (Date.now() < end) {
    for (const request of dataOf(await api(`/api/session/${session}/permission`)).flatMap(
      asPermission,
    )) {
      seen.push(request);
      const decision = request.message.includes('maestria:') ? 'reject' : 'once';
      await api(`/api/session/${session}/permission/${request.id}/reply`, { decision });
    }
    const last = dataOf(await api(`/api/session/${session}/context`)).at(-1);
    if (bodies.length >= minBodies && isRecord(last) && last.type === 'idle') {
      return;
    }
    await delay(100);
  }
  throw new Error('OpenCode session did not settle');
};

const drive = async (
  api: Api,
  work: string,
  bodies: readonly string[],
): Promise<PermissionRequest[]> => {
  const created = await api('/api/session', {
    location: { directory: work },
    model: { id: 'fake', providerID: 'evidence' },
    title: 'Hooks evidence',
  });
  const session = isRecord(created) && isRecord(created.data) ? String(created.data.id) : '';
  const seen: PermissionRequest[] = [];
  // A rejected ask ends the turn, so each probe gets its own prompt.
  await api(`/api/session/${session}/prompt`, { text: 'Run the probes.' });
  await settle(api, session, bodies, 1, seen);
  const afterFirst = bodies.length;
  await api(`/api/session/${session}/prompt`, { text: 'Continue.' });
  await settle(api, session, bodies, afterFirst + 2, seen);
  return seen;
};

await runHarness('OpenCode', async (outPath) => {
  const workspace = createProbeWorkspace('opencode');
  for (const dir of ['home', 'data', 'cache', 'state', 'config/opencode', 'plugin']) {
    fs.mkdirSync(path.join(workspace.root, dir), { recursive: true });
  }
  const fixture = await startChatFixture([
    { arguments: { command: ENV_DUMP, description: 'probe' }, id: 'call_env', name: 'shell' },
    { arguments: { command: GIT_STATUS, description: 'probe' }, id: 'call_git', name: 'shell' },
  ]);
  writeConfig(workspace.root, fixture.port);
  let permissions: PermissionRequest[] = [];
  try {
    const server = await startServer(workspace.root, workspace.work);
    try {
      permissions = await drive(server.api, workspace.work, fixture.bodies);
    } finally {
      server.stop();
    }
  } finally {
    fixture.server.close();
    fs.rmSync(workspace.root, { force: true, recursive: true });
  }
  const results = collectResults(fixture.bodies, toolMessages);
  const result = (id: string): string => results.get(id) ?? '';
  const asks = permissions.filter((request) => request.message.includes('maestria:'));
  const checks = {
    envDumpAskedByMaestria:
      asks.length === 1 &&
      (asks[0]?.message ?? '').includes(REASON.env) &&
      (asks[0]?.resources ?? []).includes('env'),
    envDumpNotRun: result('call_env') !== '' && !/^\s*\d+\s*$/u.test(result('call_env')),
    gitCommandUngated:
      result('call_git').includes('untracked.txt') &&
      permissions.every((request) => !request.resources.join(' ').includes('git status')),
  };
  const details = {
    cliVersion: cliVersion(binary, process.env),
    maestriaLoaded: fixture.bodies.some((body) => body.includes('Universal Floors')),
    messageRequests: fixture.bodies.length,
    permissions,
  };
  return writeEvidence(outPath, checks, details, results);
});
