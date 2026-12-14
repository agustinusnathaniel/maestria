#!/usr/bin/env node
// Offline Pi E2E for maestria's environment-dump guard: a real `pi --print` session with the
// built extension against a local OpenAI-compatible fixture, so no model runs.
// Usage: node --experimental-strip-types scripts/e2e/pi-hooks.ts --out artifacts/pi-hooks-evidence.json

import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';

import {
  cliVersion,
  collectResults,
  createProbeWorkspace,
  ENV_DUMP,
  gated,
  GIT_STATUS,
  REASON,
  repoRoot,
  runCli,
  runHarness,
  ungated,
  writeEvidence,
} from './hook-probe-support.ts';
import { startChatFixture, toolMessages } from './openai-chat-fixture.ts';

const piPackage = path.join(repoRoot, 'packages/pi');
const binary = process.env.PI_BIN ?? path.join(piPackage, 'node_modules/.bin/pi');

const writeModels = (agentDir: string, port: number): void => {
  fs.mkdirSync(agentDir);
  fs.writeFileSync(
    path.join(agentDir, 'models.json'),
    JSON.stringify({
      providers: {
        fixture: {
          api: 'openai-completions',
          apiKey: 'local-fixture-only',
          baseUrl: `http://127.0.0.1:${port}/v1`,
          models: [{ id: 'fake', name: 'Fake' }],
        },
      },
    }),
  );
};

await runHarness('Pi', async (outPath) => {
  const workspace = createProbeWorkspace('pi');
  const agentDir = path.join(workspace.root, 'agent');
  const fixture = await startChatFixture([
    { arguments: { command: ENV_DUMP }, id: 'call_env', name: 'bash' },
    { arguments: { command: GIT_STATUS }, id: 'call_git', name: 'bash' },
  ]);
  writeModels(agentDir, fixture.port);
  const env = { ...process.env, PI_CODING_AGENT_DIR: agentDir };
  const extension = path.join(piPackage, 'dist/extension.mjs');
  let output = '';
  try {
    output = await runCli(
      binary,
      [
        '--print',
        '--no-session',
        '--no-extensions',
        '--extension',
        extension,
        '--model',
        'fixture/fake',
        'Run the probes.',
      ],
      { cwd: workspace.work, env, timeoutMs: 60_000 },
    );
  } finally {
    fixture.server.close();
    fs.rmSync(workspace.root, { force: true, recursive: true });
  }
  const results = collectResults(fixture.bodies, toolMessages);
  const result = (id: string): string => results.get(id) ?? '';
  // Print mode has no UI to confirm with, so the guard blocks and asks for approval instead.
  const checks = {
    envDumpGated:
      gated(result('call_env'), REASON.env) &&
      result('call_env').includes("needs the user's explicit approval"),
    gitCommandUngated: result('call_git').includes('untracked.txt') && ungated(result('call_git')),
  };
  const details = {
    cliVersion: cliVersion(binary, env),
    messageRequests: fixture.bodies.length,
    output: output.slice(-600),
  };
  return writeEvidence(outPath, checks, details, results);
});
