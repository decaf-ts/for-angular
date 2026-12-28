/**
 * @module lib/components/form-elements/multi-input/theme
 * @description Theme of the multi-input component.
 * @summary Holds the template class slots consumed by {@link DcfMultiInputComponent}: the
 * read-only branch, the reorderable row list and its rows, each row's bordered surface and
 * state palettes, the row drag handle, the row remove affordance, the action buttons row, the
 * max-items message area (with its pending and reached palettes) and the hint text.
 */
import { DISABLED_FIELD_CLASSES } from '../../../shared/constants';

/**
 * @description Row state palettes of the multi-input surface.
 * @summary Keyed by the resolved row state; exactly one entry is appended to `row` per row.
 * The success entry carries the default palette, so success gives no colour change.
 * @interface IMultiInputRowStates
 * @memberOf module:lib/components/form-elements/multi-input/theme
 */
export interface IMultiInputRowStates {
  readonly default: string;
  readonly disabled: string;
  readonly error: string;
  readonly success: string;
}

/**
 * @description Class map describing the visual contract of the multi-input component.
 * @summary Every slot is a plain Tailwind class string or a state record. The row surface
 * carries the border, height and state palette (the same visual contract as the text input
 * reference, with the focus ring moved to `focus-within` because the row also holds the action
 * icons), while `rowInput` is the borderless inner input that fills it.
 * @property {string} component - Outer shell of the component.
 * @property {string} rowsList - Wrapper of the reorderable row list.
 * @property {string} reorderGroup - Column layout and row gap of the `ion-reorder-group`.
 * @property {string} row - One editable row surface (input + remove + drag handle).
 * @property {IMultiInputRowStates} rowStates - State palettes appended to `row`.
 * @property {string} rowInput - Borderless inner input of one row.
 * @property {string} dragHandle - Ordering icon wrapper beside an ordenable row.
 * @property {string} dragHandleButton - Focusable reorder icon inside the drag handle.
 * @property {string} removeButton - Icon button that removes one row.
 * @property {string} buttonsRow - Right-aligned row holding the add button.
 * @property {string} addButton - The add-row button.
 * @property {Readonly<Record<'pending' | 'reached', string>>} maxMessage - Max-items message
 * palette: `pending` while below the limit, `reached` at the limit.
 * @property {string} maxMessageText - Text style of the max-items message span.
 * @property {string} maxMessageContainer - Wrapper of the max-items message.
 * @property {string} readonlyGroup - Wrapper of the read-only rendering branch.
 * @property {string} readonlyText - Wrapper of one read-only value line.
 * @property {string} hint - Helper/hint text classes below the rows.
 * @interface IMultiInputTheme
 * @memberOf module:lib/components/form-elements/multi-input/theme
 */
export interface IMultiInputTheme {
  readonly component: string;
  readonly rowsList: string;
  readonly reorderGroup: string;
  readonly row: string;
  readonly rowStates: IMultiInputRowStates;
  readonly rowInput: string;
  readonly dragHandle: string;
  readonly dragHandleButton: string;
  readonly removeButton: string;
  readonly buttonsRow: string;
  readonly addButton: string;
  readonly maxMessage: Readonly<Record<'pending' | 'reached', string>>;
  readonly maxMessageText: string;
  readonly maxMessageContainer: string;
  readonly readonlyGroup: string;
  readonly readonlyText: string;
  readonly hint: string;
}

/**
 * @description Theme of the multi-input component.
 * @summary Written with `as const satisfies`: the `maxMessage` and `rowStates` maps key on
 * closed unions, so the compiler forces every member to be covered while the literal class
 * strings survive. Shared strings (readonly group/text, hint, max message) carry the same
 * literals as the input-field and fieldset themes by design.
 * @const multiInputTheme
 * @type {IMultiInputTheme}
 * @memberOf module:lib/components/form-elements/multi-input/theme
 */
export const multiInputTheme = {
  component: 'dcf-multi-input-component',
  rowsList: 'pt-1',
  reorderGroup: 'flex flex-col gap-2',
  row: 'flex h-(--dcf-control-height) w-full items-center gap-1 rounded-lg border px-3 shadow-theme-xs transition focus-within:outline-hidden focus-within:ring-3',
  rowStates: {
    default:
      'bg-transparent text-gray-800 border-gray-300 focus-within:border-primary-500 focus-within:ring-primary-500/20 dark:bg-gray-900 dark:border-gray-700 dark:text-white/90 dark:focus-within:border-primary-300',
    disabled: DISABLED_FIELD_CLASSES,
    error:
      'bg-transparent border-error-500 focus-within:border-error-500 focus-within:ring-error-500/20 dark:bg-gray-900 dark:text-error-400 dark:border-error-500 dark:focus-within:border-error-400',
    success:
      'bg-transparent text-gray-800 border-gray-300 focus-within:border-primary-500 focus-within:ring-primary-500/20 dark:bg-gray-900 dark:border-gray-700 dark:text-white/90 dark:focus-within:border-primary-300',
  },
  rowInput:
    'h-full min-w-0 flex-1 appearance-none border-0 bg-transparent p-0 text-sm leading-5 outline-hidden placeholder:text-gray-500 disabled:cursor-not-allowed disabled:placeholder:text-gray-600! dark:placeholder:text-white/50 dark:disabled:placeholder:text-gray-400!',
  dragHandle: 'dcf-drag-handle shrink-0 cursor-grab text-gray-500 dark:text-gray-500',
  dragHandleButton:
    'rounded-md p-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-shade dark:focus-visible:outline-primary-tint',
  removeButton:
    'dcf-multi-input-remove shrink-0 rounded-md p-1.5 text-gray-400 hover:text-error-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-shade dark:text-gray-500 dark:hover:text-error-400 dark:focus-visible:outline-primary-tint',
  buttonsRow: 'flex justify-end pt-2 dcf-buttons-container',
  addButton: 'dcf-button-add',
  maxMessage: {
    pending: 'text-gray-600 dark:text-gray-300',
    reached: 'text-primary-600 dark:text-primary-400',
  },
  maxMessageText: 'text-sm',
  maxMessageContainer: 'dcf-max-message-container pt-1',
  readonlyGroup: 'space-y-1',
  readonlyText: 'text-sm text-gray-900 dark:text-gray-100 font-medium',
  hint: 'mt-1 text-xs text-gray-500 dark:text-gray-400',
} as const satisfies IMultiInputTheme;
