# Report: `decaf angular icons` escaped icon names (TICKET-01-01-2027-01)

Date: 2027-01-01. Branch: DECAF-26_newForAngular. Ticket: `workdocs/ai/artifacts/TICKET-01-01-2027-01-icons-command-misses-escaped-icon-names.md` (not moved to `.history/`; waits for reviewer approval).

## Changed files

- `tools/src/cli/icons.ts`
  - `scanText` unescapes `\"`/`\'` before the passes run, so compiled `name=\"menu-deep\"` is read as `name="menu-deep"`.
  - `<ngx-decaf-icon>` pass reads the plain `name` attribute and every literal inside a `[name]` binding (ternaries, `'ti-' + (...)`, template literals without `${}`); literals in the binding are strict (unknown → reported missing).
  - Fixed part plus variable (`'chevron-' + side`, `` `chevron-${side}` ``, suffix `side + '-off'`) brings every known icon matching the prefix/suffix. A bare `ti-`/`tabler-` prefix (nothing fixed after it) brings nothing. Only bindings of `<ngx-decaf-icon>` are read, so `[name]="'device-' + row.field"` on a form field brings no variants.
  - Whole-name validation rejects a trailing hyphen (`chevron-`, `ti-`) so a fixed part is not recorded as a name.
  - New `EXTRA_ICON_NAMES` constant (empty today; each entry to carry its source and why the scan cannot see it) replaces the `--keep` file.
  - Removed `keep` from `IIconsOptions`, `readKeepFile`, and the keep handling in `generateIconSprite`.
- `tools/src/cli/cli-module.ts`: removed `--keep` option and its text.
- `tools/tests/cli.spec.ts`: dropped keep-file tests; added escaped-quote, ternary, fixed-part (concat, template, suffix), bare `ti-`, non-icon binding, missing-in-binding, and `--keep` rejected tests.
- `tools/README.md`: removed `--keep` text; documents escaped quotes, binding literals and fixed-part variants.
- `src/lib/components/icon/README.md`: no `--keep` or keep-file text exists there; nothing to remove.

## Done when evidence

1. `tools/tests/cli.spec.ts` (run via `npm run test:tools`, 90 tests, 7 files, all pass):
   - `keeps icon names the compiled library writes with escaped quotes` — `name=\"menu-deep\"` is kept; `reports a missing icon name written with escaped quotes` — unknown escaped name fails.
   - `keeps both literal names of a ternary in [name]` — `'chevron-up'`/`'chevron-down'` and `'trash'`/`'eye-off'` kept; `reports a missing literal name inside a [name] binding`.
   - `keeps every variant of a fixed part plus a variable, in both forms` — `'chevron-' + side`, `` `chevron-${side}` `` and `side + '-off'` bring their variants; `does not take a bare ti- prefix as a fixed part, and only icon names bring variants` — `'ti-' + side` brings < 1000 symbols (not the ~5525 sprite) and `[name]="'device-' + row.field"` on `<input>` brings no device icons.
   - `fails on a scanned icon name missing from the sprite and writes nothing` — unknown application name is reported missing.
2. Library names: generated sprite with an empty application scan from the built package (`dist/lib`, 1.7.3-14 build): 96 literal `<ngx-decaf-icon>` names in `dist/lib/fesm2022/*.mjs`, 0 missing from the generated sprite (335 symbols).
3. Release: out of scope for this task (no publish). After a release the harness raises the version, deletes `src/frontend/icons-sprites.keep.txt` and drops `--keep` from `icons:sprite` and its test — outside this repository, pending.

Icons found by `scanLibrary` on the built package (`dist/lib`): before **315**, after **335** (`tabler-menu-deep` now kept). The ticket recorded 316 → 336 on the installed 1.7.3-14; the one-icon difference is the local build state, the same 20 names are recovered.

Text search for fixed-part names repeated: none in `src` today (the only concatenation is `'ti-' + (items.length ? 'trash' : 'eye-off')`, covered by the literal rule).

## Gate output

```
npm run test:tools
 Test Files  7 passed (7)
      Tests  90 passed (90)

rtk proxy npm run lint
Linting "for-angular"...
All files pass linting.
```

`src/environments/environment.ts` was already modified in the working tree and was left untouched.

STATUS: DONE

## ROUND2

Review round 1 findings (`workdocs/ai/specs/icons-escaped-names/REVIEW.md`) fixed in `tools/src/cli/icons.ts`, with regression tests in `tools/tests/cli.spec.ts`.

