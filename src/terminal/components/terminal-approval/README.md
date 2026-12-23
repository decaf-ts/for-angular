# TerminalApprovalComponent (`ngx-decaf-terminal-approval`)

Guide for LLM agents using this component. Read this before writing consumer code or touching the
component internals.

## What it is

Approval card for one pending tool call of the terminal surface. It shows the tool name, its
description, the shell command, the reason approval is required and the remaining arguments as
pretty-printed JSON, then emits the user's decision. The component is presentation-only: it owns no
state, performs no I/O and never calls the API itself — the host performs the call after the
decision. Every visual class comes from [`theme.ts`](./theme.ts) (`terminalApprovalTheme`) and the
host palette follows `NgxMediaService` (`dcf-palette-dark`).

## Consumer API

Lives in the secondary entry point `@decaf-ts/for-angular/terminal`; `TerminalSurfaceComponent`
binds it, standalone import works too.

```ts
import { TerminalApprovalComponent } from '@decaf-ts/for-angular/terminal';
```

```html
<ngx-decaf-terminal-approval
  [payload]="activeApproval()"  <!-- tool call awaiting approval; default null -->
  [reason]="reason()"           <!-- host reason overriding the payload reason; default null -->
  [disabled]="busy() !== null"  <!-- blocks every decision and the cancel; default false -->
  (decideEvent)="decide($event)"     <!-- { approved: true | false } -->
  (cancelEvent)="cancelActive()"     <!-- dismiss without a decision -->
/>
```

Contract members (`IDecafComponent`): `className` (caller classes joined to the root slot), `uid`
(`dcf-terminal-approval-<random>`), `locale`, `refreshing`, `enableDarkMode` (default `true`) and
`elementClass`. Registration through the decaf dynamic registry comes from `@Dynamic()`.

## Behavior contracts

- **Unknown tool fallback**: a missing or empty `toolName` renders the translated "Unknown tool"
  text, never an empty cell.
- **Gated rows**: the description, reason, command and arguments rows render only when their value
  exists; without arguments the stacked arguments row disappears entirely.
- **Decision**: "Allow once" emits `{ approved: true }` and "Reject" emits
  `{ approved: false }`, each exactly once per click.
- **Cancel**: the "Cancel" button and the Escape key emit `cancelEvent` once.
- **Disabled guard**: `disabled: true` blocks all three emissions, disables all three buttons and
  is not bypassed by Escape.
- **Reason precedence**: the `reason` input wins over the payload `reason`; when both are absent
  the reason row is hidden.
- **Arguments rendering**: `argumentsText` is two-space `JSON.stringify` of the payload arguments,
  with a non-JSON value falling back to `String(value)`.

## DOM and selector contract

- Root: `[data-terminal-approval]` with `role="group"` and the translated
  `agent.terminal.approval.title` name.
- Rows: one `[data-terminal-approval-row]` per rendered details row (tool always, then
  description, reason, command and the stacked arguments row).
- Command: the `<code>` inside the command row carries `[data-terminal-approval-command]`.
- Arguments: the `<pre tabindex="0">` carries `[data-terminal-approval-arguments]`.
- Hook classes kept for existing selectors: `terminal-approval`, `terminal-approval__header`,
  `terminal-approval__mark`, `terminal-approval__heading`, `terminal-approval__title`,
  `terminal-approval__subtitle`, `terminal-approval__chip`, `terminal-approval__details`,
  `terminal-approval__row`, `terminal-approval__row--stacked`, `terminal-approval__term`,
  `terminal-approval__value`, `terminal-approval__value--code`, `terminal-approval__command`,
  `terminal-approval__arguments`, `terminal-approval__hint`, `terminal-approval__actions` and the
  three `terminal-approval__button--*` variants. They ride inside the theme slots; new code
  selects by the `data-*` attributes or roles.
- No project-authored static id exists on the card; it is repeatable by design.
- Buttons and the arguments block keep their outline focus indicator; never replace it with
  `focus:outline-hidden`, the outline is their only indicator.

## Gotchas

