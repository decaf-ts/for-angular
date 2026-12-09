# Diagrams bring-in (parity) checks

Build: `npx tsc -p tsconfig.spec.json --noEmit; npm run lint; npm run build:lib; npm run storybook:build -- --output-dir /tmp/diagrams-sb`
Run unit: `NO_COLOR=1 npx ng test app --watch=false --reporters=verbose --include='**/src/diagrams/**/*.spec.ts'`

**Approved**: 2026-11-13 - user: "pode trazer ele, mas no mesmo esquema do chat, traz com paridade, sem usar nossos elementos, so traz e deixar o build funcional"; scope answered the same day: parity without renaming (classes, selectors and native elements stay as upstream).

## Intent

`src/diagrams` (36 components, 56 Jest-era specs) was brought in with the upstream entry points but its specs are excluded from `ng test` and its stories are not in this repository. This round brings it to the same state as the converted agent entry point WITHOUT the component contract: no `Dcf` rename, no `theme.ts`, no SCSS-to-Tailwind move, no replacement of native elements by root-lib components, no i18n rewrite. Only: the upstream specs run as Vitest with every title kept, the exclusion is lifted, the upstream stories are ported under `Components/Diagrams/<Name>` (upstream `*.stories.spec.ts` are not ported), and `tsc`, lint, `build:lib` and `storybook:build` are green. Anything the toolchain forces beyond that (an import path, a Jest mock API, a missing asset path) is the minimum change and is flagged.

## Checks

**C1** - Every upstream diagrams spec exists at the same path with every `describe`/`it`/`test` title kept
Proof: `python3 workdocs/ai/specs/components/upstream-112026/diagrams/check_parity.py titles`

**C2** - No Jest API remains in the diagrams specs (they run under Vitest globals)
Proof: `python3 workdocs/ai/specs/components/upstream-112026/diagrams/check_parity.py nojest`

**C3** - The diagrams specs run and pass with no skip, only, todo or retry
Proof: run unit | ✓ all diagrams specs pass
Proof: `! grep -rnE "\b(it|describe|test)\.(skip|only|todo)\(|\bxit\(|\bxdescribe\(|retry" src/diagrams --include=*.spec.ts`

**C4** - The spec exclusion for diagrams is gone from `angular.json` and `tsconfig.spec.json`
Proof: `! grep -n "src/diagrams" angular.json tsconfig.spec.json`

**C5** - Every upstream graph/workflow story is ported with its story names and the title under `Components/Diagrams/`
Proof: `python3 workdocs/ai/specs/components/upstream-112026/diagrams/check_parity.py stories`

**C6** - Parity: component class names are the upstream ones and no `theme.ts` was added under diagrams
Proof: `python3 workdocs/ai/specs/components/upstream-112026/diagrams/check_parity.py untouched`

**C7** - The build gates are green: spec type-check, lint, library build including the diagrams entry point, and Storybook build
Proof: `npx tsc -p tsconfig.spec.json --noEmit`
Proof: `npm run build:lib`
Proof: `npm run storybook:build -- --output-dir /tmp/diagrams-sb`

**C8** - Nothing outside diagrams, its stories, the two exclusion lists and the i18n catalogs changed
Proof: `test -z "$(git diff --name-only HEAD | grep -vE '^(src/diagrams/|src/stories/|angular\.json$|tsconfig\.spec\.json$|src/lib/i18n/data/|src/assets/core\.css$|graphify-out/|workdocs/)')"`

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| spec conversion (4) | titles kept C1 · no Jest API C2 · all pass C3 · exclusion lifted C4 | - |
| stories (1) | every upstream story ported C5 | - |
| parity (1) | class names and no theme.ts C6 | - |
| gates (2) | build gates C7 · scope of the diff C8 | - |

## Swept

- validation: n/a - bring-in only, no input handling is written
- failure modes: n/a - no behaviour change, no I/O added
- idempotency: n/a - nothing is stored or retried
- authorization: n/a - no access path is touched
- concurrency: n/a - no shared state is added
- data lifecycle: n/a - no stored data
- dependency failure: n/a - no new remote dependency
- state transitions: n/a - no state machine is touched
- observability: n/a - no logging requirement

## Handoff

- **Settled mid-build:** none
- **Dispatched:** none yet
