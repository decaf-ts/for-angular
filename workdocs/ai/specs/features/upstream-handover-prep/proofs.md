# upstream-handover-prep proofs

**HEAD**: d4df9377
**Tree**: dirty - README.md, workdocs/reports/coverage/.gitkeep
**Shell**: /bin/sh
**Result**: 21 pass, 0 fail

| Check | Proof | Result |
| --- | --- | --- |
| C1 | `node .specs/features/upstream-handover-prep/check-port.mjs new` | pass |
| C2 | `node .specs/features/upstream-handover-prep/check-port.mjs shared` | pass |
| C3 | `! grep -rnE "from '@jest/jest\.(fn/spyOn/mock/useFakeTimers)\(/jest-preset-angular" src tests --include=*.ts` | pass |
| C4 | `npm run storybook:build` | pass |
| C5 | `node -e "const a=require('fs').readFileSync('angular.json','utf8');process.exit(/\"for-angular\"\s*:/.test(a)&` | pass |
| C6 | `rm -rf dist/lib && npm run build:prod && test -f dist/lib/package.json` | pass |
| C7 | `rm -rf workdocs/reports/coverage workdocs/reports/junit && npm run coverage && test -d workdocs/reports/covera` | pass |
| C8 | `npm run docs && test -f docs/index.html` | pass |
| C9 | `npm run test:graph` | pass |
| C10 | `npm run lint` | pass |
| C11 | `node -e "const p=require('./package.json');const r={...p.devDependencies,...p.dependencies,...p.peerDependenci` | pass |
| C12 | `npm run test:all -- --include='src/lib/engine/visibility.spec.ts' --filter='C12'` | pass |
| C13 | `npm run test:all -- --include='src/lib/engine/visibility.spec.ts' --filter='C13'` | pass |
| C14 | `npm run test:all -- --include='src/lib/engine/visibility.spec.ts' --filter='C14'` | pass |
| C15 | `npm run test:all -- --include='../tests/visibility-contract/**/*.spec.ts'` | pass |
| C16 | `npm run test:all -- --include='../tests/{package,gantt,kanban,scrum,security-poc}/**/*.spec.ts'` | pass |
| C17 | `npx playwright test --config playwright.config.ts --reporter=line` | pass |
| C18 | `npm test && npm run build:lib && npm run build:app && npm run storybook:build && npm run lint` | pass |
| C19 | `test ! -d src/assets/i18n/pending` | pass |
| Build | `npm run build:lib` | pass |
| Build | `npm run build:app` | pass |

## Output

`node .specs/features/upstream-handover-prep/check-port.mjs new` - exit 0

```
ok 98
```

`node .specs/features/upstream-handover-prep/check-port.mjs shared` - exit 0

```
ok 153
```

`! grep -rnE "from '@jest/jest\.(fn/spyOn/mock/useFakeTimers)\(/jest-preset-angular" src tests --include=*.ts` - exit 0

```
(no output)
```

`npm run storybook:build` - exit 0

```

│  A "-" means calls of that hook overlapped, so their times include
│  other work.
│  To see how much CPU time that hook uses, run the build with `node
│  --cpu-prof`.

│  Learn more at ]8;;https://rolldown.rs/reference/InputOptions.checks#bundlertimingshttps://rolldown.rs/reference/InputOptions.checks#bun...]8;;

│
◇  Output directory:
│  /home/demerson/development/saaskit/angular/dist/storybook/for-angular
│
└  Storybook build completed successfully

Option "compodoc" is deprecated: Compodoc no longer runs. @storybook/angular-vite extracts Angular metadata in-process, so this option does nothing. Remove it from angular.json.
```

`node -e "const a=require('fs').readFileSync('angular.json','utf8');process.exit(/\"for-angular\"\s*:/.test(a)&` - exit 0

```
(no output)
```

`rm -rf dist/lib && npm run build:prod && test -f dist/lib/package.json` - exit 0

