/**
 * @module cron/components/cron-selector-field/theme
 * @description Theme definitions for the cron selector field component.
 * @summary Holds the {@link ICronSelectorFieldTheme} class-slot contract consumed by
 * {@link DcfCronSelectorFieldComponent}.
 */

/**
 * @description Theme contract for the {@link DcfCronSelectorFieldComponent} template class slots.
 * @summary Declares the Tailwind class strings of the field wrapper, the label/toggle header and
 * the builder body. All strings are plain Tailwind utilities so both palettes are covered by
 * their `dark:` counterparts.
 *
 * @interface ICronSelectorFieldTheme
 * @memberOf module:lib/components/cron-selector-field/theme
 */
export interface ICronSelectorFieldTheme {
  /**
   * @description Field wrapper base classes.
   * @summary Column layout and the `dcf-` hook class; the active operation and the caller classes
   * are appended at render time.
   */
  field: string;

  /**
   * @description Header row classes.
   * @summary Places the translated label and the enable/close toggle on opposite ends.
   */
  header: string;

  /**
   * @description Label classes.
   */
  label: string;

  /**
   * @description Extra label classes when the builder is not collapsable.
   * @summary Keeps the header height without the toggle button.
   */
  labelFixed: string;

  /**
   * @description Builder body classes.
   * @summary Bordered surface hosting the cron builder when the schedule is enabled.
   */
  body: string;

  /**
   * @description Required-mark classes.
   * @summary Asterisk appended to the label of required fields.
   */
  requiredMark: string;
}

/**
 * @description Concrete theme for {@link DcfCronSelectorFieldComponent}.
 * @summary Exhaustive class map consumed by the component template; kept in sync with the
 * {@link ICronSelectorFieldTheme} contract through `as const satisfies`.
 *
 * @const cronSelectorFieldTheme
 * @type {ICronSelectorFieldTheme}
 * @memberOf module:lib/components/cron-selector-field/theme
 */
export const cronSelectorFieldTheme = {
  field: 'dcf-cron-selector-field flex flex-col gap-2',
  header: 'flex items-center justify-between gap-3',
  label: 'text-sm font-medium text-gray-800 dark:text-gray-200',
  labelFixed: 'py-4',
  body: 'rounded-lg border border-gray-200 p-3 dark:border-gray-700',
  requiredMark: 'ml-0.5 text-error-500',
} as const satisfies ICronSelectorFieldTheme;
