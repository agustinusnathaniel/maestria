export type Verdict = 'allow' | 'ask' | 'block';

export interface Decision {
  readonly reason: string;
  readonly verdict: Verdict;
}

export interface ShellContext {
  /** Text of a file named in the command, relative to the session cwd; undefined when unreadable. */
  readonly readFile?: (file: string) => string | undefined;
}

export const ALLOW: Decision = { reason: '', verdict: 'allow' };

export const ask = (reason: string): Decision => ({ reason, verdict: 'ask' });
