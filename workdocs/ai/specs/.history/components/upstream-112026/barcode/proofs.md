# ../components/upstream-112026/barcode proofs

**HEAD**: 629160f
**Tree**: clean
**Shell**: /bin/sh
**Result**: 35 pass, 0 fail

| Check | Proof | Result |
| --- | --- | --- |
| C1 | `for n in renderBarcodeSvg validateBarcodeSvg createBarcodeContainer BarcodeTypes BarcodeType BarcodeRenderOpti` | pass |
| C2 | `test "$(ls src/barcode/barcode-renderer / LC_ALL=C sort / tr '\n' ' ')" = "README.md barcode-renderer.spec.ts ` | pass |
| C3 | `D=src/barcode/barcode-renderer && grep -q 'export const BarcodeTypes' $D/constants.ts && grep -q 'export const` | pass |
| C4 | `! grep -rnE "from '(\.\./)+lib/from '\.\./\.\./\.\./" src/barcode && test "$(grep -c '@description' src/barcod` | pass |
| C5 | `run unit / ✓ barcode-renderer > renderBarcodeSvg payload fuzzing` | pass |
| C5 | `run unit / ✓ barcode-renderer > validateBarcodeSvg parser-differential PoCs (SAA-1501)` | pass |
| C5 | `run unit / ✓ barcode-renderer > renderBarcodeSvg parser-differential fuzzing (SAA-1501)` | pass |
| C5 | `run unit / ✓ barcode-renderer > bounded options and payload length (F-3)` | pass |
| C5 | `run unit / ✓ barcode-renderer > renderBarcodeSvg option fuzzing` | pass |
| C5 | `run unit / ✓ barcode-renderer > renderBarcodeSvg argument validation` | pass |
| C5 | `run unit / ✓ barcode-renderer > renderBarcodeSvg valid overrides` | pass |
| C5 | `run unit / ✓ barcode-renderer > validateBarcodeSvg` | pass |
| C5 | `run unit / ✓ barcode-renderer > createBarcodeContainer` | pass |
| C5 | `S=src/barcode/barcode-renderer/barcode-renderer.spec.ts && ! grep -n 'jest\.' $S && test "$(grep -cE '^\s*it(\` | pass |
| C6 | `run unit / ✓ barcode-renderer > renderBarcodeSvg boundary examples` | pass |
| C6 | `run unit / ✓ barcode-renderer > renderBarcodeSvg boundary examples > accepts a 4096 character payload and reje` | pass |
| C6 | `run unit / ✓ barcode-renderer > renderBarcodeSvg boundary examples > rejects a wrong-case symbology` | pass |
| C6 | `run unit / ✓ barcode-renderer > renderBarcodeSvg boundary examples > coerces a numeric string within the scale` | pass |
| C7 | `run unit / ✓ barcode-renderer > validateBarcodeSvg fails closed > throws when DOMParser is unavailable` | pass |
| C8 | `run unit / ✓ barcode-renderer > createBarcodeContainer dimensions > rejects a width or height outside the nume` | pass |
| C8 | `run unit / ✓ barcode-renderer > createBarcodeContainer dimensions > returns undefined and logs when encoding f` | pass |
| C9 | `R=src/barcode/barcode-renderer/README.md && n=$(wc -l < $R) && test $n -ge 60 && test $n -le 120 && grep -q 'r` | pass |
| C10 | `NO_COLOR=1 npx ng test app --watch=false` | pass |
| C10 | `node -e "if(!require('./dist/lib/package.json').exports['./barcode']) process.exit(1)" && grep -q renderBarcod` | pass |
| C11 | `! grep -rnE "export const (ALLOWED_/NUMERIC_/BOOLEAN_/COLOR_/ENUM_/FONT_/TEXT_/BARCODE_/SVG_NAMESPACE/MAX_BARC` | pass |
| C11 | `run unit / ✓ barcode-renderer > public surface > exports only the documented names` | pass |
| C11 | `run unit / ✓ barcode-renderer > public surface > keeps the SVG allowlists read-only` | pass |
| C12 | `run unit / ✓ barcode-renderer > validateBarcodeSvg unsafe constructs` | pass |
| C13 | `test "$(grep -cE '^\s*it(\.each)?\(' src/barcode/barcode-renderer/barcode-renderer.spec.ts)" -ge 35` | pass |
| C14 | `run unit / ✓ barcode-renderer > createBarcodeContainer dimensions > accepts the five digit edge and rejects ou` | pass |
| C14 | `run unit / ✓ barcode-renderer > renderBarcodeSvg argument validation > rejects prototype keys as symbology` | pass |
| Build | `npx tsc -p tsconfig.spec.json --noEmit` | pass |
| Build | `npm run lint` | pass |
| Build | `npm run build:lib` | pass |
| Build | `npm run storybook:build` | pass |

