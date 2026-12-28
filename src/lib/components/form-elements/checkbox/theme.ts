/**
 * @module lib/components/form-elements/checkbox/theme
 * @description Theme of the checkbox component.
 * @summary Holds the template class slots consumed by {@link DcfCheckboxComponent}: the
 * read-only badge palettes, the box appearance (label, native input, check/minus icons), the
 * toggle-switch appearance (track and knob state maps per color) and the hint margins of each
 * rendering branch.
 */
import { DISABLED_TEXT_CLASSES } from '../../../shared/constants';

/**
 * @description Class map describing the visual contract of the checkbox component.
 * @summary Every slot is a plain Tailwind class string or a state record; a class that changes
 * between palettes carries its `dark:` counterpart in the same string.
 * @property {string} readonlyGroup - Wrapper of the read-only rendering branch.
 * @property {string} readonlyLabel - Field label shown in the read-only branch.
 * @property {string} readonlyTextWrap - Wrapper of the read-only badge text.
 * @property {Readonly<Record<'on' | 'off', string>>} badge - Read-only badge palettes keyed by
 * the checked state.
 * @property {string} group - Column wrapper of the switcher and single-box branches.
 * @property {string} optionsGroup - Column wrapper of the options (checkbox group) branch.
 * @property {Readonly<Record<'base' | 'disabled' | 'enabled', string>>} boxLabel - Label row of
 * the box appearance; `base` is always applied and exactly one state entry is appended. `base`
 * enforces the WCAG 2.5.8 minimum 24 CSS px hit area (`min-h-6`, vertically centered).
 * @property {Readonly<Record<'base' | 'disabled' | 'enabled', string>>} switchLabel - Label row
 * of the switch appearance; `base` is always applied and exactly one state entry is appended.
 * @property {string} hiddenInput - Visually hidden native input of the switch appearance.
 * @property {string} boxWrap - Positioning wrapper of the native box input and its icon; side = `--dcf-control-height` * 5/9 (20px at the 36px base).
 * @property {string} boxInput - Native box input (appearance-none custom checkbox).
 * @property {Readonly<Record<'blue' | 'gray', string>>} checkIcon - Class string (side = `--dcf-control-height` / 3, 12px at the 36px base) of the check
 * sprite overlaid on a checked box, keyed by the `color` input: the gray variant fills the box
 * with a light neutral in dark mode, so its glyph must invert there.
 * @property {Readonly<Record<'blue' | 'gray', string>>} minusIcon - Class string of the minus
 * sprite overlaid on an indeterminate box, keyed by the `color` input.
 * @property {string} optionText - Option/label text beside a box; its font size is `--dcf-control-height` * 7/18 (14px at the 36px base).
 * @property {string} optionTextDisabled - Disabled text palette appended to every label text
 * element inside a disabled checkbox label (the inner span carries its own text colour).
 * @property {string} requiredMark - Required asterisk appended to the label.
 * @property {Readonly<Record<'options' | 'single' | 'switcher', string>>} hint - Helper/hint
 * text classes per rendering branch (each branch carries its own margin).
 * @property {Readonly<Record<'knobBase' | 'trackBase' | 'trackDisabled', string>>} switch -
 * Static switch appearance classes: track base, disabled track and knob base. Track height, width,
 * knob diameter and inset are fixed fractions of `--dcf-control-height` (2/3, 11/9, 5/9 and 1/18), so the
 * switch scales with the same control-size token as inputs and buttons without ever matching its full
 * height (24x44px at the 36px base).
 * @property {Readonly<Record<'blue' | 'gray', Readonly<Record<'on' | 'off', string>>>>} switchTrack -
 * Active track palette per `color` input and checked state.
 * @property {Readonly<Record<'on' | 'off', string>>} switchKnob - Knob position classes keyed
 * by the checked state.
 * @property {Readonly<Record<'blue' | 'gray', string>>} boxChecked - Checked palette of the box
 * input per `color` input.
 * @property {Readonly<Record<'start' | 'end' | 'space-between', string>>} justify - Main-axis
 * distribution classes of a control row (ion-checkbox `justify`).
 * @property {Readonly<Record<'start' | 'center' | 'end', string>>} alignment - Cross-axis
 * alignment classes of a control row (ion-checkbox `alignment`).
 * @interface ICheckboxTheme
 * @memberOf module:lib/components/form-elements/checkbox/theme
 */
export interface ICheckboxTheme {
  readonly readonlyGroup: string;
  readonly readonlyLabel: string;
  readonly readonlyTextWrap: string;
  readonly badge: Readonly<Record<'on' | 'off', string>>;
  readonly group: string;
  readonly optionsGroup: string;
  readonly inlineGroup: string;
  readonly boxLabel: Readonly<Record<'base' | 'disabled' | 'enabled', string>>;
  readonly switchLabel: Readonly<Record<'base' | 'disabled' | 'enabled', string>>;
  readonly hiddenInput: string;
  readonly boxWrap: string;
  readonly boxInput: string;
  readonly checkIcon: Readonly<Record<'blue' | 'gray', string>>;
  readonly minusIcon: Readonly<Record<'blue' | 'gray', string>>;
  readonly optionText: string;
  readonly optionTextDisabled: string;
  readonly requiredMark: string;
  readonly hint: Readonly<Record<'options' | 'single' | 'switcher', string>>;
  readonly switch: Readonly<Record<'knobBase' | 'trackBase' | 'trackDisabled', string>>;
  readonly switchTrack: Readonly<Record<'blue' | 'gray', Readonly<Record<'on' | 'off', string>>>>;
  readonly switchKnob: Readonly<Record<'on' | 'off', string>>;
  readonly boxChecked: Readonly<Record<'blue' | 'gray', string>>;
  readonly justify: Readonly<Record<'start' | 'end' | 'space-between', string>>;
  readonly alignment: Readonly<Record<'start' | 'center' | 'end', string>>;
}

