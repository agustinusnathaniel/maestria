# Changelog

## 0.20.3

### Patch Changes

- [#494](https://github.com/agustinusnathaniel/maestria/pull/494) [`4344135`](https://github.com/agustinusnathaniel/maestria/commit/4344135e9d667e7b760b9fdab58021bcf74ed0ea) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - The agent now loads its pull request checks before telling you a PR is ready or mergeable, not only before marking it ready, so a missing review or missing screenshots are caught first.

## 0.20.2

### Patch Changes

- [#492](https://github.com/agustinusnathaniel/maestria/pull/492) [`ab776b2`](https://github.com/agustinusnathaniel/maestria/commit/ab776b2d517923d75cbc0dc6fb92839812b8ab19) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Before presenting a review, draft, or recommendation, the agent now runs the checks it can run instead of listing them as unchecked. The independent reviewer is told which gaps you already accepted, quoted, so it does not report them again as defects.

- [#490](https://github.com/agustinusnathaniel/maestria/pull/490) [`4866437`](https://github.com/agustinusnathaniel/maestria/commit/486643751883e10d4a02cb3adcd0c25fc8deb746) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - A review comment that asks to remove, disable, or restrict what a change exists to ship now waits for your decision while the agent keeps repairing the rest. After review, the agent pushes once per round of fixes, reads a failing check's log before re-running it, and re-checks first the claims reviewers take on trust. The reviewer judges conventions by the project's rule files as they stand on the base branch.

## 0.20.1

### Patch Changes

- [#486](https://github.com/agustinusnathaniel/maestria/pull/486) [`d4de3c1`](https://github.com/agustinusnathaniel/maestria/commit/d4de3c111584b84cef79943d26fcd9dfec1aeef8) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - The main loop now dispatches any subagent the host offers when you or your project instructions ask for one. Its routing said one reviewer pass was the only split into another context, so agents refused direct requests to use subagents such as OpenCode's `general` and `explore`. Doing the work in the main session and dispatching only `reviewer` stays the default, and the research-only mode still dispatches no subagents.

## 0.20.0

### Minor Changes

- [#484](https://github.com/agustinusnathaniel/maestria/pull/484) [`e4621f4`](https://github.com/agustinusnathaniel/maestria/commit/e4621f413f9c89e3cafacdba3102a20291ab9f5e) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - maestria no longer asks about git commands. The git-safety guard (commits or pushes to protected branches, force pushes, commands that discard work, and hook bypasses) is removed on every host, so git approval is only your host's permission setting. The environment-dump, generated-file, and email gates stay. On OpenCode the environment-dump guard now also catches a dump inside a pipeline or command list, which it previously missed.

## 0.19.0

### Minor Changes

- [#481](https://github.com/agustinusnathaniel/maestria/pull/481) [`bb3ecf6`](https://github.com/agustinusnathaniel/maestria/commit/bb3ecf6862d0e6b91ef2cdad2a100fc499b71d6f) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - The `maestria` agent may now dispatch any subagent, including OpenCode's `general` and `explore` and your own agents, instead of only `reviewer`. Its `task` permission is `allow`, so dispatch does not prompt. The main-loop directives still send independent review to `reviewer` and keep other work in the main session unless you ask for a subagent.
  
  Subagent sessions no longer receive maestria's delivery policy and workflow modes: a session with a parent gets the global rules only, so a dispatched `general` or `explore` agent leaves commit, push, and PR to the session that dispatched it. If the plugin cannot read a session, it leaves the delivery policy out and logs a warning. The `maestria` agent is now a `primary` agent, so it can no longer be dispatched as a subagent carrying its own delivery duties.

## 0.18.3

### Patch Changes

- [#478](https://github.com/agustinusnathaniel/maestria/pull/478) [`f005b53`](https://github.com/agustinusnathaniel/maestria/commit/f005b53de6ddb8277893952d35b2e23de917e5d4) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - The `create-pull-request` skill fetches the project or organization PR template, since API, CLI, and agent tools skip it, and its readback checks the published body keeps the template headings; a one-line known-limit reason no longer clears a correctness finding whose worst case is lost or wrong user data, lost access, or a failure nobody can trace; and its visual-evidence section is condensed with every obligation kept. The reviewer traces each changed sink to its entry and tries to bypass each new check, tests universal claims (always, never, fails closed) against every writer and reader, says what a user loses when something is dropped, and names concrete design shapes (pass-through wrappers, re-exported wire types, modules split by execution order); correctness and performance share one lens. `diagnose` writes down and tests a premise after two fixes fail on it and fixes a repeated mistake at the most durable level; its optional post-fix steps and installed-skill pointers are gone. `implement` merges its three testing bullets and proves a variant-branching change once per variant, treating evidence older than the last edit it covers as stale. `architecture-plan` reads as prose, `docs-update` drops two defaults, and "Match effort to stakes" is no longer marked non-negotiable.

## 0.18.2

### Patch Changes

- [#473](https://github.com/agustinusnathaniel/maestria/pull/473) [`7ef8016`](https://github.com/agustinusnathaniel/maestria/commit/7ef80160bab8549cf108e9458dfa54d989b9e046) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - The `diagnose` skill searches for the same cause elsewhere (copied code, sibling handlers, the same misuse) after every fix, not only for shared defects, and the report and PR body state the result as "Similar occurrences: N, fixed in <where>" or "none found, searched <what>". The `handoff` skill's delegation brief sets fallbacks for likely blocks (no access, unrunnable proof, inconclusive evidence) and a safe default, every `Hard stop` names what the delegate does instead of waiting, and a brief is ready when a cold delegate could reach a reviewable result with no reply. The `create-pull-request` skill captures screenshots and recordings only while secret fields are empty or masked, and its ready check reads review bodies and each reviewer's current state, so a "changes requested" review (bots included) blocks even when every thread is resolved and a stale bot review is re-requested. `diagnose` and `create-pull-request` keep their word counts; `handoff` grows by seven words to keep its examples of the how a brief leaves out (design, file lists, test plans, process steps).

## 0.18.1

### Patch Changes

- [#466](https://github.com/agustinusnathaniel/maestria/pull/466) [`307d727`](https://github.com/agustinusnathaniel/maestria/commit/307d7278810ba35632dbff29eedaec3454683b36) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Delegation briefs no longer carry stop lines such as "design first" or "wait for my OK", which left delegates idle and caused a large share of their questions back. The brief asks for findings and a pick in the report, and the only hold is `Hard stop: <what>, because <reason>`, for an authorization boundary. The reviewer drops its skill-loading paragraph, which duplicated hosts loading skills from their own descriptions.

- [#470](https://github.com/agustinusnathaniel/maestria/pull/470) [`5a5bdb7`](https://github.com/agustinusnathaniel/maestria/commit/5a5bdb7a7cae7679efd0d80c47635c01aefc40da) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - The always-on rules and main loop say each completion and evidence check once: completion claims are measured against the outcome and acceptance evidence defined up front, and code, summaries, and delegate, bot, or checker reports are leads to check against commits, open PRs, produced artifacts, and deployed state before they are relayed. The main session's always-on text is about 5% shorter (97 of 2,125 words), with no intended behaviour change.

- [#472](https://github.com/agustinusnathaniel/maestria/pull/472) [`6dc104a`](https://github.com/agustinusnathaniel/maestria/commit/6dc104aec93fff88dc5f2b6b8691d99ee5b7bb55) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Two always-on lines that current models follow anyway are removed: "understand existing systems before changing them" from the universal floors (the `recon` skill covers code not yet read and an unclear affected surface) and "a PR or reviewer approval alone does not establish completion" from the main loop (completion still requires reviewed changes on a pushed branch, an open PR with its acceptance evidence, and passing required checks).

- [#469](https://github.com/agustinusnathaniel/maestria/pull/469) [`fa912c5`](https://github.com/agustinusnathaniel/maestria/commit/fa912c5e69bc9b6754427b02c922d0f797a8c620) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - The `handoff` skill's delegation brief says what and why, not how: the goal with its evidence, acceptance criteria, binding constraints, a `Hard stop` line only for an authorization boundary, and only what the delegate cannot find or decide. It leaves out the how that the delegate's own rules or skills cover, naming those skills instead of pasting them, and spells out only what a delegate without them would get wrong. The `create-pull-request` skill opens the Summary with the problem and why it matters, and treats output people read (messages, emails, reports, CLI output) as a rendered surface that needs before and after evidence, labelling a render from a test fixture "example data".

## 0.18.0

### Minor Changes

- [#459](https://github.com/agustinusnathaniel/maestria/pull/459) [`c397c5c`](https://github.com/agustinusnathaniel/maestria/commit/c397c5c5b42300350e1e1f7ddfe0f4a1b2b0dcbb) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Directive refinement and trim. Agents answer only what you asked before other work: an adjacent issue gets one line after the answer, never mixed in or gating it. The always-on text shrinks by 43 words with no obligation dropped from delivery: the two sentences on routine commit, push, and PR creation are merged, and the list of discarding git commands is cut to three examples: the git-safety hook already asks on the destructive forms of the others, and `git revert`, which the hook does not cover, stays named. Two lines current models follow unprompted are removed (run independent work in parallel; a terse go-ahead approves the recommendation). The word budgets drop to 1,220 for the rules and 905 for the main loop.

## 0.17.0

### Minor Changes

- [#452](https://github.com/agustinusnathaniel/maestria/pull/452) [`17007a9`](https://github.com/agustinusnathaniel/maestria/commit/17007a9b56a4af224715a7f4961618fa06bb29aa) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Directive refinements from observed failures. Agents read environment variables by name instead of dumping them all. When you challenge a claim ("you sure?", "cmiiw"), they read it against your whole request and re-check the sources, change the answer only on new evidence they can name, and otherwise keep it and say what they re-checked; the rule for acting on an uncheckable precondition is removed. Milestone reports state the choices made for you and why, and agents ask you to check something only with a screenshot or a link they tested. In the method skills, a rare guard case whose worst case is lost or wrong user data, lost access, or an untraceable failure counts as real; visual evidence for a shared layout or component covers every screen that mounts it or a stated sample; and a rewritten docs page is compared with the old version so nothing that is not history is dropped.

- [#453](https://github.com/agustinusnathaniel/maestria/pull/453) [`08731d1`](https://github.com/agustinusnathaniel/maestria/commit/08731d13a826a65a27d4d5ea00b131061da5b2fb) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - A new guard asks before a shell command prints the whole environment, which would put every secret in it into the transcript: `env` or `printenv` with no command or variable name, a bare `set`, `export` or `export -p`, `declare -x`, `declare -p`, or `typeset -x` with no names, and reading `/proc/<pid>/environ`, in any part of a pipeline, list, subshell, or command substitution and under wrappers such as `sudo`. Ordinary use stays allowed: `env FOO=1 node app.js`, `printenv HOME`, `set -e`, `export FOO=bar`, and these words as data in arguments, quoted text, or heredocs. The message tells the agent to read the one variable by name, and for a secret to check presence only (`[ -n "$NAME" ] && echo set`). It runs as a plugin hook on Claude Code, ZCode, Codex, Cursor, Devin, and Kimi Code (hosts that cannot ask block with a message that approval is needed), in OpenCode's permission prompt, and in Pi's `tool_call` and `!` shell commands.
  
  Long chains of `env` wrappers remain checked without exhausting the call stack. Quoted or commented heredoc markers cannot hide a later environment dump from the guard. Attached option values such as `env -uSSH_AUTH_SOCK` are treated as variable names rather than flags.

## 0.16.0

### Minor Changes

- [#442](https://github.com/agustinusnathaniel/maestria/pull/442) [`de55ea5`](https://github.com/agustinusnathaniel/maestria/commit/de55ea5d35910d8b91d38e4eed1e6cfb4682c727) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Re-tiered directives: the always-on rules and main loop carry about 30% fewer words, keeping only rules that must apply on every turn, and the main loop's Routing section is now one skill map with a trigger line per method skill. Task-shaped method moves into skills: the new `implement` skill holds implementation judgment, reuse, testing, and comment rules (the reviewer profile embeds it); `iteration-limits` is renamed `review-loop` and holds the reviewer briefing, triage order, and pass rules; `handoff` holds the delegation brief, failed-delegation recovery, and the cross-session tracker; `create-pull-request`, `docs-update`, `architecture-plan`, and `diagnose` take the text only their task needs. Two floors are added: a negative result counts only from a source that could have shown the positive, and people are referred to by id, count, or hash, never email or name, in PR text, evidence, logs, and messages. `handoff`, `review-loop`, and `implement` now ship in every maestria package. Load `review-loop` where you loaded `iteration-limits`.

- [#446](https://github.com/agustinusnathaniel/maestria/pull/446) [`9da81ec`](https://github.com/agustinusnathaniel/maestria/commit/9da81ec3a1d8adde4c64c37de67e32dc06869180) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Native adapters apply the shared git-safety classifier. OpenCode blocks `git commit --no-verify` and `git push --no-verify` before the `shell` tool runs and asks through its permission prompt before commits or pushes to `main`, `develop`, `staging`, or `release/*`, force pushes, `git reset --hard`, `git clean -f`, `git checkout -- <path>`, `git restore <path>`, and `git stash drop`; an explicit config `deny` stays final. Pi does the same in `tool_call` and for your own `!` shell commands, asking through its confirm dialog and blocking with an approval message when there is no UI. Pi now also injects the always-on core (main loop and global rules) into every run's system prompt, where before it reached the session only when the model loaded those skills.

## 0.15.0

### Minor Changes

- [#439](https://github.com/agustinusnathaniel/maestria/pull/439) [`91cdf10`](https://github.com/agustinusnathaniel/maestria/commit/91cdf1091e6e075a6ed3bd83eb16b15f01d33447) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Leaner always-on directives: the global rules and main loop carry about 16% fewer words with the same safety, authorization, and review floors. Overlapping rules are merged, procedure only some tasks need (migration cleanup, writing docs for their reader) moves into the skill that loads for it, the rerun-once and held-PR conventions are dropped, and two rules are added in place of existing text: never print secrets or anything derived from them into tool output or logs, and a later cleanup never undoes an earlier accepted review fix.

- [#441](https://github.com/agustinusnathaniel/maestria/pull/441) [`b86d210`](https://github.com/agustinusnathaniel/maestria/commit/b86d210e3ea6f14981b389828d1575d806fc88a6) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Leaner method skills and reviewer: `create-pull-request`, `diagnose`, `docs-update`, `architecture-plan`, `recon`, and the reviewer carry about 25% fewer words with the same review, evidence, and authorization requirements. Text that restated the global rules now relies on them, overlapping wordings are merged, and each skill description names one trigger per real use. Three conventions are dropped as not general method: PR titles follow the repository's convention (Conventional Commits only when it has none), reviewer findings no longer carry Conventional Comments labels, and `diagnose` no longer separately asks to explain the rationale before each edit. PR merge steps keep the general rule (list everything that must exist or happen before and after the merge, before the PR is ready) without prescribing feature-flag or deploy-order specifics.

## 0.14.0

### Minor Changes

- [#435](https://github.com/agustinusnathaniel/maestria/pull/435) [`9744dfc`](https://github.com/agustinusnathaniel/maestria/commit/9744dfc2ec3d1e99ee463be2154cdf175888c40d) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - **Breaking:** the main agent is renamed from `orchestrator` to `maestria`, since it now does the work itself instead of coordinating role agents. On OpenCode, select or mention `maestria` instead of `orchestrator`, and move any `agents.orchestrator` model setting to `agents.maestria`. Pi's auto-injected main-loop skill is now `maestria`. Codex installs are unaffected: the managed block in `AGENTS.md` keeps its existing markers.

## 0.13.0

### Minor Changes

- [#432](https://github.com/agustinusnathaniel/maestria/pull/432) [`830b22d`](https://github.com/agustinusnathaniel/maestria/commit/830b22db5b9e6381837f89f38f5b161d06e56f7e) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - **Breaking:** `@adventurer`, `@architect`, and `@builder` are removed on every host. The main session now works as one main loop: it does recon, design, and implementation itself, loads the new `recon` and `architecture-plan` method skills when a task needs them, and dispatches only `@reviewer` for an independent check of meaningful changes. The builder's implementation judgment now lives in the always-on rules. On OpenCode the orchestrator can read, search, edit, and run the same shell commands the builder could. On Pi, modes no longer block main-session edits, and `sonar` blocks edits and subagent dispatch. `maestria configure` lists only `reviewer`, and stored model settings for the removed roles are ignored.

### Patch Changes

- [#433](https://github.com/agustinusnathaniel/maestria/pull/433) [`111b7d9`](https://github.com/agustinusnathaniel/maestria/commit/111b7d9680911fcedb84c305806c1a2cad454bb0) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - The shared rules and main loop no longer mention the removed role agents: fail-loud repair now points at the `diagnose` and `architecture-plan` skills, and when a host does not allow direct work the main loop (and `blitz`) report that limit instead of delegating to a specialist that no longer exists.

## 0.12.0

### Minor Changes

- [#421](https://github.com/agustinusnathaniel/maestria/pull/421) [`b2c63ca`](https://github.com/agustinusnathaniel/maestria/commit/b2c63ca3d4a6441a0ff1e40ed83f669b751b0cec) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Directives are generalized for any project and pick up new agent-behaviour habits. The global em-dash ban is gone, and specialists name only the skills maestria ships (`diagnose`, `plan`, `docs-update`, `create-pull-request`), referring to any other skill by capability when one is installed. Commits follow the repository's own convention (conventional commits when it has none), changesets are treated as one kind of release notes where a repository uses them, and the PR skill no longer contradicts itself about committing evidence files.
  
  Testing guidance keeps its intent with softer absolutes: choose coverage before implementation instead of backfilling tests, and for complex features prefer end-to-end coverage with a reproducible artifact over many unit tests. A bug's reproduction is kept as a regression test unless an existing test already pins the behavior, and a bug that does not reproduce gets a defensive fix only when the user asks for one, labeled unverified.
  
  The global rules keep what every agent's report needs: check whether something is already done, say how real each finding is, run the checks its stakes call for and state what was checked, check related work when feedback names one instance of a problem, and correct every place an earlier claim reached. Agents also act on an unprovable precondition only when a wrong guess is cheap and the first step tests it, never call a version latest from memory, start independent work instead of idling, and keep unanswered user questions across compaction. User-facing reporting moves to the orchestrator, so each specialist profile carries about 330 fewer words: answer first with Yes, No, or Not yet, end a message that leaves work running with what is watched, how, and until when, show a draft in full when it changed or the final version is asked for, ask one decision at a time, say what happens if a requested hold is skipped, and treat exploratory questions as discussion.
  
  The orchestrator keeps autonomous commit, push, and PR but stops at the last allowed step when a user or project says "local only", "don't push", or "no PR", and pushes only to the existing remote. It verifies each premise before it goes into a brief and cites the repository and commit, gives delegates a size budget, points briefs at standing rules the delegate can load and inlines the rest, reads a running delegate's latest messages and head before briefing it, records each PR's single owner where every session sees it, hands ownership over only with green work and a handover of head, CI, and open threads, verifies each brief item with a file and line in a scratch worktree, reshapes the design after two rounds of point fixes, reruns an unrelated CI failure once before reporting it, and keeps a held PR as a quiet open draft. The `create-pull-request` ready check requires a correctness pass over the whole diff and no unresolved review thread, fixes correctness findings by default, gives merge steps unasked, and re-reads the approval state after every push. Reviewers check duplicate, out-of-order, or retried events and partial failure.

- [#425](https://github.com/agustinusnathaniel/maestria/pull/425) [`aab1cfc`](https://github.com/agustinusnathaniel/maestria/commit/aab1cfc24b127232d55bc19b1ad216b33c1c8677) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - The bundled `plan` skill is removed; current models and host plan modes plan well, and the architect still writes phased plans directly. Its durable rules move into the directives: for work that spans sessions, the orchestrator keeps a tracker that closes each task with its evidence and a decision log that records settled decisions as they are made and marks superseded entries instead of rewriting them, and the architect gives every compatibility shim in a migration a removal condition or a reason to keep it. Packages now ship five skills (`handoff`, `iteration-limits`, `create-pull-request`, `docs-update`, `diagnose`), and `npx skills add agustinusnathaniel/maestria` no longer lists `plan`.

## 0.11.1

### Patch Changes

- [#419](https://github.com/agustinusnathaniel/maestria/pull/419) [`b77d6b7`](https://github.com/agustinusnathaniel/maestria/commit/b77d6b7d31f2c3d72e4de1be0a015fb68deb4868) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - On GitHub, agents now upload PR visual evidence with `gh pr create --attach` or `gh pr edit --attach` instead of committing screenshots to the branch, and every PR in a stack carries its own evidence. UI changes default to a before/after table (Area | Before | After | What changed).

## 0.11.0

### Minor Changes

- [#413](https://github.com/agustinusnathaniel/maestria/pull/413) [`14f6662`](https://github.com/agustinusnathaniel/maestria/commit/14f666247deb5ce8379d3c881915837732d9537c) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Agents now reproduce a bug with the cheapest failing check before patching it, and report the evidence instead of patching when it does not reproduce. They keep that reproduction as a regression test only when it guards a real production failure existing tests miss, and every kept test names that failure and uses inputs production can produce.
  
  Plans list their PRs before any code (fixes first, refactors last, shared-behavior changes never riding along with a feature) with each PR's pre-merge and post-merge steps, and record settled decisions in the plan's decision log. PR bodies gain an optional `## Merge steps` section, a ready check runs before a PR is marked ready, and the title and body are re-read against the new head after every push.
  
  Agents treat handoffs and delegate reports as leads to verify, check whether an item is already done before calling it pending, rate each finding by how real it is and what to do about it, ask one decision at a time with a concrete scenario and a recommendation, and put a requested draft last. Builders copy the shape of sibling files and challenge every guard against evidence, reviewers flag guards for impossible cases, and the orchestrator numbers brief items, gives each PR or branch one pushing owner, and verifies pushed work before reporting it.

- [#408](https://github.com/agustinusnathaniel/maestria/pull/408) [`952116f`](https://github.com/agustinusnathaniel/maestria/commit/952116f391d0385877ae61c4703060b2e3b2ec87) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Specialists go from seven to four: `adventurer`, `architect`, `builder`, and `reviewer`. The retired `diagnose`, `planner`, and `writer` agents become methods: the new bundled `diagnose` skill (adventurer runs a read-only diagnosis, builder applies the fix) and `plan` skill (loaded by architect), while builder takes over documentation work with the docs skills. Every package now ships the `diagnose` and `plan` skills. `maestria update` removes retired Codex profiles; on Pi, delete `diagnose.md`, `planner.md`, and `writer.md` from `~/.pi/agent/agents` if you no longer want them listed.

- [#412](https://github.com/agustinusnathaniel/maestria/pull/412) [`dad26aa`](https://github.com/agustinusnathaniel/maestria/commit/dad26aa93daf62a75bcdb9b4b4730a1affcf1685) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Agents now keep your work safe and follow a few habits you kept asking for: they never `git reset`, restore, clean, revert, or force-push existing work unless you asked for that operation; they let repository hooks run instead of bypassing them; and the delivery owner waits for CI after each push and fixes or reports failures before calling delivery complete. They answer your direct questions before continuing, never shrink requested work by human time estimates, re-check their claims when you say "cmiiw", and fix pre-existing failures in the files and checks a change touches instead of stopping at them.

### Patch Changes

- [#406](https://github.com/agustinusnathaniel/maestria/pull/406) [`1f82d9b`](https://github.com/agustinusnathaniel/maestria/commit/1f82d9bfac8acc5272b8c039f3dc8837e202d58a) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Delivery ownership moves from the global rules into the orchestrator: workflow modes, autonomous commit, push, and PR creation, PR slicing, and the PR skill pointer. Commands and always-on routing context still carry the complete policy, while each specialist profile and specialist request drops about 250 words of rules it could not act on. A specialist invoked directly, without a workflow command or the orchestrator, still follows commit and protected-branch rules but no longer pushes or opens PRs without asking. On OpenCode, the plugin keeps sending the delivery rules to OpenCode's own agents such as `build` and `plan`, so only maestria's specialist subagents drop them.

- [#405](https://github.com/agustinusnathaniel/maestria/pull/405) [`f04e56d`](https://github.com/agustinusnathaniel/maestria/commit/f04e56dd0fae8120f1dcfa6dd26b16efe5978d49) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Agent rules and specialist prompts are shorter: duplicated rules, step lists that only restated the obvious, generic review checklists, and stale lines are gone, while every behavioral obligation is kept, moved to the skill that already owned it, or retired with a stated reason. Specialist profiles and workflow commands each carry about 160 to 435 fewer words.

## 0.10.0

### Minor Changes

- [#396](https://github.com/agustinusnathaniel/maestria/pull/396) [`e62199d`](https://github.com/agustinusnathaniel/maestria/commit/e62199d505f7caff9267217fc3d47c191bb76645) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Plans that span sessions keep a tracker with evidence per task, and the orchestrator treats done marks as claims: it audits every done item in scope before resuming when the user reports missing work, another session wrote the tracker, or a done task fails.

## 0.9.0

### Minor Changes

- [#149](https://github.com/agustinusnathaniel/maestria/pull/149) [`83ef36a`](https://github.com/agustinusnathaniel/maestria/commit/83ef36a5783dff1956624cdedfa52f04e5a0e1a6) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - `@maestria/opencode` is now an OpenCode V2 plugin and no longer loads in OpenCode V1. On OpenCode V1, pin `@maestria/opencode@0.8.0`, the last V1 release. Install it with `opencode plugin add @maestria/opencode` (or `maestria install opencode`); OpenCode V2 ignores the V1 `plugin` array, so an existing entry there must move to `plugins`.
  
  The orchestrator and seven specialists keep their prompts and permission policy, now as ordered V2 permission rules. Global rules and the project's `.maestria/workflow.md` and `.maestria/rules.md` reach every agent-loop and compaction request, and an unusable project file blocks the request. `fein`, `sonar`, and `blitz` work as bare keywords or slash commands: the expanded mode is stored with the prompt, keeps attachments, shows in desktop and web history, and applies only to that turn. Plugin options move to the V2 object form, `{ "package": "@maestria/opencode", "options": { "modes": { "disabledKeywords": [...] } } }`. The bundled `create-pull-request` and `docs-update` skills register through the plugin, and a project skill with the same ID takes precedence. Requires OpenCode and `@opencode/plugin` 2.0.28 with `effect` 4.

## 0.8.0

### Minor Changes

- [#390](https://github.com/agustinusnathaniel/maestria/pull/390) [`bc0f4f9`](https://github.com/agustinusnathaniel/maestria/commit/bc0f4f905e02b644795ff38ed488ccd713e9b946) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Bundle the `create-pull-request` and `docs-update` skills in every maestria package, so the global rules never point an agent at a skill it does not have. `@maestria/agent-plugins` now ships four skills on every plugin host (Claude Code, Codex, Cursor, Kimi Code, Devin, ZCode, OMP, Hermes), `@maestria/pi` loads them from its `skills/` folder, and the `@maestria/opencode` plugin registers its bundled `skills/` folder through `skills.paths`. The copies are generated from `packages/core/agent-directives/skills/`, and `npx skills add agustinusnathaniel/maestria` now offers all four plugin skills to runtimes maestria does not package. If you installed either skill separately, remove that copy to avoid a duplicate (`maestria update` removes copies the CLI installed).

### Patch Changes

- [#390](https://github.com/agustinusnathaniel/maestria/pull/390) [`bc0f4f9`](https://github.com/agustinusnathaniel/maestria/commit/bc0f4f905e02b644795ff38ed488ccd713e9b946) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Close behavior gaps behind frequent user corrections. Every brief and handoff now restates the original goal and acceptance criteria (pointing to an owning OpenSpec or Spec Kit spec when one exists), and completion claims are checked against them rather than the latest sub-step; reviewers flag requirement drift. Agents read user-supplied references and the original requirement in full, ask before rewriting content the user authored, meet an explicit request for comprehensive work instead of trimming to the smallest route, fix pre-existing issues in scope only when asked (otherwise report them), avoid collateral edits and deletions, take already-authorized routine next steps (commit, push, PR) without asking again, and explain results in plain language. The optional `spec-contract` skill is retired; its intent now lives in the always-on rules and the generated `handoff` skill.

- [#390](https://github.com/agustinusnathaniel/maestria/pull/390) [`bc0f4f9`](https://github.com/agustinusnathaniel/maestria/commit/bc0f4f905e02b644795ff38ed488ccd713e9b946) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Generate the `handoff` and `iteration-limits` utility skills from their global rules sections (`Delegation and Context`, `Bounded Repair and Fail-Loud Behavior`) instead of separate hand-written text, so the skills always match the policy. The global rules now state the stop conditions only the skill carried before: define a verifiable termination condition before looping, treat only `[fix]` blockers as repair work, and run final verification then stop instead of restarting a full review for a small fix. Pi's `handoff` skill description no longer claims a seven-field contract.

- [#390](https://github.com/agustinusnathaniel/maestria/pull/390) [`bc0f4f9`](https://github.com/agustinusnathaniel/maestria/commit/bc0f4f905e02b644795ff38ed488ccd713e9b946) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Trim duplicated directive text without changing behavior: each role relies on the single human-facing output rule in the global rules instead of restating it, the orchestrator drops its copy of the mode table and the delivery and visual-evidence paragraphs the global rules already carry, the reviewer's unused lens catalog becomes one scope rule, and non-negotiable markers stay on safety and verification rules only. The docs-update skill pointer now fires before finishing any behavior, interface, configuration, or workflow change, and the visual-evidence rule names rendered documentation sites and CLI output and points to the create-pull-request capture procedure for every role.

## 0.7.16

### Patch Changes

- [#361](https://github.com/agustinusnathaniel/maestria/pull/361) [`b7fa663`](https://github.com/agustinusnathaniel/maestria/commit/b7fa663bd790e42da120712f85d1f1eadc40bde4) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Prompt implementers and reviewers to reassess explanatory comments and redundant tests before accepting a change.

- [#370](https://github.com/agustinusnathaniel/maestria/pull/370) [`aeb0713`](https://github.com/agustinusnathaniel/maestria/commit/aeb0713fa0ea59e1bddfc14c9e2d3ade04a91795) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Consolidate duplicated agent directive text without changing behavior.
  - The human-facing output contract now lives once in the shared global rules; specialist prompts point at it instead of restating it, keeping per-specialist scope and trigger wording.
  - Dense rules prose is split into scannable paragraphs with identical wording, and restated adventurer/architect wording is collapsed.
  - No obligation was moved without a pointer, retired, or weakened; all directive contract tests pass unmodified.

## 0.7.15

### Patch Changes

- [#347](https://github.com/agustinusnathaniel/maestria/pull/347) [`14fb301`](https://github.com/agustinusnathaniel/maestria/commit/14fb301aaf9410baf809922797eb2f25146482d4) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Adopt behavior-first testing guidance across the generated maestria methodology. Reject tautological and change-detector tests, require pre-code test selection, prefer E2E artifacts for complex features, and record failure-mode inventories before isolated-system implementation.

- [#347](https://github.com/agustinusnathaniel/maestria/pull/347) [`14fb301`](https://github.com/agustinusnathaniel/maestria/commit/14fb301aaf9410baf809922797eb2f25146482d4) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Harden production subprocess, persisted-state, review-mode, Bash-policy, deployment-test, and OpenCode permission boundaries for P1 test safety.

- [#346](https://github.com/agustinusnathaniel/maestria/pull/346) [`b3aa378`](https://github.com/agustinusnathaniel/maestria/commit/b3aa378700cf327ea702376e5fd475d99213bb4a) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Guide agents to commit verified implementation slices, plan reviewable PR boundaries early, and present architect or planner designs to users before dependent implementation.

## 0.7.14

### Patch Changes

- [#343](https://github.com/agustinusnathaniel/maestria/pull/343) [`ec3c94d`](https://github.com/agustinusnathaniel/maestria/commit/ec3c94d47663d3fb339ee249869071ea7795ac17) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Use the same project customization loader across the Node integrations, keeping workflow/rules ordering, live reloads, symlink checks, and error reporting consistent. Existing configuration and host behavior are unchanged.

## 0.7.13

### Patch Changes

- [#322](https://github.com/agustinusnathaniel/maestria/pull/322) [`971ff4b`](https://github.com/agustinusnathaniel/maestria/commit/971ff4b7378ddd8654b97196cd19fce4343185ed) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Add the `docs-update` methodology skill as a standalone root skill and distribute it through the existing skills CLI selection. Fresh installs default to `create-pull-request` plus `docs-update`; recorded per-platform choices (including `[]`) are preserved exactly, and updates of legacy installs without a record infer only `create-pull-request`, never silently adding the new skill. The selection record moves to version 2 only with per-skill observed source/path; reconcile, preflight, removal guards, and uninstall now operate per skill with partial successes recorded recoverably and failed skills never marked installed. Interactive update still reviews skills with final confirmation when plugins are already current. Core keeps only a short docs obligation plus the skill pointer.

- [#319](https://github.com/agustinusnathaniel/maestria/pull/319) [`05cfdfa`](https://github.com/agustinusnathaniel/maestria/commit/05cfdfa1451ab91c3ac220269776e3784919d0b2) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Load project-root `.maestria/workflow.md` then `.maestria/rules.md` as subordinate guidance on every host. OpenCode injects full fresh content on every model call through `experimental.chat.system.transform` with no restart; Pi, OMP, and Prime re-read both files on every `before_agent_start` turn from the session cwd with a notify plus STOP banner on errors; Hermes re-reads both files on every `pre_llm_call` turn with a visible error banner; declarative hosts read the project-root files with host tools when not already supplied. Absent or empty files leave defaults unchanged; present-but-unusable files never run silently. Project content may replace configurable workflows but never waives safety, authorization, or host permissions.

- [#320](https://github.com/agustinusnathaniel/maestria/pull/320) [`6430ee9`](https://github.com/agustinusnathaniel/maestria/commit/6430ee95ed03908e535e2e069e0672fda4e5eaef) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Install, update, and reconcile the `create-pull-request` methodology skill through the official `skills` CLI instead of bundling skill bodies into plugins. `install` and `update` accept `--skills` (CSV, or `none`), `--exclude-skills` (CSV), and `--yes`; per-platform selections persist only after actual success, independently installed copies are never adopted or deleted, and shared native skill directories are preserved while another owned platform still uses them. The visual-evidence procedure lives once in the root skill, with the core and integration routers pointing at it.

## 0.7.12

### Patch Changes

- [#316](https://github.com/agustinusnathaniel/maestria/pull/316) [`7a9334b`](https://github.com/agustinusnathaniel/maestria/commit/7a9334b3c020d8cbd91441e1ced33495a75b6f7a) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Restore a consistent PR delivery contract.
  - Titles use explicit Conventional Commits; bodies use literal ## headings in order (Summary, Changes, Verification, plus Visual evidence and Breaking changes when applicable), respecting explicit project templates.
  - Changes carries the Work Results table (File, What changed, Why); Verification carries checks, results, and unresolved gaps.
  - Pushes that change the cumulative diff or verification evidence update the PR title and body with a published-body readback. Acceptance classifies visual evidence as required or not applicable with reason, carries it through briefs, checks rendered coverage in review, reads back the published body at delivery, and treats an open PR as complete only with its applicable evidence.

  Also restores proportional documentation assessment: internal docs, user-facing docs, changelog/release notes, and required changesets are assessed separately, only affected categories are updated, plausible unaffected categories note a reason, and required docs carry through briefs to reconciliation.

## 0.7.11

### Patch Changes

- [#314](https://github.com/agustinusnathaniel/maestria/pull/314) [`811e6c2`](https://github.com/agustinusnathaniel/maestria/commit/811e6c25c9643ee9e8ffb04731da5cededc4ba9f) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Tighten the visual delivery evidence contract: capture, handoff, publication in the PR body, and delivery-owner readback are distinct stages. Local paths and session-log references no longer count as PR-body evidence, missing required evidence is incomplete with the checked limitation, and final reconciliation calls out PR-body evidence with readback. PR presentation stays concise and comparable without fabricated baselines, and affected evidence is refreshed with obsolete PR body references removed before delivery or re-delivery.

## 0.7.10

### Patch Changes

- [#312](https://github.com/agustinusnathaniel/maestria/pull/312) [`998a9dd`](https://github.com/agustinusnathaniel/maestria/commit/998a9dd615ada84b85c8c266415e58f10885af31) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Clarify when Sonar research is complete: each requested question needs an evidence-backed answer or a specific unresolved gap. Blitz now reuses valid context and checks, switches routes when investigation or design is needed, and continues through verification, review, and delivery.

## 0.7.9

### Patch Changes

- [#304](https://github.com/agustinusnathaniel/maestria/pull/304) [`93e4b3c`](https://github.com/agustinusnathaniel/maestria/commit/93e4b3c6fd991d3ce44dd769b95eae4d8811d560) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Clarify rendered verification and visual delivery evidence, including documentation sites, CLI output, headless capture, and unavailable uploads. Keep required artifacts and verification gaps in handoffs, reconcile accepted requirements before completion, and apply independent review to meaningful direct implementation.

## 0.7.8

### Patch Changes

- [#293](https://github.com/agustinusnathaniel/maestria/pull/293) [`5e3046e`](https://github.com/agustinusnathaniel/maestria/commit/5e3046ee97c9223c8a184aa6ad63a33b52286c94) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Internal consolidation: share more host seams with the private shared packages and remove dead adapters, barrels, and exports. No user-facing behavior change; generated agent and skill output is unchanged.

## 0.7.7

### Patch Changes

- [#282](https://github.com/agustinusnathaniel/maestria/pull/282) [`2394993`](https://github.com/agustinusnathaniel/maestria/commit/239499367ab8abc3094be5800c0ad61f86e388b6) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Stop publishing generated JavaScript sourcemaps from the CLI and platform packages to reduce published package sizes while keeping the compiled runtime artifacts unchanged.

## 0.7.6

### Patch Changes

- [#278](https://github.com/agustinusnathaniel/maestria/pull/278) [`c770954`](https://github.com/agustinusnathaniel/maestria/commit/c7709544f12393c98fa44b966cafc452a0aa5f84) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Clarify installation paths, prerequisites, and support boundaries in package documentation. Separate contributor validation from user setup and remove stale pre-release wording.

- [#281](https://github.com/agustinusnathaniel/maestria/pull/281) [`5c5729b`](https://github.com/agustinusnathaniel/maestria/commit/5c5729b0f70d54f4181b2a5a2f1aad87fe0a92af) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Fix stale skill references so prescribed skills resolve at load time: planner skill guidance no longer names the removed `to-issues` and `to-prd` skills, and the duplicated Kimi orchestrator skill prescription (which restated canonical skill governance and drifted stale) is removed so `sync.config.ts` only adapts toward the plugin runtime. Clarify in the orchestrator's Role-Based Pipeline that `@diagnose` analyzes the bug, applies the minimal fix, and verifies the repair instead of grouping it with analyze-only thinkers. Correct the canonical agent-directives README index to count 8 pipeline agents (orchestrator + 7 specialists) and list `orchestrator.md`.

- [#280](https://github.com/agustinusnathaniel/maestria/pull/280) [`7c038cd`](https://github.com/agustinusnathaniel/maestria/commit/7c038cd28448149f4154510ee0866f0a3ef523f8) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Make agent investigation, verification, skill loading, and output structure proportional to the task. Preserve complete assignment ownership and delivery, allow necessary in-scope regression coverage, and keep downstream instructions independent of maestria repository paths.

## 0.7.5

### Patch Changes

- [#275](https://github.com/agustinusnathaniel/maestria/pull/275) [`56351de`](https://github.com/agustinusnathaniel/maestria/commit/56351debf73a97c24eb10826517e0d9aabeaca6b) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Refine specialist engineering judgment around trust-boundary normalization, feature-local seams, shared-interface compatibility, executable sources of truth, staged migrations, durable diagnostic knowledge, and operational documentation.

## 0.7.4

### Patch Changes

- [#269](https://github.com/agustinusnathaniel/maestria/pull/269) [`ef07bf7`](https://github.com/agustinusnathaniel/maestria/commit/ef07bf78a8e5f676c76b55680301bc7c839b68a9) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Add conditional visual-evidence guidance for PR delivery: confirm the project targets GitHub with authenticated gh --attach support and an available capture tool before attaching a screenshot or short video for visual or behavioral changes. Vision is optional verification only, not a precondition.

- [#269](https://github.com/agustinusnathaniel/maestria/pull/269) [`ef07bf7`](https://github.com/agustinusnathaniel/maestria/commit/ef07bf78a8e5f676c76b55680301bc7c839b68a9) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Add a global testing-judgment rule (test artifacts are opt-in, behavior over implementation shape, mocks only at external seams) and align reviewer and diagnose guidance with it.

## 0.7.3

### Patch Changes

- [#250](https://github.com/agustinusnathaniel/maestria/pull/250) [`085f7fe`](https://github.com/agustinusnathaniel/maestria/commit/085f7fe61263aedf458a8a14d518e4f1c15bf675) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Share neutral mode and skill validation logic through the hybrid package topology.

## 0.7.2

### Patch Changes

- [#246](https://github.com/agustinusnathaniel/maestria/pull/246) [`e4b5d86`](https://github.com/agustinusnathaniel/maestria/commit/e4b5d867365aec4617fe349360e2b5f8407fb4ba) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Prefer self-explanatory code across all agent projections by emphasizing clear structure over explanatory comments and reserving comments for concise context the code cannot express.

## 0.7.1

### Patch Changes

- [#235](https://github.com/agustinusnathaniel/maestria/pull/235) [`6db422d`](https://github.com/agustinusnathaniel/maestria/commit/6db422d2b22429b52f1943fca4c9ee7374f8a5c6) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Enforce a shared human-facing output contract across all agent projections. Authored responses, comments, commits, pull request metadata, and documentation must avoid Unicode U+2014 while preserving code syntax, intentional literals, quoted source text, and user-provided text.

## 0.7.0

### Minor Changes

- [#226](https://github.com/agustinusnathaniel/maestria/pull/226) [`d0364a8`](https://github.com/agustinusnathaniel/maestria/commit/d0364a8d827e058a900bf88fd6048a21eb6efa4f) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Simplify agent directives for token efficiency. Consolidate delivery autonomy around an explicit terminal-artifact rule (reviewed changes on a pushed feature branch with an open PR), add transient-delegation-failure recovery duty, carry binding user constraints through every delegation brief, trim dead skill references into compact per-role skill catalogs, and align sync-config replace anchors with the revised canonical text.

## 0.6.23

### Patch Changes

- [#213](https://github.com/agustinusnathaniel/maestria/pull/213) [`b6f3a09`](https://github.com/agustinusnathaniel/maestria/commit/b6f3a09d1be75e6f19e1d3736f71696df44f3c6d) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Bound review and repair to material blockers, preserve narrow approval boundaries, and complete routine implementation delivery autonomously.

## 0.6.22

### Patch Changes

- [#210](https://github.com/agustinusnathaniel/maestria/pull/210) [`88cc573`](https://github.com/agustinusnathaniel/maestria/commit/88cc5738ac2b1d5c381bba58f7208498087b2bfa) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Keep normal engineering sessions autonomous through continuation, scope-frozen bounded repair, and reviewable PR delivery. Incomplete specialist work is recovered or reported as a structured blocker instead of becoming an implicit user checkpoint.

## 0.6.21

### Patch Changes

- [#199](https://github.com/agustinusnathaniel/maestria/pull/199) [`2955263`](https://github.com/agustinusnathaniel/maestria/commit/2955263a3788aea829c548bc56c7f6e7ff941637) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Agent directives now calibrate effort to task risk, prefer mature ecosystem solutions, converge reviews on material blockers, deliver routine engineering work through feature branches and PRs, and clean up task-owned background processes before completion.

## 0.6.20

### Patch Changes

- [#192](https://github.com/agustinusnathaniel/maestria/pull/192) [`512b6b8`](https://github.com/agustinusnathaniel/maestria/commit/512b6b81925349d64a4be60498150e5a328807c0) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - fix: restore orchestrator autonomy while keeping maker/checker split

  The pure-dispatcher enforcement blocked ALL orchestrator tools (read,
  grep, bash, edit) when a workflow mode was active. When specialist
  dispatch timed out or the model omitted the agent name, the orchestrator
  had zero fallback and aborted - the reported "lacks autonomy, behaves
  weirdly" symptom.
  - Orchestrator regains read-only tools (read, glob, grep, lsp, webfetch,
    read-only bash, tests) for routing and verification; mutations remain
    denied and delegated.
  - Dispatch failure is no longer an idle state: one corrected-brief retry,
    then read-only recon + precise blocked-state reporting. Never mutates
    directly, never waives route/review floors.
  - maestria_subagent now requires `agent` and `task` and returns an
    actionable message listing valid agents instead of throwing an opaque
    "Unknown agent: undefined".
  - Subagent poll timeout raised 60s -> 180s.
  - OpenCode projection: orchestrator permission frontmatter updated to
    allow read-only tools; sync regenerated all platform projections.

- [#190](https://github.com/agustinusnathaniel/maestria/pull/190) [`96f2649`](https://github.com/agustinusnathaniel/maestria/commit/96f264911f8756ee3528277699deb96e8a1bc9d7) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Clarify agent workflow contracts while preserving detailed specialist guidance. Routine validated commits on recognized feature branches remain autonomous after required review; push and later lifecycle actions stay separately gated. Add bounded repair and platform-enforcement notes, refresh generated projections, and retain explicit mode reset behavior and read-only sonar profiles where supported.

- [#194](https://github.com/agustinusnathaniel/maestria/pull/194) [`b1c67ed`](https://github.com/agustinusnathaniel/maestria/commit/b1c67eddcb46b0633166c0af25b5bfd336a33abb) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Simplify and re-align the shared agent directives around outcome, evidence, runtime authority, blind review, bounded repair, and autonomous routine work. Directives now avoid unnecessary orchestration ceremony, allow the host runtime to determine whether work is performed directly or delegated, prevent nested supervisors from duplicating scheduling and lifecycle work, and keep all generated platform projections synchronized.

## 0.6.19

### Patch Changes

- [#185](https://github.com/agustinusnathaniel/maestria/pull/185) [`79e753c`](https://github.com/agustinusnathaniel/maestria/commit/79e753c104c72a3403aded79ee6c49ed3cb2b5fe) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Streamline canonical agent directives by centralizing universal contracts, preserving orchestration behavior in compact form, and adding bounded autonomy, work-unit budgets, scope control, process lifecycle evidence, and checkpoint action boundaries.

## 0.6.18

### Patch Changes

- [#180](https://github.com/agustinusnathaniel/maestria/pull/180) [`8d77c40`](https://github.com/agustinusnathaniel/maestria/commit/8d77c4060fab81e20083ab1d8614600adfe258ee) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Make delegation more selective, keep handoffs concise, and let Sonar research
  start with the owning specialist while adding another specialist only when a
  distinct required output remains.

## 0.6.17

### Patch Changes

- [#157](https://github.com/agustinusnathaniel/maestria/pull/157) [`906f836`](https://github.com/agustinusnathaniel/maestria/commit/906f836a96a2f53e838c29d3a9e82d5c2336ba49) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Selective routing contract in the canonical orchestrator directives.

  **Three routes** - `direct` (host executes, no maestria specialist spawn),
  `focused` (one targeted specialist, one reviewer for non-trivial
  work), and `full` (bounded recon, design, implementation, and review). The
  full pipeline is an explicit option for complex or high-risk work and for
  explicit `fein` requests, not the universal default.

  **Route guidance by task class** - explanation and discovery default to
  direct, tiny edits to direct or native builder with no automatic recon or
  review, ordinary code changes to focused, and complex or high-risk work to
  full with independent review where the host supports it. Scaling guardrails
  bound child spawns, parallel fan-out, architect/planner use, review lenses,
  and context compaction per route; they are bounds, not measured savings.

  **Explicit mode semantics** - `fein` selects the full route, `sonar` is
  research-only and does not implement, and `blitz` is an explicit
  low-risk/direct bypass that does not waive safety floors. An explicit user
  mode is honored subject to safety constraints. No platform claims to enforce
  modes identically or provide clean isolated contexts.

  **Maker/checker preserved** - every routed `@builder` change is followed by
  `@reviewer`; where the host cannot enforce separate sessions (e.g. Kimi, Pi,
  OMP, Hermes), the split is advisory and stated as such.

  **How this affects you:** maestria no longer routes every turn through the
  full pipeline. Small explanations and tiny edits run directly or through one
  specialist; the full pipeline stays available for complex, high-risk, or
  explicitly `fein` work. No action required on your end - your agents apply
  the route contract automatically.

## 0.6.16

### Patch Changes

- [#153](https://github.com/agustinusnathaniel/maestria/pull/153) [`c6176e9`](https://github.com/agustinusnathaniel/maestria/commit/c6176e9cee19e2fe07317ff1aa5eefea5dfccfa1) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Fix plugin `config` hook dropping user-set agent config. The hook shallow-merged its bundled agents over the user's config (`{ ...input.agent, ...agents }`), replacing each of the 8 maestria agent entries wholesale and losing user-set keys (`model`, `variant`, `temperature`) from `opencode.jsonc`. It now deep-merges (es-toolkit `merge`), so per-agent `model`/`variant` config takes effect - subagents use their configured model instead of inheriting the primary agent's.

## 0.6.15

### Patch Changes

- [#140](https://github.com/agustinusnathaniel/maestria/pull/140) [`1de3d2e`](https://github.com/agustinusnathaniel/maestria/commit/1de3d2eb2a27d0f5f7422fdf40bcbea805e89c3f) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Fix orchestrator bash permission pattern to allow prefixed commands (e.g., via rtk tool)

  Command-rewriting tools (like `rtk`) prefix bash commands with their own
  invocation, breaking the exact-match permission pattern. Changed the permission
  pattern to a leading wildcard so any prefix is tolerated.

## 0.6.14

### Patch Changes

- [#136](https://github.com/agustinusnathaniel/maestria/pull/136) [`0bee77c`](https://github.com/agustinusnathaniel/maestria/commit/0bee77ca5d09b3f4000795d761eda473ec12d4bc) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Rule-override conditions and communication conventions for agent directives.

  **When to Break the Rules** - Added 6 explicit override conditions to the
  orchestrator prompt (user skip request, safety, mode override, frustration
  escalation, rule conflicts, explanation requests). This prevents rule
  rigidity by documenting when and how to deviate from defaults.

  **Communication conventions** - Two new shared rules adopted from
  established communication practice: report errors matter-of-factly
  (state problem, cause, and fix without hedging or drama) and lead with
  the action (first line actionable, context follows).

  **Review-commit handoff** - Review Triage now chains directly into the
  commit flow after approval (guarded against unresolved `[fix]` and
  `[escalate]` items), replacing the separate "Stop & Report" step.

  **How this affects you:** Agents now have clearer guidance on when to
  flex the rules and how to communicate. Error messages are more direct.
  Responses lead with something actionable rather than preamble. No action
  required on your end - your agents handle the new conventions automatically.

## 0.6.13

### Patch Changes

- [#129](https://github.com/agustinusnathaniel/maestria/pull/129) [`7dc3df1`](https://github.com/agustinusnathaniel/maestria/commit/7dc3df17dce1707b80a018437bbf0c263c106bc0) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Blind review and fail-loud iteration exit for the review protocol.

  **Blind review** - The reviewer agent no longer receives the builder's
  handoff notes or self-assessment. It now evaluates only the diff,
  requirements, and acceptance criteria. This removes a bias: the reviewer
  was previously primed by the builder's own narrative about what changed,
  rather than judging the code against the spec directly.

  **Fail-loud iteration exit** - When the review loop runs 3 cycles with
  unresolved issues, instead of silently documenting the gap and proceeding,
  the pipeline now stops and escalates. It produces a structured report of
  what's still blocking and requires your explicit override to continue.

  **How this affects you:** Reviews are more objective now. If a review
  stalls, you'll get a clear report of what's blocking it rather than a
  quiet pass. No action required on your end - your agents handle the new
  protocol automatically.

## 0.6.12

### Patch Changes

- [#108](https://github.com/agustinusnathaniel/maestria/pull/108) [`a2e2b8a`](https://github.com/agustinusnathaniel/maestria/commit/a2e2b8a061749c268e30eda82be43f6b1dbaf507) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Refactored all agent directive prompts for better structure, clarity, and cross-platform consistency:
  - Restructured core prompts with clearer sections and emphasis on critical rules agents must follow
  - Added structured handoff verification checklists to all specialist agents so handoffs between agents are more reliable
  - Standardized "Before reporting done" completion checks across all agents, reducing premature sign-offs
  - Added Parallelization table for safer multi-agent task execution when builders work in parallel
  - Added Multi-Lens Review Swarm capability for comprehensive code review that catches more issues
  - Made prompt instructions platform-agnostic so agents behave consistently across OpenCode, Cursor, Kimi Code, Pi, and other platforms
  - Fixed several content gaps where important behavioral rules were compressed too aggressively

## 0.6.11

### Patch Changes

- [#113](https://github.com/agustinusnathaniel/maestria/pull/113) [`183b4b8`](https://github.com/agustinusnathaniel/maestria/commit/183b4b8e11f39298e8236b24d22747de02a917c6) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - refactor: defer module-level file I/O to prevent fatal-yet-silent plugin loading failures

  Module-level readFileSync and homedir() calls across opencode, pi, and omp
  platforms could crash the entire plugin at import time if files were missing
  or the runtime lacked the required API (e.g., findPackageJSON in Bun).

  Changes:
  - opencode: lazy-load mode prompts via Proxy with error fallback
  - pi/omp: lazy-load mode prompts via getModePrompt() cache
  - pi/omp: defer homedir() from module scope to function body
  - opencode: add import-from-dist smoke test
  - CI: add Bun smoke test job to catch runtime incompatibilities early

## 0.6.10

### Patch Changes

- [#111](https://github.com/agustinusnathaniel/maestria/pull/111) [`4d2d58d`](https://github.com/agustinusnathaniel/maestria/commit/4d2d58d200dbddd752d3fd31fded21de92537458) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Fix mode prompts failing to load when plugin is installed from npm

## 0.6.9

### Patch Changes

- [#110](https://github.com/agustinusnathaniel/maestria/pull/110) [`256f427`](https://github.com/agustinusnathaniel/maestria/commit/256f4270553fa74725c09f7c4f80afb54c11d249) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Fix mode prompts not loading after plugin install

  Mode keywords (fein/sonar/blitz) would fail silently when the plugin was loaded from an installed package because the prompt files path didn't resolve correctly after bundling. Now uses Node's built-in package detection to always find the right directory.

## 0.6.8

### Patch Changes

- [#106](https://github.com/agustinusnathaniel/maestria/pull/106) [`ba91d36`](https://github.com/agustinusnathaniel/maestria/commit/ba91d36ba612cd2c634e3a73071047a5f50f46b4) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Updated dependencies across packages: diff ^9.0.0, zod ^4.4.3, @clack v1.x, effect beta.100, astro 7.1.3, and more

## 0.6.7

### Patch Changes

- [#103](https://github.com/agustinusnathaniel/maestria/pull/103) [`886dbd0`](https://github.com/agustinusnathaniel/maestria/commit/886dbd0b92256110d89f1549d7a96849950a2e82) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Sync workflow mode commands (fein/sonar/blitz) through canonical source pipeline, including Hermes

## 0.6.6

### Patch Changes

- [#94](https://github.com/agustinusnathaniel/maestria/pull/94) [`6a0243f`](https://github.com/agustinusnathaniel/maestria/commit/6a0243f3d969f4721c07ff2ebec6676f322c0486) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Compact agent directives to cut context usage (~38% on the orchestrator prompt) without removing rules or intent. The orchestrator consolidates 15 critical rules into 11 and merges the commit, review, and routing guidance into single sections. Shared specialist rules (maker/checker split, handoff validation, ambiguity handling, escalation format, tool routing) now live once in the global rules instead of being repeated per specialist. Also fixes duplicate skill prescriptions in diagnose and architect, a formatting bug in the global rules, and stale cross-references.

## 0.6.5

### Patch Changes

- [#83](https://github.com/agustinusnathaniel/maestria/pull/83) [`db2e845`](https://github.com/agustinusnathaniel/maestria/commit/db2e845c7aebaf8c1a865df1f41bd18d39b89241) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Added structural assumption-verification tags to specialist outputs, deterministic agent principle, cognitive hygiene delegation checklist, outcome-specs principle, experiment-framing routing, unprompted observations rule, parallel speculation pattern, and first-principles decomposition principle

## 0.6.4

### Patch Changes

- [#82](https://github.com/agustinusnathaniel/maestria/pull/82) [`3cf6d4a`](https://github.com/agustinusnathaniel/maestria/commit/3cf6d4a4d461e3c55de8b808cfbd27be571f21be) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - refactor: make PR description structure mandatory, fix wording inconsistencies

  Changed COMMIT PROTOCOL step 7 from "should include" to a numbered list of
  required PR description sections: Summary, ## Changes (Work Results table),

  ## Testing, and ## Breaking Changes. Aligned CRITICAL RULE [#14](https://github.com/agustinusnathaniel/maestria/issues/14)'s override

  wording with the Work Results section's qualified partial override. Aligned
  Work Results teaser section names with step 7's formal headings.

## 0.6.3

### Patch Changes

- [#74](https://github.com/agustinusnathaniel/maestria/pull/74) [`6fdd0ee`](https://github.com/agustinusnathaniel/maestria/commit/6fdd0ee63aed1252fb32784f62a10020ad08c264) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Align orchestrator push rules with Branch Discipline

  Remove the question() call when the commit protocol lands on main/master.
  The Branch Discipline rule already states to never push to main - the
  commit protocol now auto-checkouts a feature branch instead of asking.
  Synced to all platform plugins.

- [#76](https://github.com/agustinusnathaniel/maestria/pull/76) [`cadd9b6`](https://github.com/agustinusnathaniel/maestria/commit/cadd9b6a5239fe268488d0df57634bfb1876cd67) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - refactor: improve Work Results output format for scanning and PR reuse

  Restructured the Work Results section from a 3-part narrative format (Overview, File-by-file, Cohesion) to a lean table-first format optimized for scanning instead of reading the diff. Added signature-style notation, change-type prefixes (+/~/-), breaking change markers (!), and test file annotations ((test)). The Work Results table is now reused as the `## Changes` section in PR descriptions per existing COMMIT PROTOCOL step 7.

## 0.6.2

### Patch Changes

- [#72](https://github.com/agustinusnathaniel/maestria/pull/72) [`22bf9a5`](https://github.com/agustinusnathaniel/maestria/commit/22bf9a585fee04696f4af191e790cd3d3bb982d5) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Orchestrator now always uses the structured summary table after builder tasks

  The orchestrator's Work Results output format is now mandatory rather than
  suggested. After every builder task, a structured `## Changes` table is
  shown summarizing what files changed and why. The existing "write for
  humans" guidance no longer overrides this specific output.

  The documentation audit step before committing is now also mandatory.
  Both the project checklist and the commit protocol enforce this step
  to prevent undocumented changes from landing.

## 0.6.1

### Patch Changes

- [#63](https://github.com/agustinusnathaniel/maestria/pull/63) [`0085920`](https://github.com/agustinusnathaniel/maestria/commit/00859201f49aae3d792730091b9109fdc3d3381c) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Expanded agent shell permissions

  Adventurer, architect, planner, reviewer, and writer now have
  expanded shell access. Read-only file operations and role-specific
  tools are pre-allowed. Unusual or dangerous commands still prompt
  for approval.

- [#63](https://github.com/agustinusnathaniel/maestria/pull/63) [`0085920`](https://github.com/agustinusnathaniel/maestria/commit/00859201f49aae3d792730091b9109fdc3d3381c) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Reordered conventional commit prefixes

  `refactor` is now the default prefix instead of `feat`. `feat` is
  reserved for user-facing features only.

## 0.6.0

### Minor Changes

- [#59](https://github.com/agustinusnathaniel/maestria/pull/59) [`9c0746e`](https://github.com/agustinusnathaniel/maestria/commit/9c0746e611afb6e79b071a14629fbd5b925338e9) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Add multi-lens review swarm, observation-first principle, and triage pipeline

  Three review methodology patterns adopted from PostHog's code review research:
  - **Multi-lens review swarm** - orchestrator can dispatch parallel reviewers with different focus areas (Security, Architecture, Performance, UX, General) for non-trivial changes, with exclusive lenses and cross-referenced etiquette rules
  - **Observation over reasoning** - reviewer principle shifted from "verify without running" to "what command produces visible proof?", prioritizing observable behavior over logical argument
  - **Review triage pipeline** - issues categorized [fix]/[dismiss]/[escalate] by reviewer, then validated by orchestrator with conflict resolution (conservative wins); iteration terminates when no actionable threads remain

  Rule [#9](https://github.com/agustinusnathaniel/maestria/issues/9) (single @reviewer after @builder) remains the default; multi-lens is an enhancement for changes touching multiple concerns.

- [#61](https://github.com/agustinusnathaniel/maestria/pull/61) [`9e06eee`](https://github.com/agustinusnathaniel/maestria/commit/9e06eee83f32a33c248715130ed8b1c7e3f57747) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Align OpenCode agent permissions with autonomous philosophy

  Builder shell permissions expanded from 5 narrow patterns to a
  comprehensive allow-list covering read-only file operations, git,
  package managers (pnpm, npm), and build/test/lint tools (tsc, vitest,
  vp, rtk, eslint, prettier). Both builder and diagnose keep \*: ask
  catch-all for unusual commands.

  Diagnose edit permission changed from ask to allow.

- [#61](https://github.com/agustinusnathaniel/maestria/pull/61) [`9e06eee`](https://github.com/agustinusnathaniel/maestria/commit/9e06eee83f32a33c248715130ed8b1c7e3f57747) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Eliminate questions - autonomous philosophy across core methodology

  Shift from "ask when unsure" to "exhaust data, document assumptions,
  proceed - reviewer catches mistakes". Based on analysis of 1,133 real
  question() calls across 5,675 sessions.

  **Mid-phase questions eliminated** - architect, planner, diagnose no
  longer ask design/permission questions. They exhaust data sources and
  document assumptions instead.

  **Autonomous commit protocol** - agent reads git log for past corrections,
  composes correct conventional commit message, commits autonomously.
  Push is automatic on feature branches, asks only on main/master.

  **Work result summary** - orchestrator presents completed work as
  structured file/signature table, not verbatim handoff dump.
  - !!! Convention, "Never delete" rule, escalation ladder, anti-patterns,
    Session Flow, Commit Completeness Check, and Automatic Review Loop added.

  See ADR-CORE-011 for full decision record.

## 0.5.7

### Patch Changes

- [#52](https://github.com/agustinusnathaniel/maestria/pull/52) [`cc81ff1`](https://github.com/agustinusnathaniel/maestria/commit/cc81ff16c0395e3834c623a93e9826e8dbff2c2f) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Add code intelligence tool preference to global rules - agents are now directed to prefer code intelligence tools (when available) before falling back to grep/read for codebase exploration

## 0.5.6

### Patch Changes

- [`f992fdd`](https://github.com/agustinusnathaniel/maestria/commit/f992fddc445b9caf4687dcd4451280e570e12d50) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - ci: optimize pipeline

## 0.5.5

### Patch Changes

- [`8083a57`](https://github.com/agustinusnathaniel/maestria/commit/8083a575fce127470217a83fef99a26fe542d206) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - ci: optimize pipeline

## 0.5.4

### Patch Changes

- [`63593e0`](https://github.com/agustinusnathaniel/maestria/commit/63593e051208b57e2bf17a73660a3b08b3fe7006) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - ci: ensure release is pure and fresh build

## 0.5.3

### Patch Changes

- [#44](https://github.com/agustinusnathaniel/maestria/pull/44) [`b57c259`](https://github.com/agustinusnathaniel/maestria/commit/b57c25906207c6a77ce6fb2650a53c4d759e7c1d) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Plugin now throws an error when the agents directory is missing or unreadable, instead of silently loading zero agents

## 0.5.2

### Patch Changes

- [`3babd4b`](https://github.com/agustinusnathaniel/maestria/commit/3babd4b2ef95be59f1e0157eeb8a6cf2b7b05f65) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - fix dependency issues

## 0.5.1

### Patch Changes

- [`456ae22`](https://github.com/agustinusnathaniel/maestria/commit/456ae22da14f336784ec944755fb11092fbbeee0) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Add two new principles to agent directives
  - **Start from first principles** - added as a new `## Principles` section in `rules.md` and as a Phase 0 preamble in `diagnose.md`
  - **Prefer existing solutions** - added to `rules.md`, as a first-check blockquote in `architect.md` Phase 2, and as Round 0 in `builder.md`'s Constraint Escalation pattern

- Updated dependencies [[`456ae22`](https://github.com/agustinusnathaniel/maestria/commit/456ae22da14f336784ec944755fb11092fbbeee0)]:
  - @maestria/core@0.3.1

## 0.5.0

### Minor Changes

- [#36](https://github.com/agustinusnathaniel/maestria/pull/36) [`d1bc253`](https://github.com/agustinusnathaniel/maestria/commit/d1bc253b9c4004ccf4ef09cfa9c8b1a7f99b39e7) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Add `.maestria/` project workflow protocol to agent directives

  Projects using maestria's agent directives can now define `.maestria/workflow.md` for custom delegation sequencing and `.maestria/rules.md` for project-specific non-negotiable rules. The orchestrator loads these files via `@adventurer` delegation and propagates project rules to all subagents via delegation prompts.

  See ADR-CORE-006 for the design decision.

- [`665bf4b`](https://github.com/agustinusnathaniel/maestria/commit/665bf4b0aed6162ed93579a1f1c55e80fae887ec) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Add effort anthropomorphism guard and writing style guidance to agent directives
  - **Critical Rule [#11](https://github.com/agustinusnathaniel/maestria/issues/11) (orchestrator):** "Don't anthropomorphize effort" - prevents the dispatcher from avoiding the correct specialist because an analysis "feels like too much work"
  - **Output Style section (orchestrator):** Guides the dispatcher to write for humans, avoiding AI-typical patterns like em dash overuse and promotional phrasing
  - **Global agent rules (rules.md):** Cross-agent versions of both - "Don't anthropomorphize effort" and "Write for humans" - so architect, planner, builder, and all other specialists also receive the guidance

## 0.4.9

### Patch Changes

- [#33](https://github.com/agustinusnathaniel/maestria/pull/33) [`c2075b6`](https://github.com/agustinusnathaniel/maestria/commit/c2075b69b3c44ec8a95ba3711ce4bc4d76e6d163) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Introduce @maestria/core as canonical source for agent directives with config-driven sync tool
  - Add packages/core/agent-directives/ with canonical specialist, orchestrator, and rules files
  - Add packages/core/scripts/sync.ts transform pipeline (replace, prepend, append, frontmatter)
  - Add per-plugin sync.config.ts for opencode, pi, and kimi-code
  - Add scripts/sync-all and scripts/check-sync with auto-discovery via glob
  - Wire sync check into vp check via vite.config.ts run.tasks
  - Document architecture decision in ADR-CORE-005

## 0.4.8

### Patch Changes

- [`c035ef2`](https://github.com/agustinusnathaniel/maestria/commit/c035ef2769586f253bb0d668fd07fcab38c567b6) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Move @opencode-ai/plugin to peerDependencies + devDependencies (community convention) Add graceful error handling in loadAgents() with per-file try/catch Add opencode metadata block to package.json for plugin discovery

## 0.4.7

### Patch Changes

- [#29](https://github.com/agustinusnathaniel/maestria/pull/29) [`8761471`](https://github.com/agustinusnathaniel/maestria/commit/8761471e185595cb0123b78cb4fa38fbbcd799fb) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Refactor orchestrator pipeline to use role-based abstraction (thinker/worker/verifier) with dynamic sequencing, verifier-terminated execution, and context access lists for delegation handoffs. Updates fein mode prompt to reference roles instead of specific agents.

- [`b5edf75`](https://github.com/agustinusnathaniel/maestria/commit/b5edf75080248d649dff847ff832cb3298a9dfda) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Remove Vite+-specific CLI references from plugin agents and rules

  Replace hard-coded `vp check` / `vp test` references with generic validation language so the plugin is toolchain-agnostic.

## 0.4.6

### Patch Changes

- [`ecfa74a`](https://github.com/agustinusnathaniel/maestria/commit/ecfa74a34acadb66871c66de9e6b05fd0695d769) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - fix: preserve line breaks when stripping mode keywords from messages

- [`9b91ca9`](https://github.com/agustinusnathaniel/maestria/commit/9b91ca9aa3b75566edca317b2535794092f5fcf8) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Strengthen commit authorization rules in orchestrator directive
  - Add explicit COMMIT PROTOCOL section to the orchestrator prompt
  - Harden CRITICAL RULE [#3](https://github.com/agustinusnathaniel/maestria/issues/3) with ZERO authorization after each commit
  - Add Commit Policy section to global rules for all subagents
  - Tighten prose and remove redundant language

## 0.4.5

### Patch Changes

- [`2d10324`](https://github.com/agustinusnathaniel/maestria/commit/2d10324e0d2a539616c7d3da576695eb6fd994fb) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - fix scripts to use vp

## 0.4.4

### Patch Changes

- [`9c396e6`](https://github.com/agustinusnathaniel/maestria/commit/9c396e6e6920d74a2080903fcf6e91293457d9fd) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Upgrade TypeScript to v6, streamline Vite+ configuration, and consolidate scripts

## 0.4.3

### Patch Changes

- [`b722da0`](https://github.com/agustinusnathaniel/maestria/commit/b722da01d6bbe8a105a26d757a870b5cf0ef9b43) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Switch build from tsc to vp pack (tsdown), consolidate configs
  - Replace tsc build with vp pack/tsdown for native @/ alias resolution
  - Consolidate vitest.config.ts into single vite.config.ts with pack + test blocks
  - Add integration tests for chat.message hook
  - Remove tsconfig.build.json, verify-imports.sh (no longer needed)
  - Add proper pack config (target, sourcemap, minify)
  - Simplify pre-push hook
  - Remove redundant typecheck script (vp check covers it)

## 0.4.2

### Patch Changes

- [`20fdde5`](https://github.com/agustinusnathaniel/maestria/commit/20fdde52b05142ec7a7e293f15ebc9cbc1496e5f) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Add @/ path alias, integration tests, vitest config, and pre-push hooks
  - Add @/ path alias to tsconfig.json for cleaner imports across src/ and tests/
  - Create vitest.config.ts with tsconfigPaths resolution
  - Add integration tests for chat.message hook (asserts on parts length)
  - Add pre-push hook via vite-hooks (runs vp check + pnpm test)

## 0.4.1

### Patch Changes

- [`0990997`](https://github.com/agustinusnathaniel/maestria/commit/099099761174ad6f277405d21005a09abc3cf2a8) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Fix ESM compatibility: add .js extensions to relative imports

  Relative imports in the plugin source were missing `.js` extensions, causing ERR_MODULE_NOT_FOUND in Node ESM environments. Added `.js` extensions to all 5 internal imports and a build-time verification script to catch future regressions.

## 0.4.0

### Minor Changes

- [#20](https://github.com/agustinusnathaniel/maestria/pull/20) [`c3a5015`](https://github.com/agustinusnathaniel/maestria/commit/c3a501572835ae880eb56202b115c9771f999910) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Introduce three keyword-triggered workflow modes that override the orchestrator's default delegation pipeline:
  - `fein` - full pipeline (mandatory recon → design → build → review)
  - `sonar` - research only (recon + design, stop before implementation)
  - `blitz` - fast implementation (builder direct, skip gates)

  Detection is word-boundary regex at any position, code-block-aware, case-insensitive. Most restrictive mode wins (fein > sonar > blitz). Config via `modes.disabledKeywords` denylist.

  ADR-008 documents the full design.

## 0.3.11

### Patch Changes

- [`4500749`](https://github.com/agustinusnathaniel/maestria/commit/4500749126e1c4b37fba83bdb8daf8dc319b654a) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Remove read-only bash permissions (git status/diff/log/show/branch, ls, which, pwd) from orchestrator - it is now a pure dispatcher. Any codebase inspection must go through @adventurer or @builder.

## 0.3.10

### Patch Changes

- [`a12fc6d`](https://github.com/agustinusnathaniel/maestria/commit/a12fc6d719cefc7572f4afe85c664ee0ebc4031d) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Revert orchestrator to pure dispatcher - after real-world testing, read/glob/grep permissions on the orchestrator caused workaround behavior (preferring direct recon over delegation to specialist agents). The experiment confirmed that structural permission denial is the only reliable enforcement for an LLM-based orchestrator. The orchestrator remains limited to task() delegation and question() - no read, glob, grep, webfetch, edit, or lsp.

  Streamline orchestrator prompt - remove directives that redundantly restate permission blocks (tool restrictions, bash allow-lists, task routing limits) which are already structurally enforced through YAML frontmatter.

## 0.3.9

### Patch Changes

- [`21d866f`](https://github.com/agustinusnathaniel/maestria/commit/21d866ff9a2b41e68e4de17152c5a6727d6b0e22) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Add websearch:ask for architect, adventurer, and diagnose agents - these discovery-oriented agents can now search the web (with user prompt via `ask` permission) to find relevant documentation and resources.

  Grant read/glob/grep to orchestrator - the orchestrator now has read-only reconnaissance tools for quick verification before delegation, with structural safeguards (edit/webfetch/lsp remain denied, 3-call limit).

## 0.3.8

### Patch Changes

- [`2e2f10e`](https://github.com/agustinusnathaniel/maestria/commit/2e2f10e62e932747d0fc1a260aed3ef2b65f267c) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Refine agent permissions after audit
  - Add `todowrite` to adventurer, diagnose, writer for multi-step tracking
  - Add missing git commands (status, show, diff, log) to adventurer, architect, reviewer, writer
  - Add `lsp` to writer for code navigation during doc generation
  - Add `npm view` to builder for dependency checks
  - Add `which` to planner for tool discovery

## 0.3.7

### Patch Changes

- [`86c9589`](https://github.com/agustinusnathaniel/maestria/commit/86c958922d3d52308f106bb3d9785e3cab202092) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - fix: replace hand-rolled YAML parser with spec-compliant library

  The custom YAML frontmatter parser (~120 lines) didn't handle quoting, nesting, or multiline values correctly. Permission patterns like `"git status*": allow` and `"*": deny` were silently broken because the parser treated quotes as literal characters instead of YAML syntax.

  This is now replaced with the `yaml` library (eemeli/yaml) - a proper spec-compliant parser that handles quoting, multiline values, and nested structures natively. The `stripYamlQuotes` workaround, added to patch the old parser, has been removed as it's no longer needed.

  All 8 agent descriptions have also been converted to YAML folded block scalars (`>`) for cleaner multiline text that reads well both in source and when parsed.

  Every agent's permission model was broken out of the box - deny-by-default didn't deny, and allowlists didn't allow. That's fixed now.

## 0.3.6

### Patch Changes

- [`a52dd48`](https://github.com/agustinusnathaniel/maestria/commit/a52dd48b8ee2aa031f9989fde268d08d5c2569ce) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - fix: explicitly deny orchestrator read-side tools

  The orchestrator's `read`, `glob`, `grep`, `lsp`, and `webfetch` permissions are now explicitly set to `deny`. The previous refactor relied on a missing-key default that the opencode framework does not honor, so the orchestrator was still able to use these tools. The new explicit denials make the strict-dispatcher role effective.

  The 7 specialist subagents retain full read-side tool access for the work they pick up.

## 0.3.5

### Patch Changes

- [`f9f9a7d`](https://github.com/agustinusnathaniel/maestria/commit/f9f9a7d6f08699d5db8c2ddc0d7234eb9e3b2251) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - refactor: strip orchestrator read-side tools and add missing global directives

  The orchestrator is restructured into a strict dispatcher. Its `read`, `glob`, `grep`, `lsp`, and `webfetch` permissions are removed, and the opening prompt is rewritten as a dispatcher mandate stating that `task()` and `question()` are the only tools for making progress. CRITICAL RULES are consolidated from 10 to 8 - the redundant "Shell is not a workaround" and "Prefer local tools over webfetch; webfetch may hang" directives are deleted and the rest are renumbered. The 7 specialists retain full read-side tool access for the work they pick up.

  Three directives are also added to the global rules (`packages/opencode/rules/AGENTS.md`): "Webfetch may hang - don't block on it", "CLI references - use local tools first", and "Local files - read directly". Because global rules are injected into every specialist's prompt at runtime, this closes 21 directive-coverage gaps (3 directives × 7 specialists) and the guidance now applies uniformly.

## 0.3.4

### Patch Changes

- [`361171d`](https://github.com/agustinusnathaniel/maestria/commit/361171de7b0d2b90235a98f7d61c1ba3c541f3f4) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - fix: audit and update skill prescriptions across all 7 agents
  - Fix rename: `diagnose` → `diagnosing-bugs`, `write-a-skill` → `writing-great-skills`
  - Remove dead skill: `zoom-out` (not in mattpocock/skills)
  - Fix 10 wrong source repos (ADRs → wshobson/agents, review-logging-patterns → hugorcd/evlog, etc.)
  - Remove skills from sickn33/antigravity-awesome-skills and refoundai/lenny-skills sources
  - Add 8 new skills from mattpocock/skills and anthropics/skills with cross-references across appropriate agents

## 0.3.3

### Patch Changes

- [`7c6e15c`](https://github.com/agustinusnathaniel/maestria/commit/7c6e15c61a329bccf5776201e860c6816ef11edb) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - refactor: audit and sort agent skill prescriptions across all 7 agents

  Alphabetically sorts the "Load on trigger" skill lists in all 7 agent files (adventurer, architect, builder, diagnose, planner, reviewer, writer) and adds a few missing skill entries for consistency (e.g., `session-handoff` to adventurer, `prioritizing-roadmap` and `technical-roadmaps` to planner).

## 0.3.2

### Patch Changes

- [`bda0043`](https://github.com/agustinusnathaniel/maestria/commit/bda00430d0dbfc6ba050dced54b9f52236d0811f) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - refactor: strengthen orchestrator delegation rules
  - Rule [#1](https://github.com/agustinusnathaniel/maestria/issues/1) expanded to explicitly forbid using shell commands for implementation work - shell is for context-gathering only, never for doing the work yourself. References the Available Specialists table instead of duplicating agent mappings inline.
  - New rule [#2](https://github.com/agustinusnathaniel/maestria/issues/2): "Shell is not a workaround" - catches the common failure mode of substituting shell commands for delegation.
  - Subsequent rules renumbered.

## 0.3.1

### Patch Changes

- [`fc26805`](https://github.com/agustinusnathaniel/maestria/commit/fc26805a19ee712b75e96766859d8c2d86d31266) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - refactor: restrict orchestrator task permissions to 7 registered subagents

  The orchestrator's `task` permission was changed from `"*": allow` to a deny-by-default pattern that explicitly allows only the 7 registered subagents (adventurer, architect, builder, diagnose, planner, reviewer, writer). Built-in `explore` and `general` subagents are removed from the Task tool description entirely, providing technical enforcement that prevents the orchestrator from delegating to them.

## 0.3.0

### Minor Changes

- [`9759d01`](https://github.com/agustinusnathaniel/maestria/commit/9759d01c08dba296a4c139be977147131be9134a) Thanks [@agustinusnathaniel](https://github.com/agustinusnathaniel)! - Incorporate AI engineering learnings from knowledge base
  - **"Read the docs first"** - new non-negotiable directive across global rules (AGENTS.md), architect, and builder agents to prevent guessing at API behavior
  - **Diagnostic documentation mandate** - elevated from passive guidance to `!!!` non-negotiable in diagnose.md; diagnostic findings must be saved as persistent knowledge artifacts
  - **Skill prescription expansion** - builder gains `commit-work` skill, diagnose gains `dependency-updater` skill for dependency-related investigations

All notable changes to this project will be documented in this file. See [commit-and-tag-version](https://github.com/absolute-version/commit-and-tag-version) for commit guidelines.

## [0.2.6](https://github.com/agustinusnathaniel/maestria/compare/v0.2.5...v0.2.6) (2026-06-14)

### Bug Fixes

- **opencode:** fix typo in builder.md agent prompt ([1c098ff](https://github.com/agustinusnathaniel/maestria/commit/1c098fffce7235c6b1e1d88d9fd1750794ec9930))

## [0.2.5](https://github.com/agustinusnathaniel/maestria/compare/v0.2.4...v0.2.5) (2026-06-12)

## [0.2.4](https://github.com/agustinusnathaniel/maestria/compare/v0.2.3...v0.2.4) (2026-06-12)

### Bug Fixes

- **opencode:** restore rules injection, remove conflicting instruction ([85d0267](https://github.com/agustinusnathaniel/maestria/commit/85d0267e9c82687b62750777b83ea54c70fb8f0e))

## [0.2.3](https://github.com/agustinusnathaniel/maestria/compare/v0.2.2...v0.2.3) (2026-06-12)

## [0.2.2](https://github.com/agustinusnathaniel/maestria/compare/v0.2.1...v0.2.2) (2026-06-12)

### Features

- **docs:** add Astro Starlight documentation site for @maestria/opencode ([06a21ac](https://github.com/agustinusnathaniel/maestria/commit/06a21ac7b95ab97bcf5773bd43081fabe1bf1be6))

### Bug Fixes

- **opencode:** correct source repos for 10 skills per KB doc ([d2e0671](https://github.com/agustinusnathaniel/maestria/commit/d2e0671b7fd8816684bdb960b57defda1f074784))
- **opencode:** restore commit discipline, counter builder dispatch bias ([29df280](https://github.com/agustinusnathaniel/maestria/commit/29df28071b4ca996cf65b1050de7f2c69b341c2f)), closes [#3](https://github.com/agustinusnathaniel/maestria/issues/3) [#7](https://github.com/agustinusnathaniel/maestria/issues/7) [#8](https://github.com/agustinusnathaniel/maestria/issues/8) [#1](https://github.com/agustinusnathaniel/maestria/issues/1)
- **opencode:** stop injecting rules into subagent prompts ([9dfb79c](https://github.com/agustinusnathaniel/maestria/commit/9dfb79cd005629617b900d7be2b8dab42ea3e48c))
- **orchestrator:** unstick webfetch by skipping approval + preferring local tools ([23278a0](https://github.com/agustinusnathaniel/maestria/commit/23278a03667909af740648af888377dc0ce8c31f)), closes [#9](https://github.com/agustinusnathaniel/maestria/issues/9)

## [0.2.1](https://github.com/agustinusnathaniel/maestria/compare/v0.2.0...v0.2.1) (2026-06-12)

### Bug Fixes

- force orchestrator delegation via permissions, inject specialist table into global rules ([74fcecd](https://github.com/agustinusnathaniel/maestria/commit/74fcecd20ec427da7accb857df2c6bb0b444b1f8))

## 0.2.0 (2026-06-12)

### Features

- add adventurer subagent, fix orchestrator delegation and skill patterns ([4306993](https://github.com/agustinusnathaniel/maestria/commit/4306993803b2f78f09bde009d1d164ddcd28b84e))
- **opencode:** add @maestria/opencode plugin with 7 agents and rules injection ([21138d2](https://github.com/agustinusnathaniel/maestria/commit/21138d29911604035cfa7e589618caac2f92bcc5))
- **opencode:** add agent cross-references and skill discovery guidance ([b49e3e9](https://github.com/agustinusnathaniel/maestria/commit/b49e3e9427b02d0781aa15dd1a8dfc60e5140abc))
- **opencode:** add categorized skill catalog to orchestrator ([8883b11](https://github.com/agustinusnathaniel/maestria/commit/8883b11010dabb61972b353f689a7097bb8e591b))
- **opencode:** add Conventional Comments labels to reviewer output ([3578490](https://github.com/agustinusnathaniel/maestria/commit/357849075247b17e55dcb140af834554751894cb))
- **opencode:** add domain-specific skill lists to all subagents ([0f10b74](https://github.com/agustinusnathaniel/maestria/commit/0f10b74ca6d7955fd0b49c4276723ea47c646971))
- **opencode:** add opensrc pattern to global rules ([47962e9](https://github.com/agustinusnathaniel/maestria/commit/47962e9b4229e8c01ecde26fe621dbb73c41ff0d))
- **opencode:** enrich skill lists across all agents ([afb9400](https://github.com/agustinusnathaniel/maestria/commit/afb9400649918762631816e880bb8c0c6d641d15))
- **opencode:** final enrichment pass on agent skill lists ([e677425](https://github.com/agustinusnathaniel/maestria/commit/e67742538957bbd91ad3b8bc4990324c9e02041b))

### Bug Fixes

- **opencode:** add commit/push discipline rule ([e44aea3](https://github.com/agustinusnathaniel/maestria/commit/e44aea32540590b03bb59f4a5632815bf031dc6c))
