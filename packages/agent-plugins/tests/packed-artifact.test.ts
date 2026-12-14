import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vite-plus/test';

const packageRoot = path.resolve(import.meta.dirname, '..');
const repoRoot = path.resolve(packageRoot, '../..');
const roles = ['reviewer'];
const readOnlyRoles = ['reviewer'];
const manifestPaths = [
  'plugin.json',
  '.claude-plugin/plugin.json',
  '.cursor-plugin/plugin.json',
  '.codex-plugin/plugin.json',
  '.devin-plugin/plugin.json',
  'kimi.plugin.json',
];

type Manifest = Record<string, unknown>;
const isRecord = (value: unknown): value is Manifest =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const readManifest = (root: string, relative: string): Manifest => {
  const value: unknown = JSON.parse(fs.readFileSync(path.join(root, relative), 'utf-8'));
  if (!isRecord(value)) {
    throw new Error(`Expected manifest object: ${relative}`);
  }
  return value;
};

const packedArtifact = (output: string): { filename: string; files: string[] } => {
  const value: unknown = JSON.parse(output);
  if (!isRecord(value) || typeof value.filename !== 'string' || !Array.isArray(value.files)) {
    throw new TypeError('Expected pnpm pack result object');
  }
  return {
    filename: value.filename,
    files: value.files.flatMap((file: unknown) =>
      isRecord(file) && typeof file.path === 'string' ? [file.path] : [],
    ),
  };
};

const packageFixture = (destination: string): string => {
  fs.copyFileSync(
    path.join(repoRoot, 'pnpm-workspace.yaml'),
    path.join(destination, 'pnpm-workspace.yaml'),
  );
  // The workspace globs only cover packages/*, so the fixture must live under
  // packages/ for catalog: specs to resolve during pnpm pack.
  const fixtureRoot = path.join(destination, 'packages', 'source-package');
  fs.mkdirSync(fixtureRoot, { recursive: true });
  fs.cpSync(packageRoot, fixtureRoot, {
    filter: (source) => !source.split(path.sep).includes('node_modules'),
    recursive: true,
  });
  return fixtureRoot;
};

const assertResourcePaths = (manifest: Manifest, packedRoot: string): void => {
  for (const field of ['skills', 'agents', 'commands', 'rules']) {
    const declared = manifest[field];
    if (declared === undefined) {
      continue;
    }
    for (const relative of Array.isArray(declared) ? declared : [declared]) {
      expect(typeof relative).toBe('string');
      const absolute = path.resolve(packedRoot, String(relative));
      expect(absolute.startsWith(`${packedRoot}${path.sep}`)).toBe(true);
      expect(fs.existsSync(absolute), `missing ${String(relative)}`).toBe(true);
    }
  }
  // Codex and Cursor select their own hook file; Kimi declares its hooks inline.
  if (typeof manifest.hooks === 'string') {
    expect(fs.existsSync(path.resolve(packedRoot, manifest.hooks)), manifest.hooks).toBe(true);
  }
  for (const field of ['mcpServers', 'automations']) {
    expect(manifest[field]).toBeUndefined();
  }
};

// One shared profile per role carries every Markdown host's keys; Codex gets a generated TOML.
const assertNativeMetadata = (packedRoot: string): void => {
  for (const role of roles) {
    const profile = fs.readFileSync(path.join(packedRoot, `agents/${role}.md`), 'utf-8');
    const codex = fs.readFileSync(path.join(packedRoot, `agents/maestria-${role}.toml`), 'utf-8');
    const readOnly = readOnlyRoles.includes(role);
    expect(profile).toContain('## Universal Floors');
    expect(profile).toContain('subagents: []');
    expect(profile).not.toMatch(/^model:/mu);
    expect(/^readonly: true$/mu.test(profile)).toBe(readOnly);
    expect(/^disallowedTools:\n {2}- Write\n {2}- Edit$/mu.test(profile)).toBe(readOnly);
    expect(codex).toContain('developer_instructions = """');
  }
  for (const role of readOnlyRoles) {
    expect(
      fs.readFileSync(path.join(packedRoot, `agents/maestria-${role}.toml`), 'utf-8'),
    ).not.toMatch(/^sandbox_mode/mu);
  }
};