```

  CommonJS or AMD dependencies can cause optimization bailouts.
  For more information see: https://angular.dev/tools/cli/build#configuring-commonjs-dependencies


▲ [WARNING] Module 'elkjs/lib/elk.bundled.js' used by 'node_modules/@decaf-ts/as-graph/lib/esm/shared/graph/layout/GraphWorkflowLayout.js' is not ESM

  CommonJS or AMD dependencies can cause optimization bailouts.
  For more information see: https://angular.dev/tools/cli/build#configuring-commonjs-dependencies


▲ [WARNING] Module '@vercel/oidc' used by 'node_modules/@ai-sdk/gateway/dist/index.js' is not ESM

  CommonJS or AMD dependencies can cause optimization bailouts.
  For more information see: https://angular.dev/tools/cli/build#configuring-commonjs-dependencies
```

`rm -rf workdocs/reports/coverage workdocs/reports/junit && npm run coverage && test -d workdocs/reports/covera` - exit 0

```
stderr | src/lib/engine/contract/route-data-precedence-contract.spec.ts > route data — merged views and page inputs > does not bind page inputs for a route with a custom loader
WARN [2026-12-09T10:12:22.733Z] for-angular dcf-angular.modelBlockedOperations - Route model 'M' is not registered; its @BlockOperations were not applied to the route.

stderr | src/lib/engine/contract/route-data-precedence-contract.spec.ts > route data — merged views and page inputs > keeps the declared route path default and page.route override
WARN [2026-12-09T10:12:22.735Z] for-angular dcf-angular.modelBlockedOperations - Route model 'M' is not registered; its @BlockOperations were not applied to the route.
WARN [2026-12-09T10:12:22.735Z] for-angular dcf-angular.modelBlockedOperations - Route model 'M' is not registered; its @BlockOperations were not applied to the route.

stderr | src/app/handlers/StepsFormHandler.spec.ts > StepsFormHandler > handle > records the merged wizard submit payload and emits a handler-free notification event
NG0953: Unexpected emit for destroyed `OutputRef`. The owning directive/component is destroyed.

stderr | src/app/handlers/StepsFormHandler.spec.ts > StepsFormHandler > handle > records the merged wizard submit payload and emits a handler-free notification event
NG0953: Unexpected emit for destroyed `OutputRef`. The owning directive/component is destroyed.

stderr | src/stories/utils/story-meta.spec.ts
NG0912: Component ID generation collision detected. Components '_ComponentA' and '_ComponentB' with selector 'ng-component' generated the same component ID. To fix this, you can change the selector of one of those components or add an extra host attribute to force a different ID. Find more at https://v21.angular.dev/errors/NG0912
```

`npm run docs && test -f docs/index.html` - exit 0

```
2026-12-09T10:14:46.514Z - info - runCommand - Running command: npm
2026-12-09T10:14:49.027Z - info - npm remove better-docs taffydb --no-save --include=dev --legacy-peer-deps - 
removed 109 packages, and audited 1546 packages in 2s


2026-12-09T10:14:49.027Z - info - npm remove better-docs taffydb --no-save --include=dev --legacy-peer-deps - 299 packages are looking for funding

2026-12-09T10:14:49.027Z - info - npm remove better-docs taffydb --no-save --include=dev --legacy-peer-deps -   run `npm fund` for details

2026-12-09T10:14:49.029Z - info - npm remove better-docs taffydb --no-save --include=dev --legacy-peer-deps - 
found 0 vulnerabilities

2026-12-09T10:14:49.052Z - info - npm remove better-docs taffydb --no-save --include=dev --legacy-peer-deps - command exited code : 0
2026-12-09T10:14:49.052Z - info - npm remove better-docs taffydb --no-save --include=dev --legacy-peer-deps - npm remove better-docs taffydb --no-save --include=dev --legacy-peer-deps executed successfully: ran to completion
2026-12-09T10:14:49.136Z - info - Command - Scripts built successfully.
```

`npm run test:graph` - exit 0

```
      92 │   imports: [DcfIconComponent, DcfButtonComponent, TranslatePipe],
         ╵                               ~~~~~~~~~~~~~~~~~~


▲ [WARNING] NG8113: DcfCardComponent is not used within the template of DcfScrumBacklogComponent [plugin angular-compiler]

    src/scrum/components/scrum-backlog/scrum-backlog.component.ts:71:4:
      71 │     DcfCardComponent,
         ╵     ~~~~~~~~~~~~~~~~


(!) Your Vite config uses features that are unsupported by `configLoader: 'native'`, which is planned to become the default in a future major version of Vite:
  - ESM syntax in a file loaded as CommonJS (vitest.config.ts:1:1). Use a `.mjs` extension or set `"type": "module"` in the closest package.json
Set `VITE_CONFIG_NATIVE_IGNORE_WARNING=true` to suppress this warning.
Not implemented: navigation to another Document
```

