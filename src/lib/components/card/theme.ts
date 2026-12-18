/**
 * @module lib/components/card/card.theme
 * @description Theme constants and router direction types for the card component.
 * @summary Holds the per-color surface classes, the per-color border shades, the navigation
 * direction hints and the template class slots consumed by {@link DcfCardComponent} at
 * `lib/components/card`.
 */
import { RouteDirections } from '../../shared/constants';
import { ElementBoxShadow, ElementColor } from '../../shared/types';

/**
 * @description Navigation direction hints accepted by {@link DcfCardComponent}.
 * @summary Selects the transition direction recorded when the card navigates an internal route.
 * @typeDef CardRouterDirection
 * @memberOf module:lib/components/card/card.theme
 */
export type CardRouterDirection = `${RouteDirections}`;

/**
 * @description Body padding scale accepted by {@link DcfCardComponent}.
 * @summary Selects the body spacing class emitted by {@link cardTheme} `bodyWrap`.
 * @typeDef CardSize
 * @memberOf module:lib/components/card/card.theme
 */
export type CardSize = 'blank' | 'small' | 'default' | 'medium' | 'large';

/**
 * @description Surface classes for each semantic card color.
 * @summary Mirrors the ion-card `color` prop: the selected palette fills the card background with
 * contrast text; the outer border and the inner divider use the next darker shade of the palette.
 * `transparent` is the surfaceless variant: no background in either scheme, neutral text and no
 * outer border unless the caller forces `border`.
 */
export const CARD_COLOR_CLASSES: Record<ElementColor, string> = {
  primary: 'bg-primary-500 text-white',
  secondary: 'bg-secondary-light-500 text-white',
  // no dedicated skt token for tertiary — falls back to Tailwind's default cyan scale
  tertiary: 'bg-cyan-600 text-white',
  success: 'bg-success-500 text-white',
  warning: 'bg-warning-500 text-white',
  info: 'bg-secondary-light-500 text-white',
  danger: 'bg-error-500 text-white',
  error: 'bg-error-500 text-white',
  light: 'border-gray-200 bg-gray-100 text-gray-700 dark:border-gray-700 dark:bg-white/[0.03] dark:text-gray-300',
  medium: 'bg-gray-500 text-white',
  dark: 'bg-gray-900 text-white',
  transparent: 'border-gray-200 bg-transparent text-gray-900 dark:border-gray-700 dark:text-white',
  default: 'border-gray-100 bg-white text-gray-900 dark:border-gray-700 dark:bg-white/[0.03]',
};

/**
 * @description Darker border shade for each semantic card color.
 * @summary Selects the next shade of the same palette for the outer border and the inner divider;
 * the default and light surfaces keep the Flowbite neutral border tokens.
 */
export const CARD_BORDER_SHADES: Record<ElementColor, string> = {
  primary: 'border-primary-600',
  secondary: 'border-secondary-light-600',
  tertiary: 'border-cyan-700',
  success: 'border-success-600',
  warning: 'border-warning-600',
  info: 'border-secondary-light-600',
  danger: 'border-error-600',
  error: 'border-error-600',
  light: 'border-gray-200',
  medium: 'border-gray-600',
  dark: 'border-gray-950',
  transparent: 'border-gray-200',
  default: 'border-gray-100',
};

/**
 * @description Class map describing the template class slots of the card component.
 * @summary Every slot is a plain Tailwind class string shared by the anchor, button and static
 * rendering branches; state-dependent classes stay in the component's computed getters.
 * @property {string} imageFull - Full-width image placed at the top or bottom of the card.
 * @property {string} imageSide - Non-shrinking image placed at the left or right of the card.
 * @property {string} titleWrap - Header block wrapping the title and description.
 * @property {string} bodyWrap - Body block below the header.
 * @property {string} titleDivider - Hairline appended to the header when `divider` is on.
 * @property {string} bodyContent - Vertical rhythm wrapper of the projected content.
 * @property {Record<ElementBoxShadow, string>} shadow - Drop shadow classes, one per `boxShadow` step.
 * @interface ICardTheme
 * @memberOf module:lib/components/card/card.theme
 */
