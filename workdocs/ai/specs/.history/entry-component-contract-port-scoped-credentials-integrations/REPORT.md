# REPORT — entry component contract port, harness-ui slice (scoped credentials and integrations)

**Base commit:** `ee9a48af3f6d5b1aaec65d3677381ed1ce6836f1` (branch `newForAngularMigrations`, 2026-12-16; the planning run started at `7c37a225` and the sibling rows 7-8 slice committed `d22474b6` and `ee9a48af` during the run, leaving its entry-README edit uncommitted in the working tree)

## Cross-reference and owner decision

This is the eighth spec of the `entry-component-contract-port` series. The program folder
`workdocs/ai/specs/features/entry-component-contract-port-program/` holds the 173-component
`roadmap.md` and `evidence/inventory.tsv`; the delivered contract rules and slice templates live
under `workdocs/ai/specs/.history/entry-component-contract-port/` (rows 1-2) and
`workdocs/ai/specs/.history/entry-component-contract-port-harness-ui/` (row 3), and the in-flight
slices under `entry-component-contract-port-harness-provider-manager/` (row 4),
`entry-component-contract-port-harness-memory-recovery/` (rows 5-6),
`entry-component-contract-port-recovery-card-genui-visual/` (rows 7-8) and
`entry-component-contract-port-harness-decisions-plan-table/` (rows 9-10). This spec takes the next
two `pending` rows, 11 (`HarnessScopedCredentialsComponent`) and 12
(`HarnessScopedIntegrationsComponent`), skipping rows 4-10 as `in spec`.

Owner decision, 2026-12-16 (verbatim, as relayed with this planning task): "termina harness e gen
ui, atualiza o roadmap, commita e para, eu reviso e libero pra vc continuar".

The shared roadmap rows 11 and 12 are set to
`in spec entry-component-contract-port-scoped-credentials-integrations` in `roadmap.md` (status and
spec column) and in `evidence/inventory.tsv` (the parent gate compares the two files, so both move
together). Row 13 stays `pending`.

DECISION FLAGGED FOR REVIEW: rows 11 and 12 share one spec vs one spec per row — the task names
both rows, they are the next pending rows, the two are structural twins (three inputs each, the
same scope merge and form/list anatomy), their product folders are disjoint, and both are below the
1144-line component delivered in the rows 5-6 slice; the roadmap allows up to two rows per spec
when they share no file.

## Playbook: feature

Route: **spec** via `spec-lean`. Two harness-ui scoping panels reach the component contract in
three sequential slices; their theme contracts, stories, panel-contrast regression proof, evidence
and the shared roadmap state ship with them. The task's classification is the spec route (the
program's own rules, the sibling specs and the task's delivery list: plan, checks, report, prompts,
frontend prompt, evidence and the contract gate).

## Trace

- Entry surface: `src/harness-ui/public-api.ts:258` exports `HarnessScopedCredentialsComponent` and
  `:259` exports `HarnessScopedIntegrationsComponent`, both from the flat `./projects/*.component`
  paths.
- Credentials current state: single file `src/harness-ui/projects/harness-scoped-credentials.component.ts`
  (801 lines) with an inline template at line 52 (230 lines), inline styles at line 282 (209
  lines), class at line 492, a `host` class at line 51, no `theme.ts`, no README, no `@Dynamic()`
  and no `IDecafComponent`; `OnPush` already set at line 49; the styles use `--dcf-alias-*` custom
  properties with `color-mix` fallbacks (line 293 onward) and the whitelisted `#ffffff` at line 320;
  19 testids plus `credential-row-` and `credential-effective-`/`credential-runtime-` families;
  `data-scope-kind` at 55, `aria-busy` at 56, `data-source` at 183, `role="alert"`/`role="status"`/
  `role="list"` through the template.
