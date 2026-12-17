# Types audit — our lib vs @decaf-ts/ui-decorators

Date: 2026-12-16
Branch: `newForAngularMigrations`
Base commit inspected: `dee91418f5c6e20bacaaaa587503e409ababd522` ("DECAF-26 chore(specs): close the builder-dashboard port round"). The task page named `eadbf97c` as HEAD; the branch has since advanced by exactly that one commit, and the only working-tree changes are two spec files under `workdocs/ai/specs/…/entry-component-contract-port-program/` — neither touches `src/lib`, so the inventory below is valid for the named base.
Installed `@decaf-ts/ui-decorators`: **1.8.0** (`node_modules/@decaf-ts/ui-decorators/package.json`), type entry `./lib/types/index.d.mts`, subpath exports `.`, `/user-requests`, `/plugin`.

Method: enumerated every `export interface|type|enum` under `src/lib/**` (271 records via `grep -rnE "^export (interface|type|enum) "`), then searched the installed package's `lib/types/**/*.d.mts` by name and by field vocabulary (`duration`, `position`, `message`, `color`, `hidden`, `visibility`, `tag`, `props`, `mapper`, `operation`, …) and judged by fields/contract, not by name. Limits: **static `.d.ts` reading only** — no runtime check, no upstream source read (nothing required it: every counterpart below is fully described by the shipped declarations); `@decaf-ts/ui-decorators` 1.8.0 does not export a `DcfToastOptions`-style name (the real names are `DecafToastOptions` / `DecafSpinnerOptions` / `DecafModalOptions`, and they are already imported here). A re-export line is counted as one record group, not per re-exported name.

## Summary

Headline: the owner's example is already resolved. There is **no local toast/spinner/modal option copy** in this checkout: `DecafToastOptions`, `DecafSpinnerOptions`, `DecafToastRole`, `IDecafToast` and `IDecafSpinner` are imported from `@decaf-ts/ui-decorators` at [types.ts:38](src/lib/shared/types.ts#L38), [constants.ts:12](src/lib/shared/constants.ts#L12) and consumed by `NgxToast`/`NgxSpinner` and the rendering engine. The real overlaps are narrower: four small literal unions, two dead aliases, two divergent constants/tables, and a set of local-vs-local duplicates found along the way.

Counts: 271 exported type declarations inventoried. The Findings tables carry **185 rows** (one per record, Ionic re-exports grouped); the remaining ≈85 component-theme declarations are listed by name under Keep local. Verdicts across the whole inventory:

- **reuse — 14**: 10 already in place (`FunctionLike`, `ElementSize`, `ElementPosition`, `HTML5InputType`, `WindowColorScheme`, `LayoutGridGap`, `AngularFieldDef`, `RenderDefinition`, `ICrudWizardSection`, the Ionic event re-exports); 4 actionable (`HideOnOp`, `ListItemProp`, `DecafComponentConstructor`, `ComponentMetadata`)
- **adapt — 10**: 3 already in place (`IComponentProperties`, `FlexPosition`, `FormLayoutGap`); 7 actionable (`ActionRole`, `ActionRoleValue`, `ToastPosition`, `ToastColor`, `ListItemPosition`, `IFormComponentProperties`, `MenuRefreshHandler`)
- **keep — 247** (161 detailed rows + the component-theme group)

Top 5 actionable duplicates, smallest first:

