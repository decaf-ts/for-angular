/**
 * @module cron/components/cron-builder/theme
 * @description Theme and type definitions for the cron builder component.
 * @summary Holds the {@link ICronBuilderTheme} class-slot contract, the {@link CronFieldKey}
 * union, the default cron constants and the interval parsing helper used by
 * {@link DcfCronBuilderComponent}.
 */

/**
 * @description Raw cron field identifiers handled by the builder.
 * @summary The five standard cron fields in left-to-right order.
 *
 * @typedef CronFieldKey
 * @memberOf module:lib/components/cron-builder/theme
 */
export type CronFieldKey = 'minute' | 'hour' | 'day' | 'month' | 'weekday';

/**
 * @description Fallback cron expression used when no value is available.
 * @summary Daily at 09:00.
 */
export const DEFAULT_CRON = '0 9 * * *';

/**
 * @description Ordered list of the raw cron field identifiers.
 * @summary Index position matches the cron field position.
 */
export const CRON_FIELD_KEYS: CronFieldKey[] = ['minute', 'hour', 'day', 'month', 'weekday'];

/**
 * @description Default raw value of each cron field, derived from {@link DEFAULT_CRON}.
 * @summary Keyed by {@link CronFieldKey}.
 */
export const DEFAULT_FIELD_VALUES: Record<CronFieldKey, string> = CRON_FIELD_KEYS.reduce(
  (acc, key, index) => ({ ...acc, [key]: DEFAULT_CRON.split(' ')[index] }),
  {} as Record<CronFieldKey, string>
);

/**
 * @description Parses the numeric part of an interval field value.
 * @summary `*` has no numeric equivalent, so preset inputs fall back to `0` for it.
 *
 * @function parseIntervalValue
 * @memberOf module:lib/components/cron-builder/theme
 * @param {string} field - Raw field value such as `step / 5` or `9`.
 * @return {number} The numeric interval, or `0` when unparsable.
 */
export function parseIntervalValue(field: string): number {
  const numeric = Number(field.replace('*/', ''));
  return Number.isNaN(numeric) ? 0 : numeric;
}

/**
 * @description Theme contract for the {@link DcfCronBuilderComponent} template class slots.
 * @summary Declares every Tailwind class string the builder template consumes: the presets
 * section, the raw-fields grid, the result block and the accumulated schedules list. All strings
 * are plain Tailwind utilities so both palettes are covered by their `dark:` counterparts.
 *
 * @interface ICronBuilderTheme
 * @memberOf module:lib/components/cron-builder/theme
 */
export interface ICronBuilderTheme {
  /**
   * @description Root wrapper classes.
   * @summary Column layout applied to the builder content.
   */
  root: string;

  /**
   * @description Disabled root classes.
   * @summary Applied on top of the root when the builder is disabled but not read-only.
   */
  rootDisabled: string;

  /**
   * @description Read-only group classes.
   * @summary Muted surface rendering the label and the raw value when the operation is read-only.
   */
  readonlyGroup: string;

  /**
   * @description Read-only label classes.
   */
  readonlyLabel: string;

  /**
   * @description Read-only value classes.
   * @summary Monospace emphasis for the raw cron value.
   */
  readonlyCode: string;

  /**
   * @description Read-only description classes.
   * @summary Human-readable description shown under the read-only cron value.
   */
  readonlyDescription: string;

  /**
   * @description Presets section title classes.
   */
  presetsTitle: string;

  /**
   * @description Presets grid classes.
   */
  presetsGrid: string;

  /**
   * @description Preset card classes.
   * @summary Bordered card hosting one quick preset.
   */
  presetCard: string;

  /**
   * @description Compact preset card classes.
   * @summary Frameless card used by the compact intake-schedule layout.
   */
  presetCardCompact: string;

  /**
   * @description Inactive "Every" toggle classes.
   * @summary Clickable step-toggle label resting state.
   */
  everyToggle: string;

  /**
   * @description Active "Every" toggle classes.
   * @summary Primary-tinted state of the step-toggle label.
   */
  everyToggleActive: string;

  /**
   * @description Preset numeric input classes.
   */
  presetInput: string;

  /**
   * @description Stepper column classes.
   * @summary Vertical chevron stack beside a preset input.
   */
  stepper: string;

  /**
   * @description Stepper button classes.
   * @summary Hoverable chevron button resting state.
   */
  stepperButton: string;

  /**
   * @description Preset hint classes.
   * @summary Small caption under a preset control.
   */
  presetHint: string;

  /**
   * @description Raw-fields grid classes.
   */
  fieldsGrid: string;

  /**
   * @description Raw field label classes.
   */
  fieldLabel: string;

  /**
   * @description Raw field input classes.
   */
  fieldInput: string;

