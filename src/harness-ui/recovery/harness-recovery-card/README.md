# HarnessRecoveryCardComponent (`ngx-decaf-harness-recovery-card`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

The inline recovery card for interrupted sessions (P1-3 / D3) of the harness Session screen
(`src/harness-ui`, entry `@decaf-ts/for-angular/harness-ui`). It lists the sessions the last
crash or restart interrupted, shows the settle/crash-loop state and the effective
`resume|ask|off` policy, and offers per-row Resume/Dismiss plus Resume all / Dismiss all and
earlier-run acknowledgement. Purely presentational: the host supplies the plugin's
`SessionAutoResumeView` and reacts to the emitted intents through the `session-auto-resume`
controller; the card never starts a turn on its own and renders nothing when the view is empty.
Styling comes from `harnessRecoveryCardTheme` (`theme.ts`); the component implements
`IDecafComponent`, carries `@Dynamic()` and `OnPush`, and follows the media service's dark
palette.

## Consumer API

```html
<ngx-decaf-harness-recovery-card
  [view]="recovery.view()"             <!-- SessionAutoResumeView | null; default null -->
  [busy]="recovery.busy()"             <!-- boolean; default false -->
  [error]="recovery.error()"           <!-- string | null; default null -->
  (resumeRequested)="recovery.resume($event)"
  (dismissRequested)="recovery.dismiss($event)"
  (resumeAllRequested)="recovery.resumeAll()"
  (dismissAllRequested)="recovery.dismissAll()"
  (acknowledgeRequested)="recovery.acknowledge($event)"
/>
```

| Member | Default | Contract |
| --- | --- | --- |
| `view` | `null` | Input; the plugin's current recovery view; `null` or no work renders nothing. |
| `busy` | `false` | Input; disables every action and emits nothing while true. |
| `error` | `null` | Input; server error text rendered in a `role="alert"` line. |
| `resumeRequested` | - | Output `string`; session id to resume. |
| `dismissRequested` | - | Output `string`; session id to dismiss or clear. |
| `resumeAllRequested` | - | Output `void`; resume every undecided session. |
| `dismissAllRequested` | - | Output `void`; dismiss every undecided session. |
| `acknowledgeRequested` | - | Output `string`; earlier run id to acknowledge (delete). |
| `uid` | Generated | `IDecafComponent` instance id; the aria title id is `<uid>-title`. |
| `className` | `''` | Caller classes appended to the root theme slot. |
| `elementClass` | Computed | Root slot plus caller classes. |
| `locale` | `''` | Shared `IDecafComponent` locale model. |
| `refreshing` | `false` | Shared `IDecafComponent` refresh model. |
| `enableDarkMode` | `true` | Toggles `AngularEngineKeys.DARK_PALETTE_CLASS` on the host from the media signal. |

The `HarnessRecoveryDecision` type alias re-exports `SessionAutoResumeDecision` for hosts that
wire the card.

## Row states and policy rules

- A row is one `SessionAutoResumeItem`, keyed by `sessionId` and tagged with its `status` in
  `data-status`: `awaiting-decision`, `queued`, `resuming`, `resumed`, `failed`.
- Only `awaiting-decision` rows get Resume/Dismiss; `resumed` and `failed` rows get a Dismiss
  that clears them from this run's report; `queued`/`resuming` rows are progress-only (no
  buttons). Resume all / Dismiss all render while at least one undecided row exists.
- `view.previousRun === "unsettled"` shows the crash-loop note, the per-row crash note and makes
  `view.unsettledPolicy` the effective policy; otherwise `view.policy` is. The effective policy
  always shows in the header chip (`policy: resume|ask|off`) and in `data-policy`.
- A `failed` row with an `error` renders it as a `role="alert"` diagnostic.
- Earlier runs (`view.earlierRuns`) render in their own section, one Acknowledge button per run.

## Selection limit

`rows()` renders every progress row but caps undecided rows at `view.selectionLimit`; the hidden
remainder renders the `recovery-more` note ("+N more sessions need a decision"). A negative
`selectionLimit` means no cap, and nothing is hidden.

## data-testid contract (do not regress)

| testid | Element |
| --- | --- |
| `recovery-card` | Root `role="region"` with `aria-labelledby`, `aria-busy`, `data-policy`. |
| `recovery-title` | The `<h2>` that `aria-labelledby` points at (unique per instance). |
| `recovery-policy-chip` | Effective-policy chip. |
| `recovery-crash-loop` | Crash-loop note, `role="status"`. |
| `recovery-error` | Card-level error, `role="alert"`. |
| `recovery-row-list` | The `<ul role="list">` of progress rows. |
| `recovery-row-<sessionId>` | One `<li>` with `data-status`. |
| `recovery-row-title` | Row title (falls back to the session id when blank). |
| `recovery-row-meta` | Row progress label. |
| `recovery-row-error` | Failed-row diagnostic, `role="alert"`. |
| `recovery-row-crash-note` | Crash-loop row note. |
| `recovery-resume-<sessionId>` / `recovery-dismiss-<sessionId>` | Undecided-row actions. |
| `recovery-clear-<sessionId>` | Resumed/failed-row dismiss. |
| `recovery-more` | Hidden-undecided note, `role="status"`. |
| `recovery-resume-all` / `recovery-dismiss-all` | All-actions row. |
| `recovery-earlier` / `recovery-earlier-<runId>` / `recovery-ack-<runId>` | Earlier-runs section, run row and its Acknowledge button. |

## Gotchas

- **The dark palette comes from the media service, not from CSS alone.** Without the
  `IDecafComponent` effect the `dark:` utilities never match; the effect toggles
  `dcf-palette-dark` on the host (asserted by the spec).
- **Never reuse a static aria id.** `titleId` is derived from the generated `uid` (monotonic
  sequence), so several cards on one page keep distinct `aria-labelledby` targets.
- **`view` is the only render gate.** `null`, an empty view and a view where `recoveryHasWork`
  is false all render nothing; do not add a placeholder.
- **Every action is a native `<button type="button">`** and no-ops while `busy`; a host that
  shows its own spinner still owns the busy flag.
- **No off-palette hex.** Colors come from the Tailwind palette utilities in `theme.ts`, each
  with its `dark:` counterpart.
- **The row/view math lives in `../harness-recovery.types.ts`** (`recoveryEffectivePolicy`,
  `recoveryUndecidedItems`, `recoveryStatusLabel`, `recoveryHasWork`); changing it changes every
  recovery consumer.

## Spec

```bash
npm run test:fast -- --include='**/harness-recovery-card*.spec.ts'
```

`harness-recovery-card.component.spec.ts` proves the empty/null gate, every row status, the
crash-loop note and effective policy, the failed diagnostic, the selection limit (including the
negative case), earlier-run acknowledgement, the busy lockout, every `theme.ts` slot, the
`IDecafComponent` surface and the dark palette reaction.
