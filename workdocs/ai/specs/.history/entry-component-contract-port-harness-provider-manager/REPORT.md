# REPORT — entry component contract port, harness-ui slice (provider manager)

**Base commit:** `7c7645858a8e964ff8f70be46c5d14ed6c1f16a0` (branch `newForAngularMigrations`)

## Cross-reference and owner decision

This is the third spec of the `entry-component-contract-port` series. The program folder
`workdocs/ai/specs/features/entry-component-contract-port-program/` holds the 173-component
`roadmap.md` and `evidence/inventory.tsv`; the delivered component contract rules archive under
`workdocs/ai/specs/.history/entry-component-contract-port/` (rows 1-2,
`HarnessFilePreviewComponent` and `HarnessRewindConfirmComponent`) and
`workdocs/ai/specs/.history/entry-component-contract-port-harness-ui/` (row 3,
`HarnessSessionActivitiesComponent`). This spec takes the next row, 4, which the previous planner
flagged as very large and left for its own spec.

Owner decision, 2026-12-16 (verbatim): "harness ui foi deixada de fora de proposito, mas agora ela
entra e a regra muda, ela segue os componentes com a skill determina, mas pra fazemos uma spec
indidivual, entregar essa vc manda escrever a dela".

The shared roadmap row 4 is set to `in spec entry-component-contract-port-harness-provider-manager`
in `roadmap.md` (status and spec column, like row 3) and in `evidence/inventory.tsv` (the parent
gate compares the two files, so both move together). Row 5 stays `pending`.

