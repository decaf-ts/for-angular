/**
 * @module lib/components/form-elements/multi-select/theme
 * @description Theme of the multi-select component.
 * @summary Holds the template class slots consumed by {@link DcfMultiSelectComponent}; the
 * panel and option rows come from the select theme (`../select/theme`), never redeclared. The
 * chevron slot is local because the multi-select paints it as an inline sprite icon inside its
 * toggle button, not as the select's absolutely positioned overlay.
 */
import { selectTheme } from '../select/theme';
import { DISABLED_FIELD_CLASSES, DISABLED_TEXT_CLASSES } from '../../../shared/constants';

/**
 * @description Class map describing the visual contract of the multi-select component.
 * @summary Every slot is a plain Tailwind class string or a state record; the `trigger` state
 * entries are appended to `trigger.base` according to the disabled/error inputs.
 * @property {string} readonlyGroup - Wrapper of the read-only rendering branch.
 * @property {string} readonlyChipsRow - Chip row shown in the read-only branch.
 * @property {string} chipStatic - Read-only chip (no remove affordance); badge light primary
 * palette (owner direction 2026-12-11 — flagged: read-only chips previously gray).
 * @property {string} readonlyEmpty - Text shown when no value is selected in the read-only branch.
 * @property {string} row - Control row of each rendering branch.
 * @property {string} dropdownWrap - Positioning wrapper of the trigger and dropdown panel.
 * @property {string} triggerCol - Column wrapper holding the trigger and the dropdown panel.
 * @property {string} triggerWrap - Width/focus target appended to the trigger box: the box itself
 * is the `role="combobox"` element, because focus rings only paint on the element that receives
 * focus (`focus:` on a child never matches when its parent is the focused one).
 * @property {Readonly<Record<'base' | 'disabled' | 'error' | 'default', string>>} trigger - Trigger
 * box classes; `base` is always applied and exactly one state entry is appended.
 * @property {string} chipsWrap - Chip container inside the trigger box.
 * @property {string} chip - Selected-value chip rendered inside the trigger; badge light primary
 * palette (owner direction 2026-12-11).
 * @property {string} chipText - Text span of a selected-value chip.
 * @property {string} chipRemoveWrap - Wrapper aligning the chip remove affordance.
 * @property {string} chipRemove - Remove affordance of a chip; text steps of the same badge light
 * primary palette (primary-500/600 light, primary-300/200 dark) so the icon keeps the chip text's
 * proven 4.5:1 contrast over the chip background.
 * @property {string} chipRemoveIcon - Icon of the chip remove affordance.
 * @property {string} placeholder - Placeholder text shown when nothing is selected.
 * @property {string} placeholderDisabled - Text classes appended to the placeholder while the
 * control is disabled (the shared disabled text palette at 4.5:1).
 * @property {string} chevronWrap - Wrapper of the chevron toggle button.
 * @property {string} chevronButton - Chevron toggle button.
 * @property {string} chevron - Chevron icon classes; `chevronOpen` is appended when open.
 * @property {string} chevronOpen - Rotation applied to the chevron while the dropdown is open.
 * @property {string} dropdown - Options panel.
 * @property {string} dropdownInner - Inner list wrapper of the options panel.
 * @property {string} search - Wrapper of the panel search box, rendered above
 * {@link SELECT_SEARCH_THRESHOLD} options (same rule as the single select).
 * @property {string} searchInput - Search box input.
 * @property {string} empty - Row shown when the search matches no option.
 * @property {string} option - Option row classes.
 * @property {string} optionSelected - Accent classes appended to a selected option row.
 * @property {string} optionUnselected - Text classes appended to an unselected option row.
 * @property {string} optionCheck - Check icon of a selected option row.
 * @property {string} hint - Helper/hint text below the control.
 * @interface IMultiSelectTheme
 * @memberOf module:lib/components/form-elements/multi-select/theme
 */
