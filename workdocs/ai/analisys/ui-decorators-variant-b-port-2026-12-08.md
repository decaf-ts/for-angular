# `@decaf-ts/ui-decorators` 1.4.0 & Variant-B Visibility Contract Port Analysis

**Date:** 2026-12-08  
**Target repo (read/write scope for this report):** [`saaskit/angular`](file:///home/demerson/development/saaskit/angular) (`@decaf-ts/ui-decorators` `^1.2.0` declared, `1.3.0` installed; local boolean `hidden` / `includeHidden` implementation in commit `0ac1e79b`)  
**Upstream reference (read-only):** [`decaf-ts/for-angular`](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular) (`master` `5630d6f0`, `v1.2.1`, `@decaf-ts/ui-decorators` `^1.4.0`)

---

## 1. `@decaf-ts/ui-decorators` 1.4.0 vs 1.3.0 Changes

Diffing the packed npm tarballs (`npm pack @decaf-ts/ui-decorators@1.3.0` vs `1.4.0` extracted in `/tmp/ui-dec-diff/{1.3.0,1.4.0}/package`) shows the **Contract v2 ("Variant-B")** visibility model:

### 1.1 New Contract Constants Module (`ui/visibility-contract`)
- Re-exported by `lib/types/ui/index.d.mts:8` and `lib/types/index.d.mts` from `lib/types/ui/visibility-contract.d.mts`:
  - `UI_VISIBILITY_CONTRACT_VERSION = 2` (`lib/types/ui/visibility-contract.d.mts:21`)
  - `UI_VISIBILITY_CONTRACT_FIXTURE_PATH = "tests/contract/ui-visibility.contract.json"` (`lib/types/ui/visibility-contract.d.mts:33`)
  - `UI_VISIBILITY_CONTRACT_FIXTURE_HASH = "bef0e841da35458304d10e079337d0846874ef480c5bc6e7a9d0290fdc10b806"` (`lib/types/ui/visibility-contract.d.mts:44`)

> [!WARNING]
> **Critical npm packaging gap in `@decaf-ts/ui-decorators@1.4.0`:** `package.json:85-89` of the published `1.4.0` tarball sets `"files": ["lib", "dist", "workdocs/assets/slogans.json"]` and **omits `tests/contract`**. Consequently, `tests/contract/ui-visibility.contract.json` does **not** exist in the published `1.4.0` tarball. Upstream's own `scripts/ui-visibility-contract-compat.mjs:536-540,674-684` explicitly fails when `"tests/contract"` is missing from the tarball.

### 1.2 Type Changes (`lib/types/ui/types.d.mts`)
- Added `UIVisibilityProps` (`types.d.mts:86-95`): `{ hidden: boolean }` — the single authoritative visibility payload read by UI consumers.
- Added `ResolvedFieldDefinition<T = void> extends FieldDefinition<T>` (`types.d.mts:68-72`): guarantees `props: T & FieldProperties & { visibility: UIVisibilityProps }`.
- `FieldProperties.visibility?: UIVisibilityProps` (`types.d.mts:144`).
- `FieldProperties.hidden` widened to `boolean | CrudOperationKeys[] | string | ((ctx: unknown) => boolean)` and marked `@deprecated` authored metadata (`types.d.mts:110,134`).
- `FieldDefinition.hideSatisfied` (`types.d.mts:41-51`) and `FieldProperties.hideSatisfied` (`types.d.mts:146-153`) marked `@deprecated` transitional mirrors of `!props.visibility.hidden` (removal scheduled for contract v3).

### 1.3 Resolution Functions (`lib/types/ui/visibility.d.mts`, `lib/esm/ui/visibility.js`)
- `resolveAuthoredHidden(value, context): boolean` (`visibility.js:154-177`): evaluates authored `props.hidden` once:
  - `true` -> `true`; falsy -> `false`;
  - `Array.isArray(value)` -> `typeof context.operation === 'undefined' ? false : value.includes(context.operation)`;
  - `typeof value === 'string'` -> `value === context.operation`;
  - `typeof value === 'function'` -> calls `Boolean(value(context))` inside `try/catch`, returning `true` (assumed hidden) with `console.warn` on error;
  - anything else -> `false`.
- `resolveVisibilityProps(resolution, authoredHidden = false): UIVisibilityProps` (`visibility.js:193-195`): returns `{ hidden: !resolution.hideSatisfied || authoredHidden }`.

### 1.4 Engine Output Changes (`lib/types/ui/Rendering.d.mts`, `lib/esm/ui/Rendering.js`)
- Added `protected visibilityFor(resolution, authoredHidden, context): UIVisibilityProps` (`Rendering.js:223-225`).
- `toFieldDefinition(model, globalProps = {}, generateId = true): ResolvedFieldDefinition<T>` (`Rendering.js:276-546`):
  - **Class `renderSatisfied === false` stub** (`Rendering.js:287-299`): attaches `props.visibility = stubVisibility`, `props.hideSatisfied = !stubVisibility.hidden`, and `hideSatisfied = !stubVisibility.hidden`.
  - **`@uichild` branch** (`Rendering.js:404-411`): computes `resolvedHidden = hideDenied || childVisibility.hidden`, sets `childDefinition.props.visibility = { hidden: resolvedHidden }`, `props.hideSatisfied = !resolvedHidden`, `childDefinition.hideSatisfied = !resolvedHidden`. **Removed** `if (hideDenied) childDefinition.props.hidden = true;`.
  - **Property decorator loop** (`Rendering.js:439,486-490`): **removed** `if (dec.key === UIKeys.HIDDEN && hideDenied) break;` (so `@hidden`/`@hideOn` keeps its authored array verbatim on `props.hidden`), computes `elementVisibility = this.visibilityFor(fieldVisibility, childDefinition.props.hidden, visibilityContext)`, sets `childDefinition.props.visibility = elementVisibility`, `props.hideSatisfied = !elementVisibility.hidden`, `childDefinition.hideSatisfied = !elementVisibility.hidden`.
  - **Root result** (`Rendering.js:529-542`): computes `rootVisibility = this.visibilityFor(classVisibility, globalProps.hidden, visibilityContext)`, merges `visibility: rootVisibility` and `hideSatisfied: !rootVisibility.hidden` into `globalProps`/`result.props` and sets `result.hideSatisfied = !rootVisibility.hidden`. **Removed** `if (!classVisibility.hideSatisfied) result.props.hidden = true;`.

**Key behavioral delta vs 1.3.0:** Under 1.3.0, gates overwrote `props.hidden = true` when denied and left `props.hidden` as an array/function/undefined otherwise. Under 1.4.0, `props.hidden` is **never coerced** (e.g. `@hideOn('create')` leaves `props.hidden = ['create']` on every operation, `@hideFor(...)` leaves `props.hidden = undefined`), and the single authoritative decision always lives at `props.visibility.hidden` (`boolean`).

---

## 2. What Upstream Changed in `for-angular` for Variant-B

### 2.1 Pre-Variant-B Foundation (`1d806e00`, `9fcbd14a`, `b129f779`)
- `1d806e00` (SAA-2969): introduced Option B exclusion in `NgxRenderingEngine.ts` and `NgxFormService.ts` — hidden fields stayed rendered (`host.hidden = true` + `dcf-hidden`) but were excluded from form control registration, validation, and submit unless `includeHidden: true`, while keeping legacy `Array.isArray(hidden)` skip + `UPDATE` readonly-text coercion.
- `9fcbd14a` (SAA-3034): added `LayoutComponent.isHidden(child, operation)` evaluating the full `props.hidden` union (`boolean`, `string`, `string[]`, `function`) with `try/catch`.

### 2.2 Variant-B Consumer Migration (`a8bd313b`, `8a410922`, `860226bb`)
- **Manifest (`package.json`, `package-lock.json`):** bumped `@decaf-ts/ui-decorators` from `^1.2.0` to `^1.4.0`.
- **`NgxRenderingEngine.ts` (commit `a8bd313b`):**
  - Replaced `inputs?.['hidden'] === true || fieldDef.hideSatisfied === false` with `inputs?.['visibility']?.['hidden'] === true` (and `child.props?.['visibility']?.['hidden'] === true`).
  - **Removed** `const hiddenOn = Array.isArray(inputs?.hidden)...; if (hiddenOn.includes(...)) return ...` AND **removed** the `operation !== OperationKeys.CREATE && hiddenOn.includes(OperationKeys.CREATE)` readonly/text transformation (both at node level and child `readonly` computation).
  - Kept DOM creation for hidden nodes (`host.hidden = true; host.classList.add('dcf-hidden')`) when `inputs?.['visibility']?.['hidden'] === true`.
  - Added `private assertResolvedVisibility(fieldDef)` called in `getDecorators` and `render`: in `isDevelopmentMode()`, recursively walks `fieldDef` and throws `InternalError` if any definition/child lacks a boolean `props.visibility.hidden`.
- **`NgxFormService.ts` (`a8bd313b`):**
  - Updated `resolvesHidden(props, parentProps)` to return `props?.['visibility']?.['hidden'] === true || parentProps?.['visibility']?.['hidden'] === true` (unless `includeHidden === true`), ignoring authored `props.hidden`.
- **`LayoutComponent` (`src/lib/components/layout/layout.component.ts` & `.html` in `a8bd313b`):**
  - Changed `[class.dcf-hidden]="isHidden(child, operation)"` to `[class.dcf-hidden]="isHidden(child)"`.
  - Simplified `isHidden(child: KeyValue): boolean` to `return child?.['props']?.['visibility']?.['hidden'] === true;` (never evaluates authored `props.hidden` array/string/function).
- **`CrudFieldComponent` (`src/lib/components/crud-field/crud-field.component.ts` & `.html` in `a8bd313b`):**
  - Kept `@Input() override hidden: boolean | CrudOperationKeys[] = false;` untouched as authored metadata.
  - Added `@Input() visibility?: UIVisibilityProps;` and `get isHidden(): boolean { return this.visibility?.hidden === true; }`.
  - Bound `[hidden]="isHidden"` and `@if (!isHidden)` in `crud-field.component.html`.
  - Removed the `ngOnInit` mutation that rewrote `Array.isArray(this.hidden)` into `boolean`.
- **`FeatureFlagsPage` (`src/app/pages/feature-flags/feature-flags.page.ts` & `.spec.ts`, `tests/playwright/feature-flags.spec.ts` in `a8bd313b`):**
  - Updated `isHidden(child)` to `child?.props?.visibility?.hidden === true`, updated spec assertions to verify `props.visibility.hidden` and verbatim `props.hidden`.

### 2.3 Contract Compat Gate (`aae66b13`)
- Added `.github/workflows/visibility-contract-compat.yaml` (gated into `.github/workflows/publish-on-release.yaml`), `scripts/ui-decorators-parity.mjs`, `scripts/ui-visibility-contract-compat.mjs`, `tests/visibility-contract/jest.config.cjs`, `tests/visibility-contract/jest.compat.config.cjs`, `tests/visibility-contract/packed-package-proof.spec.ts`, and npm scripts (`test:visibility-contract`, `test:visibility-contract:compat`, `contract:parity`, `contract:compat`).

---

## 3. What the Contract Gate Asserts & Local Name Differences

### 3.1 Gate Scripts (`aae66b13`)
1. `scripts/ui-decorators-parity.mjs`:
   - Reads `package.json` `dependencies['@decaf-ts/ui-decorators']` range and verifies `semver.satisfies(expectedVersion, declaredRange)`.
   - In packed mode (`node_modules/@decaf-ts/ui-decorators`): runs `npm ls @decaf-ts/ui-decorators --all --json` and fails if `versions.size !== 1`, `resolvedVersion !== expectedVersion`, or any `invalid|missing|duplicate` problem exists.
   - Loads `<packageRoot>/lib/cjs/ui/visibility-contract.cjs`, asserts `UI_VISIBILITY_CONTRACT_VERSION === 2`, verifies `<packageRoot>/tests/contract/ui-visibility.contract.json` exists, matches `UI_VISIBILITY_CONTRACT_FIXTURE_HASH` (SHA-256), and has `fixture.contractVersion === 2`.
2. `scripts/ui-visibility-contract-compat.mjs`:
   - Supports `--mode workspace` (verifies `lib` symlink points outside `node_modules` into `ui-decorators/lib`) or `--mode packed` (packs `--ui-decorators`, temporarily replaces `node_modules/@decaf-ts/ui-decorators`, restores in `finally`).
   - Asserts `resolveAuthoredHidden`, `resolveVisibilityProps`, and `resolveVisibility` are exported functions.
   - Runs Jest (`jest --config tests/visibility-contract/jest.compat.config.cjs --runInBand` or `npm run test:visibility-contract`).

### 3.2 Contract Specs (`tests/visibility-contract/*.spec.ts`)
- `dependency-proof.spec.ts`: asserts workspace symlink resolution outside `node_modules`, `UI_VISIBILITY_CONTRACT_VERSION === 2`, fixture hash, resolution APIs, and `assertContractV2` rejection of stale 1.2/1.3.x objects.
- `packed-package-proof.spec.ts` (active when `UI_VISIBILITY_CONTRACT_MODE === 'packed'`): asserts package resolved inside `node_modules/@decaf-ts/ui-decorators/`, version matches `UI_VISIBILITY_CONTRACT_EXPECTED_VERSION`, contract v2 + fixture hash + resolution APIs.
- `layout-template.visibility.spec.ts`:
  - Mounts `LayoutComponent` with `rows = 1`, `cols = 1`, `children` carrying `{ visibility, hidden }`.
  - Queries `.dcf-grid-col` and asserts `.dcf-hidden` tracks `props.visibility.hidden === true` only (ignores `'true'`, `1`, `null`, `undefined`, authored `props.hidden` booleans/arrays/strings/mappers/throwing mappers).
  - Asserts authored `mapper` / `throwing` functions are **never called**, `component.isHidden(child)` never throws, and hidden columns **remain rendered with `ngx-decaf-icon`** without truncating subsequent columns.
- `contract-fixture.visibility.spec.ts`:
  - Loads `tests/contract/ui-visibility.contract.json` (13 contexts × 16 scenarios) and asserts SHA-256 == `UI_VISIBILITY_CONTRACT_FIXTURE_HASH` and `UI_VISIBILITY_CONTRACT_VERSION === 2`.
  - Exercises every `scenario × context`:
    - `NgxRenderingEngine.get().getDecorators(...)`: boolean `props.visibility.hidden` on root & every child, `hideSatisfied === !visibility.hidden`, `renderSatisfied !== false` matching `expected.rendered`, `props.visibility.hidden === expected.hidden`, authored `props.hidden` preserved verbatim (`@hidden` array, `@hideOn` array, `@hideFor`/`@showFor`/`@visibleIf` -> `undefined`).
    - `LayoutComponent`: feeds rendered rows into `LayoutComponent`, asserts `.dcf-grid-col` count == `rows.length`, `col.classList.contains('dcf-hidden') === expected.hidden`, and `!!col.querySelector('ngx-decaf-icon') === true` (hidden column is **rendered**, not omitted).
    - `NgxFormService.createFormFromChildren(...)` + `NgxFormService.getFormData(form)`: `form.get('field')` is `null` and `data` omits `'field'` when `!expected.rendered || expected.hidden`; control and key exist when visible; `includeHidden: true` restores a `classHidden` subtree.
    - `CrudFieldComponent`: binds `operation`, `visibility`, `hidden`; asserts `component.isHidden === expected.hidden`, `component.hidden === authoredHidden`, and `ion-input.hidden === expected.hidden` on CREATE/UPDATE.
    - `MapperOnceModel`: asserts `props.hidden` mapper runs **once** during `getDecorators` and is not re-run across multiple `LayoutComponent` `detectChanges()` cycles or `isHidden(...)`.

### 3.3 Symbol / Selector / API Differences in `saaskit/angular`

| Upstream (`for-angular`) | Local (`saaskit/angular`) | Local location & behavior difference |
| --- | --- | --- |
| `LayoutComponent` | [`DcfLayoutComponent`](file:///home/demerson/development/saaskit/angular/src/lib/components/layout/layout.component.ts#L52) | No `isHidden()` method; `buildRows()` ([L146-L231](file:///home/demerson/development/saaskit/angular/src/lib/components/layout/layout.component.ts#L146-L231)) filters out hidden children via `resolveDefinitionVisibility` unless `includeHidden` |
| `.dcf-grid-col` | `ngx-decaf-col` ([`DcfColComponent`](file:///home/demerson/development/saaskit/angular/src/lib/components/layout/col/col.component.ts#L16-L50)) | `DcfColComponent` binds `dcf-hidden` on `<ngx-decaf-col>` host via `[hidden]="child['hidden']"` ([`layout.component.html:48`](file:///home/demerson/development/saaskit/angular/src/lib/components/layout/layout.component.html#L48)); there is no `.dcf-grid-col` class |
| `CrudFieldComponent` | [`DcfCrudFieldComponent`](file:///home/demerson/development/saaskit/angular/src/lib/components/crud-field/crud-field.component.ts#L71) | No `visibility` input, no `isHidden` getter; binds `hidden() === true` on wrapper `<div data-testid="field">` ([`crud-field.component.html:1-5`](file:///home/demerson/development/saaskit/angular/src/lib/components/crud-field/crud-field.component.html#L1-L5)) |
| `ion-input` inside `CrudFieldComponent` | `ngx-decaf-input` -> native `<input>` ([`input-field.component.html:37`](file:///home/demerson/development/saaskit/angular/src/lib/components/form-elements/input-field/input-field.component.html#L37)) | Tailwind-first native `<input>` (no `ion-input`); `[hidden]` sits on `<div data-testid="field">`, not `<input>` |
| `NgxFormService.createFormFromChildren` | **Removed** | Session owns `FormGroup`; controls are added via [`NgxFormService.addControlFromProps`](file:///home/demerson/development/saaskit/angular/src/lib/services/NgxFormService/NgxFormService.ts#L419) ([`instructions.md:53`](file:///home/demerson/development/saaskit/angular/workdocs/ai/project/instructions.md#L53)) |
| `NgxRenderingEngine.get()` | [`NgxRenderingEngine.get()`](file:///home/demerson/development/saaskit/angular/src/lib/engine/NgxRenderingEngine.ts#L363) / `.instance()` | Both work (`get()` inherited from `RenderingEngine`) |
| `ForAngularCommonModule`, `I18nFakeLoader`, `I18nParser` | Identical names | [`for-angular-common.module.ts:57`](file:///home/demerson/development/saaskit/angular/src/lib/for-angular-common.module.ts#L57), [`FakeLoader.ts:52`](file:///home/demerson/development/saaskit/angular/src/lib/i18n/FakeLoader.ts#L52), [`Loader.ts:222`](file:///home/demerson/development/saaskit/angular/src/lib/i18n/Loader.ts#L222) |
| `FeatureFlagsPage` (`src/app/pages/feature-flags`) | **Absent** | Not present in `saaskit/angular` |

---

## 4. Gap List for `saaskit/angular` & Divergence Conflicts

### 4.1 Conflicts with Our Deliberate Divergence (`0ac1e79b` / [`instructions.md:77`](file:///home/demerson/development/saaskit/angular/workdocs/ai/project/instructions.md#L77))
1. **DOM omission vs DOM-hide (BLOCKING CONFLICT):**
   - Local `0ac1e79b` (`resolveDefinitionVisibility` at [`helpers.ts:1038`](file:///home/demerson/development/saaskit/angular/src/lib/shared/helpers.ts#L1038), [`NgxRenderingEngine.ts:815,885`](file:///home/demerson/development/saaskit/angular/src/lib/engine/NgxRenderingEngine.ts#L815), [`layout.component.ts:162`](file:///home/demerson/development/saaskit/angular/src/lib/components/layout/layout.component.ts#L162), [`fieldset.component.ts:573,1077`](file:///home/demerson/development/saaskit/angular/src/lib/components/fieldset/fieldset.component.ts#L573), [`table.component.ts:525`](file:///home/demerson/development/saaskit/angular/src/lib/components/table/table.component.ts#L525)) **creates nothing** (`shouldSkip`) when hidden unless `includeHidden === true`.
   - Variant-B and the upstream gate (`layout-template.visibility.spec.ts` and `contract-fixture.visibility.spec.ts`) **require hidden-but-rendered nodes to exist in the DOM** with `[hidden]`/`dcf-hidden` even without `includeHidden` (while still excluding them from `FormGroup` registration, validation, and payload unless `includeHidden: true`). Only `renderSatisfied === false` omits DOM nodes.
2. **`render` hook on hidden / `includeHidden` fields (CONFLICT):**
   - Local [`NgxRenderingEngine.ts:1475-1480`](file:///home/demerson/development/saaskit/angular/src/lib/engine/NgxRenderingEngine.ts#L1475-L1480), [`base.directive.ts:506-508`](file:///home/demerson/development/saaskit/angular/src/lib/directives/base/base.directive.ts#L506-L508), and [`table.component.ts:528-533`](file:///home/demerson/development/saaskit/angular/src/lib/components/table/table.component.ts#L528-L533) skip `ComponentEventNames.Render` hooks when hidden (even with `includeHidden`). Upstream runs `render` hooks on created hidden nodes.
3. **`UPDATE` + `@hideOn(CREATE)` -> readonly text coercion (DIVERGENCE RISK):**
   - Local [`NgxRenderingEngine.ts:822-828,899-903`](file:///home/demerson/development/saaskit/angular/src/lib/engine/NgxRenderingEngine.ts#L822-L828) and [`operation-visibility-contract.spec.ts:116-121`](file:///home/demerson/development/saaskit/angular/src/lib/engine/contract/operation-visibility-contract.spec.ts#L116-L121) + [`visibility.spec.ts:505-515`](file:///home/demerson/development/saaskit/angular/src/lib/engine/visibility.spec.ts#L505-L515) convert `@hideOn(CREATE)` fields into `readonly: true, type: 'text'` on `UPDATE` (with no form control in `visibility.spec.ts`).
   - Upstream `a8bd313b` **removed** that rule from `NgxRenderingEngine.ts` (and note: if `CREATE`-hidden fields are no longer skipped on `CREATE`, `@hideOn(CREATE)` would render as hidden on `CREATE` rather than absent, changing [`operation-visibility-contract.spec.ts:110-114`](file:///home/demerson/development/saaskit/angular/src/lib/engine/contract/operation-visibility-contract.spec.ts#L110-L114)). Also note `1.4.0` preserves `props.hidden = ['create']` on `UPDATE`, so the `UPDATE` readonly check would still *mechanically* see the array if intentionally kept, though doing so reads authored `props.hidden` on the consumer path, which Variant-B forbids.

### 4.2 File-by-File Gap List

| File | Current state (`file:line`) | Needed change for Variant-B & gate |
| --- | --- | --- |
| [`package.json`](file:///home/demerson/development/saaskit/angular/package.json#L89) | `@decaf-ts/ui-decorators` `^1.2.0` (`peerDependencies:89`, `devDependencies:268`; `1.3.0` installed) | Bump to `^1.4.0` (note `1.4.0` tarball lacks `tests/contract` fixture; requires `1.4.1+` or local/CI checkout for fixture gate) |
| [`src/lib/shared/helpers.ts`](file:///home/demerson/development/saaskit/angular/src/lib/shared/helpers.ts#L1019-L1042) | `resolveDefinitionVisibility` reads `props['hidden'] === true \|\| definition?.['hideSatisfied'] === false` and `Array.isArray(props['hidden'])` (`isLegacyHidden`) | Read `props['visibility']?.['hidden'] === true` as the single resolved hidden boolean; separate `renderDenied` (omit DOM) from `isHidden` (render hidden DOM, skip form unless `includeHidden`); drop `isLegacyHidden` / authored `props.hidden` checks |
| [`src/lib/engine/NgxRenderingEngine.ts`](file:///home/demerson/development/saaskit/angular/src/lib/engine/NgxRenderingEngine.ts#L624-L965) | `getDecorators` ([L1124](file:///home/demerson/development/saaskit/angular/src/lib/engine/NgxRenderingEngine.ts#L1124)) has no contract assertion; `renderRequest` ([L682](file:///home/demerson/development/saaskit/angular/src/lib/engine/NgxRenderingEngine.ts#L682)), `renderNode` ([L755](file:///home/demerson/development/saaskit/angular/src/lib/engine/NgxRenderingEngine.ts#L755)), `prepareChildren` ([L811](file:///home/demerson/development/saaskit/angular/src/lib/engine/NgxRenderingEngine.ts#L811)), `materializeDefinition` ([L881](file:///home/demerson/development/saaskit/angular/src/lib/engine/NgxRenderingEngine.ts#L881)) skip hidden nodes without `includeHidden` and write `props.hidden = true`; `bindRegistries` ([L1475](file:///home/demerson/development/saaskit/angular/src/lib/engine/NgxRenderingEngine.ts#L1475)) checks `inputs['hidden'] !== true` | Add `assertResolvedVisibility` in `isDevelopmentMode()` for `getDecorators` and model `renderRequest`; render hidden nodes (`host.hidden = true` + `dcf-hidden`) instead of skipping; skip `addControlFromProps` & `FormGroup` creation when hidden without `includeHidden`; propagate `visibility: { hidden: true }` instead of overwriting `props.hidden`; update/remove `bindRegistries` `inputs['hidden']` check and decide on `UPDATE` `@hideOn(CREATE)` readonly rule |
| [`src/lib/services/NgxFormService/NgxFormService.ts`](file:///home/demerson/development/saaskit/angular/src/lib/services/NgxFormService/NgxFormService.ts#L86-L92) | `resolvesHidden` ([L86-L92](file:///home/demerson/development/saaskit/angular/src/lib/services/NgxFormService/NgxFormService.ts#L86-L92)), `cloneFormControl` ([L241](file:///home/demerson/development/saaskit/angular/src/lib/services/NgxFormService/NgxFormService.ts#L241)), `addFormControl` ([L341-L346](file:///home/demerson/development/saaskit/angular/src/lib/services/NgxFormService/NgxFormService.ts#L341-L346)), `fromProps` ([L819-L820](file:///home/demerson/development/saaskit/angular/src/lib/services/NgxFormService/NgxFormService.ts#L819-L820)) read `props['hidden'] === true` | Switch all four sites to `props?.['visibility']?.['hidden'] === true` (and `parentProps?.['visibility']?.['hidden'] === true`); preserve `visibility` on `registeredProps` instead of mutating `hidden: true` |
| [`src/lib/components/crud-field/crud-field.component.ts`](file:///home/demerson/development/saaskit/angular/src/lib/components/crud-field/crud-field.component.ts#L71) & [`.html`](file:///home/demerson/development/saaskit/angular/src/lib/components/crud-field/crud-field.component.html#L3-L4) | No `visibility` input; template binds `hidden() === true` | Add `readonly visibility = input<UIVisibilityProps \| undefined>(undefined)` and `isHidden` computed/getter reading `this.visibility()?.hidden === true`; bind `[class.dcf-hidden]="isHidden()"` and `[hidden]="isHidden()"`; never mutate `hidden()` |
| [`src/lib/components/layout/layout.component.ts`](file:///home/demerson/development/saaskit/angular/src/lib/components/layout/layout.component.ts#L146-L231) | `buildRows` filters hidden children via `shouldSkip`, reads `this.hidden === true`, overwrites `props.hidden = true`; no `isHidden()` method | Filter only `renderSatisfied === false`; set col `hidden` from `visibility.hidden === true` (with parent `visibility.hidden === true` inheritance); add `isHidden(child): boolean` reading `child?.['props']?.['visibility']?.['hidden'] === true` if keeping parity with upstream layout contract specs |
| [`src/lib/components/crud-form/crud-form.component.ts`](file:///home/demerson/development/saaskit/angular/src/lib/components/crud-form/crud-form.component.ts#L222-L243) | Propagates `hidden: true` from `this.hidden === true \|\| this.props()?.['hidden'] === true` | Read/propagate `visibility: { hidden: true }` from `this.props()?.['visibility']?.['hidden'] === true` instead of mutating authored `props.hidden` |
| [`src/lib/components/fieldset/fieldset.component.ts`](file:///home/demerson/development/saaskit/angular/src/lib/components/fieldset/fieldset.component.ts#L565-L593) | Filters hidden children via `shouldSkip` in `ngAfterViewInit` ([L571](file:///home/demerson/development/saaskit/angular/src/lib/components/fieldset/fieldset.component.ts#L571)) and `activatePage` ([L1075](file:///home/demerson/development/saaskit/angular/src/lib/components/fieldset/fieldset.component.ts#L1075)), propagates `hidden: true` | Filter only `renderSatisfied === false` (if adopting Variant-B DOM-hide); propagate `visibility: { hidden: true }` from parent visibility |
| [`src/lib/components/crud-wizard/crud-wizard.component.ts`](file:///home/demerson/development/saaskit/angular/src/lib/components/crud-wizard/crud-wizard.component.ts#L188-L206) | `withPageForm` checks `this.hidden === true \|\| this.props()?.['hidden'] === true` and injects `hidden: true` | Read/propagate `visibility: { hidden: true }` from `this.props()?.['visibility']?.['hidden'] === true` |
| [`src/lib/components/table/table.component.ts`](file:///home/demerson/development/saaskit/angular/src/lib/components/table/table.component.ts#L516-L533) | `applyChildEvents` checks `this.hidden === true \|\| ownProps?.['hidden'] === true`, skips hidden columns via `shouldSkip \|\| isLegacyHidden`, filters `render` hook on `shouldRenderHidden` | Read `visibility?.hidden === true`; align skip vs hidden rendering and `render` hook policy with resolved decisions |
| [`src/lib/directives/base/base.directive.ts`](file:///home/demerson/development/saaskit/angular/src/lib/directives/base/base.directive.ts#L500-L510) | Popstate effect checks `hiddenValue === true` to skip `runRenderHooks` | Check `visibility` signal/prop instead of `hiddenValue === true` (or remove guard if aligning `render` hook with upstream) |
| Existing specs & docs | [`visibility.spec.ts`](file:///home/demerson/development/saaskit/angular/src/lib/engine/visibility.spec.ts), [`ui-decorators-contract.spec.ts:309-333`](file:///home/demerson/development/saaskit/angular/src/lib/engine/contract/ui-decorators-contract.spec.ts#L309-L333), [`operation-visibility-contract.spec.ts:110-121`](file:///home/demerson/development/saaskit/angular/src/lib/engine/contract/operation-visibility-contract.spec.ts#L110-L121), [`NgxFormService.spec.ts:683-795`](file:///home/demerson/development/saaskit/angular/src/lib/services/NgxFormService/NgxFormService.spec.ts#L683-L795), [`layout.component.spec.ts:300-332`](file:///home/demerson/development/saaskit/angular/src/lib/components/layout/layout.component.spec.ts#L300-L332), [`fieldset.component.spec.ts:1705-1748`](file:///home/demerson/development/saaskit/angular/src/lib/components/fieldset/fieldset.component.spec.ts#L1705-L1748), [`crud-wizard.component.spec.ts:279-302`](file:///home/demerson/development/saaskit/angular/src/lib/components/crud-wizard/crud-wizard.component.spec.ts#L279-L302), [`table.component.spec.ts:673-718`](file:///home/demerson/development/saaskit/angular/src/lib/components/table/table.component.spec.ts#L673-L718), component `README.md`s, [`instructions.md:77`](file:///home/demerson/development/saaskit/angular/workdocs/ai/project/instructions.md#L77) | Update all assertions and docs from 1.3.0 `props.hidden === true` + omit-DOM to 1.4.0 `props.visibility.hidden` + Variant-B semantics |

---

## 5. Can Upstream's Jest Gate Run Under Our Vitest Setup?

**No — it cannot run verbatim and must be rewritten/adapted.**

### Technical Incompatibilities
1. **Jest runner & APIs absent:** [`angular.json:250`](file:///home/demerson/development/saaskit/angular/angular.json#L250) uses `@angular/build:unit-test` with Vitest `^4.0.8` ([`package.json:320`](file:///home/demerson/development/saaskit/angular/package.json#L320)) and `"types": ["vitest/globals"]` ([`tsconfig.spec.json:5`](file:///home/demerson/development/saaskit/angular/tsconfig.spec.json#L5)). `jest` and `jest-preset-angular` are not installed; `jest.config.cjs` / `jest.compat.config.cjs` and `jest.fn()` (`layout-template.visibility.spec.ts:21-24,92-93`; `contract-fixture.visibility.spec.ts:91-93,475`) fail without Vitest equivalents (`vi.fn()`).
2. **`require.resolve` in ESM Vitest:** `dependency-proof.spec.ts:27`, `packed-package-proof.spec.ts:27`, and `contract-fixture.visibility.spec.ts:81` call `require.resolve('@decaf-ts/ui-decorators')`. While Node builtins like `fs` work in our Vitest specs (e.g., [`NgxRenderingEngine.spec.ts:40`](file:///home/demerson/development/saaskit/angular/src/lib/engine/NgxRenderingEngine.spec.ts#L40)), CJS `require.resolve` needs `createRequire(import.meta.url).resolve(...)`.
3. **`tsconfig.spec.json` inclusion:** [`tsconfig.spec.json:9`](file:///home/demerson/development/saaskit/angular/tsconfig.spec.json#L9) only includes `src/**/*.spec.ts`; files under `tests/visibility-contract/` are ignored unless placed under `src/` (e.g. `src/lib/engine/contract/`) or targeted by a dedicated Vitest config.
4. **Component & service API mismatches:** Upstream specs reference `LayoutComponent`, `.dcf-grid-col`, `CrudFieldComponent`, `ion-input`, and `NgxFormService.createFormFromChildren`, whereas our repo uses `DcfLayoutComponent`, `ngx-decaf-col`, `DcfCrudFieldComponent`, `ngx-decaf-input`, and `NgxFormService.addControlFromProps` + `registerProductionRendererComponents()` / `provideTestEngine()`.
5. **Missing fixture in `1.4.0` npm tarball:** As noted in §1.1, `@decaf-ts/ui-decorators@1.4.0` on npm does not ship `tests/contract/ui-visibility.contract.json`.

### Effort Estimate
- **Rewrite/adapt the 4 contract specs to Vitest + `Dcf*` APIs:** ~0.5–1 day (mechanical Jest->Vitest + `Dcf*` selector/form helper adaptation, assuming the Variant-B DOM-hide decisions are accepted).
- **Adapt `scripts/ui-decorators-parity.mjs` + `scripts/ui-visibility-contract-compat.mjs` (and CI workflow) to Vitest (`ng test app --watch=false --include ...` or standalone Vitest):** ~0.5 day.
- **Total gate adaptation effort:** ~1–1.5 days (excluding resolving/publishing `tests/contract` in `ui-decorators`).

---

## 6. Recommended Port Plan (Ordered Batches & Risks)

### Batch 0 — Resolve Open Decisions & Fixture Availability (Pre-flight)
1. **Owner decisions required before any edit:**
   - **DOM-hide vs omit-from-DOM:** Revert `0ac1e79b`'s omit-from-DOM rule so hidden-but-rendered nodes stay in the DOM with `[hidden]`/`dcf-hidden` (required for Variant-B & upstream parity), or keep omit-from-DOM and accept diverging from upstream's `layout-template` / `contract-fixture` DOM gates?
   - **`render` hook on hidden / `includeHidden` fields:** Keep skipping `render` hooks on hidden fields (`NgxRenderingEngine.ts:1475-1480`) or align with upstream and run them?
   - **`UPDATE` `@hideOn(CREATE)` -> readonly text rule:** Keep `NgxRenderingEngine.ts:822-828,899-903` (diverging from `a8bd313b` and reading authored `props.hidden`) or remove it to match `a8bd313b`?
2. **Fixture availability:** Coordinate `ui-decorators` `1.4.1` (adding `"tests/contract"` to `package.json` `"files"`) or pass `--ui-decorators` pointing at a `ui-decorators` checkout for the compat gate.

### Batch 1 — Dependency & Core Resolution Contract
- Update `package.json` (`@decaf-ts/ui-decorators` `^1.4.0`) and install.
- Refactor [`resolveDefinitionVisibility`](file:///home/demerson/development/saaskit/angular/src/lib/shared/helpers.ts#L1019-L1042) to read `props.visibility.hidden` and cleanly split `renderDenied` (no DOM) vs `isHidden` (render hidden DOM) vs form-skip (`isHidden && !includeHidden`).
- Add `assertResolvedVisibility` (`isDevelopmentMode()`) to [`NgxRenderingEngine`](file:///home/demerson/development/saaskit/angular/src/lib/engine/NgxRenderingEngine.ts#L1124) (`getDecorators` and model `renderRequest`).
- *Risk:* Any test constructing raw hand-authored definitions without `props.visibility` passed directly through `getDecorators`/`render` would trigger `assertResolvedVisibility`; keep `renderNode` / component-source `renderRequest` tolerant of hand-authored `{ props: { visibility } }` or missing `visibility` (defaulting visible, as upstream `LayoutComponent`/`CrudFieldComponent` do).

### Batch 2 — Engine, Form Service & Base Directive
- Update [`NgxRenderingEngine`](file:///home/demerson/development/saaskit/angular/src/lib/engine/NgxRenderingEngine.ts) (`renderRequest`, `renderNode`, `prepareChildren`, `materializeDefinition`, `bindRegistries`), [`NgxFormService`](file:///home/demerson/development/saaskit/angular/src/lib/services/NgxFormService/NgxFormService.ts) (`resolvesHidden`, `cloneFormControl`, `addFormControl`, `fromProps`), and [`DcfBaseDirective`](file:///home/demerson/development/saaskit/angular/src/lib/directives/base/base.directive.ts#L500-L510) to consume `props.visibility.hidden` without mutating authored `props.hidden`.
- *Risk:* Subtree inheritance on `@uichild` / hidden parent containers must propagate `visibility: { hidden: true }` without clobbering authored `props.hidden`; verify `0`/`false` initial payload preservation (`fromProps`) still triggers only when `visibility.hidden && includeHidden`.

### Batch 3 — Components & Templates (`decaf-angular-component` + `decaf-angular-styling`)
- Add `visibility = input<UIVisibilityProps | undefined>(undefined)` + `isHidden` to [`DcfCrudFieldComponent`](file:///home/demerson/development/saaskit/angular/src/lib/components/crud-field/crud-field.component.ts) and update [`crud-field.component.html`](file:///home/demerson/development/saaskit/angular/src/lib/components/crud-field/crud-field.component.html).
- Update [`DcfLayoutComponent`](file:///home/demerson/development/saaskit/angular/src/lib/components/layout/layout.component.ts) (add `isHidden(child)`, preserve hidden cols unless `renderSatisfied === false`), [`DcfCrudFormComponent`](file:///home/demerson/development/saaskit/angular/src/lib/components/crud-form/crud-form.component.ts), [`DcfFieldsetComponent`](file:///home/demerson/development/saaskit/angular/src/lib/components/fieldset/fieldset.component.ts), [`DcfCrudWizardComponent`](file:///home/demerson/development/saaskit/angular/src/lib/components/crud-wizard/crud-wizard.component.ts), and [`DcfTableComponent`](file:///home/demerson/development/saaskit/angular/src/lib/components/table/table.component.ts).
- Update affected component `README.md`s and Storybook stories if `DcfCrudFieldComponent` inputs change.
- *Risk:* Changing `DcfLayoutComponent` to keep hidden columns in the grid alters `ngx-decaf-col` CSS/row-denominator behavior (`dcf-hidden` must hide visually without leaving empty grid gaps or shifting `:first-child` / `dcf-first-column` styling — verify in SCSS and browser).

### Batch 4 — Specs, Vitest Contract Gate & Full Validation
- Update existing unit/contract specs (`visibility.spec.ts`, `ui-decorators-contract.spec.ts`, `operation-visibility-contract.spec.ts`, `NgxFormService.spec.ts`, `layout.component.spec.ts`, `fieldset.component.spec.ts`, `crud-wizard.component.spec.ts`, `table.component.spec.ts`, `crud-field.component.spec.ts`) and `workdocs/ai/project/instructions.md` (`Decisions` row).
- Port the 4 `tests/visibility-contract/*.spec.ts` suites to Vitest (`vi.fn()`, `createRequire`, `Dcf*` classes/selectors, `NgxFormService.addControlFromProps`) and adapt `scripts/ui-decorators-parity.mjs` + `scripts/ui-visibility-contract-compat.mjs`.
- Run full validation: `npx ng lint lib`, `npx ng test app --watch=false`, `npm run build:lib`, `npm run storybook:build`, plus live demo-app check.
- *Risk:* Leaving `src/stories/` uncompiled (`L-121`) or failing `theme.ts` contract assertions (`instructions.md:45`).
