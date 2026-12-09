# Migration Phase 2 - Structural Engine Directives and Event Handlers checks

Profile: light
Plan: .specs/features/migration-phase-2/plan.md

## Checks

Grouped by the spec's slices; numbering runs across the whole feature.

### S1 - Event Handling Bridge · 2 files · 6 KB · ~2k tokens

**C1** - Extends DecafEventHandler from @decaf-ts/ui-decorators (AC 1)
Proof: `npx ng test app --no-watch -t "extends DecafEventHandler from ui-decorators"`

**C2** - Dispatches custom events via handle without throwing errors (AC 2)
Proof: `npx ng test app --no-watch -t "dispatches custom events via handle"`

**C3** - Resolves lifecycle hooks with logged execution (AC 3)
Proof: `npx ng test app --no-watch -t "resolves lifecycle hooks and CRUD operations"`

**C4** - Returns current fluent instance on from call (AC 4)
Proof: `npx ng test app --no-watch -t "returns current fluent instance on from call"`

**C5** - Exports NgxEventHandler from src/lib/engine/index.ts (AC 5)
Proof: `npx ng test app --no-watch -t "exports NgxEventHandler from engine barrel"`

### S2 - Container & Layout Directive Base · 2 files · 12 KB · ~3k tokens

**C6** - Extends NgxBaseDirective (AC 6)
Proof: `npx ng test app --no-watch -t "extends NgxBaseDirective"`

**C7** - Declares signal inputs for page, pages, and parentForm (AC 7)
Proof: `npx ng test app --no-watch -t "declares signal inputs for pagination and parent form"`

**C8** - Computes activePage and activeIndex upon page transition (AC 8)
Proof: `npx ng test app --no-watch -t "computes activePage and activeIndex on page transition"`

**C9** - Computes child layout matrices when children input updates (AC 9)
Proof: `npx ng test app --no-watch -t "updates layout matrix when children change"`

**C10** - Exports NgxParentComponentDirective from src/lib/directives/index.ts (AC 10)
Proof: `npx ng test app --no-watch -t "exports NgxParentComponentDirective from directives barrel"`

### S3 - Dynamic Renderable Directive Base · 2 files · 10 KB · ~3k tokens

**C11** - Extends NgxBaseDirective and implements IRenderedModel (AC 11)
Proof: `npx ng test app --no-watch -t "extends NgxBaseDirective and implements IRenderedModel"`

**C12** - Attaches to ViewContainerRef and coordinates dynamic component creation with NgxRenderingEngine (AC 12)
Proof: `npx ng test app --no-watch -t "coordinates dynamic component creation via NgxRenderingEngine"`

**C13** - Destroys dynamic instance and unsubscribes from listeners on ngOnDestroy (AC 13)
Proof: `npx ng test app --no-watch -t "cleans up dynamic component instance on destroy"`

**C14** - Forwards matching input properties from globals signal to dynamic component (AC 14)
Proof: `npx ng test app --no-watch -t "forwards matching global properties to dynamic instance"`

**C15** - Exports NgxRenderableComponentDirective from src/lib/directives/index.ts (AC 15)
Proof: `npx ng test app --no-watch -t "exports NgxRenderableComponentDirective from directives barrel"`

### S4 - Reactive Form Directive Base & Form Service Integration · 4 files · 22 KB · ~5k tokens

**C16** - Extends NgxParentComponentDirective and implements IFormElement (AC 16)
Proof: `npx ng test app --no-watch -t "extends NgxParentComponentDirective and implements IFormElement"`

**C17** - Injects NgxFormService and constructs FormGroup or FormArray from bound model (AC 17)
Proof: `npx ng test app --no-watch -t "constructs reactive FormGroup from bound model"`

**C18** - Validates form controls and emits CRUD event on submission (AC 18)
Proof: `npx ng test app --no-watch -t "validates controls and emits CRUD event on submit"`

**C19** - Computes action button configurations and roles (AC 19)
Proof: `npx ng test app --no-watch -t "computes action button roles and disabled states"`

**C20** - Does not contain commented dead code for getParentEl in NgxFormService.ts (AC 20)
Proof: `npx ng test app --no-watch -t "does not contain commented getParentEl code in NgxFormService"`

**C21** - Exports NgxFormDirective from src/lib/directives/index.ts (AC 21)
Proof: `npx ng test app --no-watch -t "exports NgxFormDirective from directives barrel"`

**C22** - Exports Phase 2 engine and directive symbols in src/lib/public-apis.ts (AC 22)
Proof: `npx ng test app --no-watch -t "re-exports Phase 2 symbols from public-apis barrel"`

**C23** - Full validation pipeline exits with code 0 (AC 23)
Proof: `npx tsc -p tsconfig.lib.json --noEmit && npx ng test app --no-watch -t "Phase 2 Quality Gate"`

## Coverage

| Set (size)                                        | Member -> proof                                                               | Unproven |
| ------------------------------------------------- | ----------------------------------------------------------------------------- | -------- |
| `NgxEventHandler` lifecycle methods (4)           | handle C2 · CRUD operations C3 · fluent from C4 · barrel export C5            | -        |
| `NgxParentComponentDirective` state mutations (3) | signal inputs C7 · page transition C8 · children update C9                    | -        |
| `NgxRenderableComponentDirective` lifecycle (3)   | creation C12 · destroy cleanup C13 · globals propagation C14                  | -        |
| `NgxFormDirective` form operations (3)            | formGroup initialization C17 · submission & validation C18 · button roles C19 | -        |
| Codebase maintenance & cleanup (2)                | getParentEl removal C20 · public-apis re-export C22                           | -        |
| Phase 2 barrel exports (3)                        | engine barrel C5 · directives barrel C10, C15, C21 · public barrel C22        | -        |

- Claims naming a component, class, or directive property: C1, C5, C6, C7, C10, C11, C15, C16, C20, C21, C22 - each has a proof asserting the symbol definition
- No other check claims more than the single case its proof exercises

## Swept

Where each unwritten requirement landed. All nine, one line each, every time.

- validation: C17, C18
- failure modes: C2, C13, C18
- idempotency: existing - directive event bindings and reactive form group generation
- authorization: n/a - client-side reactive form management and event handling
- concurrency: n/a - synchronous template evaluation and single-threaded JavaScript execution
- data lifecycle: C13, C17
- external-dependency failure: C2, C18
- state transitions: C3, C8, C9, C18, C19
- observability: C2, C3

## Handoff

Total size estimate across all 4 slices:

- S1 = 6 KB (~2k tokens)
- S2 = 12 KB (~3k tokens)
- S3 = 10 KB (~3k tokens)
- S4 = 22 KB (~5k tokens)
- Total running estimate = ~13k tokens, well under the 150k budget -> one builder.
