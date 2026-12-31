# Review: for-angular release candidate (merge 899, virtual-for offset, ui-decorators adoption)

Date: 2026-12-31
Repository: `/home/demerson/development/pdm/decaf/decaf-ts/for-angular` (branch `DECAF-26_newForAngular`)
Reviewer: code-reviewer skill, read-only on sources (only this file written and committed).

Scope:

1. Merge commit `b7413ac2` (`origin/DECAF-899_improvements`, parents `2ae56187` + `6eca2c39`) — conflict
   resolutions and lost changes from either parent. Implementer report: `workdocs/ai/specs/merge-899/REPORT.md`.
2. `fdeea4fc` + `1e3f354c` — `dcfVirtualFor` slot offset measured after paint (never reviewed before).
3. `8b2944b7` — adoption of `@decaf-ts/ui-decorators@1.8.3-2` (installed). Implementer report:
   `workdocs/ai/specs/adopt-uidecorators/REPORT.md`.

---

## Findings

### High

#### H1 — Public TypeScript members renamed on two exported components (8b2944b7)

- `DcfFieldsetComponent`: signal `repository` renamed to `boundRepository` — `src/lib/components/fieldset/fieldset.component.ts:395`.
- `DcfModelBuilderComponent`: input signal `preview` renamed to `previewEnabled` — `src/builders/model/model-builder.component.ts:193-194`.

Angular consumption is unchanged and proven by the built typings:

- `dist/lib/types/decaf-ts-for-angular.d.ts:15216`: `"boundRepository": { "alias": "repository" }`, output `repositoryChange`.
- `dist/lib/types/decaf-ts-for-angular-builders.d.ts:2318`: `"previewEnabled": { "alias": "preview" }`.
- Templates, `setInput('repository'|'preview')` and stories keep working.

Programmatic TypeScript access breaks silently instead of failing to compile, because the names now
resolve to members of the package base class `DecafComponent`
(`node_modules/@decaf-ts/ui-decorators/lib/esm/ui/DecafComponent.js:173-177,210`;
`lib/types/ui/DecafComponent.d.mts:309-310,329`):

- `fieldset.repository` now returns the base accessor's `_repository` (`undefined` unless set by the
  base setter); `fieldset.repository()` throws `TypeError: fieldset.repository is not a function`.
  Before it returned the bound repository value (`this.repository()` was the signal).
- `builder.preview()` now calls `DecafComponent.preview(...args)` which returns `Promise<void>` — a
  **truthy** value — instead of the boolean. `if (builder.preview())` always takes the true branch;
  no error is thrown. The previous member was `override readonly preview = input<boolean>(true)`.

The rename itself is forced by the package base (a class field cannot override the base `repository`
accessor or the `preview` method), so it is not a wrong resolution, but it is a breaking consumer API
change in a release candidate and the report calls it only "the TS member `.preview()` (only used
internally) changes". Required: record the break in the release notes and in both component READMEs
(`boundRepository()` / `previewEnabled()` for programmatic reads; input bindings `[repository]` and
`[preview]` unchanged). If a compatibility shim is wanted for `preview`, note that an `async` override
can never return a falsy boolean, so the only safe option is documentation.

### Medium

#### M1 — Merge duplicated the `camera` and `scanner` entry-point rows with conflicting versions

Proof:

```text
$ git show b7413ac2:workdocs/4-Description.md | grep -n 'for-angular/\(camera\|scanner\)'
31:| `@decaf-ts/for-angular/camera` | none | [camera/README.md](./camera/README.md) |
32:| `@decaf-ts/for-angular/scanner` | ... `@zxing/browser@^0.1.5` (not declared by this package: install them yourself) | ...
37:| `@decaf-ts/for-angular/camera` | none | [camera/README.md](./camera/README.md) |
38:| `@decaf-ts/for-angular/scanner` | ... `@zxing/browser@^0.1.4` (not declared as package peers; install in apps that import `/scanner`) | ...

$ git show b7413ac2:README.md | grep -n 'for-angular/\(camera\|scanner\)'
70,71 (^0.1.5) and 76,77 (^0.1.4)
```

