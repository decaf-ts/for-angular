# Gantt

**Approved**: 2026-11-12 - user: "blza, vamos fazer o seguinte, agora você manda 2 agents paralelos 1 para cada componente diferente"; answers to the gantt questions: "ngx-decaf-* kebab (Recomendado)", "Corrige e lista (Recomendado)" and "Seguir o app + tabela pt (Recomendado)"; direction the same day: "muita atenção a requisitos de acessibilidade"

## Problem

`@decaf-ts/for-angular/gantt` still ships the upstream `GanttComponent` (`decaf-gantt`) and the template directives `[decafGanttBar]`, `[decafGanttTaskDetail]`, `[decafGanttEmpty]`: a 1007-line component, a 342-line SCSS with no Tailwind theme, no `theme.ts`, no component README, no `IDecafComponent` members and no palette reaction, hardcoded English for every visible label, every announcement, the bar accessible label, the `Close` button and the warnings list label, the vendor timeline fixed to `en-US`, an 861-line `gantt.types.ts` mixing types and functions, all files in one flat `components/` folder, no unit spec and no story in this repository. It does not follow the repository component contract.

When this ships, the gantt is `ngx-decaf-gantt` (`DcfGanttComponent`) under the contract, in its own folder, translated by default in `en`/`pt`, with the vendor timeline following the app language (including a `pt` table), accessible per WCAG 2.2 AA, its behaviour proven by Vitest specs written from this contract, and story files that cover the thirteen upstream stories.

Upstream contract (read from `src/gantt/components/*` at 75d500a): adapter over `@worktile/gantt`; inputs `items`, `config` (required), `selectedId`, `readonly` (alias of `readOnly`), `disabled`, `loading`, `error`, `viewType` (model, `week`), `start`, `end`, `showToolbar`, `draggable`, `selectable`, `showTodayLine`, `sideWidth` (280), `label`, `emptyLabel`, `loadingLabel`, `retryLabel`, `taskColumnLabel`, `progressColumnLabel`, `toolbarLabel`, `keyboardHelp`, `instanceId`, `viewTypeLabels`; outputs `taskSelected`, `taskEditRequested`, `taskDateChanged`, `taskDateChangeRejected`, `taskProgressChanged`, `taskProgressChangeRejected`, `modelIssuesChange`, `retryRequested`; public methods `applyDateChange`, `setProgress`, `requestTaskEdit`; controlled (never mutates host data; a refused or accepted drag re-renders from the host items); bars decorated after every render as focusable buttons with an accessible label; keyboard on a bar (Enter/Space select, `E` edit, Escape closes the detail, `[` and `]` step progress by 0.1, Alt+ArrowLeft/Right step the dates by one day, Shift switches the step from move to resize); date rejection reasons `disabled`, `readonly`, `invalid-date`, `milestone`, `dependency-violation`, `unknown-task`, `unchanged`; progress rejection reasons `disabled`, `readonly`, `invalid-progress`, `unknown-task`, `unchanged`; model validation issues (eleven codes) rendered as a warnings list and emitted; a non-modal detail panel; SSR placeholder; public helpers and types of `gantt.types.ts`.

## Shape

Reuses `IDecafComponent`, `NgxMediaService`, the translate pipe and `TranslateService`, `@worktile/gantt` (already a dependency) and `getStoryMeta`. The pure date, validation and mapping rules stay in helper modules proven by their own specs; the rules that change an outcome in the component are proven by the component spec.

