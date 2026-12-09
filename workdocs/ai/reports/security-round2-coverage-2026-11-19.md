# Security round 2 - coverage check against this repository

Date: 2026-11-19. Source report: `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/security-assessment-round2-report.md`
(written against the upstream `for-angular` v0.12.5). This repository is the port, so paths differ and several upstream files do not exist here.

Method: static read of the current working tree (grep and file reads). Nothing was executed against a running app and the upstream POC specs were not ported, so
every "covered" below means "the code no longer has the described pattern", not "a POC proves it". Status values: **Covered**, **Partial**, **Open**, **N/A** (the file or feature does not exist here), **Validate** (needs the owner's decision or a runtime check).

## Image / barcode findings (the work done in this round)

| Item | Status | Evidence |
| --- | --- | --- |
| R2-5 (data rendered through plain `[innerHTML]`), barcode sink | **Covered for barcode** | `src/barcode/components/barcode/barcode.component.ts` renders the validated SVG with `DOMParser` + `replaceChildren(document.importNode(root, true))`; no `[innerHTML]`. `grep -rnE "innerHTML\|bypassSecurityTrust\|DomSanitizer\|changingThisBreaksApplicationSecurity" src/barcode/components src/app/pages/barcode` returns nothing. |
| R2-11 (hand-crafted `SafeHtml` fallback) | **Covered / N/A** | `DatamatrixModalHandler` does not exist here. The new component never builds a `SafeHtml`; on any failure it clears the container and shows an error state (fail closed). |
| N-4 (barcode pipeline safe end to end) | **Preserved** | `renderBarcodeSvg` still calls `validateBarcodeSvg` (allowlists, rejects text/comments/CDATA/schemes); the component adds no second code path. Spec: 240 tests pass in `src/barcode/**` (renderer spec + component spec). |
| FA-2 (HTTP SVG -> innerHTML) | **Not applicable to barcode**, unchanged elsewhere | Not re-verified here: the SVG directive/service path was not touched. |
| Barcode demo page | **Covered** | `src/app/pages/barcode/barcode.page.ts` no longer injects `DomSanitizer` nor binds `[innerHTML]`; it uses `<ngx-decaf-barcode>`. |

Gates run after the Luna implementation: component + renderer specs 240/240 pass; `ng build app --configuration development` passes; Prettier check passes.
**Not verified**: `npm run build:lib` fails in the `@decaf-ts/for-angular/diagrams` entry point (`Cannot destructure property 'pos' of 'file.referencedFiles[index]' as it is undefined`) before reaching the barcode entry, so the lib build of the barcode component was not proven; the Storybook build reported type errors unrelated to the barcode story. Both need a look by the owner (the diagrams crash looks like a compiler/working-tree issue, not barcode).

## Remaining items

| Item | Upstream finding | Status here | Evidence and what to validate |
| --- | --- | --- | --- |
| R2-1 (Medium) | `escapeHtml` defeated by double interpolation in the search empty state | **Regression added** | Real list and table search wiring now has hostile-term tests using the production English catalog and parser (367 targeted tests pass). Local key-based table wiring and sanitized sink are retained (decision flagged). |
| R2-2 (Low) | object `searchValue` makes `escapeHtml` throw | **Covered** | Shared escapeHtml now coerces non-string input and escapes five characters; helpers spec covers object input. |
| R2-3 (Low, latent) | SSE auth headers dead code in `overrides.ts` | **N/A** | No `overrides.ts` / `DecafAxiosHttpAdapter` in this repo's `src/lib/engine`. Lives in upstream/for-http. |
| R2-4 (Low) | backend `eventsUrl` used in credentialed `EventSource` without same-origin check | **Ported** | GraphRunClient validates both descriptor paths; GraphRunEventClient checks again before EventSource. The agent transport uses that client. Backslashes and controls are also rejected (decision flagged). |
| R2-5 (Low), other sinks | data-driven `[innerHTML]` (table, list-item, card, crud-field) | **Documented / partial** | Upstream retains sanitized rich HTML for table and list items; contracts documented here. Modal, pagination, file-upload and empty-state sinks left unchanged: no upstream change found. |
| R2-6 (Low) | build ships library + CLI TypeScript as public assets | **Covered** | `angular.json` asset entries are only `src/assets` and the ionicons svg folder (build, test, third target); no `cli-module.ts` or `src/lib` asset entry. `www/` is empty. |
| R2-7 (Low) | PII payloads logged in the demo app | **N/A** | `src/app/user-requests/handlers/user-data-handler.ts` does not exist here. |
| R2-8 (Low) | cleartext localStorage snapshots in `SessionRamAdapter` | **Documented** | SessionRamAdapter documents cleartext storage and warns in development, matching upstream. |
| R2-9 (Low) | modal `HTMLElement` inline content bypasses sanitization | **Covered** | `modal.component.ts:360-366` `parseInlineContent` converts an `HTMLElement` to `outerHTML` (a string), so the `[innerHTML]` binding sanitizes it. A `SafeHtml` value still passes as trusted by design (documented in the JSDoc). |
| R2-10 (Low) | `NgxFormService.getFormData` HTML-escapes outbound values | **Ported; decision flagged** | NgxFormService returns trimmed raw strings and preserves non-strings; readonly and FormArray handling retained. |
| R2-11 (Low) | hand-crafted `SafeHtml` in `DatamatrixModalHandler` | **N/A** | File does not exist here. |
| R2-12 (Low) | release token in git push URL argv | **Ported** | tag-release uses environment-sourced git extraheader and consistently reads .token. |
| R2-13 (Low) | schematics interpolate unvalidated `routePath`/`name` | **Ported; decision flagged** | Page schematic validates routePath and name; schema permits the empty routePath default. Upstream validated routePath only. |
| R2-14 (Low) | client-asserted `userId` in the agent chat payload | **Open (by design)** | No upstream change found; backend enforcement remains necessary. |
| R2-15 (Low) | `@noble/hashes` override pinned down | **N/A** | `package.json` has no `overrides` entry for `@noble/hashes`. |
| N2 | `Dockerfile` copies `.mpmrc` | **N/A** | No `Dockerfile`, `.mpmrc` or `.dockerignore` in this repo. |
| N3 | tracked `cli-module.js.map` | **N/A** | Only `tools/src/cli/cli-module.ts` is tracked; no `.js.map`. |
| N8 | `safeHtml` pipe is an intentional bypass; CSV formula injection; `LeafletResolver` | **Partial** | No upstream change found for the applicable safeHtml pipe; trusted-markup contract remains. |
| N10 | `ffmpeg-static` install-time binary | **Not checked** | Dev dependency; check `package.json` if relevant. |
| CF-6/N6 | demo login stub accepts any credentials | **Not checked** | Demo scaffolding by definition. |
| FA-4 (round 1, closed) | CLI command injection | **Not re-verified** | `tools/src/cli/cli-module.ts` was not re-read in this pass. |

## Suggested next steps (for the owner to validate)

1. R2-4: validate `eventsUrl` as a same-origin relative path in `GraphRunEventClient` before building the `EventSource` URL.
2. R2-1: add the hostile-term regression spec on the real list/table wiring.
3. R2-2: guard `escapeHtml` against non-strings.
4. R2-12: fix `bin/tag-release.sh` (credential helper or `GIT_ASKPASS`; also the `.token` / `.npmtoken` mismatch).
5. R2-10 and R2-8: owner decisions (see the table).
6. R2-13: add a `pattern` to the `routePath` schema property.
7. Fix or explain the `build:lib` failure in the `diagrams` entry point so the barcode component can be built.

## Port verification (2026-11-19)

- Targeted Vitest: 7 suites, 367 tests passed. Barcode alone: 240 passed. Development app build passed.
- Library build still fails with the reported `referencedFiles[index]` compiler exception, now while compiling the calendar entry point.
- Table regression supplies `locale=component`: its default locale currently produces a duplicated `list` key. The upstream rich-content channel contract spec was not ported; the local table and list-item channels remain sanitized and documented.
- DECISION FLAGGED FOR REVIEW: retain local key-based table interpolation, five-character escaping, and SessionRamAdapter audit/sequence behavior; reject URL backslashes/control characters, validate page names, and preserve the empty route default. The upstream raw form-value change also requires review.
