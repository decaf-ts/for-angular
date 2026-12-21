/**
 * @module lib/components/form-elements/pin/theme
 * @description Theme and contracts of the pin component.
 * @summary Holds the template class slots consumed by {@link DcfPinComponent} plus the component
 * specific types (input type, reason position, confirm stage, complete event payload and modal
 * helper props). Every class string carries its `dark:` counterpart where the palette changes.
 */

/**
 * @description HTML input type accepted by each pin box.
 * @typedef PinInputType
 * @memberOf module:lib/components/form-elements/pin/theme
 */
export type PinInputType = 'tel' | 'number' | 'text' | 'password';

/**
 * @description Visual fill treatment of the pin boxes.
 * @typedef PinFill
 * @memberOf module:lib/components/form-elements/pin/theme
 */
export type PinFill = 'outline' | 'solid';

/**
 * @description Placement of the optional reason text relative to the boxes.
 * @typedef PinReasonPosition
 * @memberOf module:lib/components/form-elements/pin/theme
 */
export type PinReasonPosition = 'above' | 'below';

/**
 * @description Current stage of the confirm-code flow.
 * @typedef PinStage
 * @memberOf module:lib/components/form-elements/pin/theme
 */
export type PinStage = 'entry' | 'confirm';

/**
 * @description Payload emitted when the complete pin is confirmed.
 * @summary `code` is the consumer-facing pin; `data` mirrors it for the modal contract (a child
 * emission carrying `data` confirms and dismisses the modal with that payload).
 * @interface IPinCodeCompleteEvent
 * @property {string} code - The complete confirmed pin code.
 * @property {string} data - Same value as `code`, kept for the modal confirm contract.
 * @memberOf module:lib/components/form-elements/pin/theme
 */
export interface IPinCodeCompleteEvent {
  readonly code: string;
  readonly data: string;
}

/**
 * @description Simplified props accepted by the modal pin helper.
 * @summary Optional subset forwarded to `ngx-decaf-pin` when opened inside `ngx-decaf-modal`.
 * @interface IPinModalProps
 * @property {number} [length] - Number of pin boxes; defaults to 4.
 * @property {boolean} [mustConfirmCode] - Enables the two-step confirm flow.
 * @property {string} [reasonText] - Translation key for the reason text.
 * @property {PinReasonPosition} [reasonPosition] - Reason placement, `above` or `below`.
 * @property {boolean} [isCodeHidden] - Masks filled boxes when true.
 * @property {boolean} [onlyNumbers] - Restricts input to digits when true.
 * @property {string} [introText] - Translation key for the entry title.
 * @property {string} [confirmText] - Translation key for the confirm title.
 * @property {boolean} [showIcon] - Shows the lock icon when true.
 * @property {PinFill} [fill] - Box fill treatment.
 * @memberOf module:lib/components/form-elements/pin/theme
 */
export interface IPinModalProps {
  readonly length?: number;
  readonly mustConfirmCode?: boolean;
  readonly reasonText?: string;
  readonly reasonPosition?: PinReasonPosition;
  readonly isCodeHidden?: boolean;
  readonly onlyNumbers?: boolean;
  readonly introText?: string;
  readonly confirmText?: string;
  readonly showIcon?: boolean;
  readonly fill?: PinFill;
}

/**
 * @description Class map describing the visual contract of the pin component.
 * @summary Every slot is a plain Tailwind class string; a class that changes between palettes
 * carries its `dark:` counterpart in the same string.
 * @property {string} readonlyGroup - Wrapper of the read-only rendering branch.
 * @property {string} readonlyText - Wrapper of the read-only masked value text.
 * @property {Readonly<Record<'form' | 'standalone', string>>} group - Positioning wrapper of the editable field.
 * @property {string} row - Row hosting the one-digit boxes.
 * @property {string} box - Shared box input layout, typography and focus-ring utilities.
 * @property {string} boxIdle - Empty box state palette.
 * @property {string} boxFilled - Filled box state palette.
 * @property {string} boxDisabled - Disabled box state palette.
 * @property {string} boxError - Error box state palette.
 * @property {string} boxSuccess - Success box state palette.
 * @property {Readonly<Record<PinFill, string>>} fill - Border treatment per fill value.
 * @property {string} codeHidden - Masking utility applied when a filled box hides its digit.
 * @property {string} srOnly - Visually hidden per-box label class.
 * @property {string} iconWrap - Wrapper of the optional lock icon.
 * @property {string} title - Entry/confirm title text.
 * @property {string} reasonWrap - Wrapper of the optional reason text.
 * @property {string} reason - Reason text.
 * @property {string} mismatch - Confirm mismatch message.
 * @property {string} hint - Helper/hint text below the field.
 * @interface IPinTheme
 * @memberOf module:lib/components/form-elements/pin/theme
 */
