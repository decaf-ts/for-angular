# Colour-application proposals (written by the planner)

The planner runs on a subagent entry and writes the three lenses itself, per the playbook's
"planner runs on a subagent entry" rule. No other delegation was used.

## P1 — minimal and local

Keep `theme.fill` as one slot. When a palette entry wins, concatenate its class token after the
default slot and, for a hex, bind `[style.background-color]` on the fill.

- Blast radius: template and component only; theme untouched.
- Pros: smallest diff; existing spec keeps passing untouched.
- Cons: two background utilities on one element resolve by compiled CSS order, not markup order
  (recorded gotcha in `decaf-angular-styling`); a palette class can silently lose to
  `bg-primary-500`. The theme contract cannot distinguish default from palette colour.

## P2 — at the boundary: split base geometry from the colour slot

`theme.fill` becomes geometry/transition only; colour is chosen by a computed that returns exactly
one source: the palette class, or the gradient slot, or the default `bg-primary-500` slot. A hex
still goes through an inline `background-color`, which wins over any class.

- Blast radius: theme, template, component, spec, README, story.
- Pros: one colour source per render, no CSS-order roulette; the theme contract can walk every
  slot; palette precedence is fully testable through the DOM.
- Cons: one extra theme slot and the fill class becomes computed; the existing slot test updates.

## P3 — structural: a CSS custom property per render

Write the resolved colour into `[style.--dcf-progress-color]` and paint the fill with
`bg-[var(--dcf-progress-color)]`, defaulting the variable from the theme slot.

- Blast radius: theme, template, component; consumers can override the variable.
- Pros: one paint path for hex and class colours; themable from outside.
- Cons: arbitrary-value utilities are opaque to the theme contract and the palette scan; class
  colours still need Tailwind to compile them, so the promised uniformity is cosmetic; adds public
  surface nobody asked for.

## Verdict

P2. It places the rule where the repo's tests reach it (the component's computed + DOM), removes the
CSS-order failure class, and keeps the theme contract mechanical. P1 is smaller but knowingly
depends on a documented trap; P3 adds public surface and no capability.
