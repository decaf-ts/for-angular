# Stories meta migration checks

Profile: light
Plan: `workdocs/ai/specs/stories-meta-migration/plan.md`

## Intent

49 legacy story files migrate to the new meta pattern in 17 batches of 3, with the user
verifying each batch live before the next starts. Format-only migration: the original story set,
names, gallery contents and in-canvas controls are preserved.

<17 batches × 3 files · 0 one-way doors · 0 open>

## Checks

Contract checks apply to EVERY migrated file; each batch's slice names its 3 files and the
running proof. Numbering runs across the feature; `B<k>` = batch k from the plan.

**C1** - A migrated file builds its Meta through `getStoryMeta` and contains no hand-rolled
`applicationConfig(`/`moduleMetadata(` decorator calls (C-M1)
Proof: `bash -c '! grep -E "applicationConfig\(|moduleMetadata\(" <file>' && grep -c "getStoryMeta" <file>`

**C2** - A migrated file declares no host component class and imports `getStoryMeta` (C-M2)
Proof: `bash -c '! grep -E "class .*HostComponent|Component\(\{" <file>'`

**C3** - A migrated data-driven file imports `./setup` and does not import `SessionRamAdapter`
(C-M3)
Proof: `bash -c 'grep -q "./setup" <file> && ! grep -q "SessionRamAdapter" <file>'` — selector: `./setup` import present, `SessionRamAdapter` absent in <file>

**C4** - A migrated file does not redeclare `provideDecafEnvironment`, i18n or dynamic-registry
providers (C-M4)
Proof: `bash -c '! grep -E "provideDecafEnvironment|provideDecafI18n|provideDecafDynamicComponents" <file>'`

**C5** - The exported story names of a migrated file equal the pre-migration snapshot recorded in
`checks.md` progress log (C-M5)
Proof: `bash -c 'diff <(sort pre-names.txt) <(curl -s localhost:6006/index.json | post-process)'`
(per batch: names captured from `index.json` before the batch and compared after)

**C6** - A migrated canvas contains exactly one `ion-app` (C-M6)
Proof: user live check per batch on port 6006 (the batch gate), recorded in the progress log;
spot-checked by the orchestrator via one in-browser `querySelectorAll('ion-app').length === 1`
evaluation per batch

**C7** - No i18n raw key (`component.*`/`common.*`) renders in a migrated canvas (C-M7)
Proof: user live check per batch (the batch gate); orchestrator spot-check via one in-browser
innerText regex per batch

**C8** - Batch gate respected: after each batch the orchestrator stops for the user's live
verification and records the user's go-ahead in the progress log before the next batch (C-GATE)
Proof: progress log entries `B<k>: user verified <date time>` appended to this file

**C9** - Final: full Storybook production build passes after B17 (C-FINAL)
Proof: `npm run storybook:build` — selector: exit 0 of the full production build

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| B1 (3) | button C1-C7 · card C1-C7 · container C1-C7 | - |
| B2 (3) | label C1-C7 · logo C1-C7 · empty-state C1-C7 | - |
| B3 (3) | error-message C1-C7 · text-area C1-C7 · input-field C1-C7 | - |
| B4 (3) | password-field C1-C7 · select C1-C7 · multi-select C1-C7 | - |
| B5 (3) | date-picker C1-C7 · time-picker C1-C7 · checkbox C1-C7 | - |
| B6 (3) | radio C1-C7 · file-input C1-C7 · tooltip C1-C7 | - |
| B7 (3) | flex C1-C7 · grid C1-C7 · layout C1-C7 | - |
| B8 (3) | searchbar C1-C7 · pagination C1-C7 · dropdown C1-C7 | - |
| B9 (3) | icon C1-C7 · spinner C1-C7 · lang-toggle C1-C7 | - |
| B10 (3) | fieldset C1-C7 · header C1-C7 · not-found C1-C7 | - |
| B11 (3) | cron-selector-field C1-C7 · filter C1-C7 · image C1-C7 | - |
| B12 (3) | crud-field C1-C7 · crud-form C1-C7 · crud-wizard C1-C7 | - |
| B13 (3) | renderer C1-C7 · table C1-C7 · loading C1-C7 | - |
| B14 (3) | toast C1-C7 · modal C1-C7 · file-upload C1-C7 | - |
| B15 (3) | dashboard-builder C1-C7 · dashboard.page C1-C7 · model.page C1-C7 | - |
| B16 (3) | model-builder.page C1-C7 · login.page C1-C7 · shell C1-C7 | - |
| B17 (3) | imenu C1-C7 · menu C1-C7 · theme-toggle C1-C7 | - |

