# Modal - report

## Open for user

None. Every decision that surfaced was resolvable from the upstream code, this repo's
conventions or the user's two 2026-09-22 directives (keep Ionic overlay components; use
`ngx-decaf-button` instead of `ion-button`). The most opinionated calls are recorded as
user-delegated defaults in `plan.md` `Assumptions` — notably: upstream `model-renderer` maps to
the existing `ngx-decaf-renderer` (no new component), `DcfModalComponent` does not declare
`implements IDecafModal` (signal base vs plain-property `DecafComponent` shape; the engine
`getModal` return carries a `MIGRATION NOTES` entry instead), and the locale anchor is a
`name = 'ModalComponent'` default so the existing `component.modal.*` i18n keys resolve.

## Specification

- Author: orchestrator subagent, spec-lean profile `light` (budget 150k), 2026-09-22 (session
  started 2026-09-21)
- Artifacts: `plan.md` (32 acceptance criteria, 5 slices + validation slice, 7 one-way doors,
  9 user-delegated defaults, 0 open questions), `checks.md` (34 checks, 16 coverage sets,
  9 swept dimensions, one-builder handoff)
- Validators: `validate_plan.py` 0 errors / 0 warnings; `validate_checks.py` 0 errors /
  0 warnings (both invoked by direct artifact path; the `--root features/<feature>` layout was
  not required)
- Scope: Plan + Checks only — no Build, no Verify, no source edits, no git operations
- Verified during planning: `src/lib/components/model-renderer/` has no local counterpart
  because the unified `DcfRendererComponent` subsumed it (Migration Protocol "verify before
  deferring"); the `component.modal.*` i18n keys already exist in both `en.json` and `pt.json`;
  `NgxRenderingEngine.getModal` still throws at `src/lib/engine/NgxRenderingEngine.ts:373`
  (`TODO(TICKET-17-09-2026-01)`)

## Complexity

- Score: 6
- Justification: no stored data, no new CSS system and no new renderer — the port reuses the
  base directive chain, the unified renderer and the shared constants. The score comes from
  overlay-lifecycle fidelity (dismiss roles, `willDismiss` payload, popstate cancel, focus
  release, sanitizer), the confirm-code state machine, eight exported helpers whose literal
  signatures later specs (`table`, `fieldset`, `file-upload`) consume as a contract, and an
  import-cycle-safe engine closure (`@Dynamic` registry resolution instead of a static
  back-import). Handoff arithmetic: ~95k of 150k — one builder, no mechanism ask.

## Implementation

Not started.

## Review fixes (2026-09-22)

Independent code review of commit `da5f35c` produced 9 findings; all 9 fixed (none skipped).
Full detail in `fix-report.md`. Summary:

- HIGH XSS: `parseInlineContent` no longer calls `bypassSecurityTrustHtml` — raw strings render
  sanitized through the `[innerHTML]` binding, HTMLElements are converted to plain strings, only
  caller-provided `SafeHtml` stays trusted (AC4's literal "bypass" wording flagged to the spec
  owner).
- Leak: engine-created host components are now destroyed on `didDismiss` (`ApplicationRef`
  detach, host element removal, ref destroy) via `NgxRenderingEngine.destroyHostComponent`; the
  popstate cancel effect registers at most once per instance.
- `isOpen` resets on dismissal, so `[(isOpen)]` can reopen; AC3 header now really renders nothing
  when `showHeader` is false (`@if`); AC28 honored — `getNgxInlineModal` is prepare-only and
  `presentNgxInlineModal` presents with an awaited `IonModal.present()`; `''` inline content falls
  back to `<div></div>`; `getNgxSelectOptionsModal` no longer pollutes `ModalOptions` nor presents
  twice; confirm dialog resolves the message role to DELETE for unset/non-CRUD roles and styles
  the confirm button from a `resolvedRole` signal (no raw i18n keys, DELETE shows `danger`).
- Tests updated in the same change: C3/C4/C7/C11/C18/C22/C28 adjusted or extended, new C4a/C4b
  (XSS) and engine `review-leak` tests.
- Validation: both tsc projects and lint pass; full suite 719 passed with 3 failures that already
  fail on the pristine base commit (`app.component` login layout, `DecafFakerRepository` custom
  generator, `card` row layout — none import the touched files); `npm run docs` fails only on 60
  pre-existing JSDoc type-expression errors in concurrently-owned committed files (filter,
  file-upload, fieldset, searchbar) — zero errors remain in the files this task touched.
- Applied in worktree `.claude/worktrees/modal-review-fixes`, uncommitted (git writes forbidden
  by the task contract).
