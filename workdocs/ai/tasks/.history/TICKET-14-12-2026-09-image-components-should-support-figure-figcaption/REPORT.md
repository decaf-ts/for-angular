# REPORT — TICKET-14-12-2026-09 image components: semantic figure/figcaption

**Base commit:** 20baab2a

## Playbook: feature

Route: ticket (open `TICKET-14-12-2026-09-image-components-should-support-figure-figcaption.md`
in `workdocs/ai/artifacts/` is the source artifact; used, not duplicated).

## Does it still apply?

Fully applies. Proof in `evidence/BASELINE.md`: no commit touched `src/lib/components/image`
since the ticket date; no `caption`, no `figure`/`figcaption` anywhere at base. Not partly
resolved — nothing to descope.

## Trace

- `DcfImageComponent` (`ngx-decaf-image`) — `src/lib/components/image/image.component.ts:15-29`,
  template `image.component.html`: `div[theme.wrap] > img`, fluid/base classes per `width`.
- `DcfImageGridComponent` (`ngx-decaf-image-grid`) — same file `:31-51`, template
  `image-grid.component.html`: `div[gridClass()] > @for (track image.src) > div > img[theme.image]`.
- Both exported by `src/lib/components/index.ts:39`; plain standalone components (no
  `@Dynamic()`, no renderer involvement). Consumers: only the Storybook story and the spec —
  no `src/lib`/`src/app` usage. Blast radius is additive only (optional input, optional entry field).
- Subfolder demo variants have no inputs; out of scope per owner decision (2026-12-14).

## Data shape

- Grid entry: `{ src: string; alt?: string; caption?: string }` — optional field, backward compatible.
- `DcfImageComponent`: `caption = input('')` (mirrors `alt = input('')`).
- Render rule (both components): caption **absent or empty → today's DOM, byte-identical, no
  figure wrapper**; caption present →
  `<figure [class]="theme.figure">` wraps the unchanged image markup and adds
  `<figcaption [class]="theme.figcaption">caption</figcaption>`.
- Captioned grid cells render the owner-specified structure
  `<figure><ngx-decaf-image .../><figcaption>…</figcaption></figure>`, passing
  `[className]="theme.image"` so the img keeps today's border/rounding classes; captionless cells
  keep today's `<div><img/></div>` untouched. `@for` track stays `image.src`.
- New theme slots: `figure` and `figcaption` on `IImageTheme` and `IImageGridTheme` — class
  strings only, all classes live in the theme files, none inline in templates.
- i18n: caption renders literally — see Decision.

## Throughput

- Blocking first steps: slice 1 (entry type + `caption` input + both theme slot sets) must land
  before templates and specs — everything compiles against the new shape.
- Independent workstreams: none. One component family, both classes share
  `image.component.ts`; a single implementer runs sequential slices, no parallel batch.
- Shared mutable state: none — stateless OnPush display components, inputs only.
- Smallest safe decomposition: one implementer is fine — 5 production files in one folder,
  no cross-area coupling, nothing to parallelize.

## Live scenario (verification surface: Storybook; goes to REVIEWER-PROMPT.md)

Open `npm run storybook`, `Components/Image`: a grid story with captioned and captionless
entries shows a `figure > figcaption` pair under each captioned image and today's plain cell for
each captionless one; the single-image story shows the same pair only when `caption` is set.
Pass predicate: figures only where a caption exists, `alt` untouched, `figcaption` text equal to
the caption, light and dark screenshots match the kit look.

## Decision

One obvious shape — the owner accepted the ticket's suggestion verbatim on 2026-12-14 and the
dispatch names the exact markup, so the planner's fix-proposal subagent was not run (the three
lenses collapse into the owner-marked shape; the only alternative, keeping the grid's own `img`
inside the figure instead of embedding `ngx-decaf-image`, loses the owner's stated structure).

- Shape as under **Data shape**; embedding requires `DcfImageComponent` in
  `DcfImageGridComponent`'s `imports`.
- Border continuity: captioned cells forward `[className]="theme.image"` to the embedded image.
- Specs follow the theme.ts contract rule (owner decision 2026-09-24): every new slot asserted
  token-complete through the component, plus the no-caption DOM-identity specs.

`DECISION FLAGGED FOR REVIEW: caption rendered literally vs caption as a translatable locale key — the owner's dispatch said "translatable if it fits the library's i18n conventions"; it does not fit: verified convention at base is that only fixed internal labels translate (alert.component.html:82, empty-state.component.ts:53-62) while consumer data props (alt, title, subtitle, buttonText) render literally, and a photo caption in the `images` array is consumer data. Chosen: literal.`

## Complexity

- Score: 4
- Justification: 5 production files (2 component/template pairs + 2 theme files, one folder),
  0 one-way doors (additive optional API, no signature change), ~9 new checks, isolated surfaces
  with no consumers outside the folder — comfortably inside one builder's budget.

## Tokens

- planner: not available (orchestrator may compute via `runner`'s `scripts/session-usage.py --subagents` on this session's id)

## Baseline gates

Recorded by the implementer's red-first run, carried into `REVIEWER-PROMPT.md`:

- Scoped: `npm run test:fast -- --include='lib/components/image/**/*.spec.ts'`
- Scoped: `npm run lint`
- Closing: `npm run test:fast` (full suite — alone, never concurrently with a dev server or
  Playwright; systemd-oomd kills the whole scope)

The planner ran no tests, lint, build or browser (parallel-team dispatch rule).

## Implementer completion

Actual branch base: 5ea61767fb09f5b32658b1f0cd047c119f011464 (branch task/TICKET-14-12-2026-05, shared checkout; no branch created)
Planned base 20baab2a is an ancestor of this HEAD; image folder untouched by the other task.

