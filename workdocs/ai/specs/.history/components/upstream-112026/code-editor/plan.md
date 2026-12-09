# Code editor

**Approved**: 2026-11-11 - user: "sim, aprovado. codex luna em high pra implementar"

## Problem

`@decaf-ts/for-angular/code-editor` still ships the upstream `CodeEditorComponent` (`app-code-editor`): inline template and ~50 lines of inline CSS, `ion-textarea` fallback, `ViewChild`, no `theme.ts`, no README, no `IDecafComponent` members, an always-dark CodeMirror theme regardless of the app palette, a hardcoded English `aria-label`, an upstream Jest-era spec excluded from `ng test`, and an upstream story that cannot run in our Storybook (`./setup`, `./utils`, title `Graph/Inputs/Code Editor`). It does not follow the component contract of this repository, so its behaviour is unproven in our toolchain and its dark/light, i18n and styling contracts differ from every other component.

When this ships, the code editor is `ngx-decaf-code-editor` (`DcfCodeEditorComponent`), follows the repository component contract, reacts to the app palette, has its spec running under Vitest (including the theme contract), and a story set rewritten in our canonical shape that still contains the four upstream stories.

Upstream contract (read from `src/code-editor/components/code-editor/code-editor.component.ts` at b61c10d): inputs `mode` (`'code' | 'formula'`, default `code`), `code` (source of truth, default `''`), `placeholder`, `ariaLabel` (default `'Code editor'`); output `codeChange` (full document on every user edit); public `showFallback` signal; CodeMirror lazy-loaded; echo edits skipped; syntax linter + line numbers + fold gutter only in `code` mode; Ionic textarea fallback (`rows` 1/auto-grow in formula, 8 in code) when CodeMirror cannot load.

## Shape

Reuses the lib `IDecafComponent` contract, `NgxMediaService`, `generateRandomValue`, the translate pipe and `getStoryMeta`; the rules that change an outcome (echo skip, mode switch, fallback, palette) run inside the component and are proven by its spec.

1. `code-editor` (exists) - the folder `src/code-editor/components/code-editor/` keeps the component but is rebuilt: `code-editor.component.{ts,html,scss,spec.ts}`, `theme.ts`, `README.md`
2. `public-api` (exists) exports the component and the theme
3. `chat-artifact-editor` (exists, `src/agent`) is the only repo consumer: its import and tag move to `DcfCodeEditorComponent` / `ngx-decaf-code-editor`
4. `stories` (exists) `src/stories/code-editor.stories.ts` is created (the entry has none today)
5. `test config` (exists) `angular.json` and `tsconfig.spec.json` stop excluding `src/code-editor/**/*.spec.ts`

```mermaid
flowchart LR
  A[code-editor] -->|2 exports| B[public-api]
  B -->|3 import| C[chat-artifact-editor]
  A -->|4 rendered by| D[stories]
  E[test config] -->|5 runs| A
```

**Changes underneath**

| Front | What changes |
| --- | --- |
| domain | `CodeEditorComponent`/`app-code-editor` become `DcfCodeEditorComponent`/`ngx-decaf-code-editor`; the type `CodeEditorMode` moves to `theme.ts` and stays exported |
| stored data | none |
| readers | `src/agent/components/chat-artifact-editor` (class import, `imports` array, template tag); the diagrams `GraphCodeEditorHostComponent` also uses the selector `app-code-editor` but is a different, token-based host: it is NOT touched here |

Data: none - no stored entity is touched.

## Surface

None - nothing consumed outside beyond the package export named in criterion 1

## Landing

| One-way door | Literal shape | Alternative rejected |
| --- | --- | --- |
| Public rename without alias | `import { DcfCodeEditorComponent } from '@decaf-ts/for-angular/code-editor'` | keep `CodeEditorComponent` as an alias export: rejected by the merge direction (our names, no aliases) |
| `code` becomes a `model` | `readonly code = model<string>('')` (gives `[code]`, `(codeChange)` and `[(code)]`) | a new `codeChangeEvent` output: rejected, it would break the upstream `(codeChange)` binding the only consumer already uses |

- Nothing else in this change is hard to reverse

## Criteria

### S1: structure and contract (P1)

The component is rebuilt under the repository contract.

**Acceptance Criteria**

1. The system SHALL export `DcfCodeEditorComponent` (selector `ngx-decaf-code-editor`, decorated `@Dynamic()`, OnPush, implementing `IDecafComponent`) and `codeEditorTheme`, `ICodeEditorTheme`, `CodeEditorMode` from `src/code-editor/public-api.ts`, and no `CodeEditorComponent` or `app-code-editor` SHALL remain in `src/code-editor/**`.
2. The folder `src/code-editor/components/code-editor/` SHALL contain exactly `code-editor.component.ts`, `.html`, `.scss`, `.spec.ts`, `theme.ts` and `README.md`; the component SHALL use `templateUrl`/`styleUrl` (no inline `template:`/`styles:`), no `@Input`/`@Output`/`@ViewChild`/`EventEmitter`, no `@ionic/angular` import, and `imports: [CommonModule, ...]`.
3. The component SHALL expose the signal inputs `mode`, `placeholder`, `ariaLabel`, the model `code`, and the `IDecafComponent` members `className`, `uid`, `locale`, `refreshing`, `enableDarkMode`, with `elementClass` joining the theme host classes and the caller `className`.
4. Imports from the root lib SHALL use `@decaf-ts/for-angular`, and the CodeMirror packages SHALL remain lazy `import()` calls inside `loadCodeMirror`.

### S2: behaviour preserved from upstream (P1)

