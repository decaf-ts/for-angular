# How `ion-menu` implements its presentation types (research)

Source of every fact: the Ionic Core installed in this repository, version **9.0.14**
(`node_modules/@ionic/core/package.json`). Read-only research, no web access, no runtime probe.

Path convention: paths are relative to the repository root
(`/home/demerson/development/pdm/decaf/decaf-ts/for-angular`). `IC` below is
`node_modules/@ionic/core`, used only to shorten the citations.

`DECISION FLAGGED FOR REVIEW: cite minified stylesheets as path:1 vs omitting CSS citations — `IC/css/core.css` is a single minified line, so every rule in the global stylesheet is reported as `css/core.css:1` with the selector quoted. Exact line numbers only exist for the unminified component stylesheets (`menu.md.css`, `menu.ios.css`).`

---

## 1. Types

| Value | Source | Default | What it animates |
| --- | --- | --- | --- |
| `overlay` | `MenuType` in `IC/dist/types/components/menu/menu-interface.d.ts:53` | yes, when `type` is undefined | menu inner element (translate), backdrop opacity. Content untouched |
| `push` | same | no | menu inner element (translate), **content element** (translate), backdrop opacity |
| `reveal` | same | no | **content element** only (translate). Menu inner does not move; no backdrop animation |
| anything else | same type union | n/a | throws: `_createAnimation` looks the name up in the animation map and throws `'animation not registered'` — `IC/dist/collection/utils/menu-controller/index.js:157-164` |

- `type` is an optional, mutable string property resolved as `"overlay" | "push" | "reveal" | undefined` —
  `IC/dist/collection/components/menu/menu.js:740-765`.
- The default is read from the global config: `this.type = config.get('menuType', 'overlay')` when the
  attribute is absent — `menu.js:121-123`.
- Each type is a Stencil host class `menu-type-<type>` — `menu.js:677-684`.
- The content element also receives `menu-content-<type>` — `menu.js:84-90`.
- Animation implementations:
  - overlay: `menuInnerEl` `translateX(-(width+8)px → 0)` (or `+(width+8)` on the end side), backdrop
    `opacity 0.01 → 0.2` (ios) / `0.25` (md) — `IC/dist/collection/utils/menu-controller/animations/overlay.js:12-34`.
  - push: `menuInnerEl` `translateX(∓width → 0)`, `contentEl` `translateX(0 → ±width)`, backdrop
    `opacity 0.01 → 0.32` — `animations/push.js:12-33`.
  - reveal: `contentEl` `translateX(0 → ±width)` only — `animations/reveal.js:12-19`.
- The width used is the measured `menuInnerEl.offsetWidth` — `menu.js:355-368`; overlay adds 8px —
  `animations/overlay.js:15`.
- Mode-specific CSS: `.menu-type-reveal { z-index: 0 }` and `.menu-type-overlay { z-index: 1000 }` exist in
  both modes (`IC/dist/collection/components/menu/menu.md.css:241-251`,
  `menu.ios.css:241-251`). `.menu-type-overlay .menu-inner` gets a box-shadow in md —
  `menu.md.css:393-394`. `menu.ios.css` additionally has `:host(.menu-type-push) { z-index: 1000 }` and
  `:host(.menu-type-push) .show-backdrop { display: block }` — `menu.ios.css:393-399`; **`menu.md.css`
  has no `.menu-type-push` rule at all** (grep over the file, 394 lines).

## 2. Content coupling

- `contentId` is a reflected attribute documented as the id of the app's main view
  (`ion-router-outlet` when routing) — `menu.js:700-720`.
- The element is resolved **once**, in `connectedCallback`, via
  `document.getElementById(this.contentId)` — `menu.js:127`.
