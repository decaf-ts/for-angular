# DcfModelBuilderComponent (`ngx-decaf-model-builder`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

Interactive builder that assembles a Decaf model at runtime: model-level settings (name,
description, `uimodel`/`uilayout`/`uilistmodel` tags plus per-render-component extras) and a
property list where each entry configures validators, `@uielement`, `@uilayoutprop`,
`@uiorder`, `@hideOn` and `@uilistprop` decorators. Building runs the `ModelBuilder`
pipeline; with `preview` enabled the built instance renders live through the unified
renderer in CREATE mode. Extends `DcfBaseDirective`. Registered via `@Dynamic()`.

Lives in the secondary entry point `@decaf-ts/for-angular/builders` (source `src/builders/`).

> **Shared selector limit:** `ngx-decaf-model-builder` is also the selector of
> `GraphModelBuilderHostComponent` in the `diagrams` entry point. A template that imports
> both classes gets two components for the same tag; import only the one you place. The
> diagrams host forwards only `definition` and `structuredOutputMode` and subscribes to
> `structuredOutputChangeEvent`; bind the other builder inputs below on
> `DcfModelBuilderComponent`.

## Consumer API

```ts
import {
  DcfModelBuilderComponent,
  ModelBuilderBlacklist,
  modelBuilderTheme,
} from '@decaf-ts/for-angular/builders';
```

```html
<ngx-decaf-model-builder
  [theme]="theme"                       <!-- Partial<IModelBuilderTheme> override -->
  [preview]="true"                      <!-- live preview panel (default true) -->
  [flavour]="'ram'"                     <!-- uses() flavour on the built class; '' by default -->
  [blacklist]="[ModelBuilderBlacklist.HIDEON]" <!-- sections to hide -->
  [inputModelConstructor]="MyModel"     <!-- load editor state from a class -->
  [inputModel]="modelInstance"          <!-- or from an instance (constructor wins) -->
  [structuredOutputMode]="false"        <!-- true adds the editor state to structuredOutputChangeEvent -->
  [definition]="savedDefinition"        <!-- object or JSON string with a non-empty model name -->
  (structuredOutputChangeEvent)="onDefinition($event)" <!-- { model } after a successful build -->
  (modelBuildEvent)="onBuilt($event)"   <!-- Model | Constructor<Model> on every build -->
  (childErrorsEvent)="onChildErrors($event)" <!-- InnerModelErrors from nested builders -->
/>
```

The entry is one bundle with the dashboard builder: a consumer of the model builder installs
`gridstack` too (optional peer of the package).

> **Breaking change — programmatic access (ui-decorators adoption).** The live preview input
> signal member was renamed from `preview` to `previewEnabled`; the template input name is
> unchanged (`[preview]` is its alias, and `setInput('preview', false)` still works). Read it
> programmatically as `builder.previewEnabled()`. The inherited `DecafComponent` base now
> declares a `preview()` method returning `Promise<void>`, so `builder.preview()` resolves to
> that base method — a truthy value — instead of the boolean signal; `if (builder.preview())`
> always takes the true branch. There is no compatibility shim: an `async` override can never
> return a falsy boolean.

Exported types: `IModelBuilderTheme`, `ModelConfig`, `PropertyConfig`, `ValidatorConfig`,
`UIElementConfig`, `UILayoutConfig`, `UiChildConfig`, `InnerModelErrors`, `ModelBuilderBlacklistKey`,
`PropType`, `ComponentTag`, `LayoutCol`, `OrderValue`. `modelBuilderTheme` is the default class
map and `ModelBuilderBlacklist` the section keys accepted by `blacklist`.

### Registration

- **Direct template import:** importing `DcfModelBuilderComponent` runs its `@Dynamic()`
  registration under `ngx-decaf-model-builder`; add it to the consuming component's `imports`.
- **Page model (lazy route):** list it once in the route model's `static ngxProviders`:

  ```ts
  @uimodel('ngx-decaf-model-builder')
  @model()
  export class MyModelBuilderPageModel extends Model {
    static ngxProviders = [DcfModelBuilderComponent];
  }
  ```

- **Graph editor host (`diagrams` entry):** provide the token so the host renders this builder
  instead of the JSON textarea fallback:

  ```ts
  { provide: GRAPH_MODEL_BUILDER_COMPONENT, useValue: DcfModelBuilderComponent }
  ```

  The host forwards only inputs the registered component declares; this component declares
  `definition` and `structuredOutputMode`, so the host passes both and forwards
  `structuredOutputChangeEvent`.

State is exposed as signals (no persistence — the host owns it): `modelConfig`,
`properties`, `builtModel`, `buildError`, `buildInfo` (`{ name, count, props }`). Build
gates: `canBuild` requires a non-empty model name, every property named, at least one
primary key, and no pending child build errors; `MAX_PROPERTIES` caps the list.
Actions: `buildModel()`, `reset()`,
`loadExample()` (seeds the upstream "User" sample with its `id` primary key), `addProperty()`,
`removeProperty(i)`, `moveProperty(i, ±1)`, `toggleExpanded(i)`,
`handlePrimaryKeyChange(i, value)` (single-pk toggle).

