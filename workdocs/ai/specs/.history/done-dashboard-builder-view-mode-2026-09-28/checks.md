# Dashboard Builder View Mode checks

Profile: light
Plan: `workdocs/ai/specs/dashboard-builder-view-mode/plan.md`

## Intent

15 checks in 3 slices · 2 one-way doors · 0 open, of which 0 block

## Checks

### S1 - mode prop and view rendering · 2 files · ~30 KB · ~8k

**C1** - The `mode` model defaults to `'edit'` and the editor surface renders (plan AC 1)
Proof: `ng test app --include='**/builder-dashboard.component.spec.ts' -t '/defaults to edit/'`

**C2** - WHILE mode is `'view'` the component renders `ngx-decaf-renderer` and no editor chrome (palette aside, settings panel, save bar, grid lines) (plan AC 2)
Proof: `ng test app --include='**/builder-dashboard.component.spec.ts' -t '/view renders renderer without editor chrome/'`

**C3** - View renders the `document` composition (its cols and placements) when provided (plan AC 3)
Proof: `ng test app --include='**/builder-dashboard.component.spec.ts' -t '/view renders saved document/'`

**C4** - View falls back to the live canvas composition when no document is provided (plan AC 4)
Proof: `ng test app --include='**/builder-dashboard.component.spec.ts' -t '/view falls back to live canvas/'`

**C5** - Programmatic mode switch flips the surface in one change-detection cycle, both directions (plan AC 5)
Proof: `ng test app --include='**/builder-dashboard.component.spec.ts' -t '/programmatic mode switch/'`

**C6** - Unregistered tags are skipped when rendering the view (plan AC 6)
Proof: `ng test app --include='**/builder-dashboard.component.spec.ts' -t '/view skips unregistered tags/'`

**C7** - Zero-placement composition renders the empty view with the floating edit button visible (plan AC 7)
Proof: `ng test app --include='**/builder-dashboard.component.spec.ts' -t '/empty view keeps floating button/'`

### S2 - floating edit button and close button · 2 files · ~25 KB · ~7k

**C8** - Floating button rest state: fixed, semi-transparent, cog icon, anchored per `buttonEditPosition`, default `bottom-right` (plan AC 8)
Proof: `ng test app --include='**/builder-dashboard.component.spec.ts' -t '/floating edit button anchors/'`

**C9** - Hover expands the button to icon plus "Edit Dashboard" label and full opacity (plan AC 9)
Proof: `ng test app --include='**/builder-dashboard.component.spec.ts' -t '/floating edit button expands on hover/'`

**C10** - Clicking the floating button sets `mode` to `'edit'` and emits `modeChange` (plan AC 10)
Proof: `ng test app --include='**/builder-dashboard.component.spec.ts' -t '/floating edit button switches to edit/'`

**C11** - Invalid `buttonEditPosition` falls back to `bottom-right` (plan AC 11)
Proof: `ng test app --include='**/builder-dashboard.component.spec.ts' -t '/invalid edit button position falls back/'`

**C12** - Close button sits immediately left of "Save Dashboard"; clicking it returns to view and never emits `saveEvent` (plan AC 12)
Proof: `ng test app --include='**/builder-dashboard.component.spec.ts' -t '/close returns to view without save/'`

### S3 - i18n, theme contract and stories · 4 files · ~20 KB · ~6k

**C13** - Both new labels resolve through i18n keys present in en.json and pt.json (plan AC 13)
Proof: `ng test app --include='**/builder-dashboard.component.spec.ts' -t '/edit dashboard labels translated/'`

**C14** - Theme contract: every new `builderDashboardTheme` slot renders its class from the component for the mode/position combinations (plan AC 14)
Proof: `ng test app --include='**/builder-dashboard.component.spec.ts' -t '/theme contract edit button/'`

**C15** - Stories cover `mode` edit and view plus at least one `buttonEditPosition` variant (plan AC 15)
Proof: `npm run storybook:build`

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| `mode` union (2) | `'edit'` C1 · `'view'` C2 | - |
| view composition source (2) | `document` provided C3 · fallback live C4 | - |
| `buttonEditPosition` (6) | `top-left` C8 · `top-center` C8 · `top-right` C8 · `bottom-left` C8 · `bottom-right` C8 · invalid C11 | - |
| floating button states (2) | rest C8 · hover C9 | - |
| edit exit paths (2) | Close without save C12 · Save flow unchanged C12 (existing save spec still green) | - |
| i18n catalogs (2) | en C13 · pt C13 (table-driven over both) | - |

- Claims naming an input, state or rendered class: C2, C8, C9, C14 - each has a proof that
  crosses the component boundary
- No other check claims more than the single case its proof exercises

## Swept

- validation: C11 (invalid `buttonEditPosition` falls back)
- failure modes: C4 (no document provided), C7 (empty composition)
- idempotency: C5 (repeated programmatic switches settle on the same surface)
- authorization: n/a - a display component with no auth boundary
- concurrency: n/a - single-threaded UI switch driven by signals/effects
- data lifecycle: n/a - no new persisted data; composition shape unchanged
- dependency failure: C7 (renderer with empty model renders the empty view instead of throwing)
- state transitions: C5, C10, C12 (edit <-> view in both directions)
- observability: n/a - no logging requirement in this slice

## Handoff

Under the budget - one builder, no ask:

- S1 ~8k + S2 ~7k + S3 ~6k = ~21k total, all inside `src/lib/components/builders/dashboard/**`,
  `src/lib/i18n/data/**`, `src/stories/dashboard-builder.stories.ts` and their specs - one
  builder, no cut needed.

<Appended by each builder as it finishes, three lines each:>

- **Boundary:** C1-C15 closed at `801f5f1`
- **Settled mid-build:** none — the spec and checks settled every decision upfront; build-time
  choices (input-transform validation for `buttonEditPosition`, `viewModel` replacing
  `readModel`, engine re-init on editor re-mount, host `[(mode)]` binding proving `modeChange`)
  follow the plan's Landing rows and the repo skills.
- **Abandoned:** (1) asserting the renderer's materialized card in the same `detectChanges()` as
  the mode flip (C20) — dynamic materialization settles on the next stabilization, so the test
  asserts the surface flip synchronously and the card after `whenStable`; (2) subscribing to
  `component.modeChange` directly (C25) — model outputs are not typed class members, so the
  emission is proven through a host component bound `[(mode)]`.

- **Boundary:** C1-C15 closed at `<sha>`
- **Settled mid-build:** <every clarification the user gave that did not become a Landing row or an edited check>
- **Abandoned:** <tried, discarded, and why>