/**
 * @description Theme of the checkbox component.
 * @summary Written with `as const satisfies`: the `badge`, `switchTrack` and `switchKnob` maps
 * key on closed unions, so the compiler forces every member to be covered while the literal
 * class strings survive.
 * @const checkboxTheme
 * @type {ICheckboxTheme}
 * @memberOf module:lib/components/form-elements/checkbox/theme
 */
export const checkboxTheme = {
  readonlyGroup: 'space-y-1',
  readonlyLabel: 'text-sm font-medium text-gray-700 dark:text-gray-400',
  readonlyTextWrap: 'text-sm',
  badge: {
    on: 'inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-primary-100 text-primary-800 dark:bg-primary-900/30 dark:text-primary-300',
    off: 'inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300',
  },
  group: 'flex flex-col gap-1',
  optionsGroup: 'flex flex-col gap-2',
  inlineGroup: 'flex flex-row gap-2',
  boxLabel: {
    base: 'flex min-h-6 items-center group',
    disabled: `cursor-not-allowed ${DISABLED_TEXT_CLASSES}`,
    enabled: 'cursor-pointer',
  },
  switchLabel: {
    base: 'flex cursor-pointer select-none gap-3 text-sm font-medium',
    disabled: `cursor-not-allowed ${DISABLED_TEXT_CLASSES}`,
    enabled: 'text-gray-700 dark:text-gray-300',
  },
  hiddenInput:
    'peer sr-only focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-shade dark:focus-visible:outline-primary-tint',
  boxWrap: 'relative w-[calc(var(--dcf-control-height)*5/9)] h-[calc(var(--dcf-control-height)*5/9)] shrink-0 flex items-center justify-center',
  boxInput:
    'w-[calc(var(--dcf-control-height)*5/9)] h-[calc(var(--dcf-control-height)*5/9)] appearance-none cursor-pointer dark:border-gray-400 border border-gray-500 checked:border-transparent rounded-md disabled:cursor-not-allowed disabled:border-gray-300 dark:disabled:border-gray-700 disabled:checked:bg-gray-500! focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-shade dark:focus-visible:outline-primary-tint focus:ring-2',
  checkIcon: {
    blue: 'absolute pointer-events-none top-1/2 left-1/2 w-[calc(var(--dcf-control-height)/3)] h-[calc(var(--dcf-control-height)/3)] -translate-x-1/2 -translate-y-1/2 text-white',
    gray: 'absolute pointer-events-none top-1/2 left-1/2 w-[calc(var(--dcf-control-height)/3)] h-[calc(var(--dcf-control-height)/3)] -translate-x-1/2 -translate-y-1/2 text-white dark:text-gray-900',
  },
  minusIcon: {
    blue: 'absolute pointer-events-none top-1/2 left-1/2 w-[calc(var(--dcf-control-height)/3)] h-[calc(var(--dcf-control-height)/3)] -translate-x-1/2 -translate-y-1/2 text-white',
    gray: 'absolute pointer-events-none top-1/2 left-1/2 w-[calc(var(--dcf-control-height)/3)] h-[calc(var(--dcf-control-height)/3)] -translate-x-1/2 -translate-y-1/2 text-white dark:text-gray-900',
  },
  optionText: 'text-[length:calc(var(--dcf-control-height)*7/18)] font-medium text-gray-800 dark:text-gray-200',
  optionTextDisabled: DISABLED_TEXT_CLASSES,
  requiredMark: 'text-error-500 ml-0.5',
  hint: {
    options: 'text-xs text-gray-500 dark:text-gray-400',
    single: 'text-xs text-gray-500 dark:text-gray-400',
    switcher: 'text-xs text-gray-500 dark:text-gray-400',
  },
  switch: {
    trackBase:
      'block shrink-0 transition duration-150 ease-linear h-[calc(var(--dcf-control-height)*2/3)] w-[calc(var(--dcf-control-height)*11/9)] rounded-full peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary-shade dark:peer-focus-visible:outline-primary-tint',
    trackDisabled: 'bg-gray-100 pointer-events-none dark:bg-gray-800',
    knobBase:
      'absolute left-[calc(var(--dcf-control-height)/18)] top-[calc(var(--dcf-control-height)/18)] size-[calc(var(--dcf-control-height)*5/9)] rounded-full shadow-theme-sm duration-150 ease-linear transform',
  },
  switchTrack: {
    blue: {
      on: 'bg-primary-500 dark:bg-primary-400',
      off: 'bg-gray-500 dark:bg-gray-500',
    },
    gray: {
      on: 'bg-gray-800 dark:bg-gray-200',
      off: 'bg-gray-500 dark:bg-gray-500',
    },
  },
  switchKnob: {
    on: 'translate-x-full bg-white dark:bg-gray-900',
    off: 'translate-x-0 bg-white',
  },
  boxChecked: {
    blue: 'checked:bg-primary-500 focus:ring-primary-500/20',
    gray: 'checked:bg-gray-800 dark:checked:bg-gray-200 focus:ring-gray-500/20 dark:focus:ring-gray-400/20',
  },
  justify: {
    start: 'justify-start',
    end: 'justify-end',
    'space-between': 'justify-between',
  },
  alignment: {
    start: 'items-start',
    center: 'items-center',
    end: 'items-end',
  },
} as const satisfies ICheckboxTheme;
