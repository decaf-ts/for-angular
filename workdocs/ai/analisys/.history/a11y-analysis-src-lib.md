# Accessibility Analysis — @decaf-ts/for-angular `src/lib/**`

Branch: `refs1_engineBugFixes`. Scope: `src/lib/**` only (components, directives, services, pipes); `src/app` excluded. Scan phase, read-only — no source files were modified.

Method: checklist adapted from the completed ngx-decaf/for-angular audit, verified against saaskit source with current file:line. Ionic shadow-DOM caveat applied throughout: a claim is only made when the accessible name/ARIA state can be shown NOT to reach the focusable element (all ARIA here is bound on light-DOM templates, so the usual host-vs-inner trap was checked case by case; the one real shadow-DOM case, `ngx-decaf-button`, was verified to propagate correctly — see "Verified safe" #1).

Computed contrast values are derived from Tailwind v4 default palette values (the `--color-gray-*` tokens consumed by `src/assets/theme/variables.scss:216-226` map to the standard Tailwind scale; no custom overrides found in `src/`).

---

## Findings

### A1 — P1 — Form validation errors are never announced or associated with their field

- **File:line:** `src/lib/components/form-elements/error-message/error.component.html:1-9` (the shared error renderer); consumers: `src/lib/components/crud-field/crud-field.component.html:195-197`; affected controls: `input-field.component.html:37-59/103-125`, `select.component.html:33-60/100-128`, `text-area.component.html:33-51`, `password-field.component.html:33-50/102-119`, `date-picker.component.html:33-41`, `time-picker.component.html`, `multi-select.component.html:45-56/191-202`, `checkbox.component.html`, `radio.component.html`
- **Evidence:** The single shared error component renders a plain `<div><p>{{ error() }}</p></div>` — no `role="alert"`, no `aria-live`, no `id`. Every field component ends its template with `@if (getErrors(container)) { <!-- error rendered by ngx-decaf-crud-field --> }` and none of them binds `aria-invalid` or `aria-describedby` onto the actual control. Screen-reader users get zero feedback when validation fails; the error text is also not programmatically linked to the input.
- **WCAG:** 3.3.1 Error Identification (A), 4.1.3 Status Messages (AA), 3.3.2 Labels or Instructions (A)
- **Fix direction (proven for-angular pattern):** give the error element `role="alert"` and a rendered `id` (`inputId() + '-error'`); bind `[attr.aria-invalid]="!!error()"` and `[attr.aria-describedby]="error() ? inputId() + '-error' : null"` on each native control (input/select/textarea) and on the multi-select combobox trigger. The `fieldset` non-unique error (`fieldset.component.html:137-150`) has the same gap and should also get `role="alert"`.

### A2 — P1 — Multi-select listbox options are not exposed as options

- **File:line:** `src/lib/components/form-elements/multi-select/multi-select.component.html:139-158` (form branch) and `:285-304` (standalone branch)
- **Evidence:** The trigger is `role="combobox"` with `aria-expanded/controls/labelledby` (good), the panel is `role="listbox"`, but each option is a plain `<div tabindex="0">` with click/Enter/Space handlers — no `role="option"`, no `aria-selected`, no `aria-checked`. Assistive tech sees an empty listbox; selection state is invisible. There is also no Arrow-key navigation and no roving tabindex (only Tab/Escape work inside the panel).
- **WCAG:** 4.1.2 Name, Role, Value (A); 2.1.1 Keyboard (A) for the missing Arrow pattern
- **Fix direction:** add `role="option"` + `[attr.aria-selected]="selectedOptions().includes(option.value)"` to each option div; implement roving tabindex with ArrowUp/ArrowDown/Home/End per the combobox pattern (the sibling library's fix used the same structure).

### A3 — P2 — Model-builder property toggle: unnamed icon-only button, no aria-expanded

- **File:line:** `src/lib/components/builders/model/model-builder.component.html:198-210`
- **Evidence:** The expand/collapse control for each property is `<button type="button">` containing only a chevron `ngx-decaf-icon` with `aria-hidden="true"` and no `aria-label`, no `aria-expanded`, no `aria-controls`. The state change (section expands) is invisible to AT.
- **WCAG:** 4.1.2 Name, Role, Value (A)
- **Fix direction:** add `[attr.aria-label]="(prop.name || '...unnamed' | translate) + ' ' + ('component.model_builder.toggle' | translate)"` (or an `aria-label` input pattern) and `[attr.aria-expanded]="prop.expanded"` (+ `aria-controls` pointing at the expanded body id).

### A4 — P2 — Fake buttons: `div role="button"` instead of native `<button>`, and Space-key gaps

- **File:line:**
  - `src/lib/components/pagination/pagination.component.html:16-32, 39-52, 55-70` (prev / pages / next)
  - `src/lib/components/form-elements/multi-select/multi-select.component.html:70-95, 216-241` (chip remove), `:112-123, 257-269` (chevron uses native button — good)
  - `src/lib/components/filter/filter.component.html:85-97, 98-107` (desktop), `:145-157, 159-169` (mobile)
  - `src/lib/components/file-upload/file-upload.component.html:133-156` (thumbnail), `:271-278` (read row)
  - `src/lib/components/table/table.component.html:61-83` (interactive cells, see A12)
  - `src/lib/components/loading/loading.component.html:3-12` (backdrop dismiss)
- **Evidence:** All are keyboard-hand-rolled divs. Pagination, multi-select, file-upload and table cells handle Enter **and** Space (with `preventDefault`), so activation works — but they forgo native focus/appearance/disabled semantics and pagination's "disabled" items remain focusable (A6). Two sites handle **Enter only, missing Space** (WCAG 2.1.1 requires both): filter suggestion options and the loading backdrop dismiss control. No double-fire risk found: no `keydown` handlers are stacked on native `<button>` elements anywhere in `src/lib` (searchbar uses `keyup.enter`, which fires after the native click).
- **WCAG:** 2.1.1 Keyboard (A) — the filter/backdrop Space gap is the hard violation; the rest is a robustness/consistency debt
- **Fix direction:** replace with native `<button type="button">` (the proven for-angular pattern: native buttons without custom key handlers). Where the grid/pagination layout demands divs, at minimum add `(keydown.space)="$event.preventDefault(); ..."` to filter options and the loading backdrop.

### A5 — P2 — Focus traps are focusable but `aria-hidden` (focusable-but-hidden)

- **File:line:** `src/lib/components/loading/loading.component.html:14, 30`
- **Evidence:** `<div tabindex="0" aria-hidden="true" class="dcf-loading-trap"></div>` used as focus traps around the loading overlay. A focusable element inside an `aria-hidden` subtree is an axe `aria-hidden-focus` violation: screen-reader virtual cursors skip it while Tab still lands there, producing "invisible focus" and, when the traps run, focus parked on a hidden element.
- **WCAG:** 4.1.2 Name, Role, Value (A); 1.3.1 Info and Relationships (A)
- **Fix direction:** `tabindex="-1"` on the trap divs — they only need programmatic focus, not tab order.

### A6 — P2 — Disabled pagination controls conveyed by CSS class only

- **File:line:** `src/lib/components/pagination/pagination.component.html:24-25` (prev) and `:63` (next)
- **Evidence:** `[class.dcf-disabled]="current() <= 1"` — no `aria-disabled`, no `disabled`, `tabindex="0"` remains. Screen readers announce an active "previous page" button that does nothing; the `dcf-disabled` styling is the only signal.
- **WCAG:** 4.1.2 Name, Role, Value (A); 1.4.1 Use of Color (A)
- **Fix direction:** `[attr.aria-disabled]="isDisabled() || null"` plus skip-focus when disabled (or render native `<button [disabled]>` per A4).

### A7 — P2 — Tooltip help affordances: focusable spans with no accessible name and no announced tooltip

- **File:line:** `src/lib/components/builders/dashboard/builder-dashboard.component.html:78-90, 101-113, 118-128, 137-149, 158-170, 177-191` (6 sites); directive: `src/lib/directives/tooltip` (no `aria-`/`role`/`setAttribute` calls — verified by grep)
- **Evidence:** `<span tabindex="0" [ngx-decaf-tooltip]="...">` wrapping an `aria-hidden` info icon. The span is a tab stop with no role, no name (AT announces only "text of label, nothing"), and the tooltip text is rendered visually without any ARIA wiring — never announced on focus or hover.
- **WCAG:** 4.1.2 Name, Role, Value (A); 1.4.13 Content on Hover or Focus (AA); 3.3.2 (A)
- **Fix direction:** give the span `role="button"`, an `aria-label` ("help for X"), and generate a tooltip id referenced by `aria-describedby` — inside the directive so every consumer gets it for free (for-angular fixed this once at the directive level).

### A8 — P2 — Drag-only reorder with no keyboard path

- **File:line:** `src/lib/components/fieldset/fieldset.component.html:81-133` (ion-reorder-group in edit mode); `src/lib/components/builders/model/model-builder.component.html:182-186` (properties reorder)
- **Evidence:** Reordering is exclusively `ion-reorder` pointer-drag (`ionItemReorder`). The drag handles (`fieldset.component.html:127-129`, `model-builder.component.html:227-236`) are decorative icons. A keyboard-only user cannot reorder items.
- **WCAG:** 2.1.1 Keyboard (A); 2.5.7 Dragging Movements (AA, WCAG 2.2)
- **Fix direction:** add up/down move buttons per item (fieldset already renders per-item action buttons via list-item — add move operations there), or a keyboard handler on the handle with `role="button"` + instructions.

### A9 — P2 — Contrast failures from token values (computed)

Tokens: Tailwind v4 defaults (`gray-400` `#9ca3af`, `gray-500` `#6b7280`), consumed via `--dcf-color-gray-4/5` in `src/assets/theme/variables.scss:220-221`.

- `list-item` subinfo — `src/lib/components/list/list-item/list-item.component.html:69`: `text-xs text-gray-400 dark:text-gray-500`. Light mode: gray-400 on white = **2.54:1** (needs 4.5:1). Dark mode: gray-500 on dark background (≈`gray-900 #101828`) = **3.67:1** — fails in **both** modes, small text.
- `model-builder` empty-state — `src/lib/components/builders/model/model-builder.component.html:174, 687`: `text-gray-400 dark:text-gray-500` — same 2.54:1 / 3.67:1 pair (line 174 is the decorative icon, 1.4.11 non-text at 2.54:1 < 3:1; 687 is a text node).
- Computed pass (for reference): gray-500 on white = 4.83:1 (passes), gray-400 on gray-900 dark = 6.99:1 (passes). The failure is specifically the inverted pairing `gray-400 light / gray-500 dark`.
- **WCAG:** 1.4.3 Contrast (Minimum) (AA); 1.4.11 Non-text Contrast (AA)
- **Fix direction:** `text-gray-500 dark:text-gray-400` (the pairing used correctly elsewhere, e.g. `toast.component.html:65`, `list-item.component.html:53,61`) — a one-token swap per site.

### A10 — P2 — Icon-only slide-action buttons without accessible name

- ****File:line:** `src/lib/components/list/list-item/list-item.component.html:184-202`
- **Evidence:** `ion-item-option` buttons contain only `ngx-decaf-icon` (`pencil`, `trash`) with no `ariaLabel` — the icon renders `aria-hidden="true"` when unnamed, so the slide-action buttons have an empty accessible name. Unlike the inline action buttons in the same template (lines 84-95, 146-174), which correctly pass `[aria-label]`.
- **Ionic caveat checked:** `ion-item-option` renders its content in the light DOM; the icons' `aria-hidden` lands inside it, so the name genuinely never reaches the button.
- **WCAG:** 4.1.2 Name, Role, Value (A)
- **Fix direction:** `[ariaLabel]="locale() + '.operations.' + operation | translate"` on both `ion-item-option` sites (proven pattern already used 4 lines above).

### A11 — P2 — Modal-confirm code input has no accessible name

- **File:line:** `ngx-decaf-input` at `src/lib/components/modal/modal-confirm.component.html:45-51`
- **Evidence:** The destructive-action confirmation input is instantiated with only `type`, `size`, `className` and an output binding — no `name`, no `label`. `DcfInputFieldComponent` derives its label/id from those inputs; without them the rendered `<input>` has no `<label>`/`aria-label` and is announced as an unnamed text field.
- **WCAG:** 4.1.2 (A), 3.3.2 Labels or Instructions (A), 1.3.5 Identify Input Purpose (AA, autocomplete missing too)
 `autocomplete="one-time-code"` is the natural fit here.
- **Fix direction:** pass `[label]="...confirm.code.label | translate"` (or at minimum an `aria-label`), and `[autocomplete]="'one-time-code'"`.

### A12 — P2 — Interactive table cells: activation undiscoverable, no role

- **File:line:** `src/lib/components/table/table.component.html:61-83`
- **Evidence:** Cells whose data carries a `handler` get `[attr.tabindex]="0"`, click/Enter/Space on the `<td>` itself — no `role`, so AT announces a plain cell with no hint it activates anything; and the `<td>` has no accessible description of the action. (Cells with no handler correctly omit tabindex.)
- **WCAG:** 4.1.2 (A); 2.1.1 satisfied (Enter+Space present)
- **Only-if-kept fix:** `role="button"` + `[attr.aria-label]` describing the action. Better: render a focusable child (`<button>` or `<a>`) inside the td per the for-angular pattern, keeping the td non-interactive.

### A13 — P3 — File-removal button name relies on `title` alone

- **File:line:** `src/lib/components/file-upload/file-upload.component.html:169-179`
- **Evidence:** `[attr.title]="locale() + '.buttons.clear' | translate"` on an icon-only button; no `aria-label`. `title` does contribute to the accessible name, so this is a partial pass — but title-only naming is unreliable (inconsistent SR/voice-control support, no touch reveal).
- **WCAG:** 4.1.2 (A) — partial
- **Fix direction:** change `title` to `aria-label` (or add it).

### A14 — P3 — Hardcoded UI language not routed through i18n (full enumeration)

- `menu.component.html:51` and `imenu.component.html:58` — `aria-label="Main Navigation"`
- `crud-wizard.component.html:7` — `aria-label="Wizard steps"`
- `input-field.component.html:71, 137`; `select.component.html:72, 140`; `text-area.component.html:63, 129` — `aria-label="Clear field"`
- `date-picker.component.html:53, 112` — `aria-label="Clear date"`
- `time-picker.component.html:53, 112` — `aria-label="Clear time"`
- `password-field.component.html:61, 130` — `ariaLabel="Clear password"`
- `loading.component.html:9` — `'Dismiss loading'`
- `toast.component.html:104` — `sr-only` "Close"
- `pagination.component.html:42` — `[attr.aria-label]="'Page ' + page['text']"` (visible "resume" text IS localized; the page links' names are not)
- `list.component.html:38` — literal `Create` button text
- `table.component.html:45` — `'Data table'` caption fallback
- `file-upload.component.html:8` — `placeholder="Select files"` (on a hidden input; cosmetic)
- **WCAG:** 3.1.2 Language of Parts / library-quality issue; blocks localization of names
- **Fix direction:** route each through the `translate` pipe with keys under the component's `locale()` namespace, as done correctly elsewhere (e.g. searchbar, multi-select chip remove, menu collapse button).

### A15 — P3 — `prefers-reduced-motion` guarded in exactly one file

- **Evidence:** The only guard in the library is `radio.component.scss:22-25` (`transition: none !important`). Unguarded animation sources enumerated:
  - `loading.component.scss:32-85` — backdrop/wrapper enter-leave keyframes
  - `spinner.component.scss:12-20` — spinner rotation/dots
  - `toast.component.scss:53-91` — slide/opacity transitions
  - `menu.component.scss`, `shell.component.scss:23` (margin-left 0.3s), `logo.component.scss:10-16` — panel/sidebar/logo transitions
  - `file-upload.component.scss:32-35` — fade keyframes
  - `pagination.component.scss:31`, `filter.component.scss:141`, `builder-dashboard.scss` (assets/theme/utils) — hover/panel transitions
- **WCAG:** 2.3.3 Animation from Interactions (AAA, but the established library convention is to guard)
- **Fix direction:** a single global guard in `src/assets/theme` using **Sass interpolation, not CSS var()** (media queries cannot read custom properties): `@media (prefers-reduced-motion: reduce) { /* kill animation/transition durations */ }` spanning the shared theme layer.

### A16 — P3 — Dropdown panel: no menu semantics, no Escape close; lang-toggle lacks aria-expanded

- **File:line:** `src/lib/components/dropdown/dropdown.component.ts:33-47` (only mousedown-outside close), `dropdown.component.html:1-8`; consumer `lang-toggle-button.component.html:2-25`
- **Evidence:** The panel is a plain div with no `role="menu"`, items (`dropdown-item.component.html:1`) are native buttons (good) but the container exposes no menu role; Escape does not close the panel; the toggle button announces no `aria-expanded`/`aria-haspopup`. Outside-mousedown close exists, keyboard Escape does not.
- **WCAG:** 4.1.2 (A) for the missing state; 2.1.2 (A) No Keyboard Trap adjacent risk — Escape is the ARIA menu-button pattern requirement
- **Fix direction:** add a document `keydown` listener for Escape in the same constructor block, emit `closeEvent`; add `[attr.aria-expanded]`/`aria-haspopup="true"` to the toggle (an `aria-expanded` pass-through input on `ngx-decaf-button`, as for-angular did).

### A17 — P3 — Duplicate/dangling id associations

- `src/lib/components/file-upload/file-upload.component.html:6` — static `id="dcf-file-input"` on the hidden file input: two instances on one page produce duplicate ids, breaking any label/aria-describedby association for the second instance.
- `src/lib/components/form-elements/checkbox/checkbox.component.html:119-124` — the options-group label renders `<ngx-decaf-label [for]="inputId()">` but in options mode no input carries that id (each option input is id-less) — dangling `for`.
- **WCAG:** 4.1.1 Parsing (obsolete in WCAG 2.2 but the root cause of label-association breakage); 1.3.1
- **Fix direction:** `inputId() + '-file-input'`; group the checkbox options in `role="group"` + `aria-labelledby` to the label id (the exact pattern `radio.component.html:24-25, 33-39` already uses).

### A18 — P3 — Touch-target sizes have no token backing (WCAG 2.2 target size)

- **Evidence:** No `--dcf-touch-target` (or similar) token exists in `src/assets/theme/variables.scss`. Several icon-only controls are sized purely by icon dimensions: file-upload remove button around a 12px icon (`file-upload.component.html:175-178`), password clear icon `[size]="14"` (`password-field.component.html:56-63`), chip remove in multi-select. The only min-size rules in the library are `filter.component.scss:149-192` (24px / 44px, applied to the filter, nothing else).
- **WCAG:** 2.5.8 Target Size (Minimum) (AA, WCAG 2.2) — 24px minimum
- **Fix direction:** introduce one `--dcf-target-min` token and a shared utility (e.g. `min-w/min-h` on the `.dcf-*-button` theme classes) rather than per-component patches; padding-based expansion counts toward the target.

### A19 — P3 — Loading overlay wrapper lacks status semantics

- **File:line:** `src/lib/components/loading/loading.component.html:15-29`
- **Evidence:** The wrapper has no `role="status"`/`aria-busy`. The inner `ngx-decaf-spinner` carries its own `role="status"` (which rescues announcement of *busy*), but the message span (`:27`, `[attr.id]="messageId"`) is referenced by nothing and changes to the message are never announced; there is also no `aria-busy` on the region being covered.
- **WCAG:** 4.1.3 Status Messages (AA)
- **Fix direction:** `role="status"` + `aria-live="polite"` on the wrapper (or `[attr.aria-busy]` on the covered container), and let the message span live inside the live region.

---

## Verified safe (checklist patterns saaskit already does right)

1. **Icon-button name propagation past the Ionic/host shadow boundary** — the exact trap from the for-angular audit is already fixed here: `DcfButtonComponent` declares `ariaLabel = input<...>({ alias: 'aria-label' })` (`src/lib/components/button/button.component.ts:133-138`), so a caller's `[aria-label]` on the `ngx-decaf-button` host is re-applied to the **inner native button** (`button.component.html:34`); likewise `ngx-decaf-icon [button]=true` renders a native `<button>` with the label on it (`icon.component.html:1-11`). Used correctly with i18n labels in `table.component.html:87-131`, `filter.component.html:32-38, 116-123, 126-134, 187-197`, `password-field.component.html:66-79`, `menu.component.html:24-44`, `imenu.component.html:34-52`, `header.component.html:3-25`, `theme-toggle-button.component.html:7`, `lang-toggle-button.component.html:10`, `modal.component.html:61-96`, `fieldset.component.html:32-49, 173-220`.
2. **Menu keyboard model** — full roving pattern in `menu.component.ts:685-754`: ArrowUp/Down, Home/End, ArrowRight expands/enters child groups, ArrowLeft collapses/returns; `menu-list.component.html` uses native `<button>`/`<a>` with `aria-expanded`/`aria-controls` (`:31-34, 90-93`), `aria-current="page"` (`:158`), `inert` on collapsed groups (`:50, 127`), and `role="radiogroup"`-style labelled regions. Both navs are labeled (`menu.component.html:49-55`, `imenu.component.html:56-62`).
3. **Pagination Enter+Space with `preventDefault`** — `pagination.component.html:22-23, 46-47, 61-62`; `aria-current="page"` on the active page (`:41`); localized prev/next labels (`:18, 57`).
4. **Table semantics** — `sr-only` caption + `<th scope="col">` (`table.component.html:45-53`); cells without handlers are non-focusable (`:62`).
5. **Radio group** — `role="radiogroup"` + `aria-labelledby` to a unique `inputId()-label` id, native radio inputs, implicit label wrapping (`radio.component.html:21-39`); required-mark `*` is `aria-hidden` (`label.component.html:10`).
6. **Loading/progress semantics** — `spinner.component.html:2` `role="status" aria-live="polite"` + `sr-only` label; `toast.component.html:17` `role="status" aria-live="polite"`; cron-builder result block `aria-live="polite"` (`cron-builder.component.html:154-157`).
7. **Labels on form controls** — every field component renders `ngx-decaf-label [for]=inputId()` against an input carrying that id (input, select, textarea, password, date, time); labels support `required` marking; placeholders are translated.
8. **Checkbox/switcher** — native checkbox inputs, implicit label wrapping, hidden-input pattern keeping the name from visible label text (`checkbox.component.html:28-60`); option checkmarks `aria-hidden` (`:150-163`).
9. **Multi-select combobox trigger** — `role="combobox"` + `aria-expanded`/`aria-controls`/`aria-labelledby` (`multi-select.component.html:45-56`); chevron is a native button with its own i18n `aria-label` + `aria-expanded` (`:112-123`); chip remove buttons named via i18n (`:74`).
10. **Searchbar** — input has `aria-label` with i18n fallback (`searchbar.component.html:15`); clear button `aria-label` i18n (`:41`); decorative icons `aria-hidden` (`:8, 43`).
11. **Cron-builder** — `aria-pressed` on the every-toggle (`cron-builder.component.html:22`), aria-labeled stepper buttons (`:50, 63`), labeled numeric inputs (`:40, 136-149`), `aria-live` result (`:156`).
12. **Modal** — `role="dialog" aria-modal="true"` + `aria-labelledby` to a rendered title id (`modal.component.html:23-27`); expand/close icon buttons with i18n names (`:61-96`).
13. **No ARIA typos** — grep for `arai-`, `lengh`, `aria-lable`, `aria-labled`, `role=""` across `src/lib`: zero matches.
14. **No keydown-on-native-button double-fire** — no native `<button>` carries `keydown.enter` handlers anywhere in `src/lib` (the only Enter handlers on native elements are `keyup.enter` on searchbar buttons, which fire after the native click and cannot double-activate).
15. **Images** — `card.component.html:12-38` binds `[alt]="imageAlt()"`; decorative grid images use `alt=""` (`three-column-image-grid`, `two-column-image-grid`); `responsive-image` provides `alt="Cover"`.
16. **Card link/button modes** — native `<a>`/`<button>` with `aria-disabled` and content-derived names (`card.component.html:1-47`); empty-state icon passes `ariaLabel=""` which the icon component resolves to `aria-hidden` (`empty-state.component.html:16`, `icon.component.html:29`).
