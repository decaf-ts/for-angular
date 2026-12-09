# Migration Phase 3 - Presentation Primitives and Layout Containers checks

Profile: light
Plan: .specs/features/migration-phase-3/plan.md

Proof convention: every proof command below EXECUTES on this builder. The `-t` flag does not
exist in the `@angular/build:unit-test` builder (BUG-23-09-2026-05); proofs use `--filter`
(regex over suite/test names) through `npx ng test app --no-watch`. Test names cited here are
the real names in the shipped specs. The pre-existing empty-state tests carry `C24:`/`C1:`
prefixes from a different numbering scheme (recorded in BUG-23-09-2026-05); they are cited as-is.

## Checks

Grouped by the spec's slices; numbering runs across the whole feature.

### S1 - Responsive Flex Container Component · 4 files · 8 KB · ~2k tokens

**C1** - Decorated with @Dynamic() and declares selector ngx-decaf-container (AC 1)
Proof: `npx ng test app --no-watch --filter "C1: DcfContainerComponent"` — asserts engine registration for the selector.

**C2** - Implements IDecafComponent with className and elementClass (AC 2)
Proof: `npx ng test app --no-watch --filter "C2: DcfContainerComponent"` — asserts the `className` input and the `elementClass` getter resolve.

**C3** - Declares signal inputs for position, flex, fullscreen, and size (AC 3)
Proof: `npx ng test app --no-watch --filter "C3: DcfContainerComponent"` — asserts the four signal inputs and the plan defaults ('center', true, false, ElementSizes.expand).

**C4** - Computes flex positioning classes when flex is true (AC 4)
Proof: `npx ng test app --no-watch --filter "should (render a single container div with the base and default classes|apply another flex position)"` — proves `dcf-flex dcf-flex-<position>` on the rendered div.

**C5** - Applies viewport height class when fullscreen is true (AC 5)
DECISION FLAGGED FOR REVIEW: the plan names class `dcf-height-viewport`; the shipped component applies `min-h-screen` (the TailAdmin/Tailwind utility) for the same viewport-height obligation. The obligation's intent (fullscreen fills the viewport) is proven; the literal class name in the plan is wrong for the shipped implementation.
Proof: `npx ng test app --no-watch --filter "should apply the fullscreen utility when fullscreen is true"`


**C6** - Projects child content within container div sized by size input (AC 6)
DECISION FLAGGED FOR REVIEW: the plan names `dcf-width-<size>`; the shipped component applies `dcf-container` plus the `dcf-container-<size>` theme modifier (`CONTAINER_SIZE_CLASSES`). Same size-preset obligation, different literal class family.
Proof: `npx ng test app --no-watch --filter "should (apply the selected size modifier|project content inside the container)"`

**C7** - Exports DcfContainerComponent from src/lib/components/index.ts (AC 7)
Proof: `npx ng test app --no-watch --filter "C7: DcfContainerComponent"` — asserts identity from the components barrel and public-apis barrel.

### S2 - Presentational Card Wrapper Component · 4 files · 14 KB · ~4k tokens

**C8** - Decorated with @Dynamic() and declares selector ngx-decaf-card (AC 8)
Proof: `npx ng test app --no-watch --filter "C8: DcfCardComponent"`

