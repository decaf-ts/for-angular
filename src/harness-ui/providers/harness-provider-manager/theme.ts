/**
 * @module harness-ui/providers/harness-provider-manager/theme
 * @description Tailwind class slots of the custom provider management surface.
 * @summary Holds the class strings rendered by
 * {@link HarnessProviderManagerComponent}. Every slot is a plain Tailwind class
 * string; a class that changes between palettes carries its `dark:` counterpart
 * in the same string, and every color comes from the library palette. The
 * `badge` and `test` slots are keyed by their rendered `data-state`, so each
 * state paints its own classes.
 */

/**
 * @description State keys of one provider row badge.
 * @summary `default` marks the current default provider, `enabled`/`disabled`
 * the provider switch, and `ok`/`missing` the stored-credential state.
 * @typedef HarnessProviderManagerBadgeState
 * @memberOf module:harness-ui/providers/harness-provider-manager/theme
 */
export type HarnessProviderManagerBadgeState = 'default' | 'enabled' | 'disabled' | 'ok' | 'missing';

/**
 * @description State keys of a provider connection-test result line.
 * @summary `ok` renders the secret-safe success line and `error` the failure or
 * timeout line.
 * @typedef HarnessProviderManagerTestState
 * @memberOf module:harness-ui/providers/harness-provider-manager/theme
 */
export type HarnessProviderManagerTestState = 'ok' | 'error';

/**
 * @description Tailwind class slots rendered by the custom provider manager.
 * @summary Colors come from the palette (`gray-*`, `white`, `primary-*`,
 * `success-*`, `error-*`); there is no off-palette hex. Text-like controls
 * carry the library focus pattern, and every state slot is a complete class
 * string so the template binds one theme slot per element state.
 * @property {string} root - Root column flow of the whole surface.
 * @property {string} header - Header row holding the heading and the add action.
 * @property {string} heading - Heading column with the hint underneath.
 * @property {string} title - Surface heading typography.
 * @property {string} hint - Surface hint typography.
 * @property {string} formTitle - Add/edit form heading typography.
 * @property {string} form - Form card surface, border and rhythm.
 * @property {string} field - One label/control/hint column.
 * @property {string} label - Field label typography.
 * @property {string} labelInline - Relaxed weight of a row's inline label.
 * @property {string} input - Text-like control surface, size and focus ring.
 * @property {string} inputInvalid - Complete control classes while the field carries a shown validation error.
 * @property {string} inputInline - Extra classes narrowing a row's inline select.
 * @property {string} textarea - Extra classes of the models textarea.
 * @property {string} fieldHint - Field hint typography.
 * @property {string} fieldError - Inline field error typography.
 * @property {string} error - Submit-error banner surface and text.
 * @property {string} success - Success banner surface and text.
 * @property {string} button - Neutral action button, including its focus ring.
 * @property {string} buttonPrimary - Extra classes of the primary save action.
 * @property {string} buttonDanger - Extra classes of a destructive action.
 * @property {string} buttonDisabled - Extra classes of a disabled in-flight action.
 * @property {string} toggle - Enabled switch label row.
 * @property {string} actions - Action row.
 * @property {string} empty - Empty-records notice surface.
 * @property {string} list - Provider row list reset.
 * @property {string} row - One provider row card.
 * @property {string} rowHeader - Row title, code and badges line.
 * @property {string} rowTitle - Row title typography.
 * @property {string} badges - Badge group row.
 * @property {Readonly<Record<HarnessProviderManagerBadgeState, string>>} badge - Complete badge classes per state.
 * @property {string} rowMeta - Row metadata typography.
 * @property {string} code - Monospace id/url/model token.
 * @property {string} rowActions - Row action group.
 * @property {string} defaultGroup - Inline default-model select and action group.
 * @property {Readonly<Record<HarnessProviderManagerTestState, string>>} test - Complete test-result classes per state.
 * @property {string} confirm - Removal confirmation panel surface and border.
 * @property {string} pinned - Pinned-session list typography.
 * @interface IHarnessProviderManagerTheme
 * @memberOf module:harness-ui/providers/harness-provider-manager/theme
 */
