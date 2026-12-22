/**
 * @module lib/directives/form-field/config
 * @description Configuration and contract types for {@link DcfFormFieldDirective}.
 * @summary Holds the form field class map consumed by {@link DcfFormFieldDirective}.
 */
import type { InputChangeEventDetail, SelectCustomEvent } from '@ionic/angular';
import type { InputInputEventDetail } from '@ionic/core';

export type { InputChangeEventDetail, InputInputEventDetail, SelectCustomEvent };

/**
 * @description Class map describing the visual contract of the shared form field.
 * @summary Every state entry carries the classes appended to the base string when the matching
 * input state is active; a class that changes between palettes carries its `dark:` counterpart in
 * the same string. The surface (background) belongs to the STATE entries, never to `base`: a
 * background in the base competes with the state entry in the same class list, and Tailwind's
 * emitted order then decides the winner — which made `disabled` render the enabled surface.
 * @property {string} base - Classes always applied to the form control, regardless of state.
 * @property {string} disabled - State classes appended when the control is disabled.
 * @property {string} error - State classes appended when the control is in the error state.
 * @property {string} success - State classes appended when the control is in the success state. Paints the default palette so success gives no colour change.
 * @property {string} default - State classes appended when no special state is active.
 * @interface IFormFieldTheme
 * @memberOf module:lib/directives/form-field/config
 */
export interface IFormFieldTheme {
  readonly base: string;
  readonly disabled: string;
  readonly error: string;
  readonly success: string;
  readonly default: string;
}

/**
 * @description Theme of the shared form field.
 * @summary Annotated with `IFormFieldTheme` (no slot needs literal key enforcement).
 * @const formFieldTheme
 * @type {IFormFieldTheme}
 * @memberOf module:lib/directives/form-field/config
 */
export const formFieldTheme: IFormFieldTheme = {
  base: 'w-full rounded-lg border appearance-none px-4 py-2.5 text-sm shadow-theme-xs placeholder:text-gray-500 focus:outline-hidden focus:ring-3 dark:text-white/90 dark:placeholder:text-white/50',
  disabled:
    'text-gray-500 border-gray-300 opacity-40 bg-gray-100 cursor-not-allowed dark:bg-gray-800 dark:text-gray-400 dark:border-gray-700',
  error:
    'bg-transparent border-error-500 focus:border-error-300 focus:ring-error-500/20 dark:bg-gray-900 dark:text-error-400 dark:border-error-500 dark:focus:border-error-800',
  success:
    'bg-transparent text-gray-800 border-gray-300 focus:border-primary-500 focus:ring-primary-500/20 dark:bg-gray-900 dark:border-gray-700 dark:text-white/90 dark:focus:border-primary-300',
  default:
    'bg-transparent text-gray-800 border-gray-300 focus:border-primary-500 focus:ring-primary-500/20 dark:bg-gray-900 dark:border-gray-700 dark:text-white/90 dark:focus:border-primary-300',
};
