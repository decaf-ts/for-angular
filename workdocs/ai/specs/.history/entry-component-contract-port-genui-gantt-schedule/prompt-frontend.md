# Frontend task prompt (complement) — entry component contract port, gen-ui schedule and gantt

Appended to the implementer prompt for the UI change. Slots filled by the planner from files opened
in this run.

- **ANALOG:** `src/gen-ui/components/genui-visual/genui-visual.component.ts:89` (`@Dynamic()`),
  `:96` (`implements IDecafComponent, OnInit, OnDestroy`), `:103` (media-service inject),
  `:111` (`className` input), `:113` (`uid` input default), `:115` (`locale` model), `:117`
  (`refreshing` model), `:119` (`enableDarkMode` input), `:130` (`elementClass` computed),
  `:161-164` (dark-palette effect with `toggleClass` inside `untracked`);
  `src/gen-ui/components/genui-visual/theme.ts:25` (interface) and `:43` (const with
  `as const satisfies`); `src/gen-ui/components/genui-visual/genui-visual.component.scss:1-3`
  (`@use "../genui-palette";` + `@include genui-palette.dark-palette;`, then token-chain colours
  ending in `var(--dcf-color-danger, currentColor)`); template slot bindings at
  `genui-visual.component.html:2-30`; README structure at
  `src/gen-ui/components/genui-visual/README.md:1-101`. Contract interface:
  `src/lib/shared/interfaces.ts:194` (`IDecafComponent`). Binding.
- **SKILLS:** `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-component/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-styling/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-storybook/SKILL.md`,
  `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-testing/SKILL.md`,
  then `/home/demerson/development/saaskit/utils/ai/skills/angular/SKILL.md`,
  `/home/demerson/development/saaskit/utils/ai/skills/typescript/SKILL.md`,
  `/home/demerson/development/saaskit/utils/ai/skills/vitest/SKILL.md`,
  `/home/demerson/development/saaskit/utils/ai/skills/frontend-design/SKILL.md` (only if you add
  visual states). Repository-local skills override the global ones where they differ.
- **FACTS — gen-ui schedule (`src/gen-ui/components/renderers/genui-schedule.component.ts`, 257
  lines):**
  - Class JSDoc `:91-98`; `@Component` `:99-104` (selector `:100`, `templateUrl` `:101`,
    `styleUrls` `:102`, `standalone` `:103`); class `:105`.
  - Public surface to preserve: inputs `node` `:109`, `state` `:111`; signals `openEvent` `:114`,
    `hoveredEvent` `:116`; computeds `schedule` `:119`, `timeline` `:122`, `axis` `:124-132`,
    `rows` `:135-137`, `columns` `:140-145`, `isEmpty` `:148`; `t` `:156`; methods `at` `:160`,
    `tickLabel` `:164`, `eventColor` `:176-178`, `eventKey` `:180`, `startPct` `:184`, `lengthPct`
    `:188`, `trackStart` `:192`, `trackWidth` `:196`, `showLabel` `:200`, `eventName` `:204`,
    `isOpen` `:210`, `isHovered` `:214`, `activate` `:226-241`, `hover` `:249`, `clearHover`
    `:254`.
  - Template (`genui-schedule.component.html`, 94 lines): `data-genui-schedule` and `data-view`
    `:2`; axis/ruler/ticks `:20-27`; row loop and track `:29-36`; event button with
    `data-genui-schedule-event` `:38-68`; tooltip `:70-84`; existing hooks queried by the spec:
    `.genui-schedule__title`, `__heading`, `__tick`, `__event`, `__row`, `__empty`.
  - Stylesheet (`genui-schedule.component.scss`, 344 lines): palette use/include `:1-3`; 32 hex
    occurrences at lines 11 (`#101828`), 26, 32, 43, 55, 72, 82, 100, 118, 123, 140, 152, 155,
    158, 161, 167, 171, 178, 200, 252, 257, 268, 301, 319 (`#8885`), 324 (`#fff`), 325
    (`#202124`), 326 (`#0002`), 341 (`#555`).
  - Spec (`genui-schedule.component.spec.ts`, 311 lines, 9 tests at `:100`, `:135`, `:141`,
    `:166`, `:189`, `:208`, `:257`, `:288`, `:294`): reads the stylesheet with `readFileSync` at
    `:49-51` (`src/gen-ui/components/renderers/genui-schedule.component.scss`) - update the path;
    class selectors `:105`, `:107`, `:111`, `:138`, `:195`, `:204`, `:240`, `:268`, `:290`.
  - Wiring: `src/gen-ui/index.ts:51`; `src/gen-ui/genui.module.ts:9` (and `COMPONENTS` `:19`);
    `src/gen-ui/components/genui-node/genui-node.component.ts:18` (tag rendered at
    `genui-node.component.html:779`); `src/gen-ui/components/genui-palette.spec.ts:13` (table
    `:44`).
