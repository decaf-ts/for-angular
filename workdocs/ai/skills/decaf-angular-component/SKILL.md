---
name: decaf-angular-component
description: 'Project rules for creating, migrating or editing a library component or directive in src/lib/components or src/lib/directives, or a component in a secondary entry point under src/<entry>/** (ported plugin entries: agent, barcode, calendar, camera, charts, code-editor, cron, diagrams, files, gantt, gen-ui, kanban, math, primitives, scanner, scrum, slots, storyboard, terminal; builders and harness-ui are other entry points) (file layout, the mandatory theme.ts, naming, @Dynamic, IDecafComponent, shared-first reuse, barrels, tests). Use when the user says "criar componente", "criar componente no plugin X", "criar componente na entry X", "migrar componente", "portar do for-angular", "editar o componente X", "adicionar input/output", "theme.ts", or touches any file under src/lib/components/**, src/lib/directives/**, src/<entry>/**. Do NOT use for pure visual/CSS work (use decaf-angular-styling), Storybook stories (use decaf-angular-storybook), or app pages under src/app.'
---

# decaf-angular-component

## Choose the mode

Creating a **directive** (attribute, structural or abstract base): [`references/directive.md`](./references/directive.md). Hosting a component in a page model: [`page-types.md`](../decaf-angular-pages/references/page-types.md).

Pick the mode from the request; the shared contracts below apply in each.

| Mode | Use when | Workflow |
| --- | --- | --- |
| Create | Adding a new library component or directive. | Find the closest existing implementation and shared contracts first. Implement the requested API, registration and exports, with the applicable theme, documentation, spec and story. |
| Edit | Changing an existing library component or directive. | Read its implementation, README, callers, spec and stories before editing. Preserve existing public contracts unless the requested change requires changing them. Update affected consumers and documentation; apply shared contracts to the changed area without turning the task into an unrelated migration. |
| Migrate | Porting a component or directive from upstream `for-angular`. | Compare upstream source and local dependencies, preserve functional behavior and JSDoc, then adapt to local contracts. Follow the migration instructions below and the repository's missing-dependency protocol. |

Combined task: apply each mode to its artifact (edit a component, create its helper). Use each mode's completion criteria.

## Read and preserve the component contract

- Before editing or migrating an existing component, read its folder `README.md`; for a helper documented by its parent, read the parent's README. When reusing another component, read its README for the bindings and behavior the change relies on.
- Identify the affected contracts and read the tests proving them, including the README's "do not regress" cases. README reading alone is not verification.
- Preserve those contracts. When a change requires changing one, update implementation, tests and README in the same change.
- When creating a component, write its README with the implemented contracts and pointers to their tests. If an existing component has no README, derive its contracts from implementation and tests; do not invent an API or behavior.
- Before completing the task, verify the affected contracts through `decaf-angular-testing` and report any contract that lacks proof or could not be verified.

## Required global skills — invoke before any edit

| Skill | Why |
| --- | --- |
| `angular` | Angular 21 standalone, signals, OnPush, forms/directives, tests, i18n |
| `typescript` | Types, interfaces, naming, `import type`, file layout |

Follow them in full: `handle*` method prefix (never `on*`), outputs suffixed `Event`, `*.component.ts`-style file names, i18n keys for every user-visible string, OnPush, `I`-prefixed interfaces, `import type`. Styling goes through `decaf-angular-styling`, stories through `decaf-angular-storybook`, specs and the validation chain through `decaf-angular-testing`. **This skill only lists what is specific to this repository and where it overrides them.**

## Overrides — read first, non-negotiable

