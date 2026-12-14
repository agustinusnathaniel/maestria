import { describe, expect, it } from 'vite-plus/test';

import {
  classifyEmailScan,
  classifyEnvDump,
  classifyGeneratedEdit,
  editTargets,
  findEmails,
  generatedMarker,
} from '@/index.js';
import type { ShellContext } from '@/index.js';

const on = (files: Record<string, string> = {}): ShellContext => ({
  readFile: (file) => files[file],
});

describe('environment dump guard', () => {
  it.each([
    'env',
    'printenv',
    'printenv -0',
    'env | grep TOKEN',
    'env > out.txt',
    'env>out.txt',
    'printenv>>out.txt',
    'set>out.txt',
    'env 2>/dev/null',
    'env -u HOME',
    'env -uSSH_AUTH_SOCK',
    'env -uignored',
    'sudo printenv',
    'sudo -u root env',
    '/usr/bin/env',
    'FOO=1 env',
    'env FOO=1 printenv',
    'exec env',
    'echo "$(env)"',
    'echo `printenv`',
    'echo "`env`"',
    'diff <(env) saved.txt',
    '(set -o posix; set)',
    '{ env; }',
    'if true; then env; fi',
    'npm test && printenv',
    'set',
    'set | sort',
    'export',
    'export -p',
    'declare -x',
    'declare -p',
    'declare -px',
    'typeset -x',
    'cat /proc/self/environ',
    "tr '\\0' '\\n' < /proc/1/environ",
    'dd if=/proc/self/environ 2>/dev/null',
    'strings /proc/$$/environ',
    'cat <<EOF\n$(env)\nEOF',
    'echo "<<EOF"\nenv\nEOF',
    "echo '<<EOF'\nprintenv\nEOF",
    'echo ok # <<EOF\nenv\nEOF',
    "echo ok # '\nenv",
    'echo $(true)#; env',
    'echo \\ #; env',
    'echo \\;#; env',
    'echo \\&#; env',
    'echo `true # comment`; env',
    "echo \"$(cat <<'EOF')\"\n'\nEOF\nenv",
    'echo "$(cat <<EOF)"\n\'\nEOF\nenv',
  ])('asks before an environment dump: %s', (command) => {
    expect(classifyEnvDump(command).verdict).toBe('ask');
  });

  it.each([
    'env FOO=1 node app.js',
    'env -i PATH=/usr/bin make',
    'env -u HOME node app.js',
    'env -uPUBLIC true',
    'env -S "node app.js"',
    'env --help',
    'printenv HOME',
    'printenv HOME PATH',
    'printenv HOME>out.txt',
    'printenv HOME 2>/dev/null',
    'sudo printenv HOME',
    '[ -n "$TOKEN" ] && echo set',
    'set -e',
    'set -euo pipefail',
    'set -o pipefail',
    'set -x',
    'set +e',
    'set -- a b',
    'export FOO=bar',
    'export -n FOO',
    'declare -x FOO=1',
    'declare -p FOO',
    'declare -a list',
    'command -v env',
    'command -v printenv',
    'type env',
    'which printenv',
    'grep printenv file',
    'grep -rn "env" src',
    'echo "run env to list"',
    'echo ok # ; env',
    "echo 'printenv'",
    "echo '$(env)'",
    'echo /proc/self/environ',
    'ls -l /proc/self/environ',
    'test -f /proc/self/environ && echo exists',
    'git commit -m "debug: stop running env and printenv"',
    "git commit -F - <<'EOF'\nfix: avoid dumping the environment\n\nenv\nprintenv\nset\nexport -p\nEOF",
    'cat <<EOF > notes.md\nRun env to list variables.\nenv\nEOF',
    'cat <<\\EOF\nenv\nEOF',
    'echo "$(cat <<\'EOF\')"\nenv\nEOF',
    'echo "$(cat <<EOF)"\nenv\nEOF',
    'git commit -m "$(cat <<\'EOF\'\nUse printenv NAME, not env.\nset\nEOF\n)"',
    'kubectl set env deploy/app FOO=1',
    'pnpm env use --global lts',
    'echo $((1 + 2))',
  ])('allows ordinary use: %s', (command) => {
    expect(classifyEnvDump(command)).toEqual({ reason: '', verdict: 'allow' });
  });

  it('says why and what to read instead', () => {
    const { reason } = classifyEnvDump('env | grep TOKEN');
    expect(reason).toContain('env without a command prints the whole environment');
    expect(reason).toContain('printenv NAME');
    expect(reason).toContain('[ -n "$NAME" ] && echo set');
  });

  it('handles a long chain of env wrappers without exhausting the stack', () => {
    expect(classifyEnvDump(`${'env '.repeat(10_000)}printenv`).verdict).toBe('ask');
  });
});

