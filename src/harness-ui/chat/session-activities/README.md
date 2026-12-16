# HarnessSessionActivitiesComponent (`ngx-decaf-harness-session-activities`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

One collapsible **Activities** group for the harness Session panel (`src/harness-ui`, entry
`@decaf-ts/for-angular/harness-ui`). Sections arrive already projected from `session-activity`
contributions; the component renders the enabled, non-empty ones in order, each with a live count
and its items. It never fetches or writes: the host owns the data. Styling comes from
`harnessSessionActivitiesTheme` (`theme.ts`); the component implements `IDecafComponent`, carries
`@Dynamic()` and OnPush, and follows the media service's dark palette.

## Consumer API

```html
<ngx-decaf-harness-session-activities
  [sections]="sections"       <!-- readonly HarnessSessionActivitySection[]; default [] -->
  [className]="extra"         <!-- appended to the root slot -->
  [enableDarkMode]="true"     <!-- follows NgxMediaService.isDarkModeSignal() when true -->
/>
```

| Member | Default | Contract |
| --- | --- | --- |
| `sections` | `[]` | Input; projected sections, one per contributor. |
| `open` | `true` | Public signal; whether the group body is expanded. |
| `toggle()` | - | Flips `open`; the native toggle button calls it. |
| `uid` | Generated | Unique `IDecafComponent` instance identifier. |
| `locale` | `''` | Shared `IDecafComponent` locale model. |
| `refreshing` | `false` | Shared `IDecafComponent` refresh model. |
| `className` | `''` | Caller classes appended to the root theme slot. |
| `elementClass` | Computed | Root slot plus caller classes. |
| `enableDarkMode` | `true` | Toggles `AngularEngineKeys.DARK_PALETTE_CLASS` on the host from the media signal. |

No outputs. `statusLabelKey`, `statusLabelFallback` and `timeLabel` are public helpers the
template uses; they are not part of the consumer contract.

## Section projection and ordering

`sessionActivityViews(sections)` (`session-activities-model.ts`) projects the input:

- a section with `enabled: false` or zero items is omitted entirely (no header, no empty card);
- enabled sections order by `order` ascending, defaulting to `SESSION_ACTIVITY_DEFAULT_ORDER`
  (200), then by `key` via `localeCompare`;
- `count` is the visible item count; `uncounted: true` hides the section badge and excludes the
  section from the total;
- the group renders no `session-activities` element when every section is filtered out.

## i18n keys and fallbacks

The group title and every status label render through `AgentTranslateFallbackPipe`
(`translateFallback`), so a missing key shows the literal fallback instead of the raw key:

| Key | Fallback |
| --- | --- |
| `harness.sessionPanel.activities` | `Activities` |
| `harness.sessionPanel.activityStatus.attention` | `Action required` |
| `harness.sessionPanel.activityStatus.running` | `Running` |
| `harness.sessionPanel.activityStatus.waiting` | `Waiting` |
| `harness.sessionPanel.activityStatus.done` | `Done` |
| `harness.sessionPanel.activityStatus.failed` | `Failed` |
| `harness.sessionPanel.activityStatus.canceled` | `Canceled` |
| `harness.sessionPanel.activityStatus.inactive` | `Inactive` |

The `harness.*` keys are consumer-owned; the library does not add them to its catalogs. An
unknown contribution status is normalized to `inactive` upstream in
`normalizeSessionActivityItem`, so the component only ever renders these seven.

## data-testid contract (do not regress)

| testid | Element |
| --- | --- |
| `session-activities` | Root group (absent when nothing renders). |
| `session-activities-toggle` | Native `<button>` with `aria-expanded`. |
| `session-activities-count` | Total badge, `role="status"`; rendered only when a visible section is counted. |
| `session-activity-<key>` | One section (also `data-section-id`). |
| `session-activity-count-<key>` | Section badge with `aria-live="polite"`; absent for `uncounted`. |
| `session-activity-item-<key>-<id>` | One item row with `data-status`, `title` = detail or text. |

Each item renders its status dot (`aria-hidden`), the text, the optional detail, the optional
literal string time and the status label. Non-string times render no time label.

## Gotchas

- **The dark palette comes from the media service, not from CSS alone.** Without the
  `IDecafComponent` effect the `dark:` utilities never match; the effect toggles
  `dcf-palette-dark` on the host (asserted by the spec).
- **Keep every data-testid and status key.** Downstream verification and the story's `play`
  functions query them; the hook classes `dcf-harness-session-activities__*` are the spec's
  selectors.
- **Do not count uncounted sections.** The total is the sum of counted section counts only; a
  fully uncounted input renders no total badge.
- **The projection rules live in `session-activities-model.ts`** (29 tests). This component only
  renders `sessionActivityViews`; changing ordering or filtering there changes every consumer.
- **No off-palette hex.** Colors come from the Tailwind palette utilities in `theme.ts`, each
  with its `dark:` counterpart.

## Spec

```bash
npm run test:fast -- --include='**/harness-session-activities*.spec.ts' --include='**/session-activities-model*.spec.ts'
```

`harness-session-activities.component.spec.ts` proves the section rules, ordering, the testid
contract, the seven status labels and fallbacks, every theme slot and dot status through the DOM,
the `IDecafComponent` surface and the dark palette reaction.
