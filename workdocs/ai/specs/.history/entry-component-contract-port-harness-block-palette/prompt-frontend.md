# Frontend task prompt (complement) — entry component contract port, harness-ui slice (block palette)

Appended to the implementer prompt for the UI change. Slots filled by the planner from files opened
in this run.

- **ANALOG:** `src/harness-ui/chat/session-activities/harness-session-activities.component.ts:49`
  (`@Dynamic()`), `:55` (`templateUrl`), `:56` (`styleUrl`), `:58`
  (`implements IDecafComponent`), `:65` (`className`), `:67` (`uid` with `generateRandomValue()`),
  `:69` (`locale` model), `:71` (`refreshing` model), `:73` (`enableDarkMode` input), `:93`
  (`elementClass` computed joining the root slot with caller classes), `:95-100` (dark-palette
  effect, `:99` the `toggleClass` call inside `untracked`). Theme shape:
  `src/harness-ui/chat/session-activities/theme.ts:35` (interface), `:57` (const, slot strings
  carrying `dcf-` hooks plus palette Tailwind classes with `dark:` pairs). Template binding
  convention: `src/harness-ui/providers/harness-provider-manager/harness-provider-manager.component.html:2-105`
  (`[class]="elementClass()"` on the root, `[class]="theme.slot"` per element). The smaller
  analog: `src/harness-ui/projects/harness-workspace-picker/theme.ts` (a small theme with
  `sr-only` and the text-field focus pattern) and its spec
  `harness-workspace-picker.component.spec.ts:31-37` (`expectSlotRendered`), `:39-52`
  (`mediaProvider` with the `NgxMediaService` stub), `:225-251` (the `IDecafComponent` surface
  and dark-mode tests). Theme-slot proof helper: `src/harness-ui/chat/session-activities/harness-session-activities.component.spec.ts:64`
  (`expectSlotRendered`) and the media-service stub pattern at its `:75-91`. README section shape:
  `src/harness-ui/chat/session-activities/README.md:1-109` (`What it is`, `Consumer API`,
  `data-testid contract`, `Gotchas`, `Spec`). Binding.
- **SKILLS:** `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-component/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-styling/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-storybook/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-testing/SKILL.md`,
  then `/home/demerson/development/saaskit/utils/ai/skills/angular/SKILL.md`,
  `/home/demerson/development/saaskit/utils/ai/skills/typescript/SKILL.md`,
  `/home/demerson/development/saaskit/utils/ai/skills/frontend-design/SKILL.md`,
  `/home/demerson/development/saaskit/utils/ai/skills/vitest/SKILL.md`.
