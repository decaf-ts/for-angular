# Entry component contract port — terminal slice: approval and question

**Approved**: 2026-12-17 - user: "eh pra seguir com a spec, só saia se eu pedir explicitamente ... 4 lanes por vez" (team mode: plan review waived; verification is the team reviewer's)

## Problem

This spec takes roadmap rows 127 and 128 of the shared `entry-component-contract-port`
inventory, the two `pending`-assigned rows of the `terminal` entry:
`TerminalApprovalComponent` (`ngx-decaf-terminal-approval`) and
`TerminalQuestionComponent` (`ngx-decaf-terminal-question`), both added 2026-11-19 in
`69282646`. Row 129 (`TerminalSurfaceComponent`) stays pending for a later wave and is
out of scope.

Both components live in their own folders with an external `.html` and `.scss`, but they do
not meet the repository component contract: neither folder has a `theme.ts`, a `README.md`,
a `*.component.spec.ts` or a story; neither class carries `@Dynamic()` or implements
`IDecafComponent`, so neither registers in the dynamic registry nor reacts to
`NgxMediaService`; both declare `styleUrls` instead of `styleUrl`.

- `TerminalApprovalComponent` at
  `src/terminal/components/terminal-approval/terminal-approval.component.ts` (110 lines;
  selector at 23, `styleUrls` at 25, `imports` at 26): inputs `payload` 31, `reason` 34,
  `disabled` 37; outputs `decide` 40 and `cancel` 44; computeds `toolName` 47,
  `toolDescription` 50, `command` 53, `requestReason` 59, `hasArguments` 62,
  `argumentsText` 68; methods `stringify` 75, `onApprove` 88, `onReject` 97, `onCancel` 106.
  Its `.html` (113 lines) uses the nine `agent.terminal.approval.*` keys through
  `AgentTranslateFallbackPipe`, a `role="group"` root with `(keydown.escape)`, `@if`-gated
  rows, a `<pre tabindex="0">` with the pretty-printed JSON, and three buttons.
  Its `.scss` (213 lines) is 28 BEM rules over `--dsw-alias-*`/`--ds-*` custom properties,
  including a `color-mix(...)` deny background and a 480px media block.
- `TerminalQuestionComponent` at
  `src/terminal/components/terminal-question/terminal-question.component.ts` (172 lines;
  selector at 25, `styleUrls` at 27, `imports` at 28): inputs `questions` 33 and `disabled`
  36; outputs `answered` 39 and `cancel` 43; `invalid` signal 49; the reset `effect` in the
  constructor 51-57; methods `selectionAt` 65, `customAt` 74, `isSelected` 84, `isMulti` 93,
  `toggle` 106, `setCustom` 128, `onSubmit` 145 and `onCancel` 168. Its `.html` (119 lines)
  renders a `novalidate` form with a `fieldset` per question, `[type]="isMulti(question) ?
  'checkbox' : 'radio'"` options, a custom/secret input, a `role="alert"` error and
  submit/cancel buttons; ids and radio group names are static per index
  (`'terminal-question-' + index`), so two instances on one page collide. Its `.scss`
  (238 lines) is 24 BEM rules over the same custom properties, including the custom
  radio dot / checkbox tick pseudo-elements and `prefers-reduced-motion` guards.
- The only in-repo consumer is `TerminalSurfaceComponent`
  (`src/terminal/components/terminal-surface/terminal-surface.component.ts:3-4`,
  `terminal-surface.component.html:73-88`); it binds the selectors, inputs and outputs
  unchanged. Its spec selects only `.terminal-surface__*` hooks, never the children's
  classes. `src/stories/terminal/terminal.stories.ts` documents the surface and does not
  select the children's classes either.
- No catalog carries `agent.terminal.*` keys: `AgentTranslateFallbackPipe`
  (`src/agent/i18n/agent-translate-fallback.pipe.ts`) renders the English fallback whenever
  the key is absent, which is the current behavior of every terminal component.

Neither component can be themed through the shared class-slot contract, registered through
the decaf dynamic registry, or follow the media service's dark palette like every other
contract-compliant component, and neither has a spec, a story or an LLM-facing README that
pins its behavior.

When this ships, both components live in their current folders with the six contract
artifacts, their looks come from `theme.ts` slots built from Tailwind palette utilities with
`dark:` counterparts, they register through `@Dynamic()` and react to the dark palette, the
question form derives its ids and radio names from `uid()`, their specs prove behavior,
theme slots and the `IDecafComponent` surface through the DOM, their stories keep the
canonical set with a closing `Dark mode`, and both READMEs document the API, behavior rules
and gotchas. The selectors, inputs, outputs, methods and rendered semantics do not change.

## Shape

This reuses the contract pattern already delivered in the repository — external template and
styles, `theme.ts` class slots keeping the legacy hook classes inside the strings,
`IDecafComponent`, `@Dynamic()`, the `NgxMediaService` dark effect, README and the canonical
story with the closing `Dark mode` — as implemented by the newest delivery
`src/files/components/at-file-dock/` (`theme.ts:23-47`, component `:36-93`, spec `:26-34`,
`:115-159`, story `:23-78`). The rules that change an outcome stay in the component classes:
the approval's emission and disabled guards and the question's selection, validation and
submit pipeline.

1. `TerminalApprovalComponent` (exists) — keeps selector, inputs, outputs, computeds and
   methods; gains `@Dynamic()`, `IDecafComponent`, `theme`, host/media injects and the
   element class computed.
2. `terminal-approval/theme.ts` (new) — 21 scalar slots, each keeping its current
   `terminal-approval*` hook class plus palette utilities.
3. `terminal-approval/terminal-approval.component.html` (exists) — binds `elementClass()` and
   `theme.*`, adds the four `data-terminal-approval*` attributes, keeps every aria attribute,
   the translated keys and the `@if` gates.
4. `terminal-approval/terminal-approval.component.scss` (exists) — reduces to the current
   `:host` block.
5. `terminal-approval/terminal-approval.component.spec.ts` (new) — behavior, theme-slot,
   contract-surface and dark-palette proofs.
6. `terminal-approval/terminal-approval.stories.ts` (new) — canonical story set with the
   closing `Dark mode`.
7. `TerminalQuestionComponent` (exists) — same contract wiring as 1, plus `uid()`-derived
   ids and radio group names.
8. `terminal-question/theme.ts` (new) — 21 scalar slots with their hooks.
9. `terminal-question/terminal-question.component.html` (exists) — binds the slots and the
   five `data-terminal-question*` attributes, keeps the form/fieldset/legend structure, the
   `secret` branches and the `role="alert"` error.
10. `terminal-question/terminal-question.component.scss` (exists) — reduces to the current
    `:host` block.
11. `terminal-question/terminal-question.component.spec.ts` (new) — behavior, ids,
    theme-slot, contract-surface and dark-palette proofs.
12. `terminal-question/terminal-question.stories.ts` (new) — canonical story set with the
    closing `Dark mode`.
13. `src/terminal/index.ts` (exists) — keeps both export lines unchanged.
14. out: the same selectors, inputs, outputs, methods and rendered semantics; the host
    still performs every API call (the components stay presentation-only).

```mermaid
flowchart LR
    A["TerminalApprovalComponent (exists)"] --> B["terminal-approval/theme.ts (new)"]
    B --> C["terminal-approval/terminal-approval.component.html (exists)"]
    C --> D["terminal-approval/terminal-approval.component.scss (exists)"]
    A --> E["terminal-approval/terminal-approval.component.spec.ts (new)"]
    A --> F["terminal-approval/terminal-approval.stories.ts (new)"]
    G["TerminalQuestionComponent (exists)"] --> H["terminal-question/theme.ts (new)"]
    H --> I["terminal-question/terminal-question.component.html (exists)"]
    I --> J["terminal-question/terminal-question.component.scss (exists)"]
    G --> K["terminal-question/terminal-question.component.spec.ts (new)"]
    G --> L["terminal-question/terminal-question.stories.ts (new)"]
    M["src/terminal/index.ts (exists)"] --> A
    M --> G
```

**Changes underneath**

| Front | What changes |
| --- | --- |
| domain | none — the selectors, inputs (`payload`, `reason`, `disabled`, `questions`), outputs (`decide`, `cancel`, `answered`), the `invalid` signal, every computed and method keep their names, defaults and behavior |
| stored data | nothing to migrate — both components are presentational projections over caller-supplied `TerminalApprovalPayload`/`TerminalQuestionItem` arrays; `src/terminal/types.ts` does not change |
| readers | `src/terminal/index.ts` keeps both export lines; `TerminalSurfaceComponent` keeps binding the same selectors, inputs and outputs; only the styling source, the hook surface and the question ids/names change |

Data: none - both components render caller-supplied payloads and keep no stored state; the
`TerminalApprovalPayload`, `TerminalQuestionItem` and `TerminalQuestionResult` shapes do not
change.

## Surface

None - nothing consumed outside: no route, service, fetch or persisted shape is added. The
selectors `ngx-decaf-terminal-approval` and `ngx-decaf-terminal-question`, the exported class
names, every input/output and the rendered behavior keep their names and types. The additive
`data-terminal-*` attributes and the legacy hook classes riding inside the theme slots are
the only selector surface that grows; the question form's generated ids and radio names
change from static per-index strings to `uid()`-derived values, which is the a11y contract
fix and is invisible to consumers.

## Landing

None - no persisted schema, no new dependency, no package-naming change and no signature
change: the `theme.ts` pattern, `@Dynamic()`, `IDecafComponent`, the secondary entry and the
palette convention already exist in the repository.

## Criteria

### S1: TerminalApprovalComponent (P1)

The approval card reaches the contract layout, styling source and registration contract
without changing its behavior, and its spec and story prove it.

**Acceptance Criteria**

1. The system SHALL keep `TerminalApprovalComponent` in
   `src/terminal/components/terminal-approval/` and SHALL add `theme.ts`, `README.md` and
   `terminal-approval.component.spec.ts` beside the existing component, template and
   stylesheet; the component SHALL render through `templateUrl` and `styleUrl` (singular),
   SHALL carry no inline `template:` or `styles:` property and no `host` metadata, and the
   `.scss` SHALL hold only the current `:host` block (`display: block; min-width: 0`) with
   no component class rule, media query, keyframes block or colour declaration.
2. The `theme.ts` module SHALL expose `ITerminalApprovalTheme` and
   `terminalApprovalTheme` (`as const satisfies`) with exactly the 21 scalar slots `root`,
   `header`, `mark`, `heading`, `title`, `subtitle`, `chip`, `details`, `row`, `rowStacked`,
   `term`, `value`, `valueCode`, `command`, `arguments`, `hint`, `actions`, `button`,
   `buttonDeny`, `buttonAllow` and `buttonCancel`; every slot SHALL keep the hook class the
   component renders today (`terminal-approval`, `terminal-approval__header`,
   `terminal-approval__row--stacked`, ...), `rowStacked`, `valueCode`, `buttonDeny`,
   `buttonAllow` and `buttonCancel` SHALL repeat the base slot classes they build on, the
   component SHALL expose `protected readonly theme: ITerminalApprovalTheme =
   terminalApprovalTheme`, and the component spec SHALL walk every slot through the rendered
   DOM reading each class string from the theme constant.
3. The component SHALL keep its public contract: selector `ngx-decaf-terminal-approval`; the
   inputs `payload` (`TerminalApprovalPayload | null`, default `null`), `reason`
   (`string | null`, default `null`) and `disabled` (default `false`); the outputs `decide`
   (`TerminalApprovalDecision`) and `cancel` (`void`); the computeds `toolName`,
   `toolDescription`, `command`, `requestReason`, `hasArguments` and `argumentsText`; the
   methods `stringify(value)`, `onApprove()`, `onReject()` and `onCancel()`; the class and
   member JSDoc SHALL stay current.
4. The approval `.ts`, `.html`, `.scss` and `theme.ts` SHALL carry zero off-palette hex
   values, zero `rgba(`/`hsl(`/`color-mix(` colour literals, zero `--dsw-*`, `--ds-*`,
   `--dcf-alias-*` or `--gx-*` token references and zero relative `src/lib` imports; every
   colour SHALL be a Tailwind palette utility with its `dark:` counterpart in the same class
   string: surface `bg-white dark:bg-white/[0.03]`, border
   `border-gray-200 dark:border-gray-700`, text `text-gray-900 dark:text-white`, muted
   `text-gray-500 dark:text-gray-400`, the warning accent `text-warning-600
   dark:text-warning-400` / `border-warning-500 dark:border-warning-400`, deny
   `text-error-600 dark:text-error-400` / `border-error-500 dark:border-error-400` /
   `hover:bg-error-50 dark:hover:bg-error-500/10`, allow `text-success-600
   dark:text-success-400` / `border-success-500 dark:border-success-400`, the code surface
   `bg-gray-100 dark:bg-white/[0.03]`, and the focus outline
   `focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2
   focus-visible:outline-primary-500 dark:focus-visible:outline-primary-400`; the measured
   geometry SHALL become exact utilities (`gap-3`, `px-[1.125rem] py-4`,
   `grid-cols-[minmax(84px,max-content)_minmax(0,1fr)]`, `gap-2.5`, `size-[22px]`,
   `px-2 py-0.5`, `text-[11px]`, `tracking-[0.04em]`, `px-[7px]`, `rounded-sm`, `max-h-48`,
   `px-4 py-[7px]`, `font-mono`, the 480px block as `max-[480px]:grid-cols-1
   max-[480px]:gap-px`, and motion as `transition-colors motion-reduce:transition-none`).
5. The template SHALL bind `[class]="elementClass()"` on the root and the matching
   `theme.*` slot on every other element, keep `role="group"` with its translated
   `aria-label`, the `(keydown.escape)="onCancel()"` handler, the translated
   `agent.terminal.approval.*` keys, the `@if` gates (`toolDescription`, `requestReason`,
   `command`, `hasArguments`), the `tabindex="0"` arguments `<pre>` and the three disabled
   buttons, and SHALL add exactly the four attributes `data-terminal-approval` on the root,
   `data-terminal-approval-row` on every details row, `data-terminal-approval-command` on the
   command `<code>` and `data-terminal-approval-arguments` on the arguments `<pre>`; no
   project-authored static id is added.
6. The component SHALL implement `IDecafComponent` with a `className` input, a `uid` input
   defaulting to `dcf-terminal-approval-<generated value>`, a `locale` model, a `refreshing`
   model, an `enableDarkMode` input defaulting to `true`, and an `elementClass` computed
   joining the root slot with caller classes; the component SHALL carry `@Dynamic()`; it
   SHALL toggle `AngularEngineKeys.DARK_PALETTE_CLASS` from
   `NgxMediaService.isDarkModeSignal()` inside `untracked`; and it SHALL NOT declare
   `ChangeDetectionStrategy` (POLICY section "Change detection strategy", 2026-12-16).
7. IF an approval interaction is rendered, THEN the spec SHALL prove through the DOM that
   the tool name falls back to "Unknown tool", the description, reason and command rows
   appear only when their value exists, the arguments render as two-space JSON and the row
   disappears without arguments, "Allow once" emits `{ approved: true }` exactly once,
   "Reject" emits `{ approved: false }` exactly once, "Cancel" and Escape emit `cancel` once,
   and `disabled: true` blocks all three emissions; the spec SHALL also prove every theme
   slot, the `IDecafComponent` surface (`isSignal`/setInput plus DOM) and the dark-palette
   on/off reaction.
8. The system SHALL add `src/stories/terminal/terminal-approval.stories.ts` with title
   `Libraries/Terminal/Approval`, built through `getStoryMeta`, with `fn()` spies for
   `decide` and `cancel`, the five exports `Default` (a `play` that clicks "Allow once" and
   "Cancel"), `NoArguments`, `Disabled`, `LongContent` and the closing `DarkMode` story that
   enters in dark through `enterDarkMode()` and renders through `darkModeTemplate` with the
   in-canvas toggle; and `src/stories/terminal/terminal-approval.stories.spec.ts` SHALL
   assert the meta title, the component class, every story and the meta/per-story args.
9. The approval folder SHALL carry `README.md` documenting what it is, the Consumer API,
   the behavior contracts, the DOM and selector contract (`data-terminal-approval*`
   attributes and the hook classes riding inside the theme slots), gotchas and the scoped
   spec command; `src/terminal/index.ts` SHALL keep both existing export lines unchanged;
   and the scoped run of the approval spec and its story spec SHALL pass.

### S2: TerminalQuestionComponent (P1)

The question form reaches the contract layout, styling source and registration contract
without changing its behavior, derives its ids from `uid()`, and its spec and story prove it.

**Acceptance Criteria**

10. The system SHALL keep `TerminalQuestionComponent` in
    `src/terminal/components/terminal-question/` and SHALL add `theme.ts`, `README.md` and
    `terminal-question.component.spec.ts` beside the existing component, template and
    stylesheet; the component SHALL render through `templateUrl` and `styleUrl` (singular),
    SHALL carry no inline `template:` or `styles:` property and no `host` metadata, and the
    `.scss` SHALL hold only the current `:host` block (`display: block; min-width: 0`) with
    no component class rule, media query, keyframes block or colour declaration.
11. The `theme.ts` module SHALL expose `ITerminalQuestionTheme` and
    `terminalQuestionTheme` (`as const satisfies`) with exactly the 21 scalar slots `root`,
    `group`, `legend`, `prompt`, `hint`, `options`, `option`, `control`, `controlRadio`,
    `controlCheckbox`, `optionBody`, `optionLabel`, `optionDescription`, `field`,
    `fieldLabel`, `input`, `footer`, `error`, `actions`, `button` and `buttonPrimary`; every
    slot SHALL keep the hook class the component renders today (`terminal-question`,
    `terminal-question__group`, `terminal-question__option-body`, ...), `controlRadio` and
    `controlCheckbox` SHALL repeat the `control` base classes and add only their
    pseudo-element shape (`after:` utilities), `buttonPrimary` SHALL repeat the `button` base
    classes, the component SHALL expose `protected readonly theme: ITerminalQuestionTheme =
    terminalQuestionTheme`, and the component spec SHALL walk every slot through the
    rendered DOM from the theme constant, rendering the option slots with questions that
    carry options and the `error` slot after an invalid submit.
12. The component SHALL keep its public contract: selector `ngx-decaf-terminal-question`;
    the inputs `questions` (`TerminalQuestionItem[]`, default `[]`) and `disabled` (default
    `false`); the outputs `answered` (`TerminalQuestionResult`) and `cancel` (`void`); the
    `invalid` signal; the private selection/custom state; the reset effect on `questions`
    changes; the methods `selectionAt(index)`, `customAt(index)`, `isSelected(index, label)`,
    `isMulti(question)`, `toggle(index, label, multi)`, `setCustom(index, value)`,
    `onSubmit(event)` and `onCancel()`; the class and member JSDoc SHALL stay current.
13. The question `.ts`, `.html`, `.scss` and `theme.ts` SHALL carry zero off-palette hex
    values, zero `rgba(`/`hsl(`/`color-mix(` colour literals, zero `--dsw-*`, `--ds-*`,
    `--dcf-alias-*` or `--gx-*` token references and zero relative `src/lib` imports; every
    colour SHALL be a Tailwind palette utility with its `dark:` counterpart in the same
    class string (surface `bg-white dark:bg-white/[0.03]`, border
    `border-gray-200 dark:border-gray-700`, text `text-gray-900 dark:text-white`, muted
    `text-gray-500 dark:text-gray-400`, error `text-error-600 dark:text-error-400`, primary
    `bg-primary-500 text-white` with `hover:bg-primary-600 dark:hover:bg-primary-600`); the
    text and password inputs SHALL use the styling skill's text-field focus pattern
    (`focus:border-primary-500`, `focus:ring-3 focus:ring-primary-500/20`,
    `focus:outline-hidden`, `dark:focus:border-primary-300`) while the radio/checkbox
    controls and the buttons keep their outline focus indicator
    (`focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2
    focus-visible:outline-primary-500 dark:focus-visible:outline-primary-400`); the measured
    geometry SHALL become exact utilities (`gap-3.5`, `px-4 py-3.5`, `gap-1.5`, `px-3 py-2.5`,
    `size-4`, `rounded`, `text-[12px]`, and motion as
    `transition-colors motion-reduce:transition-none` or the global reduced-motion guard).
14. The template SHALL keep the `novalidate` form, one `fieldset`/`legend` per question, the
    header-versus-question copy, the `isMulti(question)` radio/checkbox branch, the option
    label with its description, the custom/secret input (`type` `password` when
    `question.secret`, `autocomplete="new-password"`) and the translated
    `agent.terminal.question.*` keys, the `role="alert"` invalid paragraph, the submit and
    cancel buttons and their `disabled` bindings; it SHALL derive every generated id, the
    radio group `name` and every label `for` from `uid()` (for example `${uid()}-q${index}`
    and `${uid()}-q${index}-input`), SHALL carry no static per-index id, SHALL add exactly the
    five attributes `data-terminal-question` on the form,
    `data-terminal-question-group` on every fieldset, `data-terminal-question-option` on every
    option label, `data-terminal-question-input` on every text/password input and
    `data-terminal-question-error` on the error paragraph, and SHALL bind
    `[class]="elementClass()"` on the form with the matching `theme.*` slots elsewhere
    (`[ngClass]` with one array for the control that composes `theme.control` plus its
    radio/checkbox shape).
15. The component SHALL implement `IDecafComponent` with a `className` input, a `uid` input
    defaulting to `dcf-terminal-question-<generated value>`, a `locale` model, a `refreshing`
    model, an `enableDarkMode` input defaulting to `true`, and an `elementClass` computed
    joining the root slot with caller classes; the component SHALL carry `@Dynamic()`; it
    SHALL toggle `AngularEngineKeys.DARK_PALETTE_CLASS` from
    `NgxMediaService.isDarkModeSignal()` inside `untracked`; and it SHALL NOT declare
    `ChangeDetectionStrategy`.
16. IF a question interaction is rendered, THEN the spec SHALL prove through the DOM that a
    single-select question replaces its selection, a multi-select question toggles a label,
    the custom text is stored per question, submitting with any question unanswered sets
    `invalid` and emits nothing, a valid submit prevents the browser default and emits one
    `answered` result whose answers follow the question order with the custom text trimmed,
    changing `questions` resets selections/customs/`invalid`, `disabled: true` blocks
    toggles, custom input, submit and cancel, a `secret` question renders a password input
    with `autocomplete="new-password"`, two mounted instances carry distinct ids/names with
    every `for` resolving to a rendered id and no static per-index id, and every theme slot,
    the `IDecafComponent` surface and the dark-palette on/off reaction hold.
17. The system SHALL add `src/stories/terminal/terminal-question.stories.ts` with title
    `Libraries/Terminal/Question`, built through `getStoryMeta`, with `fn()` spies for
    `answered` and `cancel`, the six exports `Default` (a `play` that selects an option and
    submits), `MultiSelect`, `FreeText`, `Secret`, `Disabled` and the closing `DarkMode`
    story that enters in dark through `enterDarkMode()` and renders through
    `darkModeTemplate` with the in-canvas toggle; and
    `src/stories/terminal/terminal-question.stories.spec.ts` SHALL assert the meta title, the
    component class, every story and the meta/per-story args.
18. The question folder SHALL carry `README.md` documenting what it is, the Consumer API,
    the behavior contracts, the DOM and selector contract (`data-terminal-question*`
    attributes, the `uid()`-derived ids and the hook classes riding inside the theme slots),
    gotchas and the scoped spec command; `src/terminal/index.ts` SHALL keep both existing
    export lines unchanged; `evidence/index.md` SHALL record every gate command with its real
    output; `roadmap.md` and `evidence/inventory.tsv` SHALL NOT be edited (rows 127 and 128
    stay `in spec entry-component-contract-port-terminal-approval-question` for the
    orchestrator to fold, row 129 SHALL stay outside this spec); and the scoped run of both
    component specs and both story specs, `rtk proxy npm run lint`, both `tsc --noEmit`
    gates, the contract gate in both modes, the parent roadmap gate and
    `npm run storybook:build` SHALL pass.

## Out of scope

| Excluded | Why |
| --- | --- |
| `TerminalSurfaceComponent` (row 129) and its story/spec | The next pending terminal row; it follows from the roadmap in its own spec |
| Every other entry and lane (charts, agent, files) | Other lanes own their entries; do not touch them |
| Changing `src/terminal/types.ts`, `src/terminal/index.ts` exports, `public-api.ts` or `ng-package.json` | The port preserves the type contracts and the entry paths |
| Renaming the selectors, class names, inputs, outputs, signals, computeds or methods (including `stringify`/`onApprove`/`toggle`) | They are the proven public contract; the style guide's `handle*` prefix applies to new code, not to shipped names |
| Adding `agent.terminal.*` keys to `src/lib/i18n/data/en.json`/`pt.json` | Neither component ever resolved a catalog entry; the `AgentTranslateFallbackPipe` English fallbacks are the current contract and no copy is invented |
| Adding `ChangeDetectionStrategy.OnPush` | POLICY 2026-12-16 keeps an existing one and adds none; neither component declares one |
| Rewriting the approval emission guards or the question validation pipeline | Structure preservation: the port aligns styling, registration and ids, not the behavior |
| Editing `roadmap.md` or `evidence/inventory.tsv` | Rows 127/128 are already assigned; the orchestrator folds status at close |
| Screenshots or capture files | POLICY 2026-12-16: no before/after screenshots; a Storybook visit is prose in `REPORT.md` |
| Running the full suite, `npm run build:lib`, `build:prod` or Playwright | Owner test economy: the scoped runs, lint, both typechecks and `storybook:build` settle this delivery |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Two components in this spec | Rows 127 and 128 only | The dispatch assigns both rows to this spec as two sequential slices; row 129 stays pending | y |
| Slices | One slice per component, committed separately | Each component is independently verifiable and owns disjoint files | y |
| Folder layout | Both stay in `src/terminal/components/<name>/` | The roadmap rule moves a flat component into a folder; both already sit in their own folders | y |
| Legacy hook classes | Kept inside every theme slot string (`terminal-approval*`, `terminal-question*`) | Styling skill: a project-authored class may exist only as a stable selector kept for an already-shipped component; new code never adds one | y |
| Theme shape | Approval 21 scalar slots; question 21 scalar slots; no record and no union-keyed map | Derived rule by rule from the current stylesheets; hover, focus and pseudo-element rules fold into the base slots and the two control slots | n |
| Palette mapping | Surface/border/text/muted pairs exactly as the styling skill lists; warning/success/error semantic pairs; the primary solid pair for the submit button | Settled from the styling skill's token table and the delivered `at-file-dock`/harness themes; no new colour | y |
| Per-instance ids | The question ids, radio names and label `for` derive from `uid()`; the approval adds no id | A11y contract: never a static id on a repeatable element; per-instance ids come from `IDecafComponent` `uid()` | y |
| Additive data attributes | Approval 4 (`data-terminal-approval*`), question 5 (`data-terminal-question*`) | New tests query roles, testids or data attributes, never BEM classes; the hooks stay only for existing selectors | n |
| Translation keys | No key is added; the `agent.terminal.*` keys keep rendering their English fallbacks | The pipe renders the fallback when the key is absent and no catalog holds these keys today | y |
| Story placement | `src/stories/terminal/terminal-approval.stories.ts` and `terminal-question.stories.ts`, flat in the package folder | Storybook skill: independent packages keep stories flat in `src/stories/<package>/`; the existing surface story is untouched | y |
| `@decaf-ts/for-angular` counterpart | None with source | The roadmap records `saaskit: none` for both rows; no upstream component source exists | y |
| No neighbour gate relaxation | No neighbouring spec's gate pins row 127, row 128 or a terminal importer path | The program gate audits rows; no other `check-*.mjs` names these rows or their importers | n |

**Open questions:** none - all resolved or logged above.

## Differences from the source

None - no visual design source binds this change; the current components are the evidence, and
the contract in `decaf-angular-component` plus the `at-file-dock` delivery define the target.

## Sources

- Owner decision, 2026-12-17 (verbatim, as relayed with this planning task): "eh pra seguir com a spec, só saia se eu pedir explicitamente ... 4 lanes por vez"; the delivery report carries the component list with story links.
- Lane dispatch (ai-memory page `prompts/eccp-wave3-lane-i-planner.md`): lane I, `terminal` entry only, rows 127-128, other lanes own their entries.
- Evidence policy, 2026-12-16: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md` - no screenshots; `OnPush` not required on an existing component; the graph editor is excluded; evidence is the contract gate plus deterministic specs and the recorded gate commands.
- Program roadmap and inventory: `workdocs/ai/specs/features/entry-component-contract-port-program/` (`roadmap.md` rows 127-129, `evidence/inventory.tsv` rows 127-129, `check-roadmap.mjs`); the newest delivered template `workdocs/ai/specs/.history/entry-component-contract-port-at-file-composer-dock/` and the two-row template `workdocs/ai/specs/.history/entry-component-contract-port-harness-command-palette-breadcrumb/`.
- Repository contracts: `AGENTS.md`, `workdocs/ai/project/instructions.md`, `workdocs/ai/skills/decaf-angular-component/SKILL.md` (theme contract, secondary-entry rules, README), `decaf-angular-styling` (OOCSS utility-first vocabulary, palette, dark counterparts, legacy hook rule, text-field focus pattern), `decaf-angular-storybook` (canonical story set, `getStoryMeta`, `enterDarkMode`), `decaf-angular-testing` (theme slot proof through the DOM, no dangling ids).
- Current state: `src/terminal/components/terminal-approval/terminal-approval.component.ts` (110 lines; selector 23, `styleUrls` 25, `imports` 26, inputs 31/34/37, outputs 40/44, computeds 47/50/53/59/62/68, methods 75/88/97/106), `.html` (113 lines; translated keys, `role="group"`, Escape, `@if` gates, `pre`, three buttons), `.scss` (213 lines; 28 BEM rules, `--dsw-alias-*`/`--ds-*`, `color-mix`, 480px media) and no theme/README/spec/story; `src/terminal/components/terminal-question/terminal-question.component.ts` (172 lines; selector 25, `styleUrls` 27, inputs 33/36, outputs 39/43, `invalid` 49, effect 51-57, methods 65/74/84/93/106/128/145/168), `.html` (119 lines; static per-index ids and names, options/custom/secret branches, `role="alert"`), `.scss` (238 lines; 24 BEM rules) and no theme/README/spec/story.
- Consumers: `src/terminal/index.ts:3-4` (both export lines, unchanged); `src/terminal/components/terminal-surface/terminal-surface.component.ts:3-4` and `terminal-surface.component.html:73-88` (surface bindings, unchanged); `src/stories/terminal/terminal.stories.ts` (surface story, untouched); `src/terminal/components/terminal-surface/terminal-surface.component.spec.ts` (selects only `.terminal-surface__*`).
- Translation: `src/agent/i18n/agent-translate-fallback.pipe.ts:24-36` (`translateFallback` renders the fallback when the key is absent) and `src/agent/i18n/agent-translate-fallback.pipe.spec.ts` (optional `TranslateService`).
- Contract analog: `src/files/components/at-file-dock/theme.ts:23-47` (interface, `as const satisfies`, hook classes inside slot strings, `dark:` pairs), `at-file-dock.component.ts:36-93` (`@Dynamic()` 36, `templateUrl` 39, `styleUrl` 40, `implements IDecafComponent` 44, `theme` 46, host/media injects 47-48, `className` 57, `uid` 59, `locale` 61, `refreshing` 63, `enableDarkMode` 65, `elementClass` 79, dark effect 82-86), `at-file-dock.component.spec.ts:26-34` (`expectSlotRendered`), `:115-159` (theme walk and dark test), `at-file-dock.component.scss` (`:host` only), `README.md` (five sections), `src/stories/files/at-file-dock.stories.ts:16-78` (`fn()` spies, `getStoryMeta`, `enterDarkMode()`, `darkModeTemplate`), `src/stories/files/at-file-dock.stories.spec.ts` (three-test story contract).
- Shared contracts and helpers: `IDecafComponent` (`src/lib/shared/interfaces.ts`), `NgxMediaService` (`src/lib/services/media/media.service.ts`), `AngularEngineKeys.DARK_PALETTE_CLASS` (`src/lib/shared/constants.ts`), `generateRandomValue` (exported from `@decaf-ts/for-angular`), `getStoryMeta` (`src/stories/utils/story-meta.ts:34-54`), `darkModeTemplate`/`enterDarkMode` (`src/stories/utils/dark-mode.ts`).
- `@decaf-ts/for-angular` reference checkout: the roadmap records `saaskit: none` for both rows; no upstream component source exists.
