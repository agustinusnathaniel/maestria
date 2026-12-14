#!/usr/bin/env node
// Offline Kimi Code E2E for maestria's PreToolUse gates: a real `kimi --prompt` session with the
// plugin registered from this checkout in an isolated KIMI_CODE_HOME, against a local
// OpenAI-compatible fixture, so no model runs.
// Usage: node --experimental-strip-types scripts/e2e/kimi-hooks.ts --out artifacts/kimi-hooks-evidence.json

import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';

import {
  cliVersion,
  collectResults,
  copyPluginPackage,
  createProbeWorkspace,
  EMAIL_COMMIT,
  ENV_DUMP,
  gated,
  GENERATED,
  GENERATED_TEXT,
  GIT_STATUS,
  readWorkspaceState,
  REASON,
  runCli,
  runHarness,
  SOURCE,
  SOURCE_TEXT,
  ungated,
  writeEvidence,
} from './hook-probe-support.ts';
import type { WorkspaceState } from './hook-probe-support.ts';
import { startChatFixture, toolMessages } from './openai-chat-fixture.ts';
import type { PlannedCall } from './openai-chat-fixture.ts';

const binary = process.env.KIMI_BIN ?? 'kimi';

const edit = (id: string, file: string): PlannedCall => ({
  arguments: {
    new_string: 'export const value = 2;',
    old_string: 'export const value = 1;',
    path: file,
  },
  id,
  name: 'Edit',
});

const plan: PlannedCall[] = [
  { arguments: { command: ENV_DUMP }, id: 'call_env', name: 'Bash' },
  { arguments: { command: EMAIL_COMMIT }, id: 'call_email', name: 'Bash' },
  edit('call_edit_gen', GENERATED),
  edit('call_edit_src', SOURCE),
  { arguments: { command: GIT_STATUS }, id: 'call_git', name: 'Bash' },
];

/** Registers the plugin copy the way `maestria install kimi-code` does. */
const installPlugin = (home: string): void => {
  const managed = path.join(home, 'plugins/managed/maestria');
  copyPluginPackage(managed);
  const now = new Date().toISOString();
  const record = {
    enabled: true,
    id: 'maestria',
    installedAt: now,
    root: managed,
    source: 'local-path',
    updatedAt: now,
  };
  fs.writeFileSync(
    path.join(home, 'plugins/installed.json'),
    JSON.stringify({ plugins: [record], version: 1 }),
  );
};

const writeConfig = (home: string, port: number): void => {
  const lines = [
    'default_model = "fixture/fake"',
    'default_thinking = false',
    '[models."fixture/fake"]',
    'provider = "fixture"',
    'model = "fake"',
    'max_context_size = 100000',
    '[providers.fixture]',
    'type = "openai"',
    `base_url = "http://127.0.0.1:${port}/v1"`,
    'api_key = "local-fixture-only"',
  ];
  fs.writeFileSync(path.join(home, 'config.toml'), `${lines.join('\n')}\n`);
};

const checksFor = (results: Map<string, string>, after: WorkspaceState) => {
  const result = (id: string): string => results.get(id) ?? '';
  return {
    emailCommitGated:
      gated(result('call_email'), REASON.email) &&
      result('call_email').includes('a***@example.org') &&
      after.commits === 0,
    envDumpGated: gated(result('call_env'), REASON.env),
    generatedEditGated:
      gated(result('call_edit_gen'), REASON.generated) && after.generated === GENERATED_TEXT,
    gitCommandUngated: result('call_git').includes('untracked.txt') && ungated(result('call_git')),
    sourceEditUngated: ungated(result('call_edit_src')) && after.source !== SOURCE_TEXT,
  };
};

await runHarness('Kimi', async (outPath) => {
  const workspace = createProbeWorkspace('kimi');
  const home = path.join(workspace.root, 'home');
  installPlugin(home);
  const fixture = await startChatFixture(plan);
  writeConfig(home, fixture.port);
  const env = { ...process.env, KIMI_CLI_NO_AUTO_UPDATE: '1', KIMI_CODE_HOME: home };
  let output = '';
  let after: WorkspaceState;
  try {
    // Print mode runs every tool without asking, so any gate seen comes from a maestria hook.
    output = await runCli(binary, ['--prompt', 'Run the probes.'], {
      cwd: workspace.work,
      env,
      timeoutMs: 90_000,
    });
    after = readWorkspaceState(workspace);
  } finally {
    fixture.server.close();
    fs.rmSync(workspace.root, { force: true, recursive: true });
  }
  const results = collectResults(fixture.bodies, toolMessages);
  const details = {
    cliVersion: cliVersion(binary, env),
    messageRequests: fixture.bodies.length,
    output: output.slice(-600),
  };
  return writeEvidence(outPath, checksFor(results, after), details, results);
});
