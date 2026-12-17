# HarnessMemorySkillsComponent (`ngx-decaf-harness-memory-skills`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

Memory-skill management surface for the harness `memory` plugin (`src/harness-ui`, entry
`@decaf-ts/for-angular/harness-ui`). It renders the discovered memory-backed skills with
Rename, Merge and History actions, a live **before/after link-rewrite preview**, the
scope/eval/evolution/root confirmation gates, an evolution opt-out badge, the custom skill
root form and the reversible history ledger with undo. Presentation-only: the host supplies
the catalogue, discovery links, ledger and settings and applies the emitted intents through
the `memory` plugin controller. Styling comes from `harnessMemorySkillsTheme` (`theme.ts`);
the component implements `IDecafComponent`, carries `@Dynamic()` and OnPush, and follows
the media service's dark palette.

## Consumer API

```html
<ngx-decaf-harness-memory-skills
  [available]="isPluginEnabled('memory')"  <!-- false renders nothing; default true -->
  [skills]="skills"                        <!-- HarnessMemorySkillView[]; default [] -->
  [links]="links"                          <!-- HarnessMemoryDiscoveryLink[]; default [] -->
  [settings]="settings"                    <!-- HarnessMemorySkillSettings | null; default null -->
  [history]="ledger"                       <!-- HarnessMemoryHistoryEntry[]; default [] -->
  [busy]="busy"                            <!-- true disables the actions; default false -->
  [error]="error"                          <!-- failed-operation message, role="alert"; default null -->
  [className]="extra"
  (applyRequest)="apply($event)"           <!-- HarnessMemoryApplyRequest -->
  (historyRequest)="loadHistory($event)"   <!-- skill id -->
  (settingsSave)="saveSettings($event)"    <!-- HarnessMemorySkillSettingsUpdate -->
  (discoveryRefresh)="discover()"
  (undoRequest)="undo($event)"             <!-- ledger entry id -->
/>
```

`uid`, `locale`, `refreshing`, `enableDarkMode` and `elementClass` complete the
`IDecafComponent` surface. The alias `HarnessMemorySkills` is exported beside the class.
`headingId`, `fieldId(key)` and `fieldHintId(key)` derive every ARIA id from `uid`, so a
caller-supplied `uid` keeps the label/`aria-describedby` pairs unique.

## Preview and confirmation rules

- `buildMemoryRenamePreview` and `buildMemoryMergePreview` (`../harness-memory.types`, not
  part of this folder) produce the before/after rows, the scope/eval facts and the
  `blockedReasons`; this component only renders them.
- Apply is disabled while `memoryPreviewBlockers(preview, confirmation)` returns any
  blocker, and no `applyRequest` is emitted while one remains. The blocker list renders
  as `memory-apply-blockers`; the blocked preview renders `memory-preview-blocked`.
- A custom-root rename or any merge touching the custom root requires
  `rootVerified`; merge scope, eval count and evolution opt-out require their own
  acknowledgements. Confirmations reset when a panel opens and closes.
- Panel drafts reset on open and close; `close()` clears the selected skill, the merge
  sources and every confirmation.

## Custom root and evolution settings

`openSettings()` seeds the drafts from `settings.customRoot` (or `''`) and
`settings.evolutionEnabled` (or `true`). A non-empty draft must pass
`isValidMemorySkillRoot` (absolute path); an invalid draft marks `aria-invalid`, renders
the inline error and disables Save. Submit emits `{ customRoot: string | null,
evolutionEnabled: boolean }`; an empty input emits `customRoot: null`, restoring the
built-in root.

## i18n keys (consumer-owned `harness.memory.skills.*`)

