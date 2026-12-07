import type { Decision } from './types.js';
import { ALLOW, ask } from './types.js';
import { ASSIGNMENT, basename, commandTexts, hasLong, splitCommands } from './shell.js';

const SHELL_KEYWORDS = new Set([
  '!',
  '{',
  '}',
  'do',
  'elif',
  'else',
  'if',
  'then',
  'until',
  'while',
]);
const PREFIX_COMMANDS = new Set(['builtin', 'command', 'exec', 'nohup', 'time']);
const ELEVATORS = new Set(['doas', 'sudo']);
const SUDO_VALUED = new Set(['-C', '-D', '-g', '-h', '-p', '-R', '-r', '-T', '-t', '-U', '-u']);
const REDIRECTION = /^(?:\d+|&)?(?:<<<|<<-?|>>|>\||<>|>&|<&|>|<)/u;
const PROC_ENVIRON =
  /^<?\/proc\/(?:self|thread-self|\d+|\$\$|\$\{?[A-Za-z_]\w*\}?)\/(?:task\/\d+\/)?environ$/u;
/** Prefixes such as dd's `if=` that attach a file path to a single word. */
const ATTACHED_PATH = /^[A-Za-z_][A-Za-z0-9_-]*=/u;

/** Commands that name a file without printing its contents. */
const NOT_READING = new Set(['[', 'echo', 'ls', 'printf', 'stat', 'test']);

/** Words of a simple command without redirections and a trailing comment. */
const commandWords = (words: readonly string[]): string[] => {
  const result: string[] = [];
  for (let index = 0; index < words.length; index += 1) {
    const word = words[index];
    if (word.startsWith('#')) {
      break;
    }
    // A redirection attached to a word, as in `env>out.txt`, ends that word.
    const attached = /^(?<head>[^<>]*[^<>\d&])[<>]/u.exec(word)?.groups?.head;
    const redirect = REDIRECTION.exec(word);
    if (attached !== undefined) {
      result.push(attached);
    } else if (redirect === null) {
      result.push(word);
    } else if (redirect[0] === word) {
      index += 1;
    }
  }
  return result;
};

/** Drop keywords, assignments, and wrappers that run the next word, such as `sudo` or `exec`. */
const unwrap = (words: readonly string[], start = 0): number => {
  let index = start;
  while (index < words.length) {
    const word = words[index];
    if (SHELL_KEYWORDS.has(word) || ASSIGNMENT.test(word)) {
      index += 1;
    } else if (ELEVATORS.has(basename(word)) || PREFIX_COMMANDS.has(word)) {
      if (word === 'command' && ['-v', '-V'].includes(words[index + 1])) {
        return words.length;
      }
      index += 1;
      while (index < words.length && words[index].startsWith('-') && words[index] !== '--') {
        index += SUDO_VALUED.has(words[index]) || words[index] === '-a' ? 2 : 1;
      }
      if (words[index] === '--') {
        index += 1;
      }
    } else {
      break;
    }
  }
  return index;
};

const ENV_VALUED = new Set(['-C', '-u', '--chdir', '--unset']);
const SPLIT_PREFIX = '--split-string=';

const splitStringPayload = (
  arg: string,
  args: readonly string[],
  index: number,
): { readonly next: number; readonly payload: string } | undefined => {
  if (arg === '--split-string') {
    const payload = args[index + 1];
    return payload === undefined ? undefined : { next: index + 2, payload };
  }
  if (arg.startsWith(SPLIT_PREFIX)) {
    return { next: index + 1, payload: arg.slice(SPLIT_PREFIX.length) };
  }
  return undefined;
};

const shortSplitPayload = (
  short: string,
  valueAt: number,
  args: readonly string[],
  index: number,
): { readonly next: number; readonly payload: string } | undefined => {
  if (valueAt === short.length - 1) {
    const payload = args[index + 1];
    return payload === undefined ? undefined : { next: index + 2, payload };
  }
  return { next: index + 1, payload: short.slice(valueAt + 1) };
};

type EnvNext =
  | number
  | 'dump'
  | undefined
  | { readonly empty: boolean; readonly payloads: readonly string[] };

const marksEmpty = (arg: string, flags: string): boolean =>
  arg === '-' || arg === '--ignore-environment' || flags.includes('i');

const valuedAdvance = (arg: string, short: string, valueAt: number): number => {
  if (ENV_VALUED.has(arg)) {
    return 2;
  }
  if (valueAt !== -1 && valueAt === short.length - 1) {
    return 2;
  }
  return 1;
};

/**
 * The command `env` runs after its options and assignments, or `'dump'` when it runs none and
 * prints the inherited environment. `-i` starts from an empty environment, and `-S` runs a command.
 */
