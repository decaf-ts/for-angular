# Review: TICKET-01-01-2027-01 fix (decaf angular icons)

Date: 2027-01-01. Reviewer: independent clean-context review of commit `a8a8b70b`
(`tools/src/cli/icons.ts`, `tools/src/cli/cli-module.ts`, `tools/README.md`, `tools/tests/cli.spec.ts`).
The change was already committed, not staged; the commit diff was reviewed instead of `git diff --cached`.

## Findings

### High

- `tools/src/cli/icons.ts:118-122` — `recordBinding` treats EVERY quoted literal inside a `[name]` binding
  as an icon name in strict mode, including literals that are comparison operands. An application that
  writes a normal expression fails its icon build with a false "missing icon".
  Failure case: `<ngx-decaf-icon [name]="mode === 'dark' ? 'moon' : 'sun'" />` →
  `icon names missing from the Tabler sprite: tabler-dark`.
  Also `<ngx-decaf-icon [name]="'alarm-' + (kind === 'solid' ? 'fill' : 'off')" />` →
  `missing: tabler-fill, tabler-off, tabler-solid`. Verified with the built `dist/lib/tools/src/cli/icons.js`.
  Fix: drop literals that are comparison operands (`===`, `!==`, `==`, `!=` on either side) before
  recording, and add a regression test for a comparison literal inside `[name]`.

### Medium

- `tools/src/cli/icons.ts:88` — the blanket unescape `text.replace(/\\(["'])/g, '$1')` also rewrites
  escaped quotes inside JS/TS string values, splitting a literal and producing a false missing icon.
  Failure case: `<ngx-decaf-icon [name]="label === 'don\'t' ? 'home' : 'x'" />` becomes `'don't'`,
  the literal loop reads `don`, and the build fails with `missing: tabler-don`. Verified.
  Fix: unescape only the compiled-template form (escaped double/single quotes used as HTML attribute
  delimiters), or isolate bindings before unescaping; add a test with an escaped apostrophe.

- `tools/src/cli/icons.ts:154` (with `:88`) — the tag matcher `<ngx-decaf-icon\b[^>]*>` still stops at the
  first `>`, so a `>` (or `>=`) inside a `[name]` binding truncates the tag and the bound regex at
  `:162` never matches. Literal names happen to survive through the non-strict quoted-token pass at
  `:168`, but fixed-part variants and missing-name reports are silently lost.
  Failure case: `<ngx-decaf-icon [name]="'alarm-' + (items.length > 0 ? 'plus' : 'minus')" />` adds
  0 `tabler-alarm-*` variants with no error; `<ngx-decaf-icon [name]="items.length > 0 ? 'nope-nope' : 'x'">`
  exits 0. Verified.
  Fix: tag boundary outside quotes (e.g. scan attributes with quote awareness) and add a `>` binding test.

### Low

- `tools/src/cli/icons.ts:132-139` — a fixed part plus variable is only recognized when the literal is the
  start of the whole expression followed by `+`, or the end after `+`. A ternary or parentheses silently
  brings nothing.
  Failure cases: `[name]="open ? 'alarm-' + side : 'home'"` → 0 variants; `[name]="('alarm-' + side)"` → 0
  variants. Verified against the baseline library set (simple `'alarm-' + side` adds 6). The template
  literal form works inside a ternary (`:124-131`), so the concat form is inconsistent with it.
  Fix: extract the leading/trailing literal around `+` from the concatenation operands, or document the
  limitation in `tools/README.md`.

- `tools/src/cli/icons.ts:101-116` — `recordVariants` silently adds nothing when the fixed part matches no
  known icon, so a typo produces a runtime empty icon with a green build.
  Failure case: `[name]="'chevorn-' + side"` → exit 0, no icons, no warning. Verified.
  Fix: report a fixed part that matches zero known ids, or add a test pinning the chosen behavior.

- `tools/src/cli/icons.ts:83` — `LITERAL_NAME` now rejects a trailing hyphen, so a plain
  `<ngx-decaf-icon name="home-" />` is ignored silently instead of reported missing (the old regex
  accepted it). Intentional for fixed parts, but the change is undocumented and untested.

- `tools/tests/cli.spec.ts` — the new tests cover only the happy forms. Missing cases for the High and
  Medium findings above: comparison literal in `[name]`, escaped apostrophe, `>` inside a binding,
  ternary/parenthesized concat, unknown fixed part.

## Checks performed

- Ticket "Done when":
  - `tools/tests/cli.spec.ts` covers escaped `name=\"menu-deep\"` kept, ternary literals kept, fixed-part
    variants in concat/template/suffix form, bare `ti-` not a fixed part, unknown app name reported
    missing, `--keep` rejected. `npm run test:tools`: 7 files, 90 tests pass.
  - Built library: independent scan of `dist/lib/fesm2022/*.mjs` (505 `<ngx-decaf-icon>` tags after
    unescape) found 77 distinct literal/binding names, 0 missing from the generated sprite (library
    baseline 335 symbols); 0 bindings truncated by `>` in the built files. Note: the report says "96
    literal names"; the difference is occurrence vs distinct counting, not a coverage gap.
  - Release step is outside this repository and pending, as the report states.
- `--keep` removal: no other reference in the repository except the new rejection test and the
  unrelated `--keep` flag of `tests/package/clean-consumer-builds.cjs`; `readKeepFile` gone from
  `tools/src/cli/icons.ts`; `tools/README.md` and `src/lib/components/icon/README.md` carry no keep text;
  `npm run build:tools` (inside `test:tools`) compiles and renames `cli-module.cjs` cleanly.