- **FACTS — gen-ui gantt (`src/gen-ui/components/renderers/genui-gantt.component.ts`, 462 lines):**
  - Helpers and interfaces `:23-132` (keep local, they are logic); `readableOn` `:113-128` returns
    `#0d0d0d`/`#ffffff` at `:127` (replace with `var(--dcf-color-contrast-black)` /
    `var(--dcf-color-contrast-white)`, threshold `0.179` unchanged).
  - Class JSDoc `:134-141`; `@Component` `:142-148` (selector `:143`, `templateUrl` `:144`,
    `styleUrls` `:145`, `imports: [NgTemplateOutlet]` `:146`); class `:149`.
  - Public surface to preserve: inputs `node` `:153`, `state` `:155`; signals `collapsed` `:158`,
    `scrolled` `:160`, `openTask` `:162`, `hoveredTask` `:164`; computeds `gantt` `:167`, `rows`
    `:170`, `rootAxis` `:173-177`, `rootNow` `:180`, `sharedAxis` `:183`, `view` `:186-275`; `t`
    `:277`; methods `formatAxisRange` `:281`, `startPct` `:285`, `endPct` `:289`, `lengthPct`
    `:293`, `timeText` `:297`, `durationText` `:301`, `fullDurationText` `:309`, `barTag` `:318`,
    `nearEnd` `:326`, `canFitProgressInside` `:330`, `eventColor` `:344`, `ink` `:354`,
    `ariaLabel` `:358`, `taskKey` `:370`, `isOpen` `:374`, `isHovered` `:378`, `activate` `:382`,
    `hover` `:397`, `clearHover` `:401`, `toggleGroup` `:405`, `onScroll` `:409`, `isToday` `:413`,
    `dayColumnStyle` `:417`, `tickStyle` `:421`, `nowStyle` `:425`, `taskStyle` `:441`,
    `summaryStyle` `:454`, `rowKey` `:458`.
  - Template (`genui-gantt.component.html`, 316 lines): `data-genui-gantt` `:2`; header `:4-20`;
    empty `:24`; shell/viewport `:26-33`; board and axis `:34-76`; groups `:82-181`; task template
    `:189-315` with `data-genui-schedule-track` `:208`, `data-genui-schedule-event` `:232`/`:252`,
    bars/milestone `:228-277`, tooltip `:279-311`; existing hooks queried by the spec:
    `.genui-gantt__tick`, `__bar`, `__now-dot`, `__now-line`, `__summary-now`, `__day-label`,
    `__day-label--weekend`, `__weekend-band`, `__task-time`, `__diamond`, `__milestone`,
    `__group-toggle`, `__summary-bracket`, `__task-row`, `__task-row--child`, `__board`,
    `__group-axis-row`, `__group-count`, `__empty`, `__bar-body`, `__bar-progress`.
  - Stylesheet (`genui-gantt.component.scss`, 933 lines): palette use/include `:1-3`; 81 hex
    occurrences including `#042f14` `:420`, `#0b1630` `:404`, `#0f172a` `:462`, `#202124` `:832`,
    `#555` `:881`, `#8885` `:829`; `rgba(0, 0, 0, 0.14)` `:142` and `rgba(255, 255, 255, 0.2)`
    `:603` are pure black/white alpha and stay.
  - Spec (`genui-gantt.component.spec.ts`, 352 lines, 11 tests at `:114`, `:130`, `:142`, `:157`,
    `:176`, `:193`, `:213`, `:249`, `:270`, `:317`, `:348`): reads the stylesheet with
    `readFileSync` at `:54-56` (`src/gen-ui/components/renderers/genui-gantt.component.scss`) -
    update the path; classes at `:116-190`, `:258`, `:267`, `:271`, `:282`.
  - Wiring: `src/gen-ui/index.ts:52`; `src/gen-ui/genui.module.ts:8` (`COMPONENTS` `:20`);
    `src/gen-ui/components/genui-node/genui-node.component.ts:17` (tag rendered at
    `genui-node.component.html:783`); `src/gen-ui/components/genui-palette.spec.ts:12` (table `:43`).