- Credentials public contract: inputs `scopeKind` (line 496, default `'project'`), `scopeId`
  (497, default null), `workspaceId` (499, default null); no outputs; signals `loading` (501),
  `saving` (502), `error` (503), `formError` (504), `adding` (506), `prefillKey` (508),
  `pendingRemoveKey` (510), `draft` (511), `rows` (512), `maxKeyLength` (513),
  `maxProviderLength` (514); methods `load` (536), `startAdd` (634), `startOverride` (646),
  `cancelAdd` (662), `patchDraft` (674), `save` (687), `requestRemove` (736), `confirmRemove` (741),
  `cancelRemove` (746), `remove` (755), `sourceOf` (779), `sourceLabelKey` (789).
- Integrations current state: single file `src/harness-ui/projects/harness-scoped-integrations.component.ts`
  (856 lines) with an inline template at line 60 (232 lines), inline styles at line 293 (216
  lines), class at line 521, a duplicated class JSDoc at 43-53 and 511-520, a `host` class at line
  59, no `theme.ts`, no README, no `@Dynamic()` and no `IDecafComponent`; `OnPush` already set at
  line 57; `PROVIDER_HINTS` at 37; inputs at 527-530; signals at 532-543 plus `providerListId` at
  545; methods `load` (571), `startAdd` (673), `startOverride` (684), `cancelAdd` (699),
  `patchDraft` (710), `patchEnabled` (720), `save` (732), `requestRemove` (771), `confirmRemove`
  (776), `cancelRemove` (781), `remove` (790), `sourceOf` (814), `sourceLabelKey` (824),
  `credentialLabel` (844); the provider `<datalist>` at 109 and the credential `<select>` at 117.
- Specs to migrate: credentials 17 tests (relative imports at lines 5-15, the component imported
  through the entry barrel at line 4, no class queries — testids and `data-source` only) and its
  3-test story spec; integrations 14 tests (relative imports at 5-21, same pattern) and its 3-test
  story spec.
- Shared regression proof: `src/harness-ui/projects/harness-scoped-panel-contrast.spec.ts` (205
  lines, 11 tests) reads both component sources as text (`CREDENTIALS` at line 22, `INTEGRATIONS`
  at 23, the credentials block at 116-148, the integrations block at 150-180) and asserts the
  AA-safe alias mapping; its token-alias block (88-114), integrations-page subtitle block (182-190)
  and pre-fix rejection block (192-205) stay valid unchanged.
- In-repo importers of both classes: `src/harness-ui/projects/harness-project-settings.component.ts:18-19`,
  `src/harness-ui/integrations/harness-integrations.page.ts:5-6`,
  `src/harness-ui/workspaces/harness-workspaces-page.component.ts:9-10`,
  `src/app/pages/harness/projects/projects.page.ts:14-15` and its spec
  `src/app/pages/harness/projects/projects.page.spec.ts:16-17`. The app
  `src/app/pages/harness/integrations/integrations.page.spec.ts` submits through
  `.harness-credentials__form` (164, 179) and `.harness-int-bindings__form` (207, 221); the theme
  conversion removes those class names, so the spec moves to the additive form testids.
- Stories already carry the closing `Dark mode` export with the in-canvas toggle:
  `src/stories/harness-ui/harness-scoped-credentials.stories.ts` (meta at 20, nine exports,
  `Dark mode` at 119-120) and `harness-scoped-integrations.stories.ts` (meta at 21, nine exports,
  `Dark mode` at 122-123); both story specs assert the meta, default args and per-story args and
  import through the entry barrel.
- Hosts rendering the tags: `HarnessProjectSettings`, `HarnessIntegrationsPage`,
  `HarnessWorkspacesPage` and the demo `ProjectsPage` (its HTML renders both tags twice).
- The contract analog is the fresh same-entry `src/harness-ui/chat/session-activities/` (component,
  theme, template, README, spec), the map-walking theme proof at
  `src/harness-ui/providers/harness-provider-manager/harness-provider-manager.component.spec.ts:740-741`
  and, behind them, `src/lib/shared/interfaces.ts:194` (`IDecafComponent`) and
  `src/lib/services/media/media.service.ts:39` (`NgxMediaService`).