export interface ICardTheme {
  readonly imageFull: string;
  readonly imageSide: string;
  readonly titleWrap: string;
  readonly bodyWrap: (size: CardSize) => string;
  readonly titleDivider: string;
  readonly bodyContent: string;
  readonly shadow: Readonly<Record<ElementBoxShadow, string>>;
}

/**
 * @description Template class slots of the card component.
 * @summary Written with `as const satisfies` so the literal class strings survive while the
 * compiler checks every slot against {@link ICardTheme}.
 * @const cardTheme
 * @type {ICardTheme}
 * @memberOf module:lib/components/card/card.theme
 */
export const cardTheme = {
  imageFull: 'w-full object-cover',
  imageSide: 'shrink-0 object-cover',
  titleWrap: 'p-6',
  bodyWrap: (size: CardSize): string => {
    let bodyClass = 'p-6';
    switch (size) {
      case 'blank':
        bodyClass = '';
        break;
      case 'small':
        bodyClass = 'p-3';
        break;
      case 'medium':
        bodyClass = 'p-9';
        break;
      case 'large':
        bodyClass = 'p-12';
        break;
    }
    bodyClass += ' font-normal';
    return bodyClass;
  },
  titleDivider: 'border-b',
  bodyContent: 'space-y-6',
  // Tailwind scale: theme-xs < theme-sm < md < lg
  shadow: {
    none: 'shadow-none',
    small: 'shadow-theme-xs',
    default: 'shadow-theme-sm',
    medium: 'shadow-md',
    large: 'shadow-lg',
  },
} as const satisfies ICardTheme;


/**
 * @description Class map of the card meta line.
 * @interface ICardMetaTheme
 * @memberOf module:lib/components/card/theme
 */
export interface ICardMetaTheme {
  readonly base: string;
}

/**
 * @description Default theme of the card meta line.
 * @const cardMetaTheme
 * @type {ICardMetaTheme}
 * @memberOf module:lib/components/card/theme
 */
export const cardMetaTheme: ICardMetaTheme = {
  base: 'block text-gray-500 text-theme-xs dark:text-gray-400 ',
};

/**
 * @description Class map of the card subtitle line.
 * @interface ICardSubtitleTheme
 * @memberOf module:lib/components/card/theme
 */
export interface ICardSubtitleTheme {
  readonly base: string;
}

/**
 * @description Default theme of the card subtitle line.
 * @const cardSubtitleTheme
 * @type {ICardSubtitleTheme}
 * @memberOf module:lib/components/card/theme
 */
export const cardSubtitleTheme: ICardSubtitleTheme = {
  base: 'text-sm text-gray-500 dark:text-gray-400 ',
};

/**
 * @description Class map of the card title line.
 * @interface ICardTitleTheme
 * @memberOf module:lib/components/card/theme
 */
export interface ICardTitleTheme {
  readonly base: string;
}

/**
 * @description Default theme of the card title line.
 * @const cardTitleTheme
 * @type {ICardTitleTheme}
 * @memberOf module:lib/components/card/theme
 */
export const cardTitleTheme: ICardTitleTheme = {
  base: 'mb-2 text-xl font-bold tracking-tight text-gray-900 dark:text-white ',
};

/**
 * @description Class map of the card description line.
 * @interface ICardDescriptionTheme
 * @memberOf module:lib/components/card/theme
 */
export interface ICardDescriptionTheme {
  readonly base: string;
}

/**
 * @description Default theme of the card description line.
 * @const cardDescriptionTheme
 * @type {ICardDescriptionTheme}
 * @memberOf module:lib/components/card/theme
 */
export const cardDescriptionTheme: ICardDescriptionTheme = {
  base: 'font-normal text-gray-500 dark:text-gray-400 ',
};