- If no element is found: `printIonError('[ion-menu] - Must have a "content" element to listen for drag
  events on.')` and **early return** — `menu.js:128-131`. Everything after that line is skipped:
  registering `menu-content`/`menu-content-<type>` classes, `menuController._register(...)`, the swipe
  gesture and `updateState()` (`menu.js:132-156`). `contentEl` stays `undefined`, so the menu is not
  discoverable through the controller (`get`/`getOpen` only read registered menus —
  `menu-controller/index.js:74-108,112-115,165-180`), has no swipe gesture, and opening it by element
  reference would animate the menu but never lock scroll or `aria-hidden` the content
  (`menu.js:548-563`). The `type` default is applied before the lookup — `menu.js:121-123`.
- If the content element sits *inside* the menu, only an error is logged; setup continues —
  `menu.js:132-134`.
- What the menu does to that element:
  - adds `menu-content` — `menu.js:137`;
  - adds/removes `menu-content-<type>` on type change — `menu.js:82-96`;
  - removes the element's whole `style` attribute on type change — `menu.js:89`;
  - on open: adds `menu-content-open`, sets `aria-hidden="true"` — `menu.js:548-563`;
  - on close: removes both — `menu.js:609-626`.
- Global CSS effects of those classes (single minified line, selector quoted): `.menu-content {
  transform: translate3d(0, 0, 0) }`, `.menu-content-open { cursor: pointer; touch-action: manipulation;
  pointer-events: none; overflow-y: hidden }`, `.menu-content-open ion-content { --overflow: hidden }`,
  `.menu-content-open .ion-content-scroll-host { overflow: hidden }` — `IC/css/core.css:1`.
- `inert` is never used — no match for `inert` in `menu.js`.

## 3. Animation mechanism

- Builders are plain functions receiving the menu instance and returning an Ionic `Animation`
  (`createAnimation`, `IC/dist/collection/utils/animation/animation.js`).
- Registration of the type builders lives in the menu controller singleton:
  `registerAnimation('reveal', ...)`, `registerAnimation('push', ...)`, `registerAnimation('overlay', ...)` —
  `IC/dist/collection/utils/menu-controller/index.js:184-186`. `registerAnimation` is part of the public
  controller API — `index.js:131-133,196-214`.
- The menu caches one animation and rebuilds it when the measured width or the resolved end side changes —
  `menu.js:355-380`. The built animation gets `fill('both')` — `menu.js:379`; if the global
  `animated` config is `false`, its duration is forced to `0` — `menu.js:376-378`.
- Base duration: **400 ms ios / 300 ms md** — `animations/base.js:11-20`. Child animations inherit
  duration/easing from the parent animation — `animations/animation.js:240-253,257-267,354-367`.
- Easing is set at play time, not at build time:
  `iosEasing = 'cubic-bezier(0.32,0.72,0,1)'`, `mdEasing = 'cubic-bezier(0.0,0.0,0.2,1)'`,
  `iosEasingReverse = 'cubic-bezier(1, 0, 0.68, 0.28)'`, `mdEasingReverse = 'cubic-bezier(0.4, 0, 0.6, 1)'` —
  `menu.js:16-19`; applied in `startAnimation` and reversed when closing — `menu.js:381-405`.
- Mode comes from `getIonMode(menu)` inside each builder — `animations/overlay.js:29`,
  `animations/push.js:15`, `animations/reveal.js:13`.
- Drag-driven use of the same animation: `progressStart(true, ...)` on gesture start, `progressStep(...)`
  per move, and `progressEnd(..., 300)` with `cubic-bezier(0.4, 0.0, 0.6, 1)` on end —
  `menu.js:448-454,456-464,465-514`.

## 4. Side

- Property default `'start'` — `menu.js:71` (declaration `menu.js:786-812`).
- Resolved into a boolean: `this.isEndSide = isEnd(this.side, this.el)` — `menu.js:104-111`; `isEnd` is
  `isEndSide` from `utils/helpers.js:329-339`, which throws on any value other than `start`/`end`.
- RTL is taken from the nearest ancestor (or self) with a `dir` attribute, else
  `document.dir`; default `ltr` — `IC/dist/collection/utils/rtl/dir.js:15-26`.
