# Agent Plugin Capability Contract

## Purpose

Record the complete component audit for the consolidated package, reviewed 2026-10-12; host capabilities re-checked against official docs and source on 2026-11-03. Component support, selected resources, loader verification, and model behavior are separate claims. A runtime supporting a component does not require maestria to ship an unused hook, MCP service, or scheduled task.

## Semantic ownership

The directly installable `packages/agent-plugins/` root keeps all four host manifest directories. Core owns the methodology; the consolidated compiler composes an explicit output plan before writing it.

| Component | Package contract |
| --- | --- |
| Agents | One complete reviewer specialist, one shared `agents/reviewer.md` for every Markdown host (no per-host copies, no main-loop profile: the main session takes that role); a generated Codex TOML beside it as `agents/maestria-reviewer.toml` |
| Commands | Three slim modes in one shared `commands/` set, carrying the mode body and argument preservation; Devin, which has no commands component, gets the three modes as skills under `devin/skills/` that only its manifest selects |
| Rules | `rules/global.md` (OMP) and `rules/cursor/` (Cursor) keep their own formats. Each host that reads a plain session file gets its own, holding the always-on core and only its own host note, each checked against that host's cap: root `AGENTS.md` for Devin (always on, 16 KiB), `codex.agents.md` with the modes for Codex (installed by the CLI, 32 KiB), `hermes.context.md` for Hermes (manual, 20,000-character floor), and `kimi.system-prompt.md` with the modes for Kimi Code (`systemPromptPath`, 32 KiB) |
| Skills | The bundled `handoff`, `review-loop`, `implement`, `create-pull-request`, `docs-update`, `diagnose`, `recon`, and `architecture-plan` method skills; no role, command, or policy facades |
| Integrations | Core host notes (`packages/core/agent-directives/integrations/`) composed into the generated rules and profiles; not shipped as separate guides |
| Generation | Development-only profile metadata (`generation/profiles.json`); root host manifests are hand-edited and validated against the generated outputs |
| CLI | Standalone companion in `apps/maestria-cli`, not an executable plugin component |
| Hooks | Node scripts under `hooks/` ([CORE-037](adr/core/ADR-CORE-037-hooks-as-deterministic-reinforcement.md)): core loading on Claude Code and ZCode, project customization, the environment-dump guard, the generated-file guard, the email scan, and the Codex reviewer guard; registered by `hooks/hooks.json` (Claude Code, ZCode), `hooks/codex.json`, `hooks/cursor.json`, root `hooks.json` (Devin), and `kimi.plugin.json`. Codex runs them only from the `maestria install codex` copy, whose root `plugin.json` drops the Agent Plugins `$schema` (E-CODEX-CLI-23) |
| Automations, MCP | Intentionally absent; no concrete executable or service capability requires them |

