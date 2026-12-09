# Layout decomposition checks

Profile: light
Plan: `workdocs/ai/specs/features/layout/plan.md`

27 checks in 5 slices · 5 one-way doors · 0 open, of which 0 block

Proof convention: every test title starts with its check id followed by a colon (`C1: ...`).
`<layout-specs>` stands for `--include 'src/lib/components/layout/**/*.spec.ts'`. All proofs run
through `npx ng test app --no-watch ...`, never `npx vitest` (L-002).

## Checks

### S1 - Width resolvers · 2 files · ~8 KB · ~2k

**C1** - `resolveGridWidth` over the table `(1,3)→1-3`, `(2,4)→1-2`, `(2,6)→1-3`, `(3,6)→1-2`, `(4,6)→2-3`, `(3,3)→1-1`, `(5,3)→1-1`, `(1,1)→1-1` (AC 1)
Proof: `npx ng test app --no-watch <layout-specs> --filter "C1:"`

**C2** - `half→1-2`, `full→1-1`, `'3-6'→1-2`, `'2-4'→1-2`, `auto→auto`, `expand→expand` for both resolvers (AC 2)
Proof: `npx ng test app --no-watch <layout-specs> --filter "C2:"`

**C3** - `undefined→1-1`, `0→1-1`, `'abc'→expand`, `'5-7'→expand`, `(1,8)→expand` (AC 3)
Proof: `npx ng test app --no-watch <layout-specs> --filter "C3:"`

**C4** - `resolveFlexWidth(1,2)→1-2`, `(2,3)→2-3`, `(2,6)→1-3`, `(1,7)→expand`, `full→1-1` (AC 4)
Proof: `npx ng test app --no-watch <layout-specs> --filter "C4:"`

**C5** - For every `n` in 1..12 and `len` in 1..12, both resolvers return a member of `{auto, expand, 1-1, 1-2, 1-3, 1-4, 1-5, 1-6, 2-3, 2-4, 2-5, 3-4, 3-5, 4-5, 5-6}` (AC 5)
Proof: `npx ng test app --no-watch <layout-specs> --filter "C5:"`

### S2 - Standalone components · 7 files · ~20 KB · ~6k

**C6** - A grid with `gap="small"` and `[match]="true"` has host classes `dcf-grid`, `dcf-grid-small` and `dcf-grid-match`, and a projected `ngx-decaf-col` is a direct child of the host element (AC 6)
Proof: `npx ng test app --no-watch <layout-specs> --filter "C6:"`

**C7** - `divider` adds `dcf-grid-divider`, `bordered` adds `dcf-grid-bordered`, and `childWidth="1-3"` adds `dcf-child-width-1-3`. `gap=""` leaves no `dcf-grid-{x}` gap class. The default gap is `small` (AC 7)
Proof: `npx ng test app --no-watch <layout-specs> --filter "C7:"`

**C8** - A flex with `justify="between" align="middle" direction="column" wrap="wrap"` has host classes `dcf-flex dcf-flex-between dcf-flex-middle dcf-flex-column dcf-flex-wrap`. A flex with no inputs has only `dcf-flex` (AC 8)
Proof: `npx ng test app --no-watch <layout-specs> --filter "C8:"`

**C9** - A col with `width="half" breakpoint="large"` has host class `dcf-width-1-2@l`. The breakpoint map is `small→s`, `medium→m`, `large→l`, `xlarge→xl`. An empty width adds no `dcf-width-*` class (AC 9)
Proof: `npx ng test app --no-watch <layout-specs> --filter "C9:"`

**C10** - A col with `hidden` has `dcf-hidden`, and with `first` has `dcf-first-column`. `className="x y"` appears on the host of grid, flex and col (AC 10)
Proof: `npx ng test app --no-watch <layout-specs> --filter "C10:"`

**C11** - `NgxRenderingEngine.components()` resolves `ngx-decaf-grid`, `ngx-decaf-flex` and `ngx-decaf-col` to their classes (AC 11)
Proof: `npx ng test app --no-watch <layout-specs> --filter "C11:"`