- Animation direction flips on `menu.isEndSide` — `animations/overlay.js:18-27`,
  `animations/push.js:17-24`, `animations/reveal.js:14`.
- CSS positions the inner panel with logical properties (`inset-inline-start/end`) with
  `@supports not selector(:dir(rtl))` fallbacks — `menu.md.css:121-124,146-165,184-187,209-228`
  (identical line ranges in `menu.ios.css`).
- `isEndSide` is cached as component state (`menu.js:63,855-860`), so the animation is rebuilt when the
  document direction changes — `menu.js:104-111,360-366`.

## 5. Backdrop

- One `ion-backdrop` is always rendered in the shadow root with `class="menu-backdrop"`, `tappable: false`,
  `stopPropagation: false`, `part="backdrop"` — `menu.js:684`.
- That backdrop is `aria-hidden="true"` — `IC/dist/collection/components/backdrop/backdrop.js:41`.
- `show-backdrop` is added to it in `beforeAnimation` — `menu.js:545-547` — and removed on close —
  `menu.js:627-629`.
- Base CSS: `ion-backdrop { display: none; opacity: 0.01; z-index: -1 }` — `menu.md.css:230-234`.
- Display rules are per type:
  - overlay: `:host(.menu-type-overlay) .show-backdrop { display: block; cursor: pointer }` —
    `menu.md.css:253-256` (same in `menu.ios.css:253-256`);
  - push: `:host(.menu-type-push) .show-backdrop { display: block }` exists **only in ios** —
    `menu.ios.css:397-399`. In md the class is still added by JS but no rule displays it.
  - reveal: no `.show-backdrop` display rule in either mode.
- Click-to-close: a capture-phase `click` listener on the host — `menu.js:1138-1151` — runs
  `onBackdropClick`, which requires `_isOpen`, no swipe end in the last 100 ms, and a `composedPath`
  that does **not** include the menu inner element; it then calls `close(undefined, BACKDROP)` —
  `menu.js:216-226`. `BACKDROP` is the string `'backdrop'` — `IC/dist/collection/utils/overlays.js:792`.
- The backdrop itself emits no tap because `tappable` is false — `menu.js:684`, `backdrop.js:14-36`.

## 6. Close behaviour and gestures

- Escape: the host `keydown` handler closes when the Close Watcher is not in use —
  `menu.js:227-231`, bound conditionally in render `menu.js:669-677`. When
  `experimentalCloseWatcher` is on and `CloseWatcher` exists, `ion-menu` binds no keydown and the
  hardware-back-button module runs a `CloseWatcher` whose conditions include “a menu is open” —
  `IC/dist/collection/utils/hardware-back-button.js:19,33-49,106-140`, condition registered at
  `menu-controller/index.js:187`.
- Android/webview back button: `ionBackButton` is registered with `MENU_BACK_BUTTON_PRIORITY` (`99`,
  one below overlay priority) and closes the open menu — `menu-controller/index.js:188-195`,
  `hardware-back-button.js:142`.
- Backdrop tap: section 5.
- Swipe: `createGesture` attached to `document`, name `menu-swipe`, priority `30`, threshold `10`,
  `blurOnStart` — `menu.js:143-154`.
  - `canStart` refuses while an `ion-modal.show-modal` exists, refuses when `canSwipe()` is false
    (`swipeGesture && !isAnimating && _isActive()`), refuses to open while another menu is open, and
    requires the pointer to start within `maxEdgeStart` of the resolved edge —
    `menu.js:427-443`; edge test `menu.js:1157-1164`; default `maxEdgeStart = 50` — `menu.js:77-80`.
  - Gesture is enabled/disabled from active state — `menu.js:639-643`.
  - Release decides by velocity (`0.2`) or half the inner width — `menu.js:465-514`.
