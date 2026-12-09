# a11y-svg-port verification

**Verdict**: FAIL
**Proofs**: `proofs.md` at 33fd5d6
**Verifier**: independent sub-agent (author != verifier)

## Checks

| Check | Test | Holds |
| --- | --- | --- |
| C1 | `media.service.spec.ts` `keeps only internal href and xlink references` | yes - 5 values x href/xlink:href, asserts attribute null vs kept value |
| C2 | `media.service.spec.ts` `keeps only internal href and xlink references` (use/a block) | yes |
| C3 | `media.service.spec.ts` `rejects network-path and backslash paths without fetching, while allowing supported paths` | yes - get not called, output sanitizes to empty; allowed paths asserted by get args |
| C4 | `modal.component.spec.ts` expand toggle (aria-label `Toggle Fullscreen` then `Collapse`) | yes for the swap; the real `en.json`/`pt.json` key is not asserted by any test (verified by hand: both present) |
| C5 | `modal-confirm.component.spec.ts` `associates the code message with the input and confirm button only while required` | yes |
| C6 | same test, `focus-visible:outline-*!` class tokens | yes for the classes; no assertion that `outline: none !important` is absent (computed outline is the walk) |
| C7 | `file-upload.component.spec.ts` `exposes the drop area as a named group...` | yes |
| C8 | `list-item.component.spec.ts` `renders three action wrappers without duplicate ids` | yes |
| C9 | `filter.component.spec.ts` `labels the input and announces empty suggestions only while the dropdown is open` | yes |
| C10 | same test | yes - open/empty, outside listbox, empty with suggestions |
| C11 | `select.component.spec.ts` `exposes required state on both Ionic branches without adding RequiredValidator` | yes |
| C12 | grep of ticket history file | yes - 7 rows, each with a reason |
| C13 | node key diff of `en.json`/`pt.json` | yes - new keys present in both |
| C14 | walk (no shared rule declared twice) | yes - classes live in component themes |
| C15 | full suite | yes - green at eca300d: 20 pass, 0 fail (an earlier red run was load-induced timeouts plus a leaked `ion-menu` in `shell.component.spec.ts`, fixed in eca300d) |
| C16 | walk | yes - per Handoff, not re-walked by this Verifier |

Own examples (read against `media.service.ts` 702-745 and 762-766, not run): uppercase `HREF`, `&#35;` (parser decodes to `#`, kept), `\n#x`, bare `#` (kept, harmless), ` //x`, `\t//host` and `/\host` (all trimmed or caught by the backslash test) all behave as the criteria require.

## Findings

| Finding | Evidence | Fix | Closed |
| --- | --- | --- | --- |
| C4 does not prove the shipped locale key | `modal.component.spec.ts` uses the test catalog `testing/theme.ts:48`; only C13 compares en/pt and it does not name `component.modal.buttons.collapse` | assert `component.modal.buttons.collapse` in `en.json` and `pt.json` in a spec | 296b878 |
| C6 asserts class presence only | `modal-confirm.component.spec.ts` checks `className` tokens, not the absence of `outline: none !important` | optional: assert no `outline-none` token on the input | 296b878 |
