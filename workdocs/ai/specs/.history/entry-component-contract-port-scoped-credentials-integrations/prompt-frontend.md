# Frontend task prompt (complement) — entry component contract port, harness-ui slice (scoped credentials and integrations)

Appended to the implementer prompt for the UI change. Slots filled by the planner from files opened
in this run.

- **ANALOG:** `src/harness-ui/chat/session-activities/harness-session-activities.component.ts:49`
  (`@Dynamic()`), `:55` (`templateUrl`), `:56` (`styleUrl`), `:58`
  (`implements IDecafComponent`), `:65` (`className`), `:67` (`uid` with `generateRandomValue()`),
  `:69` (`locale` model), `:71` (`refreshing` model), `:73` (`enableDarkMode` input), `:93`
  (`elementClass` computed joining the root slot with caller classes), `:95-100` (dark-palette
  effect, `:99` the `toggleClass` call inside `untracked`). Theme shape:
  `src/harness-ui/chat/session-activities/theme.ts:35` (interface), `:57` (const, slot strings
  carrying `dcf-` hooks plus palette Tailwind classes with `dark:` pairs; the status map with
  `bg-warning-500 dark:bg-warning-400`, `bg-success-500`, `bg-error-500`). Template root binding:
  `src/harness-ui/chat/session-activities/harness-session-activities.component.html:4`
  (`[class]="elementClass()"`). Host stylesheet: `harness-session-activities.component.scss` (`:host
  { display: block; }` only). Theme-slot proof helpers:
  `src/harness-ui/chat/session-activities/harness-session-activities.component.spec.ts:64`
  (`expectSlotRendered`) and the map-walking loop at
  `src/harness-ui/providers/harness-provider-manager/harness-provider-manager.component.spec.ts:740-741`.
  Binding.
- **SKILLS:** `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-component/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-styling/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-storybook/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-testing/SKILL.md`,
  then `/home/demerson/development/saaskit/utils/ai/skills/angular/SKILL.md`,
  `/home/demerson/development/saaskit/utils/ai/skills/typescript/SKILL.md`,
  `/home/demerson/development/saaskit/utils/ai/skills/frontend-design/SKILL.md`,
  `/home/demerson/development/saaskit/utils/ai/skills/vitest/SKILL.md`.
