# DcfSearchbarComponent (`ngx-decaf-searchbar`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

Configurable search input with debounced emissions, clear/cancel handling, a translated
model-aware placeholder, an optional ⌘K/Ctrl+K shortcut badge, and optional global window
event emission. Extends `DcfBaseDirective`. First-party Tailwind shell — the upstream hidden
`ion-searchbar` is gone; there is no Ionic theming. Registered via `@Dynamic()`.

## Consumer API

```html
<ngx-decaf-searchbar
  [placeholder]="'Find records...'"    <!-- unbound: translated fallback (search / search_by) -->
  [debounce]="500"                     <!-- ms before each emission -->
  [model]="User"                       <!-- or [name]="'User'"; drives search_by placeholder -->
  [showCancelButton]="'never'"         <!-- 'always' | 'focus' | 'never' -->
  [buttonCancelText]="'Cancel'"        <!-- text of the cancel button -->
  [showClearButton]="'focus'"          <!-- 'always' | 'focus' | 'never' -->
  [disableClear]="false"               <!-- true never renders the clear button -->
  [size]="'default'"                 <!-- small | default (default) | large -->
  [showShortcutBadge]="false"          <!-- ⌘K badge + shortcut focus -->
  [emitEventToWindow]="true"           <!-- also dispatch searchbarEvent window events -->
  [disabled]="false"
  [type]="'search'"
  [inputmode]="'search'"
  [enterkeyhint]="'enter'"
  [autocomplete]="'off'"
  [autocorrect]="'off'"
  [spellcheck]="false"
  [searchIcon]="'search-outline'"      <!-- trailing -outline/-sharp/-filled stripped -->
  [isVisible]="false"                  <!-- model; flipped by the global toggle event -->
  [value]="'text'"                     <!-- inherited model; when bound, mirrors the text programmatically without emitting -->
  (searchEvent)="onSearch($event)"     <!-- string | undefined -->
/>
```

Programmatic: `search()` (emit current value), `setFocus()` (focus + select),
`handleClear()` / `handleCancel()`.

### Behavior contracts

- **Placeholder palette (owner decision 2026-12-10)**: `placeholder:text-gray-500` /
  `dark:placeholder:text-white/50` — 4.84:1 on white and 5.26:1 on the dark surface,
  measured on canvas-composited pixels. The earlier `gray-400` (2.60:1) and
  `white/30` (2.68:1) fail WCAG 2.2 AA and must not come back; disabled controls
  are exempt and keep their own muted color.
- **Clear button position (do not regress)**: a full-height strip at the START of the shell with a 1px divider (field border color, light and dark), width `max(2rem, T*8/9)`; while it shows the search icon and the value shift right (`iconClearable` / `inputClearable` theme slots) and the old end-side reservation is gone (`inputBadge` reserves end room only for the shortcut badge). `disableClear` (boolean, default `false`) never renders it. It appears while the input has text (`showClearButton`, `animated` and `wrapperColor` are declared but not read by the template).
- **Icon roles**: leading find icon and clear X are both 18px, so the glyph pairs with
  the base input text (`--dcf-font-size`, 14px / 16px on coarse pointers).

- **Debounced emissions**: typing re-arms a `debounce` window (default 500 ms); an emission
  fires only when the debounced value differs from `currentValue`. Empty input emits
  `undefined`. Clear emits `undefined` immediately and cancels any pending debounce; destroy
  also cancels any pending debounce so no event fires after teardown.
- **Controlled `value` (inherited model)**: when the inherited `value` model holds a string
  that differs from the displayed text, the input mirrors it and cancels any pending debounce,
  emitting nothing. This lets a host clear or restore the text programmatically (view switches,
  resets); leaving `value` unbound keeps the uncontrolled behavior. The mirror reacts only to
  changes of `value` itself (the displayed text is read untracked), so user typing is never
  reverted while its debounced emission is still pending.
