---
author: claude/neutron
session: 03e7ee97-7970-4b28-824e-1011a51dd01d
date: 2026-12-16
resolved_by: "claude/neutron"
resolved_at: "2026-12-16"
resolution: "fixed"
---

# TICKET-16-12-2026-03: genui-plot legend swatch renders 0 px wide

## Found while

The review round 1 of the `entry-component-contract-port-genui-mermaid-plot` spec
(`workdocs/ai/specs/features/entry-component-contract-port-genui-mermaid-plot/`), on 2026-12-16.
Evidence: note N3 of that spec's `evidence/verification.md`, recorded from a live walk of the
Storybook `Components/Gen UI/Plot` `Default` story.

## What is missing

The plot legend has no visible colour key. Each `span.genui-legend__swatch` in the plot template
renders at 0 px wide (measured height 20 px), so the legend reads as text only.

Cause: the swatch geometry lives in `genui-node`'s encapsulated stylesheet —
`src/gen-ui/components/genui-node/genui-node.component.scss:571`:

```scss
.genui-legend__swatch {
  display: inline-block;
  width: 0.6rem;
  height: 0.6rem;
  border-radius: 2px;
  margin-right: 0.25rem;
  background: var(--decaf-accent-color, #3b5bdb);
}
```

`genui-plot` reuses the published class name (`src/gen-ui/components/genui-plot/theme.ts:46` emits
`genui-legend__swatch`) but its own stylesheet only styles the SVG
(`src/gen-ui/components/genui-plot/genui-plot.component.scss`), and Angular's default emulated
encapsulation means the `genui-node` rule never reaches the plot's template. Nothing in the plot
component can style the swatch across that boundary.

Confirmed pre-existing: the spec reviewer verified the base has the same markup and the same scoped
styles, and `genui-node.component.scss` predates the plot commit `42970a98`. The plot port did not
introduce the defect.

Blocked by its absence: the plot's series-colour legend, which is part of the renderer's documented
contract (`src/gen-ui/components/genui-plot/README.md:69-70` lists `genui-legend__swatch` as a
styleable hook).

## How to reproduce

1. `npm run storybook` (dev server, port 6006).
2. Open `Components/Gen UI/Plot` `Default`.
3. Inspect a legend `span.genui-legend__swatch` — computed width is 0 px.

## Suggested fix

Either:

- give the plot its own legend swatch element with local styles in
  `genui-plot.component.scss` (preferred: keeps the plot self-contained), or
- expose an unstyled swatch class from `genui-node` that consumers can style
  (weaker: still couples the plot to a sibling's published class name).

The `genui-plot` component spec already covers the slot contract
(`src/gen-ui/components/genui-plot/genui-plot.component.spec.ts:283`), so the fix stays inside the
plot's stylesheet plus, if the class changes, its `theme.ts` and that spec.

Scope: deferred, out of the plot contract slice; no fix was made in that delivery.

## Resolution

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same
change that completes it; in a team-mode session the orchestrator's closing commit does it, after
the reviewer approves.