**Acceptance Criteria**

5. WHEN the component mounts THEN it SHALL default to `mode` `code` with an empty document, mount a CodeMirror `.cm-editor` into the host and seed it from `code`.
6. WHEN `mode` is `code` THEN the editor SHALL show line numbers and the lint gutter; WHEN `mode` is `formula` THEN it SHALL show neither, and the host SHALL carry the formula slot class only in formula mode.
7. WHEN the user edits the document THEN `codeChange` SHALL emit the full document; WHEN the parent sets a different `code` THEN the view SHALL be updated to it; WHEN the new `code` equals the value the editor just emitted THEN no dispatch SHALL happen (cursor never reset).
8. IF the code-mode document has a JavaScript syntax error (`return $input.value * ;`) THEN the lint gutter SHALL show a diagnostic starting with `Syntax:`; IF the document is empty or whitespace THEN no diagnostic SHALL show.
9. IF CodeMirror cannot load THEN the component SHALL set `showFallback` and render a textarea (1 row auto-grow in formula mode, 8 rows in code mode) bound to `code`, and typing in it SHALL emit `codeChange`.
10. WHEN the component is destroyed (mounted or never mounted) THEN the view SHALL be destroyed without throwing.

### S3: our contracts (P1)

**Acceptance Criteria**

11. The editable content element SHALL carry an `aria-label` equal to the `ariaLabel` input when set, else the translated key `component.code_editor.aria_label`, and the fallback textarea SHALL carry the same name; both keys SHALL exist in `en.json` and `pt.json`.
12. WHILE the app palette is dark (`NgxMediaService.isDarkModeSignal()`) and `enableDarkMode` is true the editor SHALL use the One Dark theme; WHILE light it SHALL use the default CodeMirror theme; a palette change after mount SHALL reconfigure the live view without recreating it; WHILE `enableDarkMode` is false the palette SHALL be ignored (light).
13. The `theme.ts` contract SHALL be proven through the DOM: every slot of `codeEditorTheme` (host, host formula variant, fallback) renders with its tokens, and `elementClass` joins theme and caller classes.
14. The signal inputs SHALL be proven with `isSignal`.

### S4: stories, docs and consumers (P1)

**Acceptance Criteria**

15. `src/stories/code-editor.stories.ts` SHALL exist, built with `getStoryMeta`, importing from `@decaf-ts/for-angular/code-editor`, title `Components/Code Editor`, with `Default` (code mode, upstream `code` args), `CodeWithSyntaxError`, `Formula`, `Empty` (the four upstream stories), `CallerClasses`, and a closing `Dark mode` story that enters in dark.
16. `src/code-editor/components/code-editor/README.md` SHALL document the contract (60-120 lines, English) and `src/code-editor/README.md` SHALL use the new names.
17. `chat-artifact-editor` SHALL import `DcfCodeEditorComponent` from `@decaf-ts/for-angular/code-editor` and use `<ngx-decaf-code-editor>`, (its Jest-era spec stays excluded until the agent spec converts it; pendings P-001).
18. The `src/code-editor/**/*.spec.ts` exclusion SHALL be removed from `angular.json` and `tsconfig.spec.json`, and the code-editor spec SHALL run under `ng test app`.
19. The gates of the series README (tsc spec, lint, `build:lib`, `storybook:build`, full `ng test app`) SHALL pass, and `dist/lib` SHALL expose `./code-editor` with `DcfCodeEditorComponent` while the root fesm contains none of it.

## Out of scope

| Excluded | Why |
| --- | --- |
| diagrams `GraphCodeEditorHostComponent` and its `app-code-editor` tag | belongs to the diagrams spec; the host resolves the editor by token, not by import |
| new editor features (languages, themes beyond palette) | not in upstream |
| other entries | one spec per entry |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Dark/light | the palette follows `NgxMediaService`; light uses the default CodeMirror theme | every component reacts to the palette; upstream was always dark | y |
| Fallback element | a native `<textarea>` styled by the theme replaces `ion-textarea` | removes the Ionic dependency from the entry and needs no form context (`ngx-decaf-text-area` is a form field directive) | y |
| `code` as `model` | `model<string>('')`, `(codeChange)` stays | keeps the upstream binding; see Landing | y |
| `ariaLabel` default | the translated key instead of the literal `Code editor` | i18n rule | y |
| Inline CSS | layout/size/border classes move to `theme.ts`; only the CodeMirror internals (`.cm-editor`, `.cm-scroller`, focus outline, fonts) stay in the `.scss` with `ViewEncapsulation.None` | utilities cannot reach third-party DOM | y |

**Open questions:** none - all resolved or logged above.

## Differences from the source

The "source" is the upstream behaviour; these departures need the owner's confirmation.

| Source shows | Product shows | Confirmed |
| --- | --- | --- |
| selector `app-code-editor`, class `CodeEditorComponent` | `ngx-decaf-code-editor`, `DcfCodeEditorComponent` | y - AD-001 |
| always One Dark | palette-aware (One Dark in dark, default theme in light) | y - AD-002 |
| `ion-textarea.code-editor-fallback` | native `textarea` with the theme class | y - AD-003 |
| hardcoded `Code editor` aria-label default | translated key `component.code_editor.aria_label` | y - AD-004 |

## Sources

- upstream `for-angular` `src/code-editor` at the merged commit b61c10d (component, spec) - binding - behaviour to preserve
- `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/stories/code-editor.stories.ts` - binding - the four stories to keep
- `workdocs/ai/specs/components/upstream-112026/README.md` - binding - common contract