### S3 - Layout orchestration · 4 files · ~25 KB · ~7k

**C12** - Children with `props.row` 1, 2 and 1 render two containers in order: the first holds 2 `ngx-decaf-col`, the second holds 1, and each col holds exactly one `ngx-decaf-renderer` (AC 12)
Proof: `npx ng test app --no-watch <layout-specs> --filter "C12:"`

**C13** - With `cols = 3` and children `col` 1, 2 and undefined, the grid rows render cols with `dcf-width-1-3@m`, `dcf-width-2-3@m` and `dcf-width-1-1@m`. The row host has `dcf-grid`, the layout `gap` class and `className`. `borders = true` gives `dcf-grid-bordered`. `cols = 9` is capped at `maxColsLength` 6 (AC 13)
Proof: `npx ng test app --no-watch <layout-specs> --filter "C13:"`

**C14** - With `flexMode = true` and a row of `col` 1, 2 and 3, the row is `ngx-decaf-flex` and its cols get `1-6`, `1-3` and `1-2`. There is no `ngx-decaf-grid` in the DOM (AC 14)
Proof: `npx ng test app --no-watch <layout-specs> --filter "C14:"`

**C15** - With `grid = false` and `flexMode = false`, each row is a `div.dcf-layout-row`, and there is no grid or flex element (AC 15)
Proof: `npx ng test app --no-watch <layout-specs> --filter "C15:"`

**C16** - `rows = ['Personal']` renders a first col with `dcf-grid-title` and `dcf-width-1-1@m` containing `<h3>` with the translated text (AC 16)
Proof: `npx ng test app --no-watch <layout-specs> --filter "C16:"`

**C17** - `breakpoint = 'large'` gives every col the `@l` suffix. The first col of each row has `dcf-first-column`. A child with `props.hidden = ['read']` under `operation = 'read'` has `dcf-hidden`, and under `create` it does not (AC 17)
Proof: `npx ng test app --no-watch <layout-specs> --filter "C17:"`

**C18** - A deep-frozen `children` array renders without throwing and is deep-equal to a structured clone taken before rendering (AC 18)
Proof: `npx ng test app --no-watch <layout-specs> --filter "C18:"`

**C19** - With 3 rows and `uid = 'L1'`, `querySelectorAll('#L1').length === 1` (AC 19)
Proof: `npx ng test app --no-watch <layout-specs> --filter "C19:"`

**C20** - `rows = 3` with children only in rows 1 and 3 renders exactly 2 containers (AC 20)
Proof: `npx ng test app --no-watch <layout-specs> --filter "C20:"`

### S4 - Removed surface and public API · 3 files · ~10 KB · ~3k

**C21** - The component instance has no `accordion`, `collapsed`, `toggleCollapse` or `rowCard` member, and the DOM has no `.dcf-accordion` or `.dcf-button-toggle-visibility` (AC 21)
Proof: `npx ng test app --no-watch <layout-specs> --filter "C21:"`

**C22** - The rendered grid, flex, col and layout DOM contain no element whose tag starts with `ION-`, and none of the four components' `imports` metadata references `@ionic/angular` (AC 22)
Proof: `npx ng test app --no-watch <layout-specs> --filter "C22:"`

**C23** - `DcfGridComponent`, `DcfFlexComponent`, `DcfColComponent`, `resolveGridWidth` and `resolveFlexWidth` are importable from `src/lib/public-apis.ts` and are defined (AC 23)
Proof: `npx ng test app --no-watch <layout-specs> --filter "C23:"`

### S5 - Dashboard demo · ~8 files · ~40 KB · ~10k

`<empty-specs>` stands for `--include 'src/lib/components/empty-state/**/*.spec.ts'`, and `<app-specs>` for `--include 'src/app/**/*.spec.ts'`.

**C24** - `ngx-decaf-empty-state` with `title`, `subtitle` and `icon` renders an `ngx-decaf-card` whose projected content holds, in DOM order, the `ngx-decaf-icon`, an `ngx-decaf-card-title` containing the title and an `ngx-decaf-card-subtitle` containing the subtitle, while the card's own `title` and `description` inputs stay empty. `className="x"` reaches the card. `NgxRenderingEngine.components('ngx-decaf-empty-state')` resolves (AC 24)
Proof: `npx ng test app --no-watch <empty-specs> --filter "C24:"`

