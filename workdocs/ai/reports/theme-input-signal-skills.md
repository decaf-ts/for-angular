# theme-input-signal — skills update report (S12)

Skills whose theme guidance changed with the `theme` input signal and `resolvedTheme` computed.

| Skill | File | Section | Replacement text |
| --- | --- | --- | --- |
| `decaf-angular-component` | `workdocs/ai/skills/decaf-angular-component/SKILL.md` | `## theme.ts contract` (line 68) | The component exposes `readonly theme = input<Partial<I<X>Theme>>()`; the effective map is `protected readonly resolvedTheme = computed(() => mergeTheme(<x>Theme, this.theme()))`; templates and class code read `resolvedTheme().<slot>`. The exported const keeps `<x>Theme`. Never `mathInputTheme`-style properties (smell S4). `mergeTheme` (one-level merge) lives in `src/lib/shared/helpers.ts`; the old "no merge helper" line is superseded. |
| `decaf-angular-component` | `workdocs/ai/skills/decaf-angular-component/references/theme-example.md` | component snippet | Component declares `readonly theme = input<Partial<ICardTheme>>();` and `protected readonly resolvedTheme = computed<ICardTheme>(() => mergeTheme<ICardTheme>(cardTheme, this.theme()));`; template reads `resolvedTheme().base`. |
| `decaf-angular-testing` | `workdocs/ai/skills/decaf-angular-testing/SKILL.md` | `## Rules` (Theme contract, line 62) | Theme contract tests assert defaults unchanged and override every leaf slot through `fixture.componentRef.setInput('theme', ...)`, checking `resolvedTheme()` (one-level merge keeps siblings) and that `undefined` restores defaults; the theme input must be a signal. |
| `decaf-angular-storybook` | `workdocs/ai/skills/decaf-angular-storybook/SKILL.md` | Coverage rule | Story exposes `theme` as an object arg (`args: { theme: undefined }`) and binds `[theme]="theme"` on the Default story. |
| `decaf-angular-styling` | `workdocs/ai/skills/decaf-angular-styling/SKILL.md` | Overrides table (line 24) | Class strings live in the component's `theme.ts`; consumers override one level through the `theme` input (`resolvedTheme`), never by editing `theme.ts`. |
| `decaf-angular` | `workdocs/ai/skills/decaf-angular/SKILL.md` | component row (line 23) | Consumer override recipe: `<ngx-decaf-card [theme]="{ header: 'custom-class' }">`; partial theme maps merge one level over the component default. |
| `decaf-angular-renderer` | `workdocs/ai/skills/decaf-angular-renderer/SKILL.md` (updated in S0) | Globals inheritance | Only `locale`, `colorScheme` and `context` flow to descendants; global `theme` was renamed to `colorScheme` with no alias. |
| `decaf-code-smells` | `workdocs/ai/skills/decaf-code-smells/SKILL.md` | Catalog row S4 (line 22) | The property is the public `theme` input signal (`readonly theme = input<Partial<I<X>Theme>>()`) plus the protected `resolvedTheme` computed; only the exported const keeps `<x>Theme`. |


## Regression coverage

`src/lib/components/theme-regression.spec.ts` covers the contract boundaries across entries:
`colorScheme` global rename (no `theme` forwarding), public `theme` class maps on representative
secondary-entry components (agent, primitives, terminal) still rendering default classes, and
backwards-compatible `[theme]` binding as a plain partial object.