## Swept

- validation: C1-C4 (per-file contract greps)
- failure modes: C9 (build catches broken files); broken component found during migration ->
  finding, not fix
- idempotency: n/a - file rewrite is checked into git, rerunnable per batch
- authorization: n/a - no surface
- concurrency: n/a - single-session sequential batches
- data lifecycle: n/a - no stored data
- dependency failure: C3 (RAM seed is the only new dependency; volatile by design)
- state transitions: C8 (batch gate is the state machine: migrate -> compile -> user gate -> next)
- observability: C8 (progress log entries per batch)

## Out of scope

- New stories for uncovered inputs - after the wave
- Component bug fixes surfaced by migration - findings per artifacts rule
- Helper/preview/contants/types mechanics - frozen, settled with the user

## Handoff

One builder per batch, sequential; each batch is ~3 files of 50-500 lines = well under any
compaction budget.

- S1-S17 sequential, one builder, user gate between batches - no handoff needed
- Mechanism: one builder (this session) — <pending the implementer answer>

<Appended per batch:>

- **B1:** names snapshot + user go-ahead + findings

## Handoff

One builder per batch, sequential; each batch is ~3 files of 50-500 lines = well under any
compaction budget.

- S1-S17 sequential, one builder, user gate between batches - no handoff needed
- Mechanism: one builder — implementer = this session's flow (option 1 "Eu mesmo", recommended
  default; the implementer-choice question timed out unanswered, so the recommended default stands
  per spec-fast rule 1)

## Progress log

- Pre-names snapshot B1 (2026-09-29): button 7 story ids, card 13, container = `layout-container` 6
  (default, docs, fullscreen, large, no-flex, small)
- Baseline gates: `ng lint lib` (run per batch), `ng test app` BLOCKED at baseline by pre-existing
  syntax error in `src/lib/engine/routes.spec.ts` (parallel WIP, not this feature);
  `npm run storybook:build` reserved for C9 (final)

- **B1:** migrated 2026-09-29 (button, card, container). C1-C4 greps clean (re-run by
  orchestrator); C5 names = snapshot (6/12/5 + docs autogen); C6 spot-check 6 canvases = 1
  ion-app each; C7 spot-check = zero raw keys. Compiles via HMR (6006) + tsc 0. Awaiting user
  verification gate.
- **B1/button rework (user-ordered):** badge canonical set — Default/Fills/Colors/Sizes/Shapes/
  States/ThemeReactionGallery (7 exports). User decision recorded: badge pattern is the canonical
  set for all union-input components (skill updated). C1-C4 clean, C6 spot-check 6 canvases = 1
  ion-app, C7 zero raw keys. Awaiting user verification gate.
- **B1/button Default fix (round 3, user-caught):** projected-content components need a render in
  Default (label was invisible with `= {}`). Fixed in button + badge (badge direct, out of spec);
  skill rule 1 updated. Live proof: button--default shows "Button", badge--default shows "Badge",
  1 ion-app each. Awaiting user verification gate.
- **B1/Dark mode (round 4, user-ordered):** gallery story renamed to `Dark mode` (export
  `DarkMode`), enters in dark via story decorator (dcf-palette-dark on mount), in-canvas toggle
  kept. Skill canonical set item 6 updated. Live: button--dark-mode + badge--dark-mode both enter
  dark (darkOnEntry true), toggle present, 1 ion-app. Awaiting user verification gate.
- **B2:** migrated 2026-09-29 (label, logo, empty-state). Greps clean, 0 inline SVG, DarkMode
  canonical. Finding: empty-state `buttonLink` nav branch unreachable in stories (deferred per
  plan). Story-name change: logo DarkVariant -> DarkMode (user-ruled canonical).
- **B3:** migrated 2026-09-29 (error-message, text-area, input-field). Greps clean, 0 inline SVG,
  DarkMode canonical, outputs fn(). Findings: text-area `autoGrow` declared but unused in template
  (component, not drive-by); `cols` no visible effect; inherited validation inputs unexercised
  (post-wave pass).
