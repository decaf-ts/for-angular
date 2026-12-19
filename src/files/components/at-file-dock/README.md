# AtFileDockComponent (`ngx-decaf-at-file-dock`)

Guide for LLM agents using this component. Read this before writing consumer code or touching the
component internals.

## What it is

Presentational dock that lists the `@path` tokens of a draft whose relative path exists in the
workspace index, so only real references are shown. It owns no state and performs no I/O: the host
passes the draft text and the indexed paths, the dock computes the mentions and emits the removal
span or the activated path. Every visual class comes from [`theme.ts`](./theme.ts)
(`atFileDockTheme`) and the host palette follows `NgxMediaService` (`dcf-palette-dark`).

## Consumer API

Lives in the secondary entry point `@decaf-ts/for-angular/files` and is used by
`AtFileComposerComponent`; standalone import works too.

```ts
import { AtFileDockComponent } from '@decaf-ts/for-angular/files';
```

```html
<ngx-decaf-at-file-dock
  [draft]="draft"          <!-- current draft text; default '' -->
  [indexed]="indexed"      <!-- workspace-relative paths present in the index; default [] -->
  [enabled]="enabled"      <!-- feature gate; false renders nothing; default true -->
  (removeEvent)="onRemove($event)" <!-- { start, end } span of a removed token -->
  (openEvent)="onOpen($event)"     <!-- relative path of an activated reference -->
/>
```

Contract members (`IDecafComponent`): `className` (caller classes joined to the root slot),
`uid` (`dcf-at-file-dock-<random>`), `locale`, `refreshing`, `enableDarkMode` (default `true`) and
`elementClass`. Registration through the decaf dynamic registry comes from `@Dynamic()`.

## DOM and selector contract

- Root: `[data-at-file-dock]` with `role="group"` and the translated `at.file.dock.aria` name.
- Rows: one `[data-at-file-row]` per mention, in draft order.
- Hook classes kept for existing selectors: `at-file-dock`, `at-file-dock__row`,
  `at-file-dock__path`, `at-file-dock__remove`. They ride inside the theme slots; new code selects
  by the `data-*` attributes or roles.
- The path button carries `title` with the full relative path and truncates with an ellipsis; the
  remove button carries the translated `at.file.dock.remove` label with `{name}` replaced.
- Both buttons keep their outline focus indicator (`focus-visible:outline-*`); never replace it
  with `focus:outline-hidden`, the outline is their only indicator.

## Behavior contracts

- **Indexed-only filtering**: only tokens whose relative path (or directory, with its trailing
  slash) exists in `indexed` are listed; `@missing.txt` never renders.
- **Enabled gate**: `enabled: false` computes no mentions and renders nothing.
- **Empty state**: no indexed mentions renders no dock element at all.
- **Removal span**: `removeEvent` emits `{ start, end }` read against the draft text the host supplied;
  the host owns the draft edit.
- **Activation**: `openEvent` emits the relative path; the host decides what opening means.

## Gotchas

- Do not regress the emitted removal span into a token string: the composer removes exactly that
  slice from its draft, so the offsets must come from `draftMentions`, never from a re-scan.
- Do not add `ChangeDetectionStrategy.OnPush` or host class metadata: the contract keeps the
  component config as shipped and binds classes in the template.
- Dark mode has two layers: the host class from the media effect (`dcf-palette-dark`) and the
  `dark:` utilities inside every slot. Keep both; a slot without its `dark:` counterpart drifts
  between palettes.

## Testing

```bash
npm run test:fast -- --include='**/at-file-dock.component.spec.ts'
```

The spec proves the five behaviour contracts, every theme slot through the rendered DOM
(`expectSlotRendered`), the `IDecafComponent` surface and the dark on/off reaction.