- **FACTS — shared:**
  - Palette mixin: `src/gen-ui/components/_genui-palette.scss:14-35` (12 `--decaf-*` tokens under
    `:host-context(.dcf-palette-dark)`); core tokens in `src/assets/theme/variables.scss:35-48`
    (success/warning/danger) and `:203-213` (gray-0..10), contrast tokens `:84-87`
    (`--dcf-color-contrast-white`/`-black`). The palette spec already lists both components.
  - Existing stories: `src/stories/gen-ui/genui-renderers.stories.ts` (161 lines; `ScheduleWeek`
    `:50`, `ScheduleTimeline` `:53`, `Gantt` `:58`, `Dark mode` `:143`) stays unchanged; it names
    neither component. Per-component story precedent: `src/stories/gen-ui/genui-visual.stories.ts`
    (meta `:34`, exports `:51-112`) and `genui-visual.stories.spec.ts` (3 tests `:17-46`);
    `getStoryMeta` at `src/stories/utils/story-meta.ts:33`, `darkModeTemplate` at
    `src/stories/utils/dark-mode.ts:1`.
  - Entry README: `src/gen-ui/README.md` additive renderers `:31-96` (gantt `:49`, schedule `:38`),
    theming `:100-115` (schedule tag example `:111`), visual renderer `:117-169`. `GenuiBlockState`
    at `src/gen-ui/render-context.ts:103`.
  - i18n keys: `src/gen-ui/i18n/genui-i18n.ts` `block.schedule.*` `:75-77`, `block.gantt.*`
    `:78-89` (pt catalog `:194-206`); no new key.
  - Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
    (no screenshots; `OnPush` not required on an existing component).
- **BROWSER:** `delegate verifies` - run `npm run storybook` (reuse a server of this repository that
  is already up; never start a second one) and walk `Components/Gen UI/Schedule` and
  `Components/Gen UI/Gantt` in light and dark, plus a 390 px width layout check; walk the
  schedule's week board, timeline, empty state and event tooltip/action; the gantt's date roadmap,
  group collapse, per-group axis, milestone/progress, task tooltip and action; confirm both dark
  stories render dark. Record the result as prose in `REPORT.md` (no screenshots, per `POLICY.md`,
  2026-12-16). A state that cannot be reached is reported, never faked.
- **GATES:** `npm run test:fast -- --include='**/genui-gantt*.spec.ts' --include='**/genui-schedule*.spec.ts' --include='**/genui-palette.spec.ts'`;
  `rtk proxy npm run lint`; `npx tsc -p tsconfig.spec.json --noEmit`;
  `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`;
  `node workdocs/ai/specs/features/entry-component-contract-port-genui-gantt-schedule/check-genui-gantt-schedule-contract.mjs [--contract]`;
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
3. **Copy the analog.** ANALOG is the source: mirror its structure, slots, props and class
   conventions. Do not choose between sibling patterns. What the analog does not cover is a
   `DECISION FLAGGED FOR REVIEW`, never a silent choice.
4. **Kit first.** Search the kit's barrel and exports by use-case name before composing generic
   primitives. Compose the ready sibling component through its props: no inline stand-in, no new
   host method, no new primitive, wrapper or stylesheet when the kit or the analog has one. A kit
   component you need that does not exist: stop and report. These renderers keep their native
   `<button>` controls, chart-specific elements and inline `role="tooltip"` popovers; no library
   primitive replaces them in this slice.
