/**
 * @module lib/components/form-elements/radio/theme
 * @description Theme of the radio component.
 * @summary Holds the template class slots consumed by {@link DcfRadioComponent}: the read-only
 * branch, the options-group appearance (group column, option labels, native input, radio
 * control and dot, each with per-size and per-state entries) and the single-box appearance,
 * plus the alternative `checkbox`/`switcher` control appearances (`mode*` slots), which reuse
 * the checkbox theme values instead of duplicating them.
 */
import { checkboxTheme } from '../checkbox/theme';

/**
 * @description Visual mode of a radio option's drawn control.
 * @summary `'default'` keeps the native radio circle and dot; `'checkbox'` renders the checkbox
 * box appearance (bordered box with the check mark); `'switcher'` renders the checkbox
 * toggle-switch appearance (track and sliding knob). The radio behavior (native radio input,
 * single choice, same events) never changes — only the drawn control does.
 * @typedef {'default' | 'checkbox' | 'switcher'} RadioMode
 * @memberOf module:lib/components/form-elements/radio/theme
 */
export type RadioMode = 'default' | 'checkbox' | 'switcher';

/**
 * @description Every valid {@link RadioMode} value.
 * @summary Used by the `mode` input transform to fall an unknown value back to `'default'`.
 * @const radioModes
 * @type {ReadonlyArray.<RadioMode>}
 * @memberOf module:lib/components/form-elements/radio/theme
 */
export const radioModes = ['default', 'checkbox', 'switcher'] as const;

/**
 * @description Class map describing the visual contract of the radio component.
 * @summary Every slot is a plain class string or a state record; records carrying a size entry
 * always apply `base` plus exactly one of `sm`/`md`, and state records resolve to one entry at
 * render time.
 * @property {string} readonlyGroup - Wrapper of the read-only rendering branch.
 * @property {string} readonlyText - Wrapper of the read-only selected value text.
 * @property {string} group - Column wrapper of the single-box branch.
 * @property {Readonly<Record<'base' | 'sm' | 'md', string>>} optionsGroup - Column wrappers of
 * the options branch (outer group and inner list); `base` is always applied and exactly one
 * size entry is appended.
 * @property {Readonly<Record<'base' | 'sm' | 'md' | 'disabled' | 'enabled', string>>} label -
 * Label row of the single-box appearance; `base` and one size entry are always applied and
 * exactly one state entry is appended.
 * @property {Readonly<Record<'base' | 'sm' | 'md' | 'disabled' | 'enabled', string>>} optionLabel -
 * Label row of each option in the options branch; `base` and one size entry are always applied
 * and exactly one state entry is appended.
 * @property {string} input - Visually hidden native radio input (also carries the
 * `radio-input` style hook).
 * @property {Readonly<Record<'base' | 'sm' | 'md' | 'disabled' | 'checked' | 'unchecked', string>>} control -
 * Drawn radio control; `base` and one size entry are always applied and exactly one state
 * entry is appended.
 * @property {Readonly<Record<'base' | 'sm' | 'md' | 'disabled' | 'enabled', string>>} dot -
 * Inner dot of the radio control; `base` and one size entry are always applied and exactly one
 * state entry is appended.
 * @property {string} requiredMark - Required asterisk appended to the label.
 * @property {Readonly<Record<'options' | 'single', string>>} hint - Helper/hint text classes
 * per rendering branch (the single branch carries its own margin).
 * @property {Readonly<Record<'blue' | 'gray', string>>} controlChecked - Checked control
 * palette per `color` input.
 * @property {Readonly<Record<'blue' | 'gray', string>>} dotEnabled - Enabled dot palette per
 * `color` input.
 * @property {Readonly<Record<'start' | 'end' | 'space-between', string>>} justify - Main-axis
 * distribution classes of a control row (ion-radio `justify`).
 * @property {Readonly<Record<'start' | 'center' | 'end', string>>} alignment - Cross-axis
 * alignment classes of a control row (ion-radio `alignment`).
 * @property {Readonly<Record<'checkbox' | 'switcher', string>>} modeInput - Native radio input
 * classes per non-default `mode` (`checkbox` reuses the checkbox box input; `switcher` the
 * checkbox hidden input). The default mode uses the `input` slot.
 * @property {Readonly<Record<'checkbox' | 'switcher', string>>} modeControl - Drawn control
 * wrapper classes per non-default `mode` (`checkbox` reuses the checkbox box wrapper;
 * `switcher` the checkbox track base plus `relative` for the knob).
 * @property {Readonly<Record<'blue' | 'gray', string>>} modeChecked - Checked palette of the
 * checkbox-mode box input per `color` input (reused from the checkbox theme).
 * @property {Readonly<Record<'blue' | 'gray', string>>} modeCheckIcon - Check glyph overlaid
 * on a checked checkbox-mode box, per `color` input (reused from the checkbox theme).
 * @property {Readonly<Record<'blue' | 'gray', Readonly<Record<'on' | 'off', string>>>>} modeSwitchTrack -
 * Switcher-mode track palette per `color` input and checked state (reused from the checkbox
 * theme).
 * @property {string} modeSwitchTrackDisabled - Disabled switcher-mode track (reused from the
 * checkbox theme).
 * @property {string} modeSwitchKnobBase - Base classes (position, size, shape, shadow) of the
 * switcher-mode knob (reused from the checkbox theme).
 * @property {Readonly<Record<'on' | 'off', string>>} modeSwitchKnob - Switcher-mode knob
 * position classes keyed by the checked state (reused from the checkbox theme).
 * @interface IRadioTheme
 * @memberOf module:lib/components/form-elements/radio/theme
 */
