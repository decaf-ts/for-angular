# Upstream handover prep checks

Build: `npm run build:lib`; `npm run build:app`
Plan: `.specs/features/upstream-handover-prep/plan.md`

19 checks in 5 slices · 3 one-way doors · 0 open, of which 0 block

Test titles: every spec written for a check starts its `it(...)` title with the check id (`C12 ...`), so
`--filter` selects it. Specs run through the npm script (`npm run test:all -- --include=<glob> --filter=<id>`), which keeps
working across the project rename.

## Checks

### S1 - nothing upstream built is lost

**C1** - Each of the 98 paths in `new-upstream.txt` exists here or is recorded in `port-map.md` as `ported` (AC 1)
Proof: `node .specs/features/upstream-handover-prep/check-port.mjs new`

**C2** - Each of the 153 paths in `shared-changed.txt` is recorded in `port-map.md` as `applied`, `superseded` (with our file:line) or `dropped` (with the owner decision) (AC 2)
Proof: `node .specs/features/upstream-handover-prep/check-port.mjs shared`

**C3** - No spec under `src/` or `tests/` uses Jest APIs (AC 3)
Proof: `! grep -rnE "from '@jest|jest\.(fn|spyOn|mock|useFakeTimers)\(|jest-preset-angular" src tests --include=*.ts`

**C4** - Every story, the new upstream graph stories included, builds (AC 4)
Proof: `npm run storybook:build`

### S2 - the upstream CI finds its targets

**C5** - The Angular projects are `for-angular` and `for-angular-app`, and no script, Storybook config or skill still targets `lib`/`app` (AC 5)
Proof: `node -e "const a=require('fs').readFileSync('angular.json','utf8');process.exit(/\"for-angular\"\s*:/.test(a)&&/\"for-angular-app\"\s*:/.test(a)?0:1)" && ! grep -rnE "ng (build|lint|test|serve|run) (lib|app)( |\"|$)|(^|[ \"])(lib|app):(storybook|build-storybook|build|serve|test)" package.json .storybook workdocs/ai/skills`

**C6** - `npm run build:prod` produces `dist/lib/package.json` (AC 6)
Proof: `rm -rf dist/lib && npm run build:prod && test -f dist/lib/package.json`

**C7** - `npm run coverage` runs the Vitest suite with v8 coverage and writes the coverage and junit reports (AC 7)
Proof: `rm -rf workdocs/reports/coverage workdocs/reports/junit && npm run coverage && test -d workdocs/reports/coverage && test -f workdocs/reports/junit/junit.xml`

**C8** - `npm run docs` writes `./docs` (AC 8)
Proof: `npm run docs && test -f docs/index.html`

**C9** - `npm run test:graph` runs the graph specs under Vitest (AC 9)
Proof: `npm run test:graph`

**C10** - `npm run lint` lints `for-angular` (AC 10)
Proof: `npm run lint`

### S3 - visibility on ui-decorators 1.5.0 with our behaviour

**C11** - `@decaf-ts/ui-decorators` is declared `^1.5.0` and resolves to one installed version (AC 11)
Proof: `node -e "const p=require('./package.json');const r={...p.devDependencies,...p.dependencies,...p.peerDependencies}['@decaf-ts/ui-decorators'];process.exit(/^\^1\.5\./.test(r)?0:1)" && test "$(npm ls @decaf-ts/ui-decorators --all --json | node -e "let s='';process.stdin.on('data',d=>s+=d).on('end',()=>{const v=new Set();(function w(n){for(const[k,c]of Object.entries(n.dependencies||{})){if(k==='@decaf-ts/ui-decorators')v.add(c.version);w(c)}})(JSON.parse(s));console.log(v.size)})")" = 1`

**C12** - A field with `props.visibility.hidden === true` and no `includeHidden` gets no component, no control, no validation and no payload; `@hideOn('create')` read on UPDATE (`visibility.hidden === false`, operations from model metadata) is created as read-only text, not an editable control, unless its `@uielement` declares `readonly: false` (AC 12, amended by the owner 2026-12-08 and 2026-12-09, AD-024)
Proof: `npm run test:all -- --include='src/lib/engine/visibility.spec.ts' --filter='C12'`

**C13** - A hidden field with `includeHidden: true` is created with `dcf-hidden`, registered, validated and submitted (`0` and `false` included), and its `render` hook does not run (AC 13)
Proof: `npm run test:all -- --include='src/lib/engine/visibility.spec.ts' --filter='C13'`

**C14** - `props.hidden === true` with `props.visibility.hidden === false` renders the field as visible (AC 14)
Proof: `npm run test:all -- --include='src/lib/engine/visibility.spec.ts' --filter='C14'`

### S4 - every upstream suite runs under Vitest or Playwright

