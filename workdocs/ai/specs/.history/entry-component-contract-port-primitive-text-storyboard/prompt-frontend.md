# Frontend complement — primitive text and storyboard tutorial

Slots below are filled only from code opened during the planning run (2026-12-17). The evidence
policy override `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
applies: no before/after screenshot, no PNG stored or indexed; a visual check is prose.

## Target

- `src/primitives/primitive-text.component.ts:20-105` — text primitive: inline template at 24-36
  (root `div.dcf-primitive-text` with `[attr.data-tone]`, label gate, `code` branch, `strong`
  class branch), inline styles at 38-79 (`:host` display at 40-42, root at 43-49, label at 50-56,
  value at 57-60, strong at 61-63, tone rules at 64-78 with the off-palette fallbacks `#2563eb`,
  `#15803d`, `#b45309`, `#b91c1c`, `#6b7280`), inputs at 87/93/99/105.
- Deliver target: `src/primitives/primitive-text/` with `.component.html`, `.component.scss`,
  `theme.ts`, a spec and a README (plan ACs 1-5); the flat file is deleted.
- `src/storyboard/components/storyboard-tutorial/storyboard-tutorial.component.scss:218-276` —
  spotlight hint and dark block: `#111827` at 223/275, the sanctioned
  `var(--dcf-color-primary, #5b2ecc)` at 265, `#030712` at 270, `#f3f4f6` at 274; every rule and
  `color-mix` expression stays otherwise identical.
- `src/stories/storyboard/storyboard-tutorial.stories.ts:747-982` — docs matrix at 747-770, meta
  at 772-796, 18 story exports at 800-982; the closing dark story is appended after `AbortFlow`
  and the meta imports the theme-toggle component.

## Reference Map

- **Analog (validated, contract-complete, same entry)**: `src/primitives/primitive-badge/` —
  `theme.ts:25-29` (`IPrimitiveBadgeTheme` slots), `theme.ts:39-50` (`primitiveBadgeTheme` declared
  `as const satisfies`, palette utilities with `dark:` pairs and the shipped
  `dcf-primitive-badge`/`__label` hooks inside the slot strings); its spec
  `primitive-badge.component.spec.ts:12-18` (`expectSlotRendered` reading the theme constant) and
  `:20-32` (the `NgxMediaService` stub with `isDarkModeSignal`/`toggleClass`).
  `src/primitives/primitive-model/` shows the second shape: `theme.ts:21-24` interface,
  `theme.ts:34-37` constant, the `IDecafComponent` members at `primitive-model.component.ts:62-75`,
  `elementClass` at 87 and the media effect at 89-95.
- **Tone class source (palette)**: the delivered badge theme families in
  `src/primitives/primitive-badge/theme.ts:42-49` (`bg-<family>-50 text-<family>-700`, dark
  `bg-<family>-500/15`); the scales are listed in
  `workdocs/ai/skills/decaf-angular-styling/SKILL.md:57` (`primary-25..950`, `success-*`,
  `warning-*`, `error-*` - the numeric danger scale is `error-*`; `danger-*` does not exist) and
  the neutral family is Tailwind `gray-*`. Muted text pairing is `text-gray-500 dark:text-gray-400`
  (`SKILL.md:77-78`).
- **Kit primitives used**: the text primitive composes nothing; it is composed by
  `PrimitiveModelComponent` (`primitive-model.component.html:17` `@default` branch and `:21` empty
  state), so its rendered hooks (`.dcf-primitive-text__value`, queried at
  `primitive-model.component.spec.ts:67,169`) must stay inside the theme slot strings. No
  `src/lib/components` component is used or changed.
- **Dark story pattern**: `src/stories/terminal/terminal-question.stories.ts:92-103` — closing
  `DarkMode`, `decorators: [enterDarkMode()]`, `darkModeTemplate('<selector ...>', '<title>', { frame: false })`
  and `props: { ...args }`; helpers in `src/stories/utils/dark-mode.ts` (`enterDarkMode`,
  `darkModeTemplate`); toggle element `ngx-decaf-theme-toggle-button` from
  `src/lib/components/utils/theme-toggle/theme-toggle-button.component.ts`, declared through
  `getStoryMeta([...])` (`src/stories/utils/story-meta.ts:44-52`).
- **Inherited CSS/tokens**: Tailwind 4 utilities; class-based dark palette on `.dcf-palette-dark`
  with `dark:` pairs in the same string (`decaf-angular-styling/SKILL.md:61-78`); the utility-first
  selector vocabulary (`SKILL.md:25`); `:host`-only stylesheet rules
  (`decaf-angular-component/SKILL.md:51`, `64-85`). The storyboard SCSS is the sanctioned exception:
  its `:root.dcf-palette-dark` selectors exist because the host moves to `document.body` under
  `ViewEncapsulation.None` (component README 107-113) - do not convert them.
