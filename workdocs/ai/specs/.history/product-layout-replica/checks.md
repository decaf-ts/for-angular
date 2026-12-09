# Product Layout Replica checks

Profile: light
Plan: `workdocs/ai/specs/product-layout-replica/plan.md`

## Intent

24 checks in 5 slices · 3 one-way doors · 0 open, of which 0 block

## Checks

### P1 - library tab component · ~8 files · ~60 KB · ~15k

**C1** - `ngx-decaf-tab` is exported from `public-apis.ts`, registered through `@Dynamic`, and its folder carries `theme.ts` and `README.md` (plan AC 1)
Proof: `npx ng test app --no-watch --include='**/tab.component.spec.ts' --filter='registers ngx-decaf-tab'`

**C2** - The tab renders `role="tablist"`, tabs with `role="tab"`, `aria-selected`, `aria-controls` and roving `tabindex` (only the active tab has `tabindex="0"`), panels with `role="tabpanel"` and `aria-labelledby` (plan AC 2)
Proof: `npx ng test app --no-watch --include='**/tab.component.spec.ts' --filter='tab ARIA contract'`

**C3** - ArrowRight/ArrowLeft move focus in `top`, ArrowDown/ArrowUp in `left`, Home/End jump to the first/last enabled tab, a disabled tab is skipped (plan AC 3)
Proof: `npx ng test app --no-watch --include='**/tab.component.spec.ts' --filter='tab keyboard navigation'`

**C4** - Enter and Space activate the focused tab; activation updates `activeIndex` and emits `tabChange` exactly once with `{ index, item }`; clicking a disabled tab emits nothing (plan AC 3, AC 4)
Proof: `npx ng test app --no-watch --include='**/tab.component.spec.ts' --filter='tab activation'`

**C5** - Theme contract: every `position` (`top`, `left`) and `mode` (`default`, `toggle`, `button`) renders its `theme.ts` slot classes, and the active/inactive/disabled slots render on the matching tab (plan AC 5)
Proof: `npx ng test app --no-watch --include='**/tab.component.spec.ts' --filter='tab theme contract'`

**C6** - Stories cover both positions and the three modes and the Storybook build passes (plan AC 6)
Proof: `npm run storybook:build`

### P2 - app switcher · ~4 files · ~30 KB · ~8k

**C7** - `type: 'switcher'` renders only the active child through the renderer and switches it on tab activation (plan AC 7)
Proof: `npx ng test app --no-watch --include='**/switcher.component.spec.ts' --filter='switcher type renders active child'`

**C8** - `type: 'tabs'` navigates to the item `url` on activation and marks active the item whose `url` matches the current router url (plan AC 7)
Proof: `npx ng test app --no-watch --include='**/switcher.component.spec.ts' --filter='tabs type navigates'`

**C9** - `type: 'column'` stacks every child with its title (when `showTitle`) and a divider between columns (plan AC 7)
Proof: `npx ng test app --no-watch --include='**/switcher.component.spec.ts' --filter='column type stacks children'`

**C10** - Without `items`, the switcher derives one item per child from its props, `showTitle` defaulting to true (plan AC 8)
Proof: `npx ng test app --no-watch --include='**/switcher.component.spec.ts' --filter='derives items from children'`

**C11** - Selecting a `switcher` item without `url` emits one `Change` event carrying the item value; selecting the current value emits nothing (plan AC 9)
Proof: `npx ng test app --no-watch --include='**/switcher.component.spec.ts' --filter='emits change with item value'`

**C12** - Child events reach `listenEvent`, and every rendered child receives the switcher's parent form and operation (plan AC 10)
Proof: `npx ng test app --no-watch --include='**/switcher.component.spec.ts' --filter='forwards events form and operation'`

### P3 - replica models with the ProductLayout contract · ~8 files · ~50 KB · ~12k

**C13** - The replica layout's decoration equals the `ProductLayout` contract: root `@uilayout('ngx-decaf-crud-form', true, 1, { borders: true, breakpoint: xlarge })`, fieldset child of the entity at weight 2 with `{ borders: false, required: true, breakpoint: xlarge, ordenable: false, pk }`, `app-switcher` child (`type: 'column'`) at weight 1 (plan AC 11)
Proof: `npx ng test app --no-watch --include='**/layout-replica.spec.ts' --filter='matches the ProductLayout contract'`

**C14** - The epi layout's decoration equals the `EpiLayout` contract: `@uimodel('ngx-decaf-crud-form', {})`, read-only documents list child, two `@list` multiple fieldset children with the shared props (plan AC 12)
Proof: `npx ng test app --no-watch --include='**/layout-replica.spec.ts' --filter='matches the EpiLayout contract'`

**C15** - The entity model carries `@uilayout('ngx-decaf-crud-form', true, 1, ...)` and field weights 1, 2, 2, 1, 1 with the checkbox last at weight 1; the strength and market analogs carry `@uimodel('ngx-decaf-crud-form', { multiple: true })` with weight-1 fields; all four are existing alfred models (plan AC 13)
Proof: `npx ng test app --no-watch --include='**/layout-replica.spec.ts' --filter='alfred models carry the ew weights'`

