# TerminalQuestionComponent (`ngx-decaf-terminal-question`)

Guide for LLM agents using this component. Read this before writing consumer code or touching the
component internals.

## What it is

Form that collects answers for a batch of terminal questions. Each
`TerminalQuestionItem` renders as a `fieldset` with a `legend` and, when it carries options, the
single- or multi-select option list plus a free-text "Other" field; questions without options
render one free-text (or secret) answer field. The form is presentation-only: it owns the
selection state, validates locally and emits the collected answers; the host performs the API
call. Every visual class comes from [`theme.ts`](./theme.ts) (`terminalQuestionTheme`) and the host
palette follows `NgxMediaService` (`dcf-palette-dark`).

## Consumer API

Lives in the secondary entry point `@decaf-ts/for-angular/terminal`; `TerminalSurfaceComponent`
binds it, standalone import works too.

```ts
import { TerminalQuestionComponent } from '@decaf-ts/for-angular/terminal';
```

```html
<ngx-decaf-terminal-question
  [questions]="activeQuestions()"  <!-- TerminalQuestionItem[]; default [] -->
  [disabled]="busy() !== null"     <!-- blocks every control; default false -->
  (answeredEvent)="submitAnswer($event)" <!-- { answers: TerminalQuestionAnswer[] } -->
  (cancelEvent)="cancelActive()"         <!-- dismiss without answering -->
/>
```

Contract members (`IDecafComponent`): `className` (caller classes joined to the root slot), `uid`
(`dcf-terminal-question-<random>`), `locale`, `refreshing`, `enableDarkMode` (default `true`) and
`elementClass`. Registration through the decaf dynamic registry comes from `@Dynamic()`. The
public `invalid` signal reports whether the last submit attempt found an unanswered question.

## Behavior contracts

- **Single-select**: choosing an option replaces the previous selection of that question.
- **Multi-select**: `multiSelect: true` toggles the chosen label in and out of the selection.
- **Custom answer**: the free-text field is stored per question; an option question always offers
  it as "Other".
- **Validation**: submitting with any question that has neither a selection nor custom text sets
  `invalid`, renders the `role="alert"` error and emits nothing; the error clears on the next
  selection or custom input.
- **Submit**: a valid submit prevents the browser default and emits one `answeredEvent` result whose
  answers follow the question order; the custom text is trimmed before emission.
- **Reset**: changing `questions` resets selections, custom texts and `invalid`.
- **Disabled guard**: `disabled: true` blocks toggles, custom input, submit and cancel, and
  disables the inputs and buttons.
- **Secret answers**: `secret: true` renders a `password` input with
  `autocomplete="new-password"`.

## DOM and selector contract

- Root: `[data-terminal-question]` on the `novalidate` form with the translated
  `agent.terminal.question.form` name.
- Groups: one `[data-terminal-question-group]` `fieldset` per question with its `legend`.
- Options: one `[data-terminal-question-option]` label per option, wrapping its radio/checkbox,
  inside `[data-terminal-question-options]` (the only vertical scroll list).
- Inputs: `[data-terminal-question-input]` on every text/password input (custom or answer); the
  own-answer row sits beside the scroll list, never inside it.
- Error: `[data-terminal-question-error]` on the `role="alert"` invalid paragraph.
- **Per-instance ids**: every generated id (`${uid()}-q<index>-<suffix>`), the radio group `name`
  (`${uid()}-q<index>`) and every label `for` derive from `uid()`; no static per-index id exists,
  so two forms on one page never collide or duplicate ids. Helpers: `questionId(index, suffix)` and
  `questionName(index)`.
- Hook classes kept for existing selectors: `terminal-question`, `terminal-question__group`,
  `terminal-question__legend`, `terminal-question__prompt`, `terminal-question__hint`,
  `terminal-question__options`, `terminal-question__option`, `terminal-question__control`,
  `terminal-question__option-body`, `terminal-question__option-label`,
  `terminal-question__option-description`, `terminal-question__field`,
  `terminal-question__field-label`, `terminal-question__input`, `terminal-question__footer`,
  `terminal-question__error`, `terminal-question__actions`, `terminal-question__button` and
  `terminal-question__button--primary`. They ride inside the theme slots; new code selects by the
  `data-*` attributes or roles.

## Gotchas

- Do not reintroduce a static id or radio name: repeatable elements must derive their ids from
  `uid()`, and every `for` must resolve to a rendered id (the spec asserts both).
- Do not regress the disabled guard in `toggle`, `setCustom`, `onSubmit` and `onCancel`; the host
  disables the form while a request is in flight.
