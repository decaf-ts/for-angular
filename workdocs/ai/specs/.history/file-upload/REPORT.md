# File Upload - report

## Open for user

None. The modal dependency (preview, door 2) reuses that spec's approved contracts with a
stub-in-tests fallback; the `changeEvent` shape follows the L-009 standard field output instead
of upstream's bespoke emitter; `ion-button` → `ngx-decaf-button` and the Ionic list primitives
follow the user's 2026-09-22 rule. All recorded as user-delegated defaults in `plan.md`
`Assumptions`.

## Specification

- Author: orchestrator subagent, spec-lean profile `light` (budget 150k), 2026-09-22
- Artifacts: `plan.md` (17 acceptance criteria, 4 slices + validation slice, 5 one-way doors,
  8 user-delegated defaults, 0 open questions), `checks.md` (17 checks, 9 coverage sets,
  9 swept dimensions, one-builder handoff at ~60k)
- Validators: `validate_plan.py` 0 errors / 0 warnings (one vague-word warning fixed during
  authoring); `validate_checks.py` 0 errors / 0 warnings (direct artifact path)
- Scope: Plan + Checks only — no Build, no Verify, no source edits, no git operations
- Verified during planning: `component.file_upload.*` keys (label, drag_file, empty, preview,
  buttons.*, selection, selection_error, errors.*) already exist in both i18n catalogs;
  `IFileUploadError` and `InputComponentErrors` exist locally; the local
  `DcfFormFieldDirective` carries `changeEvent` and `getErrors` (form-field.directive.ts:596);
  `ngx-decaf-icon` supports the template's `[button]` usage; upstream ships no file-upload spec
  and its template references an undeclared `directoryMode` (normalization recorded)

## Complexity

- Score: 5
- Justification: a self-contained field component — validation table (accept patterns × size),
  a two-mode serializer with round-trip, drag-and-drop with a small counter state machine, and
  preview delegation to the modal contract. No FormArray management, no engine changes. The
  one-way-door weight sits in the serialization rules (door 3), which the form value contract
  freezes. Handoff arithmetic: ~60k of 150k — one builder, no mechanism ask.

## Implementation

Not started.

## Review fixes (2026-09-22)

Independent code review of the landed build (commit `3eda9b8`) produced 15 findings; all 15
verified against the current code and fixed in `src/lib/components/file-upload/**` (plus one
Flow-line correction in `plan.md`). Test titles prefixed `review-N:` map to the matching
finding; existing checks C1-C17 were extended in place (C2, C6, C7, C8, C10, C12, C13) or
retitled (C17).

| # | Severity | Finding | Fix |
| --- | --- | --- | --- |
| 1 | critical | Stored XSS: parsed XML re-serialized into the modal's bypassed `innerHTML`; `<img>` built by string concatenation | XML decoded, HTML-escaped, shown as text inside `<pre>`; image markup only from validated `data:image/*;base64` URLs (charset cannot break the attribute); `review-1` proves a hostile payload renders inert |
| 2 | high | `handleRemove` never re-serialized | Re-serializes via base `setValue` (null when the list empties); C13 asserts control and emitted value |
| 3 | high | `valueType: 'files'` never restored | Record branch in `parseValue(true)`; `review-3` round-trips files mode |
| 4 | high | Adding to a restored list mixed `KeyValue` with `File` (reader threw, `setValue(undefined)` wiped files) | Serialize restored entries from their stored `source`, read only real `File`s; `review-4` covers restore-then-add |
| 5 | medium | `getDataURLs` shape depended on `multiple` | Always resolves the full `string[]`; per-record `source` a single string; C6 updated |
| 6 | medium | `handleClear` did not emit, left `value()` stale | Base `setValue(null)` + `changeEventEmit`; C8 asserts the emission |
| 7 | medium | `previewHandler` ignored for images | Handler checked before any branch; C10 covers image preview with handler |
| 8 | medium | Drag counter never incremented | New `dragenter` binding/handler increments, `dragleave` decrements, `dragging` false only at 0, reset on drop; guards moved into the handlers; C12 tests nested enter/leave |
| 9 | medium | Per-file errors only rendered in the multiple branch | Errors block rendered outside the preview condition for both modes; `review-9` covers single mode |
| 10 | medium | `ngOnDestroy` nulled the parent form control | Resets local state only; `review-10` asserts the control keeps its value |
| 11 | medium | Non-image/non-XML preview opened an empty lightbox | No-op when no content; `review-11` |
| 12 | low | Extension check accepted `notpng` for `.png` | Case-insensitive dotted-extension match with trimmed entries; C2 extended |
| 13 | low | Restore mangled name/type; `isBase64String` accepted `''`/short junk | Full mime kept as `type`, generic `'file'` name fallback (flagged below), restore requires the `data:` form; `isBase64String` rejects empty; C7 updated |
| 14 | low | C17 title claimed more than it tested | Retitled to the mount/unmount smoke it actually runs |
| 15 | info | `plan.md` Flow step 4 said "images first" against AC3 | Flow text corrected to "image files last" |

`DECISION FLAGGED FOR REVIEW: restored bare data URLs get the generic name 'file' vs keeping the
mime-family name ('image') upstream used — a data URL carries no filename, and the mime-derived
name was the reported mangling; per-record restores keep their stored name.`

Validation (worktree at `.claude/worktrees/file-upload-review-fixes`, HEAD `fa7e02a`): spec/lib
typecheck pass; `ng lint lib` clean; `ng test app` 722 passed / 3 failed — two documented
pre-existing (app login-layout, card row-layout) plus `DecafFakerRepository.spec.ts:60`
(pre-existing at `0ee6c0b`, outside this boundary); `npm run docs` fails on pre-existing JSDoc
type-expression errors in `modal.component.ts:308` and `searchbar.component.spec.ts:195` —
both files outside this task's allowed writes. File-upload suite: 23/23 green.