**C16** - No `Replica*` model remains under `src/app`, and `/layout-replica-grid` renders the new models in grid mode (plan AC 14)
Proof: `npx ng test app --no-watch --include='**/layout-replica.spec.ts' --filter='grid variant uses the new models'`

**C17** - The fieldset edit layout receives `gap: 'small'` and the read layout keeps `gap: 'collapse'` (plan AC 15)
Proof: `npx ng test app --no-watch --include='**/fieldset.component.spec.ts' --filter='edit layout gap small read layout gap collapse'`

### P4 - one CRUD route · ~4 files · ~25 KB · ~8k

**C18** - `/layout-replica` lists entity records at `''`, and `create`, `read/:modelId`, `update/:modelId`, `delete/:modelId` render the replica layout (plan AC 16)
Proof: `npx ng test app --no-watch --include='**/layout-replica.page.spec.ts' --filter='crud route renders list and layout per operation'`

**C19** - An empty or invalid submit is blocked and every nested required field shows its error, including fields inside the fieldset and the switcher column (plan AC 17)
Proof: `npx ng test app --no-watch --include='**/layout-replica.page.spec.ts' --filter='invalid submit blocked with nested errors'`

**C20** - A valid submit emits the payload shaped as the layout tree: entity fields under the fieldset property, each collection as an array of row objects with declared types (plan AC 18)
Proof: `npx ng test app --no-watch --include='**/layout-replica.page.spec.ts' --filter='valid submit emits layout-shaped payload'`

### P5 - visual parity gate · 0 source files · ~4k

**C21** - At 1854 x 903, the row/column tree of `/layout-replica/create` matches ew-frontend `/products/create`: same rows and columns, same row grid classes (gap variant, flex mode) and column width/first-column classes, fields with non-zero vertical spacing (plan AC 20)
Proof: `node --input-type=module < workdocs/ai/specs/product-layout-replica/parity.mjs`

**C22** - The same comparison holds at a mobile width (390 x 844) (plan AC 20)
Proof: `PARITY_VIEWPORT=mobile node --input-type=module < workdocs/ai/specs/product-layout-replica/parity.mjs`

**C23** - Paired screenshots and the per-node class diff are saved and reviewed by the orchestrator before P5 closes (plan AC 21)
Proof: `ls workdocs/ai/specs/product-layout-replica/parity/ | grep -c png`

**C24** - The full validation chain passes with no new failure against the pre-change baseline (plan AC 22)
Proof: `npm run test:all`

## Coverage

| Set (size)                   | Member -> proof                                                               | Unproven |
| ---------------------------- | ----------------------------------------------------------------------------- | -------- |
| tab positions (2)            | top C3, C5 · left C3, C5                                                      | -        |
| tab modes (3)                | default C5 · toggle C5 · button C5                                            | -        |
| tab keys (6)                 | ArrowRight/Left C3 · ArrowDown/Up C3 · Home C3 · End C3 · Enter C4 · Space C4 | -        |
| switcher types (3)           | switcher C7 · tabs C8 · column C9                                             | -        |
| CRUD operations (5)          | list C18 · create C18 · read C18 · update C18 · delete C18                    | -        |
| fieldset layout branches (2) | edit C17 · read C17                                                           | -        |
| viewports (2)                | desktop C21 · mobile C22                                                      | -        |

- Claims naming rendered state: C2, C5, C7-C9, C17-C19, C21 - each proof crosses the component boundary
- C23 is evidence bookkeeping, not a behavior claim; the parity claim itself is C21/C22

## Swept

- failure modes: C19 (invalid submit), C4 (disabled tab click)
- idempotency: C11 (selecting the current value emits nothing)
- authorization: n/a - the switcher drops ew access control (plan Out of scope)
- concurrency: n/a - no concurrent writers; nothing is persisted
- data lifecycle: n/a - persistence deferred with the handler
- dependency failure: n/a - no external service; the dev server is a precondition of C21/C22
- state transitions: C4 (active tab), C7 (active child), C11 (switcher value)
- validation: C19
- observability: C21-C23 (paired screenshots and class diff)

## Handoff

Phase per commit, one implementer, sequential, each phase only after the orchestrator's review of the previous one is clean:

- P1 ~15k + P2 ~8k + P3 ~12k + P4 ~8k + P5 ~4k = ~47k, under the 150k budget - one builder, no ask.
- Implementer: Codex `gpt-6-luna`, effort medium, one `codex exec` per phase (resume per review round). Fallback when Codex reports a usage limit: `agy` with Gemini 3.8, effort high, same prompt.
- The implementer writes `parity.mjs` in P5 (headless Playwright against the running dev server and the ew-frontend URL; ew-frontend needs the user's logged-in browser, so if headless cannot reach it the comparison runs through browser-harness on the user's Chrome, driven by the orchestrator's delegate).
- Start: after the working tree is clean (it is, 2026-10-06).

- **Boundary:** C1-C24 closed at `<sha>`
- **Settled mid-build:** The specified Alfred models are present under `src/alfred` (rather than `src/app/models/alfred`), so the implementation imports and decorates the existing source models directly; the planned mapping remains `AIModel` / `AIPersonalityTrait` / `Pricing` / `Country`.
- **Abandoned:** <tried, discarded, and why>
