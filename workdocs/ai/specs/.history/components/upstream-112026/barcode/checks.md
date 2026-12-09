# Barcode checks

Build: `npx tsc -p tsconfig.spec.json --noEmit; npm run lint; npm run build:lib; npm run storybook:build`
Run unit: `NO_COLOR=1 npx ng test app --watch=false --reporters=verbose --include='**/barcode-renderer/*.spec.ts'`
Plan: `workdocs/ai/specs/components/upstream-112026/barcode/plan.md`

10 checks in 3 slices · 0 one-way doors · 0 open

## Checks

### S1 - structure

**C1** - The seven public names are exported from the entry (AC 1)
Proof: `for n in renderBarcodeSvg validateBarcodeSvg createBarcodeContainer BarcodeTypes BarcodeType BarcodeRenderOptions DEFAULT_BARCODE_OPTIONS; do grep -rqE "export (function|const|type|interface) $n\b" src/barcode/barcode-renderer || { echo "missing $n"; exit 1; }; done; for f in barcode-renderer constants interfaces types; do grep -q "barcode-renderer/$f" src/barcode/public-api.ts || { echo "not exported $f"; exit 1; }; done`

**C2** - The folder holds exactly the six files and `components` is gone (AC 2)
Proof: `test "$(ls src/barcode/barcode-renderer | LC_ALL=C sort | tr '\n' ' ')" = "README.md barcode-renderer.spec.ts barcode-renderer.ts constants.ts interfaces.ts types.ts " && test ! -e src/barcode/components`

**C3** - Constants, type and interface live in their files and the module declares no top-level `Set`/`RegExp` constant (AC 3)
Proof: `D=src/barcode/barcode-renderer && grep -q 'export const BarcodeTypes' $D/constants.ts && grep -q 'export const DEFAULT_BARCODE_OPTIONS' $D/constants.ts && grep -q 'export type BarcodeType' $D/types.ts && grep -q 'export interface BarcodeRenderOptions' $D/interfaces.ts && ! grep -nE "^(export )?const [A-Z_]+ = (new Set|/)" $D/barcode-renderer.ts`

**C4** - No relative import into `src/lib` and JSDoc kept (AC 3, 4)
Proof: `! grep -rnE "from '(\.\./)+lib|from '\.\./\.\./\.\./" src/barcode && test "$(grep -c '@description' src/barcode/barcode-renderer/barcode-renderer.ts)" -ge 6`

### S2 - behaviour preserved

**C5** - The ten groups run as Vitest, no jest API, no test dropped, exclusion removed (AC 5)
Proof: run unit | ✓ barcode-renderer > renderBarcodeSvg payload fuzzing
Proof: run unit | ✓ barcode-renderer > validateBarcodeSvg parser-differential PoCs (SAA-1501)
Proof: run unit | ✓ barcode-renderer > renderBarcodeSvg parser-differential fuzzing (SAA-1501)
Proof: run unit | ✓ barcode-renderer > bounded options and payload length (F-3)
Proof: run unit | ✓ barcode-renderer > renderBarcodeSvg option fuzzing
Proof: run unit | ✓ barcode-renderer > renderBarcodeSvg argument validation
Proof: run unit | ✓ barcode-renderer > renderBarcodeSvg valid overrides
Proof: run unit | ✓ barcode-renderer > validateBarcodeSvg
Proof: run unit | ✓ barcode-renderer > createBarcodeContainer
Proof: `S=src/barcode/barcode-renderer/barcode-renderer.spec.ts && ! grep -n 'jest\.' $S && test "$(grep -cE '^\s*it(\.each)?\(' $S)" -ge 29 && test "$(grep -cE '^\s*describe\(' $S)" -ge 10 && ! grep -n 'src/barcode' angular.json tsconfig.spec.json`