- **FACTS — credentials (`src/harness-ui/projects/harness-scoped-credentials.component.ts`, 801 lines):**
  - Inline template to replace: `:52` (230 lines); inline styles: `:282` (209 lines, `:host`
    first); `host: { class: 'harness-credentials' }` metadata at `:51`; selector `:47`; class
    `:492`; `OnPush` already at `:49`.
  - Alias-variable fallbacks to rebuild as palette utilities: the `--dcf-alias-*` custom properties
    with `color-mix(...)` fallbacks from `:293` to `:500` (e.g. `:293` section border,
    `:312` subtitle text, `:319` button brand fill, `:385` error text, `:429-444` the four
    `[data-source]` tints, `:473` confirm warning surface); the whitelisted `#ffffff` at `:320`.
  - Public surface to preserve: inputs `scopeKind` `:496` (default `'project'`), `scopeId` `:497`
    (default null), `workspaceId` `:499` (default null); no outputs; signals `loading` `:501`,
    `saving` `:502`, `error` `:503`, `formError` `:504`, `adding` `:506`, `prefillKey` `:508`,
    `pendingRemoveKey` `:510`, `draft` `:511`, `rows` `:512`, `maxKeyLength` `:513`,
    `maxProviderLength` `:514`; methods `load` `:536`, `startAdd` `:634`, `startOverride` `:646`,
    `cancelAdd` `:662`, `patchDraft` `:674`, `save` `:687`, `requestRemove` `:736`,
    `confirmRemove` `:741`, `cancelRemove` `:746`, `remove` `:755`, `sourceOf` `:779`,
    `sourceLabelKey` `:789`; the `scoping-validation` import at `:8-14` becomes
    `../scoping-validation` after the move.
  - Template classes and modifier rules that become slots (26): `.harness-credentials` `:53`,
    `.harness-credentials__head` `:59`, `__title` `:61`, `__subtitle` `:64`, `__button` `:70`
    (+ disabled `:324`, focus ring `:329`), `__link` `:82` (+ disabled/focus), `__form` `:89`,
    `__field` `:90`, `__input` `:93` (+ focus ring), `__form-actions` `:140`, `__state` `:163`,
    `__error` `:80`/`:136`, `__list` `:171`, `__row` `:173`, `__row-main` `:174`, `__key` `:175`,
    `__provider` `:177`, `__source` `:182` (+ the four `[data-source]` tones `:429-444`),
    `__row-meta` `:190`, `__inherited` `:200`, `__label` `:191`, `__row-actions` `:212`,
    `__confirm` `:216` (+ `__confirm-text` `:221`), `is-mono` `:481`.
  - Data-testids to keep: `credentials-section` `:53` (with `data-scope-kind` `:55`, `aria-busy`
    `:56`), `credential-add` `:71`, `credential-key-input` `:95`, `credential-secretref-input`
    `:107`, `credential-provider-input` `:117`, `credential-description-input` `:128`,
    `credential-form-error` `:136`, `credential-save` `:144`, `credential-cancel` `:152`,
    `credentials-empty` `:167`, `credential-row-<key>` `:173`, `credential-effective-<key>` `:184`
    (with `data-source` `:183`), `credential-runtime-<key>` `:194`,
    `credential-remove-confirm-<key>` `:219`, `credential-remove-confirm-button-<key>` `:228`,
    `credential-remove-cancel-<key>` `:237`, `credential-remove-<key>` `:249`,
    `credential-override-<key>` `:260`, `credential-bind-<key>` `:269`. Additive hook:
    `credential-form` on the `<form>` `:89`.
  - Spec to update: `harness-scoped-credentials.component.spec.ts` (17 tests; imports the
    component through the entry barrel at `:4`; relative imports at `:5-15` become `../../api/types`
    and `../../testing/harness-ui-testing`; no class queries — testids and `data-source` only). Add
    the theme-contract test (every slot, every `sourceTone` key, an unresolved row by returning
    null from `api.effectiveCredential` for one key) and the dark-mode test with a
    `NgxMediaService` stub (`mediaProvider()` pattern at
    `src/harness-ui/chat/session-activities/harness-session-activities.component.spec.ts:75-91`).
  - Story to keep current: `src/stories/harness-ui/harness-scoped-credentials.stories.ts` (meta
    `:20`, nine exports from `:44`; `Dark mode` `:119-120` with `darkModeTemplate`; module JSDoc
    `:11-18`); the story spec asserts the meta, default args and per-story args and imports through
    the entry barrel.
  - Export path (changes): `src/harness-ui/public-api.ts:258`.
  - Importers (change): `src/harness-ui/projects/harness-project-settings.component.ts:18`,
    `src/harness-ui/integrations/harness-integrations.page.ts:5`,
    `src/harness-ui/workspaces/harness-workspaces-page.component.ts:9`,
    `src/app/pages/harness/projects/projects.page.ts:14`,
    `src/app/pages/harness/projects/projects.page.spec.ts:16`.
