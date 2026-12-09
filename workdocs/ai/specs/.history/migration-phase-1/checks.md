# Migration Phase 1 - Basic Infrastructure, Pipes, and Auxiliary Directives checks

Profile: light
Plan: .specs/features/migration-phase-1/plan.md

## Checks

Grouped by the spec's slices; numbering runs across the whole feature.

### S1 - Text Transformation and Translation Pipes · 5 files · 8 KB · ~2k tokens

**C1** - Strips all HTML tags matching regex before evaluating string boundary limit (AC 1)
Proof: `npx ng test app --no-watch -t "strips all HTML tags"`

**C2** - Truncates output to limit characters and appends trail when length exceeds limit (AC 2)
Proof: `npx ng test app --no-watch -t "truncates output at limit and appends trail"`

**C3** - Returns sanitized string without trail when string length is less than or equal to limit (AC 3)
Proof: `npx ng test app --no-watch -t "returns sanitized string without trail when under limit"`

**C4** - Returns empty string when input value is null, undefined, or empty (AC 4)
Proof: `npx ng test app --no-watch -t "returns empty string when input is null or undefined"`

**C5** - Declares standalone true and pipe name truncate (AC 5)
Proof: `npx ng test app --no-watch -t "declares standalone true and name truncate"`

**C6** - Returns raw translation key string unmodified while I18nLoader.enabled evaluates to false (AC 6)
Proof: `npx ng test app --no-watch -t "returns raw key when I18nLoader is disabled"`

**C7** - Delegates to TranslateService.instant and returns translated string when enabled (AC 7)
Proof: `npx ng test app --no-watch -t "delegates to TranslateService.instant when enabled"`

**C8** - Returns input value unchanged when translation key is null, undefined, or empty (AC 8)
Proof: `npx ng test app --no-watch -t "returns input value unchanged when key is empty or null"`

**C9** - Declares standalone true, pure false, and pipe name translate (AC 9)
Proof: `npx ng test app --no-watch -t "declares standalone true, pure false and name translate"`

### S2 - SVG Inlining and Tooltip Directives · 5 files · 16 KB · ~4k tokens

**C10** - Binds to selector [ngx-decaf-svg] using an input signal (AC 10)
Proof: `npx ng test app --no-watch -t "binds to selector ngx-decaf-svg via input signal"`

**C11** - Calls NgxMediaService.loadSvgObserver on init with non-empty path or host src attribute (AC 11)
Proof: `npx ng test app --no-watch -t "calls loadSvgObserver with resolved path on init"`

**C12** - Does not invoke NgxMediaService.loadSvgObserver when path and host src are empty (AC 12)
Proof: `npx ng test app --no-watch -t "does not call loadSvgObserver when path is empty"`

**C13** - Binds to selector [ngx-decaf-tooltip] using an input signal (AC 13)
Proof: `npx ng test app --no-watch -t "binds to selector ngx-decaf-tooltip via input signal"`

**C14** - Truncates host inner content using DecafTruncatePipe when truncate is enabled (AC 14)
Proof: `npx ng test app --no-watch -t "truncates host inner content when truncate is enabled"`

**C15** - Appends child span element with dcf-tooltip and position class (AC 15)
Proof: `npx ng test app --no-watch -t "appends tooltip span element with position class"`

**C16** - Defaults position to bottom when options input is a string primitive (AC 16)
Proof: `npx ng test app --no-watch -t "defaults position to bottom for string options"`

**C17** - Adds CSS class dcf-tooltip-parent to host element when tooltip is created (AC 17)
Proof: `npx ng test app --no-watch -t "adds dcf-tooltip-parent class to host element"`

**C18** - Does not append tooltip span when options text is empty or whitespace (AC 18)
Proof: `npx ng test app --no-watch -t "does not append tooltip span when text is empty"`

### S3 - Synthetic Model Data Repository · 3 files · 12 KB · ~3k tokens

**C19** - Extends LoggedClass and records model constructor reference (AC 19)
Proof: `npx ng test app --no-watch -t "extends LoggedClass and stores model constructor"`