export interface IHarnessProviderManagerTheme {
  readonly root: string;
  readonly header: string;
  readonly heading: string;
  readonly title: string;
  readonly hint: string;
  readonly formTitle: string;
  readonly form: string;
  readonly field: string;
  readonly label: string;
  readonly labelInline: string;
  readonly input: string;
  readonly inputInvalid: string;
  readonly inputInline: string;
  readonly textarea: string;
  readonly fieldHint: string;
  readonly fieldError: string;
  readonly error: string;
  readonly success: string;
  readonly button: string;
  readonly buttonPrimary: string;
  readonly buttonDanger: string;
  readonly buttonDisabled: string;
  readonly toggle: string;
  readonly actions: string;
  readonly empty: string;
  readonly list: string;
  readonly row: string;
  readonly rowHeader: string;
  readonly rowTitle: string;
  readonly badges: string;
  readonly badge: Readonly<Record<HarnessProviderManagerBadgeState, string>>;
  readonly rowMeta: string;
  readonly code: string;
  readonly rowActions: string;
  readonly defaultGroup: string;
  readonly test: Readonly<Record<HarnessProviderManagerTestState, string>>;
  readonly confirm: string;
  readonly pinned: string;
}

/**
 * @description Theme of the custom provider management surface.
 * @summary `as const satisfies` keeps the class strings literal while the
 * compiler enforces that every slot of {@link IHarnessProviderManagerTheme} and
 * every badge/test state key is covered. The `hpm__*` hook classes ride along
 * with the slots as stable selectors for consumers and existing specs.
 * @const harnessProviderManagerTheme
 * @type {IHarnessProviderManagerTheme}
 * @memberOf module:harness-ui/providers/harness-provider-manager/theme
 */