- **FACTS — integrations (`src/harness-ui/projects/harness-scoped-integrations.component.ts`, 856 lines):**
  - Inline template to replace: `:60` (232 lines); inline styles: `:293` (216 lines, `:host`
    first); `host: { class: 'harness-int-bindings' }` metadata at `:59`; selector `:55`; class
    `:521` (the duplicate class JSDoc sits at `:43-53` and `:511-520`); `OnPush` already at `:57`.
  - Alias-variable fallbacks to rebuild as palette utilities: the `--dcf-alias-*` custom properties
    with `color-mix(...)` fallbacks from `:295` to `:507` (e.g. `:304` section border, `:323`
    subtitle text, `:330` button brand fill, `:404` error text, `:448-463` the four
    `[data-source]` tints, `:492` confirm warning surface); the same `#ffffff`-class literal at
    `:331` (`--dcf-alias-text-inverse`).
  - Public surface to preserve: `PROVIDER_HINTS` `:37`; inputs `scopeKind` `:527` (default
    `'project'`), `scopeId` `:528`, `workspaceId` `:530` (default null); no outputs; signals
    `loading` `:532`, `saving` `:533`, `error` `:534`, `formError` `:535`, `adding` `:537`,
    `pendingRemoveProvider` `:539`, `draft` `:540`, `rows` `:541`, `credentialOptions` `:542`,
    `maxProviderLength` `:543`; `providerListId` computed `:545-547`; methods `load` `:571`,
    `startAdd` `:673`, `startOverride` `:684`, `cancelAdd` `:699`, `patchDraft` `:710`,
    `patchEnabled` `:720`, `save` `:732`, `requestRemove` `:771`, `confirmRemove` `:776`,
    `cancelRemove` `:781`, `remove` `:790`, `sourceOf` `:814`, `sourceLabelKey` `:824`,
    `credentialLabel` `:844`.
  - Template classes and modifier rules that become slots (27): `.harness-int-bindings` `:61`,
    `__head` `:67`, `__title` `:69`, `__subtitle` `:72`, `__button` `:78` (+ disabled `:335`,
    focus ring `:340`), `__link` `:90` (+ disabled/focus), `__form` `:97`, `__field` `:98`,
    `__input` `:101` (+ focus ring), `__toggle` `:144` (checkbox row `:387`), `__form-actions`
    `:158`, `__state` `:181`, `__error` `:88`/`:154`, `__list` `:189`, `__row` `:191`,
    `__row-main` `:192`, `__provider` `:193`, `__desc` `:195`, `__source` `:197` (+ the four
    `[data-source]` tones `:448-463`), `__row-meta` `:206`, `__inherited` `:220`, `__label`
    `:207`/`:223`, `__row-actions` `:232`, `__confirm` `:236` (+ `__confirm-text` `:241`),
    `is-mono` `:500`.
  - Data-testids to keep: `integrations-bindings-section` `:65` (with `data-scope-kind` `:67`,
    `aria-busy` `:68`), `integration-binding-add` `:79`, `integration-binding-provider` `:103`,
    `integration-binding-credential` `:119`, `integration-binding-description` `:137`,
    `integration-binding-enabled` `:147`, `integration-binding-error` `:154`,
    `integration-binding-save` `:162`, `integration-binding-cancel` `:170`,
    `integrations-bindings-empty` `:185`, `integration-binding-row-<provider>` `:191`,
    `integration-binding-effective-<provider>` `:200` (with `data-source` `:199`),
    `integration-binding-credential-<provider>` `:210`,
    `integration-binding-remove-confirm-<provider>` `:239`,
    `integration-binding-remove-confirm-button-<provider>` `:248`,
    `integration-binding-remove-cancel-<provider>` `:257`,
    `integration-binding-remove-<provider>` `:269`,
    `integration-binding-override-<provider>` `:280`. Additive hook: `integration-binding-form` on
    the `<form>` `:97`. Keep the provider `<datalist>` `:109-113` and the credential `<select>`
    `:117-131`.
  - Spec to update: `harness-scoped-integrations.component.spec.ts` (14 tests; imports the
    component through the entry barrel at `:4`; relative imports at `:5-21` become `../../...`; no
    class queries). Add the theme-contract test (every slot, every `sourceTone` key, an unresolved
    row) and the dark-mode test with the media stub.
  - Story to keep current: `src/stories/harness-ui/harness-scoped-integrations.stories.ts` (meta
    `:21`, nine exports from `:45`; `Dark mode` `:122-123`; module JSDoc `:11-19`).
  - Export path (changes): `src/harness-ui/public-api.ts:259`.
  - Importers (change): `src/harness-ui/projects/harness-project-settings.component.ts:19`,
    `src/harness-ui/integrations/harness-integrations.page.ts:6`,
    `src/harness-ui/workspaces/harness-workspaces-page.component.ts:10`,
    `src/app/pages/harness/projects/projects.page.ts:15`,
    `src/app/pages/harness/projects/projects.page.spec.ts:17`.
