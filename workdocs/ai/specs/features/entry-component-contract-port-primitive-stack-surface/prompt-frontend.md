# Frontend complement — primitives stack and surface

Slots below are filled only from code opened during the planning run (2026-12-17). The evidence
policy override `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
applies: no before/after screenshot, no PNG stored or indexed; a visual check is prose.

## Target

- `src/primitives/primitive-stack.component.ts:20-80` — stack component: inline template at 26-37
  (single flex `div.dcf-primitive-stack`, `[style.flex-direction]`, `[style.gap]`,
  `[style.align-items]`, `[style.justify-content]`, `[style.flex-wrap]`, projected content), inline
  styles at 38-48 (`:host` display and the `display:flex; min-width:0` rule), inputs at 55, 61, 67,
  73 and 79.
- `src/primitives/primitive-surface.component.ts:12-101` — surface component: inline template at
  27-43 (`section.dcf-primitive-surface` with `[attr.data-tone]`, header gated on
  `title || subtitle`, `h3.dcf-primitive-surface__title`, `p.dcf-primitive-surface__subtitle`,
  body wrapper with projected content), inline styles at 44-81 (`:host` display, base surface
  padding/border/radius/background/color with the off-palette fallbacks at 52-55, `accent` tone at
  57-60, `muted` tone at 61-63, header at 64-69, title at 70-74, subtitle at 75-79 with `#6b7280`
  at 77), inputs at 88/94/100.
- Deliver targets: `src/primitives/primitive-stack/` and `src/primitives/primitive-surface/` with
  `.component.html`, `.component.scss`, `theme.ts`, a spec and a README each (plan ACs 1-9).

## Reference Map

- **Analog (validated, contract-complete, same entry)**: `src/primitives/primitive-badge/` —
  `theme.ts:25-29` (`IPrimitiveBadgeTheme` slots), `theme.ts:39-50` (`primitiveBadgeTheme` declared
  `as const satisfies`, palette utilities with `dark:` pairs and the shipped
  `dcf-primitive-badge`/`__label` hooks kept inside the slot strings); its spec
  `primitive-badge.component.spec.ts:12-18` (`expectSlotRendered` reading the theme constant) and
  `:20-32` (the `NgxMediaService` stub with `isDarkModeSignal`/`toggleClass`).
  `src/primitives/primitive-model/` shows the second shape: `theme.ts:21-24` interface,
  `theme.ts:34-37` constant, component class at `primitive-model.component.ts:43-95` with the
  `IDecafComponent` members at 62-75, `elementClass` computed at 87 and the media effect at 89-95.
- **Tone class source (palette)**: the delivered badge theme families in
  `src/primitives/primitive-badge/theme.ts:42-49` (`bg-<family>-50 text-<family>-700`, dark
  `bg-<family>-500/15`); the scales are listed in
  `workdocs/ai/skills/decaf-angular-styling/SKILL.md:57` (`primary-25..950`, `success-*`,
  `warning-*`, `error-*` - the numeric danger scale is `error-*`; `danger-*` does not exist) and the
  neutral family is Tailwind `gray-*`. Muted text pairing is `text-gray-500 dark:text-gray-400`
  (`SKILL.md:77-78`).
- **Kit primitives used**: the surface composes nothing but projected content; the stack composes
  nothing but projected content. `PrimitiveModelComponent` composes both
  (`primitive-model.component.html:1-7`: surface with `[class]`, `[title]`, `[subtitle]`,
  `[tone]`; stack with `direction="column"` and `gap="0.375rem"`), so their rendered shapes must
  keep the shipped hooks the model spec queries (`.dcf-primitive-stack` at
  `primitive-model.component.spec.ts:165`, `.dcf-primitive-surface__title` at 203/257,
  `__subtitle` at 204, `.dcf-primitive-surface` + `data-tone` at 205). No `src/lib/components`
  component is used or changed.
- **Inherited CSS/tokens**: Tailwind 4 utilities; class-based dark palette on `.dcf-palette-dark`
  with `dark:` pairs in the same string (`decaf-angular-styling/SKILL.md:61-78`); the utility-first
  selector vocabulary (`SKILL.md:25`); `:host`-only stylesheet rules
  (`decaf-angular-component/SKILL.md:51`, `64-85`).
