# File Upload verification (phase-3)

**Verdict**: PASS
**Profile**: light
**Diff range**: b62e44f..3eda9b8 (HEAD)
**Round**: 1 - full
**Verifier**: independent sub-agent (author != verifier)

Every check C1..C17 was re-proven with a fresh run at HEAD by this Verifier, through the
Angular unit-test builder only (`npx ng test app --no-watch --include
'src/lib/components/file-upload/**/*.spec.ts' --filter "C<n>:"`). Each of the 17 runs exited 0
and selected exactly one test (17 tests in the file, 16 skipped, 1 passed). Test bodies were
read and judged against their claims for discrimination strength, not mere presence. No
production code or test was modified; no git write commands; `npm run docs` excluded per
orchestrator directive.

## Checks

| Check | Claim (short) | Proof run | Evidence | Result |
| --- | --- | --- | --- | --- |
| C1 | accepted kept, oversized rejected as max_size with name and size, input reset, single standard emission | filter run C1: - exit 0, 1 passed / 16 skipped | file-upload.component.spec.ts:264 exact kept list; spec.ts:265 exact error object; spec.ts:266 input value reset; spec.ts:267-270 exactly 1 emission with Change name, component name and serialized value | PASS |
| C2 | non-matching type rejected notAllowed; star, mime-wildcard, exact-mime, extension forms all accept | filter run C2: - exit 0, 1 passed / 16 skipped | spec.ts:277 errors equals notAllowed and files empty; spec.ts:284, 290, 296, 302 exact accepted lists per accept form | PASS |
| C3 | multiple appends, single replaces, images sort last | filter run C3: - exit 0, 1 passed / 16 skipped | spec.ts:310 appended pair; spec.ts:316 replaced single; spec.ts:325 exact sorted triple | PASS |
| C4 | directory mode forces multiple and renders webkitdirectory | filter run C4: - exit 0, 1 passed / 16 skipped | spec.ts:330-331 multiple true plus input attribute; spec.ts:334-335 both negative without it | PASS |
| C5 | serialized JSON form value per valueType and previewFile of first image | filter run C5: - exit 0, 1 passed / 16 skipped | spec.ts:343-345 value equals independently built JSON on component and control; spec.ts:346 preview data URL | PASS |
| C6 | base64 serializes to one-element URL array; files to name-size-type-source records | filter run C6: - exit 0, 1 passed / 16 skipped | spec.ts:352 exact base64 string; spec.ts:357-364 deep-equal record | PASS |
| C7 | serialized value restores files and preview; non-JSON logs and degrades empty | filter run C7: - exit 0, 1 passed / 16 skipped | spec.ts:370-371 restored entry derived from embedded mime plus preview; spec.ts:384-387 empty state and logger called with parse error | PASS |
| C8 | handleClear empties files, preview, errors and nulls the control | filter run C8: - exit 0, 1 passed / 16 skipped | spec.ts:394-396 precondition; spec.ts:401-404 all four assertions | PASS |
| C9 | image preview opens lightbox with img content and dcf-file-preview class | filter run C9: - exit 0, 1 passed / 16 skipped | spec.ts:415-417 exact img markup, className, lightBox flag through the real helper; spec.ts:422-424 File variant resolves its own data URL | PASS |
| C10 | XML preview opens inline modal with decoded document; previewHandler replaces both built-ins | filter run C10: - exit 0, 1 passed / 16 skipped | spec.ts:436-438 decoded document equals source XML, dcf-modal class, no lightBox; spec.ts:449-453 handler called with instance and payload while present and createComponent never run | PASS |
| C11 | invalid data URL resolves getDataURLs undefined; no value update or invalid emission | filter run C11: - exit 0, 1 passed / 16 skipped | spec.ts:463 resolves undefined; spec.ts:466-472 value and control null, no emission content carries the invalid string | PASS |
| C12 | dragover sets dragging class and prevents default; leave decrements by one; drop processes like selection; non-empty list ignores drops | filter run C12: - exit 0, 1 passed / 16 skipped | spec.ts:485-488 over assertions incl. rendered class; spec.ts:492-494 counter exactly 0 after one leave; spec.ts:510-514 drop parity; spec.ts:524-529 guarded events change nothing | PASS |
| C13 | handleRemove(1) drops entry 1 and emits; preview refreshes when two or fewer remain | filter run C13: - exit 0, 1 passed / 16 skipped | spec.ts:545-547 exact remaining pair and 1 emission; spec.ts:550-555 preview to new first file, second emission with Change name and component | PASS |
| C14 | READ mode: no drop area; translated empty message; skeleton while refreshing; single image preview block; icon list for multiple | filter run C14: - exit 0, 1 passed / 16 skipped | spec.ts:561-563 drop area absent and empty text equals bundled catalog value; spec.ts:566-568 skeleton over message; spec.ts:573-577 preview block, button, ion-img src; spec.ts:582-584 two items, two icons | PASS |
| C15 | error rows show name, translated max_size with MB one-decimal, translated not_allowed with extension | filter run C15: - exit 0, 1 passed / 16 skipped | spec.ts:601-603 name, translated message, 2.0 MB; spec.ts:605-606 name and extension message | PASS |
| C16 | Dynamic registry resolves the selector; public-apis exposes the class | filter run C16: - exit 0, 1 passed / 16 skipped | spec.ts:610 registry truthy; spec.ts:611 exported class identical to the component class | PASS |
| C17 | end-of-task validation chain passes excluding known pre-existing failures | filter run C17: - exit 0, 1 passed / 16 skipped (in-suite mount and unmount smoke) | spec.ts:616-618 component root, hidden input and card render; chain per command in the section below | PASS |