The `structuredOutputChangeEvent` output emits exactly once at the end of each successful
`buildModel()` call. Off by default (`structuredOutputMode` false) the payload is exactly
`{ model: '<trimmed model name>' }`; with `structuredOutputMode` true it is
`{ model, modelConfig, properties }` plus any extra fields loaded through `definition`
(e.g. `instructions`), so a graph node reopened with the saved value shows the authored
definition again. It does not emit when a build fails.

The optional `definition` input (object or JSON string carrying a non-empty string `model`)
restores the editor state without building or emitting: `modelConfig` and `properties`
restore the full definition, a definition with only `model` restores the model name, and
invalid or empty values are ignored. Clearing `definition` while the builder is open is
ignored too: the editor keeps its current state. Constructors are not serialized, so a child
`model` property comes back with its saved settings but without the built child: build the child
again before the parent, or the build fails with `errors.missing_child_model`. The builder fingerprints the last applied/emitted
definition, so its own emitted echo (the host binding it back) never reloads or wipes user
edits.

Because the built model's tags must resolve at render time, the component provides the
engine registration itself, next to the token nested builders use to find their parent:

```ts
providers: [{ provide: MODEL_BUILDER_PARENT, useExisting: forwardRef(() => DcfModelBuilderComponent) },
  { provide: CPTKN, useValue: provideDecafDynamicComponents(
  DcfCrudFormComponent, DcfCrudFieldComponent, DcfCrudWizardComponent,
  DcfFileUploadComponent, DcfSearchbarComponent, DcfTableComponent,
  DcfListComponent, DcfFieldsetComponent) }]
```

### Behavior contracts

- **Build pipeline** (`buildModel`): class decorators first — `uimodel(renderTag)`,
  `uilayout(layoutTag || renderTag, cols, rows, resolvedExtras)` only while the
  `hasUilayout` toggle is set (off clears the `uilayout` metadata instead of decorating, so
  the render-component extras do not apply either), optional `uilistmodel`, optional
  model description (an empty one clears the class description), and `uses(flavour)` when
  the `flavour` input is set; then per property the primitive attribute (`string`/`number`/`date`/
  `instance` for boolean, or the child constructor for `model` — a `model` property without a
  built child fails with the localized `errors.missing_child_model`),
  the validators (required/min/max/minlength/maxlength/pattern/email/url) and one optional
  decorator per toggle — each applies or CLEARS its metadata when switched off:
  `description()` (empty description clears), `uielement` (off also resets `hideOn` to
  `[]`), `uilayoutprop(col,row)`, the `pk()` primary-key decorator, and
  `uilistprop(listProp, extraProps)` (kept last so the list mapping lands on the final
  decorated attribute), then optional `uiorder` and `hideOn(...)`. After the loop the build
  sweeps the stale metadata of every renamed property (`previousPropertyNames`) out of both
  the `properties` and the UI reflect buckets. A model without any primary key fails with
  the localized `errors.missing_primary_key`. Failures populate `buildError` and clear
  `builtModel`; successes fill `buildInfo`.
- **Decorator toggles** (parity with the upstream optional decorators): `uielement` reads
  as ON when `undefined` (legacy configs); `uilayoutprop` and `uilistpropOn` read as OFF
  when `undefined`. When `uilistpropOn` is set, the list slot NAME comes from the
  `listProp` select (deliberate local adaptation — the upstream free-text name input is the
  restricted select) and extra props come from the embedded `ngx-decaf-add-properties`.
- **Input model loading** (`inputModelConstructor` / `inputModel`): the constructor wins
  over the instance; `loadInputModel` reads the model-level `uimodel`/`uilayout`/
  `uilistmodel` tags and per-property `uielement`/`uilistprop`/`uilayoutprop`/`hidden`/
  `order`/description/validation/design-type metadata back into the editor, mapping the
  primary key through the `DBKeys.ID` property metadata. The effect only reacts to IDENTITY
  changes — re-setting the same instance never wipes user edits. After a build whose
  generated class name matches the input class, `mergeModelMetadata` folds the fresh
  `properties`/`validation`/`ui` buckets into the registered class (its repositories and
  database decorators stay). A loaded `uilistprop` name feeds `listProp` only when it
  matches a known slot; its extra props always land in `uilistpropProps`.
- **Single primary key** (`handlePrimaryKeyChange`): a model declares at most one —
  checking one property's "Primary Key" checkbox (advanced panel) clears the flag from
  every other (upstream `deselectPrimaryKeys` semantics); the property header shows the
  `pk` badge while set.
- **Default values** (`resolveDefaultValues` / `instantiateWithDefaults`): each property
  may carry a default; the build coerces per type (empty string = no default, numbers must
  be finite, dates parse from string/number, booleans must be real booleans — an invalid
  value fails the build with a localized `errors.invalid_*_default`) and the built model is
  a `ModelWithDefaults` subclass whose constructor re-assigns every default per instance
  (shared `Date` defaults are copied, never shared) while keeping the generated class name.
  The boolean default select speaks in `'true'`/`'false'`/`''` and the handler stores a
  real boolean.