export interface IMultiSelectTheme {
  readonly readonlyGroup: string;
  readonly readonlyChipsRow: string;
  readonly chipStatic: string;
  readonly readonlyEmpty: string;
  readonly row: string;
  readonly dropdownWrap: string;
  readonly triggerCol: string;
  readonly triggerWrap: string;
  readonly trigger: Readonly<Record<'base' | 'disabled' | 'error' | 'default', string>>;
  readonly chipsWrap: string;
  readonly chip: string;
  readonly chipText: string;
  readonly chipRemoveWrap: string;
  readonly chipRemove: string;
  readonly chipRemoveIcon: string;
  readonly placeholder: string;
  readonly placeholderDisabled: string;
  readonly chevronWrap: string;
  readonly chevronButton: string;
  readonly chevron: string;
  readonly chevronOpen: string;
  readonly dropdown: string;
  readonly dropdownInner: string;
  readonly search: string;
  readonly searchInput: string;
  readonly empty: string;
  readonly option: string;
  readonly optionSelected: string;
  readonly optionUnselected: string;
  readonly optionCheck: string;
  readonly hint: string;
}

/**
 * @description Theme of the multi-select component.
 * @summary Annotated with `IMultiSelectTheme` (no slot needs literal key enforcement).
 * @const multiSelectTheme
 * @type {IMultiSelectTheme}
 * @memberOf module:lib/components/form-elements/multi-select/theme
 */
export const multiSelectTheme: IMultiSelectTheme = {
  readonlyGroup: 'space-y-1',
  readonlyChipsRow: 'flex flex-wrap gap-1.5',
  chipStatic:
    'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary-50 text-primary-500 dark:bg-primary-500/15 dark:text-primary-300',
  readonlyEmpty: 'text-sm text-gray-500',
  row: 'w-full',
  dropdownWrap: 'relative z-20 inline-block w-full',
  triggerCol: 'relative flex flex-col items-center',
  triggerWrap: 'w-full',
  trigger: {
    base: 'mb-1 flex min-h-(--dcf-control-height) rounded-lg border py-0.5 pl-3 pr-3 text-sm shadow-theme-xs transition',
    disabled: DISABLED_FIELD_CLASSES,
    error:
      'border-error-500 focus:outline-hidden focus:border-error-500 focus:ring-3 focus:ring-error-500/20 dark:bg-gray-900 dark:border-error-500 dark:focus:border-error-400',
    default:
      'border-gray-300 bg-transparent cursor-pointer focus:outline-hidden focus:border-primary-500 focus:ring-3 focus:ring-primary-500/20 dark:border-gray-700 dark:bg-gray-900 dark:focus:border-primary-300',
  },
  chipsWrap: 'flex flex-wrap flex-auto items-center gap-1.5',
  chip: 'group flex min-h-[calc(var(--dcf-control-height)*5/9)] items-center justify-center rounded-md bg-primary-50 py-0.5 pl-2 pr-1 text-xs text-primary-500 dark:bg-primary-500/15 dark:text-primary-300',
  chipText: 'flex-initial max-w-full',
  chipRemoveWrap: 'flex flex-row-reverse flex-auto',
  chipRemove:
    'inline-flex items-center justify-center pl-1.5 text-primary-500 cursor-pointer hover:text-primary-600 dark:text-primary-300 dark:hover:text-primary-200 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-shade dark:focus-visible:outline-primary-tint',
  chipRemoveIcon: 'text-xs leading-none',
  placeholder: 'flex items-center text-sm text-gray-500 dark:text-white/50 select-none',
  placeholderDisabled: DISABLED_TEXT_CLASSES,
  chevronWrap: 'flex items-center pl-1 w-[calc(var(--dcf-control-height)*7/9)]',
  chevronButton:
    'flex h-[max(1.5rem,calc(var(--dcf-control-height)*2/3))] w-[max(1.5rem,calc(var(--dcf-control-height)*2/3))] items-center justify-center rounded-md text-primary-shade cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-shade dark:text-primary-tint dark:focus-visible:outline-primary-tint',
  chevron: 'text-base text-primary-shade dark:text-primary-tint transition-transform motion-reduce:transition-none',
  chevronOpen: selectTheme.chevronOpen,
  dropdown: `${selectTheme.dropdown} overflow-y-auto max-h-60`,
  dropdownInner: 'flex flex-col py-1',
  search: selectTheme.search,
  searchInput: selectTheme.searchInput,
  empty: selectTheme.empty,
  option: selectTheme.option,
  optionSelected: selectTheme.optionSelected,
  optionUnselected: selectTheme.optionUnselected,
  optionCheck: selectTheme.optionCheck,
  hint: selectTheme.hint,
};
