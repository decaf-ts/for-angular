# Implementer report: delete unused demo pages (k5)

- Base SHA: `6e699fec2a0447451a4610d0ba17629575ca545f`
- Commit: `1ac47c16cc21467f1e4343ceafd02434a80ecc1e` (`DECAF-26 refactor(app): remove pages no route uses`)
- Working-tree `src/app/AppRoutes.ts` was NOT edited, staged, reverted or committed.

## Method

Reachability from the working-tree `src/app/AppRoutes.ts` (owner's uncommitted edits):
every `loadComponent`/`model`/`form` import in `AppRoutes.ts` and transitive references
across `src/`, `tests/`, `src/stories/` (grep for `pages/<folder>`, page class names and
route paths). Candidate page files had no reference outside their own folder except
`pages/access/access-demo.page` (still imported by working-tree `AppRoutes.ts` through
`AccessRoutes`, also imported by `src/app/AppRoutes.spec.ts`).

## Deleted and committed (not referenced by working-tree AppRoutes nor by HEAD AppRoutes)

| Folder | Files | Evidence |
| --- | --- | --- |
| `src/app/pages/barcode/` | `barcode.page.{ts,html,scss,spec.ts}` | Route uses `models/BarcodePageModel`; no import/reference outside folder |
| `src/app/pages/code-editor/` | `code-editor.page.{ts,html,scss,spec.ts}` | Route uses `models/CodeEditorPageModel`; no external reference |
| `src/app/pages/gantt/` | `gantt.page.{ts,html,scss}` | Route uses `models/GanttPageModel`; no external reference |
| `src/app/pages/kanban/` | `kanban.page.{ts,html,scss}` | Route uses `models/KanbanPageModel`; no external reference |
| `src/app/pages/math/` | `math.page.{ts,html,scss,spec.ts}` | Route uses `models/MathPageModel`; no external reference |
| `src/app/pages/scrum/` | `scrum.page.{ts,html,scss}` | Route uses `models/ScrumPageModel`; no external reference |
| `src/app/pages/storyboard/` | `storyboard.page.{ts,html,scss,spec.ts}` | Route uses `models/StoryboardPageModel`; no external reference |

## Deleted in working tree only, NOT committed (still referenced by HEAD AppRoutes)

`git show HEAD:src/app/AppRoutes.ts` still imports these pages via `loadComponent`; committing
the deletion would break HEAD. Removed from the working tree, left unstaged:

| Folder | Files | HEAD AppRoutes line |
| --- | --- | --- |
| `src/app/pages/charts/` | `charts.page.{ts,html,scss,spec.ts}` | 135 |
| `src/app/pages/cron-selector/` | `cron-selector.page.{ts,html,scss,spec.ts}` | 181 |
| `src/app/pages/feature-flags/` | `feature-flags.page.{ts,html,scss,spec.ts}` (kept `feature-flags.models.ts`) | 186 |
| `src/app/pages/steps-form/` | `steps-form.page.{ts,html,scss,spec.ts}` | 191 |
| `src/app/pages/user-request/` | `user-request.page.{ts,html,scss,spec.ts}` | 196 |

## Kept in doubt / used

- `src/app/pages/access/access-demo.page.{ts,html,spec.ts}` — imported by working-tree
  `AppRoutes.ts:27` (`AccessRoutes`) and its spec; `AppRoutes.spec.ts` imports `AccessRoutes`.
- `src/app/pages/access/access.ts` — used by `src/app/app.config.ts`.
- All remaining pages are directly referenced by working-tree `AppRoutes.ts`.

## Orphaned non-page files

- None. `src/app/pages/feature-flags/feature-flags.models.ts` stays: imported by
  `src/app/handlers/FeatureFlagsHandler.ts`, `src/app/services/feature-flag-demo.service.ts`
  and its spec.
- Dangling doc references to deleted page files (outside task scope, not edited):
  - `src/charts/components/apex/apex-chart/README.md:117` mentions `src/app/pages/charts/charts.page.spec.ts`.
  - `src/lib/components/editable-table/README.md:53` mentions `charts.page.html`.

## Gates

- Lint (`rtk proxy npm run lint`): pass — `All files pass linting.`
- `npm run test:app`: exit 1 — 3 failed / 382 passed in `src/app/AppRoutes.spec.ts`, all
  pre-existing against the owner's uncommitted `AppRoutes.ts` (spec asserts the old
  `loadComponent` page classes; working-tree routes now use model routes). They fail
  without the deletions too; no deleted file is imported by the spec:
  - `wires the cron-selector page and medication-schedule route under models`: expected `CronSelectorPage`, received `DcfPageComponent2`
  - `wires the feature-flags page under features and feature-flags-model under models`: expected `FeatureFlagsPage`, received `DcfPageComponent2`
  - `wires the steps-form and user-request pages under features and their model routes under models`: expected `StepsFormPage`, received `DcfPageComponent2`
- `DECISION FLAGGED FOR REVIEW: left AppRoutes.spec.ts untouched vs updating it to the new model routes — task scope forbids editing outside src/app/pages and AppRoutes.ts is owner-uncommitted; spec needs a separate fix.`
- `DECISION FLAGGED FOR REVIEW: skipped graphify update before commit vs running it — graphify-out is outside task scope and another implementer commits concurrently; only task files were committed.`

## Tokens

- implementer: not available