| Rule | Overrides / adds to |
| --- | --- |
| **Every component has a `theme.ts`** next to `<name>.component.ts`. All component-specific constants, interfaces and types live there (class maps, color/size records, theme interfaces, option types). `.component.ts` holds logic only. | `typescript` skill's file layout (types/interfaces/constants in the folder's `types.ts`/`interfaces.ts`/`constants.ts`): for a component, `theme.ts` replaces that trio. Illustrative example (structure only, not values): `references/theme-example.md` |
| **Shared first, never redeclare.** Before writing any type, interface, constant, enum or helper, search `src/lib/shared/` (`types.ts`, `interfaces.ts`, `constants.ts`, `helpers.ts`) and the folder barrels. Anything used by more than one component goes to `shared/`, never into a `theme.ts`. | Adds to `typescript` skill |
| **Library controls, never raw controls.** A component in `src/lib` or `src/<entry>` composes `form-elements/*` (`ngx-decaf-input` works standalone with `[value]`/`(valueChange)`, analog `builders/model`) and `ngx-decaf-button` (icon-only action: `shape="round"`, `[ariaLabel]`, projected `ngx-decaf-icon`) instead of a raw `<input>`/`<select>`/`<textarea>`/`<button>` with its own classes, so it inherits `--dcf-control-height`, focus, disabled and error contracts. A raw native is allowed only when: (i) the component IS the primitive (`button`, `icon`, `form-elements/*`, `searchbar`); (ii) it needs a role the library control does not forward (`tab` `role="tab"`, `dropdown` items `menuitem`/`menuitemradio`, `menu`/`imenu` navigation rows); (iii) no form element renders that native (hidden `type="file"` in `file-upload`, the chip combobox input in `filter`); (iv) it is an inline affordance inside a control (clear, chevron, reveal, remove on a file tile). Anything else is non-conforming, even if it exists today. | Adds to `angular` skill |
| **Every component either extends a base directive from `src/lib/directives` (`DcfBaseDirective` and its field/list/model variants) or implements `IDecafComponent`. No third option.** | Naming and styling API stay cohesive |
| **Every component reacts to the `NgxMediaService` theme change.** Components extending `DcfBaseDirective` inherit it (`enableDarkMode` input + `isDarkModeSignal`). Components implementing `IDecafComponent` wire it themselves: inject `NgxMediaService`, read `isDarkModeSignal()` in an `effect`, and apply `mediaService.toggleClass(elementRef, AngularEngineKeys.DARK_PALETTE_CLASS, isDark)` inside `untracked` (reference: `DcfCardComponent` constructor). Any logic depending on the scheme (icons, computed classes) reads the signal, never `matchMedia`. | Colors alone follow via `dark:` utilities (see `decaf-angular-styling`); behaviour needs the signal |
| Signals API only: `input()`, `output()`, `model()`, `viewChild()`, `signal()`, `computed()`, `effect()`. No `@Input`, `@Output`, `@ViewChild`, `@ContentChild`, `EventEmitter` or `ngOnChanges`. | `angular` skill |
| **Standalone components import `CommonModule` in their `imports`, NOT individual directives** (`NgIf`, `NgFor`, `NgClass`, `NgStyle`). `imports: [CommonModule, ...]`. | Angular 21 directive bundling | | `angular` skill |
| **`Dcf` is used ONLY as the leading prefix of the class name of components, directives and services** (`DcfCardComponent`). Never on interfaces, types, constants, helpers or theme objects, never in the middle or at the end of a name. Interfaces are `I<Name>` (`ICardTheme`), theme constants `<name>Theme` (`cardTheme`). Selector `ngx-decaf-*`. Never `Skt*`, `ngx-decaf-*`. Existing names are not renamed by this rule unless the user asks (public API). | `angular` skill's prefix rule (align with ESLint config) |
| `@Dynamic()` above `@Component` on every library component. | — |
| **Decorator naming: every decaf decorator is all-lowercase, class and property alike (e.g. `@uiroutes`, `@uipage`, `@uiguard`), mirroring `@decaf-ts/ui-decorators` (`uimodel`, `dashcomponent`)**. | Consistency with `@decaf-ts/ui-decorators`; these decorators are meant to move there (plan guard-decorator, 2026-09-30) |
| Use the `IDecafComponent` names in every component: `className` (caller classes), `elementClass` (derived class string), `uid`, `locale`, `refreshing`. Never `buttonClass`/`badgeClass`. | — |
| Template stays in `templateUrl` (`.html`), styles in `styleUrl` (`.scss`). No inline `template`, `styles:`, `style` attrs, static `[style.*]`, and no host bindings for classes/attributes; bind them in the `.html`. | angular skill's inline-template allowance |
| Explicit return type on every method, including `: void`. | typescript skill |
| `override` on any redeclared base-directive input/property (TS4114). | — |
| `import type` for types used in decorated signatures (`isolatedModules` + `emitDecoratorMetadata`, TS1272). | typescript skill |
| Never use the standalone Ionic path: `@ionic/angular/standalone` does not exist in Ionic 9; import from `@ionic/angular`. | Ionic 8 code from upstream |
| Never write `any` to silence a port mismatch; a required cast goes into a `MIGRATION NOTES` block (`/* */` below `@module`) and is removed when types converge. | — |
| JSDoc is never shortened or removed from ported code, only corrected when it became false. | — |
| **Every top-level component folder has a `README.md` for LLM consumption** (child helper components may be documented inside the parent's README instead of getting their own file). Written when the component is created and UPDATED IN THE SAME CHANGE whenever its public API, behavior or gotchas change. Content: what it is, consumer API (bindings/events/decorator registration), behavior contracts, persistence shape when applicable, editing-vs-read behavior when applicable, gotchas learned the hard way (explicitly marked "do not regress"), and a pointer to the contract spec + how to run it. Written in English, concise (60–120 lines), never invented APIs — only what the code declares. Reference example: `src/builders/dashboard/README.md`. | Adds to this skill's file-layout rule |

## Where a component's gotchas are recorded

A gotcha found while USING a component (a binding that misfires, an input that ignores another, an event that fires early) goes in that component's `README.md` under "Gotchas". Skills carry only rules that cross components: the size vocabulary of the `small | default | large` family (never `sm`/`md` on those; `ngx-decaf-radio` still uses `sm | md`), the `theme` property rule, the `dcf-*` naming. Page and styling skills link to the README instead of copying it.

## theme.ts contract

The component exposes the public input `readonly theme = input<Partial<I<X>Theme>>()` and the effective map `protected readonly resolvedTheme = computed<I<X>Theme>(() => mergeTheme<I<X>Theme>(<x>Theme, this.theme()))`; template and class code read `resolvedTheme().<slot>`, never `theme()` directly. `mergeTheme` (`src/lib/shared/helpers.ts`) merges one level: an override map key replaces only its sub-keys, siblings keep the defaults. The exported const keeps the `<x>Theme` name. Never `mathInputTheme`-style properties (smell S4 in `decaf-code-smells`). `theme` is mandatory for every library component (`theme-contract.spec.ts` checks every exported component); `IDecafComponent.theme` is optional only so consumer components may skip it.

```
<name>/
  <name>.component.ts
  <name>.component.html
  <name>.component.scss
  theme.ts           <- constants, interfaces, types of THIS component only
  <name>.component.spec.ts
```

- Shape: an `I<Name>Theme` interface plus one object constant `<name>Theme` holding the class strings per slot / variant / state. Reuse shared unions (`ElementColor`, `ElementFill`, `ElementSizes`, …) as `Readonly<Record<ElementColor, string>>` keys.
- Written as `export const <name>Theme = {...} as const satisfies I<Name>Theme` over a `readonly` interface: literal class strings, and the compiler forces every shared union member to be covered. No factory or injection layer; the only merge is `mergeTheme` in the component (see above).
- Naming (`typescript` skill): interface = `I` + PascalCase, no `Dcf` (`Dcf` is reserved for component, directive and service class names); type alias = PascalCase, no `I`; object constant = camelCase; non-object constant = `UPPER_SNAKE_CASE`; no enums (use `as const` objects); `import type` in its own statement, from the real file, never a barrel.
- JSDoc follows the global prompts (`interface.md`, `constant.md`): `@description`, `@summary`, `@property {type} name - detailed description` for every property, `@interface`/`@const` name, then `@memberOf module:<path>`. Object constants reference their interface with `@type`.
- `references/theme-example.md` is ILLUSTRATIVE: follow it for structure, naming, typing and JSDoc, **never for values**. Its class strings and slots are placeholders. A real theme's class strings come from the component's current code (moved byte for byte when consolidating or migrating; any change is flagged, never silent) or from the design source when the component is new.
- **Styling vocabulary is OOCSS + utility-first** (owner decision, 2026-12-16): every visual rule is a Tailwind utility, declared in the `theme.ts` class map or directly in the template. Never introduce semantic or BEM class names (`card-title`, `block__element--modifier`, `is-active`) as styling hooks. A project-authored class may exist only as a stable `dcf-*` selector kept for existing consumers/tests of an already-shipped component; new components add none, and when editing an existing component do not add a new BEM hook — prefer utilities, and drop a dead hook when you are already changing that class string. Tests query roles, testids or data attributes, not BEM classes, in new code. Styling rules live in `decaf-angular-styling`.
- When a component reuses ANOTHER component's appearance (the radio `mode` reusing the checkbox switcher/box), reuse EVERY slot the original composes, base AND state: the checkbox knob is `switch.knobBase` + `switchKnob[state]` — the radio first reused only the state slot and the knob was invisible. The theme contract spec must assert through the component that the base classes are present, not only the state classes.
- Barrel: `theme.ts` is exported by path from the top-level folder `index.ts` only if consumers need the types; otherwise it stays internal.
- Testing: no separate `theme.spec.ts`. The theme is tested inside the component's own spec, through the DOM: one parameterized test walks every member of each shared union the theme keys on (e.g. `ElementColor` x `ElementFill`), renders the component and asserts the element carries the class read from the theme constant (`<name>Theme.color[c][f]`), never a hardcoded string. Also assert aliases sharing an entry (e.g. `danger` and `error`) and that every slot (`size`, `shape`, `expand`, ...) resolves for each of its keys. Reference: `button.component.spec.ts`.

Control sizes in `theme.ts`: box height from `--dcf-control-height` (`small` -0.5rem, `large` +0.75rem in the class string), text from `text-*` steps; no fixed heights or font sizes. Rules: `decaf-angular-styling` (Control size and font tokens).

## Secondary entry points (plugins)

A secondary entry point (`src/<entry>`, published as `@decaf-ts/for-angular/<entry>`) keeps every convention of this skill and adds the rules below. The ported plugin entries are: `agent`, `barcode`, `calendar`, `camera`, `charts`, `code-editor`, `cron`, `diagrams`, `files`, `gantt`, `gen-ui`, `kanban`, `math`, `primitives`, `scanner`, `scrum`, `slots`, `storyboard`, `terminal`. The same `src/<entry>/` rules apply to every secondary entry point; `builders` and `harness-ui` are other entry points outside the ported plugin list, so this list is not exhaustive.

**Layout.** Components live anywhere under `src/<entry>/**`; the common shape is one folder per component at `src/<entry>/components/<name>/` (agent, barcode, calendar, charts, code-editor, cron, diagrams, files, gantt, gen-ui, kanban, math, scrum, storyboard, terminal). Other shapes: flat `src/<entry>/<name>/` (camera, scanner), `src/<entry>/directives/` (gantt, kanban) and flat single-file components at the entry root (primitives, slots). Prefer `components/<name>/` for a new component regardless of the entry's current shape.

**Isolation.** Production and build sources of an entry import the primary library only through `@decaf-ts/for-angular`, never through a relative or absolute path into a `src/lib` module (`../lib/...` included) — L-252. Tests are the exception: a spec may import a library test helper, such as the i18n `en.json`/`pt.json` catalogs or `I18nParser` from `src/lib/i18n` (harness-ui and builders specs do this). Anything shared by production code inside the entry lives in the entry itself (`shared/`, `types.ts`).

**Reuse the library component, never a local copy** (the same holds inside `src/lib`: "Library controls, never raw controls" in Overrides). If the plugin needs a component that already exists in `src/lib/components`, use that one. Reusable: `form-elements/*`, `container`, `card`, `section`, `layout`/grid, `button`, `icon`, `badge`, `image`, `alert`, `progress`, `spinner`/`loading`, `dropdown`, `menu`/`imenu`, `searchbar`, `pagination`, `empty-state`, `tab`, `modal`, `offcanvas`, `toast`. Engine/decorator-driven components (`renderer`, `page`, `crud-form`, `crud-field`, `crud-wizard`, `fieldset`, `list`, `table`, `editable-table`, `model-builder`, `add-properties`, `filter`, `builders`) are consumed through the rendering engine, not reused this way.

**A visual override stays in the plugin.** A different class, spacing or skin goes in the plugin's own files (its `theme.ts`, an extra class, the component's `.scss`). Never edit the lib component for a plugin's look, and never fork or copy it into the entry. The override is expressed as Tailwind utilities (the plugin's `theme.ts` class map or its template), never as a new semantic/BEM hook — the styling vocabulary rule of `## theme.ts contract` applies unchanged.

