# Agent input family

**Approved**: 2026-11-12 - user: "nao vou conseguir ver hoje, entao vai seguindo fazendo os componentes, dispara 3 lunas em paralelo por vez ... segue as decisoes que tomamos ate aqui e estao na pasta das specs"

## Problem

The agent entry point renders the composer and everything the user attaches or chooses before sending (composer, attachment input, part and preview, slash commands, suggestion dialog and the model, visibility and knowledge base selectors). The components in this family (chat-composer, chat-attachment-input, chat-attachment-part, chat-attachment-preview, chat-slash-commands, chat-suggestion-dialog, chat-model-selector, chat-visibility-selector, chat-knowledge-base-selector) ship the upstream implementation as is: classes without the `Dcf` prefix, no `@Dynamic`, default change detection, per-component SCSS holding the whole visual layer, no `theme.ts`, English literals instead of translated keys, native `<button>`/`<input>` controls where the root library has a component, and Jest-era specs that `ng test` excludes (`src/agent/**/*.spec.ts` in `angular.json` and `tsconfig.spec.json`), so none of their behaviour is proven in this toolchain. They have no Storybook stories in this repository.

When this ships, each component of the family follows the repository component contract (series README rules 1-17), keeps every upstream input, output, selector and behaviour, its upstream tests run as Vitest, and each has the canonical story set including every upstream story.

Upstream contract (read from `src/agent/components/<name>` at the merged commit): the table below lists each component with its upstream test and story counts. Selectors (`ngx-decaf-chat-*`), input/output names and behaviour are kept (AD-008); only the class names change (`Dcf` prefix, AD-007, no aliases).

| Folder | Class | API | Upstream tests | Upstream stories | Native controls today |
| --- | --- | --- | --- | --- | --- |
| `chat-composer` | `ChatComposerComponent` -> `DcfChatComposerComponent` | 9 inputs, 4 outputs | 18 | 5 | 3 |
| `chat-attachment-input` | `ChatAttachmentInputComponent` -> `DcfChatAttachmentInputComponent` | 5 inputs, 3 outputs | 19 | 4 | 2 |
| `chat-attachment-part` | `ChatAttachmentPartComponent` -> `DcfChatAttachmentPartComponent` | 3 inputs, 0 outputs | 10 | 4 | 0 |
| `chat-attachment-preview` | `ChatAttachmentPreviewComponent` -> `DcfChatAttachmentPreviewComponent` | 2 inputs, 1 outputs | 18 | 4 | 1 |
| `chat-slash-commands` | `ChatSlashCommandsComponent` -> `DcfChatSlashCommandsComponent` | 3 inputs, 2 outputs | 15 | 4 | 1 |
| `chat-suggestion-dialog` | `ChatSuggestionDialogComponent` -> `DcfChatSuggestionDialogComponent` | 4 inputs, 2 outputs | 13 | 2 | 3 |
| `chat-model-selector` | `ChatModelSelectorComponent` -> `DcfChatModelSelectorComponent` | 3 inputs, 2 outputs | 14 | 3 | 3 |
| `chat-visibility-selector` | `ChatVisibilitySelectorComponent` -> `DcfChatVisibilitySelectorComponent` | 3 inputs, 1 outputs | 11 | 3 | 2 |
| `chat-knowledge-base-selector` | `ChatKnowledgeBaseSelectorComponent` -> `DcfChatKnowledgeBaseSelectorComponent` | 9 inputs, 6 outputs | 31 | 7 | 11 |

## Shape

Reuses the root lib components (`ngx-decaf-button`, `ngx-decaf-icon`, `ngx-decaf-spinner`, `ngx-decaf-empty-state`, `ngx-decaf-dropdown`, `ngx-decaf-select` and the `form-elements` family), `NgxMediaService` for the dark palette and the repository `theme.ts` pattern. No new dependency.

1. Each component folder under `src/agent/components/` (exists) is rebuilt in place under the component contract: `Dcf<Class>`, `@Dynamic()`, OnPush, signals API, `IDecafComponent` members, Tailwind slots in `theme.ts`, translated keys, library controls
2. `src/agent/public-api.ts` and `src/agent/index.ts` (exist) export each rebuilt component file and its `theme.ts`; every consumer inside the repo is repointed to the new class names in the same change
3. The spec exclusion (exists) in `angular.json` and `tsconfig.spec.json` changes from the wholesale `src/agent/**/*.spec.ts` to one entry per not yet converted folder, and the entries of this family are removed
4. `src/stories/<name>.stories.ts` (new, one per component) and the `en`/`pt` catalogs (exist) gain the stories and keys

```mermaid
flowchart LR
  A[upstream component] -->|1 rebuild| B[agent components: Dcf component + theme]
  B -->|2 exports| C[public-api]
  D[test config] -->|3 lift exclusion| B
  B -->|4 stories, i18n| E[stories and catalogs]
```

**Changes underneath**

| Front | What changes |
| --- | --- |
| domain | class names gain the `Dcf` prefix; inputs, outputs, selectors and behaviour are unchanged |
| stored data | none |
| readers | every file in the repo that imports an old class name of this family (found by grep before editing) is repointed; the `agent-chat` composition root imports the new names |

Data: none - no stored entity is touched.

## Surface

None - nothing consumed outside beyond the package exports named in criterion 1

## Landing

None - names change under the owner decision AD-007 without aliases

## Criteria

### S1: structure and contract (P1)

**Acceptance Criteria**