- **Dynamic style bindings are the repo's own pattern for caller-sized geometry**: `[style.width]`/
  `[style.height]`/`[style.color]` in `src/lib/components/icon/icon.component.html:20-28`,
  `[style.width.%]`/`[style.background-color]` in `src/lib/components/progress/progress.component.html:18-19`,
  `[style.width]` in `src/lib/components/offcanvas/offcanvas.component.html:4,16`. The stack keeps
  its five bindings for the same reason: the values are free caller CSS.
- **No consumer outside the story**: grep for `for-angular/primitives` finds only
  `src/stories/primitives/primitives.stories.ts:18`; no app file imports the entry, so the
  `--dcf-surface-*`/`--dcf-tone-*` custom-property API has no external consumer.
- **Repo skills applied**: `decaf-angular-component/SKILL.md:41` (every component has `theme.ts`),
  `:44` (media-service reaction), `:45` (signals API), `:51` (no inline template/styles),
  `:58` (folder README), `:64-85` (theme contract and its DOM proof);
  `decaf-angular-testing/SKILL.md:62` (every slot proven through the DOM with
  `expectSlotRendered`, gated slots enter their state first); `decaf-angular-storybook/SKILL.md:19`
  (story location under `src/stories/<package>/`) and `:61-65` (the closing `Dark mode` entry).
  ai-memory gotchas: none read this run; the rules above are the binding ones.

## Build by copying the analog

- Copy the slot organization, `as const satisfies` typing and JSDoc shape from
  `primitive-badge/theme.ts`; never copy its class values (component skill
  `references/theme-example.md`).
- Copy the `IDecafComponent` implementation (signal names, `elementClass` computed, media effect)
  from `primitive-model/primitive-model.component.ts:43-95`, including the `NgxMediaService` stub
  pattern in the specs (`primitive-badge.component.spec.ts:20-32`).
- Keep the shipped `dcf-primitive-stack`, `dcf-primitive-surface`, `dcf-primitive-surface__header`,
  `dcf-primitive-surface__title` and `dcf-primitive-surface__subtitle` hook classes inside the
  theme slot strings (live selectors of the untouched model spec). Add no new hook class.
- Keep the stack's five layout style bindings on the flex element; they are behavior, not style
  noise.
- The only stylesheet rules are the `:host` display rules the utilities cannot carry; every other
  visual rule is a Tailwind utility in `theme.ts` or the template.
- Surface palette mapping: `neutral` = today's base look (`border-gray-200`, white surface and its
  dark pair), `accent` = the `primary` family, `muted` = the gray surface, `success`/`warning`/
  `danger` = the `success`/`warning`/`error` families with the same fill-plus-ink shape the badge
  ships. This widens the toned set from two tones to six (flagged in `REPORT.md`); no API changes.
- Title/subtitle sizes and the header spacing come from the current stylesheet values
  (`0.95rem`/`0.8rem`, `gap 0.125rem`, `margin-bottom 0.5rem`); pick the nearest palette utility
  size (`text-sm`, `text-xs`, `gap-0.5`, `mb-2`) and keep the `m-0` reset on both text elements.

## Visual verification

Not required by this program: `POLICY.md` (2026-12-16) forbids screenshots and indexes only the
mechanical gate, the deterministic specs and the recorded commands. A Storybook dev-server check
(`npm run storybook`, reuse a running server, never a second one) may be noted as prose in
`REPORT.md`. The story at `src/stories/primitives/primitives.stories.ts:103-116` (`Surface and
stack`) and `:119-141` (`Dark mode`) is expected to stay untouched; it already renders both
components.

## Quality floor

- **Vibe check / anti-slop**: keep the stack as a pure layout wrapper and the surface as a calm
  bordered card (padding, subtle border, radius, optional title/subtitle); no new gradient, glow,
  emoji, icon or decorative element.
- **States**: stack `direction` row and column, `wrap` on and off, a caller `gap`; surface with no
  header, title-only, subtitle-only, title+subtitle, all six tones, dark palette. The specs enter
  each state; a dark check is the media-service toggle assertion.
- **Accessibility**: both components are presentational; no interactive control is added, no
  `aria-hidden`/`tabindex` conflict, no new id. Title stays an `h3` and subtitle a `p`; keep the
  muted pairing `text-gray-500 dark:text-gray-400` on the subtitle.
- **Report as a checklist** in the implementer's `REPORT.md` frontend section: verification status
  per item (`verified` / `not checked`) without screenshots.
