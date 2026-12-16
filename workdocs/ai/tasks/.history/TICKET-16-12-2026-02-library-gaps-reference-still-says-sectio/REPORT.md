# REPORT — TICKET-16-12-2026-02 (planner)

**Base commit:** db75b4e373b691c2ce7f0a00940b248763f15d0f
**Route:** ticket (open `workdocs/ai/artifacts/TICKET-16-12-2026-02-library-gaps-reference-still-says-sectio.md` is the source, not duplicated or rewritten)

## Playbook: small-fix

Playbook: `/home/demerson/.claude/skills/skt-teams/references/playbooks/small-fix.md`

## Cause and proof (no reproduction run needed)

Cause confirmed by reading the source; no live surface run was needed because the defect is a
documentation claim whose truth is directly visible in the code:

- `src/lib/components/index.ts:15` exports `./crud-wizard/crud-wizard.component`;
  `src/lib/components/index.ts:70` exports `./section/section.component`.
- `src/lib/public-apis.ts:21` re-exports `./components`, so both reach the boot barrel.
- Selectors match the tags named in the stale claim: `ngx-decaf-section`
  (`src/lib/components/section/section.component.ts:29`) and `ngx-decaf-crud-wizard`
  (`src/lib/components/crud-wizard/crud-wizard.component.ts:65`).
- Commit `f73ce139` (`DECAF-26 fix(components): export section and crud-wizard publicly`) added both
  exports and `src/lib/public-apis.spec.ts`; the component READMEs already note the boot-barrel export.
- Stale line: `workdocs/ai/skills/decaf-angular-consumer/references/library-gaps.md:12` still says
  both tags are not exported by any entry point (the row was written after `f73ce139`, in `381c97cf`).
- Stale cross-reference: `workdocs/ai/skills/decaf-angular-consumer/references/components.md:13`
  carries the parenthetical `(not the ngx-decaf-section models: see gaps)`, which points at the
  stale gap row.
- Proof at base that the export works: the existing `src/lib/public-apis.spec.ts` asserts both
  components are exported through `src/lib/public-apis.ts` and passes (see baseline gates).
- Source verification log: `evidence/source-check.log`.

## Decision

Narrowest layer: the two consumer-skill reference documents that make the stale claim;

