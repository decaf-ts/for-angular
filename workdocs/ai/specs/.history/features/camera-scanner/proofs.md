# camera-scanner proofs

**HEAD**: b9d5c057
**Tree**: dirty - package.json, src/assets/core.css, workdocs/ai/specs/features/camera-scanner/
**Shell**: /bin/sh
**Result**: 41 pass, 0 fail

| Check | Proof | Result |
| --- | --- | --- |
| C1 | `run unit / ✓ [C1]` | pass |
| C2 | `run unit / ✓ [C2]` | pass |
| C3 | `run unit / ✓ [C3]` | pass |
| C4 | `run unit / ✓ [C4]` | pass |
| C5 | `run unit / ✓ [C5]` | pass |
| C6 | `run unit / ✓ [C6]` | pass |
| C7 | `run unit / ✓ [C7]` | pass |
| C8 | `run unit / ✓ [C8]` | pass |
| C9 | `run unit / ✓ [C9]` | pass |
| C10 | `run unit / ✓ [C10]` | pass |
| C11 | `run unit / ✓ [C11]` | pass |
| C12 | `run unit / ✓ [C12]` | pass |
| C13 | `run unit / ✓ [C13]` | pass |
| C14 | `run unit / ✓ [C14]` | pass |
| C15 | `run unit / ✓ [C15]` | pass |
| C16 | `run unit / ✓ [C16]` | pass |
| C17 | `run unit / ✓ [C17]` | pass |
| C18 | `run unit / ✓ [C18]` | pass |
| C19 | `run unit / ✓ [C19]` | pass |
| C20 | `run unit / ✓ [C20]` | pass |
| C21 | `run unit / ✓ [C21]` | pass |
| C22 | `run unit / ✓ [C22]` | pass |
| C23 | `run unit / ✓ [C23]` | pass |
| C24 | `run unit / ✓ [C24]` | pass |
| C25 | `run unit / ✓ [C25]` | pass |
| C26 | `run unit / ✓ [C26]` | pass |
| C27 | `run unit / ✓ [C27]` | pass |
| C28 | `run unit / ✓ [C28]` | pass |
| C29 | `run unit / ✓ [C29]` | pass |
| C30 | `run unit / ✓ [C30]` | pass |
| C31 | `run unit / ✓ [C31]` | pass |
| C32 | `run unit / ✓ [C32]` | pass |
| C33 | `run unit / ✓ [C33]` | pass |
| C37 | `run unit / ✓ [C37]` | pass |
| C38 | `run unit / ✓ [C38]` | pass |
| C39 | `run unit / ✓ [C39]` | pass |
| C34 | `npm run build:lib && test -f dist/lib/fesm2022/decaf-ts-for-angular-camera.mjs && test -f dist/lib/fesm2022/de` | pass |
| C35 | `node -e "const p=require('./package.json');for(const n of ['@zxing/ngx-scanner','@zxing/library','@zxing/brows` | pass |
| C36 | `for d in camera scanner; do test -f src/$d/*/theme.ts -o -f src/$d/theme.ts // exit 1; ls src/$d/README.md src` | pass |
| Build | `npm run build:lib` | pass |
| Build | `npm run lint` | pass |

## Output

`Run unit` - exit 0

```
         ╵                               ~~~~~~~~~~~~~~~~~~


▲ [WARNING] NG8113: DcfCardComponent is not used within the template of DcfScrumBacklogComponent [plugin angular-compiler]

    src/scrum/components/scrum-backlog/scrum-backlog.component.ts:71:4:
      71 │     DcfCardComponent,
         ╵     ~~~~~~~~~~~~~~~~


(!) Your Vite config uses features that are unsupported by `configLoader: 'native'`, which is planned to become the default in a future major version of Vite:
  - ESM syntax in a file loaded as CommonJS (vitest.config.ts:1:1). Use a `.mjs` extension or set `"type": "module"` in the closest package.json
Set `VITE_CONFIG_NATIVE_IGNORE_WARNING=true` to suppress this warning.
Warning: A vi.mock("@zxing/ngx-scanner") call in "/home/demerson/development/saaskit/angular/src/scanner/scanner/scanner.component.spec.ts" is not at the top level of the module. Although it appears nested, it will be hoisted and executed before any tests run. Move it to the top level to reflect its actual execution order. This will become an error in a future version.
See: https://vitest.dev/guide/mocking/modules#how-it-works
```

`npm run build:lib && test -f dist/lib/fesm2022/decaf-ts-for-angular-camera.mjs && test -f dist/lib/fesm2022/de` - exit 0

```
- Compiling with Angular sources in full compilation mode.
✔ Compiling with Angular sources in full compilation mode.
- Writing FESM and DTS bundles
✔ Writing FESM and DTS bundles
✔ Built @decaf-ts/for-angular/kanban
- Compiling with Angular sources in full compilation mode.
✔ Compiling with Angular sources in full compilation mode.
- Writing FESM and DTS bundles
✔ Writing FESM and DTS bundles
✔ Built @decaf-ts/for-angular/scrum
- Compiling with Angular sources in full compilation mode.
✔ Compiling with Angular sources in full compilation mode.
- Writing FESM and DTS bundles
✔ Writing FESM and DTS bundles
✔ Built @decaf-ts/for-angular/storyboard
```

`node -e "const p=require('./package.json');for(const n of ['@zxing/ngx-scanner','@zxing/library','@zxing/brows` - exit 0

```
(no output)
```

`for d in camera scanner; do test -f src/$d/*/theme.ts -o -f src/$d/theme.ts // exit 1; ls src/$d/README.md src` - exit 0

```
(no output)
```