1. `gantt` (exists) moves to `src/gantt/components/gantt/`: `gantt.component.{ts,html,scss,spec.ts}`, `theme.ts` (theme plus every gantt type and interface), `gantt.utils.ts` and `gantt.utils.spec.ts` (the functions of `gantt.types.ts`), `gantt-mapping.ts` and `gantt-mapping.spec.ts`, `gantt-locale.ts` and `gantt-locale.spec.ts` (vendor locale resolution and the `pt` table), `gantt-theme.scss`, `README.md`
2. `template directives` (exists) move to `src/gantt/directives/gantt-template.directives.ts` with the AD-009 names
3. `public-api` (exists) exports the component, the theme and types, the helpers and the directives
4. `stories` (new) `src/stories/gantt.stories.ts` and `src/stories/gantt-verification.stories.ts`
5. `test config` (exists) `angular.json` and `tsconfig.spec.json` stop excluding `src/gantt/**/*.spec.ts`
6. i18n catalogs (exist) get the `component.gantt.*` keys in `en` and `pt`

```mermaid
flowchart LR
  A[gantt] -->|3 exports| B[public-api]
  C[template directives] -->|2 projected into| A
  A -->|4 rendered by| D[stories]
  E[test config] -->|5 runs| A
  F[i18n catalogs] -->|6 keys| A
```

**Changes underneath**

| Front | What changes |
| --- | --- |
| domain | component and directives renamed (AD-007, AD-009); label inputs default to translated keys and announcements, the bar label, the close button and the warnings label are translated (AD-005); the vendor locale follows the app language with a `pt` table (AD-011); a11y defects are fixed (AD-010); `host:` metadata, if any, is replaced by template bindings |
| stored data | none |
| readers | none in the repo (no consumer of `@decaf-ts/for-angular/gantt` outside `src/gantt`) |

Data: none - no stored entity is touched.

## Surface

None - nothing consumed outside beyond the package exports named in criterion 1

## Landing

| One-way door | Literal shape | Alternative rejected |
| --- | --- | --- |
| Public rename without alias | `import { DcfGanttComponent } from '@decaf-ts/for-angular/gantt'` | alias export of `GanttComponent`: rejected by AD-007 |
| Directive selectors | `<ng-template ngx-decaf-gantt-bar let-task>` | `[dcfGanttBar]` or the upstream `[decafGanttBar]`: rejected by AD-009 |
| Vendor locale follows the app language | `locale() \|\| translate.currentLang \|\| 'en'` mapped to a `GanttI18nLocale` table, `pt` to the table in `gantt-locale.ts`, anything else to `en-US` | the fixed `en-US` of upstream: rejected by AD-011 |
| Types merged into `theme.ts` | `import type { GanttConfig } from '@decaf-ts/for-angular/gantt'` (names unchanged) | a separate `gantt.types.ts`: the component contract puts component-specific types in `theme.ts` |

- Nothing else in this change is hard to reverse

## Criteria

### S1: structure and contract (P1)

**Acceptance Criteria**

1. The system SHALL export `DcfGanttComponent` (selector `ngx-decaf-gantt`, `@Dynamic()`, OnPush, implementing `IDecafComponent`), the directives `DcfGanttBarDirective` (`[ngx-decaf-gantt-bar]`), `DcfGanttTaskDetailDirective` (`[ngx-decaf-gantt-task-detail]`), `DcfGanttEmptyDirective` (`[ngx-decaf-gantt-empty]`), `ganttTheme`, `IGanttTheme`, every upstream public type name, the constants `GANTT_VIEW_SCALES` and `GANTT_DEPENDENCY_TYPES` and the helpers `ganttConfigFromFields`, `normalizeGanttDate`, `ganttDateOnly`, `toGanttDateRange`, `addGanttDays`, `startOfGanttDay`, `sameGanttInstant`, `ganttDependencyType`, `validateGanttModel` from `src/gantt/public-api.ts`; no `GanttComponent` class, `decaf-gantt` selector or `decafGantt*` selector SHALL remain in `src/gantt/**`.
2. The folder `src/gantt/components/gantt/` SHALL contain exactly `README.md`, `gantt-locale.spec.ts`, `gantt-locale.ts`, `gantt-mapping.spec.ts`, `gantt-mapping.ts`, `gantt-theme.scss`, `gantt.component.html`, `.scss`, `.spec.ts`, `.ts`, `gantt.utils.spec.ts`, `gantt.utils.ts` and `theme.ts`; the component SHALL use `templateUrl`/`styleUrl`, no `host:` metadata, no decorator-style inputs/outputs, `imports: [CommonModule, ...]`; SCSS SHALL remain only for the vendor internals and the CSS variables the vendor reads.
3. The component SHALL expose the twenty-five upstream inputs (the `readonly` alias and the `viewType` model kept), the eight upstream outputs and the three public methods with the upstream names, and the `IDecafComponent` members `className`, `uid`, `locale` (model), `refreshing` (model), `enableDarkMode`, with `elementClass` joining theme and caller classes; the id prefix SHALL be `instanceId()` when set, else `uid()`.
4. Imports from the root lib SHALL use `@decaf-ts/for-angular`; the mapping internals (`buildGanttMapping`, `GanttMappedTask`, `GanttTaskOrigin`, `ganttViewType`, `ganttViewScale`) and the locale internals SHALL stay private as upstream.