export const harnessProviderManagerTheme = {
  root: 'hpm flex flex-col gap-3',
  header: 'hpm__header flex flex-wrap items-start justify-between gap-2',
  heading: 'hpm__heading flex flex-col gap-1',
  title: 'hpm__title m-0 text-[0.95rem] font-semibold text-gray-900 dark:text-white',
  hint: 'hpm__hint m-0 text-xs text-gray-500 dark:text-gray-400',
  formTitle: 'hpm__form-title m-0 text-[0.9rem] font-semibold text-gray-900 dark:text-white',
  form: 'hpm__form flex flex-col gap-3 rounded-lg border border-gray-200 bg-white p-3 dark:border-gray-700 dark:bg-white/[0.03]',
  field: 'hpm__field flex flex-col gap-1',
  label: 'hpm__label text-xs font-semibold text-gray-900 dark:text-white',
  labelInline: 'hpm__label--inline font-medium',
  input:
    'hpm__input min-h-9 w-full rounded-md border border-gray-300 bg-white px-2 text-sm text-gray-900 focus:border-primary-500 focus:ring-3 focus:ring-primary-500/20 focus:outline-hidden dark:border-gray-600 dark:bg-gray-900 dark:text-white dark:focus:border-primary-300',
  inputInvalid:
    'hpm__input hpm__input--invalid min-h-9 w-full rounded-md border border-error-500 bg-white px-2 text-sm text-gray-900 focus:border-error-500 focus:ring-3 focus:ring-error-500/20 focus:outline-hidden dark:border-error-400 dark:bg-gray-900 dark:text-white dark:focus:border-error-300',
  inputInline: 'hpm__input--inline w-auto min-w-32',
  textarea: 'hpm__textarea resize-y py-1',
  fieldHint: 'hpm__field-hint m-0 text-xs text-gray-500 dark:text-gray-400',
  fieldError: 'hpm__field-error m-0 text-xs text-error-600 dark:text-error-400',
  error:
    'hpm__error m-0 rounded-md bg-error-50 px-3 py-2 text-xs text-error-600 dark:bg-error-500/10 dark:text-error-400',
  success:
    'hpm__success m-0 rounded-md bg-success-50 px-3 py-2 text-[0.78rem] text-success-700 dark:bg-success-500/10 dark:text-success-400',
  button:
    'hpm__button min-h-8 cursor-pointer rounded-lg border border-gray-200 bg-white px-3 text-sm font-semibold text-gray-900 hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-primary-500 dark:border-gray-700 dark:bg-white/[0.03] dark:text-white dark:hover:bg-white/[0.06] dark:focus-visible:outline-primary-400',
  buttonPrimary:
    'hpm__button--primary bg-primary-50 text-primary-700 hover:bg-primary-100 dark:bg-primary-500/[0.12] dark:text-primary-400 dark:hover:bg-primary-500/20',
  buttonDanger:
    'hpm__button--danger text-error-600 hover:bg-error-50 dark:text-error-400 dark:hover:bg-error-500/10',
  buttonDisabled: 'hpm__button--disabled cursor-progress opacity-70',
  toggle: 'hpm__toggle inline-flex items-center gap-2 text-[0.8125rem] text-gray-900 dark:text-white',
  actions: 'hpm__actions inline-flex flex-wrap items-center gap-2',
  empty:
    'hpm__empty m-0 rounded-lg border border-dashed border-gray-300 p-3 text-[0.8125rem] text-gray-600 dark:border-gray-600 dark:text-gray-300',
  list: 'hpm__list m-0 flex list-none flex-col gap-2 p-0',
  row: 'hpm__row flex flex-col gap-2 rounded-lg border border-gray-200 bg-white p-3 dark:border-gray-700 dark:bg-white/[0.03]',
  rowHeader: 'hpm__row-header flex flex-wrap items-baseline gap-2',
  rowTitle: 'hpm__row-title m-0 text-sm font-semibold text-gray-900 dark:text-white',
  badges: 'hpm__badges inline-flex flex-wrap gap-1',
  badge: {
    default:
      'hpm__badge rounded-full border border-success-300 bg-success-50 px-2 py-0.5 text-[0.6875rem] font-semibold uppercase tracking-[0.04em] text-success-700 dark:border-success-500/40 dark:bg-success-500/10 dark:text-success-400',
    enabled:
      'hpm__badge rounded-full border border-gray-200 bg-gray-50 px-2 py-0.5 text-[0.6875rem] font-semibold uppercase tracking-[0.04em] text-gray-700 dark:border-gray-700 dark:bg-white/[0.04] dark:text-gray-300',
    disabled:
      'hpm__badge rounded-full border border-gray-200 bg-gray-50 px-2 py-0.5 text-[0.6875rem] font-semibold uppercase tracking-[0.04em] text-gray-500 dark:border-gray-700 dark:bg-white/[0.04] dark:text-gray-400',
    ok: 'hpm__badge rounded-full border border-success-300 bg-success-50 px-2 py-0.5 text-[0.6875rem] font-semibold uppercase tracking-[0.04em] text-success-700 dark:border-success-500/40 dark:bg-success-500/10 dark:text-success-400',
    missing:
      'hpm__badge rounded-full border border-gray-200 bg-gray-50 px-2 py-0.5 text-[0.6875rem] font-semibold uppercase tracking-[0.04em] text-gray-500 dark:border-gray-700 dark:bg-white/[0.04] dark:text-gray-400',
  },
  rowMeta: 'hpm__row-meta m-0 text-xs text-gray-500 dark:text-gray-400',
  code: 'hpm__code font-mono text-xs break-words',
  rowActions: 'hpm__row-actions flex flex-wrap items-center gap-2',
  defaultGroup: 'hpm__default inline-flex flex-wrap items-center gap-1',
  test: {
    ok: 'hpm__test m-0 text-xs font-semibold text-success-700 dark:text-success-400',
    error: 'hpm__test m-0 text-xs font-semibold text-error-600 dark:text-error-400',
  },
  confirm:
    'hpm__confirm flex flex-col gap-2 rounded-lg border border-error-500 bg-error-50 p-3 dark:border-error-500 dark:bg-error-500/10',
  pinned: 'hpm__pinned m-0 pl-[1.1rem] text-[0.8125rem] text-gray-900 dark:text-white',
} as const satisfies IHarnessProviderManagerTheme;