- `disabled`: `_isActive()` returns `!disabled && !isPaneVisible` — `menu.js:406-408`. Disabling calls
  `updateState`, which marks a running animation cancelled and force-closes —
  `menu.js:97-103,639-667`; `_setOpen` returns `false` when the operation was cancelled —
  `menu.js:335-354`.
- `setOpen` blurs `document.activeElement` first — `menu.js:294-298`.

## 7. Focus and accessibility

- Host role and label: `role="navigation"`, `aria-label` inherited from the author or default `'menu'` —
  `menu.js:677`, inherited attributes read in `componentWillLoad` — `menu.js:157-159`.
- Before opening: host gets `tabindex="0"` (so the trap has a fallback target) —
  `menu.js:536-544`.
- After opening: host `focus()` is called unless focus is already inside a menu; then a document-level
  `focus` capture listener starts the trap — `menu.js:595-608`.
- Trap implementation: if focus is inside the menu it is remembered as `lastFocus`; otherwise focus wraps
  to the first descendant, or to the last descendant on Shift+Tab — `menu.js:299-334`, using
  `focusFirstDescendant`/`focusLastDescendant` — `menu.js:6`.
- The trap yields to a higher overlay: it returns early when the last presented overlay does not contain
  this menu — `menu.js:40-53`.
- After closing: `tabindex` removed and the focus listener removed — `menu.js:609-617,633-636`.
- Main content is `aria-hidden="true"` while open and cleared on close — `menu.js:548-563,609-626`.
- On Android only, the host is `aria-hidden` during the transition to avoid misplaced TalkBack focus
  rings, and restored when open — `menu.js:515-532,584-594`.
- No code restores focus to the element that opened the menu; `setOpen` only blurs it —
  `menu.js:294-298`.

## 8. Scroll and layout side effects outside the menu

- Body scroll lock: the menu owns a gesture blocker created with `disableScroll: true` —
  `menu.js:27`; `block()` on open, `unblock()` on close — `menu.js:564,581-583`. The blocker toggles the
  body class `backdrop-no-scroll` while at least one scroll-disabling id is held —
  `IC/dist/collection/utils/gesture/gesture-controller.js:70-81,160-186,191`; `body.backdrop-no-scroll {
  overflow: hidden }` — `IC/css/core.css:1`.
- Content element: section 2 (classes, `aria-hidden`, inline `style` removed, `pointer-events: none`,
  `overflow-y: hidden`).
- Document: a capture `focus` listener while open (`menu.js:607,636`), the document-level swipe gesture
  (`menu.js:143-154`), and the controller's `ionBackButton` listener
  (`menu-controller/index.js:188-195`).
- No changes to `ion-app`, `<html>`, or other global elements exist in `menu.js` (grep for `ion-app`,
  `document.documentElement`, `body.` returns nothing).
- Split pane interplay:
  - `getSplitPane()` uses `closest('ion-split-pane')` but ignores an outer pane's main content —
    `menu.js:409-426`;
  - `isPaneVisible` is read from `splitPane.isVisible()` at load and updated by the
    `ionSplitPaneVisible` body event — `menu.js:160-177,209-215,1138-1144`;
  - host classes `split-pane-side` and `menu-pane-visible` are computed in render — `menu.js:677-684`;
  - the pane layout (`flex`, widths, borders, `display: flex`) is delivered by the menu stylesheet —
    `menu.md.css:258-336`;
  - `ion-split-pane` itself is what marks the main child with `split-pane-main` (by `contentId`) and the
    others with `split-pane-side` — `IC/dist/collection/components/split-pane/split-pane.js:8-9,101-126,278-288`;
  - a menu inside a visible split pane is not active (`isActive()` false), so it cannot be
    controller-opened — `menu.js:406-408,238-246`.

## 9. Events and methods

Events (all bubble, cancelable, composed — `menu.js:861-962`):