**C16** - `tests/package`, `tests/gantt`, `tests/kanban`, `tests/scrum`, `tests/security-poc` and the `tests/fixtures` users run as Vitest specs and pass (AC 16)
Proof: `npm run test:all -- --include='../tests/{package,gantt,kanban,scrum,security-poc}/**/*.spec.ts'`

**C17** - `tests/playwright` runs against our dev server on port 8110, each spec on our route for its feature; specs without a route are listed in `port-map.md` with the reason (AC 17)
Proof: `npx playwright test --config playwright.config.ts --reporter=line`

### S5 - integration

**C18** - The full gates are green (AC 18)
Proof: `npm test && npm run build:lib && npm run build:app && npm run storybook:build && npm run lint`

**C19** - Every key in `src/assets/i18n/pending/*.json` is merged into `en.json` and `pt.json`, and the pending folder is gone (AC 19)
Proof: `test ! -d src/assets/i18n/pending`

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| upstream files added after 2026-11-11, as one list (1) | `new-upstream.txt` (98 paths) C1 | - |
| shared files changed upstream after 2026-11-11, as one list (1) | `shared-changed.txt` (153 paths) C2 | - |
| CI script targets (6) | `build:prod` C6 · `coverage` C7 · `docs` C8 · `test:graph` C9 · `lint` C10 · project names C5 | - |
| visibility cases (4) | hidden, no opt-in C12 · hidden + `includeHidden` C13 · authored `hidden` overridden by `visibility` C14 · authored array on another op C12 | - |
| upstream test folders (7) | `package` C16 · `gantt` C16 · `kanban` C16 · `scrum` C16 · `security-poc` C16 · `fixtures` C16 · `playwright` C17 | - |

## Swept

- validation: C12, C13
- failure modes: C17 (spec without a route is recorded, not deleted)
- idempotency: n/a - one-time port, no repeated operation
- authorization: n/a - no access rule changes
- concurrency: n/a - batches own disjoint paths (Batches table)
- data lifecycle: n/a - no stored data
- dependency failure: C11
- state transitions: n/a - no entity changes state
- observability: n/a - no logging requirement

## Batches

Every batch: work in place in `/home/demerson/development/saaskit/angular`; read the upstream file at
`/home/demerson/development/pdm/decaf/decaf-ts/for-angular` (`5630d6f0`, read-only); record every path it handles in
`port-map.md` under its own heading as a table row `` | `<upstream path>` | <applied|superseded|dropped|ported> | <note> | ``;
never edit `src/assets/i18n/en.json` or `pt.json` (write keys to `src/assets/i18n/pending/<batch>.json` as
`{ "en": {...}, "pt": {...} }`); never edit `package.json`, `package-lock.json` or `angular.json` (only `build`);
run gates only after `.specs/features/upstream-handover-prep/W0-DONE` exists; no commits.

| Batch | Agent | Owns | Checks |
| --- | --- | --- | --- |
| `build` (first) + `lib` + `tests` | zcode GLM-5.4 #2 | `angular.json`, `package.json`, `package-lock.json`, `vitest.config.ts`, `tsconfig*.json`, `.storybook/**`, skill references to project names; then `src/lib/**`, `tests/{package,gantt,kanban,scrum,security-poc,fixtures}/**` | C5-C16 |
| `diagrams` | Sonnet subagent | `src/diagrams/**`, `src/stories/graph-*`, `src/stories/cron-*` | C1, C2, C3, C4, C9 for its paths |
| `agent` + `app` + `e2e` | zcode GLM-5.4 #1 | `src/agent/**`, `src/app/**`, `src/cron/**`, `src/assets/**` (except i18n json), `src/ng-package.json`, `tests/playwright/**`, `playwright.config.ts` | C1, C2, C3, C17 for its paths |
| `integrate` | orchestrator | `src/assets/i18n/*.json`, `port-map.md` merge check | C18, C19 |

## Handoff

- **Settled mid-build:** user approved the plan ("aprovo a spec"); executors: "manda a maior para um subagent seu com sonnet, as outras duas pode mandar para dois zcodex com glm 5.4 em high" - grade each run at the end
- **Dispatched:** 2026-12-08 12:45 at `384c9b52` (dirty tree: app port uncommitted) - zcode #2 batch build+lib+tests (failed: zcode login) -> agy hydrogen batch build+lib+tests (PID 262216, 2026-12-08); zcode #1 batch agent+app+e2e (failed: zcode login) -> Sonnet subagent #2 batch agent+app+e2e (2026-12-08); Sonnet subagent batch diagrams; Verifier Sonnet subagent (2026-12-09, proofs at d4df9377, diff range 384c9b52..HEAD)
- **Boundary:** none
- **Abandoned:** none
- **Walked:** n/a