**Palette only, no new colors.** Colors come from the library palette. Tailwind `primary-*` and `secondary-light-*` utilities already resolve from it: `src/tailwind.theme.css` maps `--color-primary-25..950` and `--color-secondary-light-*` through `color-mix(...)` over `var(--dcf-color-primary, #5b2ecc)` and `var(--dcf-color-secondary, #2563eb)`. Where a raw value is needed, read the core custom property with a local fallback, e.g. `var(--dcf-color-primary, #5b2ecc)` — charts, diagrams, gantt, gen-ui, math, primitives and storyboard already do this. New code never introduces a color: no hardcoded hex outside the palette, no arbitrary background/text color utility with an off-palette value, no overriding the core `--dcf-*` tokens or `--color-primary-*`.

## Shared implementation contracts

**Heavy third-party libraries load lazily (2026-11-26).** Use `import type` plus `await import()` on first use: cache the import promise and clear it on failure so a retry works; after the await, drop stale or destroyed results; wrap the work in `PendingTasks`. A synchronous template-facing method stays synchronous: hold the loaded module in a signal and return the raw value until it arrives. Analogs: `src/barcode`, the curve editor and the cron builder.

**Adding a secondary entry point (`@decaf-ts/for-angular/<entry>`).** Create `src/<entry>/` with its own `ng-package.json` (`"entryFile": "public-api.ts"`) and `public-api.ts`, and register the entry in the `include` of `tsconfig.lib.json` (`src/<entry>/**/*.ts`) and in the source `include` of `workdocs/jsdocs.json` (`./src/<entry>`). The `@decaf-ts/for-angular/*` alias in `tsconfig.json` resolves to `./src/*/public-api.ts`. Components live anywhere under `src/<entry>/**`, with `src/<entry>/components/<name>/` preferred for new ones (see "Secondary entry points (plugins)"). Each component keeps every convention of this skill (`theme.ts`, README, spec, story, `@Dynamic()`) and imports the primary library only through `@decaf-ts/for-angular`, never through a relative or absolute path into `src/lib` (L-252). Worked examples: `src/camera` (`DcfCameraComponent`, `ngx-decaf-camera`) and `src/scanner` (`DcfScannerComponent`, `ngx-decaf-scanner`).