- **FACTS — palette (`src/harness-ui/workflow/harness-block-palette.component.ts`, 142 lines):**
  - Inline template to replace: `:21-55` (35 lines); inline styles: `:56-134` (79 lines, 13 rules
    plus `:host`); no `host` metadata today (not to be added); selector `:17`; `OnPush` already
    at `:19`; imports `[DcfTranslatePipe]` `:20`; class `:137-142` after the
    `eslint-disable` comment `:136`. Imports `:1-3`: `ChangeDetectionStrategy, Component, output`
    from `@angular/core`; `DcfTranslatePipe` from `@decaf-ts/for-angular`; `BLOCK_PALETTE, type
    BlockKind` from `../api/types` (becomes `../../api/types` after the move).
  - Public surface to preserve: no inputs; `readonly palette = BLOCK_PALETTE` `:139` (nine
    entries: trigger, llm, agent, human, command, branch, parallel, merge, notify);
    `readonly add = output<BlockKind>()` `:141`. Class JSDoc `:5-15` documents the grouping and
    the `add` emission; keep it current.
  - Template markers to keep: section `[attr.aria-label]="'harness.workflow.palette.title' |
    translate"` `:22`; `h2` `:23-25`; hint `p` `:26-28`; `ul` with `role="list"` `:29`;
    `@for (entry of palette; track entry.kind)` `:30`; `li` `:31`; `button type="button"`
    `:32-50` with `[attr.data-block-kind]="entry.kind"` `:35`,
    `[attr.data-block-class]="entry.class"` `:36`, the composed translated `aria-label` `:37` and
    `(click)="add.emit(entry.kind)"` `:38`; label span with the `+` affordance `aria-hidden="true"`
    `:40-43`; description span `:44-46`; class tag span `:47-49` (key
    `'harness.workflow.class.' + entry.class`). Add `data-testid="block-palette"` on the section
    and `[attr.data-testid]="'block-palette-item-' + entry.kind"` on the button.
  - Styles to rebuild as palette utilities: `:host` `:58-61` (`display: block; min-width: 12rem`
    - stays in the `.scss`); root `.harness-palette` `:62-66` (column flex, `gap: 0.5rem`);
    title `:67-71` (`0.9375rem`, weight 650); hint `:72-76` (11px, muted `#6b7280`); list
    `:77-84` (reset, column, `gap: 0.375rem`); item `:85-98` (`flex column`, `width: 100%`,
    `padding: 0.5rem 0.625rem`, `text-align: left`, `cursor: pointer`, 1px border, radius
    `0.625rem`, elevated surface, primary text); hover `:99-101` (brand border); focus-visible
    `:102-105` (2px outline, offset 2px); `[data-block-class='llm']` `:106-108` (3px brand left
    border `#2563eb`); `[data-block-class='deterministic']` `:109-111` (3px success left border
    `#16a34a`); label `:112-118` (inline-flex, gap, weight 600, 13px); plus `:119-122`
    (weight 800, brand colour); description `:123-126` (11px, muted); class tag `:127-132` (10px,
    uppercase, `letter-spacing: 0.04em`, muted). Off-palette hex to delete: `#6b7280`, `#2563eb`,
    `#16a34a`; plus `--dcf-alias-*` fallbacks with `color-mix`/Canvas/CanvasText/Highlight at
    `:75`, `:94`, `:96`, `:97`, `:100`, `:103`, `:107`, `:110`, `:121`, `:125`, `:131`.
  - Spec to update: `harness-block-palette.component.spec.ts` (61 lines, 3 tests; barrel import
    `:2`; testing helpers `:3-9`, which become `../../testing/harness-ui-testing`; TestBed `:14-21`;
    test 1 `:26-37` (buttons length, `data-block-kind`, `data-block-class`, raw key text);
    test 2 `:39-49` (clicks `[data-block-kind]` for llm, human, branch and asserts the emitted
    list); test 3 `:51-60` (section `aria-label`, `role="list"`, one `h2`, axe)). Replace the
    `.harness-palette*` queries with the new testids/attributes and add the theme-contract,
    `IDecafComponent`-surface and dark-mode tests (patterns above).
  - Story to keep current: `src/stories/harness-ui/harness-block-palette.stories.ts` (47 lines;
    module JSDoc `:8-13`; meta `:15-23` with `add: fn()` at `:20`; `Default` at `:28`;
    `Dark mode` `:30-46` via `darkModeTemplate` with the theme toggle imported at `:4`); its
    2-test story spec `harness-block-palette.stories.spec.ts:5-17` asserts the title, component,
    both exports and the `add` arg - keep both unchanged.
  - Consumers to re-point: `src/harness-ui/public-api.ts:332` (export line, becomes the folder
    path); `src/harness-ui/workflow/harness-workflow-canvas.component.ts:38` (import; becomes
    `./harness-block-palette/harness-block-palette.component` while the canvas is flat) and its
    `imports` list `:73` and host element `:159` (the host element keeps
    `<ngx-decaf-harness-block-palette (add)="addBlock($event)" />`);
    `src/stories/harness-ui/harness-workflow-canvas.stories.ts:58` and
    `src/app/pages/harness/workflow-canvas/workflow-canvas.page.spec.ts:89` (both select
    `.harness-palette__item[data-block-kind="llm"]`; become
    `[data-testid="block-palette-item-llm"]`); the canvas component styles have a host rule at
    `harness-workflow-canvas.component.ts:817` keyed by the tag, unaffected.
  - Do NOT touch the command palette: `src/harness-ui/command-palette/harness-command-palette.component.ts`
    and its spec/story use their own `.harness-palette__*` classes (row 89).