| Event | Detail | Emitted at |
| --- | --- | --- |
| `ionWillOpen` | none | `menu.js:566-568` |
| `ionWillClose` | `{ role }` (`MenuCloseEventDetail`) | `menu.js:569-571` |
| `ionDidOpen` | none | `menu.js:584-596` |
| `ionDidClose` | `{ role }` (`MenuCloseEventDetail`) | `menu.js:633-635` |
| `ionMenuChange` | `{ disabled, open }` (`MenuChangeEventDetail`), marked `@internal` | `menu.js:97-103,178-187` |

Detail shapes — `IC/dist/types/components/menu/menu-interface.d.ts:42-48`.

Public methods — `menu.js:232-298`, declared at `menu.js:963-1121`:
`isOpen(): Promise<boolean>`, `isActive(): Promise<boolean>`, `open(animated = true)`,
`close(animated = true, role?)`, `toggle(animated = true)`, `setOpen(shouldOpen, animated = true, role?)` —
all return `Promise<boolean>`.

Public properties — `menu.js:700-853`: `contentId`, `menuId`, `type`, `disabled` (default `false`),
`side` (default `'start'`), `swipeGesture` (default `true`), `maxEdgeStart` (default `50`).
Internal state — `menu.js:855-860`: `isPaneVisible`, `isEndSide`.

Menu controller API (singleton) — `menu-controller/index.js:196-214`:
`registerAnimation`, `get`, `getMenus`, `getOpen`, `isEnabled`, `swipeGesture`, `isAnimating`, `isOpen`,
`enable`, `toggle`, `close`, `open`, plus internal `_getOpenSync`, `_createAnimation`, `_register`,
`_unregister`, `_setOpen`. Querying by side picks the first non-disabled menu on that side —
`index.js:74-108`; only one menu is open at a time — `index.js:145-156`.

## 10. Feasibility facts for `push` and `reveal`

Elements **outside** the menu that must be known and modified:

**push**
1. The main content element, resolved by id (`contentId`) at connection time — `menu.js:127`.
   It is the animation target: `translateX(0 → ±menuWidth)` — `animations/push.js:28-30`.
2. That same element receives `menu-content`, `menu-content-push`, and on open `menu-content-open` +
   `aria-hidden="true"`; on type change its inline `style` attribute is removed — `menu.js:88-89,137,550-563`.
3. Its global-CSS side effects: `pointer-events: none` and `overflow-y: hidden` while open, plus a
   `box-shadow` supplied by `.md .menu-content-push { box-shadow: 4px 0px 16px rgba(0,0,0,.18) }` —
   `IC/css/core.css:1`. Note the shadow lives in the global stylesheet, not in the component stylesheet.
4. `document.body` while open (`backdrop-no-scroll`, section 8).
5. Inside the menu: `menuInnerEl` and the backdrop.

**reveal**
1. The main content element only: `translateX(0 → ±menuWidth)` — `animations/reveal.js:14-17`, plus the
   same content classes, `aria-hidden`, inline-style removal and body scroll lock as push. The box-shadow
   is `.ios .menu-content-reveal` / `.md .menu-content-reveal` (`IC/css/core.css:1`).
2. Paint order is arranged by CSS alone: the menu host is `z-index: 0` for reveal and the inner panel is
   parked off-screen until `.show-menu` moves it back (`transform: translate3d(0,0,0)`) —
   `menu.md.css:241-247`; the content's own `transform` (from `.menu-content`) establishes its own
   containing block (`IC/css/core.css:1`).
3. The backdrop is never displayed for reveal (no `.show-backdrop` display rule, section 5).
4. `menuInnerEl` is not animated for reveal.

Facts about the coupling itself:
- Width is measured from the menu inner element (`menu.js:355-368`), so the effect depends on the menu
  being rendered (host is `display: block` only with `.show-menu` — `menu.md.css:84-86`).
- The menu host is `position: absolute; inset: 0; contain: strict`, hidden with `display: none` until
  `.show-menu` — `menu.md.css:56-86`; the inner panel starts at `translateX(-9999px)` —
  `menu.md.css:88-102`.
