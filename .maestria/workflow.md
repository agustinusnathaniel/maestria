# maestria Project Workflow

Additions to `AGENTS.md`, which holds the repository's rules, required checks, and ADR pointers. Commit, changeset, and pull request steps are in `CONTRIBUTING.md`; delivery gates are in `docs/checklist.md`.

## Before Adding

- Methodology: check `packages/core/agent-directives/` for a line to sharpen before adding one.
- Platform transform: check `scripts/native-adapter-files.ts` and `scripts/sync-consolidated-plugin.ts` for an existing one.
- Dependency: justify it against the lightweight, platform-independent design.

## Idempotence

Running an installer, sync, or mode-detection operation twice must give the same result. Verify it when changing one.

## Changeset Bumps

Packages stay in 0.x: use `minor` for a `feat` or a breaking change and `patch` for everything else. Never use `major`, which would publish 1.0.0.

## Documentation Homes

| Change | Documentation |
| --- | --- |
| Core methodology or pipeline | `apps/docs/src/content/docs/core/` |
| Shared plugin host behavior | `apps/docs/src/content/docs/agent-plugins/` `installation.mdx` and `usage.mdx`, one section per host |
| OpenCode or Pi behavior | `apps/docs/src/content/docs/opencode/` or `pi/`, and the package README |
| Architecture or boundary | `docs/adr/<area>/` |
| Project-wide rule or pattern | `AGENTS.md`, `PATTERNS.md`, or `VISION.md` |