  /**
   * @description Result block classes.
   * @summary Surface rendering the current expression, the copy action and its description.
   */
  resultBlock: string;

  /**
   * @description Expression row classes.
   * @summary Inline layout for the expression code and the copy button.
   */
  expressionRow: string;

  /**
   * @description Expression code classes.
   */
  expressionCode: string;

  /**
   * @description Description paragraph classes.
   * @summary Human-readable schedule description rendered when describeCron is enabled.
   */
  description: string;

  /**
   * @description Accumulated list classes.
   */
  accumulatedList: string;

  /**
   * @description Accumulated row classes.
   * @summary Card-like row for one accumulated cron expression.
   */
  accumulatedRow: string;

  /**
   * @description Accumulated icon wrap classes.
   * @summary Circular primary-tinted badge holding the row clock icon.
   */
  accumulatedIconWrap: string;

  /**
   * @description Accumulated readable description classes.
   */
  accumulatedReadable: string;

  /**
   * @description Accumulated row controls classes.
   * @summary Right-aligned group holding the description and the remove button.
   */
  accumulatedControls: string;
}

/**
 * @description Concrete theme for {@link DcfCronBuilderComponent}.
 * @summary Exhaustive class map consumed by the component template; kept in sync with the
 * {@link ICronBuilderTheme} contract through `as const satisfies`.
 *
 * @const cronBuilderTheme
 * @type {ICronBuilderTheme}
 * @memberOf module:lib/components/cron-builder/theme
 */
export const cronBuilderTheme = {
  root: 'flex flex-col gap-4',
  rootDisabled: 'pointer-events-none opacity-50',
  readonlyGroup:
    'flex items-center justify-between gap-3 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 dark:border-gray-700 dark:bg-white/[0.03]',
  readonlyLabel: 'text-sm font-medium text-gray-800 dark:text-gray-200',
  readonlyCode: 'font-mono text-sm text-gray-600 dark:text-gray-400',
  readonlyDescription: 'text-sm text-gray-500 dark:text-gray-100',
  presetsTitle: 'text-sm font-semibold text-gray-800 dark:text-gray-200',
  presetsGrid: 'grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5',
  presetCard:
    'flex flex-col gap-2 rounded-lg border border-gray-200 bg-white p-3 shadow-theme-xs dark:border-gray-700 dark:bg-white/[0.03]',
  presetCardCompact: 'flex flex-col gap-2',
  everyToggle:
    'cursor-pointer select-none text-sm font-medium text-gray-500 hover:text-primary-600 dark:text-gray-400 dark:hover:text-primary-400',
  everyToggleActive: 'cursor-pointer select-none text-sm font-medium text-primary-600 dark:text-primary-400',
  presetInput:
    'w-full rounded-lg border border-gray-300 bg-white px-3 h-(--dcf-control-height) text-sm text-gray-800 focus:border-primary-500 focus:ring-primary focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200',
  stepper: 'flex flex-col justify-center gap-0.5',
  stepperButton:
    'flex h-[calc(var(--dcf-control-height)*4/9)] w-[calc(var(--dcf-control-height)*2/3)] cursor-pointer items-center justify-center rounded text-gray-500 hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-white/[0.06] dark:hover:text-gray-200',
  presetHint: 'text-xs text-gray-500 dark:text-gray-400',
  fieldsGrid: 'grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5',
  fieldLabel: 'text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400',
  fieldInput:
    'w-full rounded-lg border border-gray-300 bg-white px-3 h-(--dcf-control-height) font-mono text-sm text-gray-800 focus:border-primary-500 focus:ring-primary focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200',
  resultBlock:
    'flex flex-col gap-2 rounded-lg border border-gray-200 bg-gray-50 p-3 dark:border-gray-700 dark:bg-white/[0.03]',
  expressionRow: 'flex items-center justify-between gap-3',
  expressionCode: 'font-mono text-sm font-semibold text-gray-900 dark:text-white',
  description: 'text-sm text-gray-500 dark:text-gray-400',
  accumulatedList: 'flex flex-col gap-2',
  accumulatedRow:
    'flex flex-wrap items-center gap-3 rounded-lg border border-gray-200 bg-white p-3 shadow-theme-xs dark:border-gray-700 dark:bg-white/[0.03]',
  accumulatedIconWrap:
    'flex size-9 shrink-0 items-center justify-center rounded-full bg-primary-50 text-primary-500 dark:bg-primary-500/[0.12] dark:text-primary-400',
  accumulatedReadable: 'text-sm text-gray-500 dark:text-gray-400',
  accumulatedControls: 'ml-auto flex items-center gap-2',
} as const satisfies ICronBuilderTheme;