Both parents added the same two rows at different positions in the table (P1 `2ae56187` after
`calendar`, rows 30-31; P2 `6eca2c39` after `storyboard`, rows 35-36), so git auto-merged both copies.
The two `scanner` rows contradict each other on `@zxing/browser` (`^0.1.5` vs `^0.1.4`).
`package.json:367` declares `@zxing/browser` `^0.1.5` (devDependencies; no peer/optional entry, both
rows agree it is not a package peer).

Fix: keep one pair in `workdocs/4-Description.md` (the `^0.1.5` row) and regenerate `README.md` from
the workdocs sources. `README.md` is generated, so the source edit is `workdocs/4-Description.md`.

### Low

#### L1 — Duplicated `escapeHtml` left in the library that the package now exports

`src/lib/shared/helpers.ts:938-942` implements the same five-character escape map as
`@decaf-ts/ui-decorators`' `escapeHtml` (`node_modules/@decaf-ts/ui-decorators/lib/esm/ui/utils.js`;
exported from the package root — runtime check: `typeof escapeHtml === 'function'`). Call sites:
`src/lib/components/empty-state/empty-state.component.ts:137`, `src/lib/components/list/list.component.ts:411`,
`src/lib/components/file-upload/file-upload.component.ts:818` (plus its private wrapper at `:851-852`).
Semantic difference on falsy input: the package returns the value as-is (`if (!value) return value`),
the local helper coerces (`` `${value}` ``), so `undefined`/`null` become `'undefined'`/`'null'` locally.
All current callers pass strings, so behavior is equal today. The adoption goal was "no duplicated code
left that the package already exports"; replace the local helper and the private wrapper with the
package export.

#### L2 — `parseValueByType` now also escapes `"` and `'` before validation

`src/lib/shared/ValidatorFactory.ts:56` now calls the package parser. The package `escapeHtml` escapes
`"` → `&quot;` and `'` → `&#39;` in addition to `&`, `<`, `>` (the deleted local copy escaped only
`&<>`, `git show 8b2944b7^:src/lib/engine/uidecorators/utils.ts:113-121`). `ValidatorFactory.getFieldValue`
feeds the parsed value into the validators (`ValidatorFactory.ts:140-151`), so `minlength`,
`maxlength` and pattern validators now count the escaped length for strings holding quotes
(`it's` validates as `it&#39;s`, 8 characters). Stricter output encoding, no injection path introduced;
note it in the release notes. Also an improvement: a date-only `yyyy-MM-dd` without `format` now
parses as local midnight (`parseLocalDateValue`), fixing the UTC day shift of `new Date(value)`.

---

## Verified — no findings

### 1. Merge `b7413ac2` (base `8f89cebb`, parents `2ae56187` / `6eca2c39`)

- 110 files changed only by P1: merge equals P1 for every one (`git diff --quiet P1 M -- <file>` on all).
- 393 files changed only by P2: merge equals P2 for every one except `src/environments/environment.ts`
  (P2 `env: 'production'`, merge `env: 'localhost'`). Expected: the file header marks it generated by
  `bin/patch-env.mjs`; base and P1 both carry `localhost`; `patch-env:local` is the repository default.
  Documented in the merge report.
- 8 files changed by both parents:
  - `workdocs/99-Footer.md`, `workdocs/graph/engine-capabilities.md`: P1 and P2 changes identical;
    merge equals either.
  - `workdocs/graph/node-io-panel.md`: P1 is a superset of P2 (P1 adds the Representations paragraph
    and the `/diagrams` import path; P2 only the import path). Merge equals P1; nothing lost.
  - `src/lib/components/form-elements/folder-input/folder-input.component.spec.ts`: merge carries P1's
    `120000` timeout and the `keeps the deprecated skeletonIcon and skeletonBar slots` test, and P2's
    `vi.waitFor` folderBadge wrapper; both sides' edits present, none dropped.
  - `README.md`, `workdocs/4-Description.md`, `workdocs/5-HowToUse.md`: merge keeps P2's
    ascii/ascii-kit/ascii-core rows and text, the `1.7.2` header, apex family and `VirtualDataset`
    text, and P1's visibility text, kanban/scrum/gantt/cron-selector rows and fixed relative links.
    Only defect is the duplicated rows in M1.