- Do not regress the disabled guard: `onApprove`, `onReject` and `onCancel` each check
  `disabled()` and return before emitting. A host that disables the card while a request is in
  flight relies on it.
- The arguments `<pre>` keeps `tabindex="0"` so keyboard users can scroll long JSON.
- Dark mode has two layers: the host class from the media effect (`dcf-palette-dark`) and the
  `dark:` utilities inside every slot. Keep both; a slot without its `dark:` counterpart drifts
  between palettes.
- The deny button keeps the error palette (`border-error-500`, `text-error-600`, hover tint
  `hover:bg-error-50`); the allow button keeps the success palette. Do not swap or add colours.
- Do not add `ChangeDetectionStrategy.OnPush` or host class metadata: the port contract keeps the
  component config as shipped and binds classes in the template.
- The `agent.terminal.approval.*` keys are not in the catalogs; `AgentTranslateFallbackPipe`
  renders the English fallbacks. Do not hardcode the copy into the template.

## Testing

```bash
npm run test:fast -- --include='**/terminal-approval.component.spec.ts'
```

The spec proves every theme slot through the rendered DOM (`expectSlotRendered`), the behavior
contracts (unknown-tool fallback, gated rows, pretty JSON, the three emissions, Escape, the
disabled guard), the `IDecafComponent` surface and the dark on/off reaction.

## Kit composition (2026-12-23)

Actions are `ngx-decaf-button`s, right-aligned, order Cancel, Reject (danger outline), Allow once (success); the mark and the pending chip are `ngx-decaf-badge`. The theme sets no font-size or control height.

## Layout and contract (owner reference, 2026-12-23)

Title "Permission required", muted status line, monospace block (`$ command`, or tool name plus description, reason and arguments), then a radiogroup of flat numbered rows: 1 Allow, 2 Always allow this command, 3 Allow and switch to `<ngx-decaf-select>` (only when `payload.choices` is non-empty), Deny, and a last borderless input ("Tell the model what to do instead…"). One solid Confirm button; Enter on a row or in the input confirms, Space selects, arrows move focus. Default selection is Deny. Escape still emits `cancelEvent`.

New OPTIONAL fields (backward compatible): `TerminalApprovalPayload.choices: TerminalApprovalChoice[]` (`{ value, label }`), `TerminalApprovalPayload.defaultChoice`, `TerminalApprovalPayload.choicesLabel` (replaces the row-3 label "Allow and switch to"; the i18n text stays the default), and on `TerminalApprovalDecision`: `always`, `choice`, `instead`. Mapping: Allow `{approved:true}`; Always `{approved:true, always:true}`; Choices `{approved:true, choice}`; Deny `{approved:false}`; free text `{approved:false, instead}`. `TerminalApprovalPayload.disableAlways: true` hides the "Always allow this command" row and renumbers the rows below it; a host that cannot remember the decision sets it, so the user is never offered a choice that lasts one call. `ngx-decaf-terminal-surface` forwards the decision untouched. The consumer that produces `choices` and applies `choice`/`always`/`instead` is outside this repository.

Choices picker (row 3): `TerminalApprovalChoice` also takes optional `icon` (kit Tabler icon name, e.g. `shield`, `alert-circle`) and `tone` (`'default' | 'primary' | 'warning' | 'danger'`, colours from the theme tokens). The trigger shows icon + label + chevron in the tone; the panel is a kit `ngx-decaf-dropdown` opening upward, one `ngx-decaf-dropdown-item` per choice (icon + label in tone, check on the selected one).

## Theme override

`theme` is an optional `Partial<ITerminalApprovalTheme>` input merged over `terminalApprovalTheme` with `mergeTheme` (one level: an object slot keeps its sibling keys); the template reads the merged `resolvedTheme()`. Absent, the rendered classes are identical to the default theme. Proof: the `theme input overrides one slot` case in the spec.

## Free-text input fill

The `field` slot uses `[&_input]:bg-transparent!`. Keep the `!`: a host with an unlayered global field rule (the harness paints every `input.border`) otherwise fills the input and it shows as a box inside the row.
