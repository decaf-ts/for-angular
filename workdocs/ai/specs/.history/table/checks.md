# Table checks

Profile: ui
Plan: `workdocs/ai/specs/features/table/plan.md`

8 checks in 4 slices · 0 open, of which 0 block

Proofs: C1 lives in `src/lib/components/empty-state/empty-state.component.spec.ts`; C2–C8 live
in `src/lib/components/table/table.component.spec.ts`. C8's Storybook surface is covered by the
component story (`src/stories/table.stories.ts`); `npm run docs` is tracked separately as
BUG-22-09-2026-01 and is not part of this check.

## Checks

**C1** - `DcfEmptyStateComponent` renders its spinner only while `refreshing`, translates opted-in text, and emits one action after a configured link or fallback create route.  
Proof: `npx ng test app --no-watch --filter "C1:"`

**C2** - `DcfTableComponent` resolves sequenced columns in FIRST, numeric, LAST order and appends actions only for allowed CRUD operations.  
Proof: `npx ng test app --no-watch --filter "C2:"`

**C3** - Table rows preserve the raw record, map each data cell through `valueParserFn`, and attach render/click/action child events.  
Proof: `npx ng test app --no-watch --filter "C3:"`

**C4** - Query `filter` and `value` initializes an ascending structured filter; a function `filterModel` resolves select options before the first refresh.  
Proof: `npx ng test app --no-watch --filter "C4:"`

**C5** - Filter select confirmation searches by `filterBy`, while clear resets the selection and calls `clearSearch`.  
Proof: `npx ng test app --no-watch --filter "C5:"`

**C6** - The table renders the stable table, empty-state, filter, pagination and infinite-scroll class contracts; paging receives the current cursor bookmark.  
Proof: `npx ng test app --no-watch --filter "C6:"`

**C7** - `parseEvents` resolves callback or class-backed event handlers into the target event registry.  
Proof: `npx ng test app --no-watch --filter "C7:"`

**C8** - The library type-checks, lints, and the focused component specs pass; a Storybook build provides the rendered component QA surface.  
Proof: `npx ng test app --no-watch --filter "C8:"`

## Coverage

| Set (size)               | Member -> proof                                   | Unproven |
| ------------------------ | ------------------------------------------------- | -------- |
| empty-state states (3)   | spinner C1 · translation C1 · action C1           | -        |
| table mapping (3)        | columns C2 · operations C2 · cell events C3       | -        |
| filtering (3)            | URL C4 · options C4 · clear C5                    | -        |
| rendered integration (4) | table C6 · empty C6 · pagination C6 · infinite C6 | -        |
| directive extension (1)  | event parser C7                                   | -        |
| validation (1)           | build and focused specs C8                        | -        |

## Swept

- validation: C2, C5
- failure modes: C1 (no link falls back to create only when model and route exist)
- idempotency: C5 (clear only resets an active filter)
- authorization: C2 (only allowed operations render)
- concurrency: n/a - single component interaction path
- data lifecycle: C3, C6
- dependency failure: C4 (optional filter source)
- state transitions: C1, C5, C6
- observability: n/a - no telemetry contract in the plan

## Test policy

- Component and directive behavior: focused Vitest specs through `npx ng test app --no-watch`.
- Types and lint: TypeScript project checks and `npx ng lint lib`.
- Visual surface: Storybook build plus browser inspection of the table story.

## Handoff

One builder: the implementation is a cohesive component with two shared-directive changes, four catalog files, a story and focused specs. No external dependency or user decision is outstanding.