- `src/assets/core.css`: regenerated, not hand-merged. Re-ran `npm run check:lib-css`:
  `ok src/assets/core.css`, `ok src/assets/tailwind.consumer.css`, `ok src/assets/tailwind.theme.css`,
  `All committed generated CSS matches its sources.`
- No conflict markers in the merge tree (`git grep -nE '^(<{7}|={7}|>{7})( |$)' b7413ac2` on tracked
  sources: 0 matches).
- `workdocs/ai/specs/merge-899/REPORT.md` matches these observations. The app-build warning
  `gantt.component.scss exceeded maximum budget` originates from P2 unchanged by the merge.

### 2. `fdeea4fc` + `1e3f354c` — virtual-for deferred slot offset

- Scroll path no longer reads geometry: `syncScroll` (`src/lib/directives/virtual-for/virtual-for.directive.ts:515-521`)
  reads `scroller.scrollTop` and the cached `slotsOffset`, updates the signal and calls
  `scheduleSlotsOffset`.
- `scheduleSlotsOffset` (`:529-547`): one pending measure at a time, `requestAnimationFrame` +
  `setTimeout(0)` (or `setTimeout` fallback), `destroyed` guard, re-reads the scroller, updates the
  `scrollTop` signal only when the measured offset changed.
- `scrollTo` (`:249-258`) still measures synchronously before writing `scrollTop`.
- `refreshViewport` (`:555-562`) runs at `selectScroller` (`:491`), on the window `resize` listener
  (`:486-489`) and from the `ResizeObserver` viewport report (`:648-650`); never inside the scroll
  handler.
- Spec covers the new contract: `virtual-for.directive.spec.ts:656-706` asserts zero
  `getBoundingClientRect`/`clientHeight` reads inside the scroll handler and the after-paint refresh;
  `:708-718` asserts the synchronous `scrollTo` measure. The adapted viewport test (`:361`) fires
  `resize`, which is the documented trigger now — not a loosened assertion.
- Non-blocking nits: on first mount the window is computed with `slotsOffset = 0` until the rAF
  measure corrects it (one-frame transient when the list is mounted already scrolled below content
  above it); without `ResizeObserver`, a scroller-only height change updates the viewport on the next
  window `resize` only (documented in the README, `1e3f354c` matches the implementation).

### 3. `8b2944b7` — `@decaf-ts/ui-decorators@1.8.3-2` adoption

- Installed `@decaf-ts/ui-decorators` is `1.8.3-2`; `package.json` raises both ranges to `^1.8.3-2`.
- Metadata keys match the deleted local copies: package `RouteKeys` `{REFLECT:'ui',ROUTES:'uiroutes',PAGE:'uipage',GUARD:'uiguard'}`,
  `RouteActivationHandlerKeys`, `ActionRoles` (now includes `close`, closing the old temporary local
  copy), `DEFAULT_INHERIT_KEYS` — compared with `git show 8b2944b7^:src/lib/engine/uidecorators/constants.ts`.
  Package decorators write through `getUIAttributeKey(prop, key)` and package readers read through
  `Metadata.key(RouteKeys.REFLECT, DecorationKeys.PROPERTIES, prop)` — same keys as the deleted wrappers
  (`node_modules/@decaf-ts/ui-decorators/lib/esm/ui/routes/decorators.js`, `readers.js`). Contract spec
  `src/lib/engine/contract/uidecorators-package-adoption-contract.spec.ts` covers both directions
  (package decorators read by local readers/`toAngularRoutes`, local decorators read by package readers).
