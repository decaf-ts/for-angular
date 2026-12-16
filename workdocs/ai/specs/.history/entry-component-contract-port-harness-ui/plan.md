# Entry component contract port — harness-ui slice: session activities

**Approved**: 2026-12-16 - user: "harness ui foi deixada de fora de proposito, mas agora ela entra e a regra muda, ela segue os componentes com a skill determina, mas pra fazemos uma spec indidivual, entregar essa vc manda escrever a dela" (team mode: plan review waived; verification is the team reviewer's)

## Problem

`HarnessSessionActivitiesComponent` (added 2026-12-13, roadmap row 3 of the shared
`entry-component-contract-port` inventory) is the next harness-ui screen in the newest-to-oldest
series and still does not meet the repository component contract: its template and styles are
inline in the component class (343 lines), it carries no `theme.ts`, no component `README.md`, no
`@Dynamic()` and no `IDecafComponent`; its styles hard-code nine off-palette hex fallbacks
(`#d0d7de`, `#57606a`, `#0969da`, `#eaeef2`, `#24292f`, `#8c959f`, `#bf8700`, `#1a7f37`,
`#cf222e`) inside `var(--dcf-alias-*, <hex>)` fallbacks. The screen therefore cannot be themed by
the shared class-slot contract, cannot be registered through the decaf dynamic registry, and does
not follow the media service's dark palette the way every other contract-compliant component does.

When this ships, the component lives in its folder with the six contract artifacts, its look comes
from `theme.ts` slots with palette-only Tailwind classes, it registers and reacts to the dark
palette like the rest of the library, its README documents the API and the data-testid contract,
and its story keeps proving every state in light and dark with before/after pictures.

## Shape

This reuses the contract pattern already implemented in `src/lib` and in the `agent` entry
(external template/styles, `theme.ts` class slots, `IDecafComponent`, README, canonical story with
the closing `Dark mode` story). The rules that change an outcome stay in the component class and
its projection model, both covered by the component and model specs: the section projection and
ordering live in `session-activities-model.ts` (unchanged), the collapse state and the status
labels live in the component class.

1. `HarnessSessionActivitiesComponent` (exists) feeds its `sections` input through `sessionActivityViews` (exists) and renders ordered non-empty views
2. `HarnessSessionActivitiesComponent` (exists) renders through `harness-session-activities.component.html` (new), which binds class slots from `theme.ts` (new)
3. `HarnessSessionActivitiesComponent` (exists) applies the dark palette through `NgxMediaService` (exists); `AgentTranslateFallbackPipe` (exists) keeps resolving the consumer-owned labels
4. out: the story and any host rendering `ngx-decaf-harness-session-activities` see the same behavior with the contract artifacts; `public-api.ts` (exists) keeps exporting the class from the same path

```mermaid
flowchart LR
    A["HarnessSessionActivitiesComponent (exists)"] --> B["harness-session-activities.component.html (new)"]
    B --> C["theme.ts (new)"]
    B --> D["AgentTranslateFallbackPipe (exists)"]
    A --> E["sessionActivityViews in session-activities-model.ts (exists)"]
    A --> F["NgxMediaService (exists)"]
    G["public-api.ts (exists)"] --> A
    H["harness-session-activities.component.scss (new)"] --> A
```

**Changes underneath**

| Front | What changes |
| --- | --- |
| domain | none — the selector, the `sections` input, the public `open` signal and `toggle()` stay identical; only the styling source and the markup location change |
| stored data | nothing to migrate — the component is a stateless presentational view |
| readers | the component spec, the story and its spec are updated in the same change; `public-api.ts` keeps the same export path, so no consumer import changes; the entry README gains this screen in its converted list |

Data: none - the component reads only its `sections` input; nothing is persisted or fetched.

## Surface

None - nothing consumed outside; the selector, the input, the public signal and the method stay unchanged, and no route or service is added.

## Landing

None - no persisted schema, no new dependency and no public package contract change; the component already sits in its folder, the exported class path stays identical, and the `theme.ts` pattern already exists in the repository.

## Criteria

### S1: HarnessSessionActivitiesComponent (P1)

The session activities group reaches the component contract without changing its behavior.

**Acceptance Criteria**

1. The system SHALL keep `HarnessSessionActivitiesComponent` at `src/harness-ui/chat/session-activities/` with the six contract artifacts `harness-session-activities.component.ts`, `harness-session-activities.component.html`, `harness-session-activities.component.scss`, `theme.ts`, `harness-session-activities.component.spec.ts` and `README.md`, and `src/harness-ui/public-api.ts` SHALL keep exporting the class from `./chat/session-activities/harness-session-activities.component`.
2. The component SHALL keep its public contract: selector `ngx-decaf-harness-session-activities`, input `sections: readonly HarnessSessionActivitySection[]` defaulting to `[]`, the public `open` signal defaulting to `true`, the method `toggle(): void`, and no outputs.
3. The component SHALL render through `templateUrl` and `styleUrl` and SHALL carry no inline `template:` or `styles:` property.
4. The component SHALL expose `protected readonly theme: IHarnessSessionActivitiesTheme = harnessSessionActivitiesTheme` from `theme.ts`, with the slots root, header, toggle, chevron, total, sections, section, sectionHeader, sectionTitle, count, items, item, dot, text, itemText, itemDetail, time and status; `dot` SHALL be keyed by all seven `SessionActivityItemStatus` values (attention, running, waiting, done, failed, canceled, inactive); the component spec SHALL assert every slot and every status key through the rendered DOM.
5. The component SHALL implement `IDecafComponent` with `className`, `uid`, `locale`, `refreshing` and `elementClass` members, SHALL carry `@Dynamic()` and OnPush, and SHALL toggle `AngularEngineKeys.DARK_PALETTE_CLASS` from `NgxMediaService.isDarkModeSignal()` inside `untracked`.
6. IF `sections` is empty or every section is empty or disabled THEN the component SHALL render no group element: no `data-testid="session-activities"` and no rendered text.
7. WHEN sections are supplied THEN the component SHALL order enabled non-empty sections by `order` then `key`, render `data-testid="session-activity-<key>"` and `data-testid="session-activity-count-<key>"` for each, and render no header or card for an empty or disabled contributor.
8. The component SHALL keep the data-testid contract `session-activities`, `session-activities-toggle`, `session-activities-count`, `session-activity-<key>`, `session-activity-count-<key>` and `session-activity-item-<key>-<id>`, the item `data-status`, the title, the text, the optional detail and a literal string time.
9. The component SHALL render each item status label from the key `harness.sessionPanel.activityStatus.<status>` with its literal fallback for all seven statuses: attention → Action required, running → Running, waiting → Waiting, done → Done, failed → Failed, canceled → Canceled, inactive → Inactive.
10. WHEN a section is `uncounted` THEN the component SHALL render no count badge for it and SHALL exclude its items from the total; the total badge (`session-activities-count`, `role="status"`) SHALL render only when at least one visible section is counted.
11. WHEN the toggle is activated THEN `open` SHALL flip, `aria-expanded` SHALL follow it, and the sections body SHALL appear or disappear in the same change.
12. The component's `.ts`, `.html`, `.scss` and `theme.ts` SHALL carry zero off-palette hex values and zero relative `src/lib` imports.
13. The existing projection model `session-activities-model.ts` SHALL keep its public exports and behavior, and `session-activities-model.spec.ts` SHALL keep its 29 tests unchanged.
14. The component README SHALL document what it is, the consumer API, the section projection and ordering rules, the i18n keys and fallbacks, the data-testid contract, the gotchas and the scoped spec command.

### S2: Story, evidence, shared roadmap and gates (P1)

The component is proven on the surface the owner uses, with before and after pictures and the series guide kept current.

**Acceptance Criteria**

15. The story `src/stories/harness-ui/harness-session-activities.stories.ts` SHALL keep the Default, Statuses, Uncounted, Empty, Hidden sections and Collapsed stories and SHALL close with a `Dark mode` story that enters dark and carries the in-canvas theme toggle; `harness-session-activities.stories.spec.ts` SHALL pass in the scoped run.
16. WHEN the change ships THEN before and after screenshots in light and dark SHALL exist under `workdocs/ai/reports/entry-component-contract-port-harness-ui-shots/` and each SHALL be indexed in `evidence/index.md` with one line saying what it proves.
17. The evidence index SHALL record the scoped unit run, lint, spec typecheck and lib typecheck commands with their exit status at the reviewed HEAD.
18. The shared roadmap row 3 SHALL read `in spec entry-component-contract-port-harness-ui` in `roadmap.md` and `evidence/inventory.tsv`; row 4 SHALL stay outside this spec; `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` SHALL exit 0; `node workdocs/ai/specs/features/entry-component-contract-port-harness-ui/check-harness-contract.mjs` SHALL exit 0 in default mode and in `--contract` mode at the reviewed HEAD.
19. The entry `src/harness-ui/README.md` SHALL name the session activities screen among the components converted to the `theme.ts` contract, edited after the parent slice's entry-README edit so both changes do not race the same line.

## Out of scope

| Excluded | Why |
| --- | --- |
| `HarnessProviderManagerComponent` (roadmap row 4) | Very large (1308-line component, 39 tests, 12 story exports); the owner rule gives a very large component a spec of its own, which the next planner writes |
| The other 25 harness-ui components | Each gets its own spec from roadmap rows 5 onward |
| Changing the projection or ordering behavior | `session-activities-model.ts` and its 29 tests are preserved; this slice only moves the styling source and the markup |
| Replacing `AgentTranslateFallbackPipe` or the `harness.*` keys with app-owned translations | The keys are consumer-owned and keep their literal fallbacks |
| Replacing the native toggle with a library primitive | The toggle is a semantic `<button>` with `aria-expanded`; a primitive swap would change the proven interaction without a contract need |
| Running the full suite, `storybook:build`, `build:lib` or Playwright e2e | Owner test economy: the scoped `test:fast` run, lint and the two typechecks settle this slice; the reviewer may run a wider gate |
| Adding seed data or fixtures | The component persists nothing |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| `harness-ui` is in scope | Convert the next pending harness-ui row to the component contract | Owner decision 2026-12-16 says harness-ui now follows the component skill and gets its own individual spec | y |
| One component in this spec | Row 3 `HarnessSessionActivitiesComponent` only; row 4 stays pending for its own spec | Row 4 is 1308 lines with 39 tests and 12 story exports, more than double the 630-line component the roadmap already labels very large; the owner rule assigns very large components a spec of their own | n |
| Theme slot names | The 18 names listed in criterion 4, plus the seven status keys of `dot` | Derived from the current `.hsa__*` selectors; the implementer may add a slot but never rename or drop one | n |
| Structure preservation | Keep the DOM structure, the data-testids and every behavior; only the class source and the markup location move | The contract is alignment, not a redesign; no design source binds this change | n |
| Shared entry README | Edit `src/harness-ui/README.md` only after the parent slice's implementation lands | The parent slice edits the same line to name its two converted screens | n |
| Palette mapping | Tailwind palette utilities with `dark:` counterparts; statuses use `primary-*`, `gray-*`, `success-*`, `warning-*` and `error-*`; no new color | `decaf-angular-styling` requires palette-only Tailwind class strings | n |
| `saaskit/angular` counterpart | None; the reference checkout was searched on 2026-12-16 for the class name, tag and feature strings | The owner asked to check before porting; the roadmap records `saaskit: none` | n |

**Open questions:** none - the one-component scope call is recorded above for the owner's review and does not block.

## Differences from the source

None - no visual design source binds this change; the current component state is evidence, and the contract in `decaf-angular-component` defines the target.

## Sources

- Owner decision, 2026-12-16 (authoritative task text): "harness ui foi deixada de fora de proposito, mas agora ela entra e a regra muda, ela segue os componentes com a skill determina, mas pra fazemos uma spec indidivual, entregar essa vc manda escrever a dela"
- Parent spec and series guide: `workdocs/ai/specs/features/entry-component-contract-port/` (`roadmap.md` row 3, `plan.md`, `checks.md`, `evidence/inventory.tsv`).
- Repository contracts: `AGENTS.md`, `workdocs/ai/project/instructions.md`, `workdocs/ai/skills/decaf-angular-component/SKILL.md` (including "Secondary entry points (plugins)"), `decaf-angular-storybook`, `decaf-angular-testing`, `decaf-angular-styling`.
- Current state: `src/harness-ui/chat/session-activities/harness-session-activities.component.ts` (inline template at line 30, inline styles at line 111, off-palette hex fallbacks), `session-activities-model.ts`, `harness-session-activities.component.spec.ts`, `src/stories/harness-ui/harness-session-activities.stories.ts`, `src/harness-ui/public-api.ts:191`.
- Contract analog: `src/agent/components/chat-greeting/` (external template/styles, `theme.ts` class slots, `IDecafComponent`, dark-palette effect, README, canonical story).
- The `saaskit/angular` reference checkout at `/home/demerson/development/saaskit/angular` holds no counterpart (searched 2026-12-16 for `HarnessSessionActivities`, `harness-session-activities`, `session-activities` and the `session-activity` feature strings).
