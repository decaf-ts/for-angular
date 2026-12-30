# TerminalSurfaceComponent (`ngx-decaf-terminal-surface`)

Guide for LLM agents using this component. Read this before writing consumer code or touching the
component internals.

## What it is

Composition root of the terminal interaction surface. It receives the pending interactions of one
session, lists them in a rail, and delegates the active row to `TerminalQuestionComponent` or
`TerminalApprovalComponent` in the detail region. The component is presentation-only: it owns no
state, performs no I/O and never calls the API itself — the host page settles the interaction after
the emitted answer or cancellation. Every visual class comes from [`theme.ts`](./theme.ts)
(`terminalSurfaceTheme`, 19 slots) and the host palette follows `NgxMediaService`
(`dcf-palette-dark`).

## Consumer API

Lives in the secondary entry point `@decaf-ts/for-angular/terminal`; standalone import works too.

```ts
import { TerminalSurfaceComponent } from '@decaf-ts/for-angular/terminal';
```

```html
<ngx-decaf-terminal-surface
  [interactions]="interactions()"   <!-- TerminalInteractionSnapshot[]; default [] -->
  [activeId]="activeId()"           <!-- requested id; default null -->
  [title]="selectedTitle()"         <!-- heading; default '' -->
  [disabled]="busy() !== null"      <!-- blocks every action; default false -->
  (selectEvent)="select($event)"         <!-- selected interaction id -->
  (answerEvent)="answer($event)"         <!-- { id, answer } for questions and approvals -->
  (cancelEvent)="cancel($event)"         <!-- { id } -->
/>
```

Contract members (`IDecafComponent`): `className` (caller classes joined to the root slot), `uid`
(`dcf-terminal-surface-<random>`), `locale`, `refreshing`, `enableDarkMode` (default `true`) and
`elementClass`. Registration through the decaf dynamic registry comes from `@Dynamic()`. The
component consumes `ngx-decaf-terminal-question` and `ngx-decaf-terminal-approval`; it never
re-implements them.

## Behavior contracts

- **Pending filter**: rows whose `status` is not `pending` are filtered out; a non-array
  `interactions` payload normalizes to an empty list (DECAF-895 guard) and renders the empty state
  without throwing.
- **Active resolution**: the requested `activeId` when that row is still pending, otherwise the
  first pending row, otherwise `null` (the dashed select prompt).
- **Rail labels**: approvals show the tool name; questions show the first question header, then its
  question text; both fall back to the interaction id.
- **Selection**: clicking a rail item emits `selectEvent` with its id; it never answers on its own.
- **Question answer**: the delegated question form emits `answeredEvent`, which the surface forwards as
  `answerEvent` = `{ id, answer: { answers } }` for the active row.
- **Approval decision**: the delegated card emits `decideEvent`, forwarded as `answerEvent` =
  `{ id, answer: { approved } }`.
- **Cancel**: the delegated cancel (or its Escape key) emits `cancelEvent` = `{ id }`.
- **Disabled guard**: `disabled: true` blocks the answer, the decision and the cancel; the surface
  returns before emitting, and the child controls are disabled too.

## DOM and selector contract

- Root: `[data-terminal-surface]`; the section binds `elementClass()`.
- Rail items: one `[data-terminal-surface-item]` button per pending row, bound with
  `[ariaPressed]` while active.
- Detail region: `[data-terminal-surface-detail]` with `role="region"` and a translated name.
- Count: the pending count keeps `role="status"` and `aria-live="polite"`.
- Hook classes kept for existing selectors: `terminal-surface`, `terminal-surface__header`,
  `terminal-surface__heading`, `terminal-surface__title`, `terminal-surface__count`,
  `terminal-surface__count-value`, `terminal-surface__body`, `terminal-surface__rail`,
  `terminal-surface__list`, `terminal-surface__list-item`, `terminal-surface__item`,
  `terminal-surface__item--active`, `terminal-surface__item-kind`, `terminal-surface__item-label`,
  `terminal-surface__empty`, `terminal-surface__empty-title`, `terminal-surface__empty-hint`,
  `terminal-surface__detail` and `terminal-surface__select-prompt`. They ride inside the theme
  slots; new code selects by the `data-*` attributes or roles.
- No project-authored static id exists on the surface; it is repeatable by design.

## Gotchas

- Do not regress the DECAF-895 guard: `pending` must keep normalizing a non-array payload to `[]`.
- The rail item binds ONE `[class]` expression that chooses `theme.itemActive` or `theme.item`;
  never add a second full-string `[class]` binding or a `[class.*]` state binding.
- Do not add `ChangeDetectionStrategy` to the surface (program policy 2026-12-16) and do not move
  classes into the `.scss`: the stylesheet is the `:host` block only.
- Dark mode has two layers: the host class from the media effect (`dcf-palette-dark`) and the
  `dark:` utilities inside every slot. Keep both; a slot without its `dark:` counterpart drifts
  between palettes.
- The `agent.terminal.surface.*` keys live in `src/lib/i18n/data/en.json` and `pt.json`;
  `AgentTranslateFallbackPipe` still supplies the English fallback when no translation backend is
  registered. Do not hardcode the copy into the template.
- The body stacks at 720px (`max-[720px]:grid-cols-1`) and the rail caps its height there
  (`max-[720px]:max-h-60 max-[720px]:overflow-y-auto`); neither can be dropped.

## Testing

```bash
npm run test:fast -- --include='**/terminal-surface.component.spec.ts'
```

The spec proves every theme slot through the rendered DOM (`expectSlotRendered`), the DECAF-895
regressions, the pending filter, the active resolution, the label fallbacks, the `selectEvent`/`answerEvent`/
`cancelEvent` emissions, the disabled guard, the `IDecafComponent` surface and the dark on/off reaction.

## Kit composition (2026-12-23)

Empty rail uses `ngx-decaf-empty-state`; rail items are `ngx-decaf-button` with `[unstyled]` (colors from the theme). The theme sets no font-size.

## Theme override

`theme` is an optional `Partial<ITerminalSurfaceTheme>` input merged over `terminalSurfaceTheme` with `mergeTheme` (one level: an object slot keeps its sibling keys); the template reads the merged `resolvedTheme()`. Absent, the rendered classes are identical to the default theme. Proof: the `theme input overrides one slot` case in the spec.
