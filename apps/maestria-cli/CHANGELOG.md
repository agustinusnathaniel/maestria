# maestria

## 0.19.2

### Patch Changes

- [#488](https://github.com/agustinusnathaniel/maestria/pull/488) [`5a27726`](https://github.com/agustinusnathaniel/maestria/commit/5a2772688c2f10478ba2509026129ef941a76c4d) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Speed up `update`, `status`, and `check`: concurrent checks share one latest-version lookup per package, run alongside the host checks, Codex's plugin list is filtered to the maestria marketplace, and one `@maestria/agent-plugins` download serves every host updated in the same run. Interactive `update` shows a spinner while detecting, and offers a platform whose latest version could not be checked instead of reporting it up to date. Concurrent lookups no longer drop entries from the offline version cache.

## 0.19.1

### Patch Changes

- [#484](https://github.com/agustinusnathaniel/maestria/pull/484) [`e4621f4`](https://github.com/agustinusnathaniel/maestria/commit/e4621f413f9c89e3cafacdba3102a20291ab9f5e) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - `maestria install codex` and `maestria update codex` now stage the plugin so Codex loads its hooks. Codex skips plugin hooks for a package whose root `plugin.json` declares the Agent Plugins schema, so it previously ran none of maestria's hooks (project context, the environment-dump, generated-file, and email gates, and the reviewer guard). The published package keeps the schema that portable hosts such as Hermes require.

## 0.19.0

### Minor Changes

- [#461](https://github.com/agustinusnathaniel/maestria/pull/461) [`541c80b`](https://github.com/agustinusnathaniel/maestria/commit/541c80b1fecdc72100612b446ff7413bebef02a5) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Remove obsolete CLI compatibility code. `maestria doctor` is removed. `update` and `uninstall` no longer remove skill copies installed by CLI versions before 2026-10-13; remove those copies by hand with the `skills` CLI. `install`, `update`, and `uninstall` no longer move OpenCode V1 `plugin` entries; the CLI manages only the V2 `plugins` array and still requires OpenCode 2.0.28 or later.

- [#461](https://github.com/agustinusnathaniel/maestria/pull/461) [`541c80b`](https://github.com/agustinusnathaniel/maestria/commit/541c80b1fecdc72100612b446ff7413bebef02a5) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - `maestria plugin validate` is removed; `maestria plugin install` now stages only `@maestria/agent-plugins` from npm and no longer accepts a source argument (local directories and other packages are not staged). An existing `--destination` is still refused.

## 0.18.0

### Minor Changes

- [#443](https://github.com/agustinusnathaniel/maestria/pull/443) [`a08e54f`](https://github.com/agustinusnathaniel/maestria/commit/a08e54f039f1fb35b8b4e6d305431a330d830b47) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Per-host session files: each host that reads a plain session file now gets its own, holding the always-on core and only its own host note, and the build fails if one exceeds that host's cap. The root `AGENTS.md` is Devin's (under Devin's 16 KiB always-on limit, so its tail is no longer cut off), and Devin's three modes ship as skills it selects from `devin/skills/` (`/maestria:fein <task>` in the CLI or Desktop, `@skills:fein <task>` in the web app). `maestria install codex` now installs `codex.agents.md` (core and modes) into the managed block, and Hermes users add `hermes.context.md` as project context. Host notes and docs now record that Codex no longer applies a reviewer role's `sandbox_mode`, that Devin and OMP tool allowlists can enforce read-only, and the hook support of Claude Code, Codex, Cursor, Devin, Kimi Code, ZCode, and OMP.

- [#447](https://github.com/agustinusnathaniel/maestria/pull/447) [`a10604c`](https://github.com/agustinusnathaniel/maestria/commit/a10604c9fb1a2363b9e5a6ed842c1dd6c3e1a770) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - The reviewer's read-only role is enforced on more hosts. On Devin the reviewer profile now sets `allowed-tools: [read, grep, glob]`, so it gets read tools only and no shell. On Codex, which no longer applies a role's `sandbox_mode`, a plugin hook blocks edit-tool calls (`apply_patch`, `Edit`, `Write`) inside the `maestria-reviewer` subagent once you trust the plugin hooks; shell writes are not covered. The Codex reviewer TOML, from the package and from `maestria configure codex`, no longer writes the inert `sandbox_mode = "read-only"` line. Claude Code ignores the Devin key (checked with strict validation and an offline reviewer run), and Kimi Code, ZCode, and Cursor document that they ignore keys they do not know.

## 0.17.0

### Minor Changes

- [#432](https://github.com/agustinusnathaniel/maestria/pull/432) [`830b22d`](https://github.com/agustinusnathaniel/maestria/commit/830b22db5b9e6381837f89f38f5b161d06e56f7e) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - **Breaking:** `@adventurer`, `@architect`, and `@builder` are removed on every host. The main session now works as one main loop: it does recon, design, and implementation itself, loads the new `recon` and `architecture-plan` method skills when a task needs them, and dispatches only `@reviewer` for an independent check of meaningful changes. The builder's implementation judgment now lives in the always-on rules. On OpenCode the orchestrator can read, search, edit, and run the same shell commands the builder could. On Pi, modes no longer block main-session edits, and `sonar` blocks edits and subagent dispatch. `maestria configure` lists only `reviewer`, and stored model settings for the removed roles are ignored.

## 0.16.2

### Patch Changes

- [#414](https://github.com/agustinusnathaniel/maestria/pull/414) [`bffec3c`](https://github.com/agustinusnathaniel/maestria/commit/bffec3cf423ed63b8baf432f91613d61ba3c87b2) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Fix CLI commands found broken in a full real-host sweep. `maestria update opencode` no longer fails with "Plugin is not configured" when OpenCode has not yet loaded the plugins for the current directory. `--json` and piped output no longer contain spinner frames. `uninstall` succeeds with "Not installed" when a platform has nothing to remove. `configure pi` works right after `install pi`. Text update output reports already-current platforms as up to date, host failures omit internal stack frames, `configure` failures no longer end in a bare "Canceled", and `-v` prints the version.

- [#416](https://github.com/agustinusnathaniel/maestria/pull/416) [`6a3d319`](https://github.com/agustinusnathaniel/maestria/commit/6a3d31914fd3e8c7497096a26daa49e49dba5822) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - `maestria install` and `update opencode` no longer migrate a `@maestria/opencode-v2` preview entry; that internal preview package is deprecated in favor of `@maestria/opencode`. Remove a leftover entry with `opencode plugin remove @maestria/opencode-v2`.

## 0.16.1

### Patch Changes

- [#410](https://github.com/agustinusnathaniel/maestria/pull/410) [`b64d5fc`](https://github.com/agustinusnathaniel/maestria/commit/b64d5fc4cfd61f01d126d23a41371c178298b2ed) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - `maestria check <platform>` now names the package the platform actually installs. Kimi Code, Cursor, OMP, Claude Code, Codex, and Hermes report `@maestria/agent-plugins` instead of a nonexistent `@maestria/<platform>` package such as `@maestria/kimi-code`; OpenCode and Pi messages are unchanged.

## 0.16.0

### Minor Changes

- [#149](https://github.com/agustinusnathaniel/maestria/pull/149) [`83ef36a`](https://github.com/agustinusnathaniel/maestria/commit/83ef36a5783dff1956624cdedfa52f04e5a0e1a6) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - `maestria install`, `update`, and `uninstall opencode` now manage the OpenCode V2 plugin through `opencode plugin add`, `update`, and `remove`, and fail on OpenCode V1 or V2 releases older than 2.0.28, with a pointer to `@maestria/opencode@0.8.0` for V1. Install and update move a maestria entry from the V1 `plugin` array to `plugins` and replace a `@maestria/opencode-v2` preview entry, keeping other plugins and comments outside the V1 array; the new entry is added before old ones are removed, so a failed download leaves the previous entry in place; a pinned `update --version` keeps the entry's plugin options; uninstall removes the plugin instead of printing manual steps. `maestria configure opencode` writes the V2 `agents.<name>.model` key and removes a V1 `agent.<name>.model` for the same agent.

## 0.15.0

### Minor Changes

- [#391](https://github.com/agustinusnathaniel/maestria/pull/391) [`453c530`](https://github.com/agustinusnathaniel/maestria/commit/453c5308b893d9ec19c20cd2d90518d277609b35) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Remove `maestria setup`. It only checked whether codegraph, agent-browser, and opensrc were installed, ran xtarterize, and installed external skill repositories through the `skills` CLI; run those tools directly instead, for example `npx skills add agustinusnathaniel/skills -g` for the engineering skills maestria's specialists name. `maestria plugin validate` and `plugin install` no longer validate MCP configuration: maestria ships no MCP server, so a package that declares `mcp.json` is now rejected, and the JSON report's `validationScope` is `portable-manifest-skills`.

- [#390](https://github.com/agustinusnathaniel/maestria/pull/390) [`bc0f4f9`](https://github.com/agustinusnathaniel/maestria/commit/bc0f4f905e02b644795ff38ed488ccd713e9b946) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Remove the `@maestria/omp` native executable and retire `maestria configure omp` per-agent models. `install`, `update`, `uninstall`, `check`, and `status` keep accepting `omp` and now stage the shared `@maestria/agent-plugins` portable skills with native `task()` dispatch. Session hooks, tool interception, review-mode enforcement, goal mirroring, and agent file deployment do not carry over; remove the retired package (`omp plugin uninstall @maestria/omp`) before installing.

- [#390](https://github.com/agustinusnathaniel/maestria/pull/390) [`bc0f4f9`](https://github.com/agustinusnathaniel/maestria/commit/bc0f4f905e02b644795ff38ed488ccd713e9b946) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Remove the `prime-agent` platform and withdraw the `@maestria/prime-agent` package. `install`, `update`, `uninstall`, `check`, and `configure` no longer accept `prime-agent`. Oh My Pi coverage continues through the shared plugin skills.

- [#390](https://github.com/agustinusnathaniel/maestria/pull/390) [`bc0f4f9`](https://github.com/agustinusnathaniel/maestria/commit/bc0f4f905e02b644795ff38ed488ccd713e9b946) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Stop installing the `create-pull-request` and `docs-update` skills through the `skills` CLI: every maestria package now bundles them. `install`, `update`, and `setup` no longer accept `--skills`, `--exclude-skills`, or `--maestria-skills` and fail with a pointer if one is passed. `update` and `uninstall` remove the copies earlier CLI versions installed, using the existing ownership record, and leave copies you installed yourself alone; `doctor` reports any copies that remain. `setup --skill-source` still installs external skill repositories such as `agustinusnathaniel/skills`.

- [#390](https://github.com/agustinusnathaniel/maestria/pull/390) [`bc0f4f9`](https://github.com/agustinusnathaniel/maestria/commit/bc0f4f905e02b644795ff38ed488ccd713e9b946) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Consolidate Codex, Claude Code, Cursor, Kimi Code, Devin, ZCode, and portable Agent Plugins resources into one declarative plugin package. Native installers retain platform identifiers and managed ownership while fetching the shared archive. Remove the former standalone source packages; native runtime integrations remain separate.

### Patch Changes

- [#390](https://github.com/agustinusnathaniel/maestria/pull/390) [`bc0f4f9`](https://github.com/agustinusnathaniel/maestria/commit/bc0f4f905e02b644795ff38ed488ccd713e9b946) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Install `@maestria/agent-plugins` straight from the package root, following the PostHog and Cursor pstack layout: the host manifests sit at the root and select shared `agents/`, `commands/`, `rules/`, and `skills/` folders, with no nested installation bundle or duplicate component tree. Each specialist profile and workflow command carries its complete role, routing, and global policy, composed from canonical core directives at sync, so no host depends on preloading role or policy skills. Codex profiles are generated TOMLs with complete instructions. One root `AGENTS.md` carries the global policy and routing for Devin, Kimi Code (through `systemPromptPath`), Codex (installed by the CLI), and Hermes, with a short note per host; only OMP and Cursor keep their own rule files because their formats differ.
  
  The documentation now has one Installation page and one Usage page with a section per host, including separate CLI and desktop setup for Codex and Claude Code. The former per-host page URLs redirect to those sections.
  
  Codex profile updates keep model settings when a prompt contains TOML-like text, and sync dry runs that hit a processing error now fail preflight before anything is written.

- [#390](https://github.com/agustinusnathaniel/maestria/pull/390) [`bc0f4f9`](https://github.com/agustinusnathaniel/maestria/commit/bc0f4f905e02b644795ff38ed488ccd713e9b946) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Ship one profile per specialist in `agents/<role>.md` for every Markdown host, with each host's read-only control in shared frontmatter, and one set of workflow commands in `commands/`. Per-host agent and command copies, the dispatcher-only orchestrator profile, and Devin's mode skill exports are removed; Devin routes mode keywords through its always-on policy. Codex profiles are generated beside the Markdown as `agents/maestria-<role>.toml`.
  
  Fix Kimi read-only profiles, which denied `WriteFile` and `StrReplaceFile` (names current Kimi does not use) instead of `Write` and `Edit`. ZCode research and review profiles now deny `Write` and `Edit` as well. The architect is now read-only on every host, matching OpenCode, Pi, and Codex: it returns ADR content for `@writer` to persist. Devin no longer auto-loads the OMP-specific root rule beside its own always-on `AGENTS.md`. Remove an exclamation-mark-before-backtick sequence from the global rules that ZCode and Claude Code commands would run as inline shell, drop the unused `name` key from command frontmatter, and select ZCode agents and commands by directory, the only form ZCode reads. Profiles drop `model: inherit`, which matches the hosts' default. `maestria update cursor` carries a configured model from an earlier Cursor-only profile copy onto the shared profile.
  
  Release the CLI and plugin together: the updated CLI reads Codex profiles from `agents/maestria-<role>.toml` and configures Cursor models in `agents/<role>.md`, so run `maestria update cursor` before `maestria configure cursor` on an existing install.

## 0.14.0

### Minor Changes

- [#383](https://github.com/agustinusnathaniel/maestria/pull/383) [`7e40875`](https://github.com/agustinusnathaniel/maestria/commit/7e4087547b6bb2396904be3251e2f8c635c532f6) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Pin the Pi subagent prerequisite to its supported range instead of installing bare latest. `pi install npm:@gotgenes/pi-subagents` tracked the registry's latest line, so a new upstream major could change what an install puts on a user's machine and put it outside the `@maestria/pi` peer range. A failure to install the prerequisite is still ignored so it cannot block the main package install.

## 0.13.5

### Patch Changes

- [#375](https://github.com/agustinusnathaniel/maestria/pull/375) [`38e894b`](https://github.com/agustinusnathaniel/maestria/commit/38e894b7a8af67101ba31114d137c396bb764e51) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Isolate temporary npm archives, preserve installed files when downloads fail, and propagate command cancellation and unexpected probe failures.

  Correct SemVer prerelease precedence and reject malformed numeric identifiers.

## 0.13.4

### Patch Changes

- [#350](https://github.com/agustinusnathaniel/maestria/pull/350) [`a2b3756`](https://github.com/agustinusnathaniel/maestria/commit/a2b3756e1bfc4f7a318f5056bbf32f4d1102e76e) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Use versions already detected when choosing interactive updates, avoiding duplicate checks and inconsistent choices. Skip latest-version lookups in install, uninstall, doctor, setup, and bulk updates when those commands only need installation state.

## 0.13.3

### Patch Changes

- [#343](https://github.com/agustinusnathaniel/maestria/pull/343) [`ec3c94d`](https://github.com/agustinusnathaniel/maestria/commit/ec3c94d47663d3fb339ee249869071ea7795ac17) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Keep recorded skill ownership after a failed add or removal when another skill succeeds, so retries can recover safely. Verify project-scoped setup sources in the requested directory and recognize xtarterize JSON status responses containing nested data.

- [#341](https://github.com/agustinusnathaniel/maestria/pull/341) [`19c70ae`](https://github.com/agustinusnathaniel/maestria/commit/19c70aeaab15638a151466089c8c0c0a34d3f661) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Clarify global scope and cancel semantics in `maestria setup`. maestria skill prompts, review lines, summary output, and action reports now carry global scope labels, and the final confirm states the target directory role plus full cancel semantics. Display strings only, no behavior change.

## 0.13.2

### Patch Changes

- [#339](https://github.com/agustinusnathaniel/maestria/pull/339) [`8e0ca35`](https://github.com/agustinusnathaniel/maestria/commit/8e0ca35b67a54223d25c496d349e1e815bcb0937) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Fail loud when `--compact` is passed to `maestria check` or `maestria doctor`. These commands have no compact rendering, so they now exit 1 with guidance to use `--json` or `--quiet` instead of silently ignoring the flag.

- [#337](https://github.com/agustinusnathaniel/maestria/pull/337) [`8b8d54e`](https://github.com/agustinusnathaniel/maestria/commit/8b8d54e5649af9400f39b236c07bad92b8a4a841) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Skip redundant `maestria setup` confirmations when there is nothing to change. Selections left unchanged no longer trigger the trailing skills confirmation, fully no-op plans exit 0 with an already-set-up summary instead of prompting, and the ecosystem picker labels detected tools as already installed.

## 0.13.1

### Patch Changes

- [#335](https://github.com/agustinusnathaniel/maestria/pull/335) [`cd5fc25`](https://github.com/agustinusnathaniel/maestria/commit/cd5fc2544d3957088bed0c0c4f22938827bb4b3d) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Tidy `maestria doctor` human output without changing JSON or behavior. Observed lists show managed skills only with an omitted count pointing to `--json` for the full list, platforms sharing one agent inventory render it once with later platforms referencing the first, and Next shows a single actionable step (install first, then record, then the first remaining step).

## 0.13.0

### Minor Changes

- [#322](https://github.com/agustinusnathaniel/maestria/pull/322) [`971ff4b`](https://github.com/agustinusnathaniel/maestria/commit/971ff4b7378ddd8654b97196cd19fce4343185ed) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Add the `docs-update` methodology skill as a standalone root skill and distribute it through the existing skills CLI selection. Fresh installs default to `create-pull-request` plus `docs-update`; recorded per-platform choices (including `[]`) are preserved exactly, and updates of legacy installs without a record infer only `create-pull-request`, never silently adding the new skill. The selection record moves to version 2 only with per-skill observed source/path; reconcile, preflight, removal guards, and uninstall now operate per skill with partial successes recorded recoverably and failed skills never marked installed. Interactive update still reviews skills with final confirmation when plugins are already current. Core keeps only a short docs obligation plus the skill pointer.

- [#323](https://github.com/agustinusnathaniel/maestria/pull/323) [`5fc031e`](https://github.com/agustinusnathaniel/maestria/commit/5fc031e21b261a2335f9670051b176e735c6e84d) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Add read-only `maestria doctor` diagnostics for skill setup. Per platform it reports plugin install state from detection, the recorded skill selection from `skills.json`, and the tool-observed inventory from `skills list --json`, with unmanaged copy warnings, shared canonical path notes, and actionable next commands. Supports `--json` and `--quiet`; home directories in paths render as `~`. A corrupt record fails loud before any observation; unknown platforms or agents degrade honestly with a note. No installs, updates, removals, or record writes.

- [#328](https://github.com/agustinusnathaniel/maestria/pull/328) [`f4376e8`](https://github.com/agustinusnathaniel/maestria/commit/f4376e8f62c1229e807851bd44abdbdc62edae92) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Add optional `maestria setup` coordinator across ecosystem tools and skills. Detection stays read-only (platforms, record, doctor snapshot, binary `--version` probes, xtarterize PATH lookup); mutations run only after the review screen plus final confirm. Ecosystem tools report detected or manual steps and are never auto-installed; xtarterize runs `add agent/skills-install --json --cwd <dir>` gated on the JSON status field with `.gitignore` changes reported; skill sources install per-source project/global scope via the skills CLI transport; maestria skills reuse the existing selection record and `--skills`/`--exclude-skills` semantics with no other state writes. Non-TTY requires full flags plus `--yes`; reports are per action with resume guidance and idempotent reruns.

- [#320](https://github.com/agustinusnathaniel/maestria/pull/320) [`6430ee9`](https://github.com/agustinusnathaniel/maestria/commit/6430ee95ed03908e535e2e069e0672fda4e5eaef) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Install, update, and reconcile the `create-pull-request` methodology skill through the official `skills` CLI instead of bundling skill bodies into plugins. `install` and `update` accept `--skills` (CSV, or `none`), `--exclude-skills` (CSV), and `--yes`; per-platform selections persist only after actual success, independently installed copies are never adopted or deleted, and shared native skill directories are preserved while another owned platform still uses them. The visual-evidence procedure lives once in the root skill, with the core and integration routers pointing at it.

## 0.12.5

### Patch Changes

- [#308](https://github.com/agustinusnathaniel/maestria/pull/308) [`eab744f`](https://github.com/agustinusnathaniel/maestria/commit/eab744fa8567ac3aa7e63c87117a9f9b4fb018bd) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Fix `maestria update` falsely reporting failure for host plugin upgrades. The OpenCode update ran under the shared 30s command timeout while cold plugin fetches take tens of seconds, so the host was killed mid-install after the new payload was already written (a retry then reported "up to date"). All host plugin install/update commands (OpenCode, Claude Code, Codex CLI, Hermes) now share the generous 120s deadline, and failed commands report the exit code or timeout plus the captured stderr/stdout instead of a bare "Command failed" message.

## 0.12.4

### Patch Changes

- [#303](https://github.com/agustinusnathaniel/maestria/pull/303) [`50c940f`](https://github.com/agustinusnathaniel/maestria/commit/50c940fbcf3a0c60ec0728fc8ad97e455faead0d) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Respect terminal unicode support in CLI group-multiselect fallback prompt (ASCII glyphs on non-unicode terminals).

  Custom toggle-all renderer and instructions are retained, unicode terminals are unchanged, and the fallback now matches native @clack/prompts ASCII glyphs.

## 0.12.3

### Patch Changes

- [#293](https://github.com/agustinusnathaniel/maestria/pull/293) [`5e3046e`](https://github.com/agustinusnathaniel/maestria/commit/5e3046ee97c9223c8a184aa6ad63a33b52286c94) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Internal deduplication across platform handlers, model configuration, and plugin validation. No CLI behavior, output, or exit-code changes.

## 0.12.2

### Patch Changes

- [#282](https://github.com/agustinusnathaniel/maestria/pull/282) [`2394993`](https://github.com/agustinusnathaniel/maestria/commit/239499367ab8abc3094be5800c0ad61f86e388b6) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Stop publishing generated JavaScript sourcemaps from the CLI and platform packages to reduce published package sizes while keeping the compiled runtime artifacts unchanged.

## 0.12.1

### Patch Changes

- [#278](https://github.com/agustinusnathaniel/maestria/pull/278) [`c770954`](https://github.com/agustinusnathaniel/maestria/commit/c7709544f12393c98fa44b966cafc452a0aa5f84) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Clarify installation paths, prerequisites, and support boundaries in package documentation. Separate contributor validation from user setup and remove stale pre-release wording.

## 0.12.0

### Minor Changes

- [#265](https://github.com/agustinusnathaniel/maestria/pull/265) [`4dcbf04`](https://github.com/agustinusnathaniel/maestria/commit/4dcbf0430e8d9f2143762a44e1d56729e238107d) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Add a first-class Agent Plugins v1 package that exposes maestria's methodology as a portable, skills-only plugin, plus CLI commands to validate and stage portable packages.

## 0.11.1

### Patch Changes

- [#258](https://github.com/agustinusnathaniel/maestria/pull/258) [`45ee346`](https://github.com/agustinusnathaniel/maestria/commit/45ee3463f46371725786037fc9ae061aec24865d) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - refactor(cli): consolidate version cache path and use tmpdir for tarball handling

- [#260](https://github.com/agustinusnathaniel/maestria/pull/260) [`a49c33c`](https://github.com/agustinusnathaniel/maestria/commit/a49c33caaeb8c3fa756ff8e5255ac0c4ac761d80) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - refactor(cli): respect XDG_CACHE_HOME and centralize cache path helpers

## 0.11.0

### Minor Changes

- [#248](https://github.com/agustinusnathaniel/maestria/pull/248) [`93ff292`](https://github.com/agustinusnathaniel/maestria/commit/93ff292b83f5659b67af4889848de454d1661206) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Add native Codex custom-agent templates, direct native marketplace installation, automatic primary-session orchestration guidance, CLI-managed model configuration, and safe update/uninstall handling.

- [#248](https://github.com/agustinusnathaniel/maestria/pull/248) [`93ff292`](https://github.com/agustinusnathaniel/maestria/commit/93ff292b83f5659b67af4889848de454d1661206) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Update Kimi Code integration to use its native plugin registry, system-prompt, namespaced command, and current delegation contracts.

### Patch Changes

- [#248](https://github.com/agustinusnathaniel/maestria/pull/248) [`93ff292`](https://github.com/agustinusnathaniel/maestria/commit/93ff292b83f5659b67af4889848de454d1661206) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Align Cursor packaging and native per-agent model configuration while preserving existing user settings across plugin updates.

- [#250](https://github.com/agustinusnathaniel/maestria/pull/250) [`085f7fe`](https://github.com/agustinusnathaniel/maestria/commit/085f7fe61263aedf458a8a14d518e4f1c15bf675) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Share neutral mode and skill validation logic through the hybrid package topology.

## 0.10.2

### Patch Changes

- [#230](https://github.com/agustinusnathaniel/maestria/pull/230) [`1d18698`](https://github.com/agustinusnathaniel/maestria/commit/1d18698942c34e45b98b981c09267385805e26ae) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - feat(cli): `maestria check` detects outdated installs

  The check command fetched each plugin's latest published version but never compared it against the installed version, so CI and AI-agent consumers had no machine-readable staleness signal. Single-platform and --all checks now report an `outdated` flag in JSON, print an explicit update hint, show an Outdated column in the status table, and exit 3 when a newer version exists (0 = installed and current; 1 = not installed, unavailable, or unknown platform, unchanged from today; nothing exits 2).

- [#232](https://github.com/agustinusnathaniel/maestria/pull/232) [`0402671`](https://github.com/agustinusnathaniel/maestria/commit/0402671113c85866b18eeb15777100e4ec254008) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - fix(cli): never silently downgrade on implicit update

  `maestria update` (no `-V`) short-circuited only on exact version equality, so an install NEWER than the registry's latest - a local dev build or an unpublished release - sailed past the guard and was silently downgraded by `platform.update()`. Meanwhile `maestria check` correctly reported that same install as current (exit 0), so the two commands disagreed on identical machine state.

  Implicit updates now skip any install strictly ahead of latest with an explicit "newer than latest; skipping" message, and the interactive picker only offers platforms that are strictly behind latest. Explicit `--version` pins are honored verbatim - downgrades included. New `isVersionGt()` and `needsUpdateOf()` helpers keep check and update semantics in one place.

## 0.10.1

### Patch Changes

- [#219](https://github.com/agustinusnathaniel/maestria/pull/219) [`e5d2f3b`](https://github.com/agustinusnathaniel/maestria/commit/e5d2f3b3a8f2787b211e9d2c858fe199ecdce73e) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - fix(cli): exit non-zero when install/update/uninstall have partial failures

  The install, update, and uninstall commands always exited 0 even when a platform result failed, contradicting the documented exit-code contract. They now exit 1 when any per-platform result is ok:false, so CI and AI-agent consumers can detect partial failure from the exit code alone (matching the check command).

- [#215](https://github.com/agustinusnathaniel/maestria/pull/215) [`cbaef35`](https://github.com/agustinusnathaniel/maestria/commit/cbaef35dc3f9ceed38a7f04f6da567cf6f5dd7d9) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - fix(cli): treat non-semver latest versions as incomparable in update --all detection

  The hermes platform handler intentionally reports `see GitHub releases` as its
  latest version (a display sentinel). `compareVersions` previously fell through
  to `localeCompare` for non-semver strings, so `update --all` always flagged
  hermes as needing an update and reported a fake success. Non-semver values are
  now incomparable (`compareVersions` returns `null`), and
  `isVersionDifferent` treats an incomparable pair as not different.

## 0.10.0

### Minor Changes

- [#209](https://github.com/agustinusnathaniel/maestria/pull/209) [`47b15b5`](https://github.com/agustinusnathaniel/maestria/commit/47b15b58afa4def30f1ecfc39dbdc942779391e4) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Add maestria CLI compatibility for the Prime Agent platform (`prime-agent`). The CLI detects the
  Prime Agent binary, inspects its package registrations via `prime-agent package list`, and
  delegates install, update, status, check, and uninstall to Prime's native package commands
  (`package install`/`update`/`remove npm:@maestria/prime-agent`).

  Prime support is deliberately global (user scope only). Because Prime resolves project settings
  from the current working directory, every Prime command runs from a freshly created empty
  temporary directory - created up front (failing closed if it cannot be created) and removed on
  both success and failure - so a project's registrations are never scanned, counted as installed,
  or modified. Project-only registrations are not managed.

  Updates use Prime's latest-only package semantics, so exact version pinning is not exposed; a
  version-pinned user registration is detected up front and reported as an accurate error (even
  when the installed version already equals the latest) instead of being silently skipped or
  reported as a successful update.

## 0.9.0

### Minor Changes

- [#204](https://github.com/agustinusnathaniel/maestria/pull/204) [`2ec96b2`](https://github.com/agustinusnathaniel/maestria/commit/2ec96b28a0edf38c5d513c5d708c6694303e1676) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Add maestria CLI compatibility for the Claude Code and Codex CLI plugin packages. The CLI detects
  both hosts, stages the published npm package into a local marketplace, and delegates install,
  update, status, check, and uninstall operations to the host plugin manager.

## Next

### Prime Agent support

- Add `prime-agent` platform detection and status reporting.
- Add native package-manager-backed install, update, and uninstall handlers that delegate to
  `prime-agent package install`/`update`/`remove npm:@maestria/prime-agent`.
- Prime support is deliberately global (user scope only): every Prime command runs from a freshly
  created empty temporary directory, so project registrations are never scanned or modified, and
  the temporary directory is removed afterwards.
- Read registration state from `prime-agent package list` (user scope only) and the installed
  version from the installed package's manifest.
- Reject exact version pinning because Prime's updates always select the latest package version;
  a version-pinned user registration is reported as an error rather than silently skipped.

### Claude Code and Codex CLI support

- Add `claude-code` and `codex` platform detection and status reporting.
- Add native marketplace-backed install, update, and uninstall handlers for both plugins.
- Stage the published npm packages under `~/.cache/maestria/` without writing host configuration
  directly.
- Reject exact version pinning for these two adapters because their host marketplace update paths
  select the latest staged package.

## 0.8.1

### Patch Changes

- [`04cc0bd`](https://github.com/agustinusnathaniel/maestria/commit/04cc0bd5aa67c1474e8bedc3c3be4b05ba07b88a) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Fix `maestria uninstall pi` failing with `No matching package found for @maestria/pi`. The Pi uninstall now passes the `npm:@maestria/pi` package reference, matching the form `pi install` accepts. The shared `@gotgenes/pi-subagents` prerequisite is still left untouched.

## 0.8.0

### Minor Changes

- [#153](https://github.com/agustinusnathaniel/maestria/pull/153) [`c6176e9`](https://github.com/agustinusnathaniel/maestria/commit/c6176e9cee19e2fe07317ff1aa5eefea5dfccfa1) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Add `maestria configure <platform>` for per-agent model selection on opencode, pi, and omp.
  - Interactive: group-multiselect of the 7 specialists, then a per-agent model picker with the current model pre-selected and an _Inherit (session model)_ option; model lists fetched live from the platform (`opencode models`, `pi --list-models`, `omp models --json`).
  - Non-interactive: `--set <agent>=<model>[,...]` with empty values to reset, `--global`/`--project` config levels, and `--json`/`--quiet`/`--compact` output modes.
  - Writes are surgical: opencode JSONC path edits preserve comments and the `variant` key; pi/omp frontmatter edits preserve the agent body. Models are validated against the platform's live model list before writing.
  - Bundles jsonc-parser 3.3.1 via its ESM build (the UMD entry cannot be bundled); removing a non-existent model is a no-op.

## 0.7.3

### Patch Changes

- [`7681e11`](https://github.com/agustinusnathaniel/maestria/commit/7681e11750c9f16c5f849595f278d361fa2b3bc6) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - fix: omp plugin command

## 0.7.2

### Patch Changes

- [#120](https://github.com/agustinusnathaniel/maestria/pull/120) [`5c18e3c`](https://github.com/agustinusnathaniel/maestria/commit/5c18e3c6abb32a439a6ae705422f2ab3ce2c305d) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - fix: remove npm: prefix from omp package specifiers to avoid bun self-alias dependency loop

## 0.7.1

### Patch Changes

- [#118](https://github.com/agustinusnathaniel/maestria/pull/118) [`6d95df2`](https://github.com/agustinusnathaniel/maestria/commit/6d95df21a6b92a63849ed16cc92c6811a1a3a3e1) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - fix: correct omp npm package detection path - omp v17 stores packages under plugins/ not agent/npm/

## 0.7.0

### Minor Changes

- [#104](https://github.com/agustinusnathaniel/maestria/pull/104) [`040f23a`](https://github.com/agustinusnathaniel/maestria/commit/040f23ad223a455b8095cb1edc9dca0a7a0a1fc7) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - feat: add Oh My Pi (omp) platform plugin

  New `@maestria/omp` package adds maestria support for the Oh My Pi coding agent:
  - 7 specialist agents (adventurer, architect, builder, diagnose, planner, reviewer, writer)
  - Workflow mode commands: /fein, /sonar, /blitz
  - Review mode with tool blocking and dangerous pattern detection
  - Session state tracking and compaction preservation
  - Structured handoff via /handoff command
  - CLI integration: `maestria install omp`, `maestria update omp`
  - Agent methodology synced from canonical core source

## 0.6.1

### Patch Changes

- [#102](https://github.com/agustinusnathaniel/maestria/pull/102) [`7634e84`](https://github.com/agustinusnathaniel/maestria/commit/7634e84cd4bace900bbfef6cf34902edfdb1b762) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - refactor: switch kimi-code to npm-based install; sync plugin manifest version
  - Switch from git-based codeload to npm-based install (`npm pack @maestria/kimi-code`)
  - Fix `maestria update kimi-code` version comparison (was always re-downloading)
  - Sync `kimi.plugin.json` version with `package.json` (0.1.0 → 0.4.6)
  - Add `publishConfig` for npm publish readiness

- [#92](https://github.com/agustinusnathaniel/maestria/pull/92) [`e861360`](https://github.com/agustinusnathaniel/maestria/commit/e8613603e43315b403f87e66f428dfe4c1b62def) Thanks [@iyansr](https://github.com/iyansr)! - feat: @maestria/cursor plugin v0.1 - declarative Cursor IDE and CLI plugin

  Initial release of the Cursor platform plugin:
  - **7 specialist agents** synced from core (`agents/*.md`) with Cursor-adapted tool names (Read, Glob, Grep, StrReplace, Shell, Write)
  - **Orchestrator skill** (`skills/orchestrator/SKILL.md`) with Task-based routing, handoff contracts, and maker/checker enforcement
  - **Global rules** (`rules/maestria-global.mdc`, `alwaysApply: true`)
  - **Workflow commands** - `/fein` (full pipeline), `/sonar` (research only), `/blitz` (fast implementation)
  - **Two-layer maker/checker** - `readonly: true` runtime flag on adventurer/planner/reviewer agents blocks write tools at the Cursor runtime level, with prompt-level instructions as backup
  - **CLI support** - `maestria install cursor`, `maestria update cursor`, `maestria uninstall cursor`, `maestria check cursor` via npm (`@maestria/cursor`)
  - **Documentation** - installation guide, quick start, changelog, contributing guide, and ADR-CR-001

## 0.6.0

### Minor Changes

- [#9](https://github.com/agustinusnathaniel/maestria/pull/9) [`17c6816`](https://github.com/agustinusnathaniel/maestria/commit/17c6816c602c9c40b96b28a1a574fc2c387cca56) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - feat: add `maestria check <platform>` command for plugin installation verification

  New subcommand that checks whether a maestria plugin is installed on a given
  platform by reading the platform's own configuration (e.g.
  `~/.config/opencode/opencode.jsonc` for OpenCode). Exits 0 if installed, 1 if
  not. Machine-readable JSON output by default - optimized for AI agent
  consumption.

## 0.5.0

### Minor Changes

- [#79](https://github.com/agustinusnathaniel/maestria/pull/79) [`9cbe617`](https://github.com/agustinusnathaniel/maestria/commit/9cbe61732f2417f8930c15e703f684284de9bd24) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Enhanced interactive prompts with grouped multiselect and `a` key toggle-all

  The `update` and `install` commands now use a grouped multiselect prompt
  with an "All platforms" toggle header and a visible `a` keyboard shortcut
  to select/deselect all options at once.

  Fixed `maestria install kimi-code` and related commands: the old
  `kimi plugins` CLI subcommand was removed in Kimi Code v0.23.6. The
  installer now writes plugin files directly to disk and uses the
  `installed.json` registry format documented in Kimi Code's plugin store.

## 0.4.1

### Patch Changes

- [#77](https://github.com/agustinusnathaniel/maestria/pull/77) [`f2e175d`](https://github.com/agustinusnathaniel/maestria/commit/f2e175dd3e8e5ef965662a8e97a4ebdf4f27d561) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Use network-first version lookup for `npm view` instead of TTL cache

  `npmViewVersion` was returning stale versions for up to 1 hour when the
  cache entry hadn't expired. Switched to network-first: always hit npm for
  the live version, falling back to cache only when the network call fails.

## 0.4.0

### Minor Changes

- [#74](https://github.com/agustinusnathaniel/maestria/pull/74) [`6fdd0ee`](https://github.com/agustinusnathaniel/maestria/commit/6fdd0ee63aed1252fb32784f62a10020ad08c264) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - feat: support comma-separated platforms, multiselect, and "All platforms" in update/install
  - `maestria update opencode,pi` and `maestria install opencode,pi` now accept comma-separated platform IDs
  - Interactive mode uses multiselect (checkboxes) instead of single-select picker
  - `maestria update` interactive mode adds an "All platforms" shortcut option
  - `maestria install` interactive mode now supports selecting multiple platforms

## 0.3.11

### Patch Changes

- [#69](https://github.com/agustinusnathaniel/maestria/pull/69) [`b778a71`](https://github.com/agustinusnathaniel/maestria/commit/b778a7156c4cae9d129ca40e28f57113211cbcd1) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - fix: correct Pi extension detection path for version check

## 0.3.10

### Patch Changes

- [`e898e7e`](https://github.com/agustinusnathaniel/maestria/commit/e898e7ef80eb615cf9ffaa32bf125919fdbde138) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - adjust Pi package install and uninstall

## 0.3.9

### Patch Changes

- [#57](https://github.com/agustinusnathaniel/maestria/pull/57) [`555e58f`](https://github.com/agustinusnathaniel/maestria/commit/555e58f30b2e1fa88db5124e4a8445bbeeda0799) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - fix: detect opencode installed version when a pinned version specifier is in config

- [#57](https://github.com/agustinusnathaniel/maestria/pull/57) [`555e58f`](https://github.com/agustinusnathaniel/maestria/commit/555e58f30b2e1fa88db5124e4a8445bbeeda0799) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - feat: add semver-compliant version comparison using localeCompare with numeric option

  Replaces string-based version comparison with localeCompare-based utilities
  that handle numeric segment ordering (0.10.0 > 0.9.0) and prerelease ordering
  (1.0.0-alpha < 1.0.0) correctly per the semver specification.

## 0.3.8

### Patch Changes

- [`6ec1c1c`](https://github.com/agustinusnathaniel/maestria/commit/6ec1c1c1fdde6acf0d4353ed664ff53c4139c61b) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - fix opencode install, add uninstall command, resolve typecheck warnings
  - Use `sh()` instead of `execFile` for opencode plugin install - fixes
    failures when the binary is only reachable through a shell-initialized PATH.
  - Capture stderr in `CommandError` messages - reveals the actual error instead
    of generic "Command failed: ...".
  - Remove `--force` flag from install - `opencode plugin` doesn't support it on
    first install.
  - Use `-g` flag on install - defaults to global scope.
  - Add `maestria uninstall` command - supports positional, `--all`, and
    interactive modes.
  - Replace hardcoded version string with `^/package.json` import - `maestria --version`
    now reflects the real package version.
  - Fix `unbound-method` typecheck warnings in pi extension tests.

## 0.3.7

### Patch Changes

- [`c0c1673`](https://github.com/agustinusnathaniel/maestria/commit/c0c1673a4dfe6de2c15f43abe7fd2cea1a10ffa3) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - opencode install: use `-g` flag, drop `--force`

  The `install` handler for OpenCode omitted the `-g` flag, so it tried to
  install at project level - which fails when OpenCode is configured globally.
  Also passed `--force` which the `plugin` subcommand doesn't support on first
  install, causing the command to always fail.

  Now passes `-g` only, which works both for first-time installs and upgrades.

## 0.3.6

### Patch Changes

- [`b4e1262`](https://github.com/agustinusnathaniel/maestria/commit/b4e12621826488326fd9950608719f160ab6535d) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - opencode install: always use `-g` flag

  The `install` handler for OpenCode omitted the `-g` flag, so it always tried
  to install at project level - which fails on machines where OpenCode is
  configured globally. Since `install` is a one-time setup command, it should
  default to global installation.

  Now passes `-g --force` to `opencode plugin` on install.

## 0.3.5

### Patch Changes

- [`f992fdd`](https://github.com/agustinusnathaniel/maestria/commit/f992fddc445b9caf4687dcd4451280e570e12d50) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - ci: optimize pipeline

## 0.3.4

### Patch Changes

- [`8083a57`](https://github.com/agustinusnathaniel/maestria/commit/8083a575fce127470217a83fef99a26fe542d206) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - ci: optimize pipeline

## 0.3.3

### Patch Changes

- [`63593e0`](https://github.com/agustinusnathaniel/maestria/commit/63593e051208b57e2bf17a73660a3b08b3fe7006) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - ci: ensure release is pure and fresh build

## 0.3.2

### Patch Changes

- [`b3465d7`](https://github.com/agustinusnathaniel/maestria/commit/b3465d738b63ec3e79af006a0d2e1d7a732ffeea) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Bundle CLI runtime dependencies (effect, @clack/prompts, citty, picocolors) into output instead of externalizing them. End users no longer download 8.2 MB of transitive dependencies at install time, and the `msgpackr-extract` build script warning is eliminated.

## 0.3.1

### Patch Changes

- [#44](https://github.com/agustinusnathaniel/maestria/pull/44) [`b57c259`](https://github.com/agustinusnathaniel/maestria/commit/b57c25906207c6a77ce6fb2650a53c4d759e7c1d) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Upgrade Effect dependency from 4.0.0-beta.70 to 4.0.0-beta.92 with pnpm overrides for version deduplication

## 0.3.0

### Minor Changes

- [`3d72f48`](https://github.com/agustinusnathaniel/maestria/commit/3d72f48b7e3b0b52b4968b4ff5cceede5dfec607) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Agent-friendly CLI improvements
  - `--compact` flag for minimal machine-friendly text output (all commands)
  - `--version` flag on root command
  - `--json` flag on root `maestria` command
  - `--quiet` flag on `status` command (decoupled from `--json`)
  - Enhanced `--help` with EXAMPLES, EXIT CODES, and TIP FOR AI AGENTS sections
  - Proper exit codes: 0 (success), 1 (error), 130 (cancelled)
  - Non-TTY guards on `install` and `update` - clear error instead of hanging prompt

### Patch Changes

- [`9e7f331`](https://github.com/agustinusnathaniel/maestria/commit/9e7f331c9e45deb0206081f4c0caa829972d2206) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - fix update checking - skip up-to-date plugins

## 0.2.1

### Patch Changes

- [`29c1a36`](https://github.com/agustinusnathaniel/maestria/commit/29c1a36818f854380c6d8cee7fb8780f25c8c495) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - fix: skip update when installed version already matches target

## 0.2.0

### Minor Changes

- [#39](https://github.com/agustinusnathaniel/maestria/pull/39) [`fa2353b`](https://github.com/agustinusnathaniel/maestria/commit/fa2353b294c5ea16153bd244fe8c3726f910cf60) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - feat: add maestria CLI for cross-platform plugin management

  Introduce `maestria` CLI with three subcommands:
  - install: install maestria for detected coding agent platforms
  - update: update installed maestria plugins to latest version
  - status: show installation status across platforms

  Supports OpenCode, Pi, and Kimi Code platforms.