- The submit button is disabled while there are no questions; do not remove that binding.
- The custom text is preserved raw in the state and trimmed only on submit; keep it that way.
- Dark mode has two layers: the host class from the media effect (`dcf-palette-dark`) and the
  `dark:` utilities inside every slot. Keep both; a slot without its `dark:` counterpart drifts
  between palettes.
- Do not add `ChangeDetectionStrategy.OnPush` or host class metadata: the port contract keeps the
  component config as shipped and binds classes in the template.
- Never bring back `truncate`, `overflow-x-hidden` or a fixed single-line row: the option label
  and the whole description stack in a column (`optionBody`), the number stays at the top and
  long words break (`break-words`). The multi-select description is indented to align with its
  checkbox label (`optionDescriptionIndented`). No horizontal overflow at any width.
- Footer: keep `ml-auto` on `actions`. The footer wraps; without it the actions drop to the left
  on the wrapped line.
- Left line: the header, the option rows, the own-answer row, the footer and the error share one
  horizontal padding (`px-2`) inside the card, so the badge, the question, the numbers and the
  hint start on the same line, while each option row's box extends past that line by its own
  padding (the host strips the root border and padding through `className`). Do not compensate with
  negative margins: they overflow the card once the host removes the root padding.
- Type tokens: every text slot sets its size from the kit scale (`text-sm` base, `text-xs` one step
  below) so nothing is inherited from a host with another font size; `--dcf-font-size` (14 px,
  16 px in large windows) drives both size and line height. Control heights still come from the kit
  components.
- The own-answer row must stay outside the `[data-terminal-question-options]` scroll list. The
  scroll list is capped at `max-h-[45dvh]`; the flex chain `min-h-0` down from the root lets it
  shrink inside a host `max-h-[60dvh]` card without a second scrollbar, keeping the own-answer row
  and the footer in view.
- The `agent.terminal.question.*` keys live in `src/lib/i18n/data/en.json` and `pt.json`;
  `AgentTranslateFallbackPipe` still supplies the English fallback when no translation backend is
  registered. Do not hardcode the copy into the template.

## Testing

```bash
npm run test:fast -- --include='**/terminal-question.component.spec.ts'
```

The spec proves every theme slot through the rendered DOM (`expectSlotRendered`), the behavior
contracts (single/multi select, custom text, validation, ordered emission, reset, secret input,
disabled guard), the per-instance ids and group names, the `IDecafComponent` surface and the dark
on/off reaction.

## Kit composition (2026-12-23)

Built on kit components imported from `@decaf-ts/for-angular`: numbered clickable option rows (single-select: `ngx-decaf-button` unstyled, a click only selects, never submits; multi-select: `ngx-decaf-checkbox` marker, row click toggles), free-text answer `ngx-decaf-input` / `ngx-decaf-password-field` (secret), Enter submits, right-aligned Dismiss then Submit `ngx-decaf-button`s. Font sizes come from the kit type tokens (`text-sm` base on question, labels, descriptions, numbers and field; `text-xs` on badge, error and hint), applied to the badge and checkbox label through their `theme` inputs; control heights still come from the kit. `data-terminal-question-input` now sits on the wrapper of the kit field, not on a native input.

## Layout (owner reference, 2026-12-23)

Per question: a card with a stacked header (outlined `ngx-decaf-badge` with `header` under the question text, both on the content left line), an option panel with the flat scroll list (max height about half the window, `overflow-y` auto; each row `n.` at the top + bold label on the first line with the whole wrapping description under it) and, outside the scroll list, the borderless free-text answer row (number n+1 centred on the field text line, placeholder "Enter your answer…", always present, Enter submits). In multi-select rows the number, the checkbox and the first line of the label share one line; single and multi labels and descriptions use the same size as the field text. Spacing uses the kit steps: `gap-4` between questions and before the footer, `gap-3` from the question to its first option and from the options to the own answer, `gap-2` between option rows, `py-2 px-2` inside each row, `gap-1` between a label and its own description. One footer for the form: info icon with the Tab/arrow hint on the left, Dismiss (outline) then Submit (solid) pinned to the right also when the footer wraps. Arrow up/down move focus between rows; Enter/Space select. Pager is not implemented (paging comes later).

## Theme override

`theme` is an optional `Partial<ITerminalQuestionTheme>` input merged over `terminalQuestionTheme` with `mergeTheme` (one level: an object slot keeps its sibling keys); the template reads the merged `resolvedTheme()`. Absent, the rendered classes are identical to the default theme. Proof: the `theme input overrides one slot` case in the spec.

## Free-text input fill

The `field` slot uses `[&_input]:bg-transparent!`. Keep the `!`: a host with an unlayered global field rule (the harness paints every `input.border`) otherwise fills the input and it shows as a box inside the row.