## C17 chain

Run by this Verifier at HEAD, per command:

- `npx tsc -p tsconfig.spec.json --noEmit` - exit 0, no output
- `npx tsc -p tsconfig.lib.json --noEmit` - exit 0, no output
- `npx ng lint lib` - exit 0, "All files pass linting."
- `npx ng test app --no-watch` - exit 1 with 716 passed, 3 failed, 1 skipped across 79 files;
  the 3 failures are exactly the known pre-existing exclusions (listed below). The
  file-upload spec ran 17 of 17 green inside this same full run.
- `npm run docs` - excluded by orchestrator directive (BUG-21-09-2026-01/02), never run, not
  gated.

Known pre-existing failures excluded, none fixed, none touched by this feature:

- `src/app/app.component.spec.ts` - "renders the login layout when not logged in"
- `src/lib/components/primitives/card/card.component.spec.ts` - row-layout test
- `src/lib/utils/DecafFakerRepository.spec.ts` - "applies custom generator function from
  propFnMapper" ordering flake; re-run in isolation by this Verifier - exit 0, 6 of 6 passed,
  confirming the environment race. No "Library already ui-decorators registered" error
  appeared in any run.

## Story gate

`npm run storybook:build` - exit 1, failing exclusively in `src/stories/container.stories.ts`
(untracked parallel user WIP, never modified): "Unable to index ./src/stories/container.stories.ts",
SyntaxError at 13:4, TS7031/TS1005 - all error lines in the log are container-attributable.
`stories-file-upload-stories` iframe bundle compiled and generated with no error attributable
to `src/stories/file-upload.stories.ts`. Standalone strict typecheck over the Storybook
program (`npx tsc -p .storybook/tsconfig.json --noEmit`, strict inherited from the root
config): exit 2 with exactly one diagnostic, `container.stories.ts(13,5)`; zero diagnostics
on `file-upload.stories.ts` (the parse error in the sibling WIP file does not suppress
checking of the rest of the program). Story gate: PASS.

## Boundary audit

`git diff b62e44f..HEAD` touches exactly the allowed set:

