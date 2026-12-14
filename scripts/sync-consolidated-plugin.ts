#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'yaml';
import {
  normalizeLineEndings,
  serializeFrontmatter,
  stripFrontmatter,
} from '../packages/core/scripts/lib/transforms.js';
import { compose, hostSessionOutputs } from './host-session-files.js';
import { NATIVE_NOTICE, nativeAdapterOutputs } from './native-adapter-files.js';
import { bundledSkills } from './sync-bundled-skills.js';

const ROLES = ['reviewer'];
// rules.md is split into `# ` parts; each specialist profile embeds only the parts its role acts on,
// because subagents on several hosts never see the main session's always-on rules.
const RULE_PARTS = ['Every Agent', 'Implementation and Review', 'Writing Changes', 'Main Session'];
const ROLE_RULE_PARTS: Record<string, readonly string[]> = {
  reviewer: ['Every Agent', 'Implementation and Review'],
};
// Method skills whose text a role profile embeds, because subagents may not load skills.
const ROLE_SKILLS: Record<string, readonly string[]> = {
  reviewer: ['implement'],
};
const MODES = ['fein', 'sonar', 'blitz'] as const;
// Hosts whose canonical integration note is composed into a shipped rule, context, or profile.
const HOSTS = ['claude-code', 'codex', 'cursor', 'deepseek', 'devin', 'hermes', 'kimi-code', 'omp'];
export const GENERATED_NOTICE =
  '<!-- Generated from packages/core/agent-directives by scripts/sync-consolidated-plugin.ts. Do not edit directly. -->';
export const TOML_NOTICE = '# Generated from canonical core directives.';
const ROOT_MANIFESTS = [
  'plugin.json',
  '.claude-plugin/plugin.json',
  '.codex-plugin/plugin.json',
  '.cursor-plugin/plugin.json',
  '.devin-plugin/plugin.json',
  'kimi.plugin.json',
] as const;
const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const assertContainedFile = (root: string, relative: string): string => {
  const absolute = path.resolve(root, relative);
  if (!absolute.startsWith(`${root}${path.sep}`)) {
    throw new Error(`Resource escapes package root: ${relative}`);
  }
  let current = path.parse(absolute).root;
  for (const part of absolute.slice(current.length).split(path.sep)) {
    current = path.join(current, part);
    try {
      if (fs.lstatSync(current).isSymbolicLink()) {
        throw new Error(`Plugin resource must not be a symlink: ${relative}`);
      }
    } catch (error) {
      if (!(error instanceof Error && 'code' in error && error.code === 'ENOENT')) {
        throw error;
      }
    }
  }
  return absolute;
};

const readInput = (root: string, relative: string): string => {
  const absolute = assertContainedFile(root, relative);
  if (!fs.existsSync(absolute) || !fs.statSync(absolute).isFile()) {
    throw new Error(`Required plugin input is missing or not a file: ${relative}`);
  }
  return normalizeLineEndings(fs.readFileSync(absolute, 'utf-8'));
};

const document = (body: string, metadata: Record<string, unknown> | null = null): string =>
  `${serializeFrontmatter(metadata)}\n${GENERATED_NOTICE}\n\n${body.trim()}\n`;

interface Inputs {
  arguments: string;
  contexts: Record<string, string>;
  modes: Record<string, { body: string; metadata: Record<string, unknown>; source: string }>;
  roleRules: Record<string, string>;
  roleSkills: Record<string, string>;
  roles: Record<string, string>;
  rules: string;
}

const requiredHeading = (source: string, heading: string, label: string): void => {
  if (!source.includes(heading)) {
    throw new Error(`Missing canonical heading ${heading}: ${label}`);
  }
};