export interface IRadioTheme {
  readonly readonlyGroup: string;
  readonly readonlyText: string;
  readonly group: string;
  readonly optionsGroup: Readonly<Record<'base' | 'inline' | 'sm' | 'md', string>>;
  readonly label: Readonly<Record<'base' | 'sm' | 'md' | 'disabled' | 'enabled', string>>;
  readonly optionLabel: Readonly<Record<'base' | 'sm' | 'md' | 'disabled' | 'enabled', string>>;
  readonly input: string;
  readonly control: Readonly<Record<'base' | 'sm' | 'md' | 'disabled' | 'checked' | 'unchecked', string>>;
  readonly dot: Readonly<Record<'base' | 'sm' | 'md' | 'disabled' | 'enabled', string>>;
  readonly requiredMark: string;
  readonly hint: Readonly<Record<'options' | 'single', string>>;
  readonly controlChecked: Readonly<Record<'blue' | 'gray', string>>;
  readonly dotEnabled: Readonly<Record<'blue' | 'gray', string>>;
  readonly justify: Readonly<Record<'start' | 'end' | 'space-between', string>>;
  readonly alignment: Readonly<Record<'start' | 'center' | 'end', string>>;
  readonly modeInput: Readonly<Record<'checkbox' | 'switcher', string>>;
  readonly modeControl: Readonly<Record<'checkbox' | 'switcher', string>>;
  readonly modeChecked: Readonly<Record<'blue' | 'gray', string>>;
  readonly modeCheckIcon: Readonly<Record<'blue' | 'gray', string>>;
  readonly modeSwitchTrack: Readonly<Record<'blue' | 'gray', Readonly<Record<'on' | 'off', string>>>>;
  readonly modeSwitchTrackDisabled: string;
  readonly modeSwitchKnobBase: string;
  readonly modeSwitchKnob: Readonly<Record<'on' | 'off', string>>;
}

/**
 * @description Theme of the radio component.
 * @summary Written with `as const satisfies`: the `optionsGroup`, `label`, `optionLabel`,
 * `control`, `dot` and `hint` maps key on closed unions, so the compiler forces every member
 * to be covered while the literal class strings survive.
 * @const radioTheme
 * @type {IRadioTheme}
 * @memberOf module:lib/components/form-elements/radio/theme
 */