### S2: behaviour preserved from upstream (P1)

**Acceptance Criteria**

5. WHEN the gantt renders THEN it SHALL show the toolbar with the five view scales (unless `showToolbar` is false, loading or error), the loading status WHILE `loading`, the error alert with a retry button that emits `retryRequested` WHILE `error` is set, the empty state (projected template or label) WHEN no task maps, and the vendor timeline otherwise; WHEN a scale button is activated THEN `viewType` SHALL change and be announced; it SHALL never mutate `items`.
6. WHEN `applyDateChange` is called, a bar is dragged or Alt+ArrowLeft/Right is pressed on a bar THEN `taskDateChanged` SHALL emit `previous`, `current`, `reason` (`control`, `drag`, `keyboard`) and `mode` (`move`, `resize`); IF the change is refused THEN `taskDateChangeRejected` SHALL emit the reason and `taskDateChanged` SHALL NOT emit.
   - read-only board → `readonly`; disabled board or non-editable task → `disabled`; resize of a milestone → `milestone`; missing date or end before start → `invalid-date`; same range → `unchanged`; a dependency that the new range breaks → `dependency-violation`; unknown id → `unknown-task` with `task: null`
7. WHEN `setProgress` is called or `[` / `]` is pressed on a bar THEN `taskProgressChanged` SHALL emit the previous and current progress (step 0.1, clamped to 0..1) with reason `control` or `keyboard`; IF it is refused THEN `taskProgressChangeRejected` SHALL emit `disabled`, `readonly`, `invalid-progress`, `unknown-task` or `unchanged`.
8. WHEN Enter or Space is pressed on a bar THEN `taskSelected` SHALL emit; WHEN `E` is pressed, a bar is double-clicked or `requestTaskEdit` is called THEN `taskEditRequested` SHALL emit and the detail panel SHALL open with the projected detail template; WHEN Escape is pressed or the close button is activated THEN the panel SHALL close and focus SHALL return to the bar; WHEN the edited task leaves `items` THEN the panel SHALL close.
9. WHEN `items` or `config` produce validation issues THEN `modelIssuesChange` SHALL emit them and the warnings list SHALL render one entry per issue; the pure helpers SHALL keep the upstream results for the eleven issue codes, date normalisation, date ranges, day arithmetic, dependency types and the task mapping.
10. WHEN the bars are rendered THEN each bar SHALL be focusable, expose `role="button"`, an accessible label built from title, dates, progress, milestone and tooltip, `aria-pressed` for the selected task, `aria-disabled` while busy and the selected, milestone and read-only state classes.

### S3: our contracts (P1)

**Acceptance Criteria**