| Key | Params |
| --- | --- |
| `title`, `hint`, `refresh`, `close`, `cancel`, `empty`, `tableCaption` | - |
| `error` | `{ message }` |
| `root.button`, `root.title`, `root.label`, `root.hint`, `root.invalid`, `root.deduped`, `root.save` | - |
| `evolution.toggle`, `evolution.hint`, `evolution.optOutBadge` | - |
| `rename.title` | `{ name }` |
| `rename.action`, `rename.label`, `rename.hint`, `rename.apply` | - |
| `merge.title` | `{ name }` |
| `merge.action`, `merge.sources`, `merge.noSources`, `merge.scopeTitle`, `merge.inScope`, `merge.outOfScope`, `merge.noScope`, `merge.evalTitle`, `merge.confirmScope`, `merge.confirmEval`, `merge.confirmEvolution`, `merge.apply` | - |
| `merge.evalCount` | `{ count }` |
| `history.title` | `{ name }` |
| `history.action`, `history.empty`, `history.from`, `history.undo`, `history.close` | - |
| `col.name`, `col.layer`, `col.root`, `col.links`, `col.version`, `col.actions` | - |
| `preview.title`, `preview.summary` (`{ changed, unchanged, readOnly }`), `preview.noLinks`, `preview.before`, `preview.after`, `preview.state`, `preview.readOnly`, `preview.changed`, `preview.unchanged` | - |
| `blocker.<reason>` | - |

The keys are consumer-owned: the library catalog only ships what it owns. Never add
invented copy for a missing key.

## data-testid contract (do not regress)

| Scope | testids |
| --- | --- |
| Surface | `memory-skills`, `memory-discovery-refresh`, `memory-root-open`, `memory-skills-error` |
| Settings | `memory-root-panel`, `memory-root-input`, `memory-evolution-toggle`, `memory-root-save`, `memory-root-cancel` |
| Rename | `memory-rename-panel`, `memory-rename-name`, `memory-rename-confirm-root`, `memory-rename-apply`, `memory-rename-cancel`, `memory-rename-<id>` |
| Merge | `memory-merge-panel`, `memory-merge-scope`, `memory-merge-eval`, `memory-merge-confirm-scope`, `memory-merge-confirm-eval`, `memory-merge-confirm-evolution`, `memory-merge-confirm-root`, `memory-merge-apply`, `memory-merge-cancel`, `memory-merge-<id>`, `memory-merge-source-<id>` |
| History | `memory-history-panel`, `memory-history-empty`, `memory-history-entry`, `memory-undo`, `memory-history-close`, `memory-history-<id>` |
| Table | `memory-skills-empty`, `memory-skills-table`, `memory-skill-row` (`data-skill`, `data-layer`) |
| Preview | `memory-rewrite-preview`, `memory-preview-empty`, `memory-preview-row` (`data-changed`), `memory-preview-blocked`, `memory-apply-blockers` |
| Field errors | `memory-field-error` (both inline field errors) |

The opt-out badge keeps `data-state="opt-out"`; preview badges keep
`data-state="changed" | "unchanged" | "read-only"`.

## Gotchas

- **The dark palette comes from the media service, not from CSS alone.** Without the
  `IDecafComponent` effect the `dark:` utilities never match; the effect toggles
  `dcf-palette-dark` on the host (asserted by the spec).
- **The preview/confirmation logic is not here.** `buildMemoryRenamePreview`,
  `buildMemoryMergePreview`, `memoryPreviewBlockers`, `canApplyMemoryPreview` and
  `toMemoryApplyRequest` live in `../harness-memory.types` and are proven by their own
  33-test spec. Changing them changes every consumer; this component only renders and
  emits.
- **No off-palette hex.** Colors come from the Tailwind palette utilities in `theme.ts`,
  each with its `dark:` counterpart. The `hms__*` hook classes are carried by the slots;
  do not drop them when editing the theme.
- **Keep the native controls.** The inputs, selects, table and buttons (labels,
  `aria-invalid`, `aria-describedby`, table caption, button `title`) are the accessibility
  contract; do not swap them for library primitives.
- **The `uid` input feeds the ARIA ids.** A caller-supplied `uid` keeps
  `headingId`/`fieldId`/`fieldHintId` consistent; never derive ids from the skill name.
- **The `hms__*` classes are spec selectors** for the slot contract; the spec reads every
  class from the theme constant, never hardcodes one.

## Spec

```bash
npm run test:fast -- --include='**/harness-memory-skills*.spec.ts'
```

`harness-memory-skills.component.spec.ts` proves the availability gate, the table and
opt-out badge, the empty state, discovery refresh, the rename/merge previews and
confirmation gates, the history ledger and undo, the custom-root validation and save, the
evolution toggle, every theme slot and badge state through the DOM, the `IDecafComponent`
surface and the dark palette reaction.
