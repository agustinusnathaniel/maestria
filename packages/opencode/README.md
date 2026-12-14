# @maestria/opencode

An [OpenCode](https://opencode.ai/v2/docs/) plugin that provides maestria's main loop and reviewer, shared engineering rules, workflow modes, and methodology skills.

> This package is part of the maestria project. See [VISION.md](https://github.com/agustinusnathaniel/maestria/blob/main/VISION.md) for the project vision, motivation, and scope.

## Compatibility

| OpenCode             | `@maestria/opencode` |
| -------------------- | -------------------- |
| V2 (2.0.28 or later) | 0.9.0 and later      |
| V1                   | 0.8.0 and earlier    |

From 0.9.0 the package is an OpenCode V2 plugin; OpenCode V1 cannot load it. To stay on OpenCode V1, pin `@maestria/opencode@0.8.0` in the V1 `plugin` array.

## Installation

```bash
opencode plugin add @maestria/opencode
```

This installs the package and adds it to the global `plugins` list. Update with `opencode plugin update @maestria/opencode` and remove with `opencode plugin remove @maestria/opencode`, or let the [maestria CLI](https://maestria.sznm.dev/cli/) manage it (`maestria install opencode`, `maestria update opencode`, `maestria uninstall opencode`). For a single project, add it to `plugins` in that project's `opencode.json(c)` instead. Select the `maestria` agent for the main loop; the plugin keeps your configured default agent.

Coming from OpenCode V1: V2 ignores the V1 `plugin` array, so add the package with the command above. `maestria update opencode` moves a V1 entry for you.

## What It Provides

- **Agents**: `maestria` (a primary agent: the main loop that investigates, designs, implements, and delivers, and may dispatch any subagent) plus `reviewer` for independent review, each with its own permission rules.
- **Global rules**: added to every agent-loop and compaction request. Delivery ownership (workflow modes, autonomous commit, push, and PR, and PR slicing) lives in the `maestria` agent; the plugin also adds it for OpenCode's own primary agents such as `build` and `plan`. Subagent sessions (any session with a parent, such as `general` or `explore` dispatched by the main session) and the reviewer go without it, so delivery stays with the session that dispatched them.
- **Workflow modes**: the full method, research-only, and fast modes as slash commands or bare keywords (see `ModeKeyword` in `packages/shared/mode/src/index.ts`).
- **Skills**: the method skills the main loop's skill map names (`recon`, `architecture-plan`, `diagnose`, `implement`, `docs-update`, `create-pull-request`, `review-loop`) plus `handoff`. A project skill with the same ID takes precedence.
- **Git safety**: blocks `--no-verify` on the `shell` tool, and asks through OpenCode's permission prompt before commits or pushes to protected branches, force pushes, commands that discard work, and commands that print the whole environment (`env`, `printenv`, or `export -p` alone). A config `deny` stays final.
- **Project customization**: `.maestria/workflow.md` and `.maestria/rules.md` at the project root are read on every model request, so edits apply without a reload. A missing file is skipped; a directory, unreadable file, or link resolving outside the project fails the request instead of running without it.

## Workflow Modes

```text
fein: implement and review the change
sonar investigate the module
/blitz fix the typo
```

Keywords match case-insensitively outside code spans; when several appear, `fein` wins over `sonar`, which wins over `blitz`. The mode's instructions replace the keyword in the stored prompt, so they persist across tool continuations and reloads, show in desktop and web history, and apply only to that turn. Attachments are kept. Keywords apply to whichever agent is selected. Turn off bare keywords with plugin options; slash commands stay available:

```json
{
  "plugins": [
    {
      "package": "@maestria/opencode",
      "options": { "modes": { "disabledKeywords": ["blitz"] } }
    }
  ]
}
```

## Support / Platform Notes

- An [Effect plugin](https://opencode.ai/v2/docs/build/plugins/effect/): `effect` and `@opencode/plugin` are peer dependencies supplied by the host. Registrations close with the plugin scope.
- Uses agent, command, and skill transforms plus the `prompt`, `context`, and `compaction` session hooks. It adds no tools, [CLI extension](https://opencode.ai/v2/docs/build/plugins/cli/), or [RPC](https://opencode.ai/v2/docs/build/plugins/rpc/) methods, and stores nothing.
- Rules are prompt guidance, not a sandbox. Agent permissions are configuration, subject to [Console](https://opencode.ai/v2/docs/console/) workspace policies; the plugin does not evaluate permissions itself.
- Makes no network calls of its own.

## Development

Edit shared directives in `packages/core/agent-directives/` and the agent permission maps in `generation/agents.ts`, which translates them to ordered OpenCode permission rules. Generated agents, commands, rules, and skills are not hand-authored. From the repository root:

```bash
scripts/sync-all
scripts/check-sync
pnpm --filter @maestria/opencode test
pnpm --filter @maestria/opencode build
pnpm e2e:opencode
```

The E2E probe needs an OpenCode V2 CLI on `PATH` (or `OPENCODE_BIN`). It starts the host with an isolated home, config, and workspace plus a local fake provider, drives real prompts, commands, and compaction without paid inference, and writes its checks and wire evidence to `artifacts/opencode-evidence.json`. Set `MAESTRIA_OPENCODE_PLUGIN=@maestria/opencode@<version>` to run it against a published version.

## Documentation and Changelog

- [User-facing documentation](https://maestria.sznm.dev/opencode/) on the docs site
- [Changelog](https://github.com/agustinusnathaniel/maestria/blob/main/packages/opencode/CHANGELOG.md)

## License

MIT
