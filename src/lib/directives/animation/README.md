# DcfAnimationDirective (`[dcfAnimation]`)

Enter and leave animations for elements added and removed by Angular control flow (`@if`,
`@for`). The directive binds Angular's native `animate.enter` and `animate.leave` on its host
and returns the `dcf-animation-*` class lists of a preset. No `@angular/animations` package is
involved.

## Stylesheets

The classes follow the `@decaf-ts/styles` animation vocabulary. `src/assets/main.no-core.scss`
loads the styles animations sheet (`@decaf-ts/styles/dist/components/animations.css`) **before**
the local `src/assets/theme/utils/animation.scss` sheet — only the animations sheet, never
`dist/main.css`. `@decaf-ts/styles` is a runtime dependency of the library, so a consumer that
registers the library's `assets/main.scss` or `assets/main.no-core.scss` (the documented styles
entries) gets both sheets in the right order.

- From `@decaf-ts/styles`: `fade`, `slide-top`/`slide-bottom`/`slide-left`/`slide-right` (with
  `-small`/`-medium` suffixes), `scale-up`, `scale-down`, the `-reverse` modifier and the base
  (`0.5s`), `fast` (`0.15s`) and `medium` (`0.25s`) durations.
- From the local sheet, same naming: `scale` (enter from `scale: 1.5` and opacity `0`), `push`
  and `pull`; the `slow` duration (`0.4s`); the leave durations (`0.10s` / `0.15s` / `0.25s`)
  of `-reverse`; compound overrides that beat the styles `.dcf-animation-fade` `0.8s`; and the
  child (`> *`) rules, which the styles sheet has no selector for.

## Consumer API

```html
@if (open()) {
  <div
    class="fixed inset-0 ..."
    [dcfAnimation]="animation()"
    [animationDefault]="'fade'"
    [animationSize]="'small'"
    [animationSpeed]="'medium'"
    [animationDirection]="'forward'"
    [animationChild]="'scale'"
  >
    <section>Content</section>
  </div>
}
```

| Input | Values | Default | Meaning |
| --- | --- | --- | --- |
| `dcfAnimation` | `fade`, `slide-top`, `slide-bottom`, `slide-left`, `slide-right`, `scale`, `scale-up`, `scale-down`, `push`, `pull` | `''` (→ `animationDefault` → `fade`) | Preset to play; empty or unknown falls back to `animationDefault` |
| `animationDefault` | same presets | `'fade'` | Fallback preset a component chooses; unknown falls back to `fade` |
| `animationSize` | `small`, `medium`, `full` | `'small'` | Size of the `slide-*` presets; `full` uses the class without a suffix; ignored by the others |
| `animationSpeed` | `fast`, `medium`, `slow` | `'medium'` | Enter/leave durations: `fast` 0.15s/0.10s, `medium` 0.25s/0.15s, `slow` 0.4s/0.25s; `push`/`pull` use the enter time on leave too |
| `animationLeaveSpeed` | `fast`, `medium`, `slow` | follows `animationSpeed` | Leave duration only: 0.10s / 0.15s / 0.25s; ignored by `push`/`pull` |
| `animationDirection` | `forward`, `back` | `'forward'` | Direction of `push` and `pull`; ignored by the others |
| `animationChild` | same presets | `''` | Preset played by the host's direct children (`> *`) together with the host, respecting size, speed and direction; empty/unknown adds none |

Every input falls back to its default on an invalid runtime value. `AnimationPreset`,
`AnimationSize`, `AnimationSpeed`, `AnimationDirection` and the `ANIMATION_*` lists are exported
from the library barrel. `config.ts` also exposes `animationClasses` and
`animationChildClasses`: both take the preset plus `{ size, speed, direction }` and return
`{ enter, leave }` class lists.

## Motion

| Preset | Enter | Leave |
| --- | --- | --- |
| `fade` | opacity 0 → 1 | `dcf-animation-reverse` |
| `slide-top` / `-bottom` / `-left` / `-right` | fade + translate from 10px (`small`), 50px (`medium`) or 100% (`full`) | `dcf-animation-reverse` |
| `scale-up` / `scale-down` | fade + transform `scale(0.9)` / `scale(1.1)` → 1 | `dcf-animation-reverse` |
| `scale` | opacity 0 + `scale: 1.5` → rest | `dcf-animation-reverse` (rest → `scale: 1.5`, opacity 0) |
| `push` | forward from 100% / back from -30% | forward to -30% / back to 100% (own `-leave` class) |
| `pull` | forward from 30% / back from -100% | forward to -100% / back to 30% (own `-leave` class) |

Leave is the same class list plus `dcf-animation-reverse`, except `push`/`pull`, which use their
own leave class and motion. `push`/`pull` movement uses the standalone `translate` property;
the styles presets animate `transform`. `prefers-reduced-motion: reduce` is collapsed by the
global `src/assets/theme/utils/a11y.scss`.

## Behavior contracts

- Angular holds a removed host element in the DOM until its leave animation ends, then removes
  it. With no animation support or no matching keyframes the element is removed at once.
- The preset, size, speed and direction are resolved when the animation starts (the host
  bindings read getters), so changing them while the host stays mounted affects the next enter
  or leave.
- A component with a `@if`-removed scrim and a child surface uses one directive:
  `[dcfAnimation]="'fade'" [animationChild]="'scale'"` (story `ScrimAndSurface`).

## Gotchas

1. **A nested element with its own directive does NOT get a leave animation.** Angular walks only
   the nodes of the removed view level; the subtree is removed with its top-level element.
   Use `animationChild` for the surface child instead (do not regress; proved in Storybook).
2. **The host's own animation gates removal.** A child animation longer than the host's is cut
   when the host leaves; keep the child preset's leave duration within the host's (they share
   the speed, so same preset speed keeps them equal).
3. **The styles presets animate `transform`.** A host that carries its own `transform` loses it
   (or composes wrongly) while a styles preset runs. The local `scale`, `push` and `pull`
   presets use the standalone `scale`/`translate` properties instead.
4. **Host binding values must be strings read through getters.** Angular's host `animate.*`
   bindings wrap the expression in a function called when the animation starts; a getter keeps
   the class list current, while a stored function returned a function instead of a class string
   and no class was applied.
5. **`push` and `pull` animate a pair of swapped elements** with the same preset and direction:
   one element enters while the other leaves (story `Swap`). Both sides use the enter duration
   so the pair moves together.
6. **Leave mid-enter reverses the running animation.** Enter and leave share the keyframe name,
   so adding `dcf-animation-reverse` flips the running animation instead of restarting it; the
   element is removed when that animation ends (proved in the browser report).
7. **Duration wins over the styles sheet by specificity.** The local sheet uses compound
   selectors (`[class*="dcf-animation-"].dcf-animation-medium`) so the styles
   `.dcf-animation-fade` `0.8s` never wins; load the styles animations sheet before the local
   sheet.

## Testing

Spec: `animation.directive.spec.ts` (preset/size/speed/direction mapping, fallbacks, late
resolution, and the generated class names checked against both sheets). The browser proof
(computed durations for every preset x speed, enter and leave, normal leave, leave mid-enter,
quick reopen, slide leave) lives in
`workdocs/ai/reports/dcf-animation-styles/REPORT.md`.

```bash
npm run test:fast -- --include='lib/directives/animation/**/*.spec.ts'
```
