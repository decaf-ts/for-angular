/**
 * @module harness-ui/projects/harness-scoped-integrations/theme
 * @description Tailwind class slots of the scoped integration bindings panel.
 * @summary Holds the class strings rendered by {@link HarnessScopedIntegrationsComponent}.
 * Every slot is a plain Tailwind class string; a class that changes between palettes
 * carries its `dark:` counterpart in the same string, and every colour comes from the
 * library palette. The `sourceTone` map is keyed by every rendered effective source, so
 * each source badge paints its own tone.
 */
import type { BindingScopeType } from '../../api/types';

/**
 * @description Keys of the `sourceTone` map: the effective source of an integration row.
 * @summary `project` and `workspace` also name the direct override of that scope kind;
 * `organization` is the inherited organization binding and `unresolved` a row whose
 * effective lookup returned null.
 * @typedef {("project"|"workspace"|"organization"|"unresolved")} HarnessScopedIntegrationsSourceTone
 * @memberOf module:harness-ui/projects/harness-scoped-integrations/theme
 */
export type HarnessScopedIntegrationsSourceTone = BindingScopeType | 'unresolved';

/**
 * @description Tailwind class slots rendered by the scoped integration bindings panel.
 * @summary Colors come from the palette (`gray-*`, `white`, `primary-*`, `success-*`,
 * `warning-*`, `error-*`); there is no off-palette hex and no `color-mix` literal.
 * Text-like controls carry the library focus pattern, and the `sourceTone` map is a
 * complete class string per rendered effective source.
 * @property {string} root - Panel surface, border, padding and vertical rhythm.
 * @property {string} head - Header row holding the title block and the add action.
 * @property {string} title - Panel heading typography.
 * @property {string} subtitle - Muted panel subtitle with the AA-safe pairing.
 * @property {string} button - Solid primary action button, including its focus ring.
 * @property {string} link - Neutral inline action link, including its focus ring.
 * @property {string} form - Add/override form grid surface.
 * @property {string} field - One label/control column.
 * @property {string} input - Text-like control and select surface, size and focus ring.
 * @property {string} toggle - Enabled checkbox label row.
 * @property {string} formActions - Action row spanning the form grid.
 * @property {string} state - Loading/empty status line.
 * @property {string} error - Error banner and inline form error.
 * @property {string} list - Integration row list reset.
 * @property {string} row - One integration row card.
 * @property {string} rowMain - Row provider/description/source line.
 * @property {string} provider - Monospace provider typography.
 * @property {string} desc - Optional description tint.
 * @property {string} source - Source badge base (pill shape, border and typography).
 * @property {Readonly<Record<HarnessScopedIntegrationsSourceTone, string>>} sourceTone - Complete badge classes per effective source.
 * @property {string} rowMeta - Credential-used metadata line.
 * @property {string} inherited - Inherited binding list reset.
 * @property {string} label - Muted metadata label with the AA-safe pairing.
 * @property {string} rowActions - Row action group.
 * @property {string} confirm - Inline removal confirmation surface.
 * @property {string} confirmText - Removal confirmation question.
 * @property {string} mono - Monospace token typography.
 * @interface IHarnessScopedIntegrationsTheme
 * @memberOf module:harness-ui/projects/harness-scoped-integrations/theme
 */
export interface IHarnessScopedIntegrationsTheme {
  readonly root: string;
  readonly head: string;
  readonly title: string;
  readonly subtitle: string;
  readonly button: string;
  readonly link: string;
  readonly form: string;
  readonly field: string;
  readonly input: string;
  readonly toggle: string;
  readonly formActions: string;
  readonly state: string;
  readonly error: string;
  readonly list: string;
  readonly row: string;
  readonly rowMain: string;
  readonly provider: string;
  readonly desc: string;
  readonly source: string;
  readonly sourceTone: Readonly<Record<HarnessScopedIntegrationsSourceTone, string>>;
  readonly rowMeta: string;
  readonly inherited: string;
  readonly label: string;
  readonly rowActions: string;
  readonly confirm: string;
  readonly confirmText: string;
  readonly mono: string;
}

