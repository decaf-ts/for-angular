# Progress bar — TailAdmin parity, gradient and palette inputs

**Approved**: 2026-12-17 - user: "adicioona a etapa da tarefa, checar, se nao tiver implementar, com base nessa que vc mandou, deixa o print e a url pra ele poder verificar ... adiciona dois novos inputs na progress bar (gradient padrao false), palette array de (objeto: {color: hexa | class, rule: < X | > Y} - alternar a cor de acordo com o progresso."

## Problem

`ngx-decaf-progress` renders one determinate shape: a 2 px rounded track with a solid
`bg-primary-500` fill and an optional free-text label above the bar. The TailAdmin reference page the
owner sent draws four variants - stacked unlabeled bars, a percent label at the right of the bar, a
white percent label inside the fill, and the same bar in four heights - and paints the fill as a
two-tone gradient. A consumer today cannot place the percent where the reference draws it, cannot
choose a bar height, cannot ask for the gradient, and cannot make the fill colour change with the
value; recreating any of those means wrapping the component with extra markup and local colours that
bypass `theme.ts`.

When this ships, one component covers the four reference variants with an opt-in `gradient` (off by
default, so existing consumers render exactly as today) and a `palette` input that switches the fill
colour through `<`, `>`, `<=` and `>=` value rules, while the reference print and URL stay recorded
so the owner verifies the result side by side.

## Shape

Reuse the existing component, its `theme.ts` slot map and its spec/story instead of adding a second
progress component: the colour decision is a computed over the clamped value plus the input array,
and it runs in `DcfProgressComponent` so the repo's Vitest spec reaches it through the DOM.

1. consumer template -> `DcfProgressComponent` (exists) - receives `value`, `max`, `label`, `gradient`, `palette`, `labelPosition`, `size`
2. `DcfProgressComponent` (exists) - clamps the value (`normalizedValue`), derives the rounded percent label, and resolves ONE fill colour source: palette rule match -> gradient slot -> default slot
3. `theme.ts` (exists) - supplies `row`, `track` (height-free), `fill` geometry, `fillColor`, `gradient`, `percentLabel`, `innerLabel`, `indeterminate` and the `progressSizes` record
4. `progress.component.html` (exists) - renders wrapper, above label, bar row (track + outside percent), fill (gradient / palette class / inline hex) and inner percent
5. `progress.component.spec.ts` (exists) - proves every input through the rendered DOM
6. `src/stories/progress.stories.ts` (exists) - exhibits the reference variants, gradient, palette and dark palette

```mermaid
flowchart LR
    A["consumer inputs (exists) 1"] --> B["DcfProgressComponent (exists) 2"]
    B --> C["theme.ts slots (exists) 3"]
    C --> D["progress.component.html (exists) 4"]
    B --> D
    D --> E["progress.component.spec.ts (exists) 5"]
    D --> F["progress.stories.ts (exists) 6"]
```

**Changes underneath**

| Front | What changes |
| --- | --- |
| domain | `IProgressTheme` splits the fill into geometry + colour and gains `row`, `percentLabel`, `innerLabel`; new local unions `ProgressLabelPosition`, `ProgressSize` and interface `IProgressPaletteEntry`; no shared type changes, so nothing else branches on them |
| stored data | nothing to migrate - the component renders and persists nothing |
| readers | the component spec, its README and `src/stories/progress.stories.ts` read the new inputs and slots; no app page or consumer inside this repository uses `ngx-decaf-progress` outside the story |

```mermaid
erDiagram
    DcfProgressComponent ||--|| IProgressTheme : "renders slots from"
    DcfProgressComponent ||--o{ IProgressPaletteEntry : "evaluates in order"
```

Data: none - the component renders values it receives and persists nothing.
New: nothing - read only. One-way constraints: the `palette` entry shape and rule grammar are the
public contract carried by Landing.

## Surface

None - nothing consumed outside; the additive surface is two inputs (`gradient`, `palette`), two
placement inputs (`labelPosition`, `size`), one theme slot split, one exported palette entry type and
one `aria-valuetext` attribute. No route, no stored shape, no dependency.

## Landing

