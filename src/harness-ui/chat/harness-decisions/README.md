# HarnessDecisionsComponent (`ngx-decaf-harness-decisions`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

Rich decision cards for the harness chat transcript (`src/harness-ui`, entry
`@decaf-ts/for-angular/harness-ui`). Each decision renders as one card that states the
question, lists its options with consequence and estimate text, marks the recommendation and
the recorded choice, and — while pending — offers one-click choose / discuss actions. Settled
cards are read-only and auditable. Purely presentational: the host supplies decisions and
reacts to the intents. Styling comes from `harnessDecisionsTheme` (`theme.ts`); the component
implements `IDecafComponent`, carries `@Dynamic()` and OnPush, and follows the media
service's dark palette.

## Consumer API

```html
<ngx-decaf-harness-decisions
  [decisions]="decisions"      <!-- readonly HarnessDecision[]; default [] -->
  [className]="extra"          <!-- appended to the root slot -->
  (choose)="onChoose($event)"  <!-- { id: string; option: string } -->
  (discuss)="onDiscuss($event)"<!-- decision id, pending cards only -->
  [enableDarkMode]="true"      <!-- follows NgxMediaService.isDarkModeSignal() when true -->
/>
```

| Member | Default | Contract |
| --- | --- | --- |
| `decisions` | `[]` | Input; decisions rendered in array order. |
| `choose` | - | Output `{ id, option }`; emitted with the decision id and the option label. |
| `discuss` | - | Output `string`; emitted with the decision id, pending cards only. |
| `uid` | Generated | Unique `IDecafComponent` instance identifier. |
| `locale` | `''` | Shared `IDecafComponent` locale model. |
| `refreshing` | `false` | Shared `IDecafComponent` refresh model. |
| `className` | `''` | Caller classes appended to the root theme slot. |
| `elementClass` | Computed | Root slot plus caller classes. |
| `enableDarkMode` | `true` | Toggles `AngularEngineKeys.DARK_PALETTE_CLASS` on the host from the media signal. |

`HarnessDecision` is exported from the entry:

```ts
interface HarnessDecision {
  id: string;
  kind: 'question' | 'approval';
  question: string;
  header?: string;
  options: { label: string; consequence?: string; estimate?: string }[];
  recommendation?: string;
  chosen?: string;
  status: 'pending' | 'answered' | 'approved' | 'rejected' | 'cancelled';
  decidedBy?: string;
  createdAt?: number;
}
```

## Decision, option and status rules

- The empty input renders the explicit empty state with count `0`; no card is fabricated.
- The status pill paints the pass tone for `answered` and `approved`, the fail tone for
  `rejected` and `cancelled`, and the neutral base for `pending`. The card's left accent
  follows the same status mapping (`pending` brand, settled success or danger).
- `kind` paints the question or approval tone; the kind text itself is the raw enum value,
  as before the contract port.
- Options render in array order with A/B/C badges. An option is `chosen` when its label
  equals `decision.chosen` and `recommended` when it equals `decision.recommendation`; the
  badge turns active for either case and the recommendation badge renders inline.
- Only `pending` cards are interactive: their option buttons emit `choose` and the discuss
  button emits `discuss`. Settled cards disable every option (native `disabled`) and hide
  the discuss action.
- A settled card with a `chosen` label renders the chosen line with the optional
  `decidedBy` actor; a settled card without a choice renders no chosen line.
- `header` and per-option `consequence`/`estimate` render only when present.

## i18n keys

The component translates through `DcfTranslatePipe`; the keys are library-owned:

| Key | Use |
| --- | --- |
| `harness.chat.decisions.title` | Header title |
| `harness.chat.decisions.recommended` | Recommendation badge |
| `harness.chat.decisions.discuss` | Discuss action |
| `harness.chat.decisions.chosen` | Chosen line prefix |
| `harness.chat.decisions.empty` | Empty state |

No new key is introduced by the contract port; an unknown status or kind value renders as
stored (the host owns the data).

## data-testid contract (do not regress)

| testid | Element |
| --- | --- |
| `chat-decisions` | Root section (also carries the caller classes). |
| `chat-decisions-count` | Decision count. |
| `chat-decision-<id>` | One card with `data-status` = decision status. |
| `chat-decision-status-<id>` | Status pill of the card. |
| `chat-decision-option-<id>-<index>` | One option button (native `button`, `disabled` when settled). |
| `chat-decision-option-index-<id>-<index>` | A/B/C badge of the option (`aria-hidden`). |
| `chat-decision-discuss-<id>` | Discuss button, pending cards only. |
| `chat-decision-chosen-<id>` | Chosen line, settled cards with a choice only. |
| `chat-decisions-empty` | Empty state with `role="status"`. |

The options list keeps `role="list"`; every option and the discuss button keep their native
`button type="button"` controls and visible focus ring.

## Gotchas

- **The dark palette comes from the media service, not from CSS alone.** Without the
  `IDecafComponent` effect the `dark:` utilities never match; the effect toggles
  `dcf-palette-dark` on the host (asserted by the spec).
- **Keep every data-testid and the `data-status` attribute.** The story `play` functions and
  downstream verification query them; the theme-contract spec asserts the slots through
  this DOM.
- **Every visual class comes from `theme.ts`** — the `dcf-harness-decisions__*` hook
  classes ride along in the slot strings. Do not reintroduce the old `.dc-*` selectors.
- **State variants are complete class strings, never appended to the base slot.** A chosen
  option uses `optionChosen` INSTEAD of `option`, and an active A/B/C badge uses
  `optionIndexActive` INSTEAD of `optionIndex`. Stacking both put competing `bg-*`/`dark:bg-*`
  utilities on one element and the compiled CSS order decided the winner (the chosen success
  surface never painted in light, and the dark active badge painted a dark background with dark
  text, contrast 1.10:1). The spec's cascade test pins the single-state contract against
  `src/assets/core.css`.
- **No off-palette hex and no `color-mix` literals.** Colors come from the Tailwind palette
  utilities in `theme.ts`, each with its `dark:` counterpart.
- **No consumer in `src/app` yet.** Story coverage is the surface; wiring the tag into a
  chat page is a separate task.

## Spec

```bash
npm run test:fast -- --include='**/harness-decisions*.spec.ts'
```

`harness-decisions.component.spec.ts` proves the empty/pending/settled behaviors, the A/B/C
badges, both outputs, every theme slot and map key through the DOM, the `IDecafComponent`
surface and the dark palette reaction; `src/stories/harness-ui/harness-decisions.stories.spec.ts`
proves the story contract.
