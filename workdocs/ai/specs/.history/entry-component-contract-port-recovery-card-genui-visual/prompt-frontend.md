# Frontend task prompt (complement) — entry component contract port, harness-ui recovery card and gen-ui visual

Appended to the implementer prompt for the UI change. Slots filled by the planner from files opened
in this run.

- **ANALOG:** `src/harness-ui/chat/session-activities/harness-session-activities.component.ts:49`
  (`@Dynamic()`), `:58` (`implements IDecafComponent`), `:61`/`:62` (host + media-service injects),
  `:65` (`className` input), `:67` (`uid` input), `:69` (`locale` model), `:71` (`refreshing`
  model), `:73` (`enableDarkMode` input), `:93` (`elementClass` computed), `:95-101` (dark-palette
  effect, `toggleClass` inside `untracked`); `src/harness-ui/chat/session-activities/theme.ts:35`
  (interface) and `:57` (const), with the status dot keyed per state at `:73-81`. Template root
  binding pattern: `src/harness-ui/chat/session-activities/harness-session-activities.component.html:4`.
  Contract interface: `src/lib/shared/interfaces.ts:194` (`IDecafComponent`). Gen-ui shape analog:
  `src/gen-ui/components/genui-block/genui-block.component.ts:30-36` (`@Component` with
  `templateUrl`/`styleUrls`) and `src/gen-ui/components/genui-block/genui-block.component.scss:1-3`
  (`@use "../genui-palette";` + `@include genui-palette.dark-palette;`). Binding.
- **SKILLS:** `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-component/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-storybook/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-testing/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-styling/SKILL.md`,
  then `/home/demerson/development/saaskit/utils/ai/skills/angular/SKILL.md`,
  `/home/demerson/development/saaskit/utils/ai/skills/typescript/SKILL.md`,
  `/home/demerson/development/saaskit/utils/ai/skills/frontend-design/SKILL.md`,
  `/home/demerson/development/saaskit/utils/ai/skills/vitest/SKILL.md`.
- **FACTS — recovery card (`src/harness-ui/recovery/harness-recovery-card.component.ts`):**
  - Inline template to replace: `:80`; inline styles: `:259`; selector `:76`; class `:457`.
  - Off-palette fallbacks to remove: `:270` (`#d4a72c`), `:271`/`:285`/`:325`/`:381` (`#9a6700`),
    `:331`/`:376` (`#cf222e`) and the `rgb(212 167 44 / 14%)` fallback at `:324`.
  - Public surface to preserve: inputs `:459` (`view`), `:461` (`busy`), `:463` (`error`); outputs
    `:469` (`resumeRequested`), `:471` (`dismissRequested`), `:473` (`resumeAllRequested`),
    `:475` (`dismissAllRequested`), `:477` (`acknowledgeRequested`); computeds `:488` (`policy`),
    `:491` (`undecided`), `:497` (`undecidedCap`), `:509` (`rows`), `:526` (`hiddenUndecided`),
    `:536` (`policyLabelKey`), `:542` (`policyLabelFallback`); `titleId` `:548`; `recoveryHasWork`
    `:551`; methods `:559-622`; alias `:626`.
  - Imports from `./harness-recovery.types` at `:3-11`; the module and its spec stay unchanged.
  - Data-testids: `recovery-card` `:90`, `recovery-policy-chip` `:115`, `recovery-crash-loop`
    `:128`, `recovery-error` `:137`, `recovery-row-<sessionId>` `:148`, `recovery-row-meta` `:154`,
    `recovery-row-crash-note` `:161`, `recovery-resume-<sessionId>` `:172`, `recovery-dismiss-`
    `:181`, `recovery-clear-` `:191`, `recovery-more` `:202`, `recovery-resume-all` `:213`,
    `recovery-dismiss-all` `:222`, `recovery-earlier` `:232`, `recovery-earlier-<runId>` `:237`,
    `recovery-ack-<runId>` `:246`. Add `recovery-title` on the `h2` (`:95`), `recovery-row-list` on
    the `ul` (`:143`), `recovery-row-title` (`:151`) and `recovery-row-error` (`:158`).
  - Spec class queries to replace:
    `src/harness-ui/recovery/harness-recovery-card.component.spec.ts:65-68` (`li.rc-row`), `:116`
    (`.rc-title`), `:126-127` and `:206-207` (`.rc-row__title`/`.rc-row__meta`/`.rc-row__error`),
    `:235`, `:354` (`button.rc-btn`); the 15 tests keep their claims.
  - Story to keep current: `src/stories/harness-ui/harness-recovery-card.stories.ts:57` (meta), 8
    exports from `:80`, `:120` (`Dark mode`) with `darkModeTemplate` at `:131`.
  - Export path (changes): `src/harness-ui/public-api.ts:230`.
