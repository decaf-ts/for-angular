# Upstream sync 3 checks

Build: `npm run build:lib && git checkout -- src/assets/core.css`; `rtk proxy npm run lint`
Run unit: `npm run test:fast`
Plan: `.specs/features/upstream-sync-3/plan.md`

21 checks in 9 slices · 4 one-way doors · 0 open

`PC` below means `python3 -I .specs/features/upstream-sync-3/port-check.py`, run from the repository root.

## Baseline (planner, 2026-12-15, at `26f0d9e093a5b7b198be13b518aeffe7a400ec7e`)

Gates ran one at a time; the dev server of this repository was already up on 8110 and untouched.

| Gate | Result |
| --- | --- |
| `npm run build:lib` | exit 0, no warning; `src/assets/core.css` restored |
| `npm run test:fast` | exit 1 - 479 files passed, 1 failed (480); 7580 passed, 1 failed, 1 skipped, 1 todo (7583). The failure is `renderer.component.spec.ts` REV-06, baseline (`BUG-15-12-2026-02`) |
| `npm run test:app` | exit 1 - 56 files passed, 1 failed (57); 343 passed, 12 failed (355). The failures are `ngx-providers.spec.ts` boot barrel, baseline (`BUG-15-12-2026-02`) |
| `rtk proxy npm run lint` | exit 0 - pre-existing warnings only |
| `npm run build:prod` | exit 0; `src/environments/environment.ts` and `src/assets/core.css` restored |
| `npm run storybook:build` | exit 0 - completed successfully |

**Generated files (implementer, mandatory):** `build:prod` rewrites `src/environments/environment.ts` and a build rewrites `src/assets/core.css`. Restore both with `git checkout --` after every build and after `npm install` (its postinstall patches the environment). Never commit either file unless the change in it comes from a source change of yours, and say so in REPORT.md.

**Baseline failures (implementer and reviewer):** the two baseline failures above are the expected-fail budget owned by `BUG-15-12-2026-02`. Do not fix them in this spec; every later run of the two suites must show exactly those failures and no new one.

## Checks

### S1 - version

**C1** - version 1.7.0 in package.json and the lockfile (root and `packages[""]`), every dependency section identical to base (AC 1)
Proof: `PC deps`

### S2 - catalogs

**C2** - en and pt hold every upstream-added key with its value and keep every existing key (AC 2)
Proof: `PC i18n`

**C3** - every literal `harness.*` key referenced under `src/harness-ui` and `src/agent` resolves in en/pt, or is named in `catalog-exceptions.txt` with its open ticket (AC 3)
Proof: `PC catalog`

### S3 - harness foundation

**C4** - the upstream api methods and types are present and the test fake covers them; the api spec passes (AC 4)
Proof: run unit | ✓ src/harness-ui/api/harness-api.service.spec.ts
Proof: `PC titles src/harness-ui/api/ src/harness-ui/testing/`

**C5** - `/harness-ui` exports every name upstream exports at `6183eb1e` (AC 5)
Proof: `PC exports`

### S4 - studio agent hierarchy

**C6** - the ported `agent-hierarchy-graph` module builds the hierarchy and its spec passes; every upstream title ported (AC 6)
Proof: run unit | ✓ src/harness-ui/studio/agent-hierarchy-graph.spec.ts
Proof: `PC titles src/harness-ui/studio/`

**C7** - the agent-hierarchy page behaves as the upstream specs describe; every upstream title ported, every local title survives (AC 7)
Proof: run unit | ✓ src/harness-ui/studio/harness-agent-hierarchy.page.spec.ts
Proof: `PC no-test-lost`

### S5 - workflow canvas and palette

**C8** - block-palette contributions, canvas auto-load/layout-id/keyboard drop/scrolling/run columns behave as the upstream spec describes; every upstream title ported (AC 8)
Proof: run unit | ✓ src/harness-ui/workflow/harness-workflow-canvas.component.spec.ts
Proof: `PC titles src/harness-ui/workflow/`

### S6 - workspaces

**C9** - files tab, session page and workspaces page behave as the upstream specs describe; every upstream title ported, every local title survives (AC 9)
Proof: run unit | ✓ src/harness-ui/workspaces/harness-workspaces-page.component.spec.ts
Proof: `PC titles src/harness-ui/workspaces/`
Proof: `PC no-test-lost`

### S7 - providers and projects

