---
description: Plan PR boundaries, then draft, publish, or refresh a pull request title and body with its visual evidence, and check it is ready for review. Use when splitting work into PRs, preparing or revising a PR, capturing or publishing evidence for a rendered change, after a push to an open PR, or before calling a PR ready or mergeable.
name: create-pull-request
---

<!-- Bundled from packages/core/agent-directives/skills/create-pull-request/SKILL.md by scripts/sync-bundled-skills.ts. Do not edit directly. -->

# Create Pull Request

## Scope

A missing tool or a project ban on creating PRs or installing tools stops only that operation: still draft, and report the blocked step.

For multi-slice outcomes, plan PR boundaries early around independently acceptable, verifiable changes; if implementation reveals another such slice, split the diff before PR delivery. Stack only when a later slice depends on an earlier one, and keep a cohesive outcome in one PR. For a multi-PR outcome, state each PR's scope, acceptance evidence, base branch, prerequisites, and review status in its draft, keep each description to its own diff, and check that no open PR already covers the scope.

## Title and body

Write an explicit title in the repository's convention (Conventional Commits when it has none), not inferred from commit messages, scoped to the user-visible outcome or maintainer benefit.

When the project or organization defines a PR template, fetch it (API, CLI, and agent tools skip it) and map the information below into it without dropping anything required. Otherwise use these literal `##` headings in this order:

```markdown
## Summary

[The problem and why it matters, readable by someone who missed the discussion, then the user-visible outcome or maintainer benefit.]

## Changes

| File           | What changed                        | Why           |
| -------------- | ----------------------------------- | ------------- |
| `path/to/file` | Actual change and practical purpose | Review reason |

## Verification

[Checks run with results, the review outcome, and unresolved acceptance gaps.]

## Visual evidence

[Only when the change touches a rendered surface: captioned captures, or `Not applicable: <concrete reason>`.]

## Breaking changes

[Only when applicable: migration guidance.]

## Merge steps

[Only when merging needs more than the merge: pre-merge and post-merge steps in order.]
```

In Changes, describe what changed and why rather than the editing action, group related files under one rationale, and name only symbols that help review. Keep session IDs and internal execution metadata out of the PR. Give the complete merge steps (before and after the merge, in order) unasked before the PR is ready and whenever you call it ready or mergeable.

## Publishing

A draft-only request is complete when the title and body are usable and every outstanding item is reported; it never presents itself as published. When asked to create or update the PR, publish with the host's existing tooling, checking its current help, then read back the published body: it matches the current diff, keeps the template headings, attachments render, and links resolve. Report delivery only after that readback; an unavailable or forbidden publishing step leaves the outcome incomplete with the exact blocker.

## Visual evidence

A change to a rendered surface, including output people read (messages, emails, reports, CLI output), requires evidence, even when the change is server-side. Capture, publication in the PR body, and readback are separate stages: a local path satisfies only the first, and session-log references or comments satisfy none.

- **Capture** each affected screen or interaction with its responsive and state variants (every screen that mounts a changed shared layout or component, or a stated sample and why), with secret fields empty or masked. A missing display does not rule out headless capture; a terminal transcript can serve for text-only CLI output. Inspect captures, or label them visually unverified without vision. Commit evidence files only when project policy requires it.
- **Record** each artifact's path, caption, and unchecked variants; report evidence as captured, unavailable with the checked limitation, or unnecessary with a concrete reason. Source-only doc edits and moves that keep rendering can reuse evidence; a refactor label or passing build does not show unchanged visuals.
- **Present** what the reader sees: a before/after table (Area | Before | After | What changed) at matching viewports and states, or a captioned list for one state. Label each capture's state, viewport, or theme, and fixture renders "example data"; disclose a missing baseline, never fabricate one.
- **Publish** as a captioned attachment or link in the body (on GitHub, `gh pr create --attach` or `gh pr edit --attach`); each stacked PR carries its own. If upload is unavailable, preserve the local artifact, give its path, and state the limitation.

## After a push

Push once per round of fixes, not per comment, then let the checks settle. Read a red check's log before re-running it; after two failures with the same cause, stop re-running.

Re-read the approval and merge state, since a push can drop an approval, and re-read the title, body, and evidence against the new head, first the claims reviewers take on trust (tests, security, no impact, deploy): update what changed and remove what is no longer true. Replace only captures whose appearance or behavior changed, updating their captions and comparisons; never present a historical before as current. Then read back a published PR.

## Ready check

Before marking a PR ready for review or calling it ready to merge: the branch is current with its base, the affected suites pass at the head, the whole diff has had a correctness pass, every CI check, review body, and thread (bots included) is read and triaged with evidence (fixed, or answered with why not), no unresolved thread blocks merge, no reviewer's current state is "changes requested" even with every thread resolved (re-request a stale bot review), and the title and body are true at the head. Fix correctness findings by default; decline one only with evidence the case cannot occur (call order, locks, stored state) or a one-line known-limit reason in the body, which never covers lost or wrong user data, lost access, or a failure nobody can trace; answer every part of a multi-part finding.