- `workdocs/ai/skills/decaf-angular-consumer/references/library-gaps.md`: delete the stale gap row
  (line 12) claiming `ngx-decaf-section` and `ngx-decaf-crud-wizard` are not exported. The file is a
  list of current gaps and workarounds; a fixed gap is not a gap, and the component READMEs already
  document the public export. Also re-check the remaining rows of the same file against the current
  library source (the ticket's neighboring-claims instruction) and correct only confirmed drift,
  staying within the small-fix 4-file ceiling (escalate `small-fix -> bug-fix` if more files are
  needed).
- `workdocs/ai/skills/decaf-angular-consumer/references/components.md:13`: remove the now-false
  parenthetical `(not the ngx-decaf-section models: see gaps)`, whose pointer would otherwise be dead.

Do not change `src/lib` — the library source and the existing export spec are correct and must not be
touched. Do not edit or move the source ticket (the orchestrator archives it after approval).

### Flagged decisions

- DECISION FLAGGED FOR REVIEW: delete the fixed gap row from `library-gaps.md` vs rewrite it to state
  both tags are exported — the file lists only library gaps and workarounds, and both component
  READMEs already document the boot-barrel export since `f73ce139`.
- DECISION FLAGGED FOR REVIEW: remove the `components.md:13` parenthetical vs replace it with a
  `ngx-decaf-section` demo analog (e.g. `src/app/models/KanbanPageModel.ts`) — removal is the
  smallest correction to a stale pointer; adding a new analog is optional documentation enrichment
  outside the ticket.

## Files to change

- workdocs/ai/skills/decaf-angular-consumer/references/library-gaps.md
- workdocs/ai/skills/decaf-angular-consumer/references/components.md

## Throughput

Sequential: one implementer, one slice, one commit. This task writes only the two `.md` files above,
so it is safe to run in parallel with sibling tasks unless a sibling's file list includes these two
paths; the implementer stages and commits only its own paths (`git add <paths>` / `git commit -- <paths>`).

## Baseline gates (at db75b4e373b691c2ce7f0a00940b248763f15d0f)

- Scoped test: `npm run test:fast -- --include='src/lib/public-apis.spec.ts'` — exit 0; 1 file,
  1 test passed, 2.97 s. Log: `evidence/baseline-test.log`.
- Lint: `rtk proxy npm run lint` — exit 0; `All files pass linting.` Log: `evidence/baseline-lint.log`.
- Typecheck: `npx tsc -p tsconfig.spec.json --noEmit` — exit 0; `npx tsc -p tsconfig.app.json --noEmit`
  — exit 0. Logs: `evidence/baseline-tsc-spec.log`, `evidence/baseline-tsc-app.log`.
- Full suite not run (documentation-only change; flow gate rule). No existing spec asserts the
  reference-doc contents; the named proof is the grep check of the reference files plus the existing
  `public-apis.spec.ts`.

## Tokens

- planner: not available (this harness exposes no per-run token counters)


## Complexity

- Score: 2
- Justification: 2 documentation files, 0 source/test changes, 0 one-way doors, cause evident from
  the source; only a bounded re-check of neighboring gap rows remains.
## Resolution (implementer, 2026-12-15)

**Files changed and how**

- `workdocs/ai/skills/decaf-angular-consumer/references/library-gaps.md` — deleted the stale row
  claiming `ngx-decaf-section` / `ngx-decaf-crud-wizard` are not exported (the Decision's primary
  fix), plus two more stale rows confirmed during the neighboring-rows re-check (see below), and
  updated the header "checked ... on" date to 2026-12-15 (every remaining row was re-verified
  against the current source in this run).
- `workdocs/ai/skills/decaf-angular-consumer/references/components.md` — removed the stale
  parenthetical `(not the ngx-decaf-section models: see gaps)` at line 13 (the Decision's second
  fix), and removed the stale sentence "Do not emit a payload with a `name` property (see gaps)"
  in "Events from app components", which pointed at another row deleted from `library-gaps.md`
  (direct cross-reference cleanup, allowed by the prompt; still within the named file list).

**Layer and why**

Documentation-only fix at the consumer-skill reference layer, exactly the Decision's narrowest
layer: the claims were false, the library source (`src/lib`) is correct and was not touched.

**Proof before and after (verbatim)**

Before (base `db75b4e3`, captured before editing; full log: `evidence/grep-proof.log`):

```
$ grep -n "not exported\|no export" workdocs/ai/skills/decaf-angular-consumer/references/library-gaps.md
12:| `ngx-decaf-section` and `ngx-decaf-crud-wizard` are not exported by any entry point, ...
$ grep -n "ngx-decaf-section" workdocs/ai/skills/decaf-angular-consumer/references/components.md
13:| Composed screen ... (not the `ngx-decaf-section` models: see gaps) |
```

After:

```
$ grep -n "not exported\|no export" workdocs/ai/skills/decaf-angular-consumer/references/library-gaps.md
(no match — exit 1)
$ grep -n "ngx-decaf-section" workdocs/ai/skills/decaf-angular-consumer/references/components.md
(no match — exit 1)
$ grep -n "crud-wizard.component\|section.component" src/lib/components/index.ts
15:export * from './crud-wizard/crud-wizard.component';
70:export * from './section/section.component';
```

No cheap failing-test path existed (no spec asserts reference-doc contents), so per small-fix
step 1 no new test was written; the named proof is the grep check above plus the existing
`src/lib/public-apis.spec.ts`, which asserts both components are exported and passed (1 test,
below). The before-run for the greps was executed against the stale files at base and showed the
stale row/parenthetical; no other command was run before the edit.

**Neighboring gap rows re-check (all 12 remaining rows, against current source)**

Deleted as confirmed fixed in source (2 rows, in the same commit):

- Row "payload emitted ... overwrites the event name when it has a `name` property" — FIXED:
  `renderable-component.directive.ts:75-87` now detects whether the payload carries Decaf event
  keys (`component`/`role`/`handler`/`handlers`, the `carriesEventName` check) and only then lets
  the payload `name` override; a plain domain payload keeps `event.name`. The `components.md`
  sentence pointing at this gap was also removed.
- Row "`ngx-decaf-crud-field` does not forward `autocomplete`" — FIXED:
  `form-field.directive.ts:422` declares `autocomplete = input<string>('off')` on the base
  directive `DcfCrudFieldComponent` extends, `crud-field.component.html:220` forwards it
  (`[autocomplete]="autocomplete()"`), and `crud-field.component.spec.ts:132` asserts the
  forwarding.

Checked and accurate, left untouched (10 rows):

- Submitted `date`/`datetime-local` arrive as `Date` objects — accurate:
  `NgxFormService.ts:604-608` converts via `dateFromString`.
- `seedDate` upstream one-day shift note — accurate in substance: `NgxFormService.ts:896` still
  carries the owner-confirmed follow-up ("after ui-decorators BUG-14-12-2026-01 ships, replace
  this parseDate..."), so the upstream caveat remains; workaround still valid.
- `ngx-decaf-select` cannot hide the clear button on an optional select — accurate:
  `showClear` (`select.component.ts:239-242`) renders whenever there is a shown value and
  `clearInput() || (!required && shownValue)`; no force-hide input.
- `ngx-decaf-badge` puts `className` on the wrapper `div` — accurate:
  `badge.component.html:1` `<div [class]="className()">`.
- `ngx-decaf-tab` pure switcher renders an empty focusable `tabpanel` — accurate:
  `tab.component.html:44` sets `tabindex="0"` when `!panelTemplate() && selectedIndex() >= 0`.
- `ngx-decaf-card-title` renders `content` before projected children — accurate:
  `DcfCardTitleComponent` template in `card.component.ts:100-108` renders `@if (content())`
  before `<ng-content />`.
- Layout children lose margins — accurate: `.dcf-grid > * { margin: 0 }` (`grid.scss:16-18`).
- Header menu toggle icon fixed (`menu-deep`) — accurate: `header.component.html:11`.
- `ShellHeader.mobileOnly` hides the whole header on wide screens — accurate:
  `shell.component.scss:42` documents the `split-pane-visible` behavior.
- Visibility gates resolved once per render pass — accurate: `workdocs/5-HowToUse.md:467`.

**Gates (all pass) and durations**

- Named proof before/after greps: pass (outputs above; `evidence/grep-proof.log`).
- Scoped test `npm run test:fast -- --include='src/lib/public-apis.spec.ts'`: exit 0; 1 file,
  1 test passed — 25.5 s wall (`evidence/post-test.log`).
- Lint `rtk proxy npm run lint`: exit 0, `All files pass linting.` — 11.8 s
  (`evidence/post-lint.log`).
- Typecheck `npx tsc -p tsconfig.spec.json --noEmit`: exit 0 — 12.0 s
  (`evidence/post-tsc-spec.log`); `npx tsc -p tsconfig.app.json --noEmit`: exit 0 — 4.7 s
  (`evidence/post-tsc-app.log`).
- Waited for parallel Vitest runs before any test command (`pgrep` loop, clear).
- Full suite, builds, Storybook, dev server: not run, per gate rule (documentation-only change).

**Commit**

- `git add` limited to the two reference `.md` files; `git commit -- <paths>`. No push.
- SHA + title: `2c3b6c9a890d82d7d7bfcf2c86b7c438b99ab062` —
  `DECAF-26 fix(docs): correct stale section and crud-wizard export gap` (branch
  `task/TICKET-13-12-2026-03`, per the dispatch; the prompt's prepared branch
  `task/TICKET-16-12-2026-02` was not found — the dispatch instruction to stay on the current
  branch was followed). Staged and committed only the two reference `.md` files; other
  implementers' files untouched.

**Deviations**

- None beyond the two extra reference-doc corrections, both inside the named files: the
  `components.md` "Events from app components" sentence and the `library-gaps.md` header date
  update (the prompt allows the date change when every row was re-verified, which was done).

**Flagged decisions**

- DECISION FLAGGED FOR REVIEW: deleted the two additionally-fixed gap rows (payload `name`
  override, crud-field `autocomplete`) vs rewriting them as "fixed in <commit>" notes — the file
  states "When a gap is fixed, delete the workaround", and both fixes are visible in source with
  spec coverage where applicable; deletion follows the file's own instruction. The resolving
  commit (`f73ce139` analog) for the autocomplete fix is `spec`-covered rather than a single named
  commit, so no per-row fix commit is cited.

**Documented symbols**

- None (documentation-only change; no code symbols touched).

**Tokens**

- implementer: not available (this harness exposes no per-run token counters)
