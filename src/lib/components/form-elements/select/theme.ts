/**
 * @module lib/components/form-elements/select/theme
 * @description Theme of the select component.
 * @summary Holds the template class slots consumed by {@link DcfSelectComponent}; the trigger
 * box borrows the shared `formFieldTheme` (see `lib/directives/form-field/config`) and the panel,
 * option and chevron slots are reused by {@link DcfMultiSelectComponent}.
 */
import { DISABLED_TEXT_CLASSES } from '../../../shared/constants';

/**
 * @description Number of options above which the select panel renders its search box.
 * @summary The search box appears only when the option count is strictly greater than this value.
 * @const SELECT_SEARCH_THRESHOLD
 * @type {number}
 * @memberOf module:lib/components/form-elements/select/theme
 */
export const SELECT_SEARCH_THRESHOLD = 6;

/**
 * @description Class map describing the visual contract of the select component.
 * @summary Every slot is a plain Tailwind class string; a class that changes between palettes
 * carries its `dark:` counterpart in the same string.
 * @property {string} readonlyGroup - Wrapper of the read-only rendering branch.
 * @property {string} readonlyText - Selected-value text shown in the read-only branch.
 * @property {string} formRow - Control row when the select participates in a reactive FormGroup.
 * @property {string} row - Control row for the standalone (no FormGroup) rendering.
 * @property {string} combo - Positioning wrapper of the trigger, the clear button and the panel. It takes the caller's layout classes and never paints a box: it neutralizes border, padding, background, shadow and ring so a bordered `className` only draws on the trigger.
 * @property {string} comboOpen - Stacking raise appended to `combo` while the panel is open.
 * @property {string} trigger - Layout classes appended to the form-field classes of the trigger.
 * @property {string} triggerClearable - Start padding appended to the trigger while the clear button shows: the strip width plus 0.75rem, so the value never overlaps the button.
 * @property {string} ionicTrigger - Classes of the `ion-select` trigger of the Ionic branch: the `dcf-select` marker read by the stylesheet overrides and `focus-within:outline-hidden`. Keyboard focus lands on a button inside the element's shadow root, so the host reacts on `focus-within`; like the text field it shows one indicator (border colour and 3px ring from `ionic.scss`) and a transparent outline for forced-colors mode.
 * @property {string} triggerText - Selected label inside the trigger.
 * @property {string} placeholder - Placeholder text inside the trigger.
 * @property {string} chevronOpen - Rotation applied to the chevron while the panel is open.
 * @property {string} chevronIcon - Classes of the select's `ngx-decaf-icon` chevron. Its `z-10` keeps it above the `ion-select` host, which Ionic paints as a positioned element with `z-index: 2`: without it the opaque ion surface covers the chevron in dark mode.
 * @property {string} dropdown - Options panel; callers append their own scrolling rules.
 * @property {string} dropdownGap - Offset between the trigger and the panel of the select.
 * @property {string} search - Wrapper of the search box.
 * @property {string} searchInput - Search box input.
 * @property {string} list - Scrollable option list (max height with vertical scroll).
 * @property {string} empty - Row shown when the search matches no option.
 * @property {string} option - Option row classes.
 * @property {string} optionActive - Highlight of the keyboard-active option row.
 * @property {string} optionDisabled - Classes appended to a disabled option row.
 * @property {string} optionSelected - Accent classes appended to a selected option row; the dark text uses primary-300, the lowest primary step that keeps 4.5:1 over the hovered and keyboard-active gray-800 row.
 * @property {string} optionUnselected - Text classes appended to an unselected option row.
 * @property {string} optionCheck - Check icon of a selected option row (font glyph classes, kept for the multi-select).
 * @property {string} optionCheckIcon - Classes of the select's `ngx-decaf-icon` check on a selected option row.
 * @property {string} clearButton - Clear action: a full-height strip at the START of the control with a 1px divider (field border color, light and dark); width is a fraction of `--dcf-control-height` with a 2rem floor.
 * @property {string} clearIcon - Icon inside the clear action button.
 * @property {string} hint - Helper/hint text below the control.
 * @interface ISelectTheme
 * @memberOf module:lib/components/form-elements/select/theme
 */
