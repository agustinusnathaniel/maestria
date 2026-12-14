# ADR-CORE-037: Hooks as Deterministic Reinforcement

## Status

Accepted (2026-11-03). Confidence: medium. 2026-12-14: git-safety guard removed, git workflow approval left to the host; the environment-dump, generated-file, and email gates stay, verified live on five hosts; Codex installs drop the root `$schema` so Codex loads the hooks.

## Context

The consolidated plugin shipped no hooks ([CORE-034](ADR-CORE-034-consolidated-declarative-plugin.md): "Do not add executable scaffolding merely because a host supports it"), and the capability contract listed hooks as "intentionally absent; no concrete capability requires them". Two concrete needs exist:

- **Always-on core on Claude Code and ZCode.** Neither host lets a plugin ship always-on rules, so the core arrived only through the mode commands, and a session without a mode command ran without it. Both hosts add a plugin `SessionStart` hook's output to the context and re-run it after `/clear` and compaction.
- **Project customization.** `.maestria/workflow.md` and `.maestria/rules.md` are a promised feature; outside OpenCode and Pi they reach the session only if the model follows a text instruction to read them.

A host capability re-check on 2026-11-03 ([register](../../plugin-host-verification.md)) found plugin-shippable hooks on Claude Code, ZCode, Codex, Cursor, Devin, and Kimi Code, code-only hooks on OMP, native hooks on OpenCode and Pi, and no portable hooks on Hermes. Hosts differ in events, trust (Codex skips plugin hooks until the user trusts them), and failure mode (Devin and Kimi fail open).

## Decision

Ship hooks to put maestria's context into the session and to back up three rules whose failure leaks data or loses work silently. Git workflow approval (protected-branch commits and pushes, force pushes, commands that discard work, hook bypasses) is the user's host permission setting, not a maestria hook.

- **One policy, thin host adapters.** Each job is one script; `hooks/lib/hosts.mjs` maps each host's input and output format. The classifiers live once in `packages/shared/hook-policy`, which the OpenCode and Pi adapters import and the sync bundles into `hooks/lib/policy.mjs`.
- **Core loading** on Claude Code and ZCode: a `SessionStart` hook with matcher `startup|resume|clear|compact` prints the core as two parts, each under Claude Code's 10,000-character limit for one hook output, so the core returns after `/clear` and compaction. Their mode commands then carry only the mode body. Hosts that already load the core always-on get no core hook.
- **Project customization**: a `SessionStart` hook prints `.maestria/workflow.md` then `.maestria/rules.md` from the session's project root on Claude Code, ZCode, Cursor, Devin, and Codex. Mid-session edits apply after `/clear` or compaction (OpenCode and Pi re-read every turn).
- **Three gates** on the plugin hosts and the native adapters: a shell command that prints the whole environment, an edit to a file marked generated, and PR, issue, or commit text with an email address. Each asks where the host can ask (Claude Code, ZCode, Cursor's shell hook, OpenCode, Pi with a UI) and otherwise blocks with a message telling the agent to get the user's approval. OpenCode and Pi apply only the environment-dump gate; a config `deny` stays final.
- **Reviewer guard on Codex**: Codex no longer applies a role's `sandbox_mode`, so a `PreToolUse` hook denies edit-tool calls inside the `maestria-reviewer` subagent.
- **Codex install path**: Codex loads no plugin hooks from a package whose root `plugin.json` declares the Agent Plugins `$schema`, and Hermes rejects one without it. The published package keeps the `$schema`; `maestria install codex` and `update codex` drop it from their staged copy so Codex reads `.codex-plugin/plugin.json` and its hooks.

Opting out of the hooks means disabling the plugin's hooks with the host's own control.

## Consequences

- Positive: Claude Code and ZCode sessions get the always-on core without a mode command, after `/clear`, and after compaction; project customization reaches five more hosts without relying on the model. An environment dump, a generated-file hand edit, or an email address in outgoing text gets a deterministic check on the six plugin hosts, and environment dumps also on OpenCode and Pi. maestria adds no prompts to the user's git workflow.
- Negative: a model on a long turn can miss a git text rule (a protected-branch commit, a force push, `git reset --hard`) with no check behind it unless the user's host permissions catch the command. The package ships executable Node scripts, so a host without `node` on `PATH` silently skips them; Devin and Kimi Code skip a failing hook. Codex users must trust the hooks before they run, any plugin update asks again, and a marketplace-only Codex install runs no hooks. Codex checks `apply_patch` edits, not file writes made through the shell.
- Neutral: hooks never widen what a host allows; host permissions still decide.
- Verified live on 2026-12-14 against local model fixtures (no inference): Claude Code, Codex, and Kimi Code block or ask on all three gates and leave a git command and a source edit alone; OpenCode and Pi gate the environment dump. Cursor, Devin, and ZCode need their own backends and are covered only by hook-format tests ([register](../../plugin-host-verification.md)).

## Alternatives Considered

- **Keep hooks absent**: no executable surface, but Claude Code and ZCode keep running without the core outside mode commands.
- **Git-safety guard** (shipped 2026-11-03 to 2026-12-14): asked before protected-branch commits and pushes, force pushes, and commands that discard work, and blocked hook bypasses. Removed because it fired on routine git work, adding prompts on top of the user's own host settings, which already decide git approval.
- **No tool-call gates at all**: removed every prompt, but left environment dumps, generated-file edits, and email leaks with no check, and those fail silently.
- **Drop the root `$schema` from the published package**: lets every Codex install run the hooks, but Hermes refuses to install a package without it and the package stops being valid Agent Plugins v1.
- **Hooks as the only home of these rules**: smaller directives, but hooks fail open on several hosts and can be disabled, so the rules would vanish exactly when the hook does not run.
- **Claude Code output styles or a plugin main-thread agent for the core**: both are always-on channels, but they replace Claude Code's own instructions or the user's agent setting.

## Supersession

Supersedes the "hooks intentionally absent" stance in [CORE-034](ADR-CORE-034-consolidated-declarative-plugin.md) and its capability contract. Builds on [CORE-036](ADR-CORE-036-always-on-core-and-skill-map.md), which defines the always-on core the hooks load.

## Date

2026-11-03