- `src/lib/components/file-upload/file-upload.component.ts` (+878), `.html` (+318), `.scss`
  (+214), `.spec.ts` (+621) - new files under the allowed directory
- `src/lib/components/index.ts` - one added line, `export * from
  './file-upload/file-upload.component';`, sitting exactly between the fieldset and filter
  lines; the committed file at HEAD contains no container line and no reorder of pre-existing
  lines (the container line and modal reorder seen in the working tree are uncommitted
  parallel WIP, outside the range)
- `src/stories/file-upload.stories.ts` (+110) - new, allowed

No field-directive, card, modal, fieldset, engine, i18n or `src/app/` file appears in the
range. Boundary: clean.

## Builder settlements judged

- (a) C9/C10 real modal helpers - substance captured. The helpers
  `presentNgxLightBoxModal`/`presentNgxInlineModal` (modal.component.ts:517-529, 540-546)
  run for real: they flow through `getNgxModalComponent` (modal.component.ts:446-461) into a
  real `NgxRenderingEngine.createComponent` (spied read-only, not stubbed) creating a real
  `DcfModalComponent`, whose `create`/`prepare` run; only `IonModal.prototype.present` is
  stubbed, which is the jsdom overlay boundary, not the contract. The assertions capture door
  2's substance: exact `<img src=...>` content plus `dcf-file-preview` plus `lightBox` for
  images; the base64-decoded, DOMParser-parsed document delivered to the inline modal with no
  lightBox flag; and the `previewHandler` override receiving instance and payload while both
  built-ins verifiably stay silent (present and createComponent never called). Not a dodge.
- (b) ngOnInit double-fire guard - confirmed discriminating. The guard exists at
  file-upload.component.ts:348-350 against the second framework-driven ngOnInit that the spec
  setup guarantees (manual await at spec.ts:204 plus `fixture.detectChanges()` at spec.ts:205).
  Unguarded, `maxFileSize` would convert twice (1 MB to roughly 1.1e12 bytes), the 2 MB file
  in C1 would pass validation, and the exact assertions at spec.ts:264-265 (kept list and
  error object) would both fail. C1 catches the regression.
- (c) handleRemove without re-serialization - within claim. The method (file-upload.component.ts:736-745)
  filters the list, refreshes the preview and emits the standard event carrying
  `this.value()` (file-upload.component.ts:776-782), i.e. the previously serialized value;
  neither AC 13 nor door 4 claims re-serialization, so the stale-payload behavior is outside
  the frozen claim. C13's assertions remain maximally discriminating for what it does claim:
  exact remaining arrays, per-action emission counts, and the preview refresh to the new first
  file.
- (d) dead upstream refs normalized - verified in the diff: the template normalizes the dead
  reference to `!enableDirectoryMode() && !multiple()` (file-upload.component.html:76) with
  the behavior proven by C4; no `DomSanitizer` anywhere in the component's imports
  (file-upload.component.ts:55-70); the card wrapper carries no `[body]` binding
  (file-upload.component.html:17). All recorded in the component MIGRATION NOTES 6-8.
- (e) jsdom id-cache workaround - legitimate and documented in the spec itself (spec.ts:220-229):
  the hidden input is queried by tag name because a second live fixture's duplicate
  `#dcf-file-input` would make the subtree id query miss. It weakens nothing the claims name.

## Notes

- checks.md's proof-convention paragraph still says C9-C10 stub the modal helpers; the
  Handoff block supersedes it (modal landed da5f35c, real helpers driven). The check claims
  themselves are unchanged; no effect on any verdict.
- checks.md's `Plan:` line points at `features/file-upload/plan.md`; the artifacts live under
  `features/phase-3/file-upload/`. Stale path only.

## Gate

`python3 /home/demerson/.agents/skills/spec-lean/scripts/validate_verification.py
phase-3/file-upload --root /home/demerson/development/saaskit/angular` - run after this
report; result recorded in the Verifier's chat verdict.
