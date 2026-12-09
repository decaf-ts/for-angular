# saaskit-lib-remediation verification

**Verdict**: PASS
**Profile**: standard
**Diff range**: 8689037..3324e04 (11 commits, branch `refs1_lib-remediation`)
**Round**: 2 - scoped re-verification (the two round-1 gaps re-proven + suite identity; every other
row carried forward unchanged from round 1)
**Verifier**: independent sub-agent (author != verifier)

Round 1 returned FAIL on exactly two narrow coverage gaps. Round 2 (commit `3324e04`) closed both.
This round independently re-proved each gap's fix, fault-injected the new fieldset keyboard surface,
and re-established full-suite identity against `baseline.txt` (19 failed bare names identical,
no baseline-passing test now failing, 1440 totals = 1403 + 35 round-1 + 2 round-2 new tests, all
passing; lint and build:lib re-run green at `3324e04`). Every round-1 PASS row below is carried
forward unchanged.

Round-1 gaps (both now closed):

1. **C33 (A16) - lang-toggle `aria-expanded` had no test anywhere.** The production binding existed
   (`lang-toggle-button.component.html:12` in round 1, now `:11` after the sibling `aria-haspopup`
   removal) via the pass-through input `button.component.ts:145`, but no spec in the repo asserted
   it. **Closed:** the new test `toggle carries aria-expanded reflecting the dropdown state (C33/A16)`
   at `lang-toggle-button.component.spec.ts:92-104` asserts false -> click -> true -> click -> false
   on the inner native button; the dead host-level `aria-haspopup` attribute was removed from
   `lang-toggle-button.component.html` (repo-wide template grep = 0 hits). Scoped run:
   `npx ng test app --watch=false --include='**/lang-toggle-button.component.spec.ts'` 7/7 PASS.
2. **A8 second site uncovered.** Analysis A8 names two reorder sites: `fieldset.component.html:81-133`
   (round 1) and `model-builder.component.html:182-186`; only the model-builder handle had a keyboard
   path. **Closed:** the fieldset drag handle is now a keyboard-operable `<button type="button">`
   (`fieldset.component.html:124-148`: `data-fieldset-handle`, translated aria-label via
   `component.fieldset.reorder` - `en.json:180` / `pt.json:180`); `(keydown.arrowup)`/`(keydown.arrowdown)`
   call `handleKeyReorder` (`fieldset.component.ts:972`), which synthesizes the ItemReorder event
   through the same `handleReorderItems` pipeline as drag and moves focus via `setTimeout(0)` because
   the items `@for` tracks index+title and re-creates handle nodes after reorder. Proof:
   `fieldset.component.spec.ts:1004-1039`. Scoped run: 29/29 PASS; mutant M6 (below) kills it.

1. **C33 (A16) - lang-toggle `aria-expanded` has no test anywhere.** The production binding exists
   (`lang-toggle-button.component.html:12` via the pass-through input `button.component.ts:145`), but
   no spec in the repo asserts it (`rg aria-expanded src --glob '*.spec.ts'` = 26 hits, all in
   `menu.component.spec.ts` (22) and `model-builder.component.spec.ts` (4); zero in
   `lang-toggle-button.component.spec.ts`, `dropdown.component.spec.ts`, `button.component.spec.ts`).
   C33's own claim names the toggle; its named proof (dropdown spec) covers only the panel.
2. **A8 second site uncovered.** Analysis A8 names two reorder sites: `fieldset.component.html:81-133`
   and `model-builder.component.html:182-186`. Only the model-builder handle got a keyboard path
   (`git diff 8689037..HEAD -- src/lib/components/fieldset/` is empty; no keydown binding in
   `fieldset.component.html`). `checks.md` records no exemption row for the fieldset site (only
   REPORT.md prose mentions it) and its Coverage table maps the whole of A8 to C21.

## Binding sources

| Source | Opened | Contradiction | Uncovered |
| --- | --- | --- | --- |
| `workdocs/ai/analisys/security-analysis-src-lib.md` (S1-S6) | yes - local file | none | - |
| `workdocs/ai/analisys/a11y-analysis-src-lib.md` (A1-A19) | yes - local file | none | - |
| `plan.md` (Landing doors, Surface, Flow, AC 1-25) | yes - local file | none | - |

A4 is partially covered **by plan scope**: AC 18/19 scope that finding to the Space-activation gaps
only; the fake-button replacement debt the analysis also lists is plan-scoped out and is not counted
as an uncovered member here.

