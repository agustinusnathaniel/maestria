# ADR-CORE-037: Hooks as Deterministic Reinforcement

## Status

Accepted (2026-11-03). Confidence: medium. 2026-12-14: tool-call guards removed; hooks now only load context, plus the Codex reviewer guard, and never ask for permission.

## Context

The consolidated plugin shipped no hooks ([CORE-034](ADR-CORE-034-consolidated-declarative-plugin.md): "Do not add executable scaffolding merely because a host supports it"), and the capability contract listed hooks as "intentionally absent; no concrete capability requires them". Two concrete needs exist:

- **Always-on core on Claude Code and ZCode.** Neither host lets a plugin ship always-on rules, so the core arrived only through the mode commands, and a session without a mode command ran without it. Both hosts add a plugin `SessionStart` hook's output to the context and re-run it after `/clear` and compaction.
- **Project customization.** `.maestria/workflow.md` and `.maestria/rules.md` are a promised feature; outside OpenCode and Pi they reach the session only if the model follows a text instruction to read them.

A host capability re-check on 2026-11-03 ([register](../../plugin-host-verification.md)) found plugin-shippable hooks on Claude Code, ZCode, Codex, Cursor, Devin, and Kimi Code, code-only hooks on OMP, native hooks on OpenCode and Pi, and no portable hooks on Hermes. Hosts differ in events, trust (Codex skips plugin hooks until the user trusts them), and failure mode (Devin and Kimi fail open).

## Decision

Ship hooks only to put maestria's context into the session. Which tool calls need the user's approval is the host's permission setting, not a maestria hook: no plugin hook asks the user to approve a command or edit, and the OpenCode and Pi adapters apply no git, environment, generated-file, or email classifier to tool calls.

- **One script per job, thin host adapters.** `hooks/lib/hosts.mjs` maps each host's input and output format.
- **Core loading** on Claude Code and ZCode: a `SessionStart` hook with matcher `startup|resume|clear|compact` prints the core as two parts, each under Claude Code's 10,000-character limit for one hook output, so the core returns after `/clear` and compaction. Their mode commands then carry only the mode body. Hosts that already load the core always-on get no core hook.
- **Project customization**: a `SessionStart` hook prints `.maestria/workflow.md` then `.maestria/rules.md` from the session's project root on Claude Code, ZCode, Cursor, Devin, and Codex. Mid-session edits apply after `/clear` or compaction (OpenCode and Pi re-read every turn).
- **Reviewer guard on Codex**: Codex no longer applies a role's `sandbox_mode`, so a `PreToolUse` hook denies edit-tool calls inside the `maestria-reviewer` subagent. It keeps a maestria role inside its own contract and never prompts the user.

The git, environment, generated-file, and email rules live in the directive text alone. Opting out of the remaining hooks means disabling the plugin's hooks with the host's own control.

## Consequences

- Positive: Claude Code and ZCode sessions get the always-on core without a mode command, after `/clear`, and after compaction; project customization reaches five more hosts without relying on the model. maestria adds no permission prompts and no blocks to the user's own commands, so the user's host settings alone decide approval friction.
- Negative: a model on a long turn can miss a text rule (a protected-branch commit, a force push, `git reset --hard`, printing the environment, hand-editing a generated file, an email in PR text) with no check behind it unless the user's host permissions catch the command. The package still ships executable Node scripts, so a host without `node` on `PATH` silently skips them. Codex users must trust the hooks before they run, and any plugin update asks again.
- Neutral: hooks never widen what a host allows; host permissions still decide.
- Live behavior is unverified on every host; the [register](../../plugin-host-verification.md) lists the checks to run.

## Alternatives Considered

- **Keep hooks absent**: no executable surface, but Claude Code and ZCode keep running without the core outside mode commands.
- **Tool-call guards that ask or block** (shipped 2026-11-03 to 2026-12-14): a shared classifier asked before protected-branch commits and pushes, force pushes, commands that discard work, whole-environment dumps, generated-file edits, and email addresses in outgoing text, blocked hook bypasses, and became a block on hosts without ask. Removed because approval friction belongs to the user's host settings, not the plugin: maestria should not add prompts or blocks the user did not configure.
- **Hooks as the only home of these rules**: smaller directives, but hooks fail open on several hosts and can be disabled, so the rules would vanish exactly when the hook does not run.
- **Claude Code output styles or a plugin main-thread agent for the core**: both are always-on channels, but they replace Claude Code's own instructions or the user's agent setting.

## Supersession

Supersedes the "hooks intentionally absent" stance in [CORE-034](ADR-CORE-034-consolidated-declarative-plugin.md) and its capability contract. Builds on [CORE-036](ADR-CORE-036-always-on-core-and-skill-map.md), which defines the always-on core the hooks load.

## Date

2026-11-03
