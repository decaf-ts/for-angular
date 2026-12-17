# HarnessAgentLibrary (`ngx-decaf-harness-agent-library`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

The Agent Studio screen of the harness (`src/harness-ui`, entry `@decaf-ts/for-angular/harness-ui`).
It loads agent profiles from `HarnessUiApi.agents`, lists them with a case-insensitive search
filter, and hosts `HarnessAgentEditor` and `HarnessAgentTestBench` for the selected profile. The
editor's save/publish requests are forwarded to the API; both leave the screen in a reloaded state.
It renders through `harness-agent-library.component.html` and the `harnessAgentLibraryTheme` slots
(`theme.ts`); it implements `IDecafComponent`, carries `@Dynamic()` and OnPush, and follows the media
service's dark palette.

## Consumer API

```html
<ngx-decaf-harness-agent-library />
```

No product inputs or outputs beyond the shared `IDecafComponent` surface.

| Member | Default | Contract |
| --- | --- | --- |
| `uid` | Generated | Instance id (`dcf-harness-agent-library-<value>`). |
| `locale`, `refreshing`, `className`, `elementClass`, `enableDarkMode` | `''`, `false`, `''`, computed, `true` | Shared `IDecafComponent` surface; `enableDarkMode` toggles `AngularEngineKeys.DARK_PALETTE_CLASS` from the media signal. |
| `loading`, `error`, `message` | `false`, `undefined`, `undefined` | Screen state signals. |
| `agents`, `selected`, `versions`, `search` | `[]`, `undefined`, `[]`, `''` | Loaded rows, the selected profile, the selected profile's versions and the filter text. |
| `selectedId` | Computed | Id of the selected profile, if any. |
| `filteredAgents` | Computed | Case-insensitive filter over name, description and model. |
| `onSearch(event)` | - | Reads the filter input value into `search`. |
| `initials(label)` | - | Avatar text: `–` fallback, two uppercase letters for one word, first letters of the first two words. |
| `ngOnInit()`, `select(agent)`, `createNew()`, `save(request)`, `publish()` | - | Screen actions; `load` and `loadVersions` stay private. |

## States and API calls

- **Loading:** `ngOnInit` sets `loading` and the root keeps `aria-busy` until the list settles.
- **Error:** a failed list or save renders the `role="alert"` banner through `harnessErrorMessage`;
  a failed versions load resets to an empty list instead.
- **Empty:** no rows (or no filter match) renders the `role="status"` empty notice.
- **Selection:** the first row is auto-selected after load; `select` clears error/message and loads
  versions; `createNew` clears selection, versions and messages.
- **Save:** create versus update follows the current selection, sets `Saved`, reloads the list and
  selects the saved profile. **Publish:** guards on a selection, sets `Published v<revision>`,
  updates the selected revision/published revision/published timestamp, then reloads versions and
  list.
- API calls: `agents`, `agentVersions`, `createAgent`, `updateAgent`, `publishAgent`, every
  subscription tied to the component `DestroyRef`.

## i18n keys

Every rendered string except the two hardcoded messages is a `harness.*` key resolved through
`DcfTranslatePipe`: `harness.studio.title`, `hierarchy.list.title`, `agentic.title`, `action.new`,
`list.{label,filter,agents,empty,note}`, `editor.draft` and `versions.title`. No key is added.

## data-testid contract (do not regress)

| testid | Element |
| --- | --- |
| `studio-agents-page` | Root section, carries `aria-busy`. |
| `studio-hierarchy-link`, `studio-team-run-link` | Header router links. |
| `studio-agent-new` | New-profile action. |
| `studio-agent-search` | Search filter input. |
| `studio-agent-row` | Each agent list row. |
| `studio-agent-<id>` | Each agent card button; selected cards expose `aria-pressed`. |
| `studio-agent-publish-state-<id>` | Per-card published/draft badge. |
| `studio-agent-status` | Saved/published message paragraph (`role="status"`). |
| `studio-agent-versions`, `studio-agent-version-<revision>` | Versions section and rows. |

Accessibility structure: the error keeps `role="alert"`, the message and empty states keep
`role="status"`, both lists keep `role="list"`, and the list aside keeps its translated `aria-label`.

## Gotchas

- The `Saved` and `Published v<revision>` messages are hardcoded on purpose (no i18n key exists for
  them); do not translate them in a contract-only change.
- The studio grid is three columns from `xl`, two from `md` with the bench spanning both, and one
  below `md`, all through Tailwind responsive utilities; the component SCSS holds only the host
  layout rule.
- `cardActive` and `cardPublishDraft` are complete class strings that repeat their base slot
  classes; binding only the variant slot drops the base layout.
- The hosted `<ngx-decaf-harness-agent-test-bench>` still imports its component from the flat
  `../harness-agent-test-bench.component` path; the test-bench port moves it and updates that
  import line.

## Spec

`harness-agent-library.component.spec.ts` — nine behavior tests plus the theme-slot,
`IDecafComponent` and dark-palette tests. Run:

`npm run test:fast -- --include='**/harness-agent-library*.spec.ts'`