1. `DecafComponentConstructor` ([types.ts:566](src/lib/shared/types.ts#L566)) — not a constructor; aliases `DecafComponent<Model>` from ui-decorators and has **zero consumers**. Delete; use `DecafComponent<Model>` ([DecafComponent.d.mts:14](node_modules/@decaf-ts/ui-decorators/lib/types/ui/DecafComponent.d.mts#L14)).
2. `ComponentMetadata` ([interfaces.ts:443](src/lib/shared/interfaces.ts#L443)) — hand-written copy of Angular's component metadata, **zero consumers**. Delete (or use Angular's `Component`/`ComponentMirror`).
3. `HideOnOp` ([builders/model/theme.ts:79](src/lib/components/builders/model/theme.ts#L79)) — exactly `CrudOperationKeys` ([types.d.mts:200](node_modules/@decaf-ts/ui-decorators/lib/types/ui/types.d.mts#L200)).
4. `ListItemProp` ([builders/model/theme.ts:325](src/lib/components/builders/model/theme.ts#L325)) — exactly `UIListItemPosition` ([types.d.mts:261](node_modules/@decaf-ts/ui-decorators/lib/types/ui/types.d.mts#L261)).
5. `ActionRole` / `ActionRoleValue` split ([types.ts:513](src/lib/shared/types.ts#L513), [interfaces.ts:238](src/lib/shared/interfaces.ts#L238)) — our own `ActionRoles` superset (`+close`) versus ui-decorators' one; this exact divergence forces a cast at [modal-confirm.component.ts:287](src/lib/components/modal/modal-confirm.component.ts#L287) (documented in its MIGRATION NOTES, lines 12-15).

## Findings

Verdict legend: `reuse` = import theirs, delete/alias ours; `adapt` = derive from/extend theirs; `keep` = no honest counterpart, or ours is an intentional narrowing. "(done)" = the import already exists in this checkout, recorded for completeness.

### shared / types.ts

| Our type (`path:line`) | Purpose | Counterpart (installed package) | Verdict | Evidence / notes |
| --- | --- | --- | --- | --- |
| `InputFieldSize` [types.ts:54](src/lib/shared/types.ts#L54) | input height scale | `ElementSizes` [constants.d.mts:291](node_modules/@decaf-ts/ui-decorators/lib/types/ui/constants.d.mts#L291) | keep | intentional 3-value narrowing of a 12-value vocabulary |
| `ComponentProp<C>` [types.ts:63](src/lib/shared/types.ts#L63) | optional input map for a component type | none | keep | ui-decorators has no mapped-type helper; local duplicate `UiPageProps` noted below |
| `ElementColor` [types.ts:74](src/lib/shared/types.ts#L74) | semantic palette + `info`/`error` aliases | none in ui-decorators (Ionic `Color` lacks the aliases) | keep | |
| `ElementFill` [types.ts:95](src/lib/shared/types.ts#L95) | fill treatment | none | keep | |
| `ElementBoxShadow` [types.ts:105](src/lib/shared/types.ts#L105) | elevation scale | none | keep | |
| `TooltipColor` [types.ts:115](src/lib/shared/types.ts#L115) | tooltip palette subset | none | keep | |
| `ElementShape` [types.ts:125](src/lib/shared/types.ts#L125) | corner presets | none | keep | |
| `ElementExpand` [types.ts:132](src/lib/shared/types.ts#L132) | width expansion | `ElementSizes.block/full` [constants.d.mts:291](node_modules/@decaf-ts/ui-decorators/lib/types/ui/constants.d.mts#L291) | keep | same two values plus `undefined` |
| `ToastPosition` [types.ts:139](src/lib/shared/types.ts#L139) | toast anchor | `DecafToastOptions.position` [types.d.mts:301](node_modules/@decaf-ts/ui-decorators/lib/types/ui/types.d.mts#L301) | adapt | derive `DecafToastOptions['position']`; identical `'top'\|'bottom'\|'middle'` |
| `ToastLayout` [types.ts:146](src/lib/shared/types.ts#L146) | toast row arrangement | none (Ionic `ToastLayout` concept, not in ui-decorators) | keep | |
| `ToastColor` [types.ts:153](src/lib/shared/types.ts#L153) | toast color w/ autocomplete | `DecafToastOptions.color?: string` [types.d.mts:301](node_modules/@decaf-ts/ui-decorators/lib/types/ui/types.d.mts#L301) | adapt | keep `ElementColor` union, derive the string side from the option type |
| `IToastButton` [types.ts:160](src/lib/shared/types.ts#L160) | toast action button | none | keep | ui-decorators has no button contract |
| `IToastEventDetail` [types.ts:187](src/lib/shared/types.ts#L187) | toast lifecycle payload | none | keep | mirrors Ionic overlay detail, not ui-decorators |
| `ILoadingEventDetail` [types.ts:202](src/lib/shared/types.ts#L202) | loading lifecycle payload | none | keep | same |
| `TransactionResponse` [types.ts:216](src/lib/shared/types.ts#L216) | submit result union | none | keep | |
| `MapperEntry` [types.ts:225](src/lib/shared/types.ts#L225) | list mapper entry | `UIListItemElementMetadata.mapper` [types.d.mts:241](node_modules/@decaf-ts/ui-decorators/lib/types/ui/types.d.mts#L241) | keep | theirs is `Record<string,string>`; ours adds `sequence` and `valueParserFn` (documented owner decision 2026-10-14) |
| `MapperLike` [types.ts:233](src/lib/shared/types.ts#L233) | mapper shapes | same as above | keep | ours is a superset |
| `FunctionLike` [types.ts:245](src/lib/shared/types.ts#L245) | alias of `UIFunctionLike` | `UIFunctionLike` [types.d.mts:262](node_modules/@decaf-ts/ui-decorators/lib/types/ui/types.d.mts#L262) | reuse (done) | pure alias, filed as reuse for completeness |
| `HandlerLike` [types.ts:253](src/lib/shared/types.ts#L253) | function-or-class handler | none | keep | `UIEventHandler` [types.d.mts:263](node_modules/@decaf-ts/ui-decorators/lib/types/ui/types.d.mts#L263) has a different signature (bound instance + engine) |
| `ComparisonValidationKey` [types.ts:265](src/lib/shared/types.ts#L265) | comparison validators | `@decaf-ts/decorator-validation` source constant | keep | derives the owning package directly |
| `RawQuery` [types.ts:275](src/lib/shared/types.ts#L275) | adapter query description | none | keep | |
| `DecafRepositoryAdapter` [types.ts:298](src/lib/shared/types.ts#L298) | adapter + axios client | none | keep | |
| `DecafRepository` [types.ts:313](src/lib/shared/types.ts#L313) | repository specialization | none | keep | |
| `KeyValue` [types.ts:323](src/lib/shared/types.ts#L323) | `Record<string, any>` | none | keep | 583 references; a generic shape but not a ui-decorators concept |
| `ElementSize` [types.ts:332](src/lib/shared/types.ts#L332) | derived size union | `ElementSizes` [constants.d.mts:291](node_modules/@decaf-ts/ui-decorators/lib/types/ui/constants.d.mts#L291) | reuse (done) | |
| `ElementPosition` [types.ts:341](src/lib/shared/types.ts#L341) | derived positions | `ElementPositions` [constants.d.mts:311](node_modules/@decaf-ts/ui-decorators/lib/types/ui/constants.d.mts#L311) | reuse (done) | |
| `FlexPosition` [types.ts:350](src/lib/shared/types.ts#L350) | positions + flex words | `ElementPosition` (above) | adapt (done) | adds `stretch/middle/around/between` |
| `FieldUpdateMode` [types.ts:361](src/lib/shared/types.ts#L361) | change/blur/submit timing | none | keep | |
| `HTML5InputType` [types.ts:370](src/lib/shared/types.ts#L370) | derived HTML input union | `HTML5InputTypes` [constants.d.mts:202](node_modules/@decaf-ts/ui-decorators/lib/types/ui/constants.d.mts#L202) | reuse (done) | |
| `PossibleInputTypes` [types.ts:380](src/lib/shared/types.ts#L380) | Ionic + HTML type union | none | keep | Ionic `TextFieldTypes` is the other half |
| `AngularFieldDefinition` [types.ts:402](src/lib/shared/types.ts#L402) | Ionic input prop surface | `FieldProperties` [types.d.mts:121](node_modules/@decaf-ts/ui-decorators/lib/types/ui/types.d.mts#L121) | keep | ours is the *Angular/Ionic* side; ui-decorators' `FieldDefinition<T>` already intersects it (`props: T & FieldProperties`) at [engine/types.ts:23](src/lib/engine/types.ts#L23). Open item: [NgxRenderingEngine.ts:18-23](src/lib/engine/NgxRenderingEngine.ts#L18) MIGRATION NOTE 1 |
| `StringOrBoolean` [types.ts:420](src/lib/shared/types.ts#L420) | attribute coercion | none | keep | |
| `CrudFieldOption` [types.ts:429](src/lib/shared/types.ts#L429) | select/radio option union | none | keep | |
| `SelectOption` [types.ts:437](src/lib/shared/types.ts#L437) | select option | none | keep | |
| `RadioOption` [types.ts:445](src/lib/shared/types.ts#L445) | radio option | none | keep | |
| `CheckboxOption` [types.ts:453](src/lib/shared/types.ts#L453) | checkbox alias | none | keep | |
| `HTMLFormTarget` [types.ts:462](src/lib/shared/types.ts#L462) | form target | none in ui-decorators | keep | local duplicate `ButtonTarget` at [button/theme.ts:44](src/lib/components/button/theme.ts#L44) — see Local duplicates |
| `FormServiceControls` [types.ts:472](src/lib/shared/types.ts#L472) | control registry map | none | keep | |
| `FormParent` [types.ts:480](src/lib/shared/types.ts#L480) | `FormGroup \| FormArray` | none | keep | |
| `FormParentGroup` [types.ts:489](src/lib/shared/types.ts#L489) | parent tuple | none | keep | |
| `I18nResourceConfigType` [types.ts:497](src/lib/shared/types.ts#L497) | i18n config union | none | keep | |
| `WindowColorScheme` [types.ts:505](src/lib/shared/types.ts#L505) | derived scheme union | `WindowColorSchemes` [constants.d.mts:355](node_modules/@decaf-ts/ui-decorators/lib/types/ui/constants.d.mts#L355) | reuse (done) | the type derives from theirs, but a duplicate *constant* still exists — see Local duplicates |
| `ActionRole` [types.ts:513](src/lib/shared/types.ts#L513) | derived role union | `ActionRoles` [constants.d.mts:338](node_modules/@decaf-ts/ui-decorators/lib/types/ui/constants.d.mts#L338) | adapt | theirs lacks `close`; extend with `'close'` and drop the cast at [modal-confirm.component.ts:287](src/lib/components/modal/modal-confirm.component.ts#L287) |
| `LayoutGridGap` [types.ts:521](src/lib/shared/types.ts#L521) | derived gap union | `LayoutGridGaps` [constants.d.mts:324](node_modules/@decaf-ts/ui-decorators/lib/types/ui/constants.d.mts#L324) | reuse (done) | |
| `FormLayoutGap` [types.ts:529](src/lib/shared/types.ts#L529) | form gap vocabulary | `LayoutGridGaps` [constants.d.mts:324](node_modules/@decaf-ts/ui-decorators/lib/types/ui/constants.d.mts#L324) | adapt (done) | `FormLayoutGaps` [constants.ts:452](src/lib/shared/constants.ts#L452) extends theirs with `default`/`none` |
| `ListItemPosition` [types.ts:537](src/lib/shared/types.ts#L537) | list item slot | `UIListItemPosition` [types.d.mts:261](node_modules/@decaf-ts/ui-decorators/lib/types/ui/types.d.mts#L261) | adapt | ours adds `uid` ([constants.ts:248](src/lib/shared/constants.ts#L248)); **zero consumers today** — either adopt theirs + `'uid'` or delete |
| `AngularProvider` [types.ts:545](src/lib/shared/types.ts#L545) | DI provider union | none | keep | Angular's own two types |
| `PropsMapperFn` [types.ts:555](src/lib/shared/types.ts#L555) | directive prop → mapper fn | none | keep | |
| `DecafComponentConstructor` [types.ts:566](src/lib/shared/types.ts#L566) | "component constructor" | `DecafComponent<Model>` [DecafComponent.d.mts:14](node_modules/@decaf-ts/ui-decorators/lib/types/ui/DecafComponent.d.mts#L14) | reuse | misnomer (it is the *instance* contract) and **zero consumers** — delete the alias |
| `CrudEvent` [types.ts:574](src/lib/shared/types.ts#L574) | CRUD event intersection | none | keep | |
| `FilterCondition` [types.ts:584](src/lib/shared/types.ts#L584) | filter operators | none | keep | |
| `MenuFilterHandler` [types.ts:593](src/lib/shared/types.ts#L593) | route filter fn | none | keep | |
| `MenuBuildHandler` [types.ts:601](src/lib/shared/types.ts#L601) | menu build fn | none | keep | |
| `MenuRefreshHandler` [types.ts:609](src/lib/shared/types.ts#L609) | refresh alias | `UIFunctionLike` [types.d.mts:262](node_modules/@decaf-ts/ui-decorators/lib/types/ui/types.d.mts#L262) | adapt | already a bare alias of `UIFunctionLike`; keep the name only if the semantic alias is wanted |

### shared / interfaces.ts

| Our type (`path:line`) | Purpose | Counterpart | Verdict | Evidence / notes |
| --- | --- | --- | --- | --- |
| `IDcfTransactionContext<M>` [interfaces.ts:41](src/lib/shared/interfaces.ts#L41) | handler runtime context | none | keep | engine/directive contract (owner decision 2026-10-09) |
| `IDcfResolvedWrapperRepository` [interfaces.ts:69](src/lib/shared/interfaces.ts#L69) | wrapper child repo metadata | none | keep | |
| `IDcfResolvedTransactionContext<M>` [interfaces.ts:86](src/lib/shared/interfaces.ts#L86) | resolved repo + payload | none | keep | |
| `IDcfTransactionFinishContext<M>` [interfaces.ts:99](src/lib/shared/interfaces.ts#L99) | finalize outcome | none | keep | |
| `IDcfRouteOptionsMenu` [interfaces.ts:125](src/lib/shared/interfaces.ts#L125) | route menu metadata | none | keep | |
| `IDcfRouteOptions` [interfaces.ts:147](src/lib/shared/interfaces.ts#L147) | Angular route + menu | none | keep | extends Angular `Route` |
| `IDcfMenuHandlers` [interfaces.ts:160](src/lib/shared/interfaces.ts#L160) | menu handler bundle | none | keep | |
| `IDecafMenuConfig` [interfaces.ts:176](src/lib/shared/interfaces.ts#L176) | menu DI config | none | keep | |
| `IDecafComponent` [interfaces.ts:194](src/lib/shared/interfaces.ts#L194) | signal naming contract for components | `DecafComponent` class [DecafComponent.d.mts:14](node_modules/@decaf-ts/ui-decorators/lib/types/ui/DecafComponent.d.mts#L14) | keep | different concept (Angular `InputSignal`/`ModelSignal` names). Naming hazard: `IDecafComponent` vs `DecafComponent` sit one import apart and mean different things |
| `ActionRoleValue` [interfaces.ts:238](src/lib/shared/interfaces.ts#L238) | derived role union (local constant) | `ActionRoles` [constants.d.mts:338](node_modules/@decaf-ts/ui-decorators/lib/types/ui/constants.d.mts#L338) | adapt | duplicates `ActionRole` from a *different* constant; merge into one type |
| `IRenderedModel` [interfaces.ts:248](src/lib/shared/interfaces.ts#L248) | renderer id holder | `Renderable` [Renderable.d.mts:9](node_modules/@decaf-ts/ui-decorators/lib/types/model/Renderable.d.mts#L9) | keep | theirs is a `render()` contract, unrelated |
| `IComponentHolder` [interfaces.ts:259](src/lib/shared/interfaces.ts#L259) | DOM element holder | none | keep | |
| `IFormElement` [interfaces.ts:273](src/lib/shared/interfaces.ts#L273) | element + form group | none | keep | |
| `IFieldSetItem` [interfaces.ts:287](src/lib/shared/interfaces.ts#L287) | fieldset list row | none | keep | |
| `IFieldSetValidationEvent` [interfaces.ts:302](src/lib/shared/interfaces.ts#L302) | fieldset validation payload | none | keep | |
| `IFilterQueryItem` [interfaces.ts:322](src/lib/shared/interfaces.ts#L322) | filter criterion | none | keep | |
| `ISortObject` [interfaces.ts:340](src/lib/shared/interfaces.ts#L340) | sort spec | none | keep | |
| `IFilterQuery` [interfaces.ts:357](src/lib/shared/interfaces.ts#L357) | filter + sort | none | keep | |
| `IComponentProperties` [interfaces.ts:374](src/lib/shared/interfaces.ts#L374) | component input bag | `FieldProperties` [types.d.mts:121](node_modules/@decaf-ts/ui-decorators/lib/types/ui/types.d.mts#L121) + `IPagedComponentProperties` [types.d.mts:363](node_modules/@decaf-ts/ui-decorators/lib/types/ui/types.d.mts#L363) | adapt (done) | already `extends` both — the model to follow |
| `IFormComponentProperties` [interfaces.ts:394](src/lib/shared/interfaces.ts#L394) | form field input bag | `CrudFormField` [types.d.mts:329](node_modules/@decaf-ts/ui-decorators/lib/types/ui/types.d.mts#L329) | adapt | theirs = `FieldProperties + operation`; ours re-declares `operation`, `updateMode`, `formGroup`, `formControl` (already inherited) and adds `mergeInParent`. Extending `CrudFormField` would delete three duplicate members |
| `IComponentConfig` [interfaces.ts:418](src/lib/shared/interfaces.ts#L418) | dynamic component config | none | keep | |
| `ComponentMetadata` [interfaces.ts:443](src/lib/shared/interfaces.ts#L443) | Angular component metadata copy | Angular `Component` metadata (`@angular/core`) | reuse | **zero consumers** (`grep` finds only its own declaration); delete, or type against Angular's own metadata/`ComponentMirror` |
| `AngularDynamicOutput` [interfaces.ts:475](src/lib/shared/interfaces.ts#L475) | engine output type | `RenderingEngine<T, R>` [Rendering.d.mts:27](node_modules/@decaf-ts/ui-decorators/lib/types/ui/Rendering.d.mts#L27) | keep | it IS the `R` specialization: [NgxRenderingEngine.ts:313](src/lib/engine/NgxRenderingEngine.ts#L313) `extends RenderingEngine<AngularFieldDefinition, AngularDynamicOutput>` |
| `InputOption` [interfaces.ts:511](src/lib/shared/interfaces.ts#L511) | option row | none | keep | ui-decorators types options as `Record<string, unknown>[]` ([types.d.mts:121](node_modules/@decaf-ts/ui-decorators/lib/types/ui/types.d.mts#L121)) |
| `IListComponentRefreshEvent` [interfaces.ts:536](src/lib/shared/interfaces.ts#L536) | list refresh payload | none | keep | |
| `FormServiceControl` [interfaces.ts:550](src/lib/shared/interfaces.ts#L550) | form service entry | none | keep | |
| `IListItemCustomEvent` [interfaces.ts:570](src/lib/shared/interfaces.ts#L570) | list item event | none | keep | |
| `IBaseCustomEvent` [interfaces.ts:589](src/lib/shared/interfaces.ts#L589) | event base | none | keep | ui-decorators ships event *name* constants (`ComponentEventNames`), no event type |
| `IModelComponentSubmitEvent<M>` [interfaces.ts:615](src/lib/shared/interfaces.ts#L615) | submit result | none | keep | |
| `I18nResourceConfig` [interfaces.ts:635](src/lib/shared/interfaces.ts#L635) | i18n path config | none | keep | |
| `I18nToken` [interfaces.ts:650](src/lib/shared/interfaces.ts#L650) | i18n DI value | none | keep | |
| `ICrudFormEvent<M>` [interfaces.ts:671](src/lib/shared/interfaces.ts#L671) | CRUD form event | none | keep | `role: ActionRoleValue & CrudOperationKeys` already mixes both vocabularies |
| `IPaginationCustomEvent` [interfaces.ts:699](src/lib/shared/interfaces.ts#L699) | pagination event | none | keep | |
| `IDcfMenuItem` [interfaces.ts:727](src/lib/shared/interfaces.ts#L727) | menu item | none | keep | |
| `ICrudFormButtons` [interfaces.ts:791](src/lib/shared/interfaces.ts#L791) | form button config | none | keep | component-level option type |
| `ICrudFormSecondaryContext` [interfaces.ts:888](src/lib/shared/interfaces.ts#L888) | secondary-button disable ctx | none | keep | |
| `CrudFormFieldOptions` [interfaces.ts:911](src/lib/shared/interfaces.ts#L911) | crud-field options source | none | keep | |
| `IListEmptyOptions` [interfaces.ts:927](src/lib/shared/interfaces.ts#L927) | empty-state options | none | keep | |
| `IWindowResizeEvent` [interfaces.ts:952](src/lib/shared/interfaces.ts#L952) | resize payload | none | keep | |
| `IFileUploadError` [interfaces.ts:965](src/lib/shared/interfaces.ts#L965) | upload error | none | keep | |
| `ITabItem` [interfaces.ts:980](src/lib/shared/interfaces.ts#L980) | tab entry | none | keep | shadows `ITabItem` at [tab/theme.ts:14](src/lib/components/tab/theme.ts#L14) — see Local duplicates |
| `IRepositoryModelProps<M>` [interfaces.ts:1000](src/lib/shared/interfaces.ts#L1000) | repo + model metadata | none | keep | |
| `ILayoutModelContext` [interfaces.ts:1019](src/lib/shared/interfaces.ts#L1019) | layout model context | none | keep | |
| `ITooltipConfig` [interfaces.ts:1044](src/lib/shared/interfaces.ts#L1044) | tooltip options | none | keep | |
| `IObservableEvent` [interfaces.ts:1070](src/lib/shared/interfaces.ts#L1070) | repository notification | none | keep | exported publicly but **zero consumers** (only its declaration) — dead-surface candidate |

### shared / helpers.ts, constants.ts, SessionRamAdapter.ts

| Our type (`path:line`) | Purpose | Counterpart | Verdict | Evidence / notes |
| --- | --- | --- | --- | --- |
| `IDefinitionVisibility` [helpers.ts:989](src/lib/shared/helpers.ts#L989) | consumer visibility decision | `UIVisibilityResolution` [types.d.mts:212](node_modules/@decaf-ts/ui-decorators/lib/types/ui/types.d.mts#L212), `UIVisibilityProps` [types.d.mts:79](node_modules/@decaf-ts/ui-decorators/lib/types/ui/types.d.mts#L79) | keep | theirs is engine-side (`renderSatisfied/hideSatisfied/visible`); ours is the consumer table (`shouldSkip/shouldRenderHidden`) documented at [helpers.ts:1002-1016](src/lib/shared/helpers.ts#L1002) |
| `RouteDirections` [constants.ts:312](src/lib/shared/constants.ts#L312) | nav directions enum | none (`IDecafRouter.navigate` uses inline literals [IDecafRouter.d.mts:107](node_modules/@decaf-ts/ui-decorators/lib/types/ui/interfaces/IDecafRouter.d.mts#L107)) | keep | |
| `ComponentsTagNames` [constants.ts:333](src/lib/shared/constants.ts#L333) | library selectors | none | keep | our tags; builder `ComponentTag` repeats the values |
| `BaseComponentProps` [constants.ts:366](src/lib/shared/constants.ts#L366) | input-name constants | `BaseComponentProps`? not exported by ui-decorators | keep | |
| `ListComponentsTypes` [constants.ts:396](src/lib/shared/constants.ts#L396) | list flavour enum | none | keep | |
| `SessionRamConfig` [SessionRamAdapter.ts:51](src/lib/shared/SessionRamAdapter.ts#L51) | RAM adapter config extension | `RamConfig` (`@decaf-ts/core`) | keep | extends the owning package directly |

### engine / engine/uidecorators

| Our type (`path:line`) | Purpose | Counterpart | Verdict | Evidence / notes |
| --- | --- | --- | --- | --- |
| `IDcfModelSupport` [engine/interfaces.ts:24](src/lib/engine/interfaces.ts#L24) | form/list projection | none | keep | projection of `@uimodel`/`@uilistmodel` metadata, not a copy |
| `IDcfRoutesOptions` [engine/interfaces.ts:43](src/lib/engine/interfaces.ts#L43) | `provideDecafRoutes` options | none | keep | |
| `IDcfModelSource` [engine/interfaces.ts:58](src/lib/engine/interfaces.ts#L58) | model render source | none | keep | |
| `IDcfComponentSource` [engine/interfaces.ts:66](src/lib/engine/interfaces.ts#L66) | component render source | none | keep | |
| `IDcfRenderSource` [engine/interfaces.ts:78](src/lib/engine/interfaces.ts#L78) | source union | none | keep | |
| `IDcfRenderRequest` [engine/interfaces.ts:81](src/lib/engine/interfaces.ts#L81) | render request | none (ui `RenderingEngine.render` takes raw args [Rendering.d.mts:200](node_modules/@decaf-ts/ui-decorators/lib/types/ui/Rendering.d.mts#L200)) | keep | |
| `IDcfRenderSession` [engine/interfaces.ts:103](src/lib/engine/interfaces.ts#L103) | session lifecycle | none | keep | |
| `IDcfRenderResult` [engine/interfaces.ts:137](src/lib/engine/interfaces.ts#L137) | materialization result | none | keep | |
| `IDcfUiRouteView` [engine/interfaces.ts:157](src/lib/engine/interfaces.ts#L157) | route view config | none | keep | |
| `IDcfPageView` [engine/interfaces.ts:178](src/lib/engine/interfaces.ts#L178) | resolved view | none | keep | |
| `IDcfUiRouteConfig` [engine/interfaces.ts:193](src/lib/engine/interfaces.ts#L193) | route transformation config | none | keep | |
| `DynamicComponentEntry` [engine/types.ts:18](src/lib/engine/types.ts#L18) | registry entry | none | keep | |
| `AngularFieldDef` [engine/types.ts:23](src/lib/engine/types.ts#L23) | definition + entry | `FieldDefinition<T>` [types.d.mts:32](node_modules/@decaf-ts/ui-decorators/lib/types/ui/types.d.mts#L32) | reuse (done) | composes theirs; structurally identical to `RenderDefinition` [engine/types.ts:74](src/lib/engine/types.ts#L74) — see Local duplicates |
| `NodeContext` [engine/types.ts:28](src/lib/engine/types.ts#L28) | materialization args | none | keep | |
| `ResolvedUiGuardMetadata` [engine/types.ts:44](src/lib/engine/types.ts#L44) | guard metadata alias | none | keep | |
| `UiGuardSlotCallbacks` [engine/types.ts:47](src/lib/engine/types.ts#L47) | Angular guard slot | none | keep | |
| `ResolvedUiRouteConfig` [engine/types.ts:49](src/lib/engine/types.ts#L49) | enriched route | none | keep | |
| `RenderDefinition` [engine/types.ts:74](src/lib/engine/types.ts#L74) | public node shape | `FieldDefinition<T>` [types.d.mts:32](node_modules/@decaf-ts/ui-decorators/lib/types/ui/types.d.mts#L32) | reuse (done) | public alias of theirs; dedupe against `AngularFieldDef` |
| `DecafEnvConfig` [engine/types.ts:84](src/lib/engine/types.ts#L84) | environment config | `LoggingConfig` (`@decaf-ts/logging`) | keep | extends that package |
| `UiRouteSource` [engine/types.ts:101](src/lib/engine/types.ts#L101) | route source union | none | keep | |
| `UiRouteMenu` [engine/types.ts:109](src/lib/engine/types.ts#L109) | menu alias | none | keep | alias of our `IDcfRouteOptionsMenu` |
| `UiRouteViewModelSource` [engine/types.ts:112](src/lib/engine/types.ts#L112) | model source alias | none | keep | |
| `IUiPageConfig<P>` [engine/uidecorators/interfaces.ts:21](src/lib/engine/uidecorators/interfaces.ts#L21) | `@uipage` config | none (`uipageprop` in ui-decorators is a different, non-route decorator: [decorators.d.mts:427](node_modules/@decaf-ts/ui-decorators/lib/types/ui/decorators.d.mts#L427)) | keep | Angular route decorators are local additions |
| `IUiRoutesMetadata` [engine/uidecorators/interfaces.ts:65](src/lib/engine/uidecorators/interfaces.ts#L65) | `@uiroutes` metadata | none | keep | |
| `IUiGuardSlots` [engine/uidecorators/interfaces.ts:79](src/lib/engine/uidecorators/interfaces.ts#L79) | guard slots | none | keep | |
| `IUiPageEntry` [engine/uidecorators/interfaces.ts:97](src/lib/engine/uidecorators/interfaces.ts#L97) | resolved page entry | none | keep | |
| `UiPageProps<P>` [engine/uidecorators/types.ts:17](src/lib/engine/uidecorators/types.ts#L17) | page input map | none | keep | duplicates `ComponentProp<C>` [types.ts:63](src/lib/shared/types.ts#L63) plus `model` — see Local duplicates |
| `UiGuardInheritance` [engine/uidecorators/types.ts:29](src/lib/engine/uidecorators/types.ts#L29) | guard inheritance mode | none | keep | |
| `UiGuardMetadata` [engine/uidecorators/types.ts:38](src/lib/engine/uidecorators/types.ts#L38) | recorded guard metadata | none | keep | |
| `ModelLoader` [engine/uidecorators/types.ts:51](src/lib/engine/uidecorators/types.ts#L51) | lazy model loader | none | keep | |

### directives, services, storage, utils

| Our type (`path:line`) | Purpose | Counterpart | Verdict | Evidence / notes |
| --- | --- | --- | --- | --- |
| `ITooltipTheme` [directives/tooltip/config.ts:24](src/lib/directives/tooltip/config.ts#L24) | tooltip theme slots | none | keep | theme contract |
| `RepositoryObserverPayload` [directives/repository/config.ts:19](src/lib/directives/repository/config.ts#L19) | observer tuple | none | keep | |
| `IPageResult<M>` [directives/repository/config.ts:38](src/lib/directives/repository/config.ts#L38) | page read result | none | keep | paginator normalization is local knowledge |
| `IFormFieldTheme` [directives/form-field/config.ts:26](src/lib/directives/form-field/config.ts#L26) | form-field theme slots | none | keep | |
| Ionic event re-exports [directives/form-field/config.ts:9](src/lib/directives/form-field/config.ts#L9) | `InputChangeEventDetail` etc. | Ionic (`@ionic/core`) | reuse (done) | pure re-exports |
| `IAccessContext<R>` [directives/visible-when/config.ts:11](src/lib/directives/visible-when/config.ts#L11) | access rule context | none | keep | |
| `AccessRule` [directives/visible-when/config.ts:19](src/lib/directives/visible-when/config.ts#L19) | rule fn | none | keep | |
| `AccessRules` [directives/visible-when/config.ts:22](src/lib/directives/visible-when/config.ts#L22) | rule map | none | keep | |
| `IGridRowItem` [directives/grid/interfaces.ts:16](src/lib/directives/grid/interfaces.ts#L16) | grid row item | none | keep | |
| `IGridOffset` [directives/grid/interfaces.ts:38](src/lib/directives/grid/interfaces.ts#L38) | grid offset | none | keep | |
| `DecafMenuApi` [services/menu/menu.service.ts:22](src/lib/services/menu/menu.service.ts#L22) | menu toggle surface | none | keep | registry concept is Angular-local |
| `IDcfStorageBackend` [storage/interfaces.ts:2](src/lib/storage/interfaces.ts#L2) | storage driver | none | keep | encrypted storage is local |
| `IDcfKeyProvider` [storage/interfaces.ts:10](src/lib/storage/interfaces.ts#L10) | AES key provider | none | keep | |
| `IDcfStorageOptions` [storage/interfaces.ts:16](src/lib/storage/interfaces.ts#L16) | storage config | none | keep | |
| `NgxToastInstance` [utils/NgxToast.ts:6](src/lib/utils/NgxToast.ts#L6) | toast component alias | `IDecafToast` [IDecafToast.d.mts:11](node_modules/@decaf-ts/ui-decorators/lib/types/ui/interfaces/IDecafToast.d.mts#L11) | keep | ours is the concrete component class returned by `create`; the interface is already implemented at [NgxToast.ts:35](src/lib/utils/NgxToast.ts#L35) |

### components (non-theme)

| Our type (`path:line`) | Purpose | Counterpart | Verdict | Evidence / notes |
| --- | --- | --- | --- | --- |
| `ICrudWizardSection` [crud-wizard.component.ts:43](src/lib/components/crud-wizard/crud-wizard.component.ts#L43) | wizard section | `UIModelMetadata` [types.d.mts:187](node_modules/@decaf-ts/ui-decorators/lib/types/ui/types.d.mts#L187) | reuse (done) | its `items` is `UIModelMetadata[]` — the exact reuse being argued for |
| `LangToggleOption` [lang-toggle-button.component.ts:28](src/lib/components/utils/lang-toggle/lang-toggle-button.component.ts#L28) | language entry | none | keep | |
| `IImageTheme` [image.theme.ts:21](src/lib/components/image/image.theme.ts#L21) | image theme slots | none | keep | theme contract |
| `IImageGridTheme` [image-grid.theme.ts:19](src/lib/components/image/image-grid.theme.ts#L19) | image grid slots | none | keep | theme contract |

### components/builders/model/theme.ts (builder form state)

| Our type (`path:line`) | Purpose | Counterpart | Verdict | Evidence / notes |
| --- | --- | --- | --- | --- |
| `PropType` [theme.ts:33](src/lib/components/builders/model/theme.ts#L33) | builder primitive kinds | none | keep | maps `@decaf-ts/decorator-validation` `ModelBuilder` factories, no exported union there |
| `ComponentTag` [theme.ts:43](src/lib/components/builders/model/theme.ts#L43) | tag catalog for `@uielement` | our `ComponentsTagNames` [constants.ts:333](src/lib/shared/constants.ts#L333) | keep | values overlap the enum; the union also carries `input`/`textarea`/`app-select-field` |
| `LayoutCol` [theme.ts:62](src/lib/components/builders/model/theme.ts#L62) | `uilayoutprop` col | `UILayoutCol` [types.d.mts:260](node_modules/@decaf-ts/ui-decorators/lib/types/ui/types.d.mts#L260) | keep | theirs allows any number and `auto`/`expand`; ours deliberately narrows to `1\|2\|'half'\|'full'` |
| `OrderValue` [theme.ts:71](src/lib/components/builders/model/theme.ts#L71) | `uiorder` value | none | keep | `uiorder` accepts `'first'\|'last'\|number`, unexported |
| `HideOnOp` [theme.ts:79](src/lib/components/builders/model/theme.ts#L79) | hide-on operations | `CrudOperationKeys` [types.d.mts:200](node_modules/@decaf-ts/ui-decorators/lib/types/ui/types.d.mts#L200) | reuse | identical four strings; call sites: `UILayoutConfig.hideOn` [theme.ts:236](src/lib/components/builders/model/theme.ts#L236) |
| `ValidatorConfig` [theme.ts:88](src/lib/components/builders/model/theme.ts#L88) | builder validator state | `FieldProperties` [types.d.mts:121](node_modules/@decaf-ts/ui-decorators/lib/types/ui/types.d.mts#L121) | keep | ours uses nullable HTML-attribute names (`minlength`), theirs camelCase optional — not assignable |
| `UIElementConfig` [theme.ts:137](src/lib/components/builders/model/theme.ts#L137) | builder `@uielement` editor state | `UIElementMetadata` [types.d.mts:178](node_modules/@decaf-ts/ui-decorators/lib/types/ui/types.d.mts#L178) | keep | theirs is decorator metadata (`tag`+`props`); ours is the editable form model |
| `UILayoutConfig` [theme.ts:212](src/lib/components/builders/model/theme.ts#L212) | builder layout editor state | `UILayoutMetadata` [types.d.mts:250](node_modules/@decaf-ts/ui-decorators/lib/types/ui/types.d.mts#L250) | keep | same reason |
| `PropertyConfig` [theme.ts:245](src/lib/components/builders/model/theme.ts#L245) | one editable property | none | keep | |
| `ListItemProp` [theme.ts:325](src/lib/components/builders/model/theme.ts#L325) | `uilistprop` slot | `UIListItemPosition` [types.d.mts:261](node_modules/@decaf-ts/ui-decorators/lib/types/ui/types.d.mts#L261) | reuse | identical four strings; call sites: [theme.ts:310](src/lib/components/builders/model/theme.ts#L310), [theme.ts:412](src/lib/components/builders/model/theme.ts#L412), [theme.ts:430-435](src/lib/components/builders/model/theme.ts#L430) |
| `UiChildConfig` [theme.ts:333](src/lib/components/builders/model/theme.ts#L333) | builder `@uichild` editor state | none (ui-decorators `uichild` takes an untyped props bag) | keep | |
| `InnerModelErrors` [theme.ts:376](src/lib/components/builders/model/theme.ts#L376) | nested builder errors | none | keep | |
| `ListItemPropOption` [theme.ts:408](src/lib/components/builders/model/theme.ts#L408) | catalog row | none | keep | |
| `ModelConfig` [theme.ts:478](src/lib/components/builders/model/theme.ts#L478) | builder model state | none | keep | |
| `ModelBuilderBlacklistKey` [theme.ts:470](src/lib/components/builders/model/theme.ts#L470) | blacklist key | none | keep | derives decorator `.name` values |
| `RenderComponentExtraKind` [theme.ts:609](src/lib/components/builders/model/theme.ts#L609) | extra control kind | none | keep | |
| `RenderComponentExtra` [theme.ts:619](src/lib/components/builders/model/theme.ts#L619) | extra prop descriptor | none | keep | |
| `RenderComponentOption` [theme.ts:647](src/lib/components/builders/model/theme.ts#L647) | render component catalog row | none | keep | |
| `ComponentTagOption` [theme.ts:736](src/lib/components/builders/model/theme.ts#L736) | tag catalog row | none | keep | |
| `IModelBuilderTheme` [theme.ts:991](src/lib/components/builders/model/theme.ts#L991) | builder theme slots | none | keep | theme contract |

### components (theme contracts, actionable subset)

| Our type (`path:line`) | Purpose | Counterpart | Verdict | Evidence / notes |
| --- | --- | --- | --- | --- |
| `ITabItem` [tab/theme.ts:14](src/lib/components/tab/theme.ts#L14) | tab entry | none | keep | duplicates [interfaces.ts:980](src/lib/shared/interfaces.ts#L980) with a different shape (`title` required here; `description` there) — see Local duplicates |
| `ButtonTarget` [button/theme.ts:44](src/lib/components/button/theme.ts#L44) | anchor target | none in ui-decorators | keep | byte-identical to `HTMLFormTarget` [types.ts:462](src/lib/shared/types.ts#L462) — see Local duplicates |
| `CardRouterDirection` [card/theme.ts:16](src/lib/components/card/theme.ts#L16) | card nav direction | none | keep | duplicates `RouteDirections` [constants.ts:312](src/lib/shared/constants.ts#L312) values — see Local duplicates |

The remaining ≈85 theme-contract interfaces and component narrowing types (badge, button, icon, offcanvas, image, spinner, loading, toast, modal, section, page, card, container, list, table, editable-table, form-elements family, file-upload, alert, add-properties, pagination, filter, menu, searchbar, structure, crud-form, crud-field, crud-wizard, progress, empty-state) have no counterpart in the installed package; they are listed by name under Keep local.

## Local duplicates (ours vs ours)

Found while comparing against ui-decorators; they are not ui-decorators overlaps but they are the same defect class the owner suspected.

| Duplicate A | Duplicate B | Note |
| --- | --- | --- |
| `HTMLFormTarget` [types.ts:462](src/lib/shared/types.ts#L462) | `ButtonTarget` [button/theme.ts:44](src/lib/components/button/theme.ts#L44) | identical unions; one should re-export the other |
| `RouteDirections` [constants.ts:312](src/lib/shared/constants.ts#L312) | `CardRouterDirection` [card/theme.ts:16](src/lib/components/card/theme.ts#L16) | same three strings; the enum exists for exactly this |
| `ITabItem` [interfaces.ts:980](src/lib/shared/interfaces.ts#L980) | `ITabItem` [tab/theme.ts:14](src/lib/components/tab/theme.ts#L14) | same name, divergent shape; the only consumers ([tab.component.ts:32](src/lib/components/tab/tab.component.ts#L32)) import the theme one |
| `AngularFieldDef` [engine/types.ts:23](src/lib/engine/types.ts#L23) | `RenderDefinition` [engine/types.ts:74](src/lib/engine/types.ts#L74) | structurally identical (`FieldDefinition<AngularFieldDefinition> & { component? }`) |
| `ComponentProp<C>` [types.ts:63](src/lib/shared/types.ts#L63) | `UiPageProps<P>` [engine/uidecorators/types.ts:17](src/lib/engine/uidecorators/types.ts#L17) | the second is the first plus `model` |
| `ActionRole` [types.ts:513](src/lib/shared/types.ts#L513) | `ActionRoleValue` [interfaces.ts:238](src/lib/shared/interfaces.ts#L238) | same derived union from two different `ActionRoles` constants |
| `ActionRoles` [constants.ts:195](src/lib/shared/constants.ts#L195) | `ActionRoles` (`@decaf-ts/ui-decorators` [constants.d.mts:338](node_modules/@decaf-ts/ui-decorators/lib/types/ui/constants.d.mts#L338)) | ours adds `close`; the divergence is what forces the cast in [modal-confirm.component.ts](src/lib/components/modal/modal-confirm.component.ts#L287) |
| `WindowColorSchemes` [constants.ts:231](src/lib/shared/constants.ts#L231) | `WindowColorSchemes` (ui-decorators [constants.d.mts:355](node_modules/@decaf-ts/ui-decorators/lib/types/ui/constants.d.mts#L355)) | identical objects; `types.ts:21` imports theirs while [base.directive.ts:43](src/lib/directives/base/base.directive.ts#L43) and [media.service.ts:21](src/lib/services/media/media.service.ts#L21) import ours |
| `ListItemPositions` [constants.ts:248](src/lib/shared/constants.ts#L248) | `UIListItemPosition` (ui-decorators [types.d.mts:261](node_modules/@decaf-ts/ui-decorators/lib/types/ui/types.d.mts#L261)) | ours adds `uid`; the derived type has no consumer |

Related, non-type: `parseValueByType`/`parseToNumber`/`escapeHtml` are copied from ui-decorators at [engine/uidecorators/utils.ts:35](src/lib/engine/uidecorators/utils.ts#L35) as a **documented temporary** pending BUG-14-12-2026-05/-06; the package's own versions live at [utils.d.mts:23-34](node_modules/@decaf-ts/ui-decorators/lib/types/ui/utils.d.mts#L23).

## Keep local

Grouped by reason; names only.

- **Angular signal/DI contracts** — `IDecafComponent`, `IComponentHolder`, `IFormElement`, `IComponentConfig`, `AngularProvider`, `ComponentProp`, `AngularFieldDefinition`, `PossibleInputTypes`, `FieldUpdateMode`, `StringOrBoolean`, `AngularDynamicOutput`, `FormServiceControl(s)`, `FormParent`, `FormParentGroup`.
- **Rendering-engine contracts** — `IDcfModelSupport`, `IDcfRenderRequest`, `IDcfRenderSession`, `IDcfRenderResult`, `IDcfRenderSource`, `IDcfModelSource`, `IDcfComponentSource`, `IDcfRoutesOptions`, `IDcfUiRouteView`, `IDcfPageView`, `IDcfUiRouteConfig`, `DynamicComponentEntry`, `NodeContext`, `DecafEnvConfig`, `ResolvedUiGuardMetadata`, `UiGuardSlotCallbacks`, `ResolvedUiRouteConfig`, `UiRouteSource`, `UiRouteMenu`, `UiRouteViewModelSource`.
- **Route decorators (local additions, absent upstream)** — `IUiPageConfig`, `IUiRoutesMetadata`, `IUiGuardSlots`, `IUiPageEntry`, `UiGuardInheritance`, `UiGuardMetadata`, `ModelLoader`, `IDcfRouteOptions`, `IDcfRouteOptionsMenu`, `IDcfMenuHandlers`, `IDecafMenuConfig`, `IDcfMenuItem`, `RouteDirections`, `ComponentsTagNames`, `BaseComponentProps`, `ListComponentsTypes`.
- **Transaction/persistence contracts** — `IDcfTransactionContext`, `IDcfResolvedWrapperRepository`, `IDcfResolvedTransactionContext`, `IDcfTransactionFinishContext`, `TransactionResponse`, `RawQuery`, `DecafRepositoryAdapter`, `DecafRepository`, `IRepositoryModelProps`, `ILayoutModelContext`, `IObservableEvent`, `SessionRamConfig`.
- **Event payloads** — `IBaseCustomEvent`, `ICrudFormEvent`, `IListItemCustomEvent`, `IModelComponentSubmitEvent`, `IPaginationCustomEvent`, `IToastEventDetail`, `ILoadingEventDetail`, `IListComponentRefreshEvent`, `CrudEvent`, `IToastButton`, `ICrudFormButtons`, `ICrudFormSecondaryContext`, `CrudFormFieldOptions`, `IListEmptyOptions`, `InputOption`, `SelectOption`, `RadioOption`, `CheckboxOption`, `CrudFieldOption`, `IFilterQuery(Item)`, `ISortObject`, `FilterCondition`, `IWindowResizeEvent`, `IFileUploadError`, `I18nResourceConfig`, `I18nToken`, `I18nResourceConfigType`, `ITooltipConfig`, `TooltipColor`, `KeyValue`, `HandlerLike`, `PropsMapperFn`.
- **Access control (local `@uiguard`/`*visibleWhen`)** — `IAccessContext`, `AccessRule`, `AccessRules`.
- **Layout/grid contracts** — `IGridRowItem`, `IGridOffset`, `IDefinitionVisibility`.
- **Storage (encrypted)** — `IDcfStorageBackend`, `IDcfKeyProvider`, `IDcfStorageOptions`.
- **Builder form state** — `PropType`, `ComponentTag`, `LayoutCol`, `OrderValue`, `ValidatorConfig`, `UIElementConfig`, `UILayoutConfig`, `PropertyConfig`, `UiChildConfig`, `InnerModelErrors`, `ListItemPropOption`, `ModelConfig`, `ModelBuilderBlacklistKey`, `RenderComponentExtraKind`, `RenderComponentExtra`, `RenderComponentOption`, `ComponentTagOption`.
- **Theme slot contracts (no counterpart by design)** — `IAddPropertiesTheme`, `IAlertTheme`, `IBadgeTheme`, `BadgeColor`, `BadgeShape`, `BadgeSize`, `BadgeAriaLive`, `IModelBuilderTheme`, `IButtonTheme`, `ButtonExpand`, `ButtonFlex`, `ButtonSize`, `ButtonType`, `ICardTheme`, `CardSize`, `IContainerTheme`/`ContainerSizes`, `ICrudFormTheme`, `ICrudFieldTheme`, `ICrudWizardTheme`, `IEmptyStateTheme`, `IEditableTableTheme`, `IEditableTableColumn`, `IEditableTableColumnType`, `IEditableTableCellEditEvent`, `IEditableTableRowEvent`, `IFieldsetTheme`, `IFileUploadTheme`, `IFilterTheme`, `ICheckboxTheme`, `IPasswordFieldTheme`, `IErrorMessageTheme`, `ISelectTheme`, `ITextAreaTheme`, `IRadioTheme`, `RadioMode`, `IMultiSelectTheme`, `ILabelTheme`, `IMultiInputTheme`, `IMultiInputRowStates`, `IPinTheme`, `PinInputType`, `PinFill`, `PinReasonPosition`, `PinStage`, `IPinCodeCompleteEvent`, `IPinModalProps`, `IFileInputTheme`, `ITimePickerTheme`, `IDatePickerTheme`, `IInputFieldTheme`, `IRangeTheme`, `RangeSize`, `InputFieldSize`, `IIconTheme`, `IconSize`, `IconColor`, `IconShape`, `IImageTheme`, `IImageGridTheme`, `IResponsiveImageTheme`, `ITwoColumnImageGridTheme`, `IThreeColumnImageGridTheme`, `IListTheme`, `IListItemResolved`, `IListMetadata`, `PopoverElement`, `ILoadingTheme`, `LoadingSpinnerName`, `IMenuTheme`, `IModalTheme`, `IModalConfirmTheme`, `ModalOverlayElement`, `IOffcanvasTheme`, `IOffcanvasCloseButtonProps`, `IOffcanvasCloseSettings`, `OffcanvasSide`, `OffcanvasMode`, `OffcanvasState`, `OffcanvasCloseVariant`, `IPageTheme`, `IPaginationTheme`, `IProgressTheme`, `ISearchbarTheme`, `DebounceReturnType`, `ISectionTheme`, `SectionPadding`, `IHeaderTheme`, `IShellTheme`, `ISpinnerTheme`, `SpinnerName`, `SpinnerSize`, `ITabPanelContext`, `ITabTheme`, `TabPosition`, `TabMode`, `ITableTheme`, `IToastTheme`, `ITooltipTheme`, `IFormFieldTheme`, `LangToggleOption`, `ICrudWizardSection`, `ElementColor`, `ElementFill`, `ElementBoxShadow`, `ElementShape`, `ElementExpand`, `ToastLayout`, `AngularFieldDefinition`-family aliases.

## Suggested order of work

1. **Delete dead exported aliases** (no call sites, zero risk): `DecafComponentConstructor` [types.ts:566](src/lib/shared/types.ts#L566) → use `DecafComponent<Model>`; `ComponentMetadata` [interfaces.ts:443](src/lib/shared/interfaces.ts#L443); `ListItemPosition` [types.ts:537](src/lib/shared/types.ts#L537); evaluate `IObservableEvent` [interfaces.ts:1070](src/lib/shared/interfaces.ts#L1070) (exported, unused). Public-surface removal — confirm against the version bump policy first.
2. **Adopt `CrudOperationKeys` and `UIListItemPosition`** in the builder: replace `HideOnOp` [theme.ts:79](src/lib/components/builders/model/theme.ts#L79) and `ListItemProp` [theme.ts:325](src/lib/components/builders/model/theme.ts#L325); call sites are the two config interfaces and `LIST_ITEM_PROPS` [theme.ts:430](src/lib/components/builders/model/theme.ts#L430). Type-compatible, no runtime change.
3. **Collapse the `ActionRole` split**: derive one type from ui-decorators' `ActionRoles` plus `'close'`, replace `ActionRoleValue`, and remove the `as unknown as ActionRole` cast at [modal-confirm.component.ts:287](src/lib/components/modal/modal-confirm.component.ts#L287) (and the MIGRATION NOTE entry). Doing this before any other modal work avoids calcifying the cast.
4. **One `WindowColorSchemes`**: delete the local constant [constants.ts:231](src/lib/shared/constants.ts#L231), import ui-decorators' in [base.directive.ts:43](src/lib/directives/base/base.directive.ts#L43) and [media.service.ts:21](src/lib/services/media/media.service.ts#L21). Values are identical today, so behavior is unchanged; it removes a future drift point.
5. **Derive the toast types**: `ToastPosition = DecafToastOptions['position']` and `ToastColor = ElementColor | NonNullable<DecafToastOptions['color']>` at [types.ts:139](src/lib/shared/types.ts#L139) — call sites (`toast.component.ts`, `alert.component.ts`, theme maps) keep the same names.
6. **`IFormComponentProperties extends CrudFormField`** [interfaces.ts:394](src/lib/shared/interfaces.ts#L394): drops the re-declared `operation` and the duplicated `updateMode`/`formGroup`/`formControl`, leaves `mergeInParent`.
7. **Local dedupe pass** (see Local duplicates): pick one `ITabItem`; `ButtonTarget = HTMLFormTarget`; `CardRouterDirection = RouteDirections` (or a derived union); merge `AngularFieldDef`/`RenderDefinition`; make `UiPageProps` compose `ComponentProp`.
8. **Optional contract wiring** (`adapt`, no type deletion): declare `NgxRouterService implements IDecafRouter` ([router.service.ts:31](src/lib/services/router/router.service.ts#L31)); it is already returned as `IDecafRouter` by [NgxRenderingEngine.ts:397](src/lib/engine/NgxRenderingEngine.ts#L397), and the engine's `getModal` cast is documented as blocked on the signal convention ([NgxRenderingEngine.ts:30-36](src/lib/engine/NgxRenderingEngine.ts#L30)).
9. **Not a type change, same family**: delete local `parseValueByType`/`escapeHtml` copy ([engine/uidecorators/utils.ts:35](src/lib/engine/uidecorators/utils.ts#L35)) once BUG-14-12-2026-05/-06 land upstream; keep the TODO until then.

No code was changed; this report is the only file written.

STATUS: DONE