| One-way door | Literal shape | Alternative rejected |
| --- | --- | --- |
| The `palette` entry contract | `interface IProgressPaletteEntry { color: string; rule: string; }` and `readonly palette = input<IProgressPaletteEntry[]>([])`; `rule` parses `^\\s*(<=\|>=\|<\|>)\\s*(-?\\d+(?:\\.\\d+)?)\\s*$`, first matching entry wins, declared order; compared against the rounded percent 0-100; an unparsable rule is skipped, never thrown | A map object keyed by threshold (`{ '50': '#...' }`) - object key order is not a contract and cannot express `<` vs `<=` without a second structure; an array of `{min, max, color}` - two bounds per entry make overlapping entries ambiguous and lose the owner's literal `< X` grammar |
| The placement inputs and their unions | `readonly labelPosition = input<ProgressLabelPosition>('above')` with `'above' \| 'outside' \| 'inside'`, and `readonly size = input<ProgressSize>('default')` with `'small' \| 'default' \| 'medium' \| 'large' \| 'xlarge'` mapping to `h-1.5 \| h-2 \| h-3 \| h-4 \| h-5` | A boolean pair (`labelInside`, `labelOutside`) - permits the impossible both-true state and a third rendering; a free numeric `height` - leaks raw sizing into the consumer API and bypasses the theme record |
| The gradient default and colour precedence | `readonly gradient = input<boolean>(false)`; with no palette match the fill uses the gradient slot only when `gradient` is true, else `bg-primary-500`; a palette match wins over both | Making the gradient the default - it would repaint every existing consumer and contradicts the owner's "gradient padrao false"; layering gradient and palette class on one element - two background utilities resolve by compiled CSS order, the recorded trap in `decaf-angular-styling` |

Nothing else in this change is hard to reverse: class strings, slot names and the story are internal
to the repository and reversible in one commit.

## Criteria

### S1: reference parity in the existing component (P1)

The four variants the owner's print draws render from the existing component with no wrapping markup.

**Acceptance Criteria**

1. WHEN neither `gradient` nor `palette` is set THEN the component SHALL render the current default: track `h-2` (the `default` size), `rounded-full`, `bg-gray-200 dark:bg-gray-700`, fill `bg-primary-500`, and the `label` above the bar. The nine baseline tests SHALL keep passing.
2. WHEN `labelPosition` is `outside` and the bar is determinate THEN the component SHALL render the rounded percent to the right of the track in the `percentLabel` slot (`ms-auto text-end text-sm font-medium text-gray-800 dark:text-white/90`); the values 40/100, 7/10 and 30/100 SHALL render `40%`, `70%` and `30%`.
3. WHEN `labelPosition` is `inside` and the bar is determinate THEN the component SHALL render the rounded percent inside the fill, centered, in the `innerLabel` slot with white text; WHEN `indeterminate` is true THEN neither the outside nor the inside percent SHALL render.
4. The component SHALL expose `size` as `'small' | 'default' | 'medium' | 'large' | 'xlarge'`, defaulting to `'default'`, mapping to track heights `h-1.5`, `h-2`, `h-3`, `h-4` and `h-5`, so the five heights the print draws are reachable and the absent input keeps `h-2`.
5. WHEN `gradient` is true and the bar is determinate THEN the fill SHALL carry the gradient slot `bg-linear-to-r from-primary-500 to-primary-700`; WHEN it is false THEN the fill SHALL carry exactly the default `bg-primary-500` and no gradient utility.
6. The progressbar SHALL expose `aria-valuetext` equal to the rounded percent when determinate, and SHALL omit it when indeterminate, keeping `role="progressbar"`, `aria-valuemin="0"`, the resolved `aria-valuemax` and the determinate `aria-valuenow`.
7. The white inner label SHALL reach at least 4.5:1 against both gradient stops: `primary-500` is `#5b2ecc` (7.77:1 on white) and `primary-700` is darker (higher ratio), in both palettes.

### S2: the palette input (P1)

The fill colour follows the value through ordered rules.

**Acceptance Criteria**

8. `palette` SHALL default to `[]` and accept `IProgressPaletteEntry[]`; the FIRST entry, in declaration order, whose rule matches the rounded percent SHALL win, even when a later entry also matches; an empty array or no match SHALL keep the default fill.
9. The rule parser SHALL accept `< X`, `> Y`, `<= X` and `>= Y` with optional whitespace and decimal thresholds, and SHALL compare against the rounded percent (0-100) so the rule matches the number the label shows; `< 50` at 49.6 SHALL NOT match and at 49.4 SHALL match.
10. IF a rule cannot be parsed THEN the component SHALL skip that entry without throwing, and entries after it SHALL still be evaluated; an invalid color or rule SHALL never leave the fill without a colour.
11. WHEN the winning `color` matches `^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$` THEN the fill SHALL receive it as an inline `background-color`; any other value SHALL be applied as class tokens on the fill and the default `bg-primary-500` and gradient slots SHALL NOT be applied, so exactly one colour source renders.
12. The component SHALL apply palette resolution to determinate progress only; indeterminate progress SHALL keep its current `indeterminate` slot untouched. Class colours may carry `dark:` variants (Tailwind compiles them); a hex applies unchanged in both palettes, documented in the README.

### S3: theme, story and documentation (P1)

Every class lives in the theme, every state is exhibited, and the reference is recorded.

**Acceptance Criteria**