## Output

`Run unit` - exit 0

```
   Duration  1.20s (transform 59ms, setup 180ms, import 70ms, tests 594ms, environment 255ms)

The 'buildTarget' is configured to use '@angular-builders/custom-esbuild:application', which is not supported. The 'unit-test' builder is designed to work with '@angular/build:application' or '@angular/build:ng-packagr'. Unexpected behavior or build failures may occur.
▲ [WARNING] NG8113: DcfCardComponent is not used within the template of DashboardPage [plugin angular-compiler]

    src/app/pages/dashboard/dashboard.page.ts:19:24:
      19 │   imports: [IonContent, DcfCardComponent, DcfCardTitleComponent, D...
         ╵                         ~~~~~~~~~~~~~~~~


▲ [WARNING] NG8113: DcfCardComponent is not used within the template of DcfLayoutComponent [plugin angular-compiler]

    src/lib/components/layout/layout.component.ts:45:4:
      45 │     DcfCardComponent,
         ╵     ~~~~~~~~~~~~~~~~
```

`for n in renderBarcodeSvg validateBarcodeSvg createBarcodeContainer BarcodeTypes BarcodeType BarcodeRenderOpti` - exit 0

```
(no output)
```

`test "$(ls src/barcode/barcode-renderer / LC_ALL=C sort / tr '\n' ' ')" = "README.md barcode-renderer.spec.ts ` - exit 0

```
(no output)
```

`D=src/barcode/barcode-renderer && grep -q 'export const BarcodeTypes' $D/constants.ts && grep -q 'export const` - exit 0

```
(no output)
```

`! grep -rnE "from '(\.\./)+lib/from '\.\./\.\./\.\./" src/barcode && test "$(grep -c '@description' src/barcod` - exit 0

```
(no output)
```

`S=src/barcode/barcode-renderer/barcode-renderer.spec.ts && ! grep -n 'jest\.' $S && test "$(grep -cE '^\s*it(\` - exit 0

```
(no output)
```

`R=src/barcode/barcode-renderer/README.md && n=$(wc -l < $R) && test $n -ge 60 && test $n -le 120 && grep -q 'r` - exit 0

```
(no output)
```

`NO_COLOR=1 npx ng test app --watch=false` - exit 0

```
Could not parse CSS stylesheet
Could not parse CSS stylesheet
Could not parse CSS stylesheet
Could not parse CSS stylesheet
Could not parse CSS stylesheet
Could not parse CSS stylesheet
Could not parse CSS stylesheet
Could not parse CSS stylesheet
Could not parse CSS stylesheet
Could not parse CSS stylesheet
Could not parse CSS stylesheet
Could not parse CSS stylesheet
Could not parse CSS stylesheet
Could not parse CSS stylesheet
Could not parse CSS stylesheet
```

`node -e "if(!require('./dist/lib/package.json').exports['./barcode']) process.exit(1)" && grep -q renderBarcod` - exit 0

```
(no output)
```

`! grep -rnE "export const (ALLOWED_/NUMERIC_/BOOLEAN_/COLOR_/ENUM_/FONT_/TEXT_/BARCODE_/SVG_NAMESPACE/MAX_BARC` - exit 0

```
(no output)
```

`test "$(grep -cE '^\s*it(\.each)?\(' src/barcode/barcode-renderer/barcode-renderer.spec.ts)" -ge 35` - exit 0

```
(no output)
```
