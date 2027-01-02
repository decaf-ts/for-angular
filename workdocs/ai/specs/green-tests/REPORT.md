# Green tests — implementer report

Ticket: `workdocs/ai/artifacts/TICKET-01-01-2027-02-pre-existing-app-graph-spec-failures.md`

## Causes per file

- `src/app/pages/graph/executions/graph-run-item.component.spec.ts` — stale spec. The row
  template moved to `ngx-decaf-button` (native `button` inside the host div); the spec still
  queried `.graph-run-item__actions ion-button` (0 matches) and its Ionic shadow-root
  `button.button-native`. No product bug: aria-label translation and the decorative
  `ngx-decaf-icon` (`aria-hidden="true"`) render correctly.
- `src/app/pages/graph/list/graph-workflow-item.component.spec.ts` — same stale spec.
  `ion-button` selectors found nothing; `disabled`/`button-disabled`/`aria-disabled` are
  Ionic semantics. `ngx-decaf-button` renders a native `<button [disabled]>` named through
  `[ariaLabel]` (translated by the button's own translate pipe); the host keeps `title`.
- `src/app/pages/graph/list/workflow-list.page.spec.ts` — same root cause. `renderedRow`
  queried `ion-button` and `shadowRoot`, so the `run.shadowRoot` TypeError was swallowed by
  the try/catch and surfaced as `row "…" not rendered`. The literal
  `graph.workflows.updatedAt.label` suffix is the spec fixture, not a product bug: the spec
  uses `I18nFakeLoader` (lib catalog only) while the key lives in `src/assets/i18n/en.json`,
  merged at runtime by `I18nLoader`; the spec's own `instant(...)` expectations resolve to
  the same raw key. The `run.click()` case was clicking the component host, not the native
  button, so it could not fail.
- `src/app/pages/graph/graph-breadcrumbs.component.ts` — real reactivity gap. `editing` and
  `draftName` are plain properties read in an OnPush template; `startRename()`,
  `commitRename()` and `cancelRename()` changed them without notifying change detection.
  Template-triggered events masked it in the app, but a programmatic call (the spec) never
  rendered the editor, so `querySelector('input')` was null and the click-outside test's
  null target cancelled the rename.

## Changes

- Three specs updated to the parity contract: query `ngx-decaf-button` and its native
  `button`; assert `runControl.disabled` (native semantics) and the button's `aria-label`;
  names, gating and click-outside intent kept, none skipped, deleted or weakened (the
  `runnable:false` case gained an explicit disabled assertion).
- `graph-breadcrumbs.component.ts`: injects `ChangeDetectorRef` and calls `markForCheck()`
  in `startRename`, `commitRename` and `cancelRename`.
- `src/app/pages/graph/list/README.md` and `src/app/pages/graph/executions/README.md`:
  stale-spec gotcha replaced with the current selector contract.

DECISION FLAGGED FOR REVIEW: the breadcrumbs failure was fixed in the product
(`markForCheck`) instead of touching its spec, since the component rule requires plain
OnPush state changes to notify change detection explicitly; the spec itself stayed
unchanged.

## Checks

- `npm run test:app` -> 50 files, 332 passed (was 4 failed / 11 failed, 321 passed).
- `npm run test:fast` -> 402 files, 7364 passed | 27 skipped | 1 todo (7392).
- `npx tsc -p tsconfig.spec.json --noEmit` -> no errors.
- `rtk proxy npm run lint` -> `All files pass linting.`
- `npx prettier --check` on the six changed files -> formatted correctly.

## Commit

`0489f673` — `DECAF-26 fix(graph): update stale Ionic selectors in graph specs`
(Status: in review). Ticket not moved; orchestrator closes it after review.

STATUS: DONE