const splitRuleParts = (rules: string): { parts: Map<string, string>; preamble: string } => {
  const lines = rules.split('\n');
  const starts = lines.flatMap((line, index) =>
    index > 0 && line.startsWith('# ') ? [index] : [],
  );
  const parts = new Map<string, string>();
  for (const [position, start] of starts.entries()) {
    const name = lines[start].slice(2).trim();
    if (parts.has(name) || !RULE_PARTS.includes(name)) {
      throw new Error(`Unexpected or duplicate rules.md part: # ${name}`);
    }
    parts.set(name, lines.slice(start, starts[position + 1]).join('\n'));
  }
  if ([...parts.keys()].join('\n') !== RULE_PARTS.join('\n')) {
    throw new Error(`rules.md must contain the parts ${RULE_PARTS.join(', ')} in order`);
  }
  return { parts, preamble: lines.slice(0, starts[0]).join('\n') };
};

const roleRules = (rules: string): Record<string, string> => {
  const { parts, preamble } = splitRuleParts(rules);
  return Object.fromEntries(
    ROLES.map((role) => [
      role,
      compose(preamble, ...ROLE_RULE_PARTS[role].map((part) => parts.get(part) ?? '')),
    ]),
  );
};

const readMode = (coreRoot: string, mode: string): Inputs['modes'][string] => {
  const source = readInput(coreRoot, `commands/${mode}.md`);
  const frontmatter = /^---\n(?<metadata>[\s\S]*?)\n---\n/u.exec(source)?.groups?.metadata;
  const metadata: unknown = parse(frontmatter ?? '');
  if (!isRecord(metadata) || metadata.name !== mode || typeof metadata.description !== 'string') {
    throw new Error(`Invalid canonical mode frontmatter: ${mode}`);
  }
  requiredHeading(source, `[MODE: ${mode}]`, mode);
  return { body: stripFrontmatter(source), metadata, source };
};

const integrationDisplayName = (host: string): string => {
  if (host === 'codex') {
    return 'Codex CLI';
  }
  if (host === 'claude-code') {
    return 'Claude Code and ZCode';
  }
  if (host === 'omp') {
    return 'OMP';
  }
  if (host === 'deepseek') {
    return 'DeepSeek Harness';
  }
  if (host === 'kimi-code') {
    return 'Kimi Code';
  }
  return `${host.charAt(0).toUpperCase()}${host.slice(1)}`;
};

const integrationHeading = (host: string): string => {
  if (host === 'cursor') {
    return '## Specialist Agents (Cursor)';
  }
  return `## ${integrationDisplayName(host)} Integration`;
};

const readCanonicalInputs = (repoRoot: string): Inputs => {
  const coreRoot = path.resolve(repoRoot, 'packages/core/agent-directives');
  const roles = Object.fromEntries(
    [...ROLES, 'main-loop'].map((role) => [role, readInput(coreRoot, `specialists/${role}.md`)]),
  );
  const contexts = Object.fromEntries(
    HOSTS.map((host) => [host, readInput(coreRoot, `integrations/${host}.md`)]),
  );
  const rules = readInput(coreRoot, 'rules.md');
  requiredHeading(rules, '## Universal Floors', 'rules.md');
  requiredHeading(roles['main-loop'], '## Routing', 'specialists/main-loop.md');
  for (const host of HOSTS) {
    requiredHeading(contexts[host], integrationHeading(host), `integrations/${host}.md`);
  }
  const args = readInput(coreRoot, 'integrations/command-arguments.md');
  requiredHeading(args, '$ARGUMENTS', 'integrations/command-arguments.md');
  const roleSkills = Object.fromEntries(
    ROLES.map((role) => [
      role,
      compose(
        ...ROLE_SKILLS[role].map((skill) =>
          stripFrontmatter(readInput(coreRoot, `skills/${skill}/SKILL.md`)),
        ),
      ),
    ]),
  );
  return {
    arguments: args,
    contexts,
    modes: Object.fromEntries(MODES.map((mode) => [mode, readMode(coreRoot, mode)])),
    roleRules: roleRules(rules),
    roleSkills,
    roles,
    rules,
  };
};