export interface IPinTheme {
  readonly readonlyGroup: string;
  readonly readonlyText: string;
  readonly group: Readonly<Record<'form' | 'standalone', string>>;
  readonly row: string;
  readonly box: string;
  readonly boxIdle: string;
  readonly boxFilled: string;
  readonly boxDisabled: string;
  readonly boxError: string;
  readonly boxSuccess: string;
  readonly fill: Readonly<Record<PinFill, string>>;
  readonly codeHidden: string;
  readonly srOnly: string;
  readonly iconWrap: string;
  readonly title: string;
  readonly reasonWrap: string;
  readonly reason: string;
  readonly mismatch: string;
  readonly hint: string;
}

/**
 * @description Theme of the pin component.
 * @summary Written with `as const satisfies IPinTheme`: the closed maps (`group`, `fill`) force
 * every member to be covered while the literal class strings survive.
 * @const pinTheme
 * @type {IPinTheme}
 * @memberOf module:lib/components/form-elements/pin/theme
 */
export const pinTheme = {
  readonlyGroup: 'space-y-1',
  readonlyText: 'text-sm text-gray-900 dark:text-gray-100 font-medium tracking-wider',
  group: {
    form: 'relative',
    standalone: 'relative',
  },
  row: 'flex flex-wrap items-center justify-center gap-2',
  box: 'block size-(--dcf-control-height) rounded-lg px-0 py-0 text-center text-sm font-extrabold appearance-none shadow-theme-xs focus:outline-hidden focus:ring-3',
  boxIdle:
    'border-gray-300 bg-white text-gray-900 focus:border-primary-500 focus:ring-primary-500/20 dark:border-gray-700 dark:bg-white/[0.03] dark:text-white dark:focus:border-primary-300',
  boxFilled:
    'border-primary-500 bg-white text-gray-900 focus:border-primary-500 focus:ring-primary-500/20 dark:border-primary-400 dark:bg-white/[0.03] dark:text-white dark:focus:border-primary-300',
  boxDisabled:
    'border-gray-300 bg-gray-100 text-gray-500 cursor-not-allowed opacity-40 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400',
  boxError:
    'border-error-500 bg-white text-error-600 focus:border-error-300 focus:ring-error-500/20 dark:border-error-500 dark:bg-white/[0.03] dark:text-error-400 dark:focus:border-error-800',
  boxSuccess:
    'border-success-500 bg-white text-success-600 focus:border-success-300 focus:ring-success-500/20 dark:border-success-500 dark:bg-white/[0.03] dark:text-success-400 dark:focus:border-success-800',
  fill: {
    outline: 'border',
    solid: 'border-0',
  },
  codeHidden: 'code-hidden [-webkit-text-security:disc]',
  srOnly: 'sr-only',
  iconWrap:
    'mx-auto mb-3 flex size-12 items-center justify-center rounded-xl border border-gray-200 text-primary-500 dark:border-gray-700 dark:text-primary-400',
  title: 'mb-1 text-center text-base font-semibold text-gray-900 dark:text-white',
  reasonWrap: 'my-2 flex justify-center',
  reason: 'text-center text-xs text-gray-500 dark:text-gray-400',
  mismatch: 'mt-2 text-center text-xs font-medium text-error-500 dark:text-error-400',
  hint: 'mt-1 text-xs text-gray-500 dark:text-gray-400',
} as const satisfies IPinTheme;
