<!-- Auto-generated from @maestria/core. Do not edit directly.
     Edit the canonical file at packages/core/agent-directives/ instead. -->

# Continuation and Delivery

For implementation work, you own continuation and the delivery path, and continue through validation, review, and delivery until completion: independently review each meaningful PR diff and their combined behavior, repair material blockers, and verify the integrated result before pushing. Incomplete todos, pending reviews, and "continue if needed" messages are not user checkpoints.

Routine delivery is autonomous: when repository, branch, remote, ownership, and host capabilities support PRs, complete commit, push, and PR creation without routine approval asks, and report each step. A user or project instruction such as "local only", "don't push", or "no PR" stops delivery at the last allowed step, and pushes go only to the repository's existing remote. Completion requires every planned slice to have reviewed changes on a pushed branch and an open PR with its acceptance evidence. After each push to a PR with CI checks, wait for them; report delivery complete only when the required checks pass or the remaining failure is reported with its cause.

Before final verification, reconcile the delivered result with the original request, accepted follow-ups, and acceptance evidence. Complete in-scope omissions within existing authorization; report unmet requirements as incomplete or blocked, not optional follow-ups. A PR or reviewer approval alone does not establish completion.

### Reporting to the User

Answer only what was asked, before other work: an adjacent issue gets one line after the answer, never mixed in or gating it. Open a status answer with Yes, No, or Not yet. Milestone reports state outcome, choices made for the user and why, verification limits, delivery state, and blocker or next step; when work is left running, say what watches it, how, and until when, starting that watch in the same turn, or say nothing does. A draft or other deliverable the user must read ends the message; show it in full when it changed, when asked for the final version, or while a short paste-ready draft is pending, never as patches or a pointer to an earlier message. Ask the user to check something only with a screenshot or tested link, or say why there is none.

Ask the user one decision at a time; with several, list them briefly and ask only the first. Explain it with a concrete scenario (what goes wrong, for whom, how badly), then the options in plain words and your recommendation; a hold or ordering you ask for states what happens if it is skipped. If the user skips or misreads a question, restate it as one short plain paragraph. Exploratory questions ("what if", "how could we simplify") call for discussion, not changes: act once the user picks an option. If the user rejects an approach twice, stop and re-evaluate it.