## Checks

Proof mechanism note: `@angular/build:unit-test` has no `--test-name-pattern` (schema:
`include/exclude/filter/reporters` only). Every named test below was shown to exist (`rg -n` hits
cited) and to have **run and passed individually** in one full-suite invocation with
`--reporters=verbose` (`/tmp/verify-lib-rem/final-test-verbose.txt`, 1419 passed / 19 failed /
1438 total, exit 1 - the 19 are the baseline.txt set). REPORT.md never records the adapted flag
shape that checks.md asked the builder to record - documentation gap, not a proof gap.

| Check | Claim | Proof run | Evidence | Result |
| --- | --- | --- | --- | --- |
| C1 | repaired specs run, tests kept | full `npm test` (exit 1 by design: 19 pre-existing failures per AC 25) | `baseline.txt:8,219,221` (21 + 5 tests) = final run `model.directive.spec.ts (21 tests)`, `renderable-component.directive.spec.ts (5 tests)` | PASS |
| C2 | baseline.txt records all three gates | `test -s ... && grep -q lint ... && grep -q build:lib` exit 0 | `baseline.txt:8-10` | PASS |
| C3 | 7 hostile SVG members removed, structural kept | verbose run line `svg hostile members removed... (C3)` PASS; also FAILS under mutant M1 and against pre-fix code | `media.service.spec.ts:165,174-175,183,192,201-202,211-212,221,232` over table inputs `:161-229` | PASS |
| C4 | sprite preserved element/attribute-for-element | verbose line `svg sprite shape preserved element-for-element (C4)` PASS | `media.service.spec.ts:273-312` (fixture carries defs/linearGradient/stop + symbol/path + use at `:275`; loop asserts count, tag and every attr `:299-312`) | PASS |
| C5 | unparseable SVG fail-closed, no throw | verbose line `svg unparseable leaves target empty and does not throw (C5)` PASS | `media.service.spec.ts:315-328` (`expect(() => ...).not.toThrow()` + `target.innerHTML` empty) | PASS |
| C6 | crypto source, no Math.random | verbose line `crypto random: draws every character from crypto.getRandomValues (C6)` PASS; grep exit 0 | `helpers.spec.ts:10-22` (`vi.spyOn(crypto,'getRandomValues')` + `toHaveBeenCalledTimes(1)`); `helpers.ts:345`; no `Math.random` in module | PASS |
| C7 | JSDoc trust contract + audit spec | grep exit 0; `inner-html.audit.spec.ts` 5/5 PASS in verbose run | `safe-html.pipe.ts:16,47` ("developer-controlled"); audit spec at `pipes/safe-html/inner-html.audit.spec.ts` | PASS |
| C8 | red-before-green recorded | independently reproduced: HEAD media spec vs 8689037 `media.service.ts` in scratch worktree | `/tmp/verify-lib-rem/red-media.txt`: C3 + obfuscation + C5 FAIL (3 failed / 9 passed, exit 1); C4 green pre-fix as REPORT explains; consistent with `REPORT.md` red tables | PASS |
| C9 | 5 console.log sites removed, none new | `! grep console.log <4 files>` exit 0; diff adds zero console.log | grep at HEAD; `list.component.ts:309-310` hits are pre-existing comments (0 added in diff) | PASS |
| C10 | search term renders as text, both sites | verbose lines PASS (list + empty-state) | `list.component.spec.ts:542-554` (`img` null, `[onerror]` null, literal text present); `empty-state.component.spec.ts:115-127` | PASS |
| C11 | error role=alert + id + control wiring | verbose line `error announced and associated... (C11)` PASS | `crud-field.component.spec.ts:381-388` (`alert.id === 'username-error'`, `aria-invalid === 'true'`, `aria-describedby === 'username-error'`) | PASS |
| C12 | cleared error removes attributes | verbose line `no error no aria... (C12)` PASS | `crud-field.component.spec.ts:390-404` (`aria-invalid`/`aria-describedby` null after fix) | PASS |
| C13 | option semantics + activedescendant | verbose line `option semantics... (C13)` PASS; FAILS under mutant M4 | `multi-select.component.spec.ts:176-186` (ids `${inputId}-option-${i}`, `aria-selected` true/false, `aria-activedescendant` set) | PASS |
| C14 | 5-key keyboard model | verbose line `keyboard model... (C14)` PASS; FAILS under mutant M5 | `multi-select.component.spec.ts:188-223` (ArrowDown wrap, ArrowUp wrap, Home, End, Escape + `document.activeElement`) | PASS |
| C15 | Enter selects exactly once via click path | verbose line `enter selects once... (C15)` PASS | `multi-select.component.spec.ts:228-243` (`selectSpy toHaveBeenCalledTimes(1)`, `emitted.length` 1) | PASS |
| C16 | no hidden focusable; role=status + aria-busy + sr text | verbose line `status announced no hidden focusable... (C16)` PASS | `loading.component.spec.ts:226-234` (`[aria-hidden="true"][tabindex="0"]` count 0; role/aria-busy/sr-only asserts) | PASS |
| C17 | backdrop Space AND Enter | verbose line `backdrop space and enter activation (C17)` PASS | `loading.component.spec.ts:236-248` (dismiss called at 1 then 2) | PASS |
| C18 | filter options activate on Space | verbose line `option space activation... (C18)` PASS | `filter.component.spec.ts:859-874` (Space advances step 1 -> 2 like click) | PASS |
| C19 | pagination disabled semantics, marker unchanged | verbose line `disabled semantics... (C19)` PASS | `pagination.component.spec.ts:527-539` (`aria-disabled="true"`, tabindex null; `aria-current="page"` intact) | PASS |
| C20 | toggle named + aria-expanded bound | verbose line `toggle name and expanded... (C20)` PASS | `model-builder.component.spec.ts:166-181` (name length > 0; expanded flips false -> true) | PASS |
| C21 | reorder keyboard + focus follows | round 1: verbose line `reorder keyboard... (C21)` PASS; round 2: scoped run `--include='**/fieldset.component.spec.ts'` 29/29 PASS incl. the fieldset keyboard path | `model-builder.component.spec.ts:184-214` (names move, `document.activeElement` follows both directions); fieldset site `fieldset.component.spec.ts:1004-1039` (item moves through `handleReorderItems`, `document.activeElement` follows both directions) | PASS |
| C22 | computed WCAG contrast >= 4.5:1 both palettes | verbose lines PASS (3 tests in `tokens.spec.ts`) | `tokens.spec.ts:47-55` (luminance math `:15-32`, pairings `:50-54`, shipped-template binding `:66-79`) | PASS |
| C26 | tooltip named + announced | verbose line `tooltip announced... (C26)` PASS | `tooltip.directive.spec.ts:104-114` (role=button, aria-label, describedby target resolves) | PASS |
| C27 | slide actions named | verbose line `slide actions named... (C27)` PASS | `list-item.component.spec.ts:390-407` (every `ion-item-option` aria-label non-empty) | PASS |
| C28 | confirm code input named | verbose line `code input named... (C28)` PASS | `modal-confirm.component.spec.ts:277-292` (label/name present, `autocomplete="one-time-code"`) | PASS |
| C29 | table cells button semantics + name | verbose line `cell semantics... (C29)` PASS | `table.component.spec.ts:502-524` (td role=button, aria-label non-empty, no `<`) | PASS |
| C30 | file-removal aria-label, not title-only | verbose line `removal named... (C30)` PASS | `file-upload.component.spec.ts:912-921` | PASS |
| C31 | enumerated hardcoded literals routed through i18n | 8 greps = 0 hits (Main Navigation / Wizard steps / Clear field / Clear date / Clear time / "Clear password" / sr-only Close / 'Page ' / Create / 'Data table' / placeholder="Select files" / Dismiss loading) | replacements at `menu.component.html:51`, `crud-wizard.component.html:15`, `input-field.component.html:73`; full grep list in `REPORT.md:102` | PASS |
| C32 | global prefers-reduced-motion guard | grep exit 0 | `src/assets/theme/utils/a11y.scss:11` (`@media (prefers-reduced-motion: reduce)`), wired via main.scss | PASS |
| C33 | dropdown menu semantics + Escape; **lang-toggle aria-expanded** | round 1: verbose line `dropdown semantics and escape... (C33/A16)` PASS (panel clauses); round 2: scoped run `--include='**/lang-toggle-button.component.spec.ts'` 7/7 PASS incl. the new assertion | dropdown clauses `dropdown.component.spec.ts:44-66`; lang-toggle `aria-expanded` flips false -> true -> false in `lang-toggle-button.component.spec.ts:92-104` over the binding at `lang-toggle-button.component.html:11` (pass-through `button.component.ts:145`) | PASS |
| C34 | no dangling associations, touched components | verbose lines PASS (file-upload + checkbox) | `file-upload.component.spec.ts:923-941` (for/id resolve; single input); `checkbox.component.spec.ts:435-457` (group + aria-labelledby resolves, no orphan for) | PASS |
| C35 | touch targets via token, SCSS | grep exit 0 | `a11y.scss:24` (`min-height: var(--dcf-size-touch)`), token `variables.scss:134` (`42px`), 5 sites (`file-upload.component.html:172`, `password-field.component.html:60,128`, `multi-select.component.html:102,270`) | PASS |
| C36 | page-level loading wrapper status semantics | verbose line `overlay status... (C36)` PASS | `loading.component.spec.ts:250-258` (wrapper role=status + aria-busy) | PASS |
| C23 | final failing set == baseline set, none removed/skipped | full run + normalized name diff + per-file count join | round 1: `/tmp/verify-lib-rem/final-test.txt` (19 identical, 1403 -> 1438); round 2 re-run at `3324e04` (`/tmp/verify-r2-full-default.txt`, `/tmp/verify-r2-full-verbose.txt`): 19 failed bare names **identical** to `baseline.txt:19-37`; no baseline file lost tests (97 baseline files all present with counts >= baseline; 17 grew, 2 new round-1 files); totals 1403 -> 1440 (+35 round-1, +2 round-2, all passing) | PASS |
| C24 | lint + build:lib match baseline | `npm run lint` exit 0; `npm run build:lib` exit 0 | `/tmp/verify-lib-rem/lint.txt`, `/tmp/verify-lib-rem/buildlib.txt` | PASS |
| C25 | only documented pre-existing failures fail | same failing-name diff as C23 | 19 names = `baseline.txt:13-18` set exactly (page x5, list x4, builder-dashboard x4, dashboard.page x3, DemoModel x2, AppRoutes x1); round 2 re-confirmed at `3324e04`: same 6 files, same 19 names | PASS |

