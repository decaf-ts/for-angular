# User-request wizard crash — implementer report

BUG: `workdocs/ai/artifacts/BUG-01-01-2027-01-user-request-wizard-throws-on-first-next.md`

## Root cause

The user request resolved after step 1 because the wizard's `pageEvent` reached the modal as a
confirmation:

1. `DcfCrudWizardComponent.handleNext()` emits `pageEvent` on every valid page move. The payload
   is `{ page, total, data, completed, direction }` and `data` carries the completed page's own
   fields (`{ name }`).
2. `NgxRenderingEngine.bindEvents` subscribes to every component output; `pageEvent` has no
   node handler, so it bubbles to the renderer session sink.
3. `DcfRenderableComponentDirective.subscribeEvents` normalizes it and calls the inherited
   `DcfModelDirective.handleEvent`, which emits `listenEvent` for unhandled non-submit events.
4. `DcfModalComponent` binds `(listenEvent)="handleEvent($event)"` on its renderer.
   `handleEvent` routes field events by name first and then treats **any other event carrying
   `data`** as a confirm. `pageEvent.data` is the page data, so the first Next confirmed and
   dismissed the modal with `{ name }`.
5. `UserRequestHandler.awaitDismissal` resolved the pending request with that confirm payload,
   `UserDataUserRequestHandler.handle` ran `submitted.email.toLowerCase()` with `email`
   undefined, and the `TypeError` landed in the output badge.

The React demo never hits it because its renderable host only forwards `listenEvent`-named
emissions to `onListen`; the generic data-means-confirm rule is Angular's modal only.

## Change

- `src/lib/components/modal/modal.component.ts`: the non-dismissal name allowlist (formerly
  `MODAL_FIELD_EVENTS`) is now `MODAL_NON_DISMISS_EVENTS` and includes `pageEvent`, so the modal
  ignores wizard page navigation even though the payload carries `data`. No guard was added to
  the demo handler; the request still resolves with the full two-step payload.
- `src/lib/components/modal/modal.component.spec.ts`: new `C6d` (a `pageEvent` carrying data
  neither confirms nor cancels) and `C6e` (a modal-hosted two-page wizard: `handleNext(false)`
  emits `pageEvent` and advances to step 2 without confirming or cancelling the modal).
- `src/lib/components/modal/README.md`, `src/lib/components/crud-wizard/README.md` and the
  matching skill guides (`skills/decaf-angular-ui/components/modal.md`,
  `crud-wizard.md`) document the rule and the gotcha.

DECISION FLAGGED FOR REVIEW: allowlisting `pageEvent` by name in the modal's non-dismissal list
vs changing the engine/renderer bubbling contract so arbitrary outputs never reach the modal's
generic data-confirm rule - the allowlist follows the existing `MODAL_FIELD_EVENTS` precedent
(046bf8339 added field names for the same class of bug), keeps the documented C6/C16 generic
data-confirm contract for consumers, and is a two-line behavioural diff; narrowing bubbling
would be a breaking contract change.

## Checks

- Regression proof (fix temporarily removed from the allowlist):
  `npm run test:fast -- --include='**/modal/modal.component.spec.ts' --filter 'C6d:|C6e:'`
  -> 2 failed: C6d `expected "confirm" to not be called at all, but actually been called 1 times`;
  C6e `... been called 2 times` (completed and shown `pageEvent`).
- With the fix: `npm run test:fast -- --include='**/modal/modal.component.spec.ts'`
  -> 1 file, 38 passed.
- App specs (user-request rendering context and handler): run under `npm run test:app`
  -> user-request specs passed. That run also surfaced 11 pre-existing failures in unrelated
  graph/`AppRoutes` specs (`graph-breadcrumbs`, `graph-run-item`, `graph-workflow-item`,
  `workflow-list.page`), none of which import or touch the modal; not caused by this change.
- `rtk proxy npm run lint` -> `All files pass linting.`
- `npx tsc -p tsconfig.spec.json --noEmit` and
  `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` -> no errors.
- Browser (`npm start`, port 8110, Playwright): `/features/user-request` -> click
  `Request user data` -> step 1 `Name` (`1/2`, modal open) -> fill `Ada Lovelace` -> `Next` ->
  step 2 `Email` (`2/2`, modal still open, `Previous`/`Submit` visible) -> fill
  `ADA@Example.COM` -> `Submit` -> modal closes and the output badge shows
  `{"name":"Ada Lovelace","email":"ada@example.com"}`. Console: 0 errors, 2 warnings.
  The dev server was stopped and `src/environments/environment.ts` restored afterwards.

## Commit

`b7f757c2` — `DECAF-26 fix(modal): ignore wizard pageEvent when routing child events`
(Status: in review)

STATUS: DONE