**C25** - `new DashboardLayout()` produces layout metadata with 3 rows titled as upstream, and field props `main (full,1)`, `employee (3,2)`, `employeeRight (1,3)`, `category (1,3)`, `categoryRight (1,3)` (AC 25)
Proof: `npx ng test app --no-watch <app-specs> --filter "C25:"`

**C26** - The dashboard page renders `ngx-decaf-layout` with 3 `ngx-decaf-grid` rows: row 1 has one data col `dcf-width-1-1@m`, row 2 has one `dcf-width-1-1@m`, and row 3 has three `dcf-width-1-3@m`, each after its title col (AC 26)
Proof: `npx ng test app --no-watch <app-specs> --filter "C26:"`

**C27** - The dashboard page contains `[data-testid="dashboard-title"]`, and the existing `login.page.spec.ts` suite passes (AC 27)
Proof: `npx ng test app --no-watch <app-specs> --filter "C27:"`
Proof: `npx ng test app --no-watch --include 'src/app/pages/login/login.page.spec.ts'`

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| reduced fractions (5) | `1-3` C1 · `1-2` C1 · `2-3` C1 · `1-1` C1 · `>6→expand` C3 | - |
| string widths (6) | `half` C2 · `full` C2 · `n-m` C2 · `auto` C2 · `expand` C2 · unparsable C3 | - |
| resolver output domain (1) | C5, table-driven over 144 pairs per resolver | - |
| grid modifiers (5) | gap C6 · match C6 · divider C7 · bordered C7 · childWidth C7 | - |
| flex modifiers (4) | justify C8 · align C8 · direction C8 · wrap C8 | - |
| breakpoints (4) | `s` C9 · `m` C9 · `l` C9 · `xl` C9 | - |
| row container kinds (3) | grid C13 · flex C14 · plain C15 | - |
| Landing doors (5) | 1 grid C6 · 2 flex C8 · 3 col C9 · 4 resolvers C1 · 5 host classes C6 | - |
| dashboard rows (3) | row 1 C26 · row 2 C26 · row 3 C26 | - |
| public exports (5) | `DcfGridComponent` C23 · `DcfFlexComponent` C23 · `DcfColComponent` C23 · `resolveGridWidth` C23 · `resolveFlexWidth` C23 | - |

- Claims naming a DOM class or attribute: C6-C10, C13-C17, C19, C21, C22. Each proof queries the rendered DOM

## Swept

- validation: C3 (unparsable and out-of-range widths)
- failure modes: C3 (degrades to `expand`, never throws)
- idempotency: n/a - rendering is a pure function of the inputs. C18 proves the inputs are not mutated
- authorization: n/a - not a layout concern
- concurrency: n/a - synchronous rendering, no async state
- data lifecycle: n/a - nothing is stored
- dependency failure: n/a - no external calls
- state transitions: C21 (the accordion state is gone). No other state
- observability: n/a - no logging requirement

## Handoff

- S1-S5 = ~80k tokens (S5 adds the upstream empty-state (517 lines), `Dashboboard.ts`, the upstream dashboard page and the local card): ~40k reading (`layout.component.{ts,html,scss,spec.ts}`, `parent-component.directive.ts`, `crud-form.component.html`, `grid.scss`, `width.scss`, `flex.scss`, `components/index.ts`, `renderer.component.ts`, these spec files) + ~10k writing (3 small components with specs, a helpers file with spec, the slimmed layout, 2 stories) + ~10k for iterations. Under the 150k budget - one builder
- Mechanism: one builder (fits, no ask)
- Stories (manual feedback, not a gate): `src/stories/grid.stories.ts` (`Layout/Grid`: gaps, match, divider, widths at several breakpoints) and `src/stories/flex.stories.ts` (`Layout/Flex`: justify/align/direction). The existing login and model stories must still render the same forms