const envCommand = (args: readonly string[], start: number): EnvNext => {
  let empty = false;
  let index = start;
  let options = true;
  const sPayloads: string[] = [];
  while (index < args.length) {
    const arg = args[index];
    if (options && arg === '--') {
      options = false;
      index += 1;
    } else if (options && arg.startsWith('-')) {
      if (['--help', '--version'].includes(arg)) {
        return undefined;
      }
      if (arg.startsWith('--split-string')) {
        const parsed = splitStringPayload(arg, args, index);
        if (parsed === undefined) {
          return undefined;
        }
        sPayloads.push(parsed.payload);
        index = parsed.next;
        continue;
      }
      const short = arg.startsWith('--') ? '' : arg.slice(1);
      const valueAt = short.search(/[CuS]/u);
      const flags = valueAt === -1 ? short : short.slice(0, valueAt + 1);
      if (marksEmpty(arg, flags)) {
        empty = true;
      }
      if (flags.includes('S')) {
        const parsed = shortSplitPayload(short, valueAt, args, index);
        if (parsed === undefined) {
          return undefined;
        }
        sPayloads.push(parsed.payload);
        index = parsed.next;
        continue;
      }
      index += valuedAdvance(arg, short, valueAt);
    } else if (ASSIGNMENT.test(arg)) {
      index += 1;
    } else if (sPayloads.length > 0) {
      break;
    } else {
      return index;
    }
  }
  if (sPayloads.length > 0) {
    return { empty, payloads: sPayloads };
  }
  return empty ? undefined : 'dump';
};

const procEnvironDump = (raw: readonly string[]): string | undefined => {
  const proc = raw.find((word) => PROC_ENVIRON.test(word.replace(ATTACHED_PATH, '')));
  return proc === undefined ? undefined : `reading ${proc.replace(/^</u, '')}`;
};

const variableListingDump = (
  head: string,
  options: readonly string[],
  names: readonly string[],
): string | undefined => {
  if (names.length > 0) {
    return undefined;
  }
  if (options.length === 0) {
    return `${head} without arguments`;
  }
  return `${head} ${options.join(' ')} without names`;
};

const builtinDump = (
  head: string,
  args: readonly string[],
  options: readonly string[],
  names: readonly string[],
): string | undefined => {
  if (head === 'printenv') {
    if (names.length === 0 && !hasLong(options, '--help', '--version')) {
      return 'printenv without a variable name';
    }
    return undefined;
  }
  if (head === 'set') {
    return args.length === 0 ? 'set without arguments' : undefined;
  }
  if (head === 'export') {
    return args.every((arg) => arg === '-p') ? ['export', ...args].join(' ') : undefined;
  }
  if (head === 'declare' || head === 'typeset' || head === 'readonly') {
    return variableListingDump(head, options, names);
  }
  return undefined;
};

/** What a simple command dumps from the environment, or undefined when it reads none of it. */
const environmentDump = (raw: readonly string[]): string | undefined => {
  const words = commandWords(raw);
  let start = unwrap(words);
  if (start >= words.length) {
    return undefined;
  }
  if (!NOT_READING.has(basename(words[start]))) {
    const proc = procEnvironDump(raw);
    if (proc !== undefined) {
      return proc;
    }
  }
  while (basename(words[start]) === 'env') {
    const next = envCommand(words, start + 1);
    if (next === 'dump') {
      return 'env without a command';
    }
    if (typeof next === 'object') {
      if (next.empty) {
        return undefined;
      }
      for (const payload of next.payloads) {
        for (const payloadWords of splitCommands(payload)) {
          const inner = environmentDump(payloadWords);
          if (inner !== undefined) {
            return `env -S ${payload} runs ${inner}`;
          }
        }
      }
      return undefined;
    }
    start = next === undefined ? words.length : unwrap(words, next);
    if (start >= words.length) {
      return undefined;
    }
  }
  const head = basename(words[start]);
  const args = words.slice(start + 1);
  const options = args.filter((arg) => arg.startsWith('-'));
  const names = args.filter((arg) => !arg.startsWith('-'));
  return builtinDump(head, args, options, names);
};

/**
 * Ask before a shell command prints the whole environment, which puts every secret in it into the
 * transcript: `env` or `printenv` alone, `env -S` running a dump, `set`/`export`/`declare`/
 * `typeset`/`readonly` without names, or reading `/proc/<pid>/environ`, anywhere in a pipeline,
 * list, subshell, or substitution.
 */
export const classifyEnvDump = (command: string): Decision => {
  for (const text of commandTexts(command)) {
    for (const words of splitCommands(text)) {
      const dump = environmentDump(words);
      if (dump !== undefined) {
        return ask(
          `${dump} prints the whole environment, secrets included, into the transcript; read the one variable by name (printenv NAME), and for a secret check presence only ([ -n "$NAME" ] && echo set)`,
        );
      }
    }
  }
  return ALLOW;
};