- **FACTS — shared:**
  - Contract interface: `src/lib/shared/interfaces.ts:194` (`IDecafComponent`: `className`,
    `elementClass`, `uid`, `locale`, `refreshing`); media service:
    `src/lib/services/media/media.service.ts:39` (`NgxMediaService`, `providedIn: 'root'` at
    `:37-38`; `isDarkModeSignal` at `:98`; `toggleClass`); palette class constant:
    `src/lib/shared/constants.ts:297` (`DARK_PALETTE_CLASS: 'dcf-palette-dark'`).
  - Testing harness: `src/harness-ui/testing/harness-ui-testing.ts:118` (`harnessTestProviders`),
    `:151` (`mountHarness`), `:168` (`harnessRoot`), `:199` (`normalizeText`), `:256`
    (`expectNoAxeViolations`); the translate stub returns the key itself, so the palette spec
    asserts raw key names as it does today.
  - Block data: `BLOCK_PALETTE` at `src/harness-ui/api/types.ts:1304-1359` (nine entries, each
    `kind`/`class`/`labelKey`/`descriptionKey`); `BlockKind` at `:878`, `BlockClass` at `:886`,
    `BLOCK_KINDS` backing `BlockKind`; do not change them.
  - Story utilities: `darkModeTemplate` at `src/stories/utils/dark-mode.ts:1` (renders the
    in-canvas `ngx-decaf-theme-toggle-button` and a title), `getStoryMeta` at
    `src/stories/utils/story-meta.ts:34` (`imports`, `providers`, `extra`, `shell`; the palette
    story passes `[DcfThemeToggleButtonComponent]` and `{ args: { add: fn() } }`).
  - Theme-contract authority: `workdocs/ai/skills/decaf-angular-component/SKILL.md` (theme shape,
    `theme-example.md` for structure only) and `decaf-angular-testing` (slot proof through the
    DOM).
  - Palette and dark rules: `workdocs/ai/skills/decaf-angular-styling/SKILL.md` (class-based dark,
    `dark:` counterparts, muted-text pairing `text-gray-500 dark:text-gray-400`, `dcf-` hook
    prefix, no new colour, global reduced motion). The palette scales (`primary-*`, `success-*`,
    `warning-*`, `error-*`, `gray-*`) live in `src/tailwind.theme.css`.
  - i18n (already present in both `src/lib/i18n/data/en.json` and `pt.json`, same key set, do not
    touch): `harness.workflow.palette.title` (`Block palette`), `.hint`
    (`Pick a block to add it to the canvas.`), `.add` (`Add block`), the nine per-kind
    `label`/`description` pairs and `harness.workflow.class.{control,llm,deterministic}`.
  - Entry README statement to update additively: `src/harness-ui/README.md:11-21` (rows 76-77 may
    have added their own lines - keep them).
  - The contract stays local: the palette keeps its native `<button>` markup, its own `theme.ts`
    and its own `.scss` host block; no `src/lib`-relative import; no library primitive is
    substituted for the native control.
