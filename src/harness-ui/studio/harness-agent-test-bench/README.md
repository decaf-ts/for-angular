# HarnessAgentTestBench (`ngx-decaf-harness-agent-test-bench`)

Guide for LLM agents using this component. Read this before writing consumer code or touching the
component internals.

## What it is

The dry-run chat panel of the harness Agent Studio (`src/harness-ui`, entry
`@decaf-ts/for-angular/harness-ui`). It sends the typed prompt to the bound agent through
`HarnessUiApi.testAgent(agent.id, { input })` and renders the conversation: the system sample
bubble, the typed user bubble, the agent output bubble with its provider/model/cost/token meta
line, and the failure alert. Styling comes from `harnessAgentTestBenchTheme` (`theme.ts`); the
component implements `IDecafComponent`, carries `@Dynamic()` and OnPush, and follows the media
service's dark palette. No outputs.

## Consumer API

```html
<ngx-decaf-harness-agent-test-bench
  [agent]="agent"             <!-- AgentProfileView | undefined; default undefined -->
  [className]="extra"         <!-- appended to the root slot -->
  [enableDarkMode]="true"     <!-- follows NgxMediaService.isDarkModeSignal() when true -->
/>
```

| Member | Default | Contract |
| --- | --- | --- |
| `agent` | `undefined` | Input; profile sent to the dry-run endpoint. Without it `run()` returns early and the run button is disabled. |
| `input` | `''` | Public signal; the typed prompt. |
| `busy` | `false` | Public signal; true while a call is in flight. |
| `error` | `undefined` | Public signal; the mapped failure message. |
| `result` | `undefined` | Public signal; the returned `AgentTestBenchResult`. |
| `run()` | - | Returns early without an agent, sets `busy` and clears `error`, then calls `testAgent`; the subscription is tied to the component `DestroyRef`. |
| `uid` | Generated | Unique `IDecafComponent` instance identifier (`dcf-harness-agent-test-bench-*`). |
| `locale` | `''` | Shared `IDecafComponent` locale model. |
| `refreshing` | `false` | Shared `IDecafComponent` refresh model. |
| `className` | `''` | Caller classes appended to the root theme slot. |
| `elementClass` | Computed | Root slot plus caller classes. |
| `enableDarkMode` | `true` | Toggles `AngularEngineKeys.DARK_PALETTE_CLASS` on the host from the media signal. |

## Behavior

- The run button is disabled while no agent is bound or a call is in flight (`!agent() || busy()`).
- The user bubble renders only for a non-blank trimmed prompt.
- A successful call renders the output and the meta line `provider / model · totalCost currency ·
  inputTokens + outputTokens tokens`.
- A failed call resets `busy` and renders the alert through `harnessErrorMessage`, so the message
  never leaks the raw HTTP payload.

## i18n keys

Every string renders through `DcfTranslatePipe`; the keys live in both `src/lib/i18n/data/en.json`
and `pt.json`:

| Key | Rendered on |
| --- | --- |
| `harness.studio.test.title` | Section `aria-label` and heading. |
| `harness.studio.test.dryRun` | Header pill. |
| `harness.studio.test.sample` | System sample bubble. |
| `harness.studio.test.placeholder` | Prompt input placeholder. |
| `harness.studio.test.run` | Run button label. |

## data-testid contract (do not regress)

| testid | Element |
| --- | --- |
| `agent-test-result` | Result wrapper (absent before the first successful run). |
| `agent-test-output` | Agent output bubble. |
| `agent-test-meta` | Provider/model/cost/token meta line. |
| `agent-test-input` | Native prompt input. |
| `agent-test-run` | Native run button. |
| `agent-test-error` | Error paragraph with `role="alert"`. |

The spec and the Error story `play` select these hooks; the theme hook classes
(`dcf-harness-agent-test-bench__*`) are styling only.

## Gotchas

- **The dark palette comes from the media service, not from CSS alone.** Without the
  `IDecafComponent` effect the `dark:` utilities never match; the effect toggles
  `dcf-palette-dark` on the host (asserted by the spec).
- **Keep the `role="alert"` on the error paragraph and the translated section `aria-label`.**
  Both are part of the accessibility contract.
- **No off-palette hex.** Colours come from the Tailwind palette utilities in `theme.ts`, each with
  its `dark:` counterpart; the solid primary button keeps its fill in both palettes with white
  text.
- **`run()` re-reads `agent()` on every call.** Rebinding the input mid-flight does not change the
  request already in progress.

## Spec

```bash
npm run test:fast -- --include='**/harness-agent-test-bench*.spec.ts'
```

`harness-agent-test-bench.component.spec.ts` proves the no-agent disabled rule, the run/result/
error transitions through the fake API, the data-testid contract, every theme slot through the DOM,
the `IDecafComponent` surface and the dark palette reaction.