- **FACTS — shared:**
  - Contract interface: `src/lib/shared/interfaces.ts:194` (`IDecafComponent`: `className`,
    `elementClass`, `uid`, `locale`, `refreshing`, `enableDarkMode`); media service:
    `src/lib/services/media/media.service.ts:39` (`NgxMediaService`, `providedIn: 'root'`;
    `isDarkModeSignal`, `toggleClass`).
  - Theme-contract authority: `workdocs/ai/skills/decaf-angular-component/SKILL.md` (theme shape,
    `theme-example.md` for structure only) and `decaf-angular-testing` (slot proof through the DOM,
    pattern at the session-activities spec `:64` and the provider-manager spec `:740-741`).
  - Palette and dark rules: `workdocs/ai/skills/decaf-angular-styling/SKILL.md` (class-based dark,
    `dark:` counterparts, muted-text pairing `text-gray-500 dark:text-gray-400`, `dcf-` hook
    prefix, no new colour). The palette scales live in `src/tailwind.theme.css`.
  - AA contrast regression to re-point: `src/harness-ui/projects/harness-scoped-panel-contrast.spec.ts`
    (`CREDENTIALS` `:22`, `INTEGRATIONS` `:23`, credentials block `:116-148`, integrations block
    `:150-180`; the `ruleBlock`/`declarationValue`/`assertAaTextRule` helpers at `:34-86` and the
    pre-fix rejection at `:192-205`). After the conversion the component blocks read the new
    `theme.ts` files and assert the AA pairing / error slot / four `sourceTone` families with
    `dark:` counterparts; the token and integrations-page blocks stay untouched.
  - App form submits to migrate: `src/app/pages/harness/integrations/integrations.page.spec.ts:164`
    and `:179` (`.harness-credentials__form`), `:207` and `:221` (`.harness-int-bindings__form`) —
    submit through `[data-testid="credential-form"]` and `[data-testid="integration-binding-form"]`.
  - i18n: `src/lib/i18n/data/en.json` and `pt.json` already hold `harness.credentials.*`,
    `harness.intBindings.*`, `harness.credentials.level.*` and the shared `harness.common.*` keys;
    no key is added or renamed.
  - Story rules: `workdocs/ai/skills/decaf-angular-storybook/SKILL.md` (closing `Dark mode` enters
    dark and carries the in-canvas toggle); helpers `src/stories/utils/dark-mode.ts:1` and
    `src/stories/utils/story-meta.ts:34`.
  - Entry README statement to update additively: `src/harness-ui/README.md:11-18` (currently names
    rows 1-8; the rows 7-8 slice may carry an uncommitted RecoveryCard line — keep it).
- **BROWSER:** `delegate verifies` - run `npm run storybook` (reuse a server of this repository that
  is already up; never start a second one) and walk `Components/Harness/Scoped Credentials` and
  `Components/Harness/Scoped Integrations` in light and dark, plus a 390 px width layout check;
  walk the empty and no-scope states, the project and workspace scopes with their source badges,
  the add form and validation error, the override prefill and the inline remove confirmation;
  confirm both dark stories render dark. Record the result as prose in `REPORT.md` (no screenshots,
  per `POLICY.md`, 2026-12-16). A state that cannot be reached is reported, never faked.
- **GATES:** `npm run test:fast -- --include='**/harness-scoped-*.spec.ts' --include='**/harness-project-settings*.spec.ts' --include='**/harness-integrations*.spec.ts' --include='**/harness-workspaces-page*.spec.ts'`;
  `npm run test:app`; `rtk proxy npm run lint`; `npx tsc -p tsconfig.spec.json --noEmit`;
  `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`;
  `node workdocs/ai/specs/features/entry-component-contract-port-scoped-credentials-integrations/check-scoped-credentials-integrations-contract.mjs [--contract]`;
  `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs`.
  Not yours: the full suite, `npm run build:lib`, `storybook:build`, Playwright e2e, and a second
  dev server (the app server is only `npm start` on port 8110, reused when it answers).

## Prompt

### Frontend rules (mandatory)

1. **Read first.** The repository `AGENTS.md` and the files it imports (imports are not expanded for
   you: project instructions), then the known pitfalls in ai-memory (`memory_query` with the area
   terms, `path_prefix: "gotchas/"`, then `_rules/`; read the top hits and check them against the
   code), then each skill in SKILLS by path (when the Skill tool answers "Unknown skill", read its
   `SKILL.md`). `frontend-design` serves craft only: repository skills, the analog and the existing
   kit win over any aesthetic preference.
2. **Reference Map before the first edit**, printed in your report: target, analog, kit primitives
   used, styles and tokens inherited, repository rules applied, gaps. Every line is a `file:line` of
   a file you opened in this run.
3. **Copy the analog.** ANALOG is the source: mirror its structure, primitives, props, spacing and
   class conventions. Do not choose between sibling patterns. What the analog does not cover is a
   `DECISION FLAGGED FOR REVIEW`, never a silent choice.
