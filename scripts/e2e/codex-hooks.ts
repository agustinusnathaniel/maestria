#!/usr/bin/env node
// Offline Codex E2E for maestria's PreToolUse gates: a real `codex exec` session with the plugin
// staged from this checkout the way `maestria install codex` stages it, in an isolated CODEX_HOME,
// against a local Responses API fixture, so no model runs. Hook trust is bypassed only for this
// isolated home, whose only hooks are ours. `--published-manifest` keeps the package's root
// `$schema`, with which Codex loads no plugin hooks.
// Usage: node --experimental-strip-types scripts/e2e/codex-hooks.ts --out artifacts/codex-hooks-evidence.json

import { spawnSync } from 'node:child_process';
import { once } from 'node:events';
import fs from 'node:fs';
import { createServer } from 'node:http';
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
  isRecord,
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

const binary = process.env.CODEX_BIN ?? 'codex';
const publishedManifest = process.argv.includes('--published-manifest');
// A slug with bundled Codex metadata, so the session offers the real freeform apply_patch tool.
const MODEL = 'gpt-5.5-codex';
const patch = (file: string): string =>
  `*** Begin Patch\n*** Update File: ${file}\n@@\n-export const value = 1;\n+export const value = 2;\n*** End Patch\n`;

type Step =
  | { readonly cmd: string; readonly id: string }
  | { readonly id: string; readonly patch: string };

const plan: Step[] = [
  { cmd: ENV_DUMP, id: 'call_env' },
  { cmd: EMAIL_COMMIT, id: 'call_email' },
  { id: 'call_edit_gen', patch: patch(GENERATED) },
  { id: 'call_edit_src', patch: patch(SOURCE) },
  { cmd: GIT_STATUS, id: 'call_git' },
];

const OUTPUT_TYPES = new Set(['custom_tool_call_output', 'function_call_output']);

const callOutputs = (body: unknown): Map<string, string> =>
  new Map(
    (isRecord(body) && Array.isArray(body.input) ? body.input : [])
      .filter((item: unknown) => isRecord(item) && OUTPUT_TYPES.has(String(item.type)))
      .map((item: Record<string, unknown>): [string, string] => [
        String(item.call_id),
        typeof item.output === 'string' ? item.output : JSON.stringify(item.output),
      ]),
  );

const DONE = {
  content: [{ annotations: [], text: 'Done.', type: 'output_text' }],
  id: 'msg_done',
  role: 'assistant',
  status: 'completed',
  type: 'message',
};

const outputItem = (step: Step | undefined): object => {
  if (step === undefined) {
    return DONE;
  }
  if ('patch' in step) {
    const { id, patch: input } = step;
    return { call_id: id, id: `ctc_${id}`, input, name: 'apply_patch', type: 'custom_tool_call' };
  }
  const args = JSON.stringify({ cmd: step.cmd });
  return {
    arguments: args,
    call_id: step.id,
    id: `fc_${step.id}`,
    name: 'exec_command',
    type: 'function_call',
  };
};

const event = (type: string, data: object): string =>
  `event: ${type}\ndata: ${JSON.stringify({ type, ...data })}\n\n`;