**C10** - provider manager and providers page behave as the upstream specs describe (credential references only, no key material); every upstream title ported (AC 10)
Proof: run unit | ✓ src/harness-ui/providers/harness-provider-manager.component.spec.ts
Proof: run unit | ✓ src/harness-ui/providers/harness-providers.page.spec.ts
Proof: `PC titles src/harness-ui/providers/`

**C11** - the projects page change is ported and the local a11y card pattern survives; no local test title is lost (AC 11)
Proof: `PC no-test-lost`
Proof: run unit | ✓ src/harness-ui/projects/harness-projects-page.component.spec.ts

### S8 - docs

**C12** - `workdocs/5-HowToUse.md` contains every line the range adds upstream and keeps the existing local rows (AC 12)
Proof: `PC howtouse`

### S9 - nothing regresses

**C13** - no test title present at base is gone and no skip, only, todo or fails was added beyond its reference; the only allowed removals are in `title-exceptions.txt` (AC 13)
Proof: `PC no-test-lost`

**C14** - `test:fast` passes with only the baseline failure REV-06 (1 failed, `BUG-15-12-2026-02`), 1 skipped and 1 todo; files and tests counts recorded in REPORT.md, both above 480 and 7583; run AFTER `build:lib` so the packed bundle is current and the `tests/package/bundle-isolation.spec.ts` wall holds (AC 13)
Proof: run unit | Tests passed 7580 or more, failed exactly the baseline 1, skipped 1, todo 1

**C15** - `test:app` passes with only the baseline failures ngx-providers (12 failed, `BUG-15-12-2026-02`); no new failure (AC 14)
Proof: `npm run test:app`

**C16** - lint passes (`rtk proxy npm run lint`), exit 0 (AC 14)
Proof: `rtk proxy npm run lint`

**C17** - `build:lib` exit 0 with no new warning; `src/assets/core.css` restored after (AC 14)
Proof: `npm run build:lib && git checkout -- src/assets/core.css`

**C18** - `build:prod` exit 0; `src/environments/environment.ts` and `src/assets/core.css` restored after (AC 14)
Proof: `npm run build:prod && git checkout -- src/environments/environment.ts src/assets/core.css`

**C19** - storybook builds (AC 14)
Proof: `npm run storybook:build`

**C20** - no new external-kit reference, `AGENTS.md` and root `README.md` unchanged, no screenshot or prompt tracked (AC 15)
Proof: `PC hygiene`

**C21** - no added `src` line uses `jest.`, `jasmine`, a pre-rename upstream name or the `app-code-editor` selector (AC 15)
Proof: `PC renames`

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| one-way doors (4) | version C1 · new module C6 C21 · public exports C5 · catalog keys C2 C3 | - |
| catalogs (2) | en C2 · pt C2 | - |
| catalog resolution (2) | static C3 · exceptions ledger C3 | - |
| upstream test titles (4 areas) | studio C6 C7 · workflow C8 · workspaces C9 · providers C10 (api/testing C4) | - |
| baseline failure budget (2) | test:fast REV-06 C14 · test:app ngx-providers C15 | - |
| baseline gates (6) | test:fast C14 · test:app C15 · lint C16 · build:lib C17 · build:prod C18 · storybook:build C19 | - |
| owner rule two-way audit (2) | nothing lost - reviewer Table A C12 C5 C6-C10 · nothing rolled back - reviewer Table B C13 | - |

## Swept

- validation: C1 (version strings), C3 (catalog resolution), C10 (credential references only)
- failure modes: C14, C15 (the suites' own loading/error-state titles ported upstream)
- idempotency: n/a - no new retry is introduced; the canvas auto-load fallback order is covered by the ported upstream titles (C8)
- authorization: n/a - a UI library; the provider manager accepts credential references only (C10)
- concurrency: n/a - no shared mutable state is introduced
- data lifecycle: n/a - nothing is persisted by this change (canvas layout-id goes through localStorage, upstream behaviour, covered by C8 titles)
- dependency failure: C4 (api client), C8 (auto-load fallback order)
- state transitions: C8 (auto-load/layout-id/file-save order), C9 (workspaces states)
- observability: n/a - no logging requirement in this change

## Handoff

- **Implementer:** to be dispatched by the orchestrator on the entry the `## Complexity` score selects; one clean-context run, slices in order, one commit per slice
- **Settled mid-build:** none yet
- **Dispatched:** none
- **Boundary:** planner complete at `26f0d9e0` - baseline recorded, both prompt files written, validators green; no slice built yet
- **Abandoned:** none
- **Walked:** not walked - no screenshots, Storybook or dev-server verification per the owner decision recorded in plan.md Out of scope