- **Dual-channel events**: `searchEvent` output always fires; with `emitEventToWindow`
  (default true) each accepted emission also dispatches one `searchbarEvent` window event
  with `detail.value`.
- **Placeholder resolution**: consumer-bound `placeholder` drives both the input `placeholder`
  and its `aria-label` and is translated through `TranslatePipe` unless the inherited
  `translatable` input is `false`; a catalog key renders its translation and a literal without
  a matching key renders unchanged (including a bound literal `'Search'`). When unbound, the
  translated `component.searchbar.search` phrase renders, or `component.searchbar.search_by`
  with `{0}` = comma-joined searchable field labels when `Model.defaultQueryAttributes`
  resolves for the bound `name`/`model` (primary key excluded). Re-resolved on runtime
  language change.
- **Visibility toggle**: every instance reacts to the global `toggleSearchbarVisibility`
  window event, flipping `isVisible`; becoming visible focuses the input after 125 ms.
- **Focus indicator**: the shell shows it through `focus-within:` (primary border plus a 3px ring, the
  same as the other text fields); the input draws none, so only one indicator shows.
- **⌘K/Ctrl+K**: with `showShortcutBadge`, focuses and selects the input text (no emission).
- **Cancel**: clears (emitting `undefined`), blurs, and — in `focus` mode — disappears with
  the focus loss. `showClearButton`/`showCancelButton` accept `'always' | 'focus' | 'never'`.

## Gotchas (do not regress)

- **The debounce timer must be `window.setTimeout`** — the bare global resolves to Node's
  `Timeout` under the spec tsconfig and breaks the browser-number contract (commented in
  source).
- **`placeholder` is deliberately sentinel-free**: resolution is `placeholder() ??
  translatedPlaceholder()`; a bound literal must never be overwritten by the translated
  fallback (earlier designs failed at exactly this).
- **`clearIcon` and `color` are deprecated API-compatibility stubs** — the clear button
  always renders the Tabler `x` icon and the shell is Tailwind-styled. Do not re-wire them.
- **`queryKeys` and `wrapper` are declared for API parity only** — the component emits
  values; consumers do the querying.
- **`searchIcon` suffixes are stripped** because the Tabler sprite carries base names only.
- **The visibility-toggle focus timer is bound to `DestroyRef`** so a pending 125 ms focus
  never touches a detached input.
- **`(searchEvent)` emits `string | undefined`** (`undefined` for an empty or cleared input), so a host signal is set
  with `search.set($event ?? '')`. A bound `[placeholder]` is translated by the component when it matches a catalog
  key (unless `translatable` is `false`); an unmatched literal renders unchanged. Do not pre-translate it with
  `| translate` — bind the key and let the component translate it, or leave it unbound for the translated fallback.

## Testing

Spec: `searchbar.component.spec.ts` (C1–C15, bound placeholder translation, theme contracts) —
shell/input attribute wiring (and absence of `ion-searchbar`), placeholder fallback vs bound
key translation / literal / `[translatable]="false"` / language change, cancel/clear modes,
debounce timing and dedupe, clear semantics, window event channeling, debounce input,
enter-key prevention, `search()`, `search_by` placeholder resolution (and its no-model /
no-attribute / unregistered fallbacks), visibility toggle focus, ⌘K badge, engine/public-API
registration. Run:

```bash
npm run test:fast -- --include="**/searchbar.component.spec.ts"
```

Story: `src/lib/components/searchbar/searchbar.stories.ts`.

## Theme override (`theme` input)

`[theme]` accepts a partial of the component theme map; it is merged one level deep over the
default theme constant by the `resolvedTheme` computed, so only the given slots change.

```html
<ngx-decaf-searchbar [theme]="{ shell: 'custom-class' }">…</ngx-decaf-searchbar>
```

Nested maps merge one level (overriding one key keeps its siblings), and setting `theme` to
`undefined` restores the defaults.