- `rtk proxy npm run lint`: all files pass.

CHANGES REQUESTED

## ROUND2

Reviewed the staged incremental diff after `a8a8b70b` (`tools/src/cli/icons.ts`, `tools/tests/cli.spec.ts`,
`tools/README.md`). Round 1 findings verified with the rebuilt `dist/lib/tools/src/cli/icons.js`:

- High (comparison operands): fixed. `mode === 'dark' ? 'moon' : 'sun'` keeps moon/sun with no `tabler-dark`;
  `'alarm-' + (kind === 'solid' ? 'fill' : 'off')` keeps `alarm-off` and reports nothing.
- Medium (escaped apostrophe): fixed. `label === 'don\'t' ? 'home' : 'x'` exits 0, no `tabler-don`.
- Medium (`>` ended the tag): fixed. `'alarm-' + (items.length > 0 ? 'plus' : 'minus')` brings both variants;
  `name="nope-nope"` after a `>`-containing attribute is still reported missing.
- Low (ternary/parenthesized concat): fixed. `open ? 'alarm-' + side : 'home'` and `('alarm-' + side)` both
  bring the 6 `alarm-*` variants.
- Low (unknown fixed part): now reported (`tabler-chevorn-*`); plain `name="home-"` reported missing again.
- Tests and gates: `npm run test:tools` 7 files / 97 tests pass; `rtk proxy npm run lint` clean. Library
  baseline 334 symbols, all eight hand-listed names present; 77 distinct literal/binding names from the
  built `fesm2022` files, 0 missing.

### Findings

#### High

- `tools/src/cli/icons.ts:227-267` (with `:401-437`) — the binding parser drops all punctuation except
  `+`, so a string literal that is a function-call argument or an index key sits next to a variable and
  is taken for the fixed suffix of an icon name; `recordVariants` (`:397-399`) then fails the build
  when no Tabler icon ends with that "suffix". This is the same build-breaking false-positive class
  round 1 removed for comparison operands.
  Failure cases (verified on the rebuilt CLI):
  - `<ngx-decaf-icon [name]="resolveIcon('nope')" />` → exit 1,
    `icon names missing from the Tabler sprite: tabler-*nope`.
  - `<ngx-decaf-icon [name]="icons[row['type']]" />` → exit 1, `tabler-*type`.
  - `<ngx-decaf-icon [name]="resolveIcon('home')" />` → adds `tabler-brand-google-home`,
    `tabler-smart-home` (every `*-home` icon) instead of just `home`;
    `[name]="iconFor(open ? 'folder' : 'closed')"` adds 4 `*-closed` icons.
  Fix: keep the `+` punctuation as a token and only build a fixed part around an actual `+`
  concatenation; treat `ident(` call arguments and `[...]` index keys as opaque variable operands
  (skip their balanced contents). Add a test for a call argument literal.

#### Low

- `tools/src/cli/icons.ts:427-436` (with `:403`) — only a binding that is a single literal is strict;
  an unknown literal in a ternary branch is now silently ignored. `[name]="open ? 'chevron-up' : 'nope-nope'"`
  exits 0 and the icon renders empty at runtime, which is the symptom the ticket fixes. The comparison
  operands are already excluded structurally, so a complete literal alternative (no variable part)
  could be reported missing again. README documents the conservative choice; acceptable if the tradeoff
  is intended, but it regressed the round 1 test `reports a missing literal name inside a [name] binding`.

- `tools/src/cli/icons.ts:398` — the missing message for a fixed part is `tabler-chevorn-*` /
  `tabler-*nope`, which reads like a wildcard id and not a pattern to fix in the source; a message naming
  the binding pattern (prefix/suffix) would be clearer.

CHANGES REQUESTED

## ROUND3

Reviewed commit `d1ece1b6` (`tools/src/cli/icons.ts`, `tools/tests/cli.spec.ts`, `tools/README.md`). Round 2
findings verified with the rebuilt `dist/lib/tools/src/cli/icons.js`:

- High (call arguments and index keys taken for fixed parts): fixed. `resolveIcon('nope')` and
  `icons[row['type']]` exit 0; `resolveIcon('home')` and `iconFor(open ? 'folder' : 'closed')` add no
  `*-home`/`*-closed` suffix icons; `getRow().icon`, `pick([cond ? 'home' : 'x'])` and arrow callbacks
  stay opaque.
- Low (unknown ternary literal): fixed. `open ? 'chevron-up' : 'nope-nope'` exits 1 with
  `tabler-nope-nope`; concatenated literals (`'alarm-' + 'fill'`) still only add icons that exist.
- Low (missing pattern message): fixed. `'chevorn-' + side` reports
  `prefix pattern "tabler-chevorn-*" from a [name] binding`.
- Round 1 behaviours re-checked: comparison operands, escaped apostrophe, `>` binding, ternary and
  parenthesized concat, plain `name="home-"`, escaped compiled names all behave as before.

Gates: `npm run test:tools` 7 files / 98 tests pass; `rtk proxy npm run lint` clean. Library baseline
334 symbols with all eight hand-listed names; 77 distinct literal/binding names from the built
`fesm2022` files, 0 missing.

No remaining findings. Ticket may move to `.history/` in the closing commit.

APPROVED