## Data shape

Two API-backed presentation panels. Credentials lists direct, inherited and effective credential
references per key and creates/deletes bindings at a project or workspace scope; integrations lists
direct, inherited and effective provider bindings with the credential each uses, and
creates/deletes them. The port changes neither the `HarnessUiApi` calls nor their payloads nor the
types in `src/harness-ui/api/types.ts`; only the storage location (folders) and the styling source
(theme slots) change.

## Throughput

- Two components, one implementer, three sequential slices: S1 credentials contract, S2
  integrations contract, S3 stories/shared proof/entry README/evidence/roadmap/gates.
- Parallel safety: S1 and S2 both touch `src/harness-ui/public-api.ts` (one export line each) and
  the panel-contrast spec (one component block each), and the demo page pair imports both classes
  (one import line each slice), so they are sequenced. `src/harness-ui/README.md` is the one shared
  prose file and is edited once in S3, additively. Both files are also touched by the sibling
  slices (rows 7-8 committed `d22474b6`/`ee9a48af` during planning with the README edit still
  uncommitted; rows 9-10 in flight). Product folders are disjoint.
- The scoped unit command runs once (11 files, 112 baseline tests) and the app suite runs once (75
  files, 439 baseline tests).

## Decision

One shape is settled by the owner decision and the repository contract: move each flat component
into `src/harness-ui/projects/<name>/`, move markup and styles out of the class, express the look
through component `theme.ts` slots with palette-only Tailwind classes, add `IDecafComponent` +
`@Dynamic()` + the media-service dark toggle, keep every behavior, testid and i18n key, write both
READMEs and keep both stories. No subagent proposals were needed: only one valid shape exists under
the contract.

DECISION FLAGGED FOR REVIEW: two components in one spec vs two specs — the twin shape, the shared
files and the roadmap's two-row allowance; both are below the program's largest delivered component.

DECISION FLAGGED FOR REVIEW: move both flat files into per-component folders vs keeping them flat
with `theme.ts` beside them — the component skill scopes `theme.ts` to one component and every
delivered harness-ui slice used a folder.

DECISION FLAGGED FOR REVIEW: additive form testids `credential-form` and `integration-binding-form`
vs editing the app spec to the new `dcf-` hook classes — the theme conversion removes the old
class names, a testid is the repository's stable query contract, and the hooks are additive.

DECISION FLAGGED FOR REVIEW: re-point `harness-scoped-panel-contrast.spec.ts` at the two `theme.ts`
files vs deleting its component blocks — the spec is the SAA-3707 AA regression proof; re-pointing
keeps the proof while the token and page blocks stay untouched.

## Live scenario

Open Storybook (`npm run storybook`, reuse a server of this repository that is already up) and read
`Components/Harness/Scoped Credentials` and `Components/Harness/Scoped Integrations` in light and
dark: the empty and no-scope states, the project and workspace scopes with direct and inherited
rows (source badges in project/workspace/organization tones), the add form and its validation
error, the loading and error states, the override prefill and the inline remove confirmation; both
`Dark mode` stories enter dark with the in-canvas toggle. It passes when the scoped spec runs and
the contract gate are green; the visual check is recorded as prose only, with no PNG
(`workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`, 2026-12-16).

## Already there

Partially — both components, their specs, both stories and the panel-contrast regression spec exist
and behave as specified; the contract artifacts (`theme.ts`, `.html`, `.scss`, READMEs,
`@Dynamic()`, `IDecafComponent`, dark toggle, palette-only styling) and the two additive form hooks
are missing.

## Baseline gates

At the planning tree (the sibling rows 7-8 slice committed `d22474b6` and `ee9a48af` mid-run; the
scoped gates below are unaffected by those commits):