const addOutput = (plan: Map<string, string>, relative: string, content: string): void => {
  if (plan.has(relative)) {
    throw new Error(`Duplicate plugin output path: ${relative}`);
  }
  plan.set(relative, content);
};

interface Profile {
  codex: { description: string };
  description: string;
  name: string;
  readOnly: boolean;
}

const profileMetadata = (packageRoot: string): Record<string, Profile> => {
  const value: unknown = JSON.parse(readInput(packageRoot, 'generation/profiles.json'));
  if (!isRecord(value)) {
    throw new Error('Invalid profile registry');
  }
  const profiles: Record<string, Profile> = {};
  for (const role of ROLES) {
    const profile = value[role];
    if (
      !isRecord(profile) ||
      profile.name !== role ||
      typeof profile.description !== 'string' ||
      typeof profile.readOnly !== 'boolean' ||
      !isRecord(profile.codex) ||
      typeof profile.codex.description !== 'string'
    ) {
      throw new Error(`Invalid profile metadata: ${role}`);
    }
    profiles[role] = {
      codex: { description: profile.codex.description },
      description: profile.description,
      name: role,
      readOnly: profile.readOnly,
    };
  }
  return profiles;
};

// One profile serves every Markdown host: each loader reads its own keys and ignores the rest
// (Claude and Kimi: disallowedTools, Cursor: readonly, Kimi: subagents, Devin: allowed-tools).
// Entries keep the emitted YAML in reading order: identity first, then host controls.
const nativeMetadata = (profile: Profile): Record<string, unknown> => {
  const readOnly: [string, unknown][] = profile.readOnly
    ? [
        ['readonly', true],
        ['disallowedTools', ['Write', 'Edit']],
        // Devin has no denylist; its allowlist keeps the reviewer to its read tools.
        ['allowed-tools', ['read', 'grep', 'glob']],
      ]
    : [];
  return Object.fromEntries<unknown>([
    ['name', profile.name],
    ['description', profile.description],
    ...readOnly,
    ['subagents', []],
  ]);
};

const codexProfile = (profile: Profile, instructions: string): string => {
  if (instructions.includes('"""')) {
    throw new Error(`Unsupported TOML instruction delimiter: ${profile.name}`);
  }
  const header = [
    `name = ${JSON.stringify(`maestria-${profile.name}`)}`,
    `description = ${JSON.stringify(profile.codex.description)}`,
  ];
  return `${header.join('\n')}\n\n${TOML_NOTICE}\ndeveloper_instructions = """\n${instructions.replaceAll('\\', '\\\\')}\n"""\n`;
};

const addProfiles = (plan: Map<string, string>, packageRoot: string, input: Inputs): void => {
  const profiles = profileMetadata(packageRoot);
  for (const role of ROLES) {
    const body = compose(input.roles[role], input.roleRules[role], input.roleSkills[role]);
    addOutput(plan, `agents/${role}.md`, document(body, nativeMetadata(profiles[role])));
    addOutput(
      plan,
      `agents/maestria-${role}.toml`,
      codexProfile(profiles[role], compose(body, input.contexts.codex)),
    );
  }
};

const addPolicyRules = (plan: Map<string, string>, input: Inputs, routerPolicy: string): void => {
  addOutput(
    plan,
    'rules/global.md',
    // OMP applies this root rule; Devin also discovers flat rules/*.md, and `trigger: manual`
    // keeps it from loading this OMP copy next to its own always-on AGENTS.md.
    document(compose(routerPolicy, input.contexts.omp), {
      alwaysApply: true,
      description: 'maestria global policy and main-session workflow routing',
      trigger: 'manual',
    }),
  );
  addOutput(
    plan,
    'rules/cursor/maestria-global.mdc',
    document(compose(routerPolicy, input.contexts.cursor), {
      alwaysApply: true,
      description: 'maestria global policy and Cursor workflow routing',
    }),
  );
};