`npm run lint` - exit 0

```
> @decaf-ts/for-angular@1.2.2 lint
> ng lint for-angular


Linting "for-angular"...

All files pass linting.
```

`node -e "const p=require('./package.json');const r={...p.devDependencies,...p.dependencies,...p.peerDependenci` - exit 0

```
(no output)
```

`npm run test:all -- --include='src/lib/engine/visibility.spec.ts' --filter='C12'` - exit 0

```
WARN [2026-12-09T10:16:43.714Z] for-angular dcf-angular._NgxRenderingEngine - Unmapped input properties for component DcfCrudFieldComponent2: hideSatisfied

stderr | src/lib/engine/visibility.spec.ts > Boolean hidden / includeHidden visibility contract > C12 (AD-024): @hideOn(CREATE) on UPDATE is created as read-only text, not an editable control; @hideOn(UPDATE) on UPDATE creates nothing
WARN [2026-12-09T10:16:43.753Z] for-angular dcf-angular._NgxRenderingEngine - Unmapped input properties for component DcfCrudFormComponent2: flexMode, hideSatisfied

stderr | src/lib/engine/visibility.spec.ts > Boolean hidden / includeHidden visibility contract > C12 (AD-024): @hideOn(CREATE) on UPDATE is created as read-only text, not an editable control; @hideOn(UPDATE) on UPDATE creates nothing
WARN [2026-12-09T10:16:43.768Z] for-angular dcf-angular._NgxRenderingEngine - Unmapped input properties for component DcfCrudFieldComponent2: hideSatisfied
WARN [2026-12-09T10:16:43.777Z] for-angular dcf-angular._NgxRenderingEngine - Unmapped input properties for component DcfCrudFieldComponent2: hideSatisfied
WARN [2026-12-09T10:16:43.783Z] for-angular dcf-angular._NgxRenderingEngine - Unmapped input properties for component DcfCrudFieldComponent2: hideSatisfied

stderr | src/lib/engine/visibility.spec.ts > Boolean hidden / includeHidden visibility contract > C12 (AD-024): @hideOn(CREATE) on UPDATE is created as read-only text, not an editable control; @hideOn(UPDATE) on UPDATE creates nothing
WARN [2026-12-09T10:16:43.806Z] for-angular dcf-angular._NgxRenderingEngine - Unmapped input properties for component DcfCrudFormComponent2: flexMode, hideSatisfied

stderr | src/lib/engine/visibility.spec.ts > Boolean hidden / includeHidden visibility contract > C12 (AD-024): @hideOn(CREATE) on UPDATE is created as read-only text, not an editable control; @hideOn(UPDATE) on UPDATE creates nothing
WARN [2026-12-09T10:16:43.820Z] for-angular dcf-angular._NgxRenderingEngine - Unmapped input properties for component DcfCrudFieldComponent2: hideSatisfied
```

`npm run test:all -- --include='src/lib/engine/visibility.spec.ts' --filter='C13'` - exit 0

```
  // Controls can also be enabled/disabled after creation:
  form.get('first')?.enable();
  form.get('last')?.disable();


stderr | src/lib/engine/visibility.spec.ts > Boolean hidden / includeHidden visibility contract > C13: hidden field with includeHidden: true is created with dcf-hidden, registered, validated and submitted (0 and false included), and skips render hook
WARN [2026-12-09T10:17:30.373Z] for-angular dcf-angular.getModelAndRepository - No Id property defined for model FalsyHiddenModel
ERROR [2026-12-09T10:17:30.374Z] for-angular dcf-angular.DcfRendererComponent2.submit - Error during create operation: No repository resolved for model FalsyHiddenModel
WARN [2026-12-09T10:17:30.385Z] for-angular dcf-angular._NgxRenderingEngine - Unmapped input properties for component DcfCrudFormComponent2: hideSatisfied

stderr | src/lib/engine/visibility.spec.ts > Boolean hidden / includeHidden visibility contract > C13: hidden field with includeHidden: true is created with dcf-hidden, registered, validated and submitted (0 and false included), and skips render hook
WARN [2026-12-09T10:17:30.399Z] for-angular dcf-angular._NgxRenderingEngine - Unmapped input properties for component DcfCrudFieldComponent2: hideSatisfied

stderr | src/lib/engine/visibility.spec.ts > Boolean hidden / includeHidden visibility contract > C13: hidden field with includeHidden: true is created with dcf-hidden, registered, validated and submitted (0 and false included), and skips render hook
WARN [2026-12-09T10:17:30.410Z] for-angular DcfCrudFormComponent2.submit - Form is invalid. Please correct the errors and try again. {"includedField":{"required":true}}
```