- Scoped lib unit: 11 files, 112 tests passed (7.67 s).
- App unit: 75 files, 439 tests passed (26.20 s).
- Lint (`rtk proxy npm run lint`): `All files pass linting.`
- `npx tsc -p tsconfig.spec.json --noEmit` and `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`:
  `TypeScript: No errors found`, exit 0.
- Parent roadmap gate after the rows 11-12 assignment:
  `check-roadmap: 173 rows, 48 ported, 76 pending, 3 done, 9 in spec, 37 excluded`, exit 0.
- New contract gate: green in default mode, red in `--contract` mode before implementation by
  design (10 errors: both flat files present, both folders missing, the panel-contrast spec not
  reading either new `theme.ts`, the app integrations page spec not submitting through the two form
  hooks, and the entry README naming neither component). Commands and outputs: `evidence/index.md`.

## Complexity

**6/10** — two large twin components (801 and 856 lines, half of it inline template and styles)
move into folders and are rebuilt on 26 + 27 theme slots with a four-keyed source-tone map each,
gain `IDecafComponent`/`@Dynamic()`/dark-mode wiring, two READMEs, two additive form hooks and
theme-contract, source-tone and dark-mode spec assertions; an existing AA contrast regression spec
is re-pointed at the new theme sources, six importer files per component follow the move, and the
decision/merge/form/confirm behaviors, the testid and aria contracts, the i18n keys and both
stories stay intact; no route, consumer, persistence or public symbol change.

## Review round 1 (2026-12-16)

Coordinator findings on head `96a264b8`, both fixed:

- **B1 — the roadmap assignment lived only in the working tree.** At the committed HEAD the spec's
  own contract gate was red (`roadmap row 11 status is 'pending'...`). Fix: one chore commit
  commits the current state of
  `workdocs/ai/specs/features/entry-component-contract-port-program/roadmap.md` and
  `evidence/inventory.tsv`, which carries every planner's assignment (rows 4-13 and 76-81, all
  `in spec <spec>`); that is the intended state of the tree and it unbreaks the gate for every
  sibling spec. DECISION FLAGGED FOR REVIEW: this commit includes sibling planners' row
  assignments, not only rows 11-12 — the alternative was leaving the shared gate red at HEAD.
- **B2 — both component READMEs stated a 63-character provider bound.** The code is
  `MAX_PROVIDER_LENGTH = 120` (`src/harness-ui/projects/scoping-validation.ts:8`) and the templates
  bind `[attr.maxlength]="maxProviderLength"`. Fix: both README tables and the integrations
  validation note now say 120.

## Implementation (2026-12-16)

Three slice commits on `newForAngularMigrations`:

- `c47e515` — `DECAF-26 feat(harness-ui): port the scoped credentials panel to the component contract` (S1).
- `3bc56f6` — `DECAF-26 feat(harness-ui): port the scoped integrations panel to the component contract` (S2).
- S3 commit — entry README, evidence index and this report (`Status: in review`).

### What was built

Both flat components moved into `src/harness-ui/projects/harness-scoped-credentials/` and
`src/harness-ui/projects/harness-scoped-integrations/` and now render through external templates
(`templateUrl`/`styleUrl`, `:host { display: block; }` only) with no inline `template:`/`styles:`
and no `host` metadata. Each folder carries `theme.ts` (26 + the four-keyed `sourceTone` map in
credentials; 27 + the same four keys in integrations), a component README, the moved spec and the
component. Every class is bound through a theme slot: `[class]="elementClass()"` on the root
(`theme.root` + caller classes) and one slot per element; the two source badges compose
`theme.source` + `theme.sourceTone[sourceOf(row)]` through a protected `sourceClass(row)` helper.
Both classes carry `@Dynamic()`, implement `IDecafComponent` (`className`, generated `uid`
`dcf-harness-scoped-{credentials,integrations}-<value>`, `locale`, `refreshing`,
`enableDarkMode`), expose `elementClass`, and toggle
`AngularEngineKeys.DARK_PALETTE_CLASS` from `NgxMediaService.isDarkModeSignal()` inside
`untracked`. Every testid, `data-source`, `data-scope-kind`, `aria-busy`, the `role="alert"` /
`role="status"` / `role="list"` contract, the three inputs and defaults, every signal and public
helper, the `HarnessUiApi` calls and the `harness.*` keys are unchanged; `credential-form` and
`integration-binding-form` are the only new testids. Palette-only Tailwind utilities with `dark:`
counterparts replaced every `--dcf-alias-*`/`color-mix` fallback, including the `#ffffff` inverse
text at credentials line 320 (now `text-white` on the primary fill). The panel-contrast regression
spec now reads both `theme.ts` files as text and keeps its token, integrations-page and pre-fix
rejection blocks. `public-api.ts` re-exports both classes from the folder paths and the six
importers per component follow; the app integrations page submits through the two form testids.
`scoping-validation.ts` is byte-identical.

