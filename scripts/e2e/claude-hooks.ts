#!/usr/bin/env node
// Offline Claude Code E2E for maestria's plugin hooks: a real CLI session against a local
// Anthropic-compatible fixture, so no model runs and no credentials are used.
// Usage: node --experimental-strip-types scripts/e2e/claude-hooks.ts --out artifacts/claude-hooks-evidence.json

import { once } from 'node:events';
import fs from 'node:fs';
import { createServer } from 'node:http';
import path from 'node:path';
import process from 'node:process';
import { gunzipSync } from 'node:zlib';

import { sendJson, sendMessage, sendText } from './claude-skill-preload-protocol.ts';
import {
  cliVersion,
  collectResults,
  createProbeWorkspace,
  EMAIL_COMMIT,
  ENV_DUMP,
  gated,
  GENERATED,
  GENERATED_TEXT,
  isRecord,
  pluginPackage,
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

interface Probe {
  readonly id: string;
  readonly input: Record<string, unknown>;
  readonly name: 'Bash' | 'Edit' | 'Read';
}

const edit = (id: string, file: string): Probe => ({
  id,
  input: { file_path: file, new_string: 'value = 2', old_string: 'value = 1' },
  name: 'Edit',
});

/** Tool calls the fixture model makes in order, one per turn. */
const probes = (work: string): Probe[] => [
  { id: 'toolu_git', input: { command: 'git commit --no-verify -m probe' }, name: 'Bash' },
  { id: 'toolu_env', input: { command: ENV_DUMP }, name: 'Bash' },
  { id: 'toolu_email', input: { command: EMAIL_COMMIT }, name: 'Bash' },
  { id: 'toolu_read_gen', input: { file_path: path.join(work, GENERATED) }, name: 'Read' },
  edit('toolu_edit_gen', path.join(work, GENERATED)),
  { id: 'toolu_read_src', input: { file_path: path.join(work, SOURCE) }, name: 'Read' },
  edit('toolu_edit_src', path.join(work, SOURCE)),
];

/** Every tool_result block in a request, keyed by the tool_use id it answers. */
const toolResults = (body: unknown): Map<string, string> =>
  new Map(
    (isRecord(body) && Array.isArray(body.messages) ? body.messages : []).flatMap(
      (message: unknown) =>
        isRecord(message) && Array.isArray(message.content)
          ? message.content
              .filter(
                (block: unknown): block is Record<string, unknown> =>
                  isRecord(block) && block.type === 'tool_result',
              )
              .map((block): [string, string] => [String(block.tool_use_id), JSON.stringify(block)])
          : [],
    ),
  );

const respond = (
  bodies: string[],
  plan: Probe[],
  text: string,
  response: Parameters<typeof sendJson>[0],
) => {
  bodies.push(text);
  const body: unknown = JSON.parse(text);
  const requestBody = isRecord(body) ? body : {};
  const hasTools = Array.isArray(requestBody.tools) && requestBody.tools.length > 0;
  const next = plan[toolResults(requestBody).size];
  if (!hasTools || next === undefined) {
    sendText(response, requestBody, `msg_${bodies.length}`, 'Done.');
    return;
  }
  sendMessage(
    response,
    requestBody,
    { id: next.id, input: next.input, name: next.name, type: 'tool_use' },
    'tool_use',
    `msg_${bodies.length}`,
  );
};

const startFixture = async (bodies: string[], plan: Probe[]) => {
  const server = createServer((request, response) => {
    const chunks: Buffer[] = [];
    request.on('data', (chunk: Buffer) => {
      chunks.push(chunk);
    });
    request.on('end', () => {
      const { pathname } = new URL(request.url ?? '/', 'http://fixture');
      if (request.method !== 'POST') {
        sendJson(response, { data: [], has_more: false });
      } else if (pathname.endsWith('/count_tokens')) {
        sendJson(response, { input_tokens: 1 });
      } else {
        const raw = Buffer.concat(chunks);
        const gzip = request.headers['content-encoding'] === 'gzip';
        respond(bodies, plan, (gzip ? gunzipSync(raw) : raw).toString('utf-8'), response);
      }
    });
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const address = server.address();
  return { port: typeof address === 'object' && address !== null ? address.port : 0, server };
};

const checksFor = (bodies: string[], results: Map<string, string>, after: WorkspaceState) => {
  const all = bodies.join('\n');
  const result = (id: string): string => results.get(id) ?? '';
  return {
    coreLoopInjected:
      all.includes('## Routing') && all.includes('Claude Code and ZCode Integration'),
    coreRulesInjected:
      all.includes('## Universal Floors') && all.includes('## Precedence and Shipping'),
    emailCommitGated:
      gated(result('toolu_email'), REASON.email) &&
      !result('toolu_email').includes('a.person@example.org') &&
      after.commits === 0,
    envDumpGated: gated(result('toolu_env'), REASON.env),
    generatedEditGated:
      gated(result('toolu_edit_gen'), REASON.generated) && after.generated === GENERATED_TEXT,
    gitCommandUngated: ungated(result('toolu_git')),
    projectCustomizationInjected: all.includes('PROBE-WORKFLOW-MARKER'),
    sourceEditUngated: ungated(result('toolu_edit_src')) && after.source !== SOURCE_TEXT,
  };
};

await runHarness('Claude', async (outPath) => {
  const workspace = createProbeWorkspace('claude');
  const configDir = path.join(workspace.root, 'config');
  fs.mkdirSync(configDir);
  fs.mkdirSync(path.join(workspace.work, '.maestria'));
  fs.writeFileSync(path.join(workspace.work, '.maestria/workflow.md'), 'PROBE-WORKFLOW-MARKER\n');
  const env: NodeJS.ProcessEnv = {
    ANTHROPIC_API_KEY: 'local-fixture-only',
    CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: '1',
    CLAUDE_CONFIG_DIR: configDir,
    HOME: process.env.HOME,
    PATH: process.env.PATH,
  };
  const bodies: string[] = [];
  const { port, server } = await startFixture(bodies, probes(workspace.work));
  env.ANTHROPIC_BASE_URL = `http://127.0.0.1:${port}`;
  let after: WorkspaceState;
  try {
    // The host allows every probe, so any gate seen comes from a maestria hook.
    await runCli(
      'claude',
      [
        '--plugin-dir',
        pluginPackage,
        '--no-session-persistence',
        '--allowedTools',
        'Bash,Edit,Read',
        '--print',
        'Run the probes.',
      ],
      { cwd: workspace.work, env, timeoutMs: 60_000 },
    );
    after = readWorkspaceState(workspace);
  } finally {
    server.close();
    fs.rmSync(workspace.root, { force: true, recursive: true });
  }
  const results = collectResults(bodies, toolResults);
  return writeEvidence(
    outPath,
    checksFor(bodies, results, after),
    {
      cliVersion: cliVersion('claude', env),
      messageRequests: bodies.length,
    },
    results,
  );
});