export interface ISelectTheme {
  readonly readonlyGroup: string;
  readonly readonlyText: string;
  readonly formRow: string;
  readonly row: string;
  readonly combo: string;
  readonly comboOpen: string;
  readonly trigger: string;
  readonly triggerClearable: string;
  readonly ionicTrigger: string;
  readonly triggerText: string;
  readonly placeholder: string;
  readonly chevronOpen: string;
  readonly chevronIcon: string;
  readonly dropdown: string;
  readonly dropdownGap: string;
  readonly search: string;
  readonly searchInput: string;
  readonly list: string;
  readonly empty: string;
  readonly option: string;
  readonly optionActive: string;
  readonly optionDisabled: string;
  readonly optionSelected: string;
  readonly optionUnselected: string;
  readonly optionCheck: string;
  readonly optionCheckIcon: string;
  readonly clearButton: string;
  readonly clearIcon: string;
  readonly hint: string;
}

/**
 * @description Theme of the select component.
 * @summary Annotated with `ISelectTheme` (no slot needs literal key enforcement).
 * @const selectTheme
 * @type {ISelectTheme}
 * @memberOf module:lib/components/form-elements/select/theme
 */
export const selectTheme: ISelectTheme = {
  readonlyGroup: 'space-y-1',
  readonlyText: 'text-sm text-gray-900 dark:text-gray-100 font-medium',
  formRow: 'relative flex flex-col',
  row: 'relative',
  combo: 'relative z-20 w-full cursor-pointer border-0! bg-transparent! p-0! shadow-none! ring-0!',
  comboOpen: 'z-30',
  trigger:
    'relative flex min-h-(--dcf-control-height) py-0! items-center justify-between gap-2 pr-10 text-left forced-colors:border-[ButtonText] forced-colors:text-[ButtonText]',
  triggerClearable: 'pl-[calc(max(2rem,calc(var(--dcf-control-height)*8/9))+0.75rem)]',
  ionicTrigger: 'dcf-select focus-within:outline-hidden',
  triggerText: 'min-w-0 flex-1 truncate',
  placeholder: 'min-w-0 flex-1 truncate text-gray-500 dark:text-white/50 select-none',
  chevronOpen: 'rotate-180',
  chevronIcon:
    'pointer-events-none absolute right-3 top-1/2 z-10 inline-flex shrink-0 -translate-y-1/2 text-primary-shade dark:text-primary-tint transition-transform motion-reduce:transition-none',
  dropdown:
    'absolute left-0 z-40 w-max min-w-full max-w-[calc(100vw-1rem)] bg-white rounded-lg shadow-lg border border-gray-200 top-full dark:bg-gray-900 dark:border-gray-700 forced-colors:border-[CanvasText]',
  dropdownGap: 'mt-1',
  search: 'border-b border-gray-200 p-2 dark:border-gray-700',
  searchInput:
    'min-h-[calc(var(--dcf-control-height)*8/9)] w-full rounded-md border border-gray-300 bg-transparent px-3 py-1.5 text-[length:calc(var(--dcf-control-height)*7/18)] text-gray-800 placeholder:text-gray-500 focus:outline-hidden focus:ring-3 focus:border-primary-500 focus:ring-primary-500/20 dark:border-gray-700 dark:text-white/90 dark:placeholder:text-white/50 dark:focus:border-primary-300',
  list: 'flex max-h-60 flex-col overflow-y-auto py-1',
  empty: 'cursor-default px-3 py-2 text-sm text-gray-500 dark:text-gray-400',
  option:
    'min-h-(--dcf-control-height) w-full cursor-pointer px-3 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors flex items-center justify-between',
  optionActive: 'bg-gray-100 dark:bg-gray-800 forced-colors:bg-[Highlight] forced-colors:text-[HighlightText]',
  optionDisabled: `cursor-not-allowed ${DISABLED_TEXT_CLASSES}`,
  optionSelected:
    'bg-primary-50 text-primary-600 dark:bg-primary-900/20 dark:text-primary-300 forced-colors:text-[HighlightText]',
  optionUnselected: 'text-gray-800 dark:text-white/90',
  optionCheck: 'ti ti-check text-primary-500 text-sm',
  optionCheckIcon: 'inline-flex text-primary-500 dark:text-primary-400',
  clearButton:
    'absolute inset-y-px left-px z-10 inline-flex w-[max(2rem,calc(var(--dcf-control-height)*8/9))] cursor-pointer items-center justify-center rounded-l-[calc(0.5rem-1px)] border-r border-gray-300 p-0 text-primary-shade hover:text-primary focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary-shade dark:border-gray-700 dark:text-primary-tint dark:hover:text-primary-tint dark:focus-visible:outline-primary-tint',
  clearIcon: 'inline-flex leading-none',
  hint: 'mt-1 text-xs text-gray-500 dark:text-gray-400',
};