- `resolveEvent` / `resolveHandler` / `writeRegistry` / `runRenderHooks` from the package are equivalent
  to the deleted local implementations (`DecafComponent.js:17-93` vs
  `git show 8b2944b7^:src/lib/engine/uidecorators/DecafComponent.ts:40-114`), including the async
  class-factory resolution.
- Model readers delegate to the package `Model.uiModelOf/uiListModelOf/uiPropertiesOf/uiDecorationOf`
  statics (`node_modules/@decaf-ts/ui-decorators/lib/esm/model/overrides.js:52-107`), same metadata keys
  as the former direct reads; the `?? []` / `?? {}` fallbacks preserve the old behavior.
- `parseValueByType` former call sites: only `ValidatorFactory` (`src/lib/shared/ValidatorFactory.ts:56`).
  Package `month` (`YYYY-MM` → `Date`), `week`, `time` and blank-value throw behavior match the old
  local parser; blank strings are still caught into `undefined` (`ValidatorFactory.ts:57-63`). Quote
  escaping change listed as L2.
- No leftover imports of the deleted modules (`uidecorators/constants`, `uidecorators/DecafComponent`,
  `uidecorators/utils`): `git grep` over `src/`, `tests/`, `tools/` empty.
- Public export surface of `engine/uidecorators/index.ts` keeps every old name (`ActionRoles`,
  `DEFAULT_INHERIT_KEYS`, `DecafComponent`, `parseValueByType`, `resolveEvent`, `resolveHandler`,
  `RouteActivationHandlerKeys`, `RouteKeys`, `runRenderHooks`, `writeRegistry`, `CallbackRegistry`,
  `CallbackRegistrySource`, the decorators, interfaces, readers and types). `IUiPageConfig` keeps all
  old keys (package interface has the same key set; the local override keeps the Angular-narrowed
  `views`/`list`/`crud` and `UiPageProps`; the package view's `model?: unknown` is wider, no narrowing
  lost). `public-apis.ts` and `engine/index.ts` untouched in the commit.
- Remaining duplicate of a package export: L1 (`escapeHtml`).
- Base-class adaptations: `OperationKeys` property override, `location`/`repository` overrides and
  `boundRepository`/`previewEnabled` are all needed by the package `DecafComponent` members
  (`DecafComponent.js:159,169,171,173-177,210`); `override props/initialized/borders/enableDarkMode/
  isDarkMode/handlers/events/route` in `base.directive.ts:241,297,334,362,369,376,383,397` still match
  the base declarations.

---

## Gates re-run by the reviewer

- `npm run check:lib-css` -> PASS (3 generated assets match their sources).

No other gate re-run: the implementer reports lint, `test:fast`, `build:lib`, `build:prod` and `docs`
passing, and no finding above needs a test run to prove (all proofs are static or by `git`).

---

## Verdict

CHANGES REQUESTED

Required before the release:

1. M1 — dedupe the `camera`/`scanner` rows in `workdocs/4-Description.md` (keep `^0.1.5`) and
   regenerate `README.md`.
2. H1 — document the renamed programmatic members (`boundRepository()`, `previewEnabled()`) as a
   breaking change in the release notes and in both component READMEs; the `preview()` resolution to
   the base truthy `Promise<void>` is the dangerous part.
3. L1 — replace the local `escapeHtml` duplicate (`src/lib/shared/helpers.ts` and the file-upload
   private wrapper) with the package export; L2 goes into the release notes.

STATUS: DONE

---

## Round 2 — fix round 1 (`b128c7ab`)

Scope: only the fix commit after the round 1 review, `b128c7ab`
(`DECAF-26 fix(engine): address review round 1 of ui-decorators adoption`), 7 files:
`README.md`, `src/builders/model/README.md`, `src/lib/components/fieldset/README.md`,
`src/lib/components/file-upload/file-upload.component.ts`, `src/lib/shared/helpers.ts`,
`workdocs/4-Description.md`, `workdocs/ai/specs/adopt-uidecorators/REPORT.md`. Its fix narrative is
the "Fix round 1 (REVIEW.md)" section of the report.

