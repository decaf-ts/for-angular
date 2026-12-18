# Theme input signal checks

Build: `rtk proxy npm run lint`; `npm run build:lib` (once, at the end only)
Run contract: `npm run test:fast -- --include='lib/components/theme-contract.spec.ts' --include='lib/shared/helpers.spec.ts' --include='lib/engine/NgxRenderingEngine.spec.ts' --include='lib/directives/renderable-component/renderable-component.directive.spec.ts'`
Run text: `npm run test:fast -- --include='lib/text/**/*.spec.ts'`
Run button: `npm run test:fast -- --include='lib/components/button/**/*.spec.ts'`
Run link: `npm run test:fast -- --include='lib/link/**/*.spec.ts'`
Run component: `npm run test:fast -- --include='lib/components/<folder>/**/*.spec.ts' --include='lib/components/theme-contract.spec.ts'` (one call per component commit, `<folder>` = the component's folder; add consumer specs it touches)
Plan: `workdocs/ai/specs/features/theme-input-signal/plan.md`

27 checks in 14 slices · 9 one-way doors · 0 open

## Checks

### S0 - contract, helper, global key rename

**C1** - `mergeTheme(base, undefined)` deep-equals `base` and does not return or mutate `base` (AC S0.1a)
Proof: run contract | mergeTheme returns a copy equal to base when override is undefined

**C2** - `mergeTheme({ a: 'x', m: { p: '1', q: '2' } }, { m: { p: '9' } })` returns `{ a: 'x', m: { p: '9', q: '2' } }`; `{ a: 'y' }` replaces `a` (AC S0.1a)
Proof: run contract | mergeTheme merges nested maps one level deep

**C3** - A concrete `DcfBaseDirective` subclass without `theme` / `resolvedTheme` fails type-check; `IDecafComponent.theme` is required (AC S0.1)
Proof: run contract | theme contract: base directive declares abstract theme and resolvedTheme (a `// @ts-expect-error` fixture class in the spec; the spec file fails to compile if the error disappears)

**C4** - Every component class exported from `src/lib/public-apis.ts` and absent from `PENDING` has a `theme` input per `reflectComponentType` (AC S0.2, S0.3)
Proof: run contract | theme contract: every exported component exposes a theme input

**C5** - `GLOBAL_CONTEXT_KEYS` equals `['locale', 'colorScheme', 'context']`; global `colorScheme: 'dark'` reaches descendants (AC S0.4)
Proof: run contract | propagates locale/colorScheme/context globals to every descendant

**C6** - A global `theme: 'dark'` is not forwarded to any input (AC S0.5)
Proof: run contract | does not forward a global named theme

**C7** - No `globals` object in `src/lib`, `src/stories`, `src/app` uses the key `theme` (AC S0.6)
Proof: `! grep -rnE "globals[^\n]*\btheme\s*:" src/lib src/stories src/app`

### S1 - ngx-decaf-text

**C8** - Defaults: root carries `textTheme.base`, `color.primary`, `transform.none`, and no `size` class (`size.none` is empty) (AC S1.1)
Proof: run text | DcfTextComponent renders default theme classes

**C9** - Each of the 7 `TextColor` keys renders exactly its `textTheme.color[key]` (AC S1.2)
Proof: run text | DcfTextComponent renders every color slot

**C10** - Each of `none|small|medium|large` renders `textTheme.size[key]`; each transform renders its class (AC S1.3, S1.4)
Proof: run text | DcfTextComponent renders every size and transform slot

**C11** - `theme` overriding `base`, or one `color` key, changes only that slot/key (AC S1.5)
Proof: run text | DcfTextComponent applies a one-level theme override

**C12** - `DcfTextComponent` exported from `public-apis.ts`, `@Dynamic()`, story and README exist (AC S1.6)
Proof: `grep -q "DcfTextComponent" src/lib/public-apis.ts && test -f src/lib/text/README.md && test -f src/stories/text.stories.ts`

### S1a - button anchor hardening

**C13** - Button with `href` and `target="_blank"` renders `rel` containing `noopener` and `noreferrer` plus caller tokens, no duplicates (AC S1a.1)
Proof: run button | DcfButtonComponent adds a safe rel for target _blank

**C14** - Disabled button with `href`: `tabindex="-1"`, click default prevented, no click output (AC S1a.2)
Proof: run button | DcfButtonComponent blocks a disabled anchor

**C15** - Button without `href` renders the same classes and attributes as before (AC S1a.3)
Proof: run button | DcfButtonComponent native button unchanged

### S1b - ngx-decaf-link

**C16** - `mode="button"` renders one `ngx-decaf-button` with inner `<a>`, forwarding color/href/target/rel/disabled; `medium`/`none` -> `default` (AC S1b.1)
Proof: run link | DcfLinkComponent button mode delegates to ngx-decaf-button

**C17** - `mode="text"` renders a native `<a>` with base, mode.text, every color key and every size key (AC S1b.2)
Proof: run link | DcfLinkComponent text mode renders every color and size slot

**C18** - `mode="none"` renders only `linkTheme.base`, state class and `className` (AC S1b.3)
Proof: run link | DcfLinkComponent none mode renders no visual classes

**C19** - `target="_blank"` yields safe `rel`; `href="javascript:alert(1)"` is sanitized by `[href]` (AC S1b.4)
Proof: run link | DcfLinkComponent keeps rel safe and href sanitized

**C20** - Disabled: no `href`, `aria-disabled="true"`, `tabindex="-1"`, `cursor-not-allowed`, no navigation; enabled: `cursor-pointer`, no `aria-disabled`, focus ring class (AC S1b.5, S1b.6)
Proof: run link | DcfLinkComponent disabled and enabled states are accessible

**C21** - `theme` override of one slot / one color key changes only that (AC S1b.7)
Proof: run link | DcfLinkComponent applies a one-level theme override

**C22** - Export, `@Dynamic()`, README, story (AC S1b.8)
Proof: `grep -q "DcfLinkComponent" src/lib/public-apis.ts && test -f src/lib/link/README.md && test -f src/stories/link.stories.ts`

### S2..S11 - per-component migration (one commit per component)

**C23** - With no `theme`, every class the component's existing theme contract spec asserts is unchanged (AC S2.2)
Proof: run component | <Component> renders default theme classes (existing assertions untouched)

**C24** - Every slot of `I<C>Theme`, set through `setInput('theme', { slot })`, renders on its element while the others keep defaults; one nested key keeps its siblings; `undefined` restores defaults (AC S2.1, 1b, 3, 4)
Proof: run component | <Component> theme input overrides every slot

**C25** - The component's README documents the `theme` input with one example, in the same commit (AC S2.5)
Proof: `git show --stat HEAD | grep -q "<folder>/README.md"`

**C26** - The component is not in `PENDING` after its commit (AC S2.7)
Proof: run contract | theme contract: every exported component exposes a theme input

### S12 - close

**C27** - `PENDING` is empty, library builds, skills report exists (AC S0.3, S12.1)
Proof: `! grep -nE "PENDING\s*=\s*\[[^\]]*[A-Za-z]" src/lib/components/theme-contract.spec.ts && npm run build:lib && test -f workdocs/ai/reports/theme-input-signal-skills.md`

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| text colors (7) | C9, table-driven over all 7 | - |
| text sizes (4) | C10, table-driven over all 4 | - |
| text transforms (3) | C10, table-driven over all 3 | - |
| link modes (3) | button C16 · text C17 · none C18 | - |
| link colors (7) | C17, table-driven over all 7 | - |
| link sizes (4) | C17, table-driven over all 4 | - |
| link states (2) | enabled C20 · disabled C20 | - |
| global context keys (3) | C5, table-driven over all 3 | - |
| `mergeTheme` value kinds (3) | undefined C1 · nested map C2 · string C2 | - |
| roadmap components (67) | C23-C26, table-driven over all 67 (C26 iterates every exported class) | - |
| Surface statuses (4) | 200 C8/C16/C24 · 400 C3 · 403 C3 (protected `resolvedTheme`, tsc) · 404 C12/C22 | - |

## Swept

- validation: C19 (href sanitization)
- failure modes: C6 (stale global key ignored)
- idempotency: C1 (no mutation of the default theme)
- authorization: n/a - UI library, no auth surface
- concurrency: n/a - synchronous signals
- data lifecycle: n/a - nothing persisted
- dependency failure: n/a - no external dependency added
- state transitions: C20 (enabled/disabled), C24 (override -> undefined)
- observability: n/a - no logging requirement

## Handoff

- **Settled mid-build:** none
- **Dispatched:** none
- **Boundary:** all slices built; PENDING empty; library built; skills report written
- **Abandoned:** none