- **FACTS — gen-ui visual (`src/gen-ui/components/engines/genui-visual.component.ts`):**
  - Inline template to replace: `:77`; inline styles: `:101`; selector `:76`; class `:132`.
  - Off-palette fallback to remove: `:126` (`#b42318`).
  - Public surface to preserve: inputs `html` `:139`, `title` `:141`; signals `height` `:144`,
    `error` `:146`; `limit` `:149`; computeds `renderable` `:152`, `frameTitle` `:158`, `document`
    `:164`; observer `:170`; constructor effect `:172`; `ngOnInit` `:180`; `ngOnDestroy` `:185`;
    `t` `:201`; `sendTheme` `:213`; `onMessage` `:224`; `observeTheme` `:248`.
  - Published class hooks the port keeps: `genui-visual` (`:79`), `genui-visual__title` (`:81`),
    `genui-visual__frame` (`:85`), `genui-visual__error` (`:94`), `genui-visual__invalid` (`:98`);
    the wiring spec queries them at
    `src/gen-ui/components/genui-node/genui-visual-wiring.spec.ts:72-95` and the story play at
    `src/stories/gen-ui/genui-visual.stories.ts:107-108`.
  - Palette contract: `src/gen-ui/components/_genui-palette.scss:14-35` (the mixin and its 12
    `--decaf-*` tokens, mapped to `--dcf-color-gray-*` and `--dcf-color-secondary`);
    `src/gen-ui/components/genui-palette.spec.ts:20-33` (`DARK_TOKENS`), `:35-44` (component table),
    `:56-88` (tests). Add `GenuiVisualComponent` to the table; the component `.scss` must compile
    the mixin.
  - Wiring (changes): `src/gen-ui/index.ts:41`, `src/gen-ui/genui.module.ts:6`,
    `src/gen-ui/components/genui-node/genui-node.component.ts:16` (tag use at template `:759`).
  - Story to keep current: `src/stories/gen-ui/genui-visual.stories.ts:34` (meta), 7 exports from
    `:51`, `:112` (`Dark mode`); story spec 3 tests; component spec 23 tests; wiring spec 4 tests;
    palette spec 10 tests at baseline.
- **FACTS — shared:**
  - Entry README to update additively: `src/harness-ui/README.md:10-16` (the converted-screens
    statement and the remaining-inline parity). The gen-ui entry README already documents the
    visual renderer at `src/gen-ui/README.md:113-142`; change it only if a statement becomes false.
  - Palette and dark rules: `workdocs/ai/skills/decaf-angular-styling/SKILL.md:54-96`; the Tailwind
    palette scales live in `src/tailwind.theme.css`; the gen-ui token chain is documented at
    `src/gen-ui/README.md:100-111`.
  - Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
    (no screenshots; `OnPush` not required on an existing component).
- **BROWSER:** `delegate verifies` - run `npm run storybook` (reuse a server of this repository that
  is already up; never start a second one) and walk `Components/Harness/Recovery Card` and
  `Components/Gen UI/Visual` in light and dark, plus a 390 px width layout check; walk the recovery
  card's default view, crash loop, selection limit, earlier runs, busy and error states; the
  visual's sandboxed card, no-title state and the three rejections; confirm both dark stories
  render dark. Record the result as prose in `REPORT.md` (no screenshots, per `POLICY.md`,
  2026-12-16). A state that cannot be reached is reported, never faked.