The portable v1 manifest exposes the eight skills. It does not establish native agents, commands, policy injection, scheduling, permissions, or session lifecycle. See the [published specification](https://agent-plugins.org/specification). The existing OpenCode and Pi packages retain their native runtime adapters; Prime Agent and the former OMP/Hermes adapters remain retired.

## Native mappings

| Host/surface | Roles | Workflows and parent policy | Selection / limitation |
| --- | --- | --- | --- |
| Claude Code / Desktop Code | One reviewer profile, discovered by default | Three shared commands carry the mode body | Default `agents/` and `commands/` discovery passes strict validation; `disallowedTools` Write/Edit exclusion is enforced but is not a shell sandbox; no `model` key |
| Claude Cowork / Chat | Availability differs; Chat ignores plugin agents | Commands and utilities are supported | Do not promise Code's agents/settings/hooks on every Claude surface |
| Cursor | One reviewer profile (`agents/`) | Shared commands (`commands/`) and always-applied `rules/cursor/` rule | `readonly` is declared but not enforced for plugin-supplied agents; enforced for project `.cursor/agents/` copies written by `maestria configure cursor` at project level |
| Codex CLI / local desktop | Companion-installed reviewer TOML from `agents/maestria-reviewer.toml` (plugins cannot ship agents); Codex has not applied `sandbox_mode` from role files since 2026-08, so the reviewer's read-only role rests on its instructions plus a trusted plugin hook that blocks edit-tool calls (`apply_patch`, `Edit`, `Write`) when the hook input's `agent_type` is `maestria-reviewer` (source-verified field, not live-run; shell writes are not covered) | Companion-managed marked AGENTS block includes routing, policy, and per-turn mode keywords | Portable marketplace installation alone exposes the eight skills |
| ChatGPT / generic portable clients | No portable role component | No portable mode or policy component | Skill-only discovery; no implied companion installation |
| Kimi Code | One reviewer profile | Shared commands and complete `systemPromptPath` bootstrap (`kimi.system-prompt.md`) | `disallowedTools: [Write, Edit]` (tool names are in the [register](plugin-host-verification.md#kimi-code)); unknown keys ignored; no built-in-profile remapping; no agent model field; plugins can ship hooks (block only, no ask) |
| Devin local / cloud | Custom profiles load locally; cloud does not load them | Root `AGENTS.md` core (Devin reads its first 16 KiB); no plugin commands component, so modes ship as skills (`/maestria:<mode>`, `@skills:<mode>`) | Manifest selects `skills/` and `devin/skills/`; no denylist; the reviewer's `allowed-tools: [read, grep, glob]` allowlist enforces read-only; plugins can ship hooks (best effort, fail open) |
| ZCode | One reviewer profile (discovered from `agents/`) | Three shared commands carrying the mode body; policy comes from the SessionStart hook context | `disallowedTools` removes `Write`/`Edit` from subagent tools per ZCode source, not live-run; ZCode has no plugin rules component, but plugins can ship hooks (seven events, including SessionStart context and PreToolUse ask) |
| OMP | One reviewer task profile | Three shared commands and one always-apply `rules/global.md` | No denylist, but a `tools` allowlist can enforce read-only; hooks are executable extensions only; `.toml` files not loaded |
| Hermes | No portable native profiles | Optional manual project context (`hermes.context.md`), separate from skill installation | No Python route; portable skills are named `<plugin>:<skill>` from v0.22.6; context files past the model-dependent cap (floor 20,000 characters) are truncated |

Every shared command in `commands/` carries only the mode body and argument preservation; policy and routing come from each host's always-on rule, context, or SessionStart hook.

## Verification levels

Evidence detail, versions, and dates live in the [host verification register](plugin-host-verification.md); this contract records only what ships and how far verification reaches. Plugin read-only metadata is host-dependent and recorded per host rather than assumed.

- **Claude Code:** offline real-CLI fixture plus strict validation; no paid inference. See [Claude Code](plugin-host-verification.md#claude-code).
- **Codex CLI:** source inspection plus package and installer tests; live smoke for the marketplace path. Companion supplies native agents and instructions. See [Codex CLI](plugin-host-verification.md#codex-cli).
- **Codex desktop:** docs-only, no CLI parity claim. See [Codex desktop](plugin-host-verification.md#codex-desktop).
- **Cursor:** live probe; plugin `readonly` not enforced, project copies enforced; desktop untested. See [Cursor](plugin-host-verification.md#cursor).
- **Kimi Code:** source inspection; not live-run. See [Kimi Code](plugin-host-verification.md#kimi-code).
- **Devin:** live discovery; task execution not run. See [Devin](plugin-host-verification.md#devin).
- **ZCode:** source inspection; not live-run. See [ZCode](plugin-host-verification.md#zcode).
- **OMP:** live loader probe plus a superseded-layout install lifecycle probe; no task spawn. See [OMP](plugin-host-verification.md#omp).
- **Hermes:** docs-only portable contract; skill-only installation. See [Hermes](plugin-host-verification.md#hermes).

A doctor command, dry-run installation, accepted unknown frontmatter, or resolved selector is insufficient proof of activation or enforcement. Historical fourteen-skill/zero-command and eight-profile probes describe retired layouts and are not current acceptance evidence.

## Whole-package acceptance

Verify semantic components and parent/child context, every manifest resource, archive reachability, npm staging, native settings preservation, lifecycle ownership, no-write preflight failures, and unrelated-file preservation. Published archives exclude generation tooling and tests. Generic config preflight and the consolidated compiler validate before writes; processing errors must return failure in all CLI modes.

MCP remains an available host capability unused by this package; hooks are selected per host as above, and each host's own control disables them. Automations belong to host scheduling APIs and are not installed by these manifests. Permission, trust, sandbox, model, and session-state controls remain host-owned. Plugin-host evidence lives in the [host verification register](plugin-host-verification.md); non-plugin runtime evidence stays in the [runtime support matrix](runtime-support-matrix.md). This contract defines the consolidated component selection.