5. **Tokens only.** No hard-coded colour, size or spacing where a token exists; classes live where
   the repository keeps them (`theme.ts`/the template). Dark variants included. Palette only: no
   off-palette hex or rgb/hsl literal, no new colour. Gen-ui resolves colours through the
   `--dsl-g-*` → `--dsw-alias-*` → `--decaf-*` → `--dcf-color-*` chain and compiles
   `_genui-palette.scss`; `theme.ts` holds the class-name slots byte for byte.
6. **Labels never wrap** on tabs, segments and buttons; at narrow widths change the layout (stack),
   not the label. Chart labels may truncate with ellipsis as today.
7. **Accessibility, WCAG 2.2 AA, without being asked.** Semantic HTML before ARIA; keep the
   `role="region"` viewport with its `aria-label` and `tabindex="0"`, the `role="group"` gantt
   group, the group toggle with `aria-expanded` and its translated `aria-label`, the event controls
   with their composed `aria-label` and conditional `aria-expanded`, the `role="tooltip"` popover
   and the focus-visible outlines; contrast at least 4.5:1 through the palette tokens; targets at
   least 24x24 CSS px; `prefers-reduced-motion` respected.
8. **Cursor.** `pointer` on enabled clickable controls, `not-allowed` on disabled ones, through
   shared styling where practical.
9. **States and feedback.** Keep the schedule's week board (grouped and bare rows, overlap tracks),
   timeline, axis ticks/guides, event tooltip and action/expand toggle, empty state; keep the
   gantt's clock/date/datetime axes, weekend bands, ticks/guides, now markers, group collapse with
   summary bracket, custom-axis groups, milestones, progress rules, task tooltip, empty state.
   Message copy is library-owned through the existing `block.schedule.*` and `block.gantt.*` keys;
   no new key, no invented copy, no raw enum on screen.
10. **Localization.** Every changed string keeps its key and params; no raw enum or status value on
    screen; no new key.
11. **No reflex decoration:** no tracked-out caps eyebrow, middle-dot meta string, trailing arrow on
    links, numbering on non-sequences, gradient wash, identical cards with one radius and one grey
    shadow.
12. **Scope.** Edit only where the task names. Public API, hooks, events and timing stay as they are
    unless the task says otherwise; the class hooks and `data-genui-*` attributes keep their names
    byte for byte.
13. **Tests and docs travel with the change.** Component tests follow the repository's test skill:
    render for real, never mock the framework's hooks, a test changes only with the claim it
    proves. Update each component README and add the stories where the repository keeps them; doc
    comments follow the common rule on code documentation.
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
    the Storybook dev server: schedule and gantt render in light and dark; timeline, group collapse
    and milestone states reachable"). No screenshots are produced, stored or indexed (`POLICY.md`,
    2026-12-16). If the app cannot be run, stop short of claiming done: report `not visually
    verified` with the reason.
16. **Visual verification is not typecheck.** Typecheck and tests passing is not visual
    verification.

### Frontend report (added to the completion summary)

Reference Map; deviations from the analog and why; quality checklist (decoration, states,
accessibility), each `verified` or `not checked`; the visual-check note (what was seen in the
Storybook dev server, light and dark) or `not visually verified - check <list>`; kit findings worth
a ticket; flagged decisions. No screenshot paths (`POLICY.md`, 2026-12-16).

### Reviewer focus (when this prompt goes to the reviewer)

Check the diff against ANALOG and the rules above, not against taste: a kit primitive bypassed, a
hard-coded colour left in a token chain, a `theme.ts` slot not bound in the template or holding a
colour instead of a hook, a dropped `data-genui-*` hook or public member, a missing state, a
missing locale key change, a wrapped label, an inaccessible name, lost focus, a test that mocks
instead of rendering, a claim of visual correctness with no stated visual check, or the dark palette
mixin missing from a compiled stylesheet.
