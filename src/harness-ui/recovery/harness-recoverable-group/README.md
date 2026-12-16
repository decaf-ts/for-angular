# HarnessRecoverableGroupComponent (`ngx-decaf-harness-recoverable-group`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

Sidebar **Recoverable** group for interrupted sessions in the harness Sessions screen
(`src/harness-ui`, entry `@decaf-ts/for-angular/harness-ui`). It lists every session the
server marked `awaiting-decision` with an `interrupted` badge so a user landing on Sessions
can still find them even when the inline chat card is not on screen. Purely
presentational: the host supplies the undecided items (from the shared
`HarnessRecoveryService`) and handles `openSession`. Styling comes from
`harnessRecoverableGroupTheme` (`theme.ts`); the component implements `IDecafComponent`,
carries `@Dynamic()` and OnPush, and follows the media service's dark palette.

## Consumer API

```html
<ngx-decaf-harness-recoverable-group
  [items]="recovery.undecided()"     <!-- SessionAutoResumeItem[]; default [] -->
  [className]="extra"                <!-- appended to the root slot -->
  [enableDarkMode]="true"            <!-- follows NgxMediaService.isDarkModeSignal() when true -->
  (openSession)="openRecoverable($event)" <!-- emits the chosen session id -->
/>
```

`uid`, `locale`, `refreshing` and `elementClass` complete the `IDecafComponent` surface.

## Empty, title and badge rules

- `items` empty renders nothing: no group element, no heading, no list, no placeholder.
  The host must not mount the component while the plugin is disabled.
- The visible title is `item.title?.trim() || item.sessionId`, so a blank or missing title
  falls back to the session id.
- Each row is a native `<button type="button">` with the raw title (or session id) as its
  `title` attribute, so the full text stays available when the visible title is
  ellipsized. The button carries the `:focus-visible` ring; the badge is decorative text
  on the button, so screen readers announce the title followed by "interrupted".

## i18n keys and literal fallbacks

| Key | Fallback |
| --- | --- |
| `resume.recoverable.label` | `Recoverable` |
| `resume.recoverable.badge` | `interrupted` |

Both render through `AgentTranslateFallbackPipe` (`translateFallback`), so a missing key
shows the literal fallback instead of the raw key. The `resume.recoverable.*` keys are
consumer-owned; the library does not add them to its catalogs.

## data-testid contract (do not regress)

| testid | Element |
| --- | --- |
| `recoverable-group` | Root group (absent when nothing renders). |
| `recoverable-<sessionId>` | One native item button. |
| `recoverable-label` | Uppercase group label. |
| `recoverable-title` | Ellipsized item title inside the button. |
| `recoverable-badge` | `interrupted` badge inside the button. |

## Gotchas

- **The dark palette comes from the media service, not from CSS alone.** Without the
  `IDecafComponent` effect the `dark:` utilities never match; the effect toggles
  `dcf-palette-dark` on the host (asserted by the spec).
- **Keep the native button.** Enter/Space, focusability, the `title` attribute and the
  focus-visible ring are the accessibility contract; do not swap it for a div or a library
  primitive.
- **No off-palette hex.** Colors come from the Tailwind palette utilities in `theme.ts`,
  each with its `dark:` counterpart. The `rcg-*` hook classes are carried by the slots; do
  not drop them when editing the theme.
- **The component never navigates or fetches.** It emits `openSession`; the host owns the
  navigation and the recovery service.

## Spec

```bash
npm run test:fast -- --include='**/harness-recoverable-group*.spec.ts'
```

`harness-recoverable-group.component.spec.ts` proves the empty list, the labelled rows,
the session-id fallback, the emitted `openSession`, every theme slot through the DOM, the
`IDecafComponent` surface and the dark palette reaction.
