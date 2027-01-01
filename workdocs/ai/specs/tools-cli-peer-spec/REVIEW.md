# Review: stale peer range spec fix (BUG-31-12-2026-02)

Reviewer: clean context, no edits to sources. Commit reviewed: `b47bcc0a` (`DECAF-26 test(tools): derive expected cli peer range from package.json [skip ci]`).

## Scope check

- `tools/tests/cli.spec.ts` — test now reads the expected ranges from the root `package.json` and compares the published `dist/lib/package.json` against them, plus `peerDependenciesMeta[peer] === { optional: true }`.
- `vitest.config.ts` — `exclude: [...configDefaults.exclude, '.claude/**']`. Justified: the stale spec copies under `.claude/worktrees/context-menu/tools/tests/cli.spec.ts:183` and `.claude/worktrees/ui-skill/tools/tests/cli.spec.ts:183` still assert `^0.14.1` and would fail discovery; `.claude/` is gitignored harness state, no tracked spec lives there.
- `REPORT.md` — matches the commit.
- Bug archive: `BUG-31-12-2026-02` is in `workdocs/ai/artifacts/.history/`; no open copy left in `workdocs/ai/artifacts/`.
- No other tracked file changed; no version bump, push or tag.

## Negative-case check

Ran the copied spec against mutated fixtures in a temp directory (repository sources untouched):

| Fixture | Result |
| --- | --- |
| root `peerDependencies['@decaf-ts/cli']` missing | FAIL — `expected undefined to deeply equal Any<String>` |
| published range differs from root (`^0.0.0` vs `^0.14.2-0`) | FAIL — `expected '^0.0.0' to be '^0.14.2-0'` |
| published `peerDependenciesMeta['@decaf-ts/cli']` = `{ optional: false }` | FAIL — `expected { optional: false } to deeply equal { optional: true }` |
| published `peerDependenciesMeta['@decaf-ts/cli']` missing | FAIL — `expected undefined to deeply equal { optional: true }` |
| unmutated fixture | PASS |

## Gates

- `npm run test:tools` — 7 test files passed, 84 tests passed, 0 failed.
- `rtk proxy npm run lint` — "All files pass linting."

## Non-blocking note

The archived bug file in `.history` has no resolution frontmatter and still says `Status: open.` (sibling `BUG-31-12-2026-01` carries `resolution: "fixed"` frontmatter). Cosmetic; archive only.

APPROVED
STATUS: DONE