1. The system SHALL export every `Dcf` class and every `theme.ts` of the family from `src/agent/public-api.ts` (through `index.ts`), and no old class name of the family SHALL remain declared or referenced in `src`.
2. Each component folder SHALL contain exactly its `.component.ts`, `.component.html`, `.component.scss`, `.component.spec.ts`, `theme.ts` and `README.md` plus the helper files that already live in it, and each component SHALL use `templateUrl`/`styleUrl`, import `CommonModule`, declare no `host:` metadata and no `@Input`/`@Output`.
3. Each component SHALL declare the class `Dcf<Class>`, keep its selector, carry `@Dynamic()` above `@Component`, use `ChangeDetectionStrategy.OnPush`, expose its upstream inputs and outputs as signals under the same names, and expose the `IDecafComponent` members (`className`, `elementClass`, `uid`, `locale`, `refreshing`, `enableDarkMode`).
4. Imports from the root lib SHALL use `@decaf-ts/for-angular`; the family SHALL import nothing from `src/lib` by relative path.

### S2: theme and styling (P1)

**Acceptance Criteria**

5. Every Tailwind class of a component SHALL live in its `theme.ts` (`I<Name>Theme` and `<name>Theme` declared `as const satisfies`), the component class SHALL hold logic only, and the `.scss` SHALL contain only rules that utilities cannot express.
6. WHEN a component renders THEN every theme slot and every key of each union-keyed map SHALL reach the DOM, and the fallbacks SHALL apply when an input is outside its union.
7. IF a state slot overrides a property that its base slot also sets (`border-*`, `bg-*`, `text-*`) THEN only one of them SHALL apply, proven by computed style with `core.css` loaded (series rules 14, 15), and `:focus-visible` outline offset, `forced-colors` and `prefers-reduced-motion` intent of the upstream SCSS SHALL be kept.
8. WHEN the dark palette is active THEN each component SHALL receive the palette class through `NgxMediaService`, and WHEN `enableDarkMode` is false THEN it SHALL not.

### S3: library components and accessibility (P1)

**Acceptance Criteria**

9. Every control and state of the family SHALL use the root lib component that renders it (series rule 16): no native `<button>`, `<select>`, `<input>` or `<textarea` and no hand-made spinner or empty state SHALL remain in the family templates; IF the lib component lacks something the contract needs THEN the implementer SHALL stop that item and flag it as DECISION FLAGGED FOR REVIEW with the quoted lib lines.
10. Every user-visible string SHALL be a translated key in the `en` and `pt` catalogs under `component.agent.<name>` with the same key set in both languages, and a caller-supplied input SHALL override the default.
11. Every interactive element SHALL have an accessible name and state, be operable by keyboard, show a visible focus outline (resolved from `core.css`, at least 2px solid) and have a target of at least 24 by 24 CSS pixels.

### S4: behaviour preserved, stories and docs (P1)

**Acceptance Criteria**

12. Every upstream test of the family SHALL run under `ng test app` as Vitest with its title kept under the new class name, no `jest.*` API, no test dropped, skipped or weakened.
13. Each component SHALL have `src/stories/<name>.stories.ts` built with `getStoryMeta` and the canonical set of `decaf-angular-storybook` (Default driven by Controls, one gallery per union, state stories, edge cases, closing `Dark mode`), importing from `@decaf-ts/for-angular/agent`, and SHALL contain a story for every upstream story name of the component.
14. Each component folder SHALL carry an LLM-facing `README.md` (what it is, consumer API, contracts, "do not regress" gotchas, spec pointer) and `src/agent/README.md` SHALL list the family with the new class names.
15. The gates of the series README (tsc spec, lint, `build:lib`, `storybook:build`, full `ng test app`) SHALL pass and `dist/lib` SHALL expose `./agent` with the rebuilt components.

## Out of scope

| Excluded | Why |
| --- | --- |
| components of other agent families, services, models, tokens | one spec per family; their specs stay excluded entry by entry |
| changes to the chat transport contract or the graph-run integration | the family is presentation; the services keep their upstream behaviour |
| the `ngx-decaf-agent-chat` composition root wiring beyond import repointing | belongs to the composition spec |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Class names | `Dcf` + upstream class name (`DcfChatArtifactComponent`), selectors kept | AD-007 and AD-008: names with the `Dcf` prefix, no aliases, upstream selectors and outputs kept | y |
| Translated keys | `component.agent.<name>.*` in the lib `en`/`pt` catalogs through the standard translate pipe | series rule 2 and AD-005 (calendar); the entry-local fallback pipe is not used by the rebuilt components | n |
| Spec exclusion | one `exclude` entry per unconverted agent folder | lets converted families run without enabling the Jest-era specs of the others | y |
| Story titles | `Components/Agent/<Name>` | series rule 7 moves upstream titles to the `Components/<Name>` convention | y |
| Owner review | the owner reviews the family in the browser later | the owner was away when this ran; every browser check is listed in `VALIDATION-REPORT-COMPONENTS.md` | y |

**Open questions:** none - all resolved or logged above.

## Differences from the source

None - the product matches the source

## Sources

- upstream `for-angular` `src/agent/components/<name>` and `src/stories/chat-*.stories.ts` at the merged commit - binding - behaviour, tests and story names to preserve
- `workdocs/ai/specs/components/upstream-112026/README.md` - binding - common contract rules 1-17
- `workdocs/ai/specs/STATE.md` - binding - AD-001..AD-022