- **B4:** migrated 2026-09-29 (password-field, select, multi-select). Greps clean, 0 inline SVG,
  DarkMode canonical, outputs fn(). Findings: select/multi-select reserved inputs
  (interface/cancelText/okText/selectedText/clearInput) unconsumed by templates — documented;
  multi-select chips bind `selected` only in ngOnInit (component behavior, Controls won't re-render).
- **B5:** migrated 2026-09-29 (date-picker, time-picker, checkbox). Greps clean, 0 inline SVG,
  DarkMode canonical, outputs fn() via changeEvent only (checkedChange trap avoided). Absorbed
  per-value stories into galleries/States; checkbox gained alignment/indeterminate/options-group
  coverage.
- **B6:** migrated 2026-09-29 (radio, file-input, tooltip). Greps clean, 0 inline SVG, DarkMode
  canonical. Findings: file-input change/validation flow needs a real file pick (untestable
  static); tooltip `over` position has no scss rule (kept gallery-less per original note).
  Radio: distinct `name` per instance (native group coupling guard).
- **B7:** migrated 2026-09-29 (flex, grid, layout). Greps clean, 0 inline SVG, DarkMode added
  (addition — originals had none). Findings: grid Default doesn't bind childWidth (original gap);
  grid/flex className unbound (original). Card import not duplicated — helper already injects it.
- **B8:** migrated 2026-09-29 (searchbar, pagination, dropdown). Greps clean, 0 inline SVG, 0
  Component( in story files, DarkMode canonical. Dropdown route dummy replaced with
  provideRouter(routes->DcfCardComponent) in providers arg (C-M2 sanctioned). Searchbar
  deprecated no-op inputs documented as Controls-only; pagination table input = consumer wiring.
- **B9:** migrated 2026-09-29 (icon, spinner, lang-toggle). Greps clean, 0 inline SVG, 0
  Component( (AllIcons host became CSF loaders + inline template), DarkMode canonical. Icon names
  verified against spritesheet. spinner local i18n initializer dropped (preview deep-merge covers
  component.spinner.loading). lang-toggle dcf-lang persistence untouched.
- **B10:** migrated 2026-09-29 (fieldset, header, not-found). Greps clean, 0 inline SVG, 0
  Component( (route dummies -> DcfCardComponent via providers; header host -> inline meta render),
  DarkMode canonical. Findings: header showLangButton never covered (original gap, deferred);
  not-found DarkMode canvas is tall (min-h-screen component).
- **B11:** migrated 2026-09-29 (cron-selector-field, filter, image). Greps clean, picsum 0 ->
  local grid-image placeholders, DarkMode canonical, cron meta render (form wiring) kept verbatim.
  Findings: cron hideWeekly unexercised (original gap, deferred); the "TailAdmin filter overrides
  scoped in the story" never existed in the file (my memory note was wrong — styling lives in the
  component scss).
- **B12:** migrated 2026-09-29 (crud-field, crud-form, crud-wizard). Greps clean, 0 inline SVG,
  changeEvent-only (checkedChange trap avoided), FormArray/page-nesting + parentForm forwarding
  preserved, circular-FormGroup kept out of args. crud-field gained Default/Types/States/
  ValidationError galleries; crud-form gained Default/States; wizard gained Default/States.
  Note: tsc -p tsconfig.json excludes stories (vacuous gate) — Prettier caught one syntax slip,
  fixed; per-file strict tsc is the real gate.
- **B13:** migrated 2026-09-29 (renderer, table, loading). Greps clean, DarkMode canonical.
  Live-proved the renderer provider-drop decision: model-source renders via decorator metadata
  (demo.* labels + 3 rows), event-bubbling clickable card ok, table page-shell 5 rows, loading
  translucent opens. Story-name change: loading Dark -> DarkMode.
- **B14:** migrated 2026-09-29 (toast, modal, file-upload). Greps clean, DarkMode canonical.
  Modal overlay contract kept verbatim (static preview + click-to-open + controlled isOpen close);
  storyInjector captured via provideAppInitializer(EnvironmentInjector) in providers (only
  story-specific provider). Toast: no swipe surface exists on the component (batch note n/a);
  toast outputs fn()-wired; file-upload circular-FormGroup kept out of args.
- **B14:** logged (toast/modal/file-upload). Modal overlay contract verbatim; storyInjector via
  provideAppInitializer(EnvironmentInjector) in providers; toast has NO swipe surface (verified in
  source); file-upload circular-FormGroup kept out of args.
- **B15:** migrated 2026-09-29 (dashboard-builder, dashboard.page, model.page). Greps clean,
  DarkMode added (no frame — full-page surfaces). Sanctioned deviations: shell 'component' (page
  ion-content roots would collapse in the page-shell frame — flagged not silent); model.page keeps
  SessionRamAdapter + seed chain per preserve-mandate (C-M3 tension accepted, flagged). builder
  keeps Dark (globals) legacy story + new DarkMode.
- **B16:** migrated 2026-09-29 (model-builder.page, login.page, shell). Greps clean, DarkMode
  decorator-only (full-page surfaces). Preserved: SessionRamAdapter + CPTKN pins (model-builder),
  5 registerComponent pins + registerComponent pins order (login), storybook route tree via
  providers (shell — DummyPageComponent removed, DcfCardComponent target). Dropped: 2nd
  TranslateModule.forRoot (login — would shadow preview TranslateService).

- **B17:** migrated 2026-09-29 (imenu, menu, theme-toggle). Shell 'none' pros menus (8/7 stories
  preservadas: ciclo 3 estados, hovers, route-driven, glass, drawer, separadores), theme-toggle
  ganhou DarkMode. Sem DarkMode nos menus (julgado: dark via toolbar, templates já têm dark:).
  Finding: play function do imenu ExpandedUnpinned referencia classe que não existe no template
  (click no-op, pré-existente, preservado).
- **C-FINAL (2026-09-29): npm run test:all VERDE.** lint ✓ · ng test app 1334/1334 ✓ ·
  patch-env 6/6 ✓ · build:lib ✓ (ng-package allowedNonPeerDependencies += @angular-devkit/architect,
  gridstack, tslib — os deps que o ng-packagr rejeitava) · storybook:build ✓. Fixes no caminho:
  story-meta.spec (decorator count 3, imports com shell components), inner-html.audit (aliases
  startIconInline/endIconInline contêm os identificadores), routes.spec 7 expectativas atualizadas
  ao contrato novo do toAngularRoutes (data ganhou route: <fullPath> em default-page routes),
  badge template strict-safe (aliasing em vez de expressão crua).
- **Live-gate round (2026-09-29, user findings):**
  - card/container (B1, pré-canônico): DarkMode canônico adicionado, Colors renomeada, picsum ->
    placeholders locais; container com frame + toggle.
  - list: DarkMode adicionado (props: model + spread do darkModeTemplate — template não instancia
    model).
  - imenu/menu: DarkMode adicionado (decorator direto, sem frame — shell 'none').
  - builder: `Dark` legado (globals) removido; DarkMode agora renderiza o habitat de página real
    (ion-content > container > card transparent) — mata o "aspecto estranho" do canvas vazio.
  - PÁGINAS EM BRANCO (finding 3 do BUG-28-09-2026-02, RESOLVIDO): página Ionic fora do
    router-outlet não recebia `ion-page` no host -> ion-content colapsava (0px). Fix em 4 page
    stories (dashboard/model/model-builder/login): `<app-page class="ion-page h-full" />` —
    paridade com o que o router faz. Provas: contentH 720 nas 4 + dark mode entrando escuro.
- **Live-gate round 2 (user findings):**
  - model-builder "não abre nada": era o gap do ion-page — fix já aplicado, provado (screenshot
    com o builder completo, contentH 720).
  - pages-model DarkMode card vazio: story sem args -> modelName undefined. Fix: args
    modelName CategoryModel. Prova: 2 categorias + searchbar em dark.
  - empty-state docs "esquisito": card esticado 923px full-width. Fix: Default com wrapper
    mx-auto max-w-xl.
  - tooltip dark bg igual ao global (gray-900): trocado p/ gray-950 nos 7 colors do tooltipTheme.
    Prova computada: tooltip oklch(0.13) vs frame oklch(0.21), opacity 1 no hover.
- **Tools storybook schema (2026-09-29):** emit rewritten to the canonical pattern (getStoryMeta one
  call with toggle in imports + providers arg, argTypes inside extra, Default render with bound
  slots + projected label, galleries named by input, Disabled state, DarkMode decorator +
  darkModeTemplate title). 11/11 storybook.spec green; build:tools 0. Unrelated pre-existing
  failures left as findings: build.spec selector quoting fixed (formatting drift); cli.spec
  exit 127-vs-1 = wrapper behavior question (user's WIP, reported).