**C6** - Payload, symbology and option boundaries throw `ValidationError` (AC 6, with the plan's boundary examples)
Proof: run unit | ✓ barcode-renderer > renderBarcodeSvg boundary examples
Proof: run unit | ✓ barcode-renderer > renderBarcodeSvg boundary examples > accepts a 4096 character payload and rejects 4097
Proof: run unit | ✓ barcode-renderer > renderBarcodeSvg boundary examples > rejects a wrong-case symbology
Proof: run unit | ✓ barcode-renderer > renderBarcodeSvg boundary examples > coerces a numeric string within the scale range and rejects it outside

**C7** - `validateBarcodeSvg` rejects every unsafe construct and fails closed without `DOMParser` (AC 7)
Proof: run unit | ✓ barcode-renderer > validateBarcodeSvg fails closed > throws when DOMParser is unavailable

**C8** - `createBarcodeContainer` validates dimensions and returns `undefined` with `console.error` on failure (AC 8)
Proof: run unit | ✓ barcode-renderer > createBarcodeContainer dimensions > rejects a width or height outside the numeric pattern
Proof: run unit | ✓ barcode-renderer > createBarcodeContainer dimensions > returns undefined and logs when encoding fails

### S3 - docs and gates

**C9** - Component-style README (60-120 lines) and the entry README use the new paths (AC 9)
Proof: `R=src/barcode/barcode-renderer/README.md && n=$(wc -l < $R) && test $n -ge 60 && test $n -le 120 && grep -q 'renderBarcodeSvg' $R && grep -q 'barcode-renderer' src/barcode/README.md && ! grep -n 'barcode/components' src/barcode/README.md`

**C10** - The full suite passes and `dist/lib` exposes `./barcode` (AC 10)
Proof: `NO_COLOR=1 npx ng test app --watch=false`
Proof: `node -e "if(!require('./dist/lib/package.json').exports['./barcode']) process.exit(1)" && grep -q renderBarcodeSvg dist/lib/fesm2022/decaf-ts-for-angular-barcode.mjs`

**C11** - The entry exports exactly the seven public names: no allowlist, pattern, range or option set is reachable from `public-api.ts`, and the allowlists are read-only (Verifier finding 1, a security regression of the move)
Proof: `! grep -rnE "export const (ALLOWED_|NUMERIC_|BOOLEAN_|COLOR_|ENUM_|FONT_|TEXT_|BARCODE_|SVG_NAMESPACE|MAX_BARCODE|DEFAULT_BARCODE_NUMERIC)" src/barcode/public-api.ts && ! grep -n "constants'" src/barcode/public-api.ts | grep -v "DEFAULT_BARCODE_OPTIONS\|BarcodeTypes"`
Proof: run unit | ✓ barcode-renderer > public surface > exports only the documented names
Proof: run unit | ✓ barcode-renderer > public surface > keeps the SVG allowlists read-only

**C12** - `validateBarcodeSvg` rejects each unsafe construct class by its own test: comment, processing instruction, CDATA, non-whitespace text, non-SVG-namespace element, wrong `xmlns`, more than one root (finding 2)
Proof: run unit | ✓ barcode-renderer > validateBarcodeSvg unsafe constructs

**C13** - No upstream test is dropped: the spec keeps at least 35 `it` declarations (finding 3)
Proof: `test "$(grep -cE '^\s*it(\.each)?\(' src/barcode/barcode-renderer/barcode-renderer.spec.ts)" -ge 35`

**C14** - Container dimension edges and `bcid` prototype keys (findings 4, 5): width `'99999px'` accepted, `'100000'`, `''` and `'10\n'` rejected before any encoding; `bcid` `'toString'`, `'constructor'`, `'__proto__'` rejected
Proof: run unit | ✓ barcode-renderer > createBarcodeContainer dimensions > accepts the five digit edge and rejects out of pattern values before encoding
Proof: run unit | ✓ barcode-renderer > renderBarcodeSvg argument validation > rejects prototype keys as symbology

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| public export set (7 names, no internals) | exactly the seven C11 | - |
| unsafe SVG construct classes (7) | comment C12 · processing instruction C12 · CDATA C12 · non-whitespace text C12 · non-SVG element C12 · wrong xmlns C12 · multiple roots C12 | - |
| public names (7) | renderBarcodeSvg C1 · validateBarcodeSvg C1 · createBarcodeContainer C1 · BarcodeTypes C1 · BarcodeType C1 · BarcodeRenderOptions C1 · DEFAULT_BARCODE_OPTIONS C1 | - |
| upstream test groups (10) | payload fuzzing C5 · parser PoCs C5 · parser fuzzing C5 · bounded options C5 · option fuzzing C5 · argument validation C5 · valid overrides C5 · validateBarcodeSvg C5 · createBarcodeContainer C5 · exclusion removed C5 | - |
| file split (4) | barcode-renderer.ts C3 · constants.ts C3 · types.ts C3 · interfaces.ts C3 | - |
| boundary examples (3) | 4096/4097 C6 · wrong-case bcid C6 · scale string/range C6 | - |
| spec exclusions (2) | angular.json C5 · tsconfig.spec.json C5 | - |

## Swept

- validation: C6 C7 C8 (the whole entry is validation)
- failure modes: C8 (encode failure returns undefined)
- idempotency: n/a - pure functions
- authorization: n/a - no caller identity
- concurrency: n/a - synchronous pure functions
- data lifecycle: n/a - no stored data
- dependency failure: C7 (no DOMParser fails closed)
- state transitions: n/a - stateless
- observability: C8 (console.error on failed container)

## Handoff

- **Settled mid-build:** none
- **Dispatched:** Verifier at HEAD 8bb2202 (diff 7f8ae5d..8bb2202)
- **Boundary:** C1-C10 closed at 8bb2202
- **Abandoned:** none
- **Walked:** n/a - no capture binds