13. The component SHALL keep every class string the new markup uses in `progressTheme` (or `progressSizes`); the template SHALL bind no literal utility class, and the theme contract spec SHALL walk every slot and every `progressSizes` key through the DOM.
14. The story file SHALL add the stories `LabelOutside`, `LabelInside` (gradient on, matching the print), `Sizes`, `Gradient` and `Palette`, register `gradient`, `palette`, `labelPosition` and `size` in the controls, and extend the dark-mode story so the new variants are reachable in the dark palette.
15. The component README SHALL document the four new inputs, the palette rule grammar and first-match precedence, the percent scale, hex versus class application, the dark-mode caveat and the backwards-compatibility guarantee.
16. The delivery SHALL record the reference URL `https://angular-demo.tailadmin.com/progress-bar` and the print `workdocs/ai/reports/tailadmin-progressbar/progress-bar.png` in `checks.md` and `REPORT.md` so the owner verifies side by side, and SHALL NOT add or commit any screenshot (`POLICY.md`, 2026-12-16).
17. The scoped gates SHALL pass: the component spec suite, both `tsc --noEmit` projects, `rtk proxy npm run lint` and `npm run storybook:build`.
18. The existing contracts SHALL be preserved: value clamping, `aria-valuenow` absence when indeterminate, the dark palette host class under `enableDarkMode`, the `IDecafComponent` members and the barrel exports.

## Out of scope

| Excluded | Why |
| --- | --- |
| Square bar ends (`rounded-xs`) from the print's default card | The current component and the print's own multiple-sizes card use rounded ends; keeping `rounded-full` at every size avoids a public radius input for a 1 px difference (assumption below) |
| The reference's `brand-300 -> brand-600` gradient stops | White 10 px text over `brand-300`-equivalent `primary-300` does not reach 4.5:1; the product keeps white-label contrast with `primary-500 -> primary-700` (assumption below) |
| Indeterminate percent label | There is no value to print; the reference has no indeterminate variant |
| New colour tokens or palette changes | The styling skill forbids new colours; all stops and defaults come from the existing primary scale |
| Storybook visual-regression or screenshot evidence | `POLICY.md` (2026-12-16): port/parity specs produce no screenshots |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Gradient stops | `from-primary-500 to-primary-700` | The print's `from-brand-300` end fails 4.5:1 behind the white inner label; 500 is the brand base at 7.77:1 and 700 is darker. Owner said only "gradient padrao false", not the stops | n |
| Bar ends | `rounded-full` at every size | The current component and the print's sizes card both use rounded ends; adding a radius input for the print's `rounded-xs` default card is surface nobody asked for | n |
| Rule scale | rounded percent, 0-100 | The label shows the rounded number; a rule matching a different number than the user reads is a defect. Owner said `< X \| > Y` without naming the unit | n |
| `labelPosition` + `label` | `label` keeps rendering above; `outside`/`inside` add the percent at the chosen position | Backwards compatibility: existing consumers pass `label` and expect it above; the reference's "label" is the percent, which the new placement renders | n |
| Sizes beyond the four drawn | five entries, `default` = today's `h-2` | The print draws `h-1.5` (default/label cards) and `h-2..h-5` (sizes card); `default` must keep today's height for compatibility | n |
| Class colours and the consumer build | applied as class tokens; the consumer's Tailwind build must emit them | The library cannot compile arbitrary consumer class strings; a hex always works. Documented in README | n |
| Hex colours and dark mode | unchanged in both palettes | A hex is one authored colour; the consumer picks it. Class colours can carry `dark:` variants for a palette-aware choice | n |
| Palette with indeterminate | ignored | No value exists to compare; keeping the indeterminate slot avoids inventing a second animation path | n |

**Open questions:** none - all resolved above; the `n` rows are flagged for review in `REPORT.md`.

## Sources

- Owner task request (ai-memory prompt page `prompts/wave4-lane-p-progress-planner.md`, 2026-12-17) - settles the two inputs, the default of `gradient` and the palette entry shape.
- TailAdmin live reference `https://angular-demo.tailadmin.com/progress-bar` and its print `workdocs/ai/reports/tailadmin-progressbar/progress-bar.png` (git-ignored, owner-supplied) - the visual target: four variants, percent labels, heights, gradient look. Captured DOM in `evidence/REFERENCE.md`.
- `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md` (2026-12-16) - no screenshot criteria, checks or proofs; narrative visual note only.
- `src/lib/components/progress/progress.component.ts`, `theme.ts`, `progress.component.html`, `progress.component.spec.ts`, `README.md`, `src/stories/progress.stories.ts` - the base implementation, contracts and story set this change extends.
- `workdocs/ai/skills/decaf-angular-component/SKILL.md`, `decaf-angular-styling/SKILL.md` - theme-slot, OOCSS/utility-first and palette-token rules applied here.
