# Frontend complement — cron builder and cron selector field contract port

Filled by the planner from code opened in this planning run. This is a UI task in a repository
that already has a kit: the kit, the existing palette and the delivered components win. No new
visual direction, no restyle, no screenshot (`POLICY.md`, 2026-12-16).

## 1. Target

- `DcfCronBuilderComponent` — `src/cron/components/cron-builder/cron-builder.component.ts:73`
  (class), template `src/cron/components/cron-builder/cron-builder.component.html:1-310`,
  theme `src/cron/components/cron-builder/theme.ts:231-269`,
  styles `src/cron/components/cron-builder/cron-builder.component.scss:6-8`.
- `DcfCronSelectorFieldComponent` —
  `src/cron/components/cron-selector-field/cron-selector-field.component.ts:46` (class), template
  `src/cron/components/cron-selector-field/cron-selector-field.component.html:1-69`,
  theme `src/cron/components/cron-selector-field/theme.ts:64-71`,
  styles `src/cron/components/cron-selector-field/cron-selector-field.component.scss:6-8`.
- The change is contract-only: the rendered markup and every interaction stay as they are. The
  only template edit is the selector root class binding
  (`cron-selector-field.component.html:4`), which gains the inherited `elementClass` beside the
  theme slot and the operation.

## 2. Analog screen (validated, delivered)

- `src/terminal/components/terminal-surface/terminal-surface.component.ts:82-94` and `:136`
  (`implements IDecafComponent` members: `className`, generated `uid`, `locale = model('')`,
  `refreshing = model(false)`, `enableDarkMode`, `elementClass` computed), media effect `:136-145`.
- `src/terminal/components/terminal-surface/terminal-surface.component.spec.ts:18`
  (`mediaDark` signal), `:124-137` (`NgxMediaService` stub with `isDarkModeSignal` and
  `toggleClass`), `:240-264` (`isSignal` surface plus the dark on/off test).
- `src/stories/terminal/terminal.stories.spec.ts:1-40` (three-test story-spec shape: meta title and
  every story, meta args and spies, per-story args and decorators).

## 3. Kit primitives used by the target surfaces

- `ngx-decaf-icon` (`DcfIconComponent`) — `cron-builder.component.html:84` and
  `cron-selector-field.component.html:33`.
- `ngx-decaf-button` (`DcfButtonComponent`) — `cron-builder.component.html:131`
  (also `:158`, `:179`, `:225`, `:277`, `:299`) and `cron-selector-field.component.html:23`.
- `ngx-decaf-select` (`DcfSelectComponent`) — `cron-builder.component.html:123`.
- `ngx-decaf-multi-select` (`DcfMultiSelectComponent`) — `cron-builder.component.html:166`.
- `ngx-decaf-field-error` (`DcfFieldErrorComponent`) — `cron-selector-field.component.html:64`.
- `ngx-decaf-cron-builder` consumed by the field — `cron-selector-field.component.html:49`.
- Story chrome `ngx-decaf-theme-toggle-button` (`DcfThemeToggleButtonComponent`) inside
  `darkModeTemplate` — `src/stories/utils/dark-mode.ts:37` and `:52`.

No new primitive is introduced; a missing primitive in this list is a stop-and-ask, not a
hand-rolled control.

## 4. Inherited CSS and tokens

- Builder palette (already compliant, do not repaint): `cronBuilderTheme` slots such as
  `text-gray-900 dark:text-white`, `text-gray-800 dark:text-gray-200`,
  `text-gray-500 dark:text-gray-400`, `border-gray-200 dark:border-gray-700`,
  `bg-white dark:bg-white/[0.03]`, `bg-gray-50 dark:bg-white/[0.03]`,
  `hover:bg-gray-100 dark:hover:bg-white/[0.06]`, the primary selected pair
  `bg-primary-50 text-primary-500 dark:bg-primary-500/[0.12] dark:text-primary-400`, and the focus
  pattern `focus:border-primary-500 focus:ring-primary focus:outline-none` —
  `src/cron/components/cron-builder/theme.ts:232-269`.
- Selector palette: `cronSelectorFieldTheme` (`field`, `header`, `label`, `labelFixed`, `body`,
  `requiredMark`) — `src/cron/components/cron-selector-field/theme.ts:64-71`.
- Both stylesheets hold only the `:host` block (`display: block`) — the theme constants own every
  class string; no new CSS rule and no `[style.*]` binding is allowed.
- Dark mode is class-based on `dcf-palette-dark` through `NgxMediaService`; the builder already
  toggles it (`cron-builder.component.ts:342-346`).

## 5. Matching repository skills (read in this order, absolute paths)

1. `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-component/SKILL.md`
2. `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-styling/SKILL.md`
3. `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-storybook/SKILL.md`
4. `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/skills/decaf-angular-testing/SKILL.md`

The repository skills override the global `angular`/`typescript`/`frontend-design` skills where
they differ.

## 6. ai-memory gotchas and rules (retrieved this run)

- `gotchas/cron-selector-field-nao-substitui-cron-selector.md` — the field wraps the builder and is
  not equivalent to the upstream `ngx-decaf-cron-selector`; its fate is still the owner's pending
  check. Do not create, port or reshape a cron selector component here.
- `gotchas/check-for-other-agent-processes-editing-the-same-repository.md` — another agent process
  once moved the cron builder during a gate run (2026-11-26). If a gate fails with files you did
  not touch changing, stop and report; never overwrite another process's edits.
- `gotchas/load-heavy-third-party-libraries-through-a-cached-dynamic-import.md` — heavy libraries
  load through a type-only import plus a cached dynamic import; keep the builder's lazy
  `cronstrue/i18n` path exactly as it is.
- Repository gotcha recorded in the component README: a plain `[hidden]` binding on the field host
  is swallowed by the inherited `hidden` input — use `[attr.hidden]`
  (`src/cron/components/cron-selector-field/README.md:52-54`, TICKET-15-12-2026-04).

## 7. Quality floor and verification

- Decoration: `unchanged` — no skin, spacing, colour or copy change; the existing theme slots are
  the design.
- States: `unchanged` — required/optional toggle, open/closed builder, clear action, disabled,
  read-only, describe-on/off, multiple accumulate; every one is already covered by the existing
  suites and must stay covered.
- Accessibility: `keep` — `role="group"` and `aria-live="polite"` on the builder root/result,
  translated aria labels, `aria-pressed` on the every toggle, labels bound through `for`/id with
  the `uid`, no unnamed focusable control inside aria-hidden content; the selector keeps the
  translated eye/clear labels. New tests query roles/data, never BEM classes.
- Visual verification: a Storybook dev-server visit of `Libraries/Cron/Cron Builder` and
  `Libraries/Cron/Cron Selector Field` in light and dark, noted as prose in `REPORT.md`; reuse a
  running server, never start a second. No screenshot is produced, stored or indexed
  (`POLICY.md`, 2026-12-16), and PNGs under `workdocs/ai/reports/` are never committed.