const addContexts = (plan: Map<string, string>, input: Inputs): void => {
  const routerPolicy = compose(input.roles['main-loop'], input.rules);
  addPolicyRules(plan, input, routerPolicy);
  for (const [relative, content] of hostSessionOutputs(input, routerPolicy, document)) {
    addOutput(plan, relative, content);
  }
};

// Manifests may also select the method skills that scripts/sync-bundled-skills.ts writes.
const validateManifestResources = (
  packageRoot: string,
  plan: Map<string, string>,
  bundled: readonly string[],
): void => {
  const outputs = [...plan.keys(), ...bundled];
  for (const output of ROOT_MANIFESTS) {
    const manifest: unknown = JSON.parse(readInput(packageRoot, output));
    if (!isRecord(manifest)) {
      throw new Error(`Invalid plugin manifest: ${output}`);
    }
    for (const field of ['skills', 'agents', 'commands', 'rules', 'systemPromptPath', 'hooks']) {
      const selected = manifest[field];
      // Kimi declares hooks inline; only a path selects a resource.
      if (field === 'hooks' && typeof selected !== 'string') {
        continue;
      }
      const relatives: unknown[] = [];
      if (Array.isArray(selected)) {
        for (const item of selected) {
          relatives.push(item);
        }
      } else if (selected !== undefined) {
        relatives.push(selected);
      }
      for (const relative of relatives) {
        if (typeof relative !== 'string') {
          throw new TypeError(`Invalid ${field} selector in ${output}`);
        }
        const normalized = relative.replace(/^\.\//u, '').replace(/\/$/u, '');
        assertContainedFile(packageRoot, normalized);
        // Hook configurations are hand-authored beside the generated outputs they run.
        if (field === 'hooks') {
          readInput(packageRoot, normalized);
          continue;
        }
        // Every selected resource must be a generated output, so a stale file left on disk
        // cannot satisfy a manifest after the generator stops producing it.
        if (
          !outputs.includes(normalized) &&
          !outputs.some((key) => key.startsWith(`${normalized}/`))
        ) {
          throw new Error(`Unreachable ${field} resource in ${output}: ${relative}`);
        }
      }
    }
  }
};

const outputPlan = (repoRoot: string, input: Inputs): Map<string, string> => {
  const packageRoot = path.resolve(repoRoot, 'packages/agent-plugins');
  const plan = new Map<string, string>();
  addProfiles(plan, packageRoot, input);
  addContexts(plan, input);
  validateManifestResources(
    packageRoot,
    plan,
    [...bundledSkills(repoRoot).keys()].map((name) => `skills/${name}/SKILL.md`),
  );
  return plan;
};

const validateOutputPaths = (packageRoot: string, plan: Map<string, string>): void => {
  for (const relative of plan.keys()) {
    const absolute = assertContainedFile(packageRoot, relative);
    if (fs.existsSync(absolute) && !fs.statSync(absolute).isFile()) {
      throw new Error(`Plugin resource is not a file: ${relative}`);
    }
  }
};

type Notice = (file: string) => string;

const pluginNotice: Notice = (file) => (file.endsWith('.toml') ? TOML_NOTICE : GENERATED_NOTICE);
const nativeNotice: Notice = () => NATIVE_NOTICE.split('\n')[0];

/** A file is ours only when it carries the generator's notice line; others are never touched. */
const isGenerated = (absolute: string, notice: Notice): boolean =>
  normalizeLineEndings(fs.readFileSync(absolute, 'utf-8')).split('\n').includes(notice(absolute));

/** Generated files the current plan no longer produces, found by notice instead of a path list. */
const staleOutputs = (packageRoot: string, plan: Map<string, string>, notice: Notice): string[] => {
  const stale: string[] = [];
  const visit = (directory: string): void => {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      const absolute = path.join(directory, entry.name);
      const relative = path.relative(packageRoot, absolute).split(path.sep).join('/');
      if (entry.isDirectory() && !['dist', 'node_modules'].includes(entry.name)) {
        visit(absolute);
      } else if (
        entry.isFile() &&
        /\.(?:md|mdc|toml)$/u.test(entry.name) &&
        !plan.has(relative) &&
        isGenerated(absolute, notice)
      ) {
        stale.push(relative);
      }
    }
  };
  visit(packageRoot);
  return stale;
};