- **Palette token mapping**: `#111827` = gray-900, `#030712` = gray-950, `#f3f4f6` = gray-100,
  all already read through `var(--color-gray-*)` in the same file; `#5b2ecc` is
  `--color-primary` (`src/assets/tailwind.theme.css:24`) and stays as the local fallback the
  component skill sanctions (`decaf-angular-component/SKILL.md:99`).
- **Repo skills applied**: `decaf-angular-component/SKILL.md:41` (every component has `theme.ts`),
  `:44` (media-service reaction), `:45` (signals API), `:51` (no inline template/styles), `:58`
  (folder README), `:64-85` (theme contract and its DOM proof),
  `decaf-angular-testing/SKILL.md:62` (every slot proven through the DOM with `expectSlotRendered`,
  gated slots enter their state first), `decaf-angular-storybook/SKILL.md:19` (story location under
  `src/stories/<package>/`) and `:61-65` (the closing `Dark mode` entry with `enterDarkMode()`).
  ai-memory gotchas: none read this run; the rules above are the binding ones.

## Build by copying the analog

- Copy the slot organization, `as const satisfies` typing and JSDoc shape from
  `primitive-badge/theme.ts`; never copy its class values (component skill
  `references/theme-example.md`).
- Copy the `IDecafComponent` implementation (signal names, `elementClass` computed, media effect)
  from `primitive-model/primitive-model.component.ts:43-95`, including the `NgxMediaService` stub
  pattern in the specs (`primitive-badge.component.spec.ts:20-32`).
- Keep the shipped `dcf-primitive-text`, `dcf-primitive-text__label`, `dcf-primitive-text__value`
  and `dcf-primitive-text__value--strong` hook classes inside the theme slot strings (live
  selectors of the untouched model spec). Add no new hook class.
- The only stylesheet rule is the `:host` display rule the utilities cannot carry; every other
  visual rule is a Tailwind utility in `theme.ts` or the template.
- Text palette mapping: `label` = `text-xs font-medium uppercase tracking-wider text-gray-500
  dark:text-gray-400`; `value` keeps `overflow-wrap: anywhere` as the Tailwind `wrap-anywhere`
  utility; `strong` = `font-semibold`; `accent` = the `primary` family (`text-primary-500
  dark:text-primary-400`), `success` = `text-success-700 dark:text-success-500`, `warning` =
  `text-warning-700 dark:text-warning-400`, `danger` = `text-error-600 dark:text-error-400`,
  `muted` = `text-gray-500 dark:text-gray-400`, `neutral` = the base look (empty string). This
  moves the accent hue from the old `#2563eb` to the brand family, consistent with the delivered
  badge and surface themes (flagged in `REPORT.md`); no API changes.
- Sizes come from the current stylesheet values (`0.875rem` root, `0.75rem` label, `0.125rem`
  gap) mapped to the nearest utilities (`text-sm`, `text-xs`, `gap-0.5`); keep the hierarchy.
- For the storyboard, remove only the three gray hex fallbacks and the story addition; do not
  restyle the tutorial, its bubble, spotlight or callout rules.
- The dark story renders a running placement scenario so the overlay, bubble and hint are visible;
  use the full-bleed layout (`frame: false`) because the tutorial is a full-viewport overlay.

## Visual verification

Not required by this program: `POLICY.md` (2026-12-16) forbids screenshots and indexes only the
mechanical gate, the deterministic specs and the recorded commands. The story change is proven by
`npm run storybook:build` (`Storybook build completed successfully`); a Storybook dev-server check
(`npm run storybook`, reuse a running server, never a second one) may be noted as prose in
`REPORT.md`.

## Quality floor

- **Vibe check / anti-slop**: the text primitive stays a quiet label/value block (uppercase muted
  label, readable value, toned ink); the tutorial keeps its existing overlay/bubble/spotlight
  design untouched. No new gradient, glow, emoji, icon or decorative element.
- **States**: text label absent, label present, `text`/`code`/`strong` variants, all six tones,
  dark palette; the storyboard dark story enters in dark and carries the in-canvas toggle, and its
  bubble, hint, badge and callout rules flip through the existing `:root.dcf-palette-dark` block.
- **Accessibility**: the text primitive is presentational; the tutorial's existing a11y contract
  (bubble focus, Escape abort, focus restore) is untouched. No new interactive control, id or
  `aria-*` pair is added; the story's toggle is the shared theme-toggle button.
- **Report as a checklist** in the implementer's `REPORT.md` frontend section: verification status
  per item (`verified` / `not checked`) without screenshots.
