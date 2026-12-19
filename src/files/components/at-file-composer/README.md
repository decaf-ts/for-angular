# AtFileComposerComponent (`ngx-decaf-at-file-composer`)

Guide for LLM agents using this component. Read this before writing consumer code or touching the
component internals.

## What it is

Codex-style composer that wraps `ngx-decaf-chat-composer` with the files plugin: it loads the
files settings and the workspace index on init, opens the `@path` picker for the active `@` query,
inserts the chosen reference into the draft, lists referenced paths in `ngx-decaf-at-file-dock`,
and protects `@` tokens in pasted text. Every visual class comes from
[`theme.ts`](./theme.ts) (`atFileComposerTheme`) and the host palette follows `NgxMediaService`
(`dcf-palette-dark`).

## Consumer API

Lives in the secondary entry point `@decaf-ts/for-angular/files`.

```ts
import { AtFileComposerComponent } from '@decaf-ts/for-angular/files';
```

```html
<ngx-decaf-at-file-composer
  [value]="draft"          <!-- controlled draft; local edits re-emit; default '' -->
  [sessionId]="sessionId"  <!-- index key; null uses the global index; default null -->
  [disabled]="disabled"    <!-- disables the composer and the @ helpers; default false -->
  [running]="running"      <!-- agent roundtrip in flight; default false -->
  [placeholder]="hint"     <!-- forwarded to the base composer; default null -->
  (valueChange)="draft = $event"   <!-- every draft change -->
  (sendEvent)="send($event)"            <!-- trimmed prompt on send -->
  (stopEvent)="stop()"                  <!-- user stops the running response -->
  (slashQueryEvent)="onSlash($event)"   <!-- active slash query or null -->
  (openPathEvent)="open($event)"        <!-- relative path activated in the dock -->
/>
```

Contract members (`IDecafComponent`): `className`, `uid` (`dcf-at-file-composer-<random>`),
`locale`, `refreshing`, `enableDarkMode` (default `true`) and `elementClass`. Registration through
the decaf dynamic registry comes from `@Dynamic()`.

## Behavior contracts

- **Settings load**: `ngOnInit` requests `GET /files/settings` through `AtFileService`; a failure
  renders the localized `at.file.composer.error` line with `role="alert"`.
- **Lazy index load**: the workspace index (`GET /files/search`) loads on init when the settings
  enable the feature, and again on the first `@` query when no entries are cached.
- **`@` query lifecycle**: an active query opens the picker (`pickerOpen`), the picker delegates
  navigation and selection back into the base composer, and picking closes the query.
- **Reference insertion**: directory entries insert `@relative/` (trailing slash), files insert
  `@relative`; the base composer owns the token replacement.
- **Paste protection**: when `ignorePastedMentions` is not `false`, pasted text containing `@`
  gets word-joiner markers so the tokens stay plain text; pastes without `@` keep native behavior.
- **Error mapping**: `Error`, string, `{ message }` and plain-object failures all render a
  readable message (objects as JSON), never `[object Object]`.
- **Truncated index**: a server cap surfaces as the picker's truncated note.

## DOM and selector contract

- Root: `.at-file-composer` (from the theme `root` slot) with the paste handler; children are
  `ngx-decaf-at-file-dock`, `ngx-decaf-at-file-picker` (inside the gated picker wrapper) and
  `ngx-decaf-chat-composer`.
- Hook classes kept for existing selectors: `at-file-composer`, `at-file-composer__surface`,
  `at-file-composer__picker`, `at-file-composer__error`. New code selects children by tag.
- The dock's remove/open events route to the base composer (`removeAtFileToken`) and to
  `openPathEvent`; the picker's keyboard navigation is forwarded by the composer.

## Gotchas

- Do not regress the paste path: `onPaste` must run before the base composer inserts text, or
  protected mentions insert as real `@` references.
- Keep the dock rendered before the surface: the dock's DOM contract is what the composer spec
  selects for removal.
- Do not add `ChangeDetectionStrategy.OnPush` or host class metadata; classes bind in the template.
- The `@mermaid` sequence diagram in the class JSDoc documents the flow; keep it without a colour
  init line (off-palette literals are a contract violation).

## Testing

```bash
npm run test:fast -- --include='**/at-file-composer.component.spec.ts'
```

The spec proves the settings/index HTTP flow, every behaviour contract, each theme slot in the
state that renders it (`expectSlotRendered`), the `IDecafComponent` surface and the dark on/off
reaction.
