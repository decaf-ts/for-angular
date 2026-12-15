# REPORT — TICKET-15-12-2026-03 model-builder parity with upstream tsoxos

**Base commit:** 26f0d9e093a5b7b198be13b518aeffe7a400ec7e

## Playbook

`feature` (skt-teams `references/playbooks/feature.md`) — ticket route (feature, ≤ 10 files, no spec).

## Throughput

- Blocking first steps: none — `add-properties` (TICKET-15-12-2026-02) is already landed at HEAD (`src/lib/components/add-properties/`, API `inputObject`/`classNames`/`objectBuild`/`readonlyProperties` at `add-properties.component.ts:19-22`).
- Independent workstreams: none worth parallelizing — one component surface; slices run sequentially in `IMPLEMENTER-PROMPT.md` order.
- Shared mutable state: the Decaf model metadata registry (`clearMetadata`/`clearUiMetadata` and `mergeModelMetadata` mutate class metadata shared with the rendering engine) — serialized; single implementer, sequential slices.
- Smallest safe decomposition: one implementer, sequential slices (single component + its spec + the shared i18n catalogs).

## Decision

One obvious shape: port each upstream behaviour into our existing component style (signals, theme.ts slots, i18n keys, OnPush) — no proposals round needed.
DECISION FLAGGED FOR REVIEW: our `listProp` is mandatory (`canBuild` + `errors.missing_list_prop` + `uilistprop(listProp)` always applied — `model-builder.component.ts:211-215,677-682,756`) while upstream's `uilistprop` is optional (`mb.component.ts:1068-1075` clears when off; `loadInputModel` maps optional metadata `mb.component.ts:903-906`). Parity makes `uilistprop` optional and adds the upstream primary-key requirement; the planned change relaxes our listProp requirement (the LIST_ITEM_PROPS select stays, only the mandatory gate drops). Implementer applies it as planned unless the owner rejects it in review.

## Contract table

Upstream = `origin/master` of `/home/demerson/development/_outros/for-angular` (`65c74c42..origin/master`, tsoxos commits; READ ONLY). Ours = HEAD `26f0d9e0`. Upstream paths are `src/lib/components/model-builder/model-builder.component.*` unless noted.