DECISION FLAGGED FOR REVIEW: the row 4 assignment writes the status to both `roadmap.md` and
`evidence/inventory.tsv` (and the spec name to the roadmap's spec column) vs `roadmap.md` only -
`check-roadmap.mjs` fails any row whose `roadmap.md` status differs from `inventory.tsv`
(`inv.status !== row.status`), so a roadmap-only edit would leave the delivered parent gate red;
the inventory is the machine twin of the same shared roadmap.

DECISION FLAGGED FOR REVIEW: `prompt-frontend.md` was edited with the other prompt files even
though the policy task did not list it - it belongs to this spec's prompt set and its BEFORE/AFTER
screenshot instructions would otherwise contradict `POLICY.md` (2026-12-16).

## Playbook: feature

Route: **spec** via `spec-lean`. One very large harness-ui component reaches the component
contract; its theme contract, story, evidence and the shared roadmap state ship with it.

## Trace

- Entry surface: `src/harness-ui/public-api.ts:120-133` exports the class, the alias
  `HarnessProviderManager` and the six draft helpers plus `ProviderDraftValidationOptions`.
- Current state: single component file with an inline template (line 283) and inline styles (line
  692), no `theme.ts`, no component README, no `@Dynamic()`, no `IDecafComponent`; the styles carry
  seven off-palette hex fallbacks (`#b91c1c` ×5, `#15803d` ×2); OnPush is already set.
- Public contract: ten inputs (`records`, `defaultSelection`, `testResults`, `busyId`, `removal`,
  `submitError`, `requireCredential`, `successMessage`, `autoOpen`, `initialDraft`), seven outputs
  (`create`, `update`, `removeRequest`, `removeConfirm`, `removeCancel`, `test`, `defaultSet`),
  public form signals and methods, and a generated per-instance id feeding five DOM-id families.
- Logic that must not move: `validateProviderDraft` and the six helpers (lines 31-217), the
  credential redaction, the create/update payload assembly, the `successMessage` reset effect and
  the removal confirmation.
- Consumers: `HarnessProvidersPage` renders the tag twice-gated (`providerManagement()`) at lines
  629-644 and imports the class relatively at line 26; the Storybook story and the three spec files
  are the surface.
- The contract analog is `src/agent/components/chat-greeting/`; the fresh same-entry analogs are
  `src/harness-ui/chat/harness-rewind-confirm/` and `src/harness-ui/chat/session-activities/`.
- `src/harness-ui/README.md:10` states the entry keeps inline styles; the parent and session
  activities slices also edit that line, so this spec's edit is additive and lands after them.

## Data shape

One presentation-only component. It keeps its draft in local signals (`formId`, `formLabel`,
`formBaseUrl`, `formModels`, `formDefaultModel`, `formEnabled`, `formCredential`, `formApiKey`,
`submitted`), derives `draft`, `errors`, `formOpen`, `formMode` and the keyed views, and emits
intent. Nothing is persisted or fetched by the component; the host performs the `/providers`
writes and supplies test results, busy state and the pending removal as inputs. The data shape does
not change; only the storage location (folder) and the styling source (theme slots) do.

## Throughput

- Single component, one implementer, sequential in three slices: S1 folder/theme/markup, S2
  decoration/README/theme contract, S3 story/evidence/roadmap/gates.
- Parallel safety: the slice runs alone in its own checkout/worktree. Its product edits are
  confined to `src/harness-ui/providers/harness-provider-manager/`, two import/export lines
  (`public-api.ts`, `harness-providers.page.ts`), the story file and its evidence folder; the other
  in-flight slices own the file-preview/rewind and session-activities folders and touch different
  lines of `public-api.ts`. `src/harness-ui/README.md` is the one shared prose file and is edited
  additively.
- The scoped unit command runs once per slice (not one call per spec): component spec (31 tests),
  host page spec (18), story spec (3).

## Decision

One shape is settled by the owner decision and the repository contract: move the flat component
into `src/harness-ui/providers/harness-provider-manager/` (the shape rows 1-2 adopted and the shape
the component skill prescribes for a per-component `theme.ts`), move the markup and styles out of
the class, express the look through 38 `theme.ts` slots plus keyed `badge`/`test` state slots, add
`IDecafComponent` + `@Dynamic()` + the media-service dark toggle, keep every behavior, helper and
data-testid, write the README and keep the story. No subagent proposals were needed: only one valid
shape exists under the contract.

DECISION FLAGGED FOR REVIEW: move the flat file into a per-component folder vs keeping it flat with
`theme.ts` beside it - the skill scopes `theme.ts` to one component and the folder already hosts a
sibling page component (`harness-providers.page.ts`), so a shared `providers/theme.ts` would be
ambiguous; the move costs one export line and one relative import.

DECISION FLAGGED FOR REVIEW: add the two data hooks `provider-form-<field>-error` and
`provider-default-model-<id>` vs keeping the spec's `.hpm__field-error` and `.hpm__default select`
class queries - the theme conversion removes those classes, and a testid is the repository's stable
query contract; both hooks are additive and change no behavior.

DECISION FLAGGED FOR REVIEW: make the existing `private readonly uid` the `IDecafComponent` uid
input with the generated id as its default vs keeping it private and adding a separate contract
property - one value must feed both the DOM ids and the contract member; the input default
preserves the generated ids and adds an opt-in override.

## Live scenario

Open Storybook (`npm run storybook`), read `Components/Harness/Provider Manager` in light and dark:
the Default list renders the default/enabled/credential badges and the ok/failure test results; the
Add form, validation errors, Edit form, busy Test, removal confirmation with and without pinned
sessions, submit error, success line and empty records all render; the `Dark mode` story enters dark
with the in-canvas toggle. It passes when the scoped spec run is green and the contract gate exits 0
in both modes; the visual check is recorded as prose only, with no PNG
(`workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`, 2026-12-16).

## Already there

Partially - the component, its helpers, its host page, its spec and its story exist and behave as
specified; the contract artifacts (`theme.ts`, `.html`, `.scss`, README, `@Dynamic()`,
`IDecafComponent`, dark toggle, palette-only styling) are missing.

## Baseline gates

At `7c764585`: scoped unit 3 files / 52 tests green (5.22 s); `rtk proxy npm run lint` green; both
typechecks exit 0. Parent roadmap gate green after the row 4 assignment; the new contract gate is
green in default mode and red in `--contract` mode before implementation by design. Commands and
outputs: `evidence/index.md`.

## Implementation

Delivered in three commits on `newForAngularMigrations`:

1. `d1369d8` - slice 1: moved the flat `harness-provider-manager.component.{ts,spec.ts}` into
   `providers/harness-provider-manager/` with the external `.html`, the host-only `.scss` and
   `theme.ts` (38 slots plus the five `badge` and two `test` state keys). Every class binds a
   theme slot, the seven off-palette hex fallbacks are gone, the two additive hooks
   (`provider-form-<field>-error`, `provider-default-model-<id>`) render, the component spec
   queries testids only, and `public-api.ts`, the host page and the two app-page imports point at
   the folder. Scoped unit: 3 files / 52 tests green.
2. `7998ea6` - slice 2: `@Dynamic()`, the `IDecafComponent` members (`className`, the `uid` input
   owning the generated per-instance id, `locale`, `refreshing`, `enableDarkMode`, `elementClass`),
   the media-service dark toggle inside `untracked`, the component README, and the spec additions:
   every theme slot plus every `badge`/`test` state key through the DOM, the generated ids and label
   associations, and the dark-palette reaction. Component spec: 31 -> 35 tests.
3. Slice 3 (this commit): the entry README sentence, the evidence index and this report.

The class keeps every behavior, helper export and data-testid. No route, service, REST call or
public symbol changed; `HarnessProviderManager` and all nine helper exports keep their names and
signatures.

**Deviations from the plan.** The `id`/`label`/`baseUrl`/`models`/`defaultModel`/`credential`
inline errors are implemented as `[class]` bindings of complete theme state slots (the
`inputInvalid` slot carries the base control classes), which is the single-binding contract the
component skill requires, instead of two overlapping class bindings. `implements IDecafComponent,
OnInit` is written in that order because the contract gate checks that literal substring.

**Flagged decisions.**

DECISION FLAGGED FOR REVIEW: roadmap row 4 stays `in spec
entry-component-contract-port-harness-provider-manager` in `roadmap.md` and
`evidence/inventory.tsv` vs the task's instruction to set `done <last sha>` - the spec's own contract
gate hard-codes the `in spec ...` status (checks C15 require both modes to exit 0 at HEAD) and the
repository rule says an implementer never writes the `done` state; the flip belongs to the closing
step after review.

DECISION FLAGGED FOR REVIEW: `src/app/pages/harness/providers/providers.page.ts` and
`providers.page.spec.ts` (two one-line import paths) changed outside the spec's file list - the move
deletes the flat path they import, and `tsconfig.spec.json` type-checks `src/app`, so the spec
typecheck gate cannot pass without them.

DECISION FLAGGED FOR REVIEW: `workdocs/ai/skills/decaf-angular-component/SKILL.md` reworded (one
line) and two invalid rules removed from the generated `src/assets/core.css` in the working tree -
a concurrent role had regenerated `core.css` with `background-color:#...` rules produced by the
skill's `bg-[#...]` example matching Tailwind's scanner; `src/assets/main.scss` `@use`s that file,
so Sass failed and every build/test gate in the checkout broke. The doc reword is committed; the
generated file's working copy ended up back at its pre-existing HEAD content when the lefthook
stash/restore of the slice-1 commit ran, so only the root-cause fix carries forward (the committed
`core.css` parses).

**Difficulties.** The concurrent role's broken global stylesheet blocked the first test run; the
lefthook pre-commit stash/restore failed once on the dirty `graphify-out/` files and dropped the
repaired working copy of `core.css`; running `graphify update .` before staging settled both. The
Storybook dev server on port 6006 was serving a stale pre-change bundle (no HMR pickup of the move),
so the visual walk was done on the app dev server (port 8110) instead.

**Live scenario.** On the running dev server, `/harness/providers` renders three provider rows with
the default/enabled/credential badges, the ok and error test-result lines and one
`provider-default-model-<id>` select per row; the Add form opens from the header action, and an
invalid submit renders the id, label, baseUrl, models and credential inline errors through the new
`provider-form-<field>-error` hooks with `aria-invalid` and the invalid-control classes. Toggling the
shell theme darkener makes `documentElement` and the component host carry `dcf-palette-dark`; the
row and form surfaces compute to the dark translucent surface (`oklab(... / 0.03)`) and the title to
white. Proven in light and dark on the live surface; no PNG stored (`POLICY.md`, 2026-12-16). After
the walk the servers were left as found (theme back to light).

## Complexity

**7/10** - one 1308-line component with ten inputs, seven outputs, nine exported symbols and 31
tests moves into a folder and is rebuilt on 38 theme slots plus seven keyed state slots, gains the
`IDecafComponent`/`@Dynamic()`/dark-mode wiring and a new README and theme-contract spec, while
keeping a large validation/redaction/payload surface intact and recording the gate commands in the
evidence index; no route, persistence or public symbol change.

## Tokens

- planner: not available
- implementer: not available (this harness exposes no token counters to the delegate)
- reviewer: not available (to be filled by the reviewer)

## Open questions

None - the folder move, the two additive test hooks and the uid input are flagged above for the
owner and do not block.