11. WHEN the label inputs (`label`, `emptyLabel`, `loadingLabel`, `retryLabel`, `taskColumnLabel`, `progressColumnLabel`, `toolbarLabel`, `keyboardHelp`) are empty THEN the gantt SHALL show the translated defaults from `component.gantt.*`; WHEN an input is set THEN it SHALL override; the five scale labels (overridable per scale through `viewTypeLabels`), the close button, the warnings list label, the bar accessible label parts and every announcement SHALL come from the catalog with their parameters (AD-005); the keys SHALL exist in `en.json` and `pt.json` with identical key sets.
12. WHEN `locale` is empty THEN the vendor timeline locale SHALL follow the current app language and update when the language changes: `en` → `en-US`, `de` → `de-DE`, `ja` → `ja-JP`, `ru` → `ru-RU`, `zh` → `zh-Hans`, `zh-TW` or `zh-Hant` → `zh-Hant`, `pt` → the `pt` table of this repository, anything else → `en-US`; WHEN `locale` is set THEN it SHALL win (AD-011).
13. WHILE the app palette is dark and `enableDarkMode` is true the host SHALL carry the dark palette class and the vendor CSS variables SHALL resolve to the dark tokens; WHILE `enableDarkMode` is false the palette SHALL be ignored.
14. The `theme.ts` contract SHALL be proven through the DOM: every slot of `ganttTheme` renders with its tokens, including the active scale button and the loading, error, empty and detail states; a state that overrides a property the base also sets SHALL apply exactly one utility for that property (rule 14); the upstream CSS intent (focus-visible outlines, `forced-colors`, `prefers-reduced-motion`, responsive steps) SHALL be kept (rule 15); signal inputs SHALL be proven with `isSignal`.
15. The accessibility contract SHALL be proven against the rendered DOM (AD-010): the root is a named region described by the keyboard help with no dangling id; the toolbar is a named `toolbar` whose scale buttons expose `aria-pressed`; loading is a `status`, the error an `alert`; announcements go through one polite live region; the warnings list has a translated accessible name; the detail panel is a named `dialog` that receives focus when it opens, whose close button has a translated name and which returns focus to the bar when it closes; every bar is reachable by keyboard and every pointer-only action has a keyboard equivalent (WCAG 2.1.1, 2.5.7); focus indicators are visible (2.4.7); controls are at least 24 by 24 CSS pixels (2.5.8).

### S4: stories, docs and gates (P1)

**Acceptance Criteria**

16. `src/stories/gantt.stories.ts` SHALL exist, built with `getStoryMeta`, importing from `@decaf-ts/for-angular/gantt`, title `Components/Gantt`, with the eight upstream stories `Default` (driven by Controls through a controlled host that commits date, progress and selection changes), `Empty`, `ReadOnly`, `Disabled`, `Loading`, `ErrorState`, `Milestones`, `Dependencies`, plus `ViewScales`, `CustomTemplates` (the three directives), `Locales`, `CallerClasses` and a closing `DarkMode`; `src/stories/gantt-verification.stories.ts` SHALL keep the five upstream stories `Verification`, `VerificationReadOnly`, `VerificationDisabled`, `VerificationLoading`, `VerificationError` under the title `Tests/Gantt Verification`; every output wired with `fn()`.
17. `src/gantt/components/gantt/README.md` SHALL document the contract (80-160 lines, English) including the accessibility behaviour, the keyboard map and the locale rule; `src/gantt/README.md` SHALL use the new names and paths.
18. The gates of the series README SHALL pass and `dist/lib` SHALL expose `./gantt` with `DcfGanttComponent` while the root fesm contains none of it.

### S5: findings of the verification round and owner decisions