interface PackagePlan {
  readonly notice: Notice;
  readonly plan: Map<string, string>;
  readonly root: string;
}

const packagePlans = (repoRoot: string): PackagePlan[] => {
  const input = readCanonicalInputs(repoRoot);
  const plans = [
    {
      notice: pluginNotice,
      plan: outputPlan(repoRoot, input),
      root: path.resolve(repoRoot, 'packages/agent-plugins'),
    },
    ...Object.entries(nativeAdapterOutputs(input, ROLES)).map(([relative, plan]) => ({
      notice: nativeNotice,
      plan,
      root: path.resolve(repoRoot, relative),
    })),
  ];
  for (const { plan, root } of plans) {
    validateOutputPaths(root, plan);
  }
  return plans;
};

const pruneEmptyParents = (packageRoot: string, relative: string): void => {
  let directory = path.dirname(path.join(packageRoot, relative));
  while (
    directory !== packageRoot &&
    fs.existsSync(directory) &&
    fs.readdirSync(directory).length === 0
  ) {
    fs.rmdirSync(directory);
    directory = path.dirname(directory);
  }
};

/** Writes drifted outputs and removes stale ones unless checking; returns package-relative paths. */
const applyPlan = ({ notice, plan, root }: PackagePlan, check: boolean): string[] => {
  const stale = staleOutputs(root, plan, notice);
  const changed = [...plan]
    .filter(
      ([relative, content]) =>
        !fs.existsSync(path.join(root, relative)) ||
        fs.readFileSync(path.join(root, relative), 'utf-8') !== content,
    )
    .map(([relative]) => relative);
  if (!check) {
    for (const relative of changed) {
      const absolute = path.join(root, relative);
      fs.mkdirSync(path.dirname(absolute), { recursive: true });
      fs.writeFileSync(absolute, plan.get(relative) ?? '', 'utf-8');
    }
    for (const relative of stale) {
      fs.unlinkSync(path.join(root, relative));
      pruneEmptyParents(root, relative);
    }
  }
  return [...changed, ...stale].toSorted();
};

/** Syncs every generated package, building and validating all plans before any write. */
export const syncGeneratedPackages = (repoRoot: string, check = false): string[] => {
  const plans = packagePlans(repoRoot);
  return plans.flatMap((plan) =>
    applyPlan(plan, check).map((relative) =>
      path.relative(repoRoot, path.join(plan.root, relative)).split(path.sep).join('/'),
    ),
  );
};

export const syncConsolidatedPlugin = (repoRoot: string, check = false): string[] =>
  applyPlan(packagePlans(repoRoot)[0], check);

export const main = (
  args: string[],
  repoRoot = path.resolve(import.meta.dirname, '..'),
): number => {
  if (
    args.length > 1 ||
    (args.length === 1 && !['--check', '--write', '--preflight'].includes(args[0]))
  ) {
    console.error('Usage: sync-consolidated-plugin.ts [--check|--write|--preflight]');
    return 2;
  }
  try {
    if (args[0] === '--preflight') {
      packagePlans(repoRoot);
      return 0;
    }
    const check = args[0] === '--check';
    const changes = syncGeneratedPackages(repoRoot, check);
    for (const relative of changes) {
      console.log(`${check ? 'DRIFT' : 'SYNC'}: ${relative}`);
    }
    return check && changes.length > 0 ? 1 : 0;
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    return 2;
  }
};

if (process.argv[1] && path.resolve(process.argv[1]) === import.meta.filename) {
  process.exitCode = main(process.argv.slice(2));
}
