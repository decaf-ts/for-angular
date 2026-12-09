---
author: claude/sonnet-5.5
session: a25a7031-551e-466d-b967-d9b329ffc6ca
date: 2026-10-13
resolved_by: "claude/sonnet-5.5"
resolved_session: "a25a7031-551e-466d-b967-d9b329ffc6ca"
resolved_at: "2026-10-13"
resolution: "fixed"
resolution_note: "Compared with upstream NgxModelPageDirective.submit (re-emits to the modal host after persisting). Local NgxTransactionHandler.finish now emits one listenEvent outcome for modal children: confirm with the saved record on success, cancel (no data) on failure or before-hook veto; nothing outside modals. Gates: full suite 132 files / 1760 passed, lint 0 errors, prettier ok; build:lib and storybook:build passed (delegate run)."
---

# TICKET-13-10-2026-01 - Verify the isModalChild re-emit after a submit against upstream for-angular

## What was being done

Reviewing the transaction pipeline after the `NgxTransactionHandler` move (commits b8ebf75, e7ace0a, 2f656dc, b393e70), while reading the stale `TODO` that references a closed ticket. Read-only review on 2026-10-13; no code changed.

## What is missing / unknown

A `TODO` in `NgxTransactionHandler.ts` says the `isModalChild` re-emit via `listenEvent` "needs DcfBaseDirective's modal wiring" and that "ModalComponent itself is not ported yet". Both premises are stale today:

- The modal component is ported, and `NgxRenderingEngine.getModal` is implemented (see the Gotchas in `workdocs/ai/project/instructions.md`).
- The TODO points at `TICKET-17-09-2026-01`, which is closed and lives in `workdocs/ai/artifacts/.history/`.

The real gap is unknown: whether, after a successful submit of a form hosted in a modal, upstream for-angular re-emits the outcome to the hosting page through `listenEvent`, and whether the local code does the same. This has NOT been compared with upstream.

## Current local state

- `src/lib/handlers/NgxTransactionHandler.ts` (~line 321): `finish` skips `instance.location.back()` when `event.isModalChild`.
- `src/lib/handlers/NgxTransactionHandler.ts` (~line 351): the stale `TODO(TICKET-17-09-2026-01)` comment.
- `src/lib/directives/form/form.directive.ts` (~line 174): `handleReset` emits the cancel action through `submitEventEmit` for a modal child.
- `isModalChild` is an input on `DcfBaseDirective` (~line 207), forwarded by `DcfRenderableComponentDirective` and the list directive.

## Impact

A form hosted in a modal may not notify its host page after a successful submit, if upstream does notify. If upstream does not notify either, there is no defect and the TODO is simply wrong.

## Suggested start

1. Read the upstream submit path that handles `isModalChild` in `/home/demerson/development/pdm/decaf/decaf-ts/for-angular` (read-only). Do not rely on a truncated grep; search the whole tree.
2. Compare with the local `finish` and `handleEvent` flow.
3. Either:
   - implement the re-emit if upstream does it, or
   - delete the TODO and note that upstream does not do it either. Per the repository rule "not done here is not a gap if upstream does not do it either", this is then not a gap.
4. When this ticket is resolved, the TODO comment must be re-pointed to this ticket ID or removed in the same change. Re-pointing the comment is an edit outside this authoring task and is not done here.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.
