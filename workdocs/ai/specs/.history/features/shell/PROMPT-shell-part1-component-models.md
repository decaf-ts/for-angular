Respond in caveman mode (terse, full technical substance) in your own output and in the final report.

# Task — shell part 1: `DcfShellComponent` + shell models + `NgxMenuService.visible()` (creation only)

Repo: /home/demerson/development/saaskit/angular (Angular 21 + Ionic library in `src/lib`, demo app in `src/app`).
Read first: `AGENTS.md`, `workdocs/ai/project/instructions.md`, `workdocs/ai/LESSONS.md` (apply Confirmed entries), and
the living analysis `.specs/features/shell/analysis-shell.md` — **§2 decisions, §3 model shape, §4 expected behaviors are
the contract**. Reference app (read-only, never modify): `/home/demerson/development/pdm/decaf/decaf-ts/web-page`
(`src/app/structure/WebApp.ts`, `src/app/components/web-app-layout/`).

Skills (mandatory, invoke via the Skill tool; if one does not resolve, read `workdocs/ai/skills/<name>/SKILL.md` and say
so): `decaf-angular-component` (theme.ts, README.md, spec contract), `decaf-angular-styling`, `decaf-angular-storybook`,
`decaf-angular-testing` (validation chain). Also search your own catalog (angular, typescript).

## What to build

Continue the scaffold in `src/lib/components/structure/shell/` (today: `shell.component.ts` with a wrong
`templateUrl: './layout.component.html'`, empty `shell.component.html` and `shell.component.spec.ts`).

1. **Models** — ONE file `ShellModel.ts` in the same folder, holding all shell model classes: `ShellModel` (`@uimodel('ngx-decaf-shell')`, `@model()`, `@pk() id`
   default `'main'`), nested `ShellMenu` and `ShellHeader` (and the logo config — nested `ShellLogo` or flat fields:
   decide and flag), fields/defaults per analysis §3. `ShellMenu`, `ShellHeader` (and `ShellLogo`, if nested) live in that same file — no
   separate model files. Field names mirror the inputs they drive. Constructors are
   `super(args)` only; no `Model.register` (L-080). Defaults must equal today's shell (`src/app/app.component.html`).
2. **`DcfShellComponent`** (`templateUrl: './shell.component.html'`, `styleUrl` scss, OnPush, standalone):
   - template: `ion-split-pane` → `ngx-decaf-imenu` (logo in `menuHeader`, `collapsed`/`fixed` two-way bound to
     `NgxMenuService`, rendered only when `menuService.visible()`) + content column (`ngx-decaf-header` on top,
     `<ion-router-outlet />` below). Mirror today's `src/app/app.component.html` structure; **no `ion-app`** inside.
   - model source: a model input (instance or registered name); without it, `new ShellModel()`. When a `modelId` is
     present, read the record through the repository (reuse the existing directive chain — e.g. extend
     `DcfModelDirective` and its `load(pk)` — rather than new persistence code). Flag the chosen base.
   - styles: port the shell layout rules from `src/app/app.component.scss` into `shell.component.scss` (copy, do not
     remove from the app). Theme classes in `theme.ts` per the component skill.
   - declare the renderable/hosted components in `providers`/`imports` per the project Decision (no imperative
     engine registration).
3. **`NgxMenuService.visible()`** (`src/lib/services/menu.service.ts`): computed/signal resolving the deepest defined
   `data.showMenu` of the active route on `NavigationEnd`, default `true`, walking `router.routerState.snapshot` from
   the root (L-069: never inject `ActivatedRoute` in a root service). Additive only — keep every existing member
   and behavior.
4. `README.md` for the shell (component skill format), a story `src/stories/shell.stories.ts`, and specs:
   `shell.component.spec.ts` (every §4 behavior + the theme contract) and new cases in the menu service spec for
   `visible()` (default true, deepest wins, parent-only value inherited, updates on navigation).
5. Export the component and models through the existing components barrel.

## Scope — hard limits

- May write ONLY: `src/lib/components/structure/shell/**`, `src/lib/services/menu.service.ts` (+ its spec, additive),
  `src/stories/shell.stories.ts`, the components barrel export line(s), and the report file below.
- Forbidden — **do not apply the shell anywhere**: no changes to `src/app/**` (`app.component.*`, `app.routes.ts`,
  `app.config.ts`, pages), `src/lib/uiroutes/**`, `src/lib/engine/**`, `src/lib/components/renderer/**`, the header /
  imenu / logo components (use their existing inputs; if one is missing, record it instead of adding it), `.specs/**`
  other than the report, skills, seeds (`src/app/ram/seed.ts`), git commit/push or any git write, npm install /
  dependency changes, edits outside the repo. Leave changes uncommitted. Ignore `app.component`'s `isLogged()`.
- If something outside scope is required, do not do it — record it in the report.
- Decision gate: on ambiguity make the best call, apply it, and write
  `DECISION FLAGGED FOR REVIEW: <decided> vs <alternative> — <reasoning>` in the report.

## Verification (foreground; report results)

- `npx ng test app --watch=false --include='**/structure/shell/**'` and `--include='**/menu.service.spec.ts'` — green.
- `npx ng test app --watch=false` (full) — no new failures; name pre-existing ones.
- `npx ng lint lib`, `npx tsc -p tsconfig.lib.json --noEmit` — no new errors.
- Storybook story renders (build or start the story once; screenshot `shell-*.png` at repo root).
- `git status --short` — proves only allowed files changed.

## Final report

Write `.specs/features/shell/report-shell-part1-component-models.md` and answer in chat (under 30 lines): files
created/changed and how, model fields → inputs table, test/lint/tsc/story results, flagged decisions, missing inputs
found on header/imenu/logo, anything needing the user's attention. Run every gate in foreground; never end your turn
waiting on a background job.