`npm run test:all -- --include='src/lib/engine/visibility.spec.ts' --filter='C14'` - exit 0

```
    src/lib/components/searchbar/searchbar.component.ts:92:30:
      92 │   imports: [DcfIconComponent, DcfButtonComponent, TranslatePipe],
         ╵                               ~~~~~~~~~~~~~~~~~~


▲ [WARNING] NG8113: DcfCardComponent is not used within the template of DcfScrumBacklogComponent [plugin angular-compiler]

    src/scrum/components/scrum-backlog/scrum-backlog.component.ts:71:4:
      71 │     DcfCardComponent,
         ╵     ~~~~~~~~~~~~~~~~


(!) Your Vite config uses features that are unsupported by `configLoader: 'native'`, which is planned to become the default in a future major version of Vite:
  - ESM syntax in a file loaded as CommonJS (vitest.config.ts:1:1). Use a `.mjs` extension or set `"type": "module"` in the closest package.json
Set `VITE_CONFIG_NATIVE_IGNORE_WARNING=true` to suppress this warning.
```

`npm run test:all -- --include='../tests/visibility-contract/**/*.spec.ts'` - exit 0

```

stderr | tests/visibility-contract/layout-template.visibility.spec.ts > ngx-decaf-layout visibility template binding (contract v2) > batch-create: hidden fields never truncate the row and later columns still render
WARN [2026-12-09T10:19:03.367Z] dcf-angular._NgxRenderingEngine - Unmapped input properties for component DcfIconComponent2: visibility, operation
WARN [2026-12-09T10:19:03.370Z] dcf-angular._NgxRenderingEngine - Unmapped input properties for component DcfIconComponent2: visibility, operation
WARN [2026-12-09T10:19:03.373Z] dcf-angular._NgxRenderingEngine - Unmapped input properties for component DcfIconComponent2: visibility, operation
WARN [2026-12-09T10:19:03.375Z] dcf-angular._NgxRenderingEngine - Unmapped input properties for component DcfIconComponent2: visibility, operation
WARN [2026-12-09T10:19:03.384Z] dcf-angular._NgxRenderingEngine - Unmapped input properties for component DcfIconComponent2: visibility, operation, includeHidden
WARN [2026-12-09T10:19:03.386Z] dcf-angular._NgxRenderingEngine - Unmapped input properties for component DcfIconComponent2: visibility, includeHidden, operation
WARN [2026-12-09T10:19:03.389Z] dcf-angular._NgxRenderingEngine - Unmapped input properties for component DcfIconComponent2: visibility, operation, includeHidden
WARN [2026-12-09T10:19:03.391Z] dcf-angular._NgxRenderingEngine - Unmapped input properties for component DcfIconComponent2: visibility, operation, includeHidden
WARN [2026-12-09T10:19:03.393Z] dcf-angular._NgxRenderingEngine - Unmapped input properties for component DcfIconComponent2: visibility, includeHidden, operation
WARN [2026-12-09T10:19:03.395Z] dcf-angular._NgxRenderingEngine - Unmapped input properties for component DcfIconComponent2: visibility, operation, includeHidden

stderr | tests/visibility-contract/contract-fixture.visibility.spec.ts > propsMapperFn.hidden resolves exactly once (contract v2) > does not re-invoke the authored mapper on repeated change detection
WARN [2026-12-09T10:19:03.566Z] for-angular dcf-angular._NgxRenderingEngine - Unmapped input properties for component DcfIconComponent2: visibility, hidden, includeHidden, operation
```

`npm run test:all -- --include='../tests/{package,gantt,kanban,scrum,security-poc}/**/*.spec.ts'` - exit 0