describe('email scan', () => {
  it('finds addresses and skips noreply ones', () => {
    expect(
      findEmails('ping a.person@example.org, 1+x@users.noreply.github.com, noreply@ci.dev'),
    ).toEqual(['a.person@example.org']);
  });

  it.each([
    'gh pr create --title "Fix" --body "Reported by a.person@example.org"',
    'gh pr edit 12 --body=a.person@example.org',
    'gh pr comment 12 -b "cc a.person@example.org"',
    'gh issue create -t x -b a.person@example.org',
    'gh api repos/o/r/issues/1/comments -f body="a.person@example.org"',
    'git commit -m "Co-authored-by: A <a.person@example.org>"',
    'git commit --message=a.person@example.org',
    'git commit -m"thanks a.person@example.org"',
    'gh pr create -ba.person@example.org',
  ])('asks before publishing an email address: %s', (command) => {
    const decision = classifyEmailScan(command, on());
    expect(decision.verdict).toBe('ask');
    expect(decision.reason).not.toContain('a.person@example.org');
    expect(decision.reason).toContain('a***@example.org');
  });

  it('reads body and message files relative to the session', () => {
    const context = on({ 'body.md': 'Thanks a.person@example.org' });
    expect(classifyEmailScan('gh pr create --body-file body.md', context).verdict).toBe('ask');
    expect(classifyEmailScan('git commit -F body.md', context).verdict).toBe('ask');
    expect(classifyEmailScan('gh pr create -F missing.md', context).verdict).toBe('allow');
  });

  it.each([
    'gh pr view 12 --json author',
    'git commit -m "Signed-off-by: bot <1+bot@users.noreply.github.com>"',
    'git log --author a.person@example.org',
    'echo a.person@example.org',
  ])('ignores commands that publish no PR, issue, or commit text: %s', (command) => {
    expect(classifyEmailScan(command, on()).verdict).toBe('allow');
  });
});

describe('generated-file guard', () => {
  it.each([
    ['// @generated by protoc', '@generated'],
    ['# DO NOT EDIT', 'DO NOT EDIT'],
    [
      '---\nname: x\ndescription: y\n---\n\n<!-- Generated from core. Do not edit directly. -->',
      'Do not edit directly',
    ],
    ['/* Generated by tool */', 'Generated by'],
  ])('finds the marker in the first five lines: %s', (head, marker) => {
    expect(generatedMarker(head)).toBe(marker);
  });

  it('ignores markers past the fifth line', () => {
    expect(generatedMarker('1\n2\n3\n4\n5\n// @generated')).toBeUndefined();
  });

  it('collects edit targets from path fields and apply_patch bodies', () => {
    expect(editTargets({ file_path: 'a.ts' })).toEqual(['a.ts']);
    expect(
      editTargets({
        command:
          '*** Begin Patch\n*** Update File: b.ts\n*** Add File: c.ts\n*** Delete File: d.ts\n',
      }),
    ).toEqual(['b.ts', 'd.ts']);
    expect(editTargets(null)).toEqual([]);
  });

  it('asks before editing a generated file and allows new or ordinary files', () => {
    const heads: Record<string, string> = { 'gen.ts': '// @generated', 'src.ts': 'export {};' };
    const read = (file: string): string | undefined => heads[file];
    expect(classifyGeneratedEdit(['gen.ts'], read).verdict).toBe('ask');
    expect(classifyGeneratedEdit(['src.ts', 'new.ts'], read).verdict).toBe('allow');
  });
});

describe('hook-policy bypass regressions', () => {
  it.each(['env -S env', 'env -S printenv', 'env -Senv'])(
    'asks before an env -S payload that dumps: %s',
    (command) => {
      expect(classifyEnvDump(command).verdict).toBe('ask');
    },
  );

  it.each(['env -i -S env', 'env -S FOO=bar mycmd'])('allows a safe env -S use: %s', (command) => {
    expect(classifyEnvDump(command)).toEqual({ reason: '', verdict: 'allow' });
  });

  it.each([
    'declare',
    'typeset',
    'readonly',
    'readonly -p',
    'declare -a',
    'declare -A',
    'declare -i',
    'declare -r',
    'declare -f',
    'declare -F',
    'typeset -a',
    'readonly -a',
  ])('asks before a bare variable listing: %s', (command) => {
    expect(classifyEnvDump(command).verdict).toBe('ask');
  });

  it.each(['declare FOO=bar', 'readonly FOO=bar', 'readonly -p FOO'])(
    'allows a named variable use: %s',
    (command) => {
      expect(classifyEnvDump(command)).toEqual({ reason: '', verdict: 'allow' });
    },
  );

  it('allows doas-wrapped named variable reads', () => {
    expect(classifyEnvDump('doas printenv HOME')).toEqual({ reason: '', verdict: 'allow' });
  });
});