- **GATES:** `npm run test:fast -- --include='**/harness-recovery-card*.spec.ts' --include='**/genui-visual*.spec.ts' --include='**/genui-palette.spec.ts'`;
  `rtk proxy npm run lint`; `npx tsc -p tsconfig.spec.json --noEmit`;
  `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`;
  `node workdocs/ai/specs/features/entry-component-contract-port-recovery-card-genui-visual/check-recovery-genui-contract.mjs [--contract]`;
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
   host method, no new primitive, wrapper or stylesheet when the kit or the analog has one. A kit
   component you need that does not exist: stop and report. These components keep their native
   `<button>` controls, their inline `role="alert"` notices and the sandboxed iframe; no library
   primitive replaces them in this slice (`ngx-decaf-alert` owns a dismiss lifecycle and a
   different role contract).
5. **Tokens only.** No hard-coded colour, size or spacing where a token exists; classes live where
   the repository keeps them (`theme.ts`/the template). Dark variants included. Palette only: no
   off-palette hex or rgb/hsl literal, no new colour. Harness-ui uses Tailwind palette utilities
   with `dark:` counterparts; gen-ui resolves colours through the `--dsl-g-*` → `--decaf-*` /
   `--dcf-color-*` chain and compiles `_genui-palette.scss`.
6. **Labels never wrap** on tabs, segments and buttons; at narrow widths change the layout (stack),
   not the label.
7. **Accessibility, WCAG 2.2 AA, without being asked.** Semantic HTML before ARIA; the recovery card
   keeps its `role="region"`, `aria-labelledby`, `aria-busy` and native buttons with visible focus;
   every error keeps `role="alert"`, every progress note `role="status"`; the iframe keeps its
   accessible `title`; contrast at least 4.5:1, dimmed and disabled states included; targets at
   least 24x24 CSS px; `prefers-reduced-motion` respected.
8. **Cursor.** `pointer` on enabled clickable controls, `not-allowed` on disabled ones, through
   shared styling where practical.
9. **States and feedback.** Keep the recovery card's null/empty gate (renders nothing), the five row
   statuses and their actions, the crash-loop note, the effective policy chip, the selection-limit
   note, the earlier-run acknowledgement, the busy lockout and the error alert; keep the visual's
   sandboxed card, no-title fallback and the localized blank/non-string/oversized rejections.
   Message copy is library-owned through the existing `resume.*` and gen-ui `visual.*` keys; no new
   key, no invented copy, no raw enum on screen.
10. **Localization.** Every changed string keeps its key and params; no raw enum or status value on
    screen; no new key.
11. **No reflex decoration:** no tracked-out caps eyebrow, middle-dot meta string, trailing arrow on
    links, numbering on non-sequences, gradient wash, identical cards with one radius and one grey
    shadow.
12. **Scope.** Edit only where the task names. Public API, testids, events and timing stay as they
    are unless the task says otherwise; the additive recovery hooks are the only new testids, and
    the gen-ui published class hooks stay byte for byte.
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
    the Storybook dev server: recovery card and visual render in light and dark; crash loop,
    selection limit, earlier runs and the three rejections reachable"). No screenshots are produced,
    stored or indexed (`POLICY.md`, 2026-12-16). If the app cannot be run, stop short of claiming
    done: report `not visually verified` with the reason.
16. **Visual verification is not typecheck.** Typecheck and tests passing is not visual
    verification.

### Frontend report (added to the completion summary)

Reference Map; deviations from the analog and why; quality checklist (decoration, states,
accessibility), each `verified` or `not checked`; the visual-check note (what was seen in the
Storybook dev server, light and dark) or `not visually verified - check <list>`; kit findings worth
a ticket; flagged decisions. No screenshot paths (`POLICY.md`, 2026-12-16).

### Reviewer focus (when this prompt goes to the reviewer)

Check the diff against ANALOG and the rules above, not against taste: a kit primitive bypassed, a
hard-coded value, a missing state, a missing locale, a wrapped label, an inaccessible name, lost
focus, a test that mocks instead of rendering, a claim of visual correctness with no stated visual
check, a data-testid or aria contract dropped, a gen-ui bridge check weakened, or the dark palette
mixin missing from the compiled stylesheet.