- High (comparison operands recorded as icon names): the `[name]` binding is now tokenized and parsed (`tokenizeExpression`, `parseBindingAlternatives`). Conditions of `? :`, `&&`, `||` and `??` are discarded; a term with a comparison operator (`===`, `!==`, `==`, `!=`, `<`, `>`, `<=`, `>=`) yields no name. `[name]="mode === 'dark' ? 'moon' : 'sun'"` keeps `moon` and `sun` and never reports `dark`; `'alarm-' + (kind === 'solid' ? 'fill' : 'off')` keeps `alarm-off` and reports nothing (`tabler-alarm-fill` is not in the sprite). Also conservative: only a plain `name="..."` attribute and a binding that is a single literal (`[name]="'home'"`) report a missing icon; names from longer bindings only add the icons that exist, so a false "missing icon" cannot fail an application build. Documented in `tools/README.md`. Test: `does not take a comparison operand inside [name] for an icon name`, `ignores an unknown literal inside a ternary [name] binding instead of failing`, `reports a missing single literal name in a [name] binding`.
- Medium (blanket unescape broke escaped apostrophes): the global `text.replace(/\\(["'])/g, '$1')` is gone. `readTagAttributes` reads the tag with quote awareness, accepting an escaped quote (`\"`) as the attribute delimiter only at the attribute boundary; string literals inside the binding keep their escapes (`tokenizeExpression` decodes `\'` inside the string, so `'don\'t'` stays one value). Test: `keeps an escaped apostrophe inside a [name] binding from splitting the literal`.
- Medium (`>` ended the tag): tags are no longer matched with `<ngx-decaf-icon\b[^>]*>`; `readTagAttributes` scans attributes until an unquoted `>`, so a `>` or `>=` inside a quoted binding is read whole. Test: `reads a [name] binding that contains a > comparison` (`'alarm-' + (items.length > 0 ? 'plus' : 'minus')` brings `alarm-plus` and `alarm-minus`).
- Low (fixed part only as whole-expression prefix/suffix): the parser expands ternary branches and parenthesized sub-expressions, so `open ? 'alarm-' + side : 'home'` and `('alarm-' + side)` bring the `alarm-*` variants. Tests: `keeps variants of a fixed part inside a ternary and inside parentheses`.
- Low (unknown fixed part silent): a fixed part that matches zero known icons is reported missing (`tabler-chevorn-*` in the failure case). Test: `reports a fixed part that matches no sprite icon`.
- Low (`home-` silently ignored): a plain `name="..."` attribute uses its own looser check (`PLAIN_NAME`), so `name="home-"` is reported missing again while binding fragments keep the strict whole-name check. Test: `reports a plain name with a trailing hyphen as missing`.
- Low (tests only happy forms): all above cases added; `tools/tests/cli.spec.ts` has 36 tests (97 total across 7 files).

Compiled-template note: attribute values in the built `.mjs` carry `\n`/`\t`/`\r` escapes outside the strings; the tokenizer treats them as whitespace so a literal next to a compiled newline is not taken for a fixed part followed by a variable.

Icons found by `scanLibrary` on the built package: 334 after round 2. The earlier 335 included `tabler-location`, a false positive from `aria-current=\"location\"` in a compiled template that the blanket unescape turned into a quoted token; without the blanket unescape it is no longer kept. Baseline was 315, so the fix still recovers the 20 missing names (all eight hand-listed ones included).

## Gate output (ROUND2)

```
npm run test:tools
 Test Files  7 passed (7)
      Tests  97 passed (97)

rtk proxy npm run lint
Linting "for-angular"...
All files pass linting.
```

STATUS: DONE ROUND2

## ROUND3

Review round 2 findings (`workdocs/ai/specs/icons-escaped-names/REVIEW.md`, ROUND2 section) fixed in `tools/src/cli/icons.ts`, with regression tests in `tools/tests/cli.spec.ts`.

- High (call arguments and index keys taken for fixed parts): the binding parser builds parts only around a real `+` concatenation, a template `${}` or a parenthesized sub-expression. A call's arguments and an `[...]` index key are skipped whole (`skipBalanced`) and count as an opaque variable, so their literals are never names nor fixed parts: `resolveIcon('nope')` and `icons[row['type']]` exit 0; `resolveIcon('home')` adds only `home` (no `smart-home`/`brand-google-home`); `iconFor(open ? 'folder' : 'closed')` adds no `*-closed` icons. Test: `treats call arguments and index keys as opaque, not as fixed parts or literals`.
- Low (ternary branch literal no longer reported): a complete literal alternative (no variable part) is a whole icon name and is reported missing again: `[name]="open ? 'chevron-up' : 'nope-nope'"` exits 1 with `tabler-nope-nope`. A name built from concatenated literals (`'alarm-' + (kind === 'solid' ? 'fill' : 'off')`, where `alarm-fill` does not exist) still only adds the icons that exist, so the round 1 test stays green. Test: `reports a missing literal name inside a ternary [name] binding`. `tools/README.md` updated.
- Low (missing fixed-part message): now reads `prefix pattern "tabler-chevorn-*" from a [name] binding` (or `suffix`/`prefix/suffix pattern "..." from a [name] binding`). Test asserts the wording (`reports a fixed part that matches no sprite icon`).

`tools/tests/cli.spec.ts` has 37 tests (98 total across 7 files). `scanLibrary` on the built package: 334 icons (`tabler-menu-deep` kept).

## Gate output (ROUND3)

```
npm run test:tools
 Test Files  7 passed (7)
      Tests  98 passed (98)

rtk proxy npm run lint
Linting "for-angular"...
All files pass linting.
```

STATUS: DONE ROUND3
