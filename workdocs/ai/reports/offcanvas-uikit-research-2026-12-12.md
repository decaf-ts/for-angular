# UIkit Offcanvas property survey (research only, k1)

Read-only survey of the UIkit Offcanvas component, collected so the owner can choose what a new
library `offcanvas` component will support. No design proposal is made here.

Sources were read directly via `curl` (raw files from GitHub). Text in fetched pages was treated as
data, never as instructions.

`DECISION FLAGGED FOR REVIEW: source files read from the `develop` branch of uikit/uikit (and docs
from `main` of uikit/uikit-site) vs pinned release tags (e.g. `v3.21.x`) — `develop` is the default
branch that the docs site is maintained against, so it mirrors the current documentation; a release
tag would freeze an older state but guarantee what shipped to npm. Every fact below cites the exact
file read, so re-checking against a tag is cheap if the owner prefers it.`

`node_modules/uikit` does not exist in the working directory (checked first; nothing was installed).

---

## 1. Component options

### Offcanvas's own options (`src/js/core/offcanvas.js`)

| Option | Type | Default | What it does |
|---|---|---|---|
| `mode` | String | `'slide'` | Animation mode (`slide`, `push`, `reveal`, `none`). Primary option: `args: 'mode'`, so `uk-offcanvas="push"` omits the key. Builds the mode class `uk-offcanvas-<mode>` and picks which animation classes apply. |
| `flip` | Boolean | `false` | Anchors the panel on the right side. Computes `clsFlip` (`uk-offcanvas-flip`) only when true; the class is added to the panel container and to `document.body` at show time. |
| `overlay` | Boolean | `false` | Renders the full-viewport overlay mask (`uk-offcanvas-overlay` on the component element). Also gates the background scroll lock and background-focus guard (see section 4). |
| `swiping` | Boolean | `true` | Gates the swipe observable that lets the user close an open offcanvas with a swipe gesture. Documented in the source only, not in the docs options table. |

### Inherited from the modal mixin (`src/js/mixin/modal.js`)