- Only one content element is supported (single `getElementById`); there is no watcher for `contentId`,
  so a later change of the attribute has no effect (`menu.js:1123-1137` lists watchers for `type`,
  `disabled`, `side`, `swipeGesture` only).
- Nothing in the menu API lets it discover the application's content from a relationship (no parent,
  sibling or slot lookup); the consumer must provide the id.

## 11. Not confirmed

- Whether the missing `.menu-type-push` z-index/backdrop rules in `menu.md.css` are intentional upstream
  behavior or an omission. The source asymmetry is a fact (section 1, 5); the intent is not.
- The actual painted result (stacking, clipping, shadow) of `reveal` in this repository's app: verifying
  it requires running a browser, which this task forbids. The report only states what the CSS declares.
- Whether the `@supports selector(:dir(rtl))` branch or the `:host-context([dir=rtl])` fallback is the
  one that applies in a given consumer, since that depends on the runtime browser.
- Whether focus is restored by any consumer-side code. `ion-menu` itself only blurs the active element
  (`menu.js:294-298`) and removes its trap (`menu.js:633-636`).
- `ionMenuChange` is tagged `@internal` (`menu.js:936-962`); whether consumers may rely on it is a
  documentation question not answered by the source.
- No test, build or runtime check was executed, per the task scope.

## Local usage in this repository

- `ion-menu` is never written directly in `src/app` (grep for `ion-menu` / `ion-split-pane` under
  `src/app` returns nothing). The app uses the library shell.
- Library menu shell: `src/lib/components/imenu/imenu.component.html:1-13` binds
  `[menuId]="menuId() || instanceId()"`, `[contentId]="uid() || contentId()"`,
  `[type]="type()"`, `[side]="side()"`, `[swipeGesture]="swipeGesture()"`,
  `[disabled]="disabled()"`.
  - Defaults are declared in `src/lib/components/imenu/imenu.component.ts:114-122`:
    `type = 'overlay'`, `side = 'start'`, `swipeGesture = true`; `contentId` is required —
    `src/lib/components/imenu/imenu.component.ts:105-108`.
- The shell answers the `contentId` requirement with its own main column:
  `src/lib/components/structure/shell/shell.component.html:1-8` puts `[contentId]="contentId"` on
  `ion-split-pane`, the same value is passed to `ngx-decaf-imenu`
  (`shell.component.html:26-56`), and the main column carries `[attr.id]="contentId"`
  (`shell.component.html:66-69`). The constant is `SHELL_CONTENT_ID = 'dcf-shell-main'` —
  `src/lib/components/structure/shell/theme.ts:48-52`, used at
  `src/lib/components/structure/shell/shell.component.ts:96`.
- Hand-written menu/split-pane rules in `src/assets/theme/overrides/ionic.scss` that relate to the menu:
  - the desktop pane block (≥1200px) that makes the `ion-menu` a fixed overlay, zeroes Ionic's
    `min/max-width` clamps, pins `--width: 290px`, and defines the collapsed (`64px`) and pinned
    (`position: relative`) states — `src/assets/theme/overrides/ionic.scss:801-869`;
  - the mobile drawer block (<1200px) pinning `--width: 290px` and making the inner `aside` fill it —
    `src/assets/theme/overrides/ionic.scss:871-884`;
  - the collapsed-rail presentation (header stacking, labels/chevrons hidden, nested list handling) —
    `src/assets/theme/overrides/ionic.scss:886-924+`;
  - the shared `.split-pane-visible > .ion-page.split-pane-main` rule at
    `src/assets/theme/overrides/ionic.scss:63`.
- The comment at `src/assets/theme/overrides/ionic.scss:801-816` states the reason for these rules: this
  package does not import Ionic's global stylesheets, so the split-pane/inline-menu structure Ionic ships
  in its global CSS has to be hand-written here.

STATUS: DONE
