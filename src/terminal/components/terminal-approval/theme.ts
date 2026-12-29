/**
 * @module terminal/components/terminal-approval/theme
 * @description Theme of the terminal approval card.
 * @summary Layout and colour slots: font sizes and line heights come from the kit type tokens
 * (`text-sm`, `text-xs` — both derived from `--dcf-font-size`), set on every text slot so nothing is
 * inherited from outside the card; control heights still come from the kit components
 * (`ngx-decaf-button`, `ngx-decaf-select`, `ngx-decaf-input`, `ngx-decaf-icon`). Colours use the
 * same light/`dark:` token pairs as the kit themes; there are no hex values.
 */

import type { TerminalApprovalTone } from '../../types';

/**
 * @description Rows of the approval choice list.
 * @typedef TerminalApprovalRow
 * @memberOf module:terminal/components/terminal-approval/theme
 */
export type TerminalApprovalRow = 'allow' | 'always' | 'choices' | 'deny' | 'instead';

/**
 * @description Class slots rendered by the terminal approval card.
 * @property {string} root - Card root: bordered, no fill.
 * @property {string} title - Card title.
 * @property {string} status - Muted status line with its icon.
 * @property {string} block - Monospace block holding the command or tool details.
 * @property {string} blockLine - One wrapped line inside the block.
 * @property {string} blockMuted - Muted line inside the block (description, reason).
 * @property {string} prompt - Muted `$ ` prefix of the command.
 * @property {string} arguments - Scrollable arguments dump inside the block.
 * @property {string} options - Radio group column.
 * @property {string} option - One flat single-line row.
 * @property {string} optionSelected - Subtle highlight of the active row.
 * @property {string} number - Muted ordinal.
 * @property {string} optionLabel - Bold label.
 * @property {string} optionDescription - Inline muted description.
 * @property {string} select - Inline choice picker wrapper (positioning context of the panel).
 * @property {string} trigger - Choice picker trigger: icon, label and chevron.
 * @property {string} panel - Choice picker panel, opening upward.
 * @property {string} choiceItem - Choice picker item row layout.
 * @property {Record<TerminalApprovalTone, string>} tone - Text colour per choice tone.
 * @property {string} field - Borderless inline kit input of the free-text row.
 * @property {string} footer - Footer row: hint left, action right.
 * @property {string} hint - Muted hint with icon.
 * @property {string} actions - Right-aligned action row.
 * @interface ITerminalApprovalTheme
 * @memberOf module:terminal/components/terminal-approval/theme
 */
export interface ITerminalApprovalTheme {
  readonly root: string;
  readonly title: string;
  readonly status: string;
  readonly block: string;
  readonly blockLine: string;
  readonly blockMuted: string;
  readonly prompt: string;
  readonly arguments: string;
  readonly options: string;
  readonly option: string;
  readonly optionSelected: string;
  readonly number: string;
  readonly optionLabel: string;
  readonly optionDescription: string;
  readonly select: string;
  readonly trigger: string;
  readonly panel: string;
  readonly choiceItem: string;
  readonly tone: Readonly<Record<TerminalApprovalTone, string>>;
  readonly field: string;
  readonly footer: string;
  readonly hint: string;
  readonly actions: string;
}

/**
 * @description Theme of the terminal approval card.
 * @const terminalApprovalTheme
 * @type {ITerminalApprovalTheme}
 * @memberOf module:terminal/components/terminal-approval/theme
 */
export const terminalApprovalTheme = {
  root: 'terminal-approval flex flex-col gap-3 rounded-lg border border-gray-200 px-4 py-3 text-gray-900 dark:border-gray-700 dark:text-white',
  title: 'terminal-approval__title m-0 text-sm font-semibold text-gray-900 dark:text-white',
  status:
    'terminal-approval__status m-0 flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400',
  block:
    'terminal-approval__block flex flex-col gap-1 rounded-md border border-gray-200 bg-gray-50 px-3 py-2 font-mono text-gray-900 dark:border-gray-700 dark:bg-white/[0.03] dark:text-white',
  blockLine: 'terminal-approval__block-line m-0 wrap-anywhere whitespace-pre-wrap text-sm',
  blockMuted:
    'terminal-approval__block-muted m-0 wrap-anywhere text-sm text-gray-500 dark:text-gray-400',
  prompt: 'terminal-approval__prompt text-gray-500 dark:text-gray-400',
  arguments:
    'terminal-approval__arguments m-0 max-h-48 overflow-auto font-mono text-xs text-gray-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 dark:text-white dark:focus-visible:outline-primary-400',
  options: 'terminal-approval__options flex flex-col gap-0.5',
  option:
    'terminal-approval__option flex w-full min-w-0 cursor-pointer flex-wrap items-center gap-2 rounded-sm min-h-(--dcf-control-height) rounded-sm px-2 py-1 text-left text-gray-900 transition-colors hover:bg-gray-100 focus-visible:bg-primary-50 focus-within:bg-primary-50 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary-500 motion-reduce:transition-none dark:text-white dark:hover:bg-white/[0.05] dark:focus-visible:bg-primary-500/15 dark:focus-within:bg-primary-500/15 dark:focus-visible:outline-primary-400',
  optionSelected: 'bg-primary-50! dark:bg-primary-500/15!',
  number:
    'terminal-approval__number min-w-6 shrink-0 tabular-nums text-sm text-gray-500 dark:text-gray-400',
  optionLabel: 'terminal-approval__option-label shrink-0 text-sm font-semibold',
  optionDescription:
    'terminal-approval__option-description min-w-0 text-sm text-gray-500 dark:text-gray-400',
  select: 'terminal-approval__select relative inline-block min-w-0',
  trigger:
    'terminal-approval__trigger inline-flex cursor-pointer items-center gap-1.5 rounded-sm text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 dark:focus-visible:outline-primary-400',
  panel:
    'absolute z-40 left-0 bottom-full mb-1 min-w-max overflow-hidden rounded-xl border border-gray-200 bg-white shadow-lg dark:border-gray-700 dark:bg-gray-800',
  choiceItem: 'flex items-center gap-2',
  tone: {
    default: 'text-gray-900 dark:text-white',
    primary: 'text-primary-600 dark:text-primary-300',
    warning: 'text-warning-600 dark:text-warning-400',
    danger: 'text-error-600 dark:text-error-400',
  },
  field:
    'terminal-approval__field min-w-0 flex-1 [&_input]:border-0 [&_input]:bg-transparent! [&_input]:px-0 [&_input]:shadow-none [&_input]:ring-0 [&_input]:focus:ring-0 [&_input]:focus:border-0',
  footer: 'terminal-approval__footer flex flex-wrap items-center justify-between gap-2',
  hint: 'terminal-approval__hint m-0 flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400',
  actions: 'terminal-approval__actions flex flex-wrap justify-end gap-2',
} as const satisfies ITerminalApprovalTheme;