```
    at pollDomTrigger (file:///home/demerson/development/saaskit/angular/node_modules/@angular/core/fesm2022/_debug_node-chunk.mjs:10585:21)
    at file:///home/demerson/development/saaskit/angular/node_modules/@angular/core/fesm2022/_debug_node-chunk.mjs:4415:27
    at AfterRenderImpl.maybeTrace (file:///home/demerson/development/saaskit/angular/node_modules/@angular/core/fesm2022/_debug_node-chunk.mjs:4472:75)
    at file:///home/demerson/development/saaskit/angular/node_modules/@angular/core/fesm2022/_debug_node-chunk.mjs:4413:78
ERROR ReferenceError: IntersectionObserver is not defined
    at createIntersectionObserver (file:///home/demerson/development/saaskit/angular/node_modules/@angular/core/fesm2022/_debug_node-chunk.mjs:2118:3)
    at file:///home/demerson/development/saaskit/angular/node_modules/@angular/core/fesm2022/_debug_node-chunk.mjs:10536:100
    at NoopNgZone.runOutsideAngular (file:///home/demerson/development/saaskit/angular/node_modules/@angular/core/fesm2022/_effect-chunk2.mjs:2618:12)
    at file:///home/demerson/development/saaskit/angular/node_modules/@angular/core/fesm2022/_debug_node-chunk.mjs:10536:76
    at onViewport (file:///home/demerson/development/saaskit/angular/node_modules/@angular/core/fesm2022/_debug_node-chunk.mjs:2131:17)
    at onViewportWrapper (file:///home/demerson/development/saaskit/angular/node_modules/@angular/core/fesm2022/_debug_node-chunk.mjs:10536:10)
    at pollDomTrigger (file:///home/demerson/development/saaskit/angular/node_modules/@angular/core/fesm2022/_debug_node-chunk.mjs:10585:21)
    at file:///home/demerson/development/saaskit/angular/node_modules/@angular/core/fesm2022/_debug_node-chunk.mjs:4415:27
    at AfterRenderImpl.maybeTrace (file:///home/demerson/development/saaskit/angular/node_modules/@angular/core/fesm2022/_debug_node-chunk.mjs:4472:75)
    at file:///home/demerson/development/saaskit/angular/node_modules/@angular/core/fesm2022/_debug_node-chunk.mjs:4413:78
```

`npx playwright test --config playwright.config.ts --reporter=line` - exit 0

```
[WebServer] 
[WebServer] ▲ [WARNING] NG8113: DcfButtonComponent is not used within the template of DcfSearchbarComponent [plugin angular-compiler]
[WebServer] 
[WebServer]     src/lib/components/searchbar/searchbar.component.ts:92:30:
[WebServer]       92 │   imports: [DcfIconComponent, DcfButtonComponent, TranslatePipe],
[WebServer]          ╵                               ~~~~~~~~~~~~~~~~~~
[WebServer] 
[WebServer] 
[WebServer] ▲ [WARNING] NG8113: DcfCardComponent is not used within the template of DcfScrumBacklogComponent [plugin angular-compiler]
[WebServer] 
[WebServer]     src/scrum/components/scrum-backlog/scrum-backlog.component.ts:71:4:
[WebServer]       71 │     DcfCardComponent,
[WebServer]          ╵     ~~~~~~~~~~~~~~~~
[WebServer] 
[WebServer]
```

`npm test && npm run build:lib && npm run build:app && npm run storybook:build && npm run lint` - exit 0

```


▲ [WARNING] Module 'elkjs/lib/elk.bundled.js' used by 'node_modules/@decaf-ts/as-graph/lib/esm/shared/graph/layout/GraphWorkflowLayout.js' is not ESM

  CommonJS or AMD dependencies can cause optimization bailouts.
  For more information see: https://angular.dev/tools/cli/build#configuring-commonjs-dependencies


▲ [WARNING] Module '@vercel/oidc' used by 'node_modules/@ai-sdk/gateway/dist/index.js' is not ESM

  CommonJS or AMD dependencies can cause optimization bailouts.
  For more information see: https://angular.dev/tools/cli/build#configuring-commonjs-dependencies


Option "compodoc" is deprecated: Compodoc no longer runs. @storybook/angular-vite extracts Angular metadata in-process, so this option does nothing. Remove it from angular.json.
```

`test ! -d src/assets/i18n/pending` - exit 0

```
(no output)
```