/** @description Tailwind classes consumed by the scoped integrations template. @const harnessScopedIntegrationsTheme @type {IHarnessScopedIntegrationsTheme} */
export const harnessScopedIntegrationsTheme = {
  root: 'dcf-harness-int-bindings flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-3 text-gray-900 dark:border-gray-700 dark:bg-white/[0.03] dark:text-white',
  head: 'dcf-harness-int-bindings__head flex flex-wrap items-start justify-between gap-2',
  title: 'dcf-harness-int-bindings__title m-0 text-[0.95rem] font-semibold',
  subtitle: 'dcf-harness-int-bindings__subtitle mt-0.5 text-[0.78rem] text-gray-500 dark:text-gray-400',
  button:
    'dcf-harness-int-bindings__button min-h-[34px] cursor-pointer rounded-md border border-gray-200 bg-primary-500 px-3 font-[inherit] text-white focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-primary-500 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-700 dark:bg-primary-500 dark:focus-visible:outline-primary-400',
  link: 'dcf-harness-int-bindings__link min-h-[30px] cursor-pointer rounded-lg border border-gray-200 bg-transparent px-2 font-[inherit] text-[0.8rem] text-primary-600 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-primary-500 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-700 dark:text-primary-400 dark:focus-visible:outline-primary-400',
  form: 'dcf-harness-int-bindings__form grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))] gap-2 rounded-md border border-gray-200 bg-gray-50 p-3 max-[480px]:grid-cols-1 dark:border-gray-700 dark:bg-white/[0.06]',
  field: 'dcf-harness-int-bindings__field flex flex-col gap-1 text-[0.8rem]',
  input:
    'dcf-harness-int-bindings__input min-h-[34px] rounded-md border border-gray-300 bg-white px-2 py-1.5 font-[inherit] text-gray-900 focus:border-primary-500 focus:ring-3 focus:ring-primary-500/20 focus:outline-hidden dark:border-gray-600 dark:bg-gray-900 dark:text-white dark:focus:border-primary-300',
  toggle: 'dcf-harness-int-bindings__toggle col-span-full flex items-center gap-1.5 text-[0.8rem]',
  formActions: 'dcf-harness-int-bindings__form-actions col-span-full flex gap-2',
  state: 'dcf-harness-int-bindings__state m-0 text-[0.85rem] text-gray-600 dark:text-gray-300',
  error: 'dcf-harness-int-bindings__error col-span-full m-0 text-[0.82rem] text-error-600 dark:text-error-400',
  list: 'dcf-harness-int-bindings__list m-0 flex list-none flex-col gap-2 p-0',
  row: 'dcf-harness-int-bindings__row flex flex-col gap-1.5 rounded-md border border-gray-200 p-2 dark:border-gray-700',
  rowMain: 'dcf-harness-int-bindings__row-main flex flex-wrap items-center gap-2',
  provider: 'dcf-harness-int-bindings__provider font-mono text-[0.85rem] font-semibold',
  desc: 'dcf-harness-int-bindings__desc text-[0.78rem] text-gray-600 dark:text-gray-300',
  source:
    'dcf-harness-int-bindings__source ms-auto inline-flex items-center rounded-full border border-gray-200 px-2 py-0.5 text-[0.72rem] font-semibold dark:border-gray-700',
  sourceTone: {
    project: 'bg-primary-50 text-primary-700 dark:bg-primary-500/[0.12] dark:text-primary-400',
    workspace: 'bg-success-50 text-success-700 dark:bg-success-500/10 dark:text-success-400',
    organization: 'bg-gray-100 text-gray-700 dark:bg-white/10 dark:text-gray-300',
    unresolved: 'bg-warning-50 text-warning-700 dark:bg-warning-500/10 dark:text-warning-400',
  },
  rowMeta: 'dcf-harness-int-bindings__row-meta flex flex-wrap gap-1.5 text-[0.78rem]',
  inherited: 'dcf-harness-int-bindings__inherited m-0 flex list-none flex-col gap-0.5 p-0',
  label: 'dcf-harness-int-bindings__label text-gray-500 dark:text-gray-400',
  rowActions: 'dcf-harness-int-bindings__row-actions flex flex-col gap-2',
  confirm:
    'dcf-harness-int-bindings__confirm flex flex-col gap-2 rounded-md border border-warning-500 bg-warning-50 p-2 dark:border-warning-400 dark:bg-warning-500/10',
  confirmText: 'dcf-harness-int-bindings__confirm-text m-0 text-[0.82rem]',
  mono: 'dcf-harness-int-bindings__mono font-mono',
} as const satisfies IHarnessScopedIntegrationsTheme;
