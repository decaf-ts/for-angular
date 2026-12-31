# DcfAnimationDirective (`[dcfAnimation]`)

Enter and leave animations for elements added and removed by Angular control flow (`@if`,
`@for`). The directive binds Angular's native `animate.enter` and `animate.leave` on its host
and returns the CSS classes of a preset; the keyframes live in the global
`src/assets/theme/utils/animation.scss` sheet (loaded by `src/assets/main.no-core.scss`). No
`@angular/animations` package is involved.

## Consumer API

```html
@if (open()) {
  <div class="fixed inset-0 ..." [dcfAnimation]="animation()" [animationDefault]="'fade'" [animationChild]="'rise'">
    <section>Content</section>
  </div>
}
```

| Input | Default | Meaning |
| --- | --- | --- |
| `dcfAnimation` | `''` | Preset to play; empty or unknown falls back to `animationDefault` |
| `animationDefault` | `'fade'` | Fallback preset a component chooses; unknown falls back to `fade` |
| `animationDirection` | `'forward'` | `'forward'` or `'back'` for `slide`, `push`, `pull`; unknown falls back to `forward` |
| `animationChild` | `''` | Preset played by the host's direct children (`> *`) together with the host; empty/unknown adds none |

Presets (`AnimationPreset`): `fade`, `rise`, `fade-up`, `scale`, `slide`, `push`, `pull`.
`AnimationPreset` and `AnimationDirection` are exported from the library barrel so a component
can narrow with `Extract<AnimationPreset, 'fade' | 'rise'>`.

## Motion

- **fade** — opacity only, 0.45s in (`cubic-bezier(0.22, 1, 0.36, 1)`), 0.2s out (`ease-in`).
- **rise** — fade plus a 10px lift (`translate`), same timings as `fade` (the dialog surface and
  Flipboard's `dcf-rise` / `sheet-rise`).
- **fade-up** — fade plus 6px lift, 0.8s `ease-out` in (Flipboard `flb-fade-up`), 0.2s fade out.
- **scale** — opacity 0 and `scale: 1.5` to rest in, rest to 1.5 + opacity 0 out (Flipboard).
- **slide / push / pull** — Flipboard two-pane X moves, 0.45s both sides with the same ease so
  two swapped elements move together:
  - `slide` forward enters from 100% / leaves to -100%; back reverses.
  - `push` forward enters from 100% / leaves to -30%; back enters from -30% / leaves to 100%.
  - `pull` forward enters from 30% / leaves to -100%; back enters from -100% / leaves to 30%.
- Movement uses the standalone `translate` / `scale` properties, never `transform`. Enter
  classes use `backwards` fill only, so nothing is left on the element after the enter ends.
- `prefers-reduced-motion: reduce` is collapsed by the global `src/assets/theme/utils/a11y.scss`.

## Behavior contracts

- Angular holds a removed host element in the DOM until its leave animation ends, then removes
  it. With no animation support or no matching keyframes the element is removed at once.
- The preset is resolved when the animation starts (the host bindings read getters), so changing
  `dcfAnimation` while the host stays mounted affects the next enter or leave.
- A component with a `@if`-removed scrim and a child surface uses one directive:
  `[dcfAnimation]="'fade'" [animationChild]="'rise'"` (story `ScrimAndSurface`).

## Gotchas

1. **A nested element with its own directive does NOT get a leave animation.** Angular walks only
   the nodes of the removed view level; the subtree is removed with its top-level element.
   Use `animationChild` for the surface child instead (do not regress; proved in Storybook).
2. **The host's own animation gates removal.** A child animation longer than the host's is cut
   when the host leaves; keep the child preset's leave duration within the host's.
3. **Host binding values must be strings read through getters.** Angular's host `animate.*`
   bindings wrap the expression in a function called when the animation starts; a getter keeps
   the class list current, while a stored function returned a function instead of a class string
   and no class was applied.
4. **`push` and `pull` animate a pair of swapped elements** with the same preset and direction:
   one element enters while the other leaves (story `Swap`).

## Testing

Spec: `animation.directive.spec.ts` (preset mapping, fallbacks, late resolution, and the
generated class names checked against the global sheet). The browser proof (leave holds the DOM,
swap pair, scrim + child) lives in `workdocs/ai/reports/dcf-animation/REPORT.md`.

```bash
npm run test:fast -- --include='lib/directives/animation/**/*.spec.ts'
```