## Coverage

Recomputed from the plan's Landing doors and the two analysis authorities (not read back from
checks.md's table):

| Set (size) | Recomputed from | Member -> proof | Unproven |
| --- | --- | --- | --- |
| Landing doors (6) | plan.md Landing table | SVG allowlist C3-C5 · crypto codes C6 · error contract C11-C12 · multi-select listbox C13-C15 · drag keyboard C21 · contrast values C22 | - |
| Hostile SVG members (7) | checks C3 / decaf port | script C3 (`:165`) · style+attr C3 (`:174-175`) · foreignObject C3 (`:183`) · on* C3 (`:192`) · schemes incl. obfuscated C3 (`:201-202,211-212`) · breakouts C3 (`:221`) · formaction C3 (`:232`) | - |
| Sprite structure (3) | checks C4 fixture | defs/linearGradient/stop + symbol/path + use all present in fixture (`:275`) and asserted element-for-element/attribute-for-element (`:299-312`) | - |
| Multi-select keys (5) | checks C14 | ArrowDown/ArrowUp wrap, Home, End, Escape+refocus all asserted (`multi-select.component.spec.ts:196-222`); Home additionally mutant-killed | - |
| Loading fixes (3) | checks C16-C17 | no hidden focusable C16 · role=status C16 · Space activation C17 | - |
| P3 security sites (6) | security analysis S3-S4, S6, S2 | list.directive C9 · model.directive C9 · page.component C9 · NgxRenderingEngine C9 · search escape C10 (both sites) · safe-html docs C7 | - |
| a11y findings A1-A19 (19) | a11y analysis | A1 C11-C12 · A2 C13-C15 · A3 C20 · A4 C17-C18 (Space gaps only; fake-button debt plan-scoped out) · A5 C16 · A6 C19 · A7 C26 · A8 C21 (both sites: model-builder C21 + fieldset keyboard path `fieldset.component.spec.ts:1004-1039`) · A9 C22 · A10 C27 · A11 C28 · A12 C29 · A13 C30 · A14 C31 · A15 C32 · A16 C33 (panel `dropdown.component.spec.ts:44-66` + toggle `lang-toggle-button.component.spec.ts:92-104`) · A17 C34 · A18 C35 · A19 C36 | - |
| Security findings in scope (5) | security analysis (S5 out per plan) | S1 C3-C5 · S2 C7 · S3 C6 · S4 C9 · S6 C10 | - |
| Gate regression (3) | plan S9 | failing-set identity C23 · lint/build C24 · pre-existing-only C25 | - |