### M1 — duplicated `camera`/`scanner` rows (medium) — FIXED

- `workdocs/4-Description.md`: the second pair (`@zxing/browser@^0.1.4`, former lines 37-38) is
  removed; one pair stays at `:31-32` with `@zxing/browser@^0.1.5`, matching `package.json:367`.
- `README.md` regenerated: diff is the same 2 removed rows; one pair stays at `:70-71`
  (`@zxing/browser@^0.1.5`), no other drift in the generated file.
- `workdocs/5-HowToUse.md` has no such rows; no duplicate remains in any of the three files.

### H1 — renamed public TS members (high) — ADDRESSED as required (documentation)

- `src/builders/model/README.md:53-61`: new "Breaking change — programmatic access" block: input
  member `preview` → `previewEnabled`, binding `[preview]`/`setInput('preview', false)` unchanged,
  read `builder.previewEnabled()`, inherited `DecafComponent.preview()` returns a truthy
  `Promise<void>` so `if (builder.preview())` is always true, no shim possible.
- `src/lib/components/fieldset/README.md:41-48`: new block: signal member `repository` →
  `boundRepository`, binding `[repository]`/`setInput('repository', repo)` unchanged, read
  `fieldset.boundRepository()`, inherited `repository` accessor returns `undefined`, calling
  `fieldset.repository()` throws `TypeError`.
- `workdocs/ai/specs/adopt-uidecorators/REPORT.md` "Fix round 1 → Release notes" carries both
  breaking entries (and the L2 behavior note).
- No code change, as agreed in round 1 (an `async` override cannot return a falsy boolean); the
  built typings touched in round 1 are unchanged by this commit.

### L1 — duplicated `escapeHtml` (low) — FIXED

- `src/lib/shared/helpers.ts:24` imports `escapeHtml as packageEscapeHtml` from
  `@decaf-ts/ui-decorators`; `:939-941` is `return packageEscapeHtml(\`${value}\`)`; the local regex
  map is gone.
- Package signature `escapeHtml(value: string): string`
  (`node_modules/@decaf-ts/ui-decorators/lib/types/ui/utils.d.mts:57`); the `${value}` coercion keeps
  the former behavior on falsy/odd inputs: `''` → `''` (package returns falsy as-is), `null` →
  `'null'`, `undefined` → `'undefined'`, `0` → `'0'`, `{}` → `'[object Object]'`; the five-character
  map (`& < > " '`) is identical to the deleted local one.
- `src/lib/components/file-upload/file-upload.component.ts`: private `escapeHtml` wrapper removed;
  `:818` calls the imported helper; no `this.escapeHtml` call remains. The other callers
  (`empty-state.component.ts:137`, `list.component.ts:411`) are untouched and reach the same helper.
- `escapeHtml` keeps its name, `(value: unknown) => string` signature and export path.

### L2 — quote escaping in `parseValueByType` (low) — DOCUMENTED

Release-note entry present in `REPORT.md` "Fix round 1 → Release notes" (escaped length for
`minlength`/`maxlength`/pattern on strings with quotes; date-only local-midnight improvement). No code
change intended or needed.

### Regression check

- The commit touches only the 7 files above; no library source change other than
  `helpers.ts` and `file-upload.component.ts` (both limited to L1), no dependency, no public export
  change.
- Affected specs re-run by the reviewer:
  `npm run test:fast -- --include='lib/shared/helpers.spec.ts' --include='lib/security-probes/*.spec.ts' --include='lib/components/file-upload/file-upload.component.spec.ts'`
  -> `Test Files 7 passed (7); Tests 98 passed (98)`.
- No new findings.

### Verdict

APPROVED

ROUND2: DONE
