/**
 * @module harness-ui/workflow/harness-block-inspector/theme
 * @description Tailwind class slots of the workflow block inspector.
 * @summary Holds the class strings rendered by {@link HarnessBlockInspector}. Every slot is a
 * plain Tailwind class string; a class that changes between palettes carries its `dark:`
 * counterpart in the same string, and every colour comes from the library palette. Gated slots
 * (`empty`, the routing rows, the execution fieldset and the kind-specific fields) render only
 * for the block kinds that own them.
 */

/**
 * @description Tailwind class slots rendered by the block inspector.
 * @summary Colors come from the palette (`gray-*`, `white`, `primary-*`, `error-*`); there is no
 * off-palette hex. Text-like controls carry the library focus pattern, and the destructive remove
 * button keeps the error palette in both palettes.
 * @property {string} root - Root column flow of the inspector.
 * @property {string} title - Inspector heading typography.
 * @property {string} empty - Empty-state line rendered with `role="status"`.
 * @property {string} field - One label/control column (also the kind row).
 * @property {string} kind - Uppercase block-kind token.
 * @property {string} id - Block id token next to the kind.
 * @property {string} input - Native text input/textarea/select surface, size and focus ring.
 * @property {string} label - Field label typography inside each `<label>`.
 * @property {string} routes - Routing summary list reset.
 * @property {string} route - One routing row.
 * @property {string} routeLabel - Routing row `<dt>` typography.
 * @property {string} routeValue - Routing row `<dd>` value, right aligned.
 * @property {string} routeCode - Monospace routing value token.
 * @property {string} exec - Execution & governance `<fieldset>` surface and rhythm.
 * @property {string} execLegend - Fieldset `<legend>` typography.
 * @property {string} execInput - Native execution field input surface, size and focus ring.
 * @property {string} remove - Destructive remove button surface, focus ring and hover.
 * @interface IHarnessBlockInspectorTheme
 * @memberOf module:harness-ui/workflow/harness-block-inspector/theme
 */
export interface IHarnessBlockInspectorTheme {
  readonly root: string;
  readonly title: string;
  readonly empty: string;
  readonly field: string;
  readonly kind: string;
  readonly id: string;
  readonly input: string;
  readonly label: string;
  readonly routes: string;
  readonly route: string;
  readonly routeLabel: string;
  readonly routeValue: string;
  readonly routeCode: string;
  readonly exec: string;
  readonly execLegend: string;
  readonly execInput: string;
  readonly remove: string;
}

/**
 * @description Tailwind classes consumed by the block inspector template.
 * @summary `as const satisfies` keeps the class strings literal while the compiler enforces that
 * every slot of {@link IHarnessBlockInspectorTheme} is covered. The
 * `dcf-harness-block-inspector__*` hook classes ride along with the slots as stable selectors.
 * @const harnessBlockInspectorTheme
 * @type {IHarnessBlockInspectorTheme}
 * @memberOf module:harness-ui/workflow/harness-block-inspector/theme
 */
export const harnessBlockInspectorTheme = {
  root: 'dcf-harness-block-inspector flex flex-col gap-2.5',
  title: 'dcf-harness-block-inspector__title m-0 text-[0.9375rem] font-[650] text-gray-900 dark:text-white',
  empty: 'dcf-harness-block-inspector__empty m-0 text-[0.8125rem] text-gray-500 dark:text-gray-400',
  field: 'dcf-harness-block-inspector__field flex flex-col gap-1 text-[0.8125rem]',
  kind: 'dcf-harness-block-inspector__kind text-[0.6875rem] tracking-[0.04em] text-gray-500 uppercase dark:text-gray-400',
  id: 'dcf-harness-block-inspector__id text-xs text-gray-500 dark:text-gray-400',
  input:
    'dcf-harness-block-inspector__input rounded-md border border-gray-300 bg-white px-2 py-1.5 text-gray-900 focus:border-primary-500 focus:ring-3 focus:ring-primary-500/20 focus:outline-hidden dark:border-gray-600 dark:bg-gray-900 dark:text-white dark:focus:border-primary-300',
  label: 'dcf-harness-block-inspector__label font-semibold',
  routes: 'dcf-harness-block-inspector__routes m-0 flex flex-col gap-1',
  route: 'dcf-harness-block-inspector__route flex items-baseline justify-between gap-2',
  routeLabel: 'dcf-harness-block-inspector__route-label text-xs text-gray-500 dark:text-gray-400',
  routeValue: 'dcf-harness-block-inspector__route-value m-0 text-right text-xs text-gray-900 dark:text-white',
  routeCode: 'dcf-harness-block-inspector__route-code font-mono text-[0.6875rem]',
  exec: 'dcf-harness-block-inspector__exec m-0 flex flex-col gap-1.5 rounded-md border border-gray-300 p-2.5 dark:border-gray-600',
  execLegend:
    'dcf-harness-block-inspector__exec-legend px-1 text-[0.6875rem] font-[650] tracking-[0.04em] text-gray-500 uppercase dark:text-gray-400',
  execInput:
    'dcf-harness-block-inspector__exec-input rounded-md border border-gray-300 bg-white px-2 py-1.5 text-gray-900 focus:border-primary-500 focus:ring-3 focus:ring-primary-500/20 focus:outline-hidden dark:border-gray-600 dark:bg-gray-900 dark:text-white dark:focus:border-primary-300',
  remove:
    'dcf-harness-block-inspector__remove self-start cursor-pointer rounded-md border border-error-600 bg-transparent px-2.5 py-1.5 text-error-600 hover:bg-error-50 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-error-500 dark:border-error-400 dark:text-error-400 dark:hover:bg-error-500/10 dark:focus-visible:outline-error-400',
} as const satisfies IHarnessBlockInspectorTheme;