## Test policy rows

| Row | Files it classifies | Required proof | Expectation met |
| --- | --- | --- | --- |
| Decides, reached across a boundary (SVG sanitizer, multi-select keyboard, error association) | media.service.ts, multi-select.component, crud-field/error | rendered-DOM proof, one asserted case per set member (7 hostile / 5 keys / 2 error states) | yes - all members asserted; mutants kill on each surface |
| Decides, internal (crypto source, contrast computation) | helpers.ts, tokens.spec.ts | own-layer test over enumerated values | yes |
| Static config (console.log removal, JSDoc contract, grep-able semantics) | 4 log sites, safe-html.pipe, i18n/a11y scss | grep proof over enumerated sites | yes |
| Instrumentation (attribute-only additions) | error/multi-select/loading/pagination/toggle/table/file-upload/dropdown/checkbox/toast templates | covered by the consumer DOM test | yes - round 2 added the missing consumer DOM assertion: `lang-toggle-button.component.spec.ts:92-104` asserts `[aria-expanded]` through the rendered `ngx-decaf-button` |

## Faults injected

Method per verify.md: scratch worktree at detached HEAD (`git worktree add /tmp/verify-scratch-lib-rem HEAD`,
`node_modules` symlinked), real tree porcelain recorded empty before and confirmed identical after;
each mutant reverted by content checkout, each proof run with `--include` file scoping. Note: the
multi-select template has two parallel branches (form + standalone); the spec renders the standalone
branch, so mutants M4/M5 were applied to both sites before the proofs fired.

