# Component `theme.ts` — illustrative example

**This is an example of HOW to write a `theme.ts`. It is not a spec and not a source of
values.** Copy the structure, naming, typing and JSDoc style. Never copy the class strings, keys or
slots: they are placeholders written to show the shape and are not the real classes of any component.

## What to copy and what never to copy

| Copy                                                                                | Never copy                                                                                              |
| ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| File name and location (`theme.ts` beside `<name>.component.ts`)                    | Any Tailwind class string                                                                               |
| Interface name pattern (`I<Name>Theme`) and object constant pattern (`<name>Theme`) | The slots (`base`, `defaultSurface`, `surface`, `borderShade`): a real component has the slots it needs |
| `readonly` members, `Readonly<Record<SharedUnion, string>>` keyed by a shared union | The `tertiary` cyan fallback or any other value comment                                                 |
| `as const satisfies I<Name>Theme`                                                   | The module path in the header                                                                           |
| JSDoc tag order and detailed `@property` descriptions                               | The card wording                                                                                        |

Where the real class strings come from:

1. **Consolidating or migrating an existing component:** the component's current code, moved byte for
   byte. Never merge, deduplicate or tidy them. Two code paths with similar strings keep two strings.
   A change forced by a rule is flagged, never made silently.
2. **A new component:** the design source (`refs/`, Figma), see `decaf-angular-styling`.

## Rules the example demonstrates

- The theme replaces the folder's `interfaces.ts`, `types.ts` and `constants.ts` trio for one
  component. `.component.ts` keeps logic only.
- Anything used by more than one component lives in `src/lib/shared/` instead. Anything that already
  exists there is imported, never redeclared (`ElementColor`, `ElementSizes`, `RouteDirections`).
- Naming: interface = `I` + PascalCase (no `Dcf`, which is reserved for component, directive and
  service class names); object constant = camelCase; non-object constant = `UPPER_SNAKE_CASE`; no
  enums; `import type` in its own statement, from the real file, never a barrel.
- A class that changes between palettes carries its `dark:` counterpart in the same string. The
  `dark:` variant is class-based (`dcf-palette-dark`, toggled by `NgxMediaService`).
- `as const satisfies` keeps the class strings literal while the compiler forces every member of the
  shared union to be covered: adding a color to `ElementColor` fails here until handled.
- JSDoc follows the global documentation prompts: `@description`, `@summary`, `@property {type} name -
detailed description` for every property, then `@interface` or `@const`, then
  `@memberOf module:<path>`. An object constant references its interface with `@type`.

## Example

```ts
/**
 * @module lib/components/card/theme
 * @description Theme of the card component.
 * @summary Holds the constants, interfaces and types that belong only to the card, replacing the
 * folder's `interfaces.ts`/`types.ts`/`constants.ts` trio. Shared shapes such as {@link ElementColor}
 * are imported from `src/lib/shared/`, never redeclared here.
 */
import type { ElementColor } from '../../../shared/types';

/**
 * @description Class map describing the visual contract of the card.
 * @summary Every slot is a plain Tailwind class string. A class that changes between palettes
 * carries its `dark:` counterpart in the same string, so light and dark never drift apart. The
 * `dark:` variant is class-based (`dcf-palette-dark`, toggled by `NgxMediaService`).
 * @property {string} base - Classes always applied to the card root, regardless of variant.
 * @property {string} defaultSurface - Surface classes (background, text, border) used when no
 * `color` is given, with their `dark:` counterparts.
 * @property {Readonly<Record<ElementColor, string>>} surface - Surface classes (background, text,
 * border) for each semantic color; a new member of {@link ElementColor} must be added here.
 * @property {Readonly<Record<ElementColor, string>>} borderShade - Darker border shade of each
 * semantic color, used for the outer border and the inner divider.
 * @interface ICardTheme
 * @memberOf module:lib/components/card/theme
 */
export interface ICardTheme {
  readonly base: string;
  readonly defaultSurface: string;
  readonly surface: Readonly<Record<ElementColor, string>>;
  readonly borderShade: Readonly<Record<ElementColor, string>>;
}

/**
 * @description Theme of the card component.
 * @summary `as const satisfies` keeps the class strings literal while the compiler enforces that
 * every {@link ElementColor} is covered by `surface` and `borderShade`.
 * @const cardTheme
 * @type {ICardTheme}
 * @memberOf module:lib/components/card/theme
 */
export const cardTheme = {
  base: 'EXAMPLE-base-classes',
  defaultSurface: 'EXAMPLE-default-surface-classes dark:EXAMPLE-dark-classes',
  surface: {
    primary: 'EXAMPLE-primary',
    secondary: 'EXAMPLE-secondary',
    tertiary: 'EXAMPLE-tertiary',
    success: 'EXAMPLE-success',
    warning: 'EXAMPLE-warning',
    info: 'EXAMPLE-info',
    danger: 'EXAMPLE-danger',
    error: 'EXAMPLE-error',
    light: 'EXAMPLE-light dark:EXAMPLE-light-dark',
    medium: 'EXAMPLE-medium',
    dark: 'EXAMPLE-dark',
    transparent: 'EXAMPLE-transparent dark:EXAMPLE-transparent-dark',
    default: 'EXAMPLE-default dark:EXAMPLE-default-dark',
  },
  borderShade: {
    primary: 'EXAMPLE-border-primary',
    secondary: 'EXAMPLE-border-secondary',
    tertiary: 'EXAMPLE-border-tertiary',
    success: 'EXAMPLE-border-success',
    warning: 'EXAMPLE-border-warning',
    info: 'EXAMPLE-border-info',
    danger: 'EXAMPLE-border-danger',
    error: 'EXAMPLE-border-error',
    light: 'EXAMPLE-border-light',
    medium: 'EXAMPLE-border-medium',
    dark: 'EXAMPLE-border-dark',
    transparent: 'EXAMPLE-border-transparent',
    default: 'EXAMPLE-border-default',
  },
} as const satisfies ICardTheme;
```

The class values above are deliberately fake (`EXAMPLE-...`) so nobody mistakes them for real
classes. Replace every one following "Where the real class strings come from".

## Validation note

The shape (interface plus `as const satisfies` over `Readonly<Record<ElementColor, string>>`) was
compiled against `tsconfig.lib.json` when this example was first written. Later edits (renaming the
interface to `ICardTheme`, the constant to `cardTheme`, replacing the values with placeholders) were
not compiled again. This file is documentation: nothing compiles it, so re-check the shape when
`ElementColor` or the shared naming rules change.
