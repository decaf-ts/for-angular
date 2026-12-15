# Theming (consumer side)

The token rules are in `decaf-angular-styling` ("Tokens and dark mode", "Text-field focus pattern"). Apply them;
ignore its `theme.ts`, `dcf-` prefix, Figma and `ionic.scss` editing rules (library-internal).

## Where the consumer sets colours

| Layer | Source (package path) | Consumer action |
| --- | --- | --- |
| Base tokens `--dcf-color-primary`, `-secondary`, `-success`, `-warning`, `-danger`, ... | `assets/theme/variables.scss` (`:root`, and `.dcf-palette-dark` for dark) | Override in the app theme file, loaded after the library styles (`bootstrap.md` section 4). |
| Tailwind scales `primary-25..950`, `error-*`, ... | `assets/tailwind.theme.css`, derived from `--dcf-color-*` | Nothing: overriding the base token re-derives the scale at runtime. |
| Ionic colours `--ion-color-*` | `assets/theme/overrides/ionic.scss`, mapped from `--dcf-color-*` | Nothing: same as above. |

- Use tokens (`var(--dcf-color-primary)`, Tailwind utilities), never raw hex, in component styles. App-only tokens
  get an app prefix and a value in both `:root` and `.dcf-palette-dark`.
- Keep one base per colour for both palettes; dark text uses a lighter step (`text-error-500 dark:text-error-400`).
  Check every new text colour against WCAG AA (4.5:1 text, 3:1 icons and focus rings) in both palettes.
- Dark mode is class-based: `NgxMediaService` toggles `.dcf-palette-dark` on `<html>`. It only works with
  `provideDecafDarkMode()`; `provideDecafDarkMode(WindowColorSchemes.light)` starts light whatever the OS says.
  Component SCSS uses `:host-context(.dcf-palette-dark)`, never `prefers-color-scheme`; code reads
  `NgxMediaService.isDarkModeSignal()`.
- An app override of a library component goes in one app stylesheet section per gap, with a comment naming the
  gap. Prefer an input of the component when one exists.

## Menu drawer

Recolouring the drawer breaks hover, the collapse button and the focus ring unless every state is covered:
follow `decaf-angular-styling/references/menu-theming.md` and its checklist. Logo sources and sizes come from
`ShellLogo` (`logoSrc`, `logoSrcDark`, `iconSrc`, `logoWidth`, `logoHeight`, `iconSize`, `alt`).