| Mutation | Location | Killed |
| --- | --- | --- |
| M1: `script` added to sanitizer ALLOWED_TAGS | `media.service.ts:569` (ALLOWED_TAGS) | yes - C3 hostile spec FAILs (script survives into DOM) |
| M2: `crypto.getRandomValues` -> `Math.floor(Math.random()*...)` fill | `helpers.ts:345` | yes - C6 spec FAILs (`getRandomValues` spy never called) |
| M3: `role="alert"` removed from error template | `error.component.html:3` | yes - C11 + C12 both FAIL (2 failed / 17 passed) |
| M4: `aria-activedescendant` binding removed (both branches) | `multi-select.component.html:52,220` | yes - C13 + C14 FAIL (2 failed / 17 passed) |
| M5: Home key handler no-op (`setActive(0)` dropped, both branches) | `multi-select.component.html:61,229` | yes - C14 FAIL (1 failed / 18 passed) |
| M6 (round 2): `(keydown.arrowup)` binding removed from the reorder handle | `fieldset.component.html:134` | yes - round-2 spec `ArrowUp/ArrowDown on a focused handle moves the item and focus follows` FAIL (1 failed / 28 passed, exit 1; `expected 'one' to be 'two'`) |

Round 2 adds M6: 6 faults, 6 distinct assertion surfaces, 6 killed, 0 surviving. M6 was applied in
the real worktree with `git status --porcelain` recorded empty before the mutation and confirmed
byte-identical after the `git checkout --` restore. Intermediate single-site runs of
M4/M5 "survived" only because the mutated branch was not the spec-rendered one; both were re-run
clean-cache with both sites mutated before being recorded as killed.

## Gate

Round 1 (eab026f): `npm test` - 1419 passed, 19 failed (the 19 are the baseline.txt pre-existing
set, identical by name); `npm run lint` - exit 0; `npm run build:lib` - exit 0.
Round 2 (3324e04): `npm test` - 1421 passed, 19 failed (same identity as C23/C25); `npm run lint` -
exit 0 (`/tmp/verify-r2-lint.txt`); `npm run build:lib` - exit 0 (`/tmp/verify-r2-buildlib.txt`).

## Gaps

None. Both round-1 gaps are closed and re-proven in this round: the C33 lang-toggle clause
(`lang-toggle-button.component.spec.ts:92-104`) and the A8 fieldset keyboard site
(`fieldset.component.html:124-148`, `fieldset.component.ts:972`, proof
`fieldset.component.spec.ts:1004-1039`, mutant M6 killed). Full-suite identity holds at `3324e04`.

Gate script note: `validate_verification.py` exits 0 against this report.
