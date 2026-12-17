# HarnessWorkspaceFilesTab (`ngx-decaf-harness-workspace-files-tab`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

Directory-tree tab of a harness workspace (`src/harness-ui`, entry
`@decaf-ts/for-angular/harness-ui`). Bound to one `workspaceId`, it lists the current
directory, navigates into folders with a small back-stack, emits `fileSelected` for a file
selection and opens an inline preview below the tree through the hosted
`ngx-decaf-harness-file-preview` component. Images load through the raw blob endpoint
(`workspaceFileBlob`); markdown, code and plain text load through the bounded text endpoint
(`workspaceFile`). Styling comes from `harnessWorkspaceFilesTabTheme` (`theme.ts`); the
component implements `IDecafComponent`, carries `@Dynamic()` and OnPush, and follows the
media service's dark palette.

## Consumer API

```html
<ngx-decaf-harness-workspace-files-tab
  [workspaceId]="workspaceId()"  <!-- string | null; default null -->
  (fileSelected)="onFile($event)" <!-- WorkspaceDirectoryEntry -->
  [className]="extra"            <!-- appended to the root slot -->
  [enableDarkMode]="true"        <!-- follows NgxMediaService.isDarkModeSignal() when true -->
/>
```

| Member | Kind | Contract |
| --- | --- | --- |
| `workspaceId` | input, default `null` | Workspace whose directory tree is listed; a change resets history, path and entries and loads `.`. |
| `fileSelected` | output | Emits the clicked `WorkspaceDirectoryEntry` before the inline preview opens; directories never emit. |
| `entries` | signal | Current directory entries (`WorkspaceDirectoryEntry[]`). |
| `loading` | signal | `true` while a directory request is in flight; the root binds `aria-busy`. |
| `error` | signal | Last directory load failure, or `null`. |
| `currentPath` | signal | Path of the listed directory; `.` is the root. |
| `history` | signal | Back-stack of parent paths for `goUp`. |
| `previewPath` | signal | Workspace-relative path of the previewed file, or `null`. |
| `previewKind` | signal | Rendering mode chosen by `filePreviewKind`. |
| `previewText` | signal | Text loaded for markdown, code or plain-text previews. |
| `previewImageUrl` | signal | Object URL for an image preview, or `null`. |
| `previewLoading` | signal | `true` while the preview request is in flight. |
| `previewError` | signal | Last preview load failure, or `null`. |

Public methods: `reload()` reloads the current path; `load(workspaceId, path)` loads one
directory; `activate(entry)` navigates a directory or selects a file; `openPreview(workspaceId,
entry)` loads the inline preview; `reloadPreview()` retries the preview; `closePreview()`
clears the preview; `goUp()` returns through the back-stack. `uid`, `locale` and `refreshing`
complete the `IDecafComponent` surface.

## API flow and preview lifecycle

Every load calls `HarnessUiApi.workspaceFiles(workspaceId, { path })` and records either the
`WorkspaceDirectoryResult` entries/path or a mapped `harnessErrorMessage`. Directory activation
pushes the current path onto `history` and loads the entry path; `goUp` pops the stack and
reloads that path. File activation emits `fileSelected` and calls `openPreview`, which:

1. revokes any previous image object URL;
2. resolves the kind with `filePreviewKind` and resets the preview signals;
3. fetches `workspaceFileBlob` for images (creating an object URL on success) or
   `workspaceFile` for everything else;
4. records failures in `previewError` and offers `reloadPreview`.

`closePreview` clears every preview signal and revokes the image URL; the destroy hook revokes
any remaining image URL.

## Data-testid contract

Static testids only; no dynamic testid or generated id:

- `workspace-files` (root), `workspace-files-path` (current path), `workspace-files-up` (up
  button), `workspace-files-state` (no-workspace, loading and empty status messages),
  `workspace-files-error`, `workspace-files-retry`, `workspace-files-list`,
  `workspace-files-entry` (every entry button);
- `workspace-files-preview`, `workspace-files-preview-path`,
  `workspace-files-preview-close`, `workspace-files-preview-state`,
  `workspace-files-preview-error`, `workspace-files-preview-retry`.

ARIA wiring stays: `aria-busy` on the root, `role="status"` on the no-workspace, loading,
empty and preview-loading states, `role="alert"` on both error blocks, `role="list"` on the
entry list, `aria-hidden` on the directory/file glyphs, translated `aria-label`s on the up
and close buttons, and `title` on the preview path.

## Translation keys

Library-owned keys: `harness.workspaces.goUp`, `harness.workspaces.pick`,
`harness.workspaces.filesLoading`, `harness.workspaces.filesEmpty`, `harness.common.retry`,
`harness.workspaces.preview.close` and `harness.workspaces.fileLoading`.
`harness.workspaces.preview` is consumer-owned (listed in the entry README), so the template
keeps the key but no library catalog gains it.

## Gotchas

- **Hook classes are the `dcf-` contract**: `dcf-harness-workspace-files` and its `__*`
  children live in `theme.ts`; do not select the old flat classes. The directory marker is
  the `entryDirectory` slot (repeating every base token of `entry` plus
  `dcf-harness-workspace-files__entry--directory`), not a state class.
- **Image object URLs**: `openPreview` revokes the previous URL before each request, closing
  revokes it, and the destroy hook revokes any active URL. Do not skip the revoke or the
  component leaks blob URLs.
- **Preview state resets before the request**; a failure keeps the tree usable and shows
  `workspace-files-preview-error` with its retry.
- **`workspaceId` changes reset the tree**: history, current path and entries clear before
  loading `.`; with no workspace the `pick` status renders and the API is not called.
- **No `src/lib` relative imports** in production code; import library symbols from
  `@decaf-ts/for-angular`.

## Spec

`harness-workspace-files-tab.component.spec.ts` proves the eight behaviors (load, loading,
empty, error and retry, directory list and marker, navigation with the back-stack, file
selection and preview, axe), every theme slot through the DOM, the `IDecafComponent`
surface and the dark-palette reaction; the story spec proves the nine stories.

```bash
npm run test:fast -- --include='**/workspaces/harness-workspace-files-tab/harness-workspace-files-tab.component.spec.ts' --include='**/harness-workspace-files-tab.stories.spec.ts'
```
