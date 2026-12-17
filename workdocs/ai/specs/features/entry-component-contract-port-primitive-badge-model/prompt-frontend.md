# Frontend complement — primitives badge and model

Slots below are filled only from code opened during the planning run (2026-12-16). The evidence
policy override `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
applies: no before/after screenshot, no PNG stored or indexed; a visual check is prose.

## Target

- `src/primitives/primitive-badge.component.ts:20-97` — badge component: inline template at 24-31
  (pill, optional label `@if (label)`, value span, `data-tone` attribute), inline styles at 32-77
  (pill layout and the five tone rules with off-palette hex fallbacks at 43-44 and 57-74), inputs at
  84, 90 and 96.
- `src/primitives/primitive-model.component.ts:28-135` — model renderer: inline template at 33-53
  (surface wrapper, column stack, `@switch` divider/badge/default text, `@empty` branch), inline
  styles at 54-67 (`:host` display and the divider rule with `--dcf-surface-border, #e5e7eb` at 64),
  inputs at 74-92, `ngOnChanges` derivation at 114-120, empty-label resolution at 128-134.
- Deliver targets: `src/primitives/primitive-badge/` and `src/primitives/primitive-model/` with
  `.component.html`, `.component.scss`, `theme.ts`, a spec and a README each (plan ACs 1-9).

## Reference Map

- **Analog (validated, contract-complete)**: `src/harness-ui/workspaces/harness-file-preview/` —
  `theme.ts:120-139` (`harnessFilePreviewTheme` class map, utilities with `dark:` pairs and the kept
  hook classes inside the slot string), `harness-file-preview.component.ts:355-392` (class
  `implements IDecafComponent`, signal inputs 362-378, `elementClass` computed at 384, media-service
  effect at 386-392). Slot-proof helper:
  `src/harness-ui/projects/harness-workspace-picker/harness-workspace-picker.component.spec.ts:31-37`
  (`expectSlotRendered`), with the media stub at 41-51 of the same file.
- **Tone class source (palette)**: `src/lib/components/badge/theme.ts:100-107` (`color.light` map:
  `bg-<family>-50 text-<family>-700`, `dark:bg-<family>-500/15`, `dark:text-<family>-500/400`).
  Adapt those families to `PrimitiveTone`: `neutral` (gray), `accent` (primary), `success`,
  `warning`, `danger` (`error` scale), `muted` (gray, muted text pairing
  `text-gray-500 dark:text-gray-400`). Charts/diagrams precedent: `var(--dcf-color-primary, #5b2ecc)`
  is the only allowed hex form, and this change uses none.
- **Kit primitives used**: the model composes `ngx-decaf-primitive-surface`,
  `ngx-decaf-primitive-stack`, `ngx-decaf-primitive-text` and `ngx-decaf-primitive-badge`
  (`src/primitives/primitive-model.component.ts:14-20`, template 34-52). None of `src/lib/components`
  is used or changed; the lib badge is a class-source reference only, never a replacement
  (`decaf-angular-component` secondary-entry rule).
- **Inherited CSS/tokens**: Tailwind 4 classes; palette scales `primary-*`, `success-*`, `warning-*`,
  `error-*`, `secondary-light-*`, grays; dark mode is class-based on `.dcf-palette-dark` with
  `dark:` pairs in the same string (`workdocs/ai/skills/decaf-angular-styling/SKILL.md:61`); the
  utilities-first selector rule is line 25 of the same file.
- **No consumer outside the story**: grep for `for-angular/primitives` finds only
  `src/stories/primitives/primitives.stories.ts:18`; no app file imports the entry, so the
  `--dcf-badge-*`/`--dcf-surface-*` custom-property API has no external consumer.
- **Repo skills applied**: `workdocs/ai/skills/decaf-angular-component/SKILL.md:41` (every component
  has `theme.ts`), `:64` (theme.ts contract), `:97` (plugin override stays in the plugin);
  `workdocs/ai/skills/decaf-angular-testing/SKILL.md:62` (every slot proven through the DOM with
  `expectSlotRendered`, gated slots enter their state first);
  `workdocs/ai/skills/decaf-angular-storybook/SKILL.md:19` (story location under
  `src/stories/<package>/`, closing `Dark mode`). ai-memory gotchas: none read this run; the rules
  above are the binding ones.

## Build by copying the analog

- Copy the slot organization, `as const satisfies` typing and JSDoc shape from the file-preview
  theme; never copy its class values (component skill `references/theme-example.md`).
- Copy the `IDecafComponent` implementation (signal names, `elementClass` computed, media effect)
  from `harness-file-preview.component.ts:355-392`, including the `NgxMediaService` stub pattern in
  the specs.
- Keep the shipped `dcf-primitive-badge`, `dcf-primitive-badge__label` and `dcf-primitive-divider`
  hook classes inside the theme slot strings (existing selectors; the model spec queries
  `.dcf-primitive-text__value` of the untouched text primitive at
  `src/primitives/primitive-model.component.spec.ts:15`). Add no new hook class.
- The only stylesheet rules are the `:host` display rules the utilities cannot carry; every other
  visual rule is a Tailwind utility in `theme.ts` or the template.

## Visual verification

Not required by this program: `POLICY.md` (2026-12-16) forbids screenshots and indexes only the
mechanical gate, the deterministic specs and the recorded commands. A Storybook dev-server check
(`npm run storybook`, reuse a running server, never a second one) may be noted as prose in
`REPORT.md`. The story at `src/stories/primitives/primitives.stories.ts:44-141` is expected to stay
untouched (it already covers Default, Empty, Badge tones and Dark mode).

## Quality floor

- **Vibe check / anti-slop**: keep the pill, the label uppercase tracking, the tone backgrounds and
  the divider as they render today; no new gradient, glow, emoji or decorative element.
- **States**: badge with label and without label; every tone; model with fields, with a divider,
  with an empty model (empty state); dark palette for both.
- **Accessibility**: badge and model are presentational; no interactive control is added, no
  `aria-hidden`/`tabindex` conflict, no new id. Keep the label/value text content as text. WCAG 2.2 AA
  relevance: the muted pairing stays `text-gray-500 dark:text-gray-400`; tone text keeps the
  `-700`/`-500` ink over the `-50` tint the lib badge already ships.
- **Report as a checklist** in the implementer's `REPORT.md` frontend section: verification status
  per item (`verified` / `not checked`) without screenshots.