**Wrapping an optional third-party library.** Give it its own secondary entry and declare the package ONLY in the library's `devDependencies` (never `dependencies`, never `peerDependencies`): a consumer that imports the entry installs it itself. State the install command in the entry README and the `public-api.ts` header. Keep every reference out of sibling entries (`src/camera` contains no `@zxing` reference; `@zxing/ngx-scanner`, `@zxing/library` and `@zxing/browser` belong to `src/scanner` only). Specs replace the package with a local stub through `vi.mock` (`src/scanner/scanner/testing/zxing-scanner.stub.ts`). This is separate from lazy loading above: the scanner imports `ZXingScannerModule` statically; its optionality comes from the separate entry.

**A new input's default/fallback must preserve THIS repository's current behavior when the input is absent** — never copy upstream defaults as the fallback (the kanban column-width inputs first landed with upstream's `0 0 18rem` basis and broke the scrum board; reverted and re-landed reading the `--dcf-kanban-column-*` CSS variables with this repo's previous dimensions as fallbacks, commit `ae9bf6dd`, 2026-12-09).

- Use `[ngClass]` for conditional theme classes. Merge theme and caller classes into one binding; never put two full-string `[class]` bindings on the same element.
- Resolve legacy input aliases through one computed value, with the explicit input taking precedence. Assert that the alias and canonical input produce the same rendered classes.
- Reuse `ElementFill` for fill inputs. Propose widening the shared union before adding a missing state; update every map keyed on that union instead of creating a local mirror.
- Base directives carry shared contracts; component-specific inputs belong in the concrete component. Reuse the standard `changeEvent` / `inputEvent` outputs.
- Make template state reactive under zoneless/OnPush: read signals or explicitly notify change detection when plain control state changes. Calling a method does not by itself make plain state reactive.
- Event handlers that must preserve native actions return `void`; returning `false` cancels the native action. Keep a single, always-present content projection slot.
- Guard asynchronous model-signal writes after destruction. Set the destroyed flag before base lifecycle cleanup, and clean up pending timers and subscriptions.
- Suggestion panels that close on blur must preserve option selection before focus is lost (for example, prevent the row's `mousedown` default).
- Paged lists determine whether more results exist from the match total before slicing.
- Prove signal inputs with `isSignal` or by setting the input and asserting the DOM; `toBeDefined` alone does not prove the contract.
- For renderer definitions, session forms and decorated layouts, invoke `decaf-angular-renderer` and read the affected component contracts before changing them.

## Accessibility contract — components are born compliant (saaskit-lib-remediation, 2026-10-04)

The 2026-10-04 remediation fixed 19 audited a11y defects across the library. New components MUST ship with these satisfied — they are creation rules, not follow-up work. Every item has a proof pattern in `decaf-angular-testing`.

| Rule | Contract |
| --- | --- |
| Accessible name | Every focusable control carries a name. Icon-only controls bind a TRANSLATED `aria-label` (follow the `button.ariaLabel` alias-input pattern when the icon renders inside a host element — `attr.aria-label` on the host dies there). `aria-hidden` icon inside an unnamed button is a defect. |
| State exposure | Toggles bind `[attr.aria-expanded]`; active item `aria-current="page"`; selected option `aria-selected`. Disabled is semantics, never a CSS-only class: native `disabled`, or `aria-disabled="true"` + tabindex removed. |
| Error contract | Error element renders `role="alert"` with `id` = `errorDomId()` (the shared `ngx-decaf-field-error` takes `errorId`); the control binds `[attr.aria-invalid]="error() ? true : null"` and `[attr.aria-describedby]="describedBy()"`, which lists only ids that are rendered. New field components wire the pair on every branch (form + standalone). |
| Field messages | Error and helper are independent blocks BELOW the control: the helper stays while the error shows. The helper `<p>` has `id` = `helperDomId()` and is listed in `aria-describedby` after the error. A wrapper that holds the control and its messages is column flex (`flex flex-col`), never a row. |
| Native first | Semantics, not markup: get the native `<button>`/`<a>` by composing `ngx-decaf-button` (it renders them); write a raw native only under the exceptions of "Library controls, never raw controls". When a div must act as a button: `role`, `tabindex`, Enter AND Space (with `preventDefault`). NEVER an element that is both focusable and `aria-hidden` — focus traps use `tabindex="-1"`. |
| Listbox/combobox | Options render `role="option"` + `aria-selected` + per-instance ids (`<inputId>-option-<i>`) referenced by `aria-activedescendant`; activedescendant targets get `tabindex="-1"`. Keyboard model: ArrowUp/Down wrap, Home/End jump, Escape closes AND refocuses the trigger, Enter selects exactly once through the same handler a click uses. |
| Repeated rows | An action repeated per row (remove, edit, move) names its row: translated `aria-label` with the row's label or index (`Remove property {name}`), never the same bare "Remove" on every row. |
| Add/remove focus | After adding a row, focus its first control; after removing one, focus the next row's equivalent action, else the previous, else the add button. Never leave focus on a removed node (resolve the target after change detection, as `fieldset.component.ts` reorder does). Announce the change through a polite live region (`aria-live="polite"`, sr-only, translated text; analog `toast.component.html`). |
| Status regions | Loading/busy wrappers render `role="status"` + `aria-busy` + a visually-hidden (`sr-only`) TRANSLATED text. |
| Unique ids | Never a static `id` on a repeatable element. Derive per-instance ids from the component's own `uid()` — the `IDecafComponent` contract property, originally made exactly for this (form fields use `fieldDomId()` / `errorDomId()` / `helperDomId()` from the form-field directive, which take the hosting crud-field's `inputId()` when wrapped; never derive an id from `name()`, two forms on a page collide). Suffix for role: `` `${uid()}-error` ``, `` `${uid()}-option-${i}` ``, etc. Every `for`/`aria-describedby`/`aria-labelledby` referenced id must exist in the rendered DOM (see the no-dangling test pattern). |
| Dropdown/panels | Panel carries `role="menu"` (items `role="menuitem"`) or listbox semantics; Escape closes and returns focus; the toggle binds `aria-expanded`. |
| Dismissable overlays | Confirm an outside close on the document `click`, never on `pointerup` (a toggle button's `click` reopens the panel). Skip Escape when `event.defaultPrevented` (an inner date picker owns it). Restore focus only when focus is inside the panel or nowhere. Render a caller title by interpolation, never `innerHTML`. |
| i18n everywhere | EVERY user-visible string — including `aria-label`, `sr-only` text, placeholders and caption fallbacks — goes through the `translate` pipe with keys in BOTH `en` and `pt` catalogs under the component's `locale()` namespace. Component keys live ONLY in `src/lib/i18n/data/en.json` + `pt.json` — never in `src/assets/i18n/*.json`, which holds app/page translations (owner rule, 2026-11-18). Interpolation convention: the global `I18nParser` wraps decaf `sf()`, so params use SINGLE braces `{param}` — `{{param}}` renders with literal braces (BUG-18-11-2026-01). Hardcoded literals in templates are defects (they fail the enumeration grep). |
| Markup hygiene | No fetch-then-inject of markup: SVG injection goes through `NgxMediaService` (allowlist sanitizer, fail-closed). No `[innerHTML]` fed with caller/user/remote data; escape interpolation inputs with the shared `escapeHtml` first. `safeHtml` pipe is for developer-controlled constants only (audit spec enforces). No `console.log` of records/items. |

## Dynamic component rendering (engine registry)

A component that pages will host through a page model must expose what the handler drives as `model()` signals and carry `handlers`/`events` registries outside `DcfBaseDirective` ([`handler-driven-state.md`](../decaf-angular-renderer/references/handler-driven-state.md)); consumers learn how to place it in [`page-types.md`](../decaf-angular-pages/references/page-types.md).


| Rule | Why |
| --- | --- |
| **A component that materializes OTHER components through dynamic tags (anything rendered via `ngx-decaf-renderer` or the engine — model-builder preview, dynamic dashboard widgets, fieldset `uichild` trees) must declare every component it can render in its own `providers` listed directly (e.g., `providers: [DcfCrudFormComponent, DcfCrudFieldComponent, DcfFieldsetComponent, DcfFileUploadComponent, ...]`)**. List the tag catalog the component actually offers (e.g. model builder: crud-form, crud-field, file-upload, searchbar, table, list, fieldset). Custom tags stay the caller's responsibility. | `@Dynamic()` registers components under their selector only when their module is evaluated. A lazy chunk that never imports them fails at render time with `No Component registered under <selector>` — and under zoneless the error is swallowed, leaving an EMPTY render with no visible crash (model-builder preview, 2026-09-26). |
| **A page never lists library components, and a lazy route model declares no component list**: a hosted component goes in the page `imports` (static template child); `Dcf*` / `ngx-decaf-*` components of the main entry register themselves through `@Dynamic()`; an APP component or secondary-entry component rendered by tag is listed once, in the `static ngxProviders` of the model that renders it (`decaf-angular-pages` skill, rows "Declare an app component once" and "Library components are never listed"). | Same rule as the pages skill; the older "page declares everything in `providers`" wording was replaced on 2026-12-09 (owner: lazy routes are the default). |
| **Never boot or register the engine imperatively in component/page code** — no `NgxRenderingEngine.instance().registerComponent(...)`, no imperative engine boot/registration calls in constructors/field initializers to fix registration. The renderable directive's engine singleton and renderer materialization calls are valid engine consumers. The only fix is the declarative `providers` listing above (imports do the registration via `@Dynamic`). | Engine boot belongs to `provideDecafDynamicComponents()` at bootstrap; inline engine usage hides the real dependency and breaks in tests/lazy chunks. |

- **`ngx-decaf-checkbox` emits `(checkedChange)` on FIRST RENDER, not only on clicks**: the component's internal value→checked parity effect writes the `checked` model during initialization, and a model write emits. A `[checked]="expr"` + `(checkedChange)="handler($event)"` binding therefore calls the handler with `false` on first render — it silently reverted every pre-checked builder checkbox (render extras seeded `true` came back `false`, 2026-09-26). Bind `[checked]` and listen to `(changeEvent)` instead (emits `{value: 'true' | 'false'}` only on real user interaction, same contract crud-field uses). Extract with the shared `detail?.value ?? value` pattern.
- **`@uimodel`, `@uilayout` and `@uisteppedmodel` write the SAME metadata key — the decorator applied LAST (written FIRST, decorators apply bottom-up) replaces `tag` and `props` wholesale** (verified 2026-10-07, `ui-decorators-contract.spec.ts`: `@uimodel('a', {x})` above `@uilayout('b', 2, 2)` yields tag `a` and no `flexMode/cols/rows`; the reverse order drops the `@uimodel` props instead — the earlier wording "uilayout always wins" was only the second case, lesson L-055). `@uilistmodel` and `@uihandlers` use other keys (`item`, `handlers`) and are merged in. So never put two of the three on one class: forward component-level extras through the `uilayout(tag, cols, rows, props)` fourth argument (model-builder render extras, 2026-09-26) or use the `@uimodel` props alone.
- **Never forward `multiple` (or `pages`) in ROOT definition props unintentionally**: `renderRequest`'s isArray heuristic reads `props.multiple === true || props.pages >= 1` and creates a FormArray root form; children without a `page` prop then crash `addFormControl` with `control.setParent is not a function` (fieldset as root, 2026-09-26). Only the wizard (which page-indexes its children) tolerates a FormArray root; let the component's own `multiple` input default apply instead of echoing it into the definition.
- **Model-route list roots without an explicit tag receive model `@uihandlers`**; explicit list tags use the direct-component path and do not apply model handlers. Top-level route handlers merge afterward and win per key on model-driven roots. A `@uichild` child inherits its linked model class `@uihandlers`; declared `@uichild` `handlers` replace the whole object (shallow props merge, not per key), while parent handlers do not propagate.
- **Components never resolve `handlers` or `events`**: the engine does it when it creates the node (`NgxRenderingEngine.bindRegistries`) and writes the resolved callbacks into the instance registries, so a component only READS `this.handlers()` / `this.events()`. `@uionclick` replaces the instance `handleClick` (the handler owns the click and calls `component.clickEvent.emit()` itself if it wants the default); a component that needs another click behavior simply defines its own `handleClick`. `DcfBaseDirective.handleClick` is an empty extension point. A component with its own `type` input (the button) must tolerate the `type` that ui-decorators derives from the property type (`DcfButtonComponent.buttonType`).

## Public API and barrels

- Only the top-level folders of `src/lib` (`components`, `directives`, `engine`, `pipes`, `services`, ...) carry an `index.ts`. `src/lib/public-apis.ts` re-exports those barrels, never a file.
- Nested folders (one folder per component) never get an `index.ts`. The top-level barrel exports their files by path (`export * from './icon/icon.component'`), and imports inside the library point at the file, not the folder.
- Keep the export list alphabetical. Each barrel has a `@module` header describing the folder.
- Every migrated file reaches `public-apis.ts`, and a file is exported only after it has a spec.
- A shared or core module (`src/lib/shared/**`, `src/lib/engine/**`) never imports a component that depends back on it: the cycle leaves a base class `undefined` at evaluation time (`Class extends value undefined is not a constructor or null`). Put such code in its own file. Example: `provideDecafDynamicComponents` lives in `src/lib/shared/dynamic-components.ts`, not `providers.ts`, because it imports `DcfRendererComponent`, `DcfPageComponent`, `DcfToastComponent` and `DcfLoadingComponent`, which reach `providers.ts` through the engine and handlers; it is exported from `src/lib/engine/index.ts` and always merges those four (base first, no duplicates) with the components passed in.

## Known gaps / workarounds

Library limitations, not features. Each also belongs in the named component's README ("Gotchas").

- `ngx-decaf-crud-field` declares `inputmode` and `autocomplete` (from `DcfFormFieldDirective`); `autocomplete` is forwarded to `ngx-decaf-input`, but `inputmode` is not forwarded, and neither is forwarded to `ngx-decaf-password-field`.
- `ngx-decaf-crud-field` with `type: 'password'` always gets the password validator pattern. For a PIN keep `type: 'password'` (masked input) and set `subType: 'text'`: the validator reads `subType` before `type` (`ValidatorFactory.getFieldType`), the input still renders from `type`.
- `ngx-decaf-camera` renders its own error paragraph (`camera.errors.<reason>`) in the `error` state; no input turns it off. A host that shows its own message from `(failed)` gets both.
- **Never plain `[hidden]` on a `ngx-decaf-*` form-field host** (every descendant of `DcfFormFieldDirective`, e.g. `ngx-decaf-checkbox`, `ngx-decaf-input-field`, `ngx-decaf-select`): the plain `[hidden]="cond"` binding is swallowed by the inherited `hidden` model input (`src/lib/directives/form-field/form-field.directive.ts:366`, a visibility contract of its own) — it never reaches the native HTML `hidden` attribute and the host stays visible. Hide the host with `[attr.hidden]="cond ? '' : null"` (the model-builder pattern, `src/lib/components/builders/model/README.md` "Hide sections with `[attr.hidden]`, never `[hidden]`"). Plain `[hidden]` on native elements (a `<div>`) is unaffected. The `hidden` model input itself is untouched (owner decision, TICKET-15-12-2026-04); each descendant README carries this gotcha under its do-not-regress section.

## Migration from for-angular

Read the upstream implementation and compare its dependencies with the local library before porting. Preserve functional behavior and JSDoc while adapting to the shared contracts above. Document required type casts in `MIGRATION NOTES` and follow the repository's missing-dependency protocol; never silently replace an unported dependency with a stub.

Story: look for the upstream story first (for-angular `src/stories/`, then `utils/src/frontend`), bring it over and continue from it with the needed fixes instead of rewriting; the final story must cover all inputs and variations (see `decaf-angular-storybook`). Styling is never ported (see `decaf-angular-styling`). Audit timestamp fields: `@hideOn(CREATE, UPDATE)` + `readonly`.

## Completion by mode

| Mode | Required deliverables |
| --- | --- |
| Create | Registration and exports through the top-level barrel and `public-apis.ts`, spec beside the file, and the applicable theme, component README and story in `src/stories/`. |
| Edit | Requested behavior implemented, affected callers and specs updated, component README updated when public API, behavior or gotchas change, and stories updated when inputs, outputs or variants change. Update registration and exports when the change affects them. |
| Migrate | Upstream behavior preserved with documented adaptations, registration and exports through the top-level barrel and `public-apis.ts`, spec beside the file, and the applicable theme, component README and upstream-based story. Resolve or explicitly track missing dependencies under the repository protocol. |

All modes follow the validation chain of `decaf-angular-testing`, including one full `npx ng test for-angular-app --no-watch` with no `--include`. Tests seeding repository fixtures do it in `beforeEach` after `TestBed.createComponent()`.