describe('published consolidated plugin', () => {
  it('packs the directly installable package root with complete skills, native paths, and runtime metadata', () => {
    const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'maestria-plugin-pack-'));
    try {
      const fixtureRoot = packageFixture(temporary);
      for (const manifestPath of manifestPaths) {
        expect(fs.existsSync(path.join(fixtureRoot, manifestPath))).toBe(true);
      }
      expect(fs.existsSync(path.join(fixtureRoot, 'plugin'))).toBe(false);
      const packed = packedArtifact(
        execFileSync('pnpm', ['pack', '--json', '--pack-destination', temporary], {
          cwd: fixtureRoot,
          encoding: 'utf-8',
        }),
      );
      const archive = packed.filename;
      const entries = execFileSync('tar', ['-tzf', archive], { encoding: 'utf-8' })
        .trim()
        .split('\n');
      execFileSync('tar', ['-xzf', archive, '-C', temporary]);
      const packedRoot = path.join(temporary, 'package');
      const packageManifest = readManifest(packedRoot, 'package.json');
      const manifests = manifestPaths.map((relative) => readManifest(packedRoot, relative));
      for (const manifest of manifests) {
        expect(manifest.name).toBe('maestria');
        expect(manifest.version).toBe(packageManifest.version);
        assertResourcePaths(manifest, packedRoot);
      }
      const skills = entries.filter((entry) => /^package\/skills\/[^/]+\/SKILL\.md$/u.test(entry));
      expect(entries.filter((entry) => entry.endsWith('/SKILL.md'))).toHaveLength(11);
      // The method skills bundled from packages/core/agent-directives/skills.
      expect(skills.map((entry) => entry.split('/')[2]).toSorted()).toEqual([
        'architecture-plan',
        'create-pull-request',
        'diagnose',
        'docs-update',
        'handoff',
        'implement',
        'recon',
        'review-loop',
      ]);
      // Devin's modes ship as skills only the Devin manifest selects.
      expect(
        entries.filter((entry) => /^package\/devin\/skills\/[^/]+\/SKILL\.md$/u.test(entry)),
      ).toHaveLength(3);
      const agentEntries = entries.filter((entry) => entry.startsWith('package/agents/'));
      expect(agentEntries.filter((entry) => entry.endsWith('.md'))).toHaveLength(roles.length);
      expect(agentEntries.filter((entry) => entry.endsWith('.toml'))).toHaveLength(roles.length);
      expect(agentEntries.every((entry) => /^package\/agents\/[^/]+$/u.test(entry))).toBe(true);
      expect(
        entries.some((entry) => /^package\/(?:commands|compatibility)\/.+\//u.test(entry)),
      ).toBe(false);
      expect(
        entries.some((entry) =>
          /(?:generation\/|sync\.config|\.test\.ts|vite\.config|tsconfig)/u.test(entry),
        ),
      ).toBe(false);
      expect(entries.filter((entry) => /^package\/commands\/[^/]+\.md$/u.test(entry))).toHaveLength(
        3,
      );
      expect(entries).toContain('package/rules/global.md');
      for (const hookFile of [
        'hooks/hooks.json',
        'hooks/codex.json',
        'hooks/cursor.json',
        'hooks.json',
      ]) {
        expect(entries).toContain(`package/${hookFile}`);
      }
      expect(entries).toContain('package/hooks/lib/hosts.mjs');
      expect(entries).toContain('package/hooks/lib/policy.mjs');
      expect(packageManifest.private).toBe(false);
      expect(packageManifest.publishConfig).toEqual({ access: 'public', provenance: true });
      expect(packageManifest.repository).toEqual(
        expect.objectContaining({ directory: 'packages/agent-plugins' }),
      );
      expect(packageManifest.pnpm).toBeUndefined();
      expect(packageManifest.packageManager).toBeUndefined();
      expect(packageManifest.omp).toEqual({});
      expect(packageManifest.engines).toBeUndefined();
      expect(manifests[4].agents).toBeUndefined();
      expect(manifests[4].commands).toBeUndefined();
      expect(entries).toContain('package/AGENTS.md');
      expect(manifests[1].skills).toBeUndefined();
      // Claude Code relies on default discovery of agents/ and commands/, so the manifest
      // carries neither field; the shared slim commands still ship.
      expect(manifests[1].agents).toBeUndefined();
      expect(manifests[1].commands).toBeUndefined();
      expect(manifests[5].agents).toBe('./agents/');
      expect(manifests[5].skills).toBe('./skills/');
      expect(manifests[5].commands).toBe('./commands/');
      expect(manifests[5].systemPromptPath).toBe('./kimi.system-prompt.md');
      for (const sessionFile of ['kimi.system-prompt.md', 'codex.agents.md', 'hermes.context.md']) {
        expect(entries).toContain(`package/${sessionFile}`);
      }
      expect(entries).toContain('package/commands/fein.md');
      expect(entries).toContain('package/commands/sonar.md');
      expect(entries).toContain('package/commands/blitz.md');
      expect(entries.some((entry) => entry.startsWith('package/modes/'))).toBe(false);
      expect(manifests[2].agents).toBe('./agents/');
      expect(manifests[2].commands).toBe('./commands/');
      expect(manifests[4].skills).toEqual(['./skills/', './devin/skills/']);
      expect(manifests[2].rules).toBe('./rules/cursor/');
      for (const role of roles) {
        expect(entries).toContain(`package/agents/${role}.md`);
      }
      expect(entries).toContain('package/rules/cursor/maestria-global.mdc');
      expect(entries).toContain('package/AGENTS.md');
      for (const retired of ['rules/codex/', 'rules/hermes/', 'rules/kimi-code/']) {
        expect(entries.some((entry) => entry.startsWith(`package/${retired}`))).toBe(false);
      }
      assertNativeMetadata(packedRoot);
      // `!` followed by a backtick is inline shell expansion in ZCode and Claude Code commands.
      for (const entry of entries.filter((item) => /\.(?:md|mdc|toml)$/u.test(item))) {
        const text = fs.readFileSync(path.join(temporary, entry), 'utf-8');
        expect(text, entry).not.toContain('!`');
      }
      expect(entries.some((entry) => entry.startsWith('package/integrations/'))).toBe(false);
      const evidence = path.join(repoRoot, 'artifacts/plugin-pack-evidence.json');
      fs.mkdirSync(path.dirname(evidence), { recursive: true });
      fs.writeFileSync(
        evidence,
        `${JSON.stringify(
          {
            archiveSha256: createHash('sha256').update(fs.readFileSync(archive)).digest('hex'),
            entries,
            liveHostLoading: 'unverified',
            manifests: manifestPaths,
            nativeReadOnlyRoles: readOnlyRoles,
            reproduction: 'pnpm --filter @maestria/agent-plugins test',
            result: 'passed',
            sharedSkills: skills,
          },
          null,
          2,
        )}\n`,
      );
    } finally {
      fs.rmSync(temporary, { force: true, recursive: true });
    }
  });
});
