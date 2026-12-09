# Code editor verification

**Verdict**: FAIL
**Proofs**: `proofs.md` at 5214908
**Verifier**: independent sub-agent (author != verifier)

## Checks

| Check | Test | Holds |
| --- | --- | --- |
| C1 | grep proof on `code-editor.component.ts`, `theme.ts`, `public-api.ts` | yes |
| C2 | `ls` of the folder + grep proof | yes |
| C3 | `code-editor.component.spec.ts` `exposes the IDecafComponent contract members as signals` and `joins the theme host classes with the caller className in elementClass` | yes - `isSignal` on 9 members; `elementClass` is not signal-checked and the join is asserted by `toContain` plus host `classList`, which is enough |
| C4 | grep proof on `code-editor.component.ts` | yes |
| C5 | `defaults to code mode with an empty document`, `mounts a real CodeMirror editor into the host`, `seeds the editor with the initial code input` | yes |
| C6 | `adds line numbers and the lint gutter in code mode`, `skips line numbers and the lint gutter in formula mode`, `marks the host as formula in formula mode only` | yes - nobody tests a `mode` switch after mount, which the component now supports (probe below holds) |
| C7 | `emits codeChange when the document changes in the editor`, `syncs a changed code input into the existing editor view`, `does not dispatch an echo of its own emission` | yes - the echo test would also pass with no `lastEmitted` guard, because the `current === value` check already blocks the dispatch; the guard is redundant |
| C8 | `reports a Syntax diagnostic for invalid code`, `reports no diagnostic for empty or whitespace code` | yes |
| C9 | `renders the textarea fallback when CodeMirror cannot load`, `sizes the fallback by mode`, `emits codeChange from the textarea fallback` | no - all three force `showFallback.set(true)` after a successful mount; nothing makes `loadCodeMirror` fail, so "IF CodeMirror cannot load THEN set showFallback" is unproven; "bound to `code`" (`[value]`) and `placeholder` are never asserted; "1 row auto-grow in formula, 8 rows in code" only asserts auto-grow presence in formula, not its absence in code |
| C10 | `destroys the editor view without throwing when never mounted`, `destroys the mounted editor view on destroy` | yes - destroy while CodeMirror is still loading is untested (probe below holds) |
| C11 | `names the editor content with the ariaLabel input`, `names the editor content with the translated default`, node i18n proof | no - the fallback textarea is only checked for the default key, never for the `ariaLabel` input; the node proof checks the keys are truthy, not that `en` and `pt` differ or are real text |
| C12 | `uses the One Dark theme while the palette is dark`, `uses the default theme while the palette is light`, `reconfigures the live view when the palette changes`, `ignores the media service when enableDarkMode is false` | yes - the standalone light test would pass if the palette were ignored (light is the start state); the dark, reconfigure and `enableDarkMode` tests do hold the claim |
| C13 | `renders every theme slot` | yes |
| C14 | grep proof on `src/stories/code-editor.stories.ts` | yes - it checks names exist; `CodeWithSyntaxError` and `Dark mode` content are not checked |
| C15 | grep and `wc -l` proof on the READMEs | yes |
| C16 | grep proof on `chat-artifact-editor` | yes |
| C17 | grep proof on `angular.json` and `tsconfig.spec.json` | yes |
| C18 | full `ng test app` | yes |
| C19 | `dist/lib` grep proof | yes |
| C20 | `code-editor.component.spec.ts` `falls back to the textarea when a CodeMirror module fails to load` (added after the Verifier; makes a real `@codemirror/*` import reject) | yes |
| C21 | `binds code, placeholder and ariaLabel on the fallback textarea` | yes |
| C22 | `auto-grows the fallback in formula mode only` plus the dead-class grep | yes |
| C23 | `updates the editor name when the language changes` | yes |
| C24 | `reconfigures the live view when the mode changes`, `toggles the dark palette class on the host with the media service` | yes |
| C25 | line count of the consumer diff against b61c10d (6 changed lines) | yes |

