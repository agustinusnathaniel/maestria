# @maestria/agent-plugins

maestria ships one directly installable plugin with native host components and eight skills. Canonical methodology lives in `packages/core/agent-directives/`; generated resources and all four host manifest directories live at this package root. Git/local installations and npm archives expose the same resource paths.

## Component ownership

| Package folder | Contents | Canonical input |
| --- | --- | --- |
| `agents/` | One reviewer profile for every Markdown host, plus a generated Codex TOML beside it | Core `specialists/` and `generation/profiles.json` |
| `commands/` | Slim FEIN, SONAR, and BLITZ workflow entry points shared by every command-capable host | Core `commands/` mode bodies and the argument contract |
| `rules/`, session files, `devin/skills/` | `rules/global.md` (OMP) and `rules/cursor/` (Cursor); one session file per host, each with only its own host note and sized to that host's cap: root `AGENTS.md` (Devin), `codex.agents.md` (installed by the CLI), `hermes.context.md` (manual), `kimi.system-prompt.md` (`systemPromptPath`); Devin's three mode skills | Core `rules.md` and integration notes |
| `skills/` | The bundled `handoff`, `review-loop`, `implement`, `create-pull-request`, `docs-update`, `diagnose`, `recon`, and `architecture-plan` method skills | Core `skills/<name>/SKILL.md` for each bundled skill (`scripts/sync-bundled-skills.ts`) |
| `generation/` | Development-only profile metadata (`profiles.json`); not shipped | Hand-authored mechanical input |
| `assets/` | Logo shared by the host manifests | Hand-authored package file |

Roles, modes, dispatch, and policy are not published as root skills. Full native profiles include the role and policy required in an isolated child. Workflow commands carry their mode body and argument contract without loading removed skills.

Each profile's frontmatter carries every Markdown host's keys at once, and each host reads only its own: `readonly` (Cursor), `disallowedTools: [Write, Edit]` (Claude Code, Kimi Code, ZCode), and `subagents: []` (Kimi). Profiles omit `model`, so hosts use the main conversation's model. Primary-session routing comes from each host's always-on rule, context, or companion installation, not from a dispatcher profile.

## Install

On a host with a managed flow, run `npx maestria install <host>` (`claude-code`, `cursor`, `codex`, `kimi-code`, `omp`, or `hermes`). In Claude Code 2.1.275 or later you can also install it from the maestria marketplace in one step:

```text
/plugin install maestria --marketplace agustinusnathaniel/maestria
```

## Host mappings

Supports Claude Code, Cursor, Codex, Kimi Code, Devin, ZCode, OMP, and Hermes, plus portable skill clients. Follow the public [installation](https://maestria.sznm.dev/agent-plugins/installation/), [usage](https://maestria.sznm.dev/agent-plugins/usage/), and [compatibility](https://maestria.sznm.dev/agent-plugins/compatibility/) pages for per-host setup and support boundaries.

See [installation](INSTALL.md) and the [public guides](https://maestria.sznm.dev/agent-plugins/). OpenCode and Pi retain their native runtime packages. The standalone CLI lives in `apps/maestria-cli`; the methodology skills this package bundles are authored in `packages/core/agent-directives/skills/`, and `npx skills add agustinusnathaniel/maestria` serves this package's eight skills to runtimes maestria does not package.

## Development and verification

Edit core methodology or `generation/` metadata, then run `scripts/sync-all` and `scripts/check-sync`. The consolidated compiler composes an explicitly owned output plan from canonical inputs and validates it before mutation. It is the single writer for this package's generated resources. Generic package sync validates every discovered configuration before any write. Cleanup retires only named generated outputs and preserves unrelated files.

Run `pnpm --filter @maestria/agent-plugins test` for archive, assembly, native context, and Kimi resource contracts. Packed evidence is written under ignored `artifacts/`. The [capability audit](https://github.com/agustinusnathaniel/maestria/blob/main/docs/agent-plugin-capabilities.md) records supported, selected, and unverified surfaces; [host verification](https://github.com/agustinusnathaniel/maestria/blob/main/docs/plugin-host-verification.md) records reproducible loader probes and their limits.

This package has no executable runtime adapter, scheduled automations, CLI executable, or MCP server. Its `hooks/` scripts load context (the always-on core on Claude Code and ZCode, and project customization), keep the Codex reviewer read-only, and back up three rules the directives already state: no whole-environment dumps, no email addresses in PR, issue, or commit text, and no hand edits to generated files. Git workflow approval stays a host setting; the rules still apply where a hook does not run. On Codex the hooks run only from a `maestria install codex` install.