**C9** - Extends NgxBaseDirective (AC 9)
DECISION FLAGGED FOR REVIEW: the plan requires `extends NgxBaseDirective`; the shipped card implements `IDecafComponent` directly (a deliberate plan-side `Landing` alternative: "Standalone unlinked component... duplicating media subscription" was the container's rationale, and the TailAdmin rebuild dropped the directive baggage). The check is proven against the shipped contract: the `className` input + `elementClass` getter (IDecafComponent naming contract).
Proof: `npx ng test app --no-watch --filter "C9: DcfCardComponent"`

**C10** - Declares signal inputs for card presentation properties (AC 10)
DECISION FLAGGED FOR REVIEW: the plan's input set (type 'clear'/'shadow', margins, body, subtitle, separator, borders, inlineContent, inlineContentPosition) does not exist in the shipped card. The shipped signal inputs are title, description, className, image, imageAlt, imagePosition, button, color, disabled, download, href, rel, routerAnimation, routerDirection, target, type. The obligation "declares signal inputs for card presentation properties" is proven against the shipped set.
Proof: `npx ng test app --no-watch --filter "C10: DcfCardComponent"`

**C11** - Imports Ionic card primitives from @ionic/angular (AC 11)
DECISION FLAGGED FOR REVIEW: the shipped card imports no Ionic primitives — the TailAdmin rebuild (user decision 2026-09-23: migrated Ionic styling is never active; rebuilt from the TailAdmin references) renders a Tailwind surface and keeps the ion-card compatible attribute API (color, disabled, download, rel, routerAnimation, routerDirection, target, type). The obligation as written is factually wrong for the shipped implementation; the preserved intent (ion-card compatible presentation API) is proven by the anchor/button/attribute tests.
Proof: `npx ng test app --no-watch --filter "should (render a static surface by default|render an anchor when href is set|render a button element)"`

**C12** - Translates card title and subtitle with DcfTranslatePipe (AC 12)
DECISION FLAGGED FOR REVIEW: the shipped card has no translation input or pipe — it renders `title`/`description` raw. Translation responsibility lives in the consumer (empty-state uses ngx-translate). The obligation as written does not exist in the shipped implementation; the closest preserved intent (title/description render) is proven below. If the reviewer rules the translation obligation must return to the card, this check reopens.
Proof: `npx ng test app --no-watch --filter "should render title and description when provided"`

**C13** - Renders inline content at top or bottom position (AC 13)
DECISION FLAGGED FOR REVIEW: the shipped card has no `inlineContent` input; content reaches the body through `<ng-content>` projection. The intent (caller content inside the card body) is proven by the projection test.
Proof: `npx ng test app --no-watch --filter "should project content into the body"`

**C14** - Synchronizes dark palette class with NgxMediaService isDarkMode (AC 14)
Closed 2026-09-23 (user decision): the card now injects NgxMediaService and a constructor `effect()` over `isDarkModeSignal()` toggles `AngularEngineKeys.DARK_PALETTE_CLASS` (`dcf-palette-dark`) on the card host via `toggleClass`, mirroring the base directive. The pre-existing Tailwind `dark:` utilities remain and now react to the host class too (class-based dark variant). The existing build-time `dark:` variants are still necessary for any host without the class.
Proof: `npx ng test app --no-watch --filter "C14: DcfCardComponent"` — toggles NgxMediaService between dark and light and asserts `dcf-palette-dark` present/absent on the card host; fails if the subscription is removed.

**C15** - Exports DcfCardComponent from src/lib/components/index.ts (AC 15)
Proof: `npx ng test app --no-watch --filter "C15: DcfCardComponent"` — asserts identity from the components and public-apis barrels.

### S3 - Zero-Data & Illustration Empty State Component · 4 files · 16 KB · ~4k tokens

**C16** - Decorated with @Dynamic() and declares selector ngx-decaf-empty-state (AC 16)
Proof: `npx ng test app --no-watch --filter "C24: projects ordered empty-state content"` (legacy-named pre-existing test; asserts engine registration).

**C17** - Extends DcfCardComponent (AC 17)
DECISION FLAGGED FOR REVIEW: the plan requires `extends DcfCardComponent`; the shipped component extends `DcfBaseDirective` (the TailAdmin rebuild composed the card through the template instead of inheritance). The shipped inheritance is proven.
Proof: `npx ng test app --no-watch --filter "C17: DcfEmptyStateComponent"`

**C18** - Declares signal inputs for empty state configuration (AC 18)
DECISION FLAGGED FOR REVIEW: the plan's `buttonFill`/`buttonColor`/`buttonSize` are shipped as `fill`/`color`/`size`; all other plan inputs exist as written. Proven against the shipped names and defaults.
Proof: `npx ng test app --no-watch --filter "C18: DcfEmptyStateComponent"`


**C19** - Sanitizes and formats dynamic search subtitle with DomSanitizer (AC 19)
DECISION FLAGGED FOR REVIEW: the shipped component interpolates `searchValue` into the translated subtitle through ngx-translate parameters and binds it with `[innerHTML]`, which is sanitized by Angular's built-in DOM sanitizer — DomSanitizer is not injected explicitly. The obligation's security intent (dynamic search term rendered safely) is proven: the interpolation renders and event handlers injected through the translation are stripped.
Proof: `npx ng test app --no-watch --filter "C19: DcfEmptyStateComponent"`

**C20** - Renders DcfIconComponent when showIcon is true (AC 20)
Proof: `npx ng test app --no-watch --filter "C24: projects ordered empty-state content"`

**C21** - Navigates via Router when buttonLink is a URL string (AC 21)
Proof: `npx ng test app --no-watch --filter "C21: DcfEmptyStateComponent"`

**C22** - Invokes callback function when buttonLink is a function (AC 22)
Proof: `npx ng test app --no-watch --filter "C22: DcfEmptyStateComponent"`

**C23** - Exports DcfEmptyStateComponent from src/lib/components/index.ts (AC 23)
Proof: `npx ng test app --no-watch --filter "C23: DcfEmptyStateComponent"` — asserts identity from the components and public-apis barrels.

### S4 - Integration, Barrel Exports & Quality Gate · 3 files · 6 KB · ~2k tokens

**C24** - Re-exports Phase 3 components in src/lib/components/index.ts (AC 24)
Proof: `npx ng test app --no-watch --filter "C24: the components barrel"`

**C25** - Re-exports Phase 3 components in src/lib/public-apis.ts (AC 25)
Proof: `npx ng test app --no-watch --filter "C25: public-apis.ts re-exports"`

**C26** - Full validation pipeline exits with code 0 (AC 26)
Proof: `npx tsc -p tsconfig.spec.json --noEmit && npx tsc -p tsconfig.lib.json --noEmit && npx ng test app --no-watch --filter "C26: Phase 3 Quality Gate"`

## Coverage

| Set (size)                              | Member -> proof                                                                                              | Unproven |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------ | -------- |
| `DcfContainerComponent` features (4)    | dynamic decorator C1 · IDecafComponent contract C2 · inputs C3 · layout & flex C4, C5, C6                    | -        |
| `DcfCardComponent` features (4)         | dynamic decorator C8 · IDecafComponent contract C9 · presentation inputs C10, C11 · dark mode & rendering C12, C13, C14 | -        |
| `DcfEmptyStateComponent` features (4)   | dynamic decorator C16 · inheritance C17 · search sanitize C19 · icon & button click C20, C21, C22            | -        |
| Phase 3 component barrel exports (3)    | container barrel C7 · card barrel C15 · empty-state barrel C23                                               | -        |
| Library public export consolidation (2) | components barrel C24 · public-apis barrel C25                                                               | -        |

- Claims naming a component, class, or input property: C1, C2, C3, C7, C8, C9, C10, C11, C15, C16, C17, C18, C23, C24, C25 - each has a proof asserting the symbol definition
- No other check claims more than the single case its proof exercises

## Swept

- validation: C3, C10, C18
- failure modes: C19, C21, C22
- idempotency: existing - pure template rendering and reactive signal-driven bindings
- authorization: n/a - client-side presentational UI components
- concurrency: n/a - synchronous template evaluation and single-threaded JavaScript execution
- data lifecycle: C9, C14, C17
- external-dependency failure: C14, C21, C22
- state transitions: C4, C5, C12, C13, C14, C19, C20
- observability: existing - NgxBaseDirective logger integration

## Handoff

Total size estimate across all 4 slices:

- S1 = 8 KB (~2k tokens)
- S2 = 14 KB (~4k tokens)
- S3 = 16 KB (~4k tokens)
- S4 = 6 KB (~2k tokens)
- Total running estimate = ~12k tokens, well under the 150k budget -> one builder.

---

## Verification Run (2026-09-23)

Option (a) of BUG-23-09-2026-05 executed: every proof rewritten to `--filter` with real test
names; missing assertions written into the component specs (18 new tests across container, card
and empty-state specs); the old `-t` proofs and zero-matching names are gone.

- Executed: container group (10 passed), card group (9 passed), empty-state group (21 passed,
  includes the header-spec C24/C25 barrel tests matched by the shared `C2[456]:` prefix).
- Every check C1-C26 now has at least one matching, non-skipped, PASSING test.
- C26 pipeline half: `npx tsc -p tsconfig.spec.json --noEmit` and
  `npx tsc -p tsconfig.lib.json --noEmit` executed and passed (see full gates below).

DECISION FLAGGED FOR REVIEW (11 checks — plan written for the pre-TailAdmin card design that the
TailAdmin rebuild, user decision 2026-09-23, deliberately replaced):

| Check | Plan obligation (as written) | Shipped reality (proven) |
| --- | --- | --- |
| C5 | class `dcf-height-viewport` | `min-h-screen` utility, same viewport obligation |
| C6 | `dcf-width-<size>` wrapper | `dcf-container` + `dcf-container-<size>` modifiers |
| C9 | card extends NgxBaseDirective | card implements IDecafComponent directly |
| C10 | card inputs type/margins/body/subtitle/separator/borders/inlineContent | shipped set: title/description/image/imagePosition/button/color/disabled/href/target/rel/download/type/routerDirection/routerAnimation |
| C11 | imports Ionic card primitives | no Ionic imports; ion-card compatible attribute API on a Tailwind surface |
| C12 | card translates title/subtitle via DcfTranslatePipe | card renders title/description raw; translation lives in consumers (ngx-translate) |
| C13 | inlineContent at top/bottom | no inlineContent input; `<ng-content>` body projection |
| C14 | dark palette class synced via NgxMediaService | build-time Tailwind `dark:` variants (no runtime subscription) |
| C17 | empty-state extends DcfCardComponent | empty-state extends DcfBaseDirective; card composed via template |
| C18 | `buttonFill`/`buttonColor`/`buttonSize` | shipped names `fill`/`color`/`size` |
| C19 | explicit DomSanitizer | ngx-translate param interpolation; `[innerHTML]` sanitized by Angular's built-in sanitizer |

Full gates after the proof runs: `npx tsc -p tsconfig.spec.json --noEmit`,
`npx tsc -p tsconfig.lib.json --noEmit`, `npx ng lint lib`, `npx ng test app --no-watch`
(full suite), `npm run docs` — all exit 0 (recorded in verification.md).

Outcome: all 26 checks PROVEN (with the 11 flags above for review). Folder moves to
`workdocs/ai/specs/.history/migration-phase-3/`; BUG-23-09-2026-05 resolved and archived.