const startFixture = async () => {
  const bodies: string[] = [];
  const server = createServer((request, response) => {
    let raw = '';
    request.on('data', (data: Buffer) => {
      raw += data.toString('utf-8');
    });
    request.on('end', () => {
      if (request.method !== 'POST') {
        response.setHeader('Content-Type', 'application/json');
        response.end(JSON.stringify({ data: [], models: [] }));
        return;
      }
      bodies.push(raw);
      const item = outputItem(plan[callOutputs(JSON.parse(raw)).size]);
      const id = `resp_${bodies.length}`;
      const usage = { input_tokens: 1, output_tokens: 1, total_tokens: 2 };
      response.setHeader('Content-Type', 'text/event-stream');
      response.end(
        event('response.created', { response: { id } }) +
          event('response.output_item.done', { item, output_index: 0 }) +
          event('response.completed', { response: { id, output: [item], usage } }),
      );
    });
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const address = server.address();
  return {
    bodies,
    port: typeof address === 'object' && address !== null ? address.port : 0,
    server,
  };
};

/** Stages the plugin as `maestria install codex` does and installs it through Codex's marketplace. */
const installPlugin = (root: string, env: NodeJS.ProcessEnv): void => {
  const marketplace = path.join(root, 'marketplace');
  const pluginDir = path.join(marketplace, 'plugins/maestria');
  copyPluginPackage(pluginDir);
  if (!publishedManifest) {
    // Mirrors useCodexPluginManifest in apps/maestria-cli/src/lib/codex-manifest.ts.
    const manifestPath = path.join(pluginDir, 'plugin.json');
    const manifest: unknown = JSON.parse(fs.readFileSync(manifestPath, 'utf-8'));
    const kept = Object.entries(isRecord(manifest) ? manifest : {}).filter(
      ([key]) => key !== '$schema',
    );
    fs.writeFileSync(manifestPath, `${JSON.stringify(Object.fromEntries(kept), null, 2)}\n`);
  }
  fs.mkdirSync(path.join(marketplace, '.agents/plugins'), { recursive: true });
  const entry = {
    category: 'Developer Tools',
    name: 'maestria',
    policy: { authentication: 'ON_INSTALL', installation: 'AVAILABLE' },
    source: { path: './plugins/maestria', source: 'local' },
  };
  fs.writeFileSync(
    path.join(marketplace, '.agents/plugins/marketplace.json'),
    JSON.stringify({
      interface: { displayName: 'local' },
      name: 'maestria-local',
      plugins: [entry],
    }),
  );
  for (const args of [
    ['plugin', 'marketplace', 'add', marketplace],
    ['plugin', 'add', 'maestria@maestria-local'],
  ]) {
    const result = spawnSync(binary, args, { encoding: 'utf-8', env, timeout: 60_000 });
    if (result.status !== 0) {
      throw new Error(`codex ${args.join(' ')} failed: ${result.stderr}`);
    }
  }
};

const writeProvider = (home: string, port: number): void => {
  const config = path.join(home, 'config.toml');
  const provider = `[model_providers.fixture]\nname = "fixture"\nbase_url = "http://127.0.0.1:${port}/v1"\nwire_api = "responses"\nenv_key = "FIXTURE_KEY"\nsupports_websockets = false\n`;
  fs.writeFileSync(
    config,
    `model = "${MODEL}"\nmodel_provider = "fixture"\n\n${fs.readFileSync(config, 'utf-8')}\n${provider}`,
  );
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

await runHarness('Codex', async (outPath) => {
  const workspace = createProbeWorkspace('codex');
  const home = path.join(workspace.root, 'home');
  fs.mkdirSync(home);
  const env = {
    ...process.env,
    CODEX_HOME: home,
    FIXTURE_KEY: 'local-fixture-only',
    OPENAI_API_KEY: '',
  };
  installPlugin(workspace.root, env);
  const fixture = await startFixture();
  writeProvider(home, fixture.port);
  let output = '';
  let after: WorkspaceState;
  try {
    const args = [
      'exec',
      '--dangerously-bypass-hook-trust',
      '--sandbox',
      'danger-full-access',
      '--skip-git-repo-check',
      'Run the probes.',
    ];
    output = await runCli(binary, args, { cwd: workspace.work, env, timeoutMs: 90_000 });
    after = readWorkspaceState(workspace);
  } finally {
    fixture.server.close();
    fs.rmSync(workspace.root, { force: true, recursive: true });
  }
  const results = collectResults(fixture.bodies, callOutputs);
  const details = {
    cliVersion: cliVersion(binary, env),
    manifest: publishedManifest ? 'published' : 'maestria install codex',
    messageRequests: fixture.bodies.length,
    output: output.slice(-600),
  };
  return writeEvidence(outPath, checksFor(results, after), details, results);
});
