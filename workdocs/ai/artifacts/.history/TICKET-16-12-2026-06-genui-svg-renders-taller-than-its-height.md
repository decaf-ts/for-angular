---
author: claude-code/neutron
session: 03e7ee97-7970-4b28-824e-1011a51dd01d
date: 2026-12-16
---

# genui-svg renders far taller than its `height` frame because the cap sits on the figure, not the svg

## Context

Found on 2026-12-16 during the wave-3 scene3d/svg styling polish, while reviewing the gen-ui
primitive frames live in Storybook at a 1280px viewport. The SVG renderer frame was noticeably
taller than every neighbouring renderer card. Pre-existing behavior; not introduced by the wave-3
styling changes.

## What is missing

The `height` input is documented as a "maximum render height in pixels"
(`src/gen-ui/components/genui-svg/genui-svg.component.ts:50`), and the Storybook default exercises
`height: 220` (`src/stories/gen-ui/genui-svg.stories.ts:52`). The cap is applied to the `<figure>`
box only:

- `src/gen-ui/components/genui-svg/genui-svg.component.html:2` —
  `<figure [class]="elementClass()" [style.max-height.px]="height()">`
- `src/gen-ui/components/genui-svg/genui-svg.component.html:6` — the sanitized markup lands inside
  the frame div with `[innerHTML]="content"`
- `src/gen-ui/components/genui-svg/genui-svg.component.scss:21-24` — `.genui-svg__frame` is only
  `display: flex; justify-content: center;` (no height, no overflow)
- `src/gen-ui/components/genui-svg/genui-svg.component.scss:26-30` —
  `.genui-svg__frame ::ng-deep svg { display: block; max-width: 100%; height: auto; }`

A `max-height` on the figure does not constrain the SVG: the figure has no `overflow` clip, and the
svg's `height: auto` plus `max-width: 100%` makes its painted height follow its intrinsic aspect
ratio at the frame's width, independent of the figure's cap. So the frame reserves the `height`
value in card layout while the drawn SVG extends past it.

## Symptom and evidence

At a 1280px viewport the frame card reserves 220px, but the SVG paints roughly 702px tall inside
the frame — measured live in Storybook during the wave-3 review on 2026-12-16. The overflow stays
inside the page layout (it is not bleeding outside the page); the card simply looks broken next to
the other renderer frames, which honor their declared height.

Reproduce: open the `gen-ui` svg story (`src/stories/gen-ui/genui-svg.stories.ts`, default story,
`height: 220`) in Storybook at a viewport wide enough to hit 1280px and compare the SVG's rendered
height against the 220px frame.

## Impact

- The card/frame reserves `height` px while the SVG overflows the framed area vertically.
- Visual inconsistency between the gen-ui renderer frames; the svg node looks taller than its
  siblings for equal `height` values.
- Any consumer relying on `height` to bound the renderer in a grid or row layout gets a larger
  element than requested.

## Suggested fix

Apply the height cap to the svg element instead of (or in addition to) the figure — for example
propagate the bound height into the frame and add `max-height: 100%` / `min-height: 0` to the
`::ng-deep svg` rule — or keep the figure cap and give `.genui-svg__frame` its own height plus
`overflow: hidden`, or `object-fit: contain` semantics on the frame. Keep the existing
`[style.max-height.px]` input contract (`height` stays an optional pixel cap, `null` means
uncapped) so consumers see no API change. Update the component README and the winning contract
spec in the same change.

## Scope

Pre-existing defect, deferred out of the wave-3 scene3d/svg polish work. No code change was made
for it in that task.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it; in a team-mode session the orchestrator's closing commit does it, after the reviewer approves.
