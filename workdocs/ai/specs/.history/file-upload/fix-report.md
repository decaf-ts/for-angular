# DcfFileUploadComponent — review-fix report (2026-09-22)

## IMPORTANT — where the changes live

The background-session harness hard-blocks edits in the shared checkout. A linked worktree was
created from the current HEAD (`fa7e02a`, the commit the review targets) at:

`/home/demerson/development/saaskit/angular/.claude/worktrees/file-upload-review-fixes`

All changes below are UNCOMMITTED in that worktree (git writes were forbidden by the task).
The task's file scope was honored exactly; nothing outside it was modified (the worktree's
`workdocs/` top-level gitignored docs-config files were copied in only to let `npm run docs`
run — validation infrastructure, not deliverables; a `node_modules` symlink points at the main
repo's `node_modules`). To land: apply the worktree diff onto the main checkout, or commit from
inside the worktree.

## Findings

| # | Verdict | Where changed (worktree-relative) |
| --- | --- | --- |
| 1 (critical, XSS) | fixed | `file-upload.component.ts` preview(): XML is decoded (`decodeStoredContent`), HTML-escaped (`escapeHtml`) and shown as text inside `<pre>` — DOMParser/outerHTML path deleted; image branch validates `^data:image/<sub>;base64,<b64>$` (charset cannot close the attribute or inject tags) before building `<img>`; test `review-1` asserts the hostile payload `<root><img src=x onerror=alert(1)></root>` renders escaped (no raw `<img` in `inlineContent`) and a quote-bearing "data URL" never reaches the lightbox. `modal.component.ts` untouched. |
| 2 (high) | fixed | `handleRemove` now `this.setValue(this.files.length ? await this.parseValue() : null)` before emitting; C13 extended to assert control value and emitted payload, plus remove-to-empty nulls the control. |
| 3 (high) | fixed | `parseValue` restore gained the record branch (object with string `source` passes through); test `review-3` round-trips `valueType: 'files'`. |
| 4 (high) | fixed | `parseValue` serialize reads only real `File` entries via `getDataURLs`, restored `KeyValue` entries reuse their stored `source`; any entry without a source serializes `undefined` (AC 11) instead of `setValue(undefined)` wiping data. Test `review-4` (restore, then add). |
| 5 (medium) | fixed | `getDataURLs` signature now `Promise<string[] \| undefined>`, always the full array; per-record `source` is a single string; C6 expectation updated to `source: string`. |
| 6 (medium) | fixed | `handleClear` uses base `setValue(null)` (syncs `value()`) and emits `changeEvent`; C8 asserts the emission with a null payload. Redundant constructor (`handleClear` in ctor) removed so construction never emits. |
| 7 (medium) | fixed | `preview()` checks `previewHandler` first, before the image/XML branches; C10 extended with an image-preview-with-handler assertion. |
| 8 (medium) | fixed | New `handleDragEnter` increments the counter; `dragleave` decrements (clamped), `dragging` false only at 0; `drop` resets. Files-present guards moved from template ternaries into the handlers; template binds the four handlers directly. C12 tests nested enter/leave (counter 2 -> 1 keeps `dragging`, second leave clears). |
| 9 (medium) | fixed | Template: per-file `errors` block (summary gated on multiple/directory mode + `.dcf-error-item` list) moved out of the `previewFile` condition, rendered for both modes; test `review-9` (single mode shows the rejection beside the accepted preview). |
| 10 (medium) | fixed | `ngOnDestroy` resets `files`/`previewFile`/`errors` only — never the control; test `review-10` asserts the control keeps its serialized value after destroy. |
| 11 (medium) | fixed | `preview()` no-ops when content is neither image nor XML, or when the XML payload is undecodable; test `review-11`. |
| 12 (low) | fixed | `validateFile`: entries trimmed + lowercased; `mime/*` prefix, exact mime, and dotted-extension (`endsWith('.' + ext)`) matching — `notpng` no longer matches `.png`; C2 extended. |
| 13 (low) | fixed | Restore keeps the full mime as `type` and uses a generic `'file'` name (see decision flag); restore requires the `data:` form (raw base64 dropped); `isBase64String('')` now false; C7 updated + extended. |
| 14 (low) | fixed | C17 retitled to what it actually runs (in-suite mount/unmount smoke). |
| 15 (info) | fixed | `plan.md` Flow step 4: "sort images first" -> "sort image files last" (AC3 authoritative). Flow text only. |

All 15 findings verified against the code before editing; none skipped.

`DECISION FLAGGED FOR REVIEW: restored bare data URLs get the generic name 'file' vs keeping the
mime-family name ('image') — a data URL carries no filename and the mime-derived name was the
reported mangling; per-record restores keep their stored name.`

## Files changed

| File | How |
| --- | --- |
| `src/lib/components/file-upload/file-upload.component.ts` | Preview hardening + handler-first; serializer (mixed-list safe, per-entry, `undefined` on invalid); restore (records, data:-form only, full mime); `handleRemove`/`handleClear` re-serialize + emit; `ngOnDestroy` local-only; `handleDragEnter` + handler guards; `getDataURLs` always `string[]`; `validateFile` extension matching; `isBase64String` empty guard; `escapeHtml`/`decodeStoredContent` helpers; MIGRATION NOTES 11-13; unused `FormControl` import removed; JSDoc updated |
| `src/lib/components/file-upload/file-upload.component.html` | Direct drag bindings (+`dragenter`); errors block rendered outside the preview branch for both modes |
| `src/lib/components/file-upload/file-upload.component.spec.ts` | C2/C6/C7/C8/C10/C12/C13 extended, C17 retitled; new `review-1/3/4/9/10/11` (23 tests total) |
| `workdocs/ai/specs/features/phase-3/file-upload/plan.md` | Flow step 4 wording only (finding 15) |
| `workdocs/ai/specs/features/phase-3/file-upload/REPORT.md` | Appended `## Review fixes (2026-09-22)` |

## Validation

| Command | Result |
| --- | --- |
| `npx tsc -p tsconfig.spec.json --noEmit` | PASS |
| `npx tsc -p tsconfig.lib.json --noEmit` | PASS |
| `npx ng lint lib` | PASS (0 errors, 0 warnings) |
| `npx ng test app --no-watch` | 722 passed / 3 failed / 1 skipped — failures: `app.component.spec.ts` login-layout and `card.component.spec.ts` row-layout (both documented pre-existing exclusions) + `src/lib/utils/DecafFakerRepository.spec.ts:60` "Class extends value undefined" (pre-existing at HEAD: file last touched in `0ee6c0b` = origin/main, before this work; outside allowed writes, not fixed). File-upload suite filtered: 23/23 PASS. |
| `npm run docs` | FAIL — pre-existing JSDoc type-expression errors in untouched, out-of-scope files: `modal.component.ts:308` (also 315, 741, 750) `{CustomEvent & IBaseCustomEvent}` and `searchbar.component.spec.ts:195` (also 199) `{(string \| undefined)[]}`. Files forbidden to this task (modal explicitly); identical content exists at HEAD in the main checkout. |

No failures originate in `src/lib/components/fieldset/**`; the fieldset agent's area was never touched.

## Token usage / cost

Unavailable — the `caveman:caveman-stats` skill loaded but its hook injected no numbers in this
harness; no usage metrics available to this run.
