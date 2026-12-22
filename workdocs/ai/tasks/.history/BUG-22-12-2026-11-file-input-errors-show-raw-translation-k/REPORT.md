# REPORT - BUG-22-12-2026-11-file-input-errors-show-raw-translation-k

**Base commit:** aba5be8f

**Route:** bug. **Order:** after TICKET-22-12-2026-04 and before TICKET-22-12-2026-05, which edits the same component.

## Playbook: bug-fix

Reproduced 2/2 on `/features/form-elements`. No source file was changed. `evidence/` and both prompts are local (git-ignored); what matters is repeated here.

## Reproduction

Choose a PNG just above 1 MB in either "File input". Correct state: a message with the limit. Broken state: `* errors.max_size`, with and without the crud-field, in both runs. A `.txt` file against `accept: 'image/*'` gives `* errors.not_allowed` the same way.

**Second defect, new since TICKET-04's first fix (`6a5897af`).** When the first choice on the page is a rejected file, nothing shows until the field loses focus:

| Moment | Control | Message |
| --- | --- | --- |
| after the choice | `INVALID {"max_size":true}`, dirty | none |
| after blur | same, touched | `* errors.max_size` |

`handleChange` sets the error and only then marks the control dirty. The base directive (`form-field.directive.ts:540-549`) reads the state on status and touched events, not on the dirty event, so it saw a clean control. Before `6a5897af` the Angular accessor marked the control dirty first. This was reported to the orchestrator, so TICKET-04 may fix it first; if it does not, it is part of this task, because without it the message stays hidden.

## Hypotheses

- **H1: the key does not exist. Confirmed.** `getErrorMessage` (`form-field.directive.ts:678`) builds `errors.<key>` for an error whose value is `true`. The catalogues have the messages only under `component.file_upload.errors`.
- **H2: with the key present, the argument would be empty. Confirmed by reading.** The argument is the member with the same name as the key, and there is no `max_size` member. In a crud-field the message comes from the crud-field instance, so a member on the file input would not help.
- **H3: the directive already accepts a message with its argument. Confirmed live.** An error value `key|argument` is split at `|` and translated. Set on the live controls, `component.file_upload.errors.max_size|1` showed `* The maximum allowed file size is 1 MB`, and `component.file_upload.errors.not_allowed|txt` showed `* Extension txt is not allowed.`, with and without the crud-field.

The demo page has no `accept` filter, so `repro.cjs` sets one on the live instance.

## Proposals

The planner runs as a subagent and wrote them itself.

- **P1, minimal and local:** the file input puts the full message key and the argument in the error value, `component.file_upload.errors.<key>|<argument>`. One production file, no new text. **Chosen.**
- **P2, at the boundary:** add `errors.max_size` and `errors.not_allowed` to both catalogues and use an object as error value, `{ max: 1 }`. The directive supports it, but the two messages would exist twice in each language.
- **P3, structural:** teach `getErrorMessage` to look for messages in the component's own namespace. It reaches every form field, for one component.

## Decision

**P1, with the dirty mark moved before the error and before the value.** The messages already exist in both languages, `file-upload` shows the same ones, and the directive already reads this format. The argument travels with the error, so the crud-field shows it too.

- Limit: `maxFileSize() / 1024 / 1024`, because the model holds bytes after init.
- Extension: the text after the last dot, or the whole name when there is no dot.

- **DECISION FLAGGED FOR REVIEW: error value as `key|argument` vs new `errors.*` keys with an object value (P2).** The keys `max_size` and `not_allowed` do not change and `hasError` keeps working, but code that compares the value with `true` would break. None was found in this repository outside the component's own spec. Recommendation: P1.

## Baseline

At `ac62bfe0` plus uncommitted work of other sessions: crud-field 67, file-upload 39 and the form-field and NgxFormService specs passed, inside a run of 7 files and 327 tests. Lint: exit 0. tsc lib and spec: exit 0 at `4368f75a` plus uncommitted work of other sessions. The implementer takes the net once after TICKET-04 lands.

## Complexity
- Score: 3
- Justification: one handler in one component; the error value changes shape, the keys do not.

## Regression test

`required`: no test reads the text on the screen, which is why the raw key shipped. New cases in `file-input.component.spec.ts` and one in `crud-field.component.spec.ts`: message, argument, and no blur needed.

## Implementer

**Changed:** `file-input.component.ts` (error value `component.file_upload.errors.<key>|<argument>`; limit `maxFileSize()/1024/1024`, extension after the last dot or the whole name), `file-input.component.spec.ts`, `crud-field.component.spec.ts` (now uses `I18nParser`, so `{0}` interpolates), `file-input/README.md`. The dirty-order defect was already fixed by TICKET-22-12-2026-04 (35c36fd4): not redone, `alert` is set right after the choice. The `maxSize` spec set the limit to 1 byte (ngOnInit had run); it now sets `1024 * 1024`.

**Failing first:** 5 new cases failed with `* errors.max_size` / `* errors.not_allowed` (commit bd70a93). After the fix: 7 spec files, 278 tests passed; `npm run test:app` 68 files, 398 passed; tsc lib and spec exit 0; lint pass.

**Live (8110), `after-repro.txt`:** every line, `after choice` included, shows `* The maximum allowed file size is 1 MB` or `* Extension txt is not allowed.`, crud-field and bare, 2 runs.

**Not verified:** Portuguese live run, screenshots 1280/390 light/dark (delegate verifies). `check:lib-css` not run (no style change).

**Commits:** bd70a93 test(file-input), 985d027 fix(file-input), docs(file-input) README. REPORT.md is git-ignored, so not committed.

## Tokens
not available