- **Extra render props** (`resolveRenderProps`): booleans always carry (string `'true'`
  coerced), numbers fall back to declared defaults, texts must be non-empty, and page
  `titles` parse from a comma-separated raw string into section objects.
- **Label auto-sync**: renaming a property keeps the auto-generated capitalized label in
  sync until the user set an explicit label.
- **Numeric coercions mirror upstream**: empty layout row/`layoutCols`/`layoutRows` fall
  back to `1`; empty order number and validator bounds clear to `null`.
- **Options parsing**: `ui.options` strings like `'admin:Administrator, user:Regular User'`
  become `{ text, value }` options.
- **Child models** (`type: 'model'`): switching the data type to `model` resets the default
  value and wires `uiChild` (tag, isArray, serialize, extra props via the embedded
  `ngx-decaf-add-properties` with `readonlyProperties="['name','multiple']"`, and a nested
  `ngx-decaf-model-builder` with `flavour="ram"` and no preview). The nested builder's
  `modelBuildEvent` event lands through `updatedChild`; its `childErrorsEvent` arrive at
  `setInnerBuildErrors` and join `canBuild` plus the button error list. A builder nested
  inside another one (`isChildBuilder`, detected through the `MODEL_BUILDER_PARENT` DI token)
  hides its build button, shows the "built automatically" line and rebuilds on every configuration change
  through a 500 ms debounce; `modelBuildEvent` emits the built model on every successful build.

## Gotchas (do not regress)

- **Extra render props must ride on the `uilayout` call, not `uimodel`**: the engine merge
  (`toFieldDefinition`) shallow-merges class decorators with the uilayout props object
  winning, so props on `uimodel` are dropped whenever a `uilayout` is present (commented at
  the call site).
- **`listProp` is optional per property** (flagged parity decision, pending owner review) —
  the upstream `uilistprop` toggle made the slot optional; the LIST_ITEM_PROPS select stays
  and feeds the decorator name while the toggle is on, but nothing enforces a slot anymore.
- **Metadata cleanup is build-time and rename-driven**: renaming a property queues the old
  name in `previousPropertyNames`; the NEXT build sweeps it. Renaming and never building
  again leaves the stale metadata in the editor state only (no persistence).
- **Every tag the builder can render must be engine-registered before preview** — the
  `providers` block exists exactly for that; removing entries breaks the preview at render
  time, not at build time.
- **Property ordering matters**: decorators apply in array order; `uilistprop` is pushed
  last so the list mapping always lands on the final decorated attribute.
- **Hide sections with `[attr.hidden]`, never `[hidden]`**: on `ngx-decaf-*` hosts the
  plain `[hidden]` binding is swallowed by the form-field directive's `hidden` model input
  (a visibility contract of its own) and never reaches the DOM. The blacklist gates use
  `[attr.hidden]="cond ? '' : null"`.
- **The build button label lists the errors** (`getErrors`) while the model is not
  buildable and properties exist; it reads the standard label otherwise.
- **State lives in signals, not inputs** — there is no two-way binding contract; hosts that
  need the built model read `builtModel()` or listen to `structuredOutputChangeEvent`.
- **Nested-builder detection is DI-based (`MODEL_BUILDER_PARENT` with `skipSelf`)**: the diagrams
  host wrapper shares the `ngx-decaf-model-builder` tag, so the old ancestor-tag walk classified
  the workflow-editor builder as a nested child builder (no Build button, debounced auto-build on
  every state change). Never reintroduce a DOM tag walk.
- **`structuredOutputMode` false keeps `{ model }` only**: plain-consumer and nested-builder output
  must not gain the `modelConfig`/`properties` fields; the graph editor sets it to `true`.
- **Definition echoes are fingerprint-skipped**: loading a definition never emits, and the value
  emitted back through a host binding is skipped by its JSON fingerprint so user edits
  (e.g. expanded panels) survive.
- **Per-property action names are row-specific**: the move up, move down and remove icons
  carry translated `aria-label`s built from the action and the row's property name (or the
  `(unnamed)` fallback), matching the reorder handle, so repeated rows never share a bare
  action name (C23).

## Testing

The component spec covers property reordering, the `structuredOutputChangeEvent` success and
empty-name contracts, the saved-definition round trip / textarea-saved / invalid-empty /
no-echo contracts, the primary-key semantics (P1–P3), per-property default values
(D1–D3), the decorator toggles and metadata cleanup (T1–T5), the model-settings parity
(M1–M4), the input model loading (L1–L3), the child builder detection and child models
(C1–C3), plus the a11y contracts (C20–C23) and the i18n key contract. The entry spec proves
the export, both consumer registrations and the diagrams-host definition round trip:

```bash
npm run test:fast -- --include='builders/model/model-builder.component.spec.ts' --include='builders/public-api.spec.ts'
```

Never run raw `npx ng test` for these specs — checks go through the `package.json` scripts
(owner rule).

## Theme override (`theme` input)

`DcfModelBuilderComponent` carries the public `theme` input (`Partial<IModelBuilderTheme>`),
merged one level deep over `modelBuilderTheme` by its `resolvedTheme` computed; slots not
overridden keep their defaults.
