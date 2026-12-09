Respond in caveman mode (terse, full technical substance) in your own output and in the final report.

# Task — routes part 1: `@UiRoute` decorator + `provideDecafRoutes` provider (creation only)

Repo: /home/demerson/development/saaskit/angular (Angular 21 + Ionic library in `src/lib`, demo app in `src/app`).
Read first: `AGENTS.md`, `workdocs/ai/project/instructions.md`, `workdocs/ai/LESSONS.md` (apply Confirmed entries), and
the behavior contract `.specs/features/uiroutes/analysis-uiroutes-2026-09-28.md` — items 1–13 of §3 (Expected
behaviors) are this task; items 14–18 are NOT.

Skills (invoke via the Skill tool; if a repo-local skill does not resolve, read `workdocs/ai/skills/<name>/SKILL.md` and
say so in the report): `decaf-angular-testing` (mandatory for the spec and the validation chain), `angular`, `typescript`.
Also search your own skill catalog for anything else useful.

## What to build

Create ONLY the decorator, the route transformation and the provider. **Do not apply them anywhere.**

1. `@UiRoute(config)` property decorator — records `config` in the class metadata in field declaration order
   (§3 items 1–2). Use `@decaf-ts/decoration` `Metadata` / `metadata`, as `src/lib/engine/decorators.ts` does.
2. The transformation from the recorded configs (or a plain `DecafRoute[]`) to Angular routes — plain routes,
   CRUD expansion, fixed-operation model routes, `data` keys, default page rule and its exceptions, recursive
   `children`, validation errors (§3 items 3–8 and 12).
3. `provideDecafRoutes(routes, options)` returning `EnvironmentProviders` (§3 items 9–13): `provideRouter(expanded,
   withComponentInputBinding(), ...features)`, `RouteReuseStrategy` (default `IonicRouteStrategy`, `false` omits),
   `provideDecafMenu(menu)` when given. Input binding always on, no opt-out. JSDoc warns against also calling
   `provideRouter`.
4. Types: the `@UiRoute` config type (Angular `Route`/`DecafRoute` fields + `model`, `views`, `operation`, `handlers`,
   `showMenu` and `showHeader`) and the options type.
5. Default page loader: `DcfPageComponent` does NOT exist yet (later prompt). Make the default loader an option
   (e.g. `options.pageComponent: () => Promise<Type<unknown>>`, used as `loadComponent`). When a routable route needs
   the default and no loader is configured, throw `InternalError` naming the route path. Do not create
   `DcfPageComponent`.
6. A spec covering every expected behavior of §3 items 1–13 (one test per behavior at least, including each
   validation error and each default-page exception).

## Where

- New folder `src/lib/uiroutes/` (kept apart from `src/lib/engine` so this work never mixes with the engine/renderer
  work): `routes.ts` (decorator, transformation, provider, metadata key), `types.ts` (config/options types, reusing
  `DecafRoute` from `src/lib/shared/types.ts` by import), `index.ts` barrel, `routes.spec.ts`.
- Export: one line in `src/lib/public-apis.ts` (`export * from './uiroutes';`).
- Full JSDoc on every exported symbol (repo convention; see `providers.ts` for style).

## Scope — hard limits

- May write ONLY: files under `src/lib/uiroutes/`, one export line in `src/lib/public-apis.ts`, and the report file
  below.
- Forbidden: touching `src/app/**` (no `app.routes.ts`, no `app.config.ts`, no pages), `DcfPageDirective` or any other
  directive, `NgxMenuService`, the renderer, anything under `src/lib/engine/` (including `providers.ts` and `index.ts`), `src/lib/shared/**`, stories, schematics (`tools/**`), other specs,
  skills/docs; creating `DcfPageComponent`; git commit/push or any git write; npm install / dependency changes; seed
  data; edits outside the repo. Leave everything uncommitted.
- If something outside scope seems required, do not do it: record it in the report.
- Decision gate: on any ambiguity make the best call, apply it, and write
  `DECISION FLAGGED FOR REVIEW: <decided> vs <alternative> — <reasoning>` in the report.

## Verification (foreground; report results)

- `npx ng test app --watch=false --include='**/uiroutes/routes.spec.ts'` — green (L-090: specs only run through ng test).
- `npx ng test app --watch=false` (full suite) — no new failures; name any pre-existing failure explicitly.
- `npx ng lint lib` and `npx tsc -p tsconfig.lib.json --noEmit` — no new errors.
- `git status --short` — proves only the allowed files changed.

## Final report

Write `.specs/features/uiroutes/report-routes-part1-decorator-provider.md` and answer in chat (under 30 lines): files
created/changed and how, the transformation output for the §2 `Categories` example (as a literal), test/lint/tsc
results, flagged decisions, difficulties, anything needing the user's attention. Run every gate in foreground; never
end your turn waiting on a background job.