export const radioTheme = {
  readonlyGroup: 'space-y-1',
  readonlyText: 'text-sm text-gray-900 dark:text-gray-100 font-medium',
  group: 'flex flex-col gap-1',
  optionsGroup: {
    base: 'flex flex-col',
    inline: 'flex flex-row gap-2',
    sm: 'gap-1.5',
    md: 'gap-2',
  },
  label: {
    base: 'relative flex cursor-pointer select-none gap-3 font-medium',
    sm: 'text-[length:calc(var(--dcf-control-height)/3)]',
    md: 'text-[length:calc(var(--dcf-control-height)*7/18)]',
    disabled: 'text-gray-400 dark:text-gray-600 cursor-not-allowed',
    enabled: 'text-gray-700 dark:text-gray-400',
  },
  optionLabel: {
    base: 'relative flex cursor-pointer select-none gap-3 font-medium',
    sm: 'text-[length:calc(var(--dcf-control-height)/3)]',
    md: 'text-[length:calc(var(--dcf-control-height)*7/18)]',
    disabled: 'text-gray-400 dark:text-gray-600 cursor-not-allowed',
    enabled: 'text-gray-700 dark:text-gray-300',
  },
  input:
    'radio-input peer sr-only focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-shade dark:focus-visible:outline-primary-tint',
  control: {
    base: 'radio-control flex shrink-0 items-center justify-center rounded-full transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary-shade dark:peer-focus-visible:outline-primary-tint',
    sm: 'h-[calc(var(--dcf-control-height)*4/9)] w-[calc(var(--dcf-control-height)*4/9)] border',
    md: 'h-[calc(var(--dcf-control-height)*5/9)] w-[calc(var(--dcf-control-height)*5/9)] border-2',
    disabled: 'border-gray-200 bg-gray-100 dark:border-gray-700 dark:bg-gray-800',
    checked: 'border-primary-500 ring-3 ring-primary-500/20',
    unchecked: 'border-gray-300 bg-transparent dark:border-gray-700 hover:ring-3 hover:ring-primary-500/20',
  },
  dot: {
    base: 'radio-dot rounded-full',
    sm: 'h-[calc(var(--dcf-control-height)/6)] w-[calc(var(--dcf-control-height)/6)]',
    md: 'h-[calc(var(--dcf-control-height)*5/18)] w-[calc(var(--dcf-control-height)*5/18)]',
    disabled: 'bg-gray-400 dark:bg-gray-600',
    enabled: 'bg-primary-500',
  },
  requiredMark: 'text-error-500 ml-0.5',
  hint: {
    options: 'text-xs text-gray-500 dark:text-gray-400',
    single: 'text-xs text-gray-500 dark:text-gray-400',
  },
  controlChecked: {
    blue: 'border-primary-500 ring-3 ring-primary-500/20',
    gray: 'border-gray-800 dark:border-gray-200 ring-3 ring-gray-500/20 dark:ring-gray-400/20',
  },
  dotEnabled: {
    blue: 'bg-primary-500',
    gray: 'bg-gray-800 dark:bg-gray-200',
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
  modeInput: {
    checkbox: checkboxTheme.boxInput,
    switcher: checkboxTheme.hiddenInput,
  },
  modeControl: {
    checkbox: checkboxTheme.boxWrap,
    switcher: `${checkboxTheme.switch.trackBase} relative`,
  },
  modeChecked: checkboxTheme.boxChecked,
  modeCheckIcon: checkboxTheme.checkIcon,
  modeSwitchTrack: checkboxTheme.switchTrack,
  modeSwitchTrackDisabled: checkboxTheme.switch.trackDisabled,
  modeSwitchKnobBase: checkboxTheme.switch.knobBase,
  modeSwitchKnob: checkboxTheme.switchKnob,
} as const satisfies IRadioTheme;