### Data shape

Unchanged. The slices persist nothing; they issue the same credential and integration
create/delete requests with the same payloads, and `src/harness-ui/api/types.ts` is untouched.

### Reference Map

- Target: `src/harness-ui/projects/harness-scoped-credentials/harness-scoped-credentials.component.ts`
  and `src/harness-ui/projects/harness-scoped-integrations/harness-scoped-integrations.component.ts`
  (with their `.component.html`, `.component.scss`, `theme.ts`, `README.md`, `.component.spec.ts`).
- Analog: `src/harness-ui/chat/session-activities/harness-session-activities.component.ts:49-100`
  (`@Dynamic()`, `templateUrl`/`styleUrl`, `implements IDecafComponent`, `className`, `uid`,
  `locale`, `refreshing`, `enableDarkMode`, `elementClass`, dark effect inside `untracked`);
  `theme.ts:57-88` (slot strings with `dcf-` hooks, palette utilities and `dark:` pairs);
  `harness-session-activities.component.html:4` (`[class]="elementClass()"`); its
  `.component.scss` (`:host` rule only); its `README.md` section shape; the theme-slot proof helper
  at `harness-session-activities.component.spec.ts:64-71` and the map walk at
  `harness-provider-manager.component.spec.ts:700-741`; the class-composition helpers at
  `harness-decisions.component.ts:103-170` (`cardClass`/`kindClass`/`statusClass`).
- Kit primitives: none added — the plan keeps the native `button`, `input`, `select`, `ul` and
  label-wrapped controls of both panels (out-of-scope table).
- Styles and tokens inherited: palette utilities from `src/tailwind.theme.css` (`primary-*`,
  `success-*`, `warning-*`, `error-*`, `gray-*`, `white`); muted pairing
  `text-gray-500 dark:text-gray-400`; the text-field focus pattern of the provider-manager `input`
  slot; dark mode class-based through `NgxMediaService` (`dcf-palette-dark`); all project-authored
  hooks carry `dcf-` (`dcf-harness-credentials*`, `dcf-harness-int-bindings*`).
- Repository rules applied: `decaf-angular-component` (theme.ts shape, README, `@Dynamic`,
  `IDecafComponent`, no inline template/styles/host metadata), `decaf-angular-styling` (palette
  only, dark counterparts, `dcf-` prefix, focus pattern), `decaf-angular-testing` (theme slot proof
  through the DOM, dark reaction), `decaf-angular-storybook` (stories kept with the closing dark
  entry), `POLICY.md` 2026-12-16 (no screenshots).
- Gaps: none found; no contract rule needed a kit primitive or a new dependency.

### Deviations from the plan