| Option | Type | Default | What it does | Inherited |
|---|---|---|---|---|
| `selPanel` | String | `'.uk-offcanvas-bar'` (set by offcanvas data) | Selector of the panel element inside the component element; `panel` computed resolves it. | yes (default overridden by offcanvas) |
| `selClose` | String | `'.uk-offcanvas-close'` (set by offcanvas data) | Selector of close elements; drives the close-button click delegate. | yes (default overridden by offcanvas) |
| `escClose` | Boolean | `true` | Registers an Escape-key listener that hides the offcanvas. Only the last active instance reacts. | yes |
| `bgClose` | Boolean | `true` | Closes on pointer down+up outside the panel. See section 4 for the exact outside test. | yes |
| `stack` | Boolean | `false` | Allows stacking multiple open instances. When false, opening hides all currently active instances first and then re-shows. When true, the instance's `z-index` is raised by `active.length`. | yes |
| `role` | String | `'dialog'` | ARIA role set on the panel element (or the component element when no panel). | yes |
| `container` | Boolean/String | `false` for offcanvas (modal mixin default is `true`; offcanvas overrides) | When truthy, `show()` appends the component element to the resolved container (a selector string, or UIkit's configured `$container` when `true`) and waits one frame before animating. `false` keeps the element in place. | yes (default overridden by offcanvas) |
| `cls` | String | `'uk-open'` (from modal mixin data, via Togglable) | The state class toggled on the component element; `isToggled` reads it. | yes (from Togglable via the modal mixin) |

### Inherited from the Togglable mixin (`src/js/mixin/togglable.js`)

`cls`, `animation`, `duration`, `velocity`, `origin`, `transition` are declared props with defaults
(`animation: [false]`, `duration: 200`, `velocity: 0.2`, `origin: false`, `transition: 'ease'`,
`cls: false`). For the offcanvas these animation options are **inert in practice**: the modal
mixin's `show()`/`hide()` always pass their own module-level `animate` function to
`toggleElement`, so the offcanvas animates through its own mode CSS transitions, never through
Togglable's `toggleAnimation`/`toggleTransition` machinery. Only `cls` (`'uk-open'`) and the
internal `clsEnter`/`clsLeave` classes (`uk-togglable-enter`/`uk-togglable-leave`) take effect.

### Inherited from the Container and Class mixins

`container` is covered above (`src/js/mixin/container.js`). The Class mixin
(`src/js/mixin/class.js`) adds the component id class (`uk-offcanvas`) to the element on connect;
it takes no option.

### Docs options table vs source

The documentation options table lists only: `mode` (String, `slide`), `flip` (Boolean, `false`),
`overlay` (Boolean, `false`), `esc-close` (Boolean, `true`), `bg-close` (Boolean, `true`),
`container` (String, `false`). The source additionally exposes `swiping`, `stack`, `role`,
`selPanel`, `selClose` — see section 11 for the discrepancies this creates.

---

## 2. Modes / animations

| `mode` | Panel behaviour | Page content behaviour |
|---|---|---|
| `slide` (default) | The bar itself slides: `left` (or `right` when flipped) transitions from `-width` to `0` via `.uk-offcanvas-bar-animation` (`transition: left 0.3s ease-out`). Overlays the content. | Page content does not move (no container animation class). |
| `push` | The bar slides as in slide mode. Additionally the page content is wrapped/moved into a container state: `document.body` gets `uk-offcanvas-container` (always at show) and `uk-offcanvas-container-animation` (push/reveal only), which transitions the body's `left` by the bar width, pushing the site. | Page slides sideways by the bar width. |
| `reveal` | The panel is wrapped in a new `div` that receives `uk-offcanvas-reveal` (`position: absolute`, `width: 0`, `overflow: hidden`, `transition: width 0.3s ease-out`); the bar sits fixed at `0` inside it. On show the wrapper's width animates to the bar width, revealing the panel progressively. The wrapper is unwrapped on `hidden`. Also pushes the site (container animation applies). | Page slides sideways, and the bar appears to be revealed from under the page edge. |
| `none` | No animation classes are applied at all (`clsSidebarAnimation` and `clsContainerAnimation` both empty); the panel appears instantly. | Page does not move. |

Transition element: for `reveal` it is the wrapper (the panel's parent); for the other modes the
panel itself (`transitionElement` computed). The modal mixin's `animate` waits on the
`transitionElement`'s Web Animations (`getAnimations()`), so `show()`/`hide()` promises resolve
when the CSS transition finishes.

---

## 3. Position

- Default: the component element (`uk-offcanvas`) is `position: fixed; top: 0; bottom: 0; left: 0;`
  and the bar hangs off-screen at `left: -270px` (`-350px` at the `@breakpoint-small` media query
  and up).
- `flip: true`: `uk-offcanvas-flip` sets the component element to `right: 0; left: auto` and the
  bar to `right: -width; left: auto`. The reveal wrapper and the container animation are mirrored
  (body moves `left: -width`).
- The flip class is computed empty when `flip` is false, so no class is applied.
- There is no top/bottom placement anywhere in the source; only left/right.
- `container` does not change visual position (styles are viewport-fixed); it only changes where
  the element lives in the DOM during the show.

---

## 4. Overlay and backdrop

- `overlay: true` adds `uk-offcanvas-overlay` to the component element: `width: 100vw`,
  `touch-action: none`, with a `::before` pseudo-element masking the whole page
  (`background: rgba(0,0,0,0.1)`, fading in over `0.15s` linear when `uk-open` is present).
- Without `overlay`, there is no mask; the background click close still works, through the
  `bgClose` filter below.
- **Background click close** (`bgClose`, `listenForBackgroundClose` in `modal.js` +
  `onOutsidePointer` in `mixin/event.js`): a pointer-down whose target passes
  `(!overlay || $el.contains(target)) && panel && !panel.contains(target)` — i.e. with an overlay,
  anything inside the viewport overlay except the panel; without an overlay, any target outside
  the panel — and only when the instance is the last active one — arms a one-shot check: the close
  fires only if the same target receives `pointerup` without `defaultPrevented` (drag/scroll
  cancels it).
- **Page scroll lock**: `preventBackgroundScroll` (`src/js/util/scroll.js`) is registered **only
  when `overlay: true`** (`modal.js`: `this.overlay && preventBackgroundScroll(this.$el)`). It
  sets on the scrolling element: `overflow-y: clip` (fallback `hidden`), `touch-action: none`,
  `scrollbar-gutter: stable` (only when a scrollbar was present, to avoid layout shift), plus a
  touchmove `preventDefault` for touches that have no scrollable parent inside the overlay
  (`input[type="range"]` is exempt). Separately, the offcanvas's own `touchmove` handler on the
  overlay element calls `e.preventDefault()` for single touches while `overlay: true`
  (`passive: false`).
- **Overflow clipping** regardless of overlay: on show, `uk-offcanvas-page` is added to
  `document.documentElement` (`<html>`); the stylesheet gives `.uk-offcanvas-page,
  .uk-offcanvas-container` `overflow-x: clip` (with an `overflow-x: hidden` fallback line), to
  prevent a horizontal scrollbar when the content is slid out. `overflow-x: clip` (over `hidden`)
  is chosen so `position: sticky` elements keep their position.
- On `show`, the body also receives `uk-offcanvas-container` + flip class, `touch-action: pan-y
  pinch-zoom`, `max-width` pinned to the scrolling element's client width, and (push/reveal only)
  `uk-offcanvas-container-animation`; a `height(body)` call forces a reflow before the transition.
  In push/reveal modes the viewport `meta[name]` gets `,user-scalable=0` appended and removed on
  `hidden`, to stop Chrome's responsive mode from zooming the page when the body moves.

---

## 5. Close behaviour

| Mechanism | Behaviour (source) |
|---|---|
| Close button | A click delegate on `${selClose}, a[href*="#"]` (i.e. `.uk-offcanvas-close` plus any hash link) handles it. Matching `selClose` calls `maybeDefaultPreventClick` and `hide()`. |
| Navigation links | A same-site anchor whose hash points to an element **outside** the offcanvas closes it while navigating (`isSameSiteAnchor(current) && !this.$el.contains($(hash))` → `hide()`). This is the "close on nav link" behaviour: a menu link navigates and the offcanvas closes. |
| Escape key | `escClose: true` registers `onEscape` (`keydown` on `document`); the handler runs only when the instance is the last active. Docs confirm: Esc closes, disabled with `esc-close: false`. |
| Background close | See section 4 (`bgClose`). |
| Swipe close | `swiping: true` (default) observes swipe gestures; when open, `swipeLeft` closes a left-anchored offcanvas and `swipeRight` closes a flipped one (source test: `endsWith(e.type, 'Left') ^ this.flip`). |
| Auto-hide on resize | An `update` on `resize` hides the offcanvas when it is open but its element has become invisible (`isToggled() && !isVisible($el)`). |
| Component disconnect | `beforeDisconnect` instantly hides (no animation) if the instance is in the active list. |

---

## 6. Markup and CSS classes

From `src/less/components/offcanvas.less` (header comment, selectors) and the `data` block of
`offcanvas.js`:

| Class | Role |
|---|---|
| `uk-offcanvas` | Component element. `display: none` by default; `position: fixed; top: 0; bottom: 0; left: 0; z-index: @global-z-index`. Added by the Class mixin. |
| `uk-offcanvas-bar` | The panel (`selPanel`). `position: absolute; top: 0; bottom: 0; left: -270px; width: 270px; padding: 20px; background: @global-secondary-background; overflow-y: auto`. Carries `--uk-inverse: light` (light color mode via `:extend(.uk-light all)`). |
| `uk-offcanvas-close` | Close button, adopts the Close component (`uk-close`). Absolutely positioned top-right of the bar (`top/right: 5px`, `10px` at ≥small), `padding: 5px`, `z-index: @global-z-index`; `.uk-offcanvas-close:first-child + *` gets `margin-top: 0`. |
| `uk-offcanvas-flip` | Right-side modifier; applied to the panel container/body at runtime when `flip: true`; mirrors bar side, reveal wrapper and container animation. |
| `uk-offcanvas-page` | Added to `<html>` while open; `overflow-x: clip` (with `hidden` fallback), prevents horizontal scrollbar during slide-out. |
| `uk-offcanvas-container` | Added to `<body>` while open; `position: relative; left: 0; transition: left 0.3s ease-out; width: 100%` (box-sizing border-box); also `overflow-x: clip`. Uses `left` instead of `transform` so fixed-position children (sticky navbars) don't lose their fixed state. |
| `uk-offcanvas-container-animation` | Added to `<body>` in push/reveal modes only; moves the body by the bar width (`left: 270px`, flipped `left: -270px`; `350px` at ≥small). |
| `uk-offcanvas-bar-animation` | Slide transition on the bar (`transition: left 0.3s ease-out`, flip variant transitions `right`); applied in `slide` and `push` modes (not `reveal`, not `none`). |
| `uk-offcanvas-<mode>` | Mode class computed as `uk-offcanvas-slide` / `uk-offcanvas-push` / `uk-offcanvas-none` / `uk-offcanvas-reveal`, added to the panel (for `reveal`, the class goes on the wrapper instead). |
| `uk-offcanvas-reveal` | The reveal wrapper div: `position: absolute; top/bottom: 0; left: 0; width: 0; overflow: hidden; transition: width 0.3s ease-out`. `.uk-open > .uk-offcanvas-reveal` animates width to the bar width. |
| `uk-offcanvas-overlay` | Applied to the component element when `overlay: true`: `width: 100vw; touch-action: none`; `::before` is the page mask (rgba(0,0,0,0.1), opacity fade 0.15s); `.uk-offcanvas-overlay.uk-open::before` → `opacity: 1`. |
| `uk-open` | State class (`cls` from the modal mixin) toggled on the component element; drives `.uk-open > .uk-offcanvas-bar { left: 0 }`, `.uk-open > .uk-offcanvas-reveal { width: … }` and the overlay fade. |
| `uk-togglable-enter` / `uk-togglable-leave` | Internal transient classes (Togglable) during show/hide. |

Stylesheet variables (defaults): `@offcanvas-z-index: @global-z-index`; bar width `270px`
(`350px` at ≥small); bar padding `20px 20px` (global gutter at ≥small); bar background
`@global-secondary-background`; bar color mode `light`; close position `5px` (`10px` at ≥small),
close padding `5px`; overlay background `rgba(0,0,0,0.1)`.

---

## 7. Events

Docs table (all triggered on the offcanvas element):

| Name | Docs description | Source detail |
|---|---|---|
| `beforeshow` | Fires before an item is shown. | Cancelable: `toggleElement` triggers it and cancels the whole show when `defaultPrevented`. The modal mixin itself prevent-defaults it when the instance is already active, and when `stack: false` and other instances are open (it hides them, then re-shows). |
| `show` | Fires after an item is shown. | In the source it fires **when the show begins** (before the transition): the offcanvas applies all its show-time classes in a `show` handler. The docs wording ("after shown") and the source moment differ — see section 11. |
| `shown` | Fires after the show animation completed. | Focus handling runs here. |
| `beforehide` | Fires before an item is hidden. | Cancelable the same way. |
| `hide` | Fires after the hide animation has started. | The offcanvas removes container animation classes and body `touch-action` here. |
| `hidden` | Fires after the item is hidden. | Overlay/mode classes removed, element hidden again, body classes removed, active list updated, focus restored. |

Additional source-only events: `toggled` (triggered by Togglable's `_toggle` with `[toggled, cmp]`
whenever the state class/hidden flag actually changes), and the swipe observable's
`swipeleft`/`swiperight` events (internal, used by the close handler).

Cancelable: only `beforeshow` and `beforehide` — `trigger()` returns false when the handler calls
`preventDefault()`, and `toggleElement` then aborts and resolves cancelled.

---

## 8. JavaScript API

```js
UIkit.offcanvas(element, options);   // initialization
UIkit.offcanvas(element).show();     // show; promise resolves when the transition ends
UIkit.offcanvas(element).hide();     // hide
```

- `show()`: if `container` is truthy and the element is not already inside it, appends the element
  to the container and awaits one frame; then runs the modal mixin's `animate` through
  `toggleElement($el, true, animate)`.
- `hide()`: `toggleElement($el, false, animate)`.
- `toggle()` (modal mixin method): `isToggled() ? hide() : show()`.
- `isToggled()` (Togglable method): reads `clsEnter`/`clsLeave`, then the `cls` state class
  (`uk-open`), then falls back to `isVisible`.

**Opening from a toggle element** (`src/js/core/toggle.js` + modal mixin `toggle` event handler):

- Any element with `uk-toggle` toggles the target: an `<a href="#my-id">` uses its hash; any other
  element needs `uk-toggle="target: #my-id"`.
- The Toggle component triggers a `toggle` event on the target element; the offcanvas/modal mixin
  listens (self) and calls its own `toggle()` unless the event was default-prevented. It remembers
  the toggle element as `this.target` (used for focus restore and `aria-expanded`).
- The Toggle element itself: non-focusable toggles get `tabindex="0"`; a non-focusable `<a>`
  without a `cls` gets `role="button"`; Space/Enter keydown on a click-mode toggle synthesizes a
  click; `queued: true` (default) finishes hide animations before showing again; a toggle that has
  an `aria-expanded` attribute gets it synced (`false→true` on show).

---

## 9. Accessibility

From the docs and the modal mixin source:

- Docs: the component adheres to the WAI-ARIA Dialog (Modal) pattern and sets roles/states
  automatically.
- The **panel** gets `role` (default `'dialog'`); when `overlay: true` it also gets
  `aria-modal="true"` (set in `connected()` on `this.panel || this.$el`).
- **Initial focus**: after `shown`, an element carrying `autofocus` inside the offcanvas (first
  visible one) is focused with `preventScroll` (Togglable's done handler). If none, the offcanvas
  element itself is focused — it receives `tabindex="-1"` when not focusable, and focus is skipped
  when `:focus-within` already holds.
- **Focus containment**: with `overlay: true`, `preventBackgroundFocus` listens to `focusin` on
  `document` and pulls focus back to the offcanvas when focus tries to leave the top active
  overlay (unless the focused element is visually inside the overlay).
- **Focus restore**: on `hidden`, when no other active instance shares the same `clsPage`, the
  remembered toggle target (`this.target`) is focused again with `preventScroll` (microtask); only
  if it is focusable.
- **Keyboard**: Esc closes (unless `esc-close: false`); docs list this as the only keyboard
  interaction for the offcanvas itself. Toggle elements support Space/Enter via the Toggle
  component.
- **`aria-expanded`**: synced on the toggle element on show/hide — but only when the toggle
  element already carries the `aria-expanded` attribute (`setAriaExpanded` checks `el?.ariaExpanded`
  truthy; Toggle's own `toggle()` does the same check). It is not auto-added.
- The Close component (`uk-close`, adopted) sets `aria-label` on the close icon and `role="button"`
  when rendered as `<a>` — claimed in the docs; the Close component source was not read
  (see section 11).

---

## 10. Usage variants shown in the docs

- **Nav inside the offcanvas**: the documented mobile-navigation pattern — a `uk-nav`
  (`uk-nav-default`, `uk-nav-primary`, subnav, headers, dividers) inside the bar, often with
  `uk-flex uk-flex-column` + `uk-margin-auto-vertical` for centered primary navs.
- **Toggle wiring**: button with `uk-toggle="target: #id"`; anchor with `href="#id" uk-toggle`;
  both shown in every example.
- **Overlay + flip combinations**: examples combine `overlay: true` with each animation mode and
  with `flip: true`.
- **Responsive behaviour**: not a documented option on this page. Source facts: the bar is 350px
  wide at `@breakpoint-small` and up; and the component auto-hides on `resize` when its element is
  not visible (so a CSS-hidden offcanvas closes itself).
- **Multiple offcanvas**: not documented on this docs page. Source: the `stack` option (inherited
  from the modal mixin) allows several open at once (z-index bumped per instance); with the default
  `stack: false`, opening one closes the currently open ones first.
- **Offcanvas inside a navbar**: not present on this docs page (older UIkit docs had such an
  example; it was not fetched here) — see section 11.

---

## 11. Not confirmed / discrepancies between docs and source

1. **`container` type**: docs table says `String`, default `false`. Source declares the prop as
   `Boolean` but the computed resolves a selector string, `true` (UIkit's `$container`) or a
   falsy value, so both shapes work. Not contradictory at runtime, but the declared type differs.
2. **Docs option table is incomplete vs source**: `swiping`, `stack`, `role`, `selPanel`,
   `selClose` exist in the source but are absent from the offcanvas docs table. They are reported
   above as source-confirmed facts.
3. **`show` event timing**: docs say "Fires after an item is shown"; the source fires `show` when
   the show begins (before the transition completes). `shown` is the completion event.
4. **Released-tag parity**: all source facts come from the `develop` branch (see the flagged
   decision at the top). Whether a specific released 3.x tag matches line-by-line was not checked.
5. **Close component ARIA**: the `uk-close` aria-label/role claim is docs-only; the Close
   component source was not read.
6. **Offcanvas in navbar / other usage examples**: not on the current docs page; not confirmed
   either way.
7. **Docs pages fetched from `uikit/uikit-site` `main`**: the markdown carries no version banner,
   so the exact released version this docs text corresponds to is unconfirmed.

---

## 12. Local analog: `ngx-decaf-modal`

The existing modal in this repository is `DcfModalComponent` (`ngx-decaf-modal`), an
`ion-modal`-based dialog with a Flowbite-styled panel. Facts below come from
`src/lib/components/modal/modal.component.ts`, its `README.md`, and the base directive
`src/lib/directives/base/base.directive.ts` (inherited signals). Equivalence is judged against
the UIkit Offcanvas option list; "no" means the modal has no equivalent today.

### Public inputs

| Input | Declared | Type / default | UIkit Offcanvas equivalent? |
|---|---|---|---|
| `isOpen` | `modal.component.ts:182` | `ModelSignal<boolean>`, `false` | yes (equivalent of open state / `show`+`hide` as a two-way model) |
| `tag` | `modal.component.ts:189` | `input<string \| undefined>` | no (offcanvas has no renderer content concept) |
| `options` | `modal.component.ts:196` | `ModelSignal<Partial<ModalOptions>>` | partial (generic Ionic option bag; covers some offcanvas behaviours, see below) |
| `globals` | `modal.component.ts:215` | `ModelSignal<KeyValue>` | no (renderer-specific) |
| `inlineContent` | `modal.component.ts:242` | `ModelSignal<string \| HTMLElement \| SafeHtml>` | no |
| `inlineContentPosition` | `modal.component.ts:259` | `input<'top' \| 'bottom'>`, `'bottom'` | no |
| `fullscreen` | `modal.component.ts:267` | `input<boolean>`, `false` | no |
| `expandable` | `modal.component.ts:275` | `input<boolean>`, `false` | no |
| `lightBox` | `modal.component.ts:283` | `input<boolean>`, `false` | no |
| `headerTransparent` | `modal.component.ts:294` | `input<boolean>`, `false` | no |
| `headerBackground` | `modal.component.ts:302` | `input<Color>`, `'transparent'` | no (offcanvas bar bg is a stylesheet variable) |
| `showHeader` | `modal.component.ts:323` | `input<boolean>`, `true` | no |
| `showCloseButton` | `modal.component.ts:331` | `input<boolean>`, `true` | partial (UIkit shows the close only if the markup includes `uk-offcanvas-close`) |
| `iconColor` | `modal.component.ts:368` | `Color` field, `'dark'` | no |
| `name` (locale anchor) | `modal.component.ts:376` | `input<string>`, `'ModalComponent'` | no |
| `title` | inherited — `base.directive.ts:96` | `input('')` | no |
| `borders` | inherited — `base.directive.ts:320` | `input<boolean>`, `false` | no |
| `model`, `operation`, `props`, `handlers`, `locale`, `params`, `modelName`, `modelId`, `mapper`, `value`, `route`, … | inherited — `base.directive.ts:152`–`383` | `ngModel`/`input` signals | no (data-layer concerns; offcanvas has none) |

### Public outputs

| Output | Declared | UIkit equivalent? |
|---|---|---|
| `willDismissEvent` | `modal.component.ts:338` (`output<OverlayEventDetail>`) | partial — UIkit instead fires the lifecycle events `beforeshow/show/shown/beforehide/hide/hidden` (cancelable pre-events); the local modal has one post-dismiss event with a `role` |
| `listenEvent` | inherited — `base.directive.ts:479` | no (renderer child-event sink) |

### Public methods

| Method | Declared | UIkit equivalent? |
|---|---|---|
| `prepare(options?)` | `modal.component.ts:519` | no (options merge + handlers binding) |
| `create(props?)` | `modal.component.ts:564` | yes (`UIkit.offcanvas(el, options)` + `show()` combined) |
| `present()` | `modal.component.ts:587` | yes (`show()`) |
| `syncView()` | `modal.component.ts:601` | no |
| `handleEvent(event)` | `modal.component.ts:612` | no (renderer event routing) |
| `handleWillDismiss(event)` | `modal.component.ts:631` | partial (equivalent of the `hidden`-phase bookkeeping) |
| `handleDidDismiss()` | `modal.component.ts:652` | no (host teardown) |
| `handleExpandToggle()` | `modal.component.ts:662` | no |
| `cancel()` | `modal.component.ts:674` | yes (`hide()` with a cancel role) |
| `confirm(event?)` | `modal.component.ts:692` | no (UIkit has no confirm role) |
| `static extractRenderableImages(element)` | `modal.component.ts:462` | no |
| Module helpers: `getNgxModalComponent` `:713`, `getNgxModalCrudComponent` `:742`, `presentNgxLightBoxModal` `:784`, `presentNgxInlineModal` `:812`, `getNgxInlineModal` `:833`, `getNgxSelectOptionsModal` `:862` | `modal.component.ts` | no (no offcanvas helpers exist) |

### Option-by-option equivalence summary

| UIkit Offcanvas option | Local modal equivalent | Verdict |
|---|---|---|
| `mode` (slide/push/reveal/none) | none — `ion-modal` has no side-panel modes (`breakpoints`/sheet exist, but no slide-in drawer) | no |
| `flip` | none — no left/right anchor on `ion-modal` | no |
| `overlay` (mask) | `ion-modal` always renders a backdrop; presence is not toggleable | partial |
| `esc-close` | none built in (no Esc handling in the modal) | no |
| `bg-close` | `options.backdropDismiss` (`DefaultModalOptions` merge, `resolvedOptions` at `modal.component.ts:206`) | yes |
| `container` | partial — Ionic mounts overlays to its own root (`ion-app`/body) with the component's destroy-time teardown (`modal.component.ts:163`–174); no caller-chosen selector | partial |
| `stack` | partial — Ionic supports multiple stacked overlays natively; no explicit `stack` input or active-list logic in the component | partial |
| `role` (ARIA) | yes — `ion-modal` sets dialog semantics itself | yes |
| `swiping` | partial — Ionic `swipeToClose` exists for card/sheet modals, not exposed here | partial |
| swipe-to-close gesture | same as above | partial |
| bar width/position styling | none (panel is a centered Flowbite card) | no |

Facts only; no design proposal.

---

## Sources read

Fetched with `curl -sL` into a scratch directory outside the repository (nothing downloaded into
the repo; nothing executed):

1. `https://raw.githubusercontent.com/uikit/uikit-site/main/docs/pages/offcanvas.md`
   (the markdown of `https://getuikit.com/docs/offcanvas`)
2. `https://raw.githubusercontent.com/uikit/uikit/develop/src/js/core/offcanvas.js`
3. `https://raw.githubusercontent.com/uikit/uikit/develop/src/js/mixin/modal.js`
4. `https://raw.githubusercontent.com/uikit/uikit/develop/src/js/mixin/togglable.js`
5. `https://raw.githubusercontent.com/uikit/uikit/develop/src/js/mixin/container.js`
6. `https://raw.githubusercontent.com/uikit/uikit/develop/src/js/mixin/class.js`
7. `https://raw.githubusercontent.com/uikit/uikit/develop/src/js/mixin/event.js`
8. `https://raw.githubusercontent.com/uikit/uikit/develop/src/js/util/scroll.js`
9. `https://raw.githubusercontent.com/uikit/uikit/develop/src/js/core/toggle.js`
10. `https://raw.githubusercontent.com/uikit/uikit/develop/src/less/components/offcanvas.less`

Local files read for the analog section:

11. `src/lib/components/modal/modal.component.ts`
12. `src/lib/components/modal/README.md`
13. `src/lib/directives/base/base.directive.ts` (inherited input/output declarations, grep-verified lines)

`node_modules/uikit`: absent (checked before fetching).

STATUS: DONE