4. **Kit first.** Search the kit's barrel and exports by use-case name before composing generic
   primitives. Compose the ready sibling component through its props: no inline stand-in, no new
   host method, no new primitive, wrapper or stylesheet when the kit or the analog has one. These
   panels keep their native `button`, `input`, `select`, `ul` and label-wrapped controls; no library
   primitive replaces them in this slice.
5. **Tokens only.** No hard-coded colour, size or spacing where a token exists; classes live in
   `theme.ts` and the template. Dark variants included. Palette only: no off-palette hex, no
   `color-mix` literal, no new colour. All project-authored hook class names carry the `dcf-`
   prefix; Tailwind utilities are exempt.
6. **Labels never wrap** on pills and buttons; at narrow widths change the layout (stack), not the
   label. The form grid collapses to one column at narrow widths.
7. **Accessibility, WCAG 2.2 AA, without being asked.** Semantic HTML before ARIA; the root keeps
   `aria-busy`, errors and confirms keep `role="alert"` (the confirm also `aria-live="polite"`),
   loading and empty states keep `role="status"`, the lists keep `role="list"`, every interactive
   control keeps a visible focus ring and at least 24x24 CSS px; contrast at least 4.5:1, dimmed and
   disabled states included; `prefers-reduced-motion` respected.
8. **Cursor.** `pointer` on enabled clickable controls, `not-allowed` on disabled ones, through
   shared styling where practical.
9. **States and feedback.** Keep the empty, loading, error-with-retry and no-scope states; the add
   form with its validation error; the inline remove confirmation; the four source tones. Message
   copy is library-owned through the `harness.credentials.*` and `harness.intBindings.*` keys; no
   raw status value on screen.
10. **Localization.** Every changed string keeps its key; no raw enum or status value on screen; no
    new key.
11. **No reflex decoration:** no tracked-out caps eyebrow, middle-dot meta string, trailing arrow on
    links, numbering on non-sequences, gradient wash, identical cards with one radius and one grey
    shadow. The row source badge and the panel surface are the existing identity; keep them.
12. **Scope.** Edit only where the task names. Public API, members, testids, events and timing stay
    as they are unless the task says otherwise; the two form hooks are the only new testids.
13. **Tests and docs travel with the change.** Component tests follow the repository's test skill:
    render for real, never mock the framework's hooks, a test changes only with the claim it
    proves. Update each component README and story where the repository keeps them; doc comments
    follow the common rule on code documentation.
14. **Gates.** Run only GATES, in the foreground, one at a time, and report each duration. Run them
    only when the implementation is finished, not during the work. When a gate fails, fix the cause
    and run it again, repeating until it passes; a gate that cannot be made to pass is reported as
    failing with its output, never skipped or weakened. The package manager comes from the lockfile,
    never assumed. The full suite, heavy builds and the owner's dev server are not yours to run
    unless GATES lists them.
15. **Visual verification, per BROWSER.** A task that changes a screen is verified by walking it in
    the dev engine: check for a live one first and never start a second on the same data; walk a
    wide and a 390 px width, light and dark (a dark check must render dark), plus a keyboard walk;
    stop what you started, by PID only. Record the result as prose in `REPORT.md` (e.g. "checked in
    the Storybook dev server: the scoped credentials and integrations panels render in light and
    dark; add, override and remove reachable"). No screenshots are produced, stored or indexed
    (`POLICY.md`, 2026-12-16). If the app cannot be run, stop short of claiming done: report `not
    visually verified` with the reason.
16. **Visual verification is not typecheck.** Typecheck and tests passing is not visual
    verification.

### Frontend report (added to the completion summary)

Reference Map; deviations from the analog and why; quality checklist (decoration, states,
accessibility), each `verified` or `not checked`; the visual-check note (what was seen in the
Storybook dev server, light and dark) or `not visually verified - check <list>`; kit findings worth
a ticket; flagged decisions. No screenshot paths (`POLICY.md`, 2026-12-16).

### Reviewer focus (when this prompt goes to the reviewer)

Check the diff against ANALOG and the rules above, not against taste: a kit primitive bypassed, a
hard-coded value or `color-mix`, a missing state, a missing locale key, a wrapped label, an
inaccessible name, lost focus, a test that mocks instead of rendering, a claim of visual correctness
with no stated visual check, a data-testid, `data-source`, `data-scope-kind`, role or aria contract
dropped, a raw secret rendered.
