/**
 * @module lib/components/form-elements/multi-input/theme
 * @description Theme of the multi-input component.
 * @summary Holds the template class slots consumed by {@link DcfMultiInputComponent}: the
 * read-only branch, the reorderable row list and its rows, the row drag handle, the row
 * remove affordance, the action buttons row, the max-items message area (with its pending
 * and reached palettes) and the hint text.
 */

/**
 * @description Class map describing the visual contract of the multi-input component.
 * @summary Every slot is a plain Tailwind class string or a state record; the row input
 * styling itself comes from the component's `elementClass` (same visual contract as
 * {@link DcfInputFieldComponent}).
 * @property {string} component - Outer shell of the component.
 * @property {string} rowsList - Wrapper of the reorderable row list.
 * @property {string} row - One editable row (input + remove + drag handle).
 * @property {string} dragHandle - Ordering icon beside an ordenable row.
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
 * @property {Readonly<Record<'error' | 'neutral', string>>} hintState - Hint palette keyed by
 * the field error state.
 * @interface IMultiInputTheme
 * @memberOf module:lib/components/form-elements/multi-input/theme
 */
export interface IMultiInputTheme {
  readonly component: string;
  readonly rowsList: string;
  readonly row: string;
  readonly dragHandle: string;
  readonly removeButton: string;
  readonly buttonsRow: string;
  readonly addButton: string;
  readonly maxMessage: Readonly<Record<'pending' | 'reached', string>>;
  readonly maxMessageText: string;
  readonly maxMessageContainer: string;
  readonly readonlyGroup: string;
  readonly readonlyText: string;
  readonly hint: string;
  readonly hintState: Readonly<Record<'error' | 'neutral', string>>;
}

/**
 * @description Theme of the multi-input component.
 * @summary Written with `as const satisfies`: the `maxMessage` and `hintState` maps key on
 * closed unions, so the compiler forces every member to be covered while the literal class
 * strings survive. Shared strings (readonly group/text, hint, max message) carry the same
 * literals as the input-field and fieldset themes by design.
 * @const multiInputTheme
 * @type {IMultiInputTheme}
 * @memberOf module:lib/components/form-elements/multi-input/theme
 */
export const multiInputTheme = {
  component: 'dcf-multi-input-component',
  rowsList: 'dcf-multi-input-rows space-y-2 pt-1',
  row: 'flex items-center gap-2',
  dragHandle: 'dcf-drag-handle shrink-0 cursor-grab text-gray-400 dark:text-gray-500',
  removeButton: 'dcf-multi-input-remove shrink-0 text-gray-400 hover:text-error-500 dark:text-gray-500 dark:hover:text-error-400',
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
  hintState: {
    error: 'text-error-500 dark:text-error-400',
    neutral: '',
  },
} as const satisfies IMultiInputTheme;