- **BROWSER:** `delegate verifies` - run `npm run storybook` (reuse a server of this repository
  that is already up; never start a second one) and walk `Components/Harness/Block Palette` in
  light and dark, plus a 390 px width layout check. Check the nine entries grouped by block class
  with their `+`, label, description and class tag; the hover and focus-visible rings; the primary
  and success left borders on the llm and deterministic items; that clicking `LLM`, `Human gate`
  and `Branch` emits those kinds (Actions, or the workflow canvas story's `Add block` play); and
  the `Dark mode` story rendering dark with the in-canvas toggle. Record the result as prose in
  `REPORT.md` (no screenshots, per `POLICY.md`, 2026-12-16). A state that cannot be reached is
  reported, never faked.
- **GATES:** `npm run test:fast -- --include='**/harness-block-palette*.spec.ts' --include='**/workflow/i18n.spec.ts'`;
  `npm run test:app`; `rtk proxy npm run lint`; `npx tsc -p tsconfig.spec.json --noEmit`;
  `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`;
  `node workdocs/ai/specs/features/entry-component-contract-port-harness-block-palette/check-harness-block-palette-contract.mjs [--contract]`;
  `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs`;
  `node workdocs/ai/specs/features/entry-component-contract-port-harness-workflow-canvas/check-harness-workflow-canvas-contract.mjs`.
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
4. **Kit first, visual overrides stay local.** Search the kit's barrel and exports by use-case name
   before composing generic primitives. The palette keeps its native `<button type="button">`
   markup; no library primitive replaces it, and no new host method, primitive, wrapper or global
   stylesheet is added when the analog or the kit has one. The look lives in the component
   `theme.ts` and the `.scss` host block.
5. **Tokens only.** No hard-coded colour, size or spacing where a token exists; classes live in
   `theme.ts` and the template. Dark variants included. Palette only: no off-palette hex, no
   `color-mix` literal, no `--dcf-alias-*` fallback, no Canvas/CanvasText/Highlight keyword, no new
   colour. All project-authored hook class names carry the `dcf-` prefix and the component name
   (`dcf-harness-block-palette__*`); Tailwind utilities are exempt. The former
   `.harness-palette__*` names belong to the command palette component and must not be reused.
6. **Labels never wrap** on the item lines; at narrow widths change the layout (stack), not the
   label. The class tag stays a single uppercase line.
7. **Accessibility, WCAG 2.2 AA, without being asked.** Semantic HTML before ARIA; keep the
   section's translated `aria-label`, the `role="list"` list, the `aria-hidden` `+`, the
   translated per-item `aria-label`, and every native `<button>` with a visible focus-visible ring
   and at least 24x24 CSS px; contrast stays at least 4.5:1 in light and dark.
8. **Cursor.** `pointer` on the enabled item buttons through the theme slots; the palette has no
   disabled state.
9. **States and feedback.** Hover, focus-visible, the two block-class left borders and the dark
   palette; the `+` affordance; the selected-kind feedback belongs to the hosting canvas (the
   palette only emits). Message copy is library-owned through the listed `harness.workflow.*` keys.
10. **Localization.** Every changed string keeps its key; no new key, no invented copy, no raw enum
    on screen beyond the existing class labels.
11. **No reflex decoration:** no tracked-out caps eyebrow, no numbering, no gradient wash. This is a
    working editor palette; the class-tag grouping is the identity.
12. **Scope.** Edit only where the task names. The selector, the `palette` property, the `add`
    output, the nine entries, the 24 i18n keys and the `data-block-*` attributes stay as they are;
    the only additions are the `IDecafComponent` surface, the theme slots and the two testid hooks.
13. **Tests and docs travel with the change.** Component tests follow the repository's test skill:
    render for real, never mock the framework's hooks, a test changes only with the claim it
    proves. Update the component README where the repository keeps it; doc comments follow the
    common rule on code documentation.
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
    the Storybook dev server: the nine entries render grouped by class, the llm and deterministic
    items carry their left borders, click emits the kind, and the Dark mode story renders dark").
    No screenshots are produced, stored or indexed (`POLICY.md`, 2026-12-16). If the app cannot be
    run, stop short of claiming done: report `not visually verified` with the reason.
16. **Visual verification is not typecheck.** Typecheck and tests passing is not visual
    verification.

### Frontend report (added to the completion summary)

Reference Map; deviations from the analog and why; quality checklist (decoration, states,
accessibility), each `verified` or `not checked`; the visual-check note (what was seen in the
Storybook dev server, light and dark) or `not visually verified - check <list>`; kit findings worth
a ticket; flagged decisions. No screenshot paths (`POLICY.md`, 2026-12-16).

### Reviewer focus (when this prompt goes to the reviewer)

Check the diff against ANALOG and the rules above, not against taste: a kit primitive bypassed, a
hard-coded value, `color-mix`, a `--dcf-alias-*` fallback or a Canvas/CanvasText/Highlight keyword,
a missing state, a missing locale key, a wrapped label, an inaccessible name, lost focus, a test
that mocks instead of rendering, a claim of visual correctness with no stated visual check, a
data-testid, role or aria attribute dropped, the `add` output or `palette` property renamed, a
`BLOCK_PALETTE` entry or block class changed, any leftover `.harness-palette__*` selector or hook
belonging to this component, any component class rule left in the `.scss`, and any translated copy
invented for the existing keys.