**C20** - Resolves model constructor with Model.get and primary key with Model.pk on initialize (AC 20)
Proof: `npx ng test app --no-watch -t "resolves model constructor and primary key metadata"`

**C21** - Throws InternalError matching Cannot find model when unregistered model is accessed (AC 21)
Proof: `npx ng test app --no-watch -t "throws InternalError when model is not registered"`

**C22** - Returns array of requested limit N synthetic instances populated with fake data (AC 22)
Proof: `npx ng test app --no-watch -t "generates requested limit of synthetic model instances"`

**C23** - Executes custom function from propFnMapper for specified property (AC 23)
Proof: `npx ng test app --no-watch -t "applies custom generator function from propFnMapper"`

### S4 - Library Export Barrels and Quality Gate · 4 files · 3 KB · ~1k tokens

**C24** - Exports DecafTruncatePipe and DecafTranslatePipe from src/lib/pipes/index.ts (AC 24)
Proof: `npx ng test app --no-watch -t "exports truncate and translate pipes from pipes barrel"`

**C25** - Exports NgxSvgDirective and DecafTooltipDirective from src/lib/directives/index.ts (AC 25)
Proof: `npx ng test app --no-watch -t "exports svg and tooltip directives from directives barrel"`

**C26** - Exports DecafFakerRepository and getFakerData from src/lib/utils/index.ts (AC 26)
Proof: `npx ng test app --no-watch -t "exports DecafFakerRepository from utils barrel"`

**C27** - Re-exports pipes, directives, and utils barrels from src/lib/public-apis.ts (AC 27)
Proof: `npx ng test app --no-watch -t "re-exports Phase 1 modules from public-apis barrel"`

**C28** - Full typecheck, lint, and test validation pipeline exits with code 0 (AC 28)
Proof: `npx tsc -p tsconfig.lib.json --noEmit && npx ng test app --no-watch -t "Phase 1 Quality Gate"`

## Coverage

| Set (size)                                       | Member -> proof                                                            | Unproven |
| ------------------------------------------------ | -------------------------------------------------------------------------- | -------- |
| `truncate` pipe edge cases (4)                   | HTML tags stripped C1 · limit exceeded C2 · under limit C3 · null/empty C4 | -        |
| `translate` pipe modes (3)                       | report mode disabled C6 · active translation C7 · null/empty key C8        | -        |
| `[ngx-decaf-svg]` path resolution (2)            | valid path or src C11 · missing path and src C12                           | -        |
| `[ngx-decaf-tooltip]` option types (3)           | object config with truncate C14 · string primitive C16 · empty text C18    | -        |
| `DecafFakerRepository` initialization states (2) | registered model C20 · unregistered model C21                              | -        |
| Phase 1 barrel exports (3)                       | pipes barrel C24 · directives barrel C25 · utils barrel C26                | -        |

- Claims naming a component, pipe, or directive property: C5, C9, C10, C13, C19, C24, C25, C26, C27 - each has a proof asserting the symbol definition
- No other check claims more than the single case its proof exercises

## Swept

Where each unwritten requirement landed. All nine, one line each, every time.

- validation: C1, C4, C8, C12, C18
- failure modes: C4, C8, C21
- idempotency: existing - pipes and directives are stateless or bind to idempotent DOM mutations
- authorization: n/a - client-side presentation utilities with no access control constraints
- concurrency: n/a - synchronous template evaluation and single-threaded JavaScript execution
- data lifecycle: n/a - in-memory pipes, directives and transient mock generators with no persistence
- dependency failure: C21
- state transitions: C6, C7, C14, C15, C17
- observability: C19

## Handoff

Total size estimate across all 4 slices:

- S1 = 8 KB (~2k tokens)
- S2 = 16 KB (~4k tokens)
- S3 = 12 KB (~3k tokens)
- S4 = 3 KB (~1k tokens)
- Total running estimate = ~10k tokens, well under the 150k budget -> one builder.