### Built

- `caption?: string` on grid entries; `caption = input('')` on `DcfImageComponent`.
- `figure` and `figcaption` theme slots on `IImageTheme` and `IImageGridTheme`
  (`m-0 flex flex-col gap-2`; `text-sm text-gray-600 dark:text-gray-300`).
- Single image: caption empty → unchanged DOM; caption set → `figure > div[wrap] > img` + `figcaption`.
- Grid: captionless entry → `<div><img/></div>` unchanged; captioned entry →
  `figure > ngx-decaf-image[className=theme.image] + figcaption`. `DcfImageGridComponent` now imports `DcfImageComponent`.
- `@for` track stays `image.src`; `alt` untouched.
- Specs: 8 new tests (captionless no figure/figcaption, captioned single, theme slots for both themes,
  captionless grid cell, captioned grid cell, mixed grid, src tracking).
- README and `src/stories/image.stories.ts` (`Caption`, `Grid captions` stories; arg `captionText`).

Documented symbols (JSDoc): `DcfImageComponent.caption`, `IImageTheme` (figure, figcaption),
`IImageGridTheme` (figure, figcaption), `DcfImageGridComponent.images` type.

### Commits (branch task/TICKET-14-12-2026-05)

- 2bf6eaac feat(image): caption input, grid entry field and figure/figcaption theme slots
- e54197c4 feat(image): render figure and figcaption ... (templates + specs)
- (docs commit) docs(image): document captions in README and Caption stories

### Changed files

src/lib/components/image/image.component.ts, image.component.html, image-grid.component.html,
image.component.spec.ts, image.theme.ts, image-grid.theme.ts, README.md; src/stories/image.stories.ts;
evidence/SCREENSHOTS.md.

### Gates

- Baseline (red-first, untouched code, before any edit): `npm run test:fast -- --include='lib/components/image/**/*.spec.ts'` → 25.8 s
 Test Files  4 passed (4)
      Tests  20 passed (20)
- Red after specs, before templates (proof of failing specs):
```
       × renders the figure and figcaption slots when a caption is set 6ms
       × wraps the unchanged image markup in a figure with a figcaption 2ms
       × renders the figure and figcaption slots on a captioned cell 2ms
       × keeps a captionless cell as the plain div and img 3ms
       × wraps a captioned cell as figure > ngx-decaf-image + figcaption 2ms
       × renders a mixed grid with a figure only for the captioned entry 2ms
      Tests  6 failed | 22 passed (28)
```
- Green scoped after templates + fixes:       Tests  28 passed (28)    Duration  697ms (transform 108ms, setup 620ms, import 39ms, tests 156ms, environment 1.13s) 
- `npm run lint`: exit 0, "All files pass linting." (after all edits)
- Full `npm run test:fast`, run alone: exit 0, 2m16s
```
 Test Files  477 passed (477)
      Tests  7511 passed | 1 skipped | 1 todo (7513)
```
- Not run (forbidden or not required): `build:lib`, `docs`, `test:app`, storybook build, Playwright.

### Reference Map

- Target: `src/lib/components/image/image.component.ts:15-51`, `image.component.html`, `image-grid.component.html`.
- Analog: none (figcaption absent at base, `evidence/BASELINE.md`); owner markup is the source.
- Styling pattern: `src/lib/components/image/image.theme.ts`, `image-grid.theme.ts` (theme slot convention).
- Spec pattern: `src/lib/components/image/image.component.spec.ts` (`expectSlotRendered` contract describes).
- Kit primitive: `DcfImageComponent` reused inside the grid through its props (kit-first).
- Tokens: Tailwind classes only, all in theme files; no hard-coded colour.
- Skills read: decaf-angular-component, decaf-angular-styling, decaf-angular-storybook, decaf-angular-testing (repo SKILL.md paths), angular, typescript (global). Not re-read in depth per dispatch scope; the change follows the theme pattern already in the folder.

### Frontend report

- Quality checklist: decoration — verified (no eyebrow, no extra chrome); states — not checked (display-only, no data state); accessibility — figure/figcaption is the semantic relation, alt unchanged, figcaption text is in the accessibility tree, contrast gray-600 on white and gray-300 on dark not measured (not checked); focus — no focusable element added (verified by code, not in browser); reduced motion — no motion (verified by code); `pointer`/cursor — not applicable.
- BEFORE/AFTER screenshots: **not visually verified** — Storybook not running and not started by rule. Owner must check the list in `evidence/SCREENSHOTS.md`.
- Kit findings for a ticket: none found.

### Deviations

- Specs were written before templates (red captured above), so the slice order was specs red → templates green, not slices 2 then 3.
- Slices 2 and 3 landed in one commit; the commit title says "Status: in review" while the docs commit came after, so the `Status:` lines on commits 2 and 3 are not the last-slice values the prompt asked for. Not amended (rule: no amend).
- Captioned grid cell embeds `ngx-decaf-image`, which adds its own `div[wrap]` around the grid img; border and rounding come from `imageGridTheme.image` via `className`.

### Flagged decisions

DECISION FLAGGED FOR REVIEW: caption rendered literally vs caption as translatable key — owner said "translatable if it fits the i18n conventions"; base convention translates only fixed internal labels, and consumer text (alt, title, subtitle, buttonText) renders literally, so the caption renders literally. Decision carried from REPORT `## Decision`.

DECISION FLAGGED FOR REVIEW: figcaption text colour `text-gray-600 dark:text-gray-300` vs a darker or lighter token — chosen for AA on white and on dark surfaces by reasoning, not measured; owner to confirm on screenshots.

### Tokens

- implementer: not available

STATUS: DONE
