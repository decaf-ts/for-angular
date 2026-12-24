# DcfLangToggleButtonComponent (`ngx-decaf-lang-toggle-button`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

Dedicated runtime language toggle. Wraps `DcfButtonComponent`, `DcfDropdownComponent` and
`DcfDropdownItemComponent` around `TranslateService`: selecting an entry calls
`TranslateService.use(code)` (every translated string re-renders reactively) and persists
the choice under `DCF_LANG_STORAGE_KEY` in local storage. Two display modes: `icon`
(icon-only, like the theme toggle) and `full` (button showing the active language label).
Implements `IDecafComponent` (no `DcfBaseDirective` chain). Registered via `@Dynamic()`.

## Consumer API

```html
<ngx-decaf-lang-toggle-button
  [mode]="'icon'"                      <!-- 'icon' (default) | 'full' -->
  [languages]="[{ code: 'en', label: 'English' }, { code: 'pt', label: 'Português' }]"
  [borders]="true"                      <!-- icon mode only -->
  [fill]="'outline'"                   <!-- optional; default: 'outline' when bordered, 'clear' otherwise -->
  [size]="'default'"                   <!-- ButtonSize preset -->
  [shape]="'round'"                    <!-- default round for the icon-only toggle -->
  [className]="'extra'"
/>
```

`LangToggleOption` is `{ code, label }` — `code` goes to `TranslateService.use`, `label`
is the endonym shown in the dropdown and the `full`-mode button. Defaults to
English/Portuguese; codes must have a loaded translation catalog.

### Behavior contracts

- **Dropdown interaction**: button click toggles `isOpen`; selecting an entry calls
  `selectLanguage`, re-selecting the active language just closes the dropdown; `Escape`
  / outside interaction close through `closeDropdown` without changing the language.
- **Persistence**: the chosen code is written to
  `localStorage[DCF_LANG_STORAGE_KEY]`; storage failures (private mode, SSR) are swallowed
  — the runtime switch still applies. `currentLang` seeds from
  `translateService.currentLang ?? 'en'`.
- **`full` mode** renders the active language's label (falling back to the raw code when no
  option matches) and a taller, non-circular button sized from `--dcf-control-height`;
  `icon` mode renders the fixed icon with the button's `round` shape (a `--dcf-control-height`
  square).
- **Color is fixed to `dark`** in both themes (dark control on the light menu) — no
  `color` input, mirroring the theme toggle.
- **Fill resolution**: explicit `fill` input wins; otherwise `border ? 'outline' : 'clear'`.

## Gotchas (do not regress)

- **Storage writes are wrapped in try/catch on purpose** — an unavailable storage must never
  break the language switch.
- **`border` only applies to `icon` mode** per the input doc; the `full`-mode base classes
  carry their own `--dcf-control-height` height and skip the padding overrides.
- **No `color` input** — the fixed dark tone is a deliberate design decision (see theme
  toggle).
- **`fill` must keep overriding the border-driven default** (mirrors the theme toggle
  contract).
- **In-flight changes**: this folder is under active work in another session — re-read the
  sources before editing internals.

## Testing

Spec: `lang-toggle-button.component.spec.ts` — creation, icon-only default vs `full` label,
dropdown open/close on clicks, language switch + persistence, active-language marking and
re-selection no-op, and the default English/Portuguese list. Run:

```bash
npm test -- --include="**/lang-toggle-button.component.spec.ts"
```

Story: `src/lib/components/utils/lang-toggle/lang-toggle.stories.ts`.

## Theme override (`theme` input)

`[theme]` accepts a partial of the component theme map; it is merged one level deep over the
default theme constant by the `resolvedTheme` computed, so only the given slots change.

```html
<ngx-decaf-lang-toggle-button [theme]="{ full: 'custom-class' }">…</ngx-decaf-lang-toggle-button>
```

Nested maps merge one level (overriding one key keeps its siblings), and setting `theme` to
`undefined` restores the defaults.
