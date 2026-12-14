import { basename } from './shell.js';

/** Git options before the subcommand that take a separate value. */
const GIT_VALUED_OPTIONS = new Set([
  '-C',
  '-c',
  '--config-env',
  '--exec-path',
  '--git-dir',
  '--namespace',
  '--super-prefix',
  '--work-tree',
]);

interface GitCommand {
  readonly args: readonly string[];
  readonly subcommand: string;
}

/** The subcommand and its arguments of a `git` invocation, skipping global options. */
export const parseGit = (words: readonly string[]): GitCommand | undefined => {
  if (words.length === 0 || basename(words[0]) !== 'git') {
    return undefined;
  }
  let index = 1;
  while (index < words.length && words[index].startsWith('-')) {
    index += GIT_VALUED_OPTIONS.has(words[index]) ? 2 : 1;
  }
  if (index >= words.length) {
    return undefined;
  }
  return { args: words.slice(index + 1), subcommand: words[index] };
};