19. The Verifier findings 1, 2 and 4 to 7 SHALL stay fixed (dark vendor tokens, focus indicator on the focusable bar at 3:1, no `lang` from the vendor locale, forced-colors active scale and narrow toolbar stacking, strict tests, per-instance vendor locale and localized spoken dates).
20. WHEN the detail panel is open THEN it SHALL offer start date, end date and progress fields built from the lib `form-elements` (date fields and a numeric/percentage field), prefilled from the task, with translated labels; WHEN a value is committed THEN it SHALL go through the same rules as `applyDateChange` / `setProgress` and emit `taskDateChanged` / `taskProgressChanged` with reason `control`, or the matching rejection with its reason, and show the rejection to the user next to the field; a milestone SHALL offer a single date; WHILE read-only or disabled the fields SHALL be read-only; the host detail template SHALL still be projected (WCAG 2.5.7, AD-014).
21. The component SHALL render lib components for every control and state (series README rule 16, AD-015): scale buttons, retry and close `ngx-decaf-button`, loading `ngx-decaf-spinner`, the empty state `ngx-decaf-empty-state` (unless a projected empty template replaces it), the detail fields the lib `form-elements`; no native `<button>`, `<select>`, `<input>` or hand-made spinner SHALL remain. The scale buttons need `aria-pressed`, which `ngx-decaf-button` does not expose: the implementer SHALL flag it with the evidence (AD-015) and keep the current scale buttons until the owner decides.

## Out of scope

| Excluded | Why |
| --- | --- |
| new gantt features (baselines, critical path, grouping UI, virtual scroll tuning) | not in upstream |
| translating `GanttModelIssue.detail` | it is produced by the pure helper as data; hosts localise by `code` (see Assumptions) |
| other entries | one spec per entry |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| `instanceId` vs `uid` | `instanceId` stays (upstream API); prefix = `instanceId() \|\| uid()` | calendar precedent | y |
| `loading` vs `refreshing` | both exist: `loading` is the upstream state input, `refreshing` the contract model | no behaviour is moved between them | y |
| `GanttModelIssue.detail` | stays the English text the pure helper produces; the list label and everything the component itself writes are translated | the helper is framework-free and `code` is the stable key; reported to the owner in the delivery | n |
| Vendor styles | `ViewEncapsulation` and the vendor-internal SCSS stay as upstream needs them; only our own elements move to Tailwind slots | rule 5 allows SCSS for third-party internals | y |
| Component size | the component may delegate to private helper modules inside its folder when that removes duplication; no behaviour moves to a new public surface | a 1007-line component; the folder list of criterion 2 is extended only through a flagged decision | y |
| Keyboard step semantics | as the upstream source implements them (`stepDate`, `stepProgress`); where this plan and the source disagree the source binds and the difference is flagged | the plan was written from a partial read of those two methods | y |

**Open questions:** none - all resolved or logged above.

## Differences from the source

| Source shows | Product shows | Confirmed |
| --- | --- | --- |
| selector `decaf-gantt`, class `GanttComponent` | `ngx-decaf-gantt`, `DcfGanttComponent` | y - AD-007 |
| directives `[decafGanttBar]`, `[decafGanttTaskDetail]`, `[decafGanttEmpty]`, classes `Gantt*Directive` | `[ngx-decaf-gantt-bar]`, `[ngx-decaf-gantt-task-detail]`, `[ngx-decaf-gantt-empty]`, `DcfGantt*Directive` | y - AD-009 |
| label inputs, announcements, bar label, `Close`, warnings label are English literals | translated keys, input overrides | y - AD-005 |
| vendor locale fixed to `en-US` | follows the app language, `pt` table added, a set `locale` wins | y - AD-011 |
| detail panel does not move focus when it opens | focus moves into the panel and returns to the bar | y - AD-010 |
| moving and resizing need a drag or the keyboard | the detail panel offers start, end and progress fields | y - AD-014 |
| upstream output names | unchanged | y - AD-008 |

## Sources

- upstream `for-angular` `src/gantt` as merged at 75d500a (component, types, mapping, directives) and `src/stories/gantt.stories.ts` + `gantt-verification.stories.ts` in the upstream repository - binding - behaviour to preserve
- `workdocs/ai/specs/components/upstream-112026/README.md` - binding - common contract
- `workdocs/ai/specs/STATE.md` AD-005, AD-007, AD-008, AD-009, AD-010, AD-011