## Findings

| Finding | Evidence | Fix | Closed |
| --- | --- | --- | --- |
| C9 never makes CodeMirror fail to load, so the fallback trigger (AC 9) is unproven | `code-editor.component.spec.ts:216-251` set `showFallback` by hand after a mounted editor | add a test that makes `loadCodeMirror` fail (for example `vi.mock('@codemirror/state')` rejecting, or a spec-local failing dynamic import) and asserts `showFallback()` becomes true and the textarea renders without a `.cm-editor` | 5214908 - C20 |
| Fallback textarea binding is untested: `[value]="code()"`, `placeholder`, and the `ariaLabel` input on the textarea (AC 9, AC 11) | spec lines 216-251 and 279-288 only check class, rows, emission and the default key | assert `textarea.value` equals `code`, `placeholder` equals the input, and `aria-label` equals a set `ariaLabel` | 5214908 - C21 |
| Auto-grow is not formula-only: `field-sizing-content` is part of the always-applied `fallback` slot, so the code-mode textarea auto-grows too, while the spec asserts it only for formula | `theme.ts:41` (`field-sizing-content` in `fallback`), template `code-editor.component.html:8` adds only a formula class; spec line 236 | move `field-sizing-content` to a formula-only slot (or a `fallbackFormula` key) and assert it is absent in code mode, or confirm in the plan that auto-grow in code mode is intended | 5214908 - C22 |
| Dead class `dcf-code-editor-fallback--formula`: nothing in the theme or the scss defines it | `code-editor.component.html:8`; `grep` finds it only there | drop it, or give it a theme slot and cover that slot in the theme-contract test | 5214908 - C22 |
| Default `aria-label` on the CodeMirror content is resolved once with `translate.instant`, so a language switch after mount leaves it stale while the fallback textarea (pipe) updates | probe: after `TranslateService.use('en')` the `.cm-content` kept `component.code_editor.aria_label`; it changed only when `ariaLabel` was set then cleared | subscribe to `onLangChange` (as L-064 asks) and reconfigure the aria compartment; add a test that switches language after mount | 5214908 - C23 |
| The echo guard `lastEmitted` is redundant: the `current === value` test already blocks the dispatch, and the guard carries a reset that adds state without a test that depends on it | `code-editor.component.ts:174-179` vs. the test at spec line 180, which passes with the guard removed | drop `lastEmitted`, or write an echo test where the guard and not the equality check decides (none exists today) | 5214908 - C7 (guard removed, no-echo test kept) |
| `mode` switch after mount and the dark-palette host class (`DARK_PALETTE_CLASS`) are implemented but no test or check names them | `code-editor.component.ts:182-200`; probe shows the switch works (gutters removed, formula class toggled, gutters back) | add a test for code to formula to code after mount, and one for the palette class on the host | 5214908 - C24 |
| Placeholder is documented as shown "when the editor is empty" but is only applied to the fallback textarea (same as upstream) | `code-editor.component.ts:135`; no `placeholder` extension in the extensions list | either add the CodeMirror `placeholder` extension or reword the JSDoc to say fallback only | 5214908 - JSDoc corrected, extension left to P-013 |
| Out-of-scope reformatting in the consumer: quotes and line breaks of the whole of `chat-artifact-editor` changed, so the rename is buried in a ~100-line diff | `git diff 7f8ae5d..c4ae874 -- src/agent/components/chat-artifact-editor` | revert the formatting-only hunks and keep the class, import and tag rename | 5214908 - C25 |

Probed at HEAD with a throwaway spec (deleted): mode switch after mount (holds), palette set to dark before CodeMirror finished loading and then back to light (holds), destroy while loading (no view, no fallback, no throw), `ariaLabel` set then cleared (falls back to the default), two edits back to back (2 dispatches, no echo dispatch, final `code` equals the document), parent `code` change after those edits (applied). Upstream spec behaviours (11 tests) all have a converted counterpart; none dropped.