- `sourceOf` now returns `HarnessScopedCredentialsSourceTone` /
  `HarnessScopedIntegrationsSourceTone` (the theme's `BindingScopeType | 'unresolved'` key union)
  instead of `string`, so the `sourceTone` map indexes without a cast. The returned values and
  behavior are identical; the JSDoc was updated.
- Added `protected sourceClass(row)` to both classes, composing `theme.source` with the row's
  tone in one `[class]` binding (mirrors the decisions analog helpers; avoids two class bindings on
  one element).
- The inherited `<li>` lines reuse the `rowMeta` slot; the original styled them through a
  descendant `...__inherited li` SCSS rule that a theme slot cannot express.
- The integrations checkbox keeps its focus ring as an inline Tailwind utility in the template
  (the original was a descendant `input:focus-visible` SCSS rule; a theme slot cannot style a
  child control).
- The integrations duplicated class JSDoc (old lines 43-53 and 511-520) was consolidated into one
  block above `@Dynamic()`; no documented fact was dropped.
- The app integrations page spec's two credentials submits were moved to
  `[data-testid="credential-form"]` in S1, not S2, because the old class hook disappears with S1
  and the S1 app gate must stay green; S2 moved the two integration submits as planned.
- New tests beyond the 17/14 behavior suites: credentials 22 total (added exact slot/source-tone
  map, every-slot-through-DOM, every-tone including unresolved, `IDecafComponent` surface, dark
  reaction), integrations 21 total (the same five plus the AC-12 null-scope test and an
  integrations never-renders-resolved-secret test that the old spec lacked). The 17 and 14 behavior
  tests are kept unchanged.

No file outside the spec's "Files to change" list was edited; no consumer outside the named
importers moved.

### Flagged decisions (implementer)

- DECISION FLAGGED FOR REVIEW: narrowed `sourceOf` return type vs keeping `string` + a cast at the
  `sourceTone` index — the union is the true return contract (direct scope or
  `effectiveScope ?? 'unresolved'`), so the cast would have been dead weight.
- DECISION FLAGGED FOR REVIEW: inherited `<li>` reusing the `rowMeta` slot vs adding a 27th
  (28th) slot — the plan's slot list is fixed and the metadata line shares the same classes.
- DECISION FLAGGED FOR REVIEW: credentials app-spec submits moved in S1 vs S2 (shared file) — the
  S1 app gate requires it; the commit split is still per slice.

### Live scenario (prose only, no screenshot)

Checked in the Storybook dev server already running on `localhost:6006` (reused, never restarted):
`Components/Harness/Scoped Credentials` default renders white with a project-scoped panel and
`data-source="workspace"` badges; the add action opens the form through `credential-form`; its
`Dark mode` story has `dcf-palette-dark` on the document, a white/3% surface, white text and the
gray-400 muted subtitle. `Components/Harness/Scoped Integrations` default renders both rows with
`project` and `organization` tones; the add action opens the form with the 8-option provider
`<datalist>` bound to `providerListId()`, the credential `<select>` and the enabled toggle; its
`Dark mode` story renders dark with the primary tone badge tinted. No console errors from either
component (one pre-existing ngx-translate deprecation warning from the Storybook host).

Frontend quality checklist: states (`empty`, `loading`, `error` with retry, add form with
validation error, override prefill, inline remove confirmation, no-scope) — verified in specs and
the Storybook walk; accessibility roles/aria contract and focus rings — verified in specs and the
DOM walk; contrast — `harness-scoped-panel-contrast.spec.ts` (11 tests) green; keyboard walk and a
390 px layout pass — not checked in this run (no screenshot may back them, POLICY 2026-12-16).

### Gates at the final HEAD

All eight gates green; commands and real outputs in `evidence/index.md` (scoped lib 11 files / 124
tests, app 75 / 439, lint clean, both typechecks clean, contract gate green in both modes, roadmap
gate 173 rows). Baseline was 11 files / 112 tests, so the two component specs added 12 tests over
the baseline plus the new contract proofs.

## Tokens

- planner: not available
- implementer: not available
- reviewer: not available (to be filled by the reviewer)

## Open questions

None blocking — the two-row scope, folder moves, additive form hooks and the contrast-spec rewrite
are flagged above for the owner and do not stop the deliverable.
