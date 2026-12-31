/**
 * @module lib/components/fieldset/theme
 * @description Theme of the fieldset component.
 * @summary Holds the template class slots consumed by {@link DcfFieldsetComponent}: the
 * component shell and content card, the edit-branch header row, form area, reorderable item
 * list and action buttons, the not-unique alert, the max-items message area (with its pending
 * and reached palettes) and the read-mode loading and item blocks.
 */
import type { FormLayoutGap } from '../../shared/types';

/**
 * @description Class map describing the visual contract of the fieldset component.
 * @summary Every slot is a plain class string or a state record; the `component` slot carries
 * only the base shell class — the template appends the current CRUD operation separately.
 * @property {string} component - Outer shell of the edit branch; the template appends the
 * current operation (`create`/`update`/`read`/`delete`) as an extra class.
 * @property {string} content - Card content wrapper shared by both branches.
 * @property {string} headerRow - Header row holding the title column and the clear button.
 * @property {string} titleColumn - Title/description column of the header row.
 * @property {string} formArea - Wrapper of the active form page.
 * @property {Readonly<Record<FormLayoutGap, string>>} layoutRowGap - Row gap between wrapped fields
 * of the component's own layout grid, one entry per `gap` value: it follows the grid.scss gutter
 * (`default` also takes its 1200px step, `none` has no row gap). Never reaches a nested grid.
 * @property {string} fieldsList - Ionic list wrapping the reorderable items.
 * @property {string} itemCard - Reorderable item card; the `not-unique`, `updating`,
 * `cursor-grab` and `dcf-reorder-disabled` states are toggled separately.
 * @property {string} itemWrap - Full-width wrapper of one item's list row.
 * @property {string} dragHandle - Ordering icon beside an ordenable item.
 * @property {string} notUniqueContainer - Alert box of the duplicate-value message.
 * @property {string} notUniqueIcon - Alert icon inside the not-unique box.
 * @property {string} notUniqueText - Message text inside the not-unique box.
 * @property {Readonly<Record<'pending' | 'reached', string>>} maxMessage - Max-items message
 * palette: `pending` while below the limit, `reached` at the limit.
 * @property {string} maxMessageText - Text style of the max-items message span.
 * @property {string} maxMessageContainer - Wrapper of the max-items message.
 * @property {string} buttonsRow - Right-aligned row of the item action buttons.
 * @property {string} addButton - The add-item button.
 * @property {string} loadingContainer - Loading placeholder (`ngx-decaf-skeleton`) wrapper of the read branch.
 * @property {string} readItem - One read-only item block; the `dcf-accordion` state is
 * toggled separately.
 * @interface IFieldsetTheme
 * @memberOf module:lib/components/fieldset/theme
 */
export interface IFieldsetTheme {
  readonly component: string;
  readonly content: string;
  readonly headerRow: string;
  readonly titleColumn: string;
  readonly formArea: string;
  /** @description Row gap between wrapped fields of the own layout grid, per `gap` value. */
  readonly layoutRowGap: Readonly<Record<FormLayoutGap, string>>;
  readonly fieldsList: string;
  readonly itemCard: string;
  readonly itemWrap: string;
  readonly dragHandle: string;
  readonly notUniqueContainer: string;
  readonly notUniqueIcon: string;
  readonly notUniqueText: string;
  readonly maxMessage: Readonly<Record<'pending' | 'reached', string>>;
  readonly maxMessageText: string;
  readonly maxMessageContainer: string;
  readonly buttonsRow: string;
  readonly addButton: string;
  readonly loadingContainer: string;
  readonly readItem: string;
}

/**
 * @description Theme of the fieldset component.
 * @summary Written with `as const satisfies`: the `maxMessage` map keys on a closed union, so
 * the compiler forces every member to be covered while the literal class strings survive.
 * @const fieldsetTheme
 * @type {IFieldsetTheme}
 * @memberOf module:lib/components/fieldset/theme
 */
export const fieldsetTheme = {
  component: 'dcf-fieldset-component',
  content: 'dcf-fieldset-content',
  headerRow: 'flex items-start justify-between gap-2',
  titleColumn: 'min-w-0',
  formArea: 'pt-2',
  layoutRowGap: {
    default: 'gap-y-6 min-[1200px]:gap-y-8',
    small: 'gap-y-3',
    medium: 'gap-y-6',
    large: 'gap-y-8',
    none: '',
  },
  fieldsList: 'dcf-fields-list',
  itemCard:
    'dcf-fieldset-item-card rounded-lg border border-gray-200 bg-white pt-2 pb-2 pl-2 pr-2 shadow-theme-xs transition-[border-color,box-shadow] duration-150 dark:border-gray-700 dark:bg-gray-800',
  itemWrap: 'min-w-0 w-full',
  dragHandle: 'dcf-drag-handle mt-2 shrink-0 mr-2 text-gray-400 dark:text-gray-500',
  notUniqueContainer:
    'dcf-not-unique-container mt-3 flex items-start gap-2 rounded-lg border border-error-100 bg-error-50 p-3 text-sm text-error-600 dark:border-error-500/25 dark:bg-error-500/10 dark:text-error-400',
  notUniqueIcon: 'shrink-0',
  notUniqueText: 'text-sm',
  maxMessage: {
    pending: 'text-gray-600 dark:text-gray-300',
    reached: 'text-primary-600 dark:text-primary-400',
  },
  maxMessageText: 'text-sm',
  maxMessageContainer: 'dcf-max-message-container',
  buttonsRow: 'flex justify-end dcf-buttons-container',
  addButton: 'dcf-button-add',
  loadingContainer: 'dcf-loading-container',
  readItem: 'dcf-fieldset-read-item',
} as const satisfies IFieldsetTheme;