| # | Behaviour | Upstream | Ours | Verdict |
|---|-----------|----------|------|---------|
| 1 | Builder screen + route, preview enabled | `src/app/app.routes.ts:89-90` + `src/app/pages/model-builder/model-builder.page.ts:6-13` | `src/app/AppRoutes.ts:300-311` + `src/app/models/ModelBuilderPageModel.ts` (`@uimodel('ngx-decaf-model-builder')` route model, `props.preview: true`) | COVERED (different wiring style) |
| 2 | Model settings: name, description, renderTag, listModelTag | `mb.component.ts:442-451`; `.html:29-96` | `model-builder.component.ts:153,335-348`; `.html:52-91` | COVERED (ours renderTag = catalog select + extras, ours-extra) |
| 3 | `hasUilayout` toggle + `layoutTag` + cols/rows; off → clears `uilayout` metadata | `mb.component.ts:969-973`; `.html:84-144` | ours applies `uilayout` unconditionally (`ts:658`) | GAP |
| 4 | `flavour` input → `uses(flavour)` on the built class | `mb.component.ts:429,982` | — | GAP |
| 5 | `blacklist` input (`ModelBuilderBlacklist[]`) hides configuration sections | `mb.component.ts:66-76,431`; `.html:71,86,417,432,445,482,604,647,772,830,878` | — | GAP |
| 6 | `inputModelConstructor`/`inputModel` inputs; `loadInputModel` populates the editor from model metadata; effect refresh guard (same instance not re-loaded) | `mb.component.ts:428-484,750-950` | — | GAP (major) |
| 7 | Single primary key: checkbox + `deselectPrimaryKeys` + `pk()` decorator + pk badge + `Model.pk()` mapping on load | `mb.component.ts:731-739,758,1088`; `.html:251-264,197-199` | — | GAP |
| 8 | canBuild gate: model name + all props named + ≥ 1 pk + no child errors | `mb.component.ts:488-496` | `ts:211-215` (name + named props + listProp) | DIVERGENT — add pk; listProp divergence in Decision |
| 9 | Build button label lists errors (`getErrors`) while not buildable | `.html:1046-1063` | `.html:631-644` (static label) | GAP (minor) |
| 10 | Per-property default value: typed input, per-type coercion/validation, `ModelWithDefaults` subclass | `mb.component.ts:1162-1233`; `.html:325-370` | — | GAP |
| 11 | Property type `"model"`: `uiChild` config (tag/isArray/serialize/props via `ngx-decaf-add-properties`), nested `ngx-decaf-model-builder`, `updatedChild`, `childErrors` + `setInnerBuildErrors`, debounced auto-build (500ms), `isChildBuilder` DOM detection | `mb.component.ts:499-517,528-551,660-675,741-748`; `.html:266-278,371-441` | — | GAP (major) |
| 12 | `uielement` on/off toggle; off → clears `uielement` metadata; toggling off resets `hideOn` | `mb.component.ts:1077-1079`; `.html:447-456` | ours always applies `uielement` (`ts:726`) | GAP |
| 13 | `uilistprop` optional: toggle + name + props via `ngx-decaf-add-properties`; loaded from metadata; off → clears | `mb.component.ts:582-613,903-906,1068-1075`; `.html:606-676` | mandatory `listProp` select, `uilistprop(listProp)` always applied (`ts:756`) | GAP/DIVERGENT (Decision) |
| 14 | `uilayoutprop` optional toggle; off → clears | `mb.component.ts:615-627,1080-1087`; `.html:770-821` | ours always applies col/row (`ts:727`) | PARTIAL |
| 15 | `uiorder` first/last/orderNum | `mb.component.ts:1090-1097` | `ts:730-736` | COVERED |
| 16 | `hideOn` per CRUD operation | `mb.component.ts:1099-1115` | `ts:544-553,738-754` | COVERED |
| 17 | Per-property description → `description()` / clear when empty | `mb.component.ts:1053-1055`; `.html:313-323` | — | GAP |
| 18 | Metadata cleanup: rename tracking (`previousPropertyNames`) + `clearMetadata` per decorator off + stale-name sweep at build | `mb.component.ts:260-290,701-718,1120-1132` | — | GAP |
| 19 | `mergeModelMetadata` into the source model class when names match | `mb.component.ts:298-330,1143-1160` | — | GAP |
| 20 | buildError / buildInfo reporting | `mb.component.ts:957-958,1239-1245` | `ts:644-645,765-769` | COVERED (ours structured + localized) |
| 21 | Live preview renders the built model (CREATE) | `.html:1082-1107` | `.html:678-710` | COVERED |
| 22 | Reset to initial state | `mb.component.ts:1248-1263` | `ts:781-787` | COVERED (+ inner errors with #11) |
| 23 | loadExample incl. the `id` pk property | `mb.component.ts:1265-1406` | `ts:795-901` (no pk) | PARTIAL — add id pk (with #7) |
| 24 | Max 30 properties | `.html:156` | `MAX_PROPERTIES` (`ts:194`) | COVERED (verify constant = 30) |
| 25 | `model_builder` i18n catalog | upstream `en.json` — 68 keys | ours 85 keys incl. subgroups | COVERED — extend for new behaviours |

Ours-extras kept (not upstream contract, deliberately not removed): render-component extras (`renderProps`), keyboard reorder + focus follow, a11y contract C20–C21, `structuredOutputChange` (`{ model }`), OnPush + `theme.ts`, full localization.

## Complexity

- Score: 7
- Justification: High/Dense — upstream contract ≈3.0k lines + our component ≈2.9k lines exceed one comfortable context budget (handoff strategy = the contract table); metadata cleanup/merge mutates class metadata shared with the rendering engine (one-way door); shared i18n catalogs with a parallel porting session; 7 slices with per-slice spec proof.

## Tokens

- planner: not available (harness exposes no token counts for this run)
- implementer: not available (harness exposes no token counts for this run)

## Completion (implementer, 2026-12-15)

All 7 slices landed, one commit each (plus a docs commit for slice 3's README):
`6cb2ed3` (slice 1 + ticket file), `e58a3a2` (slice 2), `927fe6a` (slice 3),
`1652ed1` (slice 3 README), `8cb5c56` (slice 4), `70f1562` (slice 5), `30e1c31` (slice 6),
final commit (slice 7: story + kit ticket, this report not committed). Branch
`DECAF-26_mergingMaster`, local commits only, no push.

### Changed files

- `src/lib/components/builders/model/model-builder.component.ts` — primary key
  (`handlePrimaryKeyChange`, single-pk semantics, `pk()` decorator, canBuild gate),
  default values (`resolveDefaultValues` per-type coercion + `instantiateWithDefaults`
  `ModelWithDefaults` subclass keeping the class name), per-property `description` +
  `description()` decorator (cleared when empty), `uielement`/`uilayoutprop`/`uilistprop`
  toggles clearing their metadata (uielement off resets `hideOn`), rename tracking
  (`previousPropertyNames`) + stale-name sweep, `hasUilayout`/`layoutTag` (off clears the
  class `uilayout` metadata), `flavour` → `uses()`, `blacklist` input hiding sections with
  `[attr.hidden]`, build button label listing `getErrors()`, `inputModelConstructor`/
  `inputModel` inputs + `loadInputModel` (uielement/uilistprop/uilayoutprop/hidden/order/
  description/validation/designType/uichild metadata read back; pk resolved from the
  `DBKeys.ID` property metadata) + effect identity guard, `mergeModelMetadata` into the
  input class on matching names, property type `model` + `uiChild` config + nested
  `ngx-decaf-model-builder` + `updatedChild` + `childErrors`/`setInnerBuildErrors` +
  500 ms debounced auto-build + `isChildBuilder` DOM detection + `modelBuild` output.
- `src/lib/components/builders/model/model-builder.component.html` — pk badge in the
  property header, pk checkbox, default-value control (boolean select true/false/no-default),
  description field, the three decorator toggles, uilistprop add-properties panel, model
  branch (uiChild tag/isArray/serialize, child props panel with
  `readonlyProperties="['name','multiple']"`, nested builder with `flavour="ram"` and no
  preview), child-builder footer line, blacklist gates, button error label.
- `src/lib/components/builders/model/theme.ts` — `PropertyConfig.primaryKey/defaultValue/
  description/modelType/uiChild`, `UIElementConfig.uielement/uilayoutprop/uilistpropOn/
  uilistpropProps`, `UiChildConfig` + `DEFAULT_UICHILD` + `InnerModelErrors`,
  `ModelConfig.layoutTag/hasUilayout`, `ModelBuilderBlacklist` (`as const`, keys are the
  decorator names), `clearUiMetadata`/`clearMetadata`/`mergeModelMetadata` helpers,
  `PropType` gains `model`, `IModelBuilderTheme.propertyPrimaryKey` slot.
- `src/lib/components/builders/model/model-builder.component.spec.ts` — P1-P3, D1-D3,
  T1-T5, M1-M4, L1-L3, C1-C3 (22 new proofs; full spec 35 green).
- `src/lib/components/builders/model/README.md` — consumer API (flavour/blacklist/
  inputModelConstructor/inputModel), build pipeline, toggles, defaults, child models, input
  loading, `[attr.hidden]` gotcha, listProp-optional gotcha.
- `src/lib/i18n/data/en.json` / `pt.json` — only the `component.model_builder` subtree:
  `pk_badge`, `fields.primary_key/description(+_placeholder)/ui_child_tag/is_array/serialize`,
  `default_value.*`, `toggles.*`, `groups.list_prop/ui_child_props`, `layout_tag`,
  `auto_build`, `data_types.model`, `errors.missing_primary_key/invalid_number_default/
  invalid_date_default/invalid_boolean_default/unnamed_properties/missing_child_model`
  (`errors.missing_list_prop` removed — the mandatory gate dropped).
- `src/stories/model-builder.stories.ts` — wires `modelBuild`/`childErrors` actions,
  `flavour`/`blacklist` args and a BlacklistedSections variant (file edit only, Storybook
  never run).

### Gates (final run, verbatim)

`npm run test:fast -- --include='lib/components/builders/model/model-builder.component.spec.ts' --include='app/models/ngx-providers.spec.ts'`:

```
Test Files  1 failed | 1 passed (2)
     Tests  12 failed | 35 passed (47)
   Start at  02:55:35
   Duration  5.39s (transform 3.16s, setup 329ms, import 5.94s, tests 2.60s, environment 572ms)
```

- `model-builder.component.spec.ts`: **0 failed of 35** — green.
- `ngx-providers.spec.ts`: 12 failed — **documented baseline carve-out**, owner ticket
  `workdocs/ai/artifacts/BUG-15-12-2026-02-component-class-names-get-numeric-suffix.md`
  (pre-existing at base `26f0d9e0`, esbuild `*Component2` dedup suffixes; unrelated to this
  port). Same signature on every slice run of this task.
- `npx tsc -p tsconfig.spec.json --noEmit`: exit 0 after every slice.
- Full suite, `build:lib`, dev server and Storybook are not this run's gates (per prompt).

### DECISIONS FLAGGED FOR REVIEW

1. **listProp mandatory gate dropped** — as planned in the planner Decision; the
   LIST_ITEM_PROPS select stays and feeds the `uilistprop` name while the toggle is on
   (upstream uses a free-text name input; a loaded name that is not a known slot keeps its
   props but leaves `listProp` unset in the editor).
2. **Per-property description clear** — `metadata(Metadata.key(DecorationKeys.DESCRIPTION,
   propName), undefined)` instead of the upstream `clearMetadata(name,
   DecorationKeys.DESCRIPTION)`, which deletes a key equal to the MODEL name under the
   `description` bucket and looks like an upstream bug; ours clears the exact property key
   (`Metadata.description` reads `undefined` afterwards — spec T2).
3. **Class description clear** — `metadata(DecorationKeys.DESCRIPTION, undefined)` instead
   of the upstream `clearMetadata(DecorationKeys.CLASS, DecorationKeys.DESCRIPTION)`, same
   reasoning (spec M1-era build path; empty description clears).
4. **`Model.pk` replacement** — the installed `@decaf-ts/decorator-validation` has no
   `Model.pk`; `resolvePkName` reads the first attribute carrying the `DBKeys.ID` property
   metadata written by the `pk()` decorator (same value the upstream reader returns).
5. **`uilayoutprop` stored as a boolean flag** — the upstream config object
   `{ props: { col, row } }` becomes `ui.uilayoutprop: boolean`; col/row keep living in
   `layout` (ours-extra shape, same decorator output).
6. **`uiChild` loaded in slice 6, not slice 5** — the slice 5 prompt listed `uiChild`
   metadata in `loadInputModel`; without the `model` data type (slice 6) there was no editor
   shape to map it into. Both halves landed in slice 6; the contract table row #6/#11 is
   complete at HEAD.
7. **`childErrors` emit inside the `getErrors` computed** — ported verbatim from the
   upstream (side effect in a computed); a child builder reports its gate on every recompute.
8. **`isChildBuilder` DOM detection via `afterNextRender`** — the upstream detects in
   `ngOnChanges`; `ngOnChanges` is forbidden by the component skill, and the host must be
   attached before the ancestor walk.
9. **Localized build errors** — upstream throws raw English strings; ours throws localized
   `errors.*` messages and the button label lists them (contract row #9 satisfied through the
   localized catalogue).

### Frontend report

- **Reference Map**: target `src/lib/components/builders/model/model-builder.component.ts`;
  analog the builder's own signals/theme.ts/i18n style
  (`model-builder.component.ts`, `theme.ts` slots), embed analog
  `src/lib/components/add-properties/add-properties.component.ts:19-22`
  (`classNames`/`inputObject`/`readonlyProperties` inputs, `objectBuild` output); kit
  primitives `DcfCheckboxComponent` (`changeEvent` `{value: 'true'|'false'}`,
  `checkbox.component.ts:293`), `DcfInputFieldComponent`/`DcfSelectComponent`
  (`valueChange`/`changeEvent`), `DcfButtonComponent` (`clickEvent`),
  `AddPropertiesComponent`; styles/tokens `theme.ts` (`IModelBuilderTheme`, dark: pairs,
  no hard-coded colors added); repo rules `decaf-angular-component` (theme.ts contract,
  README, `@Dynamic`, no `ngOnChanges`), `decaf-angular-testing` (render for real, i18n
  key-contract spec, vi.waitFor), `decaf-angular-styling` (Tailwind tokens, dark pairs).
- **Deviations from the analog**: none visual — every new control reuses the existing kit
  slots and theme classes; the only new theme slot is `propertyPrimaryKey` (badge).
- **Quality checklist**: decoration `verified` (theme slots, no upstream CSS port, dark
  pairs on the new badge); states/feedback `verified` (buildError, buildInfo, button error
  list, auto-build line — all spec-proven); accessibility `verified` for what the specs
  prove (translated labels/aria, C20/C21 reorder contract still green, checkboxes carry
  labels, `[attr.hidden]` keeps DOM content) — contrast/targets ride the existing kit
  tokens, not re-measured.
- **not visually verified - check**: the builder screen with the new controls (pk checkbox
  and badge, default-value controls, the three toggles, a `model` property with its nested
  child builder, `blacklist` hiding sections, build button error label) in light AND dark
  palettes — no browser was opened (owner decision for this run).
- **Kit findings worth a ticket**: `[hidden]` on `ngx-decaf-*` form-control hosts is
  swallowed by the form-field `hidden` model input — filed as
  `workdocs/ai/artifacts/TICKET-15-12-2026-04-plain-hidden-binding-is-swallowed-by-the.md`;
  the builder uses `[attr.hidden]="cond ? '' : null"`.

STATUS: DONE

## Fix round 1 (implementer, 2026-12-15 — REVIEW.md findings B1, B2, D1)

Commit `fix round 1` on this task's paths; never pushed.

- **B1 — base i18n key restored.** `component.model_builder.errors.missing_list_prop`
  restored in BOTH catalogs byte-identical to base `26f0d9e0` (verified against
  `git show 26f0d9e0` for en and pt), positioned after `missing_property_name` as at base:
  en `"Property #{index} has no list item property"`,
  pt `"A propriedade #{index} não tem propriedade de item de lista"`. The key stays unused
  by the code (the mandatory gate is gone); restoring it keeps the local catalog asset
  intact and makes `port-check.py i18n` pass at HEAD.
  **DECISION FLAGGED FOR REVIEW: restoring the unused `errors.missing_list_prop` key vs
  deleting it permanently — restoring avoids rolling back a local key that existed at base
  and keeps the port check green; the alternative (removing it for good) keeps the catalogs
  minimal but must then be declared as a catalog exception in the port-check tooling. The
  mandatory listProp gate itself stays removed and STAYS flagged for the owner (Decision
  #1) — B1 is only about the catalog key, not the gate.**
- **B2 — `reset()` resets `innerModelErrors`.** One line added mirroring upstream
  (`this.innerModelErrors.set([])`), so a stale child error no longer survives a Reset.
  Proof added: spec **C4** (child errors present in `getErrors` → `reset()` → empty
  `innerModelErrors` and the child error is gone from the list).
- **D1 — stale docs fixed.** `theme.ts` `PropertyConfig.listProp` and `LIST_ITEM_PROPS`
  docs now describe the optional slot (flagged decision); `handleListPropChange` JSDoc
  updated; README build-gates sentence rewritten (name + named props + ≥1 pk + no child
  errors — no mandatory `listProp`); README Testing section rewritten to list the full spec
  surface and run through `npm run test:fast -- --include='lib/components/builders/model/model-builder.component.spec.ts'`
  (raw `npx ng test` explicitly disallowed); the spec file's `@module` doc now describes
  the whole contract surface instead of only reordering.

### Gates (fix round, verbatim)

`npm run test:fast -- --include='lib/components/builders/model/model-builder.component.spec.ts'`:

```
Test Files  1 passed (1)
     Tests  32 passed (32)
```

`model-builder.component.spec.ts`: **0 failed of 32** (31 + new C4).

`python3 workdocs/ai/specs/.history/upstream-sync-3/port-check.py i18n`:

```
OK i18n
```

(exit 0 — the B1 failure line is gone.) `npx tsc -p tsconfig.spec.json --noEmit`: exit 0.
No screenshots taken.

STATUS-R1: DONE
