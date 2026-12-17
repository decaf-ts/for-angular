/**
 * @module harness-ui/studio/harness-agent-editor/theme
 * @description Tailwind class slots of the harness agent profile editor.
 * @summary Holds the class strings rendered by {@link HarnessAgentEditor}. Every
 * slot is a plain Tailwind class string; a class that changes between palettes
 * carries its `dark:` counterpart in the same string, and every colour comes
 * from the library palette. `pillSuccess`, `scopeItemActive` and
 * `buttonPrimary` are complete class strings: they repeat their base slot
 * classes plus the modifier classes, so the template binds ONE slot per
 * element state.
 */

/**
 * @description Tailwind class slots rendered by the agent profile editor.
 * @summary Colours come from the palette (`gray-*`, `white`, `primary-*`,
 * `success-*`); there is no off-palette hex. Text-like controls carry the
 * library focus pattern, buttons keep their focus-visible outline, and the rows
 * and the grid stack below the `sm` breakpoint with responsive utilities.
 * @property {string} root - Root form column flow.
 * @property {string} header - Header row holding the avatar, heading and state pill.
 * @property {string} avatar - Round initials avatar of the profile.
 * @property {string} heading - Heading column with the title and revision line.
 * @property {string} title - Form title typography.
 * @property {string} revision - Model/revision line typography.
 * @property {string} spacer - Flexible spacer pushing the pill to the end.
 * @property {string} pill - Neutral draft state pill.
 * @property {string} pillSuccess - Published state pill; repeats the `pill` classes plus the success modifiers.
 * @property {string} grid - Panel grid, one column stacked and two from `sm` up.
 * @property {string} panel - One form panel surface, border and rhythm.
 * @property {string} panelSpan - Extra classes spanning a panel across the full grid width.
 * @property {string} plabel - Uppercase panel label typography.
 * @property {string} row - Two-field row inside a panel, stacked below `sm`.
 * @property {string} field - One label/control column.
 * @property {string} input - Text-like control surface, focus ring and dark counterpart.
 * @property {string} vars - Persona variable chip row.
 * @property {string} var - One persona variable chip.
 * @property {string} kv - Key/value line typography.
 * @property {string} kvValue - Value side of a key/value line.
 * @property {string} mono - Monospace value typography.
 * @property {string} toolList - Tool list reset and rhythm.
 * @property {string} toolRow - One tool row.
 * @property {string} toolDot - Enabled tool indicator dot.
 * @property {string} toggle - Decorative enabled switch with its white knob pseudo-element.
 * @property {string} muted - Muted hint line, used by the empty tool list.
 * @property {string} scope - Memory scope segmented surface.
 * @property {string} scopeItem - One inactive memory scope segment.
 * @property {string} scopeItemActive - Active memory scope segment; repeats the `scopeItem` classes plus the active modifiers.
 * @property {string} actions - Save/publish action row.
 * @property {string} button - Neutral action button, including its focus ring and disabled look.
 * @property {string} buttonPrimary - Primary save action; repeats the `button` classes plus the brand modifiers.
 * @interface IHarnessAgentEditorTheme
 * @memberOf module:harness-ui/studio/harness-agent-editor/theme
 */
export interface IHarnessAgentEditorTheme {
  readonly root: string;
  readonly header: string;
  readonly avatar: string;
  readonly heading: string;
  readonly title: string;
  readonly revision: string;
  readonly spacer: string;
  readonly pill: string;
  readonly pillSuccess: string;
  readonly grid: string;
  readonly panel: string;
  readonly panelSpan: string;
  readonly plabel: string;
  readonly row: string;
  readonly field: string;
  readonly input: string;
  readonly vars: string;
  readonly var: string;
  readonly kv: string;
  readonly kvValue: string;
  readonly mono: string;
  readonly toolList: string;
  readonly toolRow: string;
  readonly toolDot: string;
  readonly toggle: string;
  readonly muted: string;
  readonly scope: string;
  readonly scopeItem: string;
  readonly scopeItemActive: string;
  readonly actions: string;
  readonly button: string;
  readonly buttonPrimary: string;
}

/** @description Tailwind classes consumed by the agent editor template. @const harnessAgentEditorTheme @type {IHarnessAgentEditorTheme} */
export const harnessAgentEditorTheme = {
  root: 'dcf-harness-agent-editor flex flex-col gap-3',
  header: 'dcf-harness-agent-editor__header flex flex-wrap items-center gap-2.5',
  avatar:
    'dcf-harness-agent-editor__avatar grid h-[38px] w-[38px] flex-none place-items-center rounded-[10px] bg-primary-600 text-[0.85rem] font-bold text-white dark:bg-primary-500',
  heading: 'dcf-harness-agent-editor__heading flex min-w-0 flex-col gap-px',
  title: 'dcf-harness-agent-editor__title m-0 text-base font-bold text-gray-900 dark:text-white',
  revision: 'dcf-harness-agent-editor__revision text-[0.72rem] text-gray-500 dark:text-gray-400',
  spacer: 'dcf-harness-agent-editor__spacer flex-1',
  pill: 'dcf-harness-agent-editor__pill inline-flex h-5 items-center rounded-full bg-gray-100 px-2 text-[0.65rem] font-semibold text-gray-500 dark:bg-white/10 dark:text-gray-400',
  pillSuccess:
    'dcf-harness-agent-editor__pill dcf-harness-agent-editor__pill--success inline-flex h-5 items-center rounded-full bg-success-50 px-2 text-[0.65rem] font-semibold text-success-700 dark:bg-success-500/10 dark:text-success-400',
  grid: 'dcf-harness-agent-editor__grid grid grid-cols-1 gap-2.5 sm:grid-cols-2',
  panel:
    'dcf-harness-agent-editor__panel flex flex-col gap-1.5 rounded-xl border border-gray-200 bg-white px-3.5 py-3 dark:border-gray-700 dark:bg-white/[0.03]',
  panelSpan: 'dcf-harness-agent-editor__panel-span sm:col-span-2',
  plabel:
    'dcf-harness-agent-editor__plabel text-[0.625rem] font-bold tracking-[0.07em] text-gray-500 uppercase dark:text-gray-400',
  row: 'dcf-harness-agent-editor__row grid grid-cols-1 gap-2 sm:grid-cols-2',
  field: 'dcf-harness-agent-editor__field flex flex-col gap-1 text-[0.8125rem] text-gray-700 dark:text-gray-300',
  input:
    'dcf-harness-agent-editor__input min-h-8 rounded-lg border border-gray-300 bg-white px-2 py-1.5 font-[inherit] text-gray-900 focus:border-primary-500 focus:ring-3 focus:ring-primary-500/20 focus:outline-hidden dark:border-gray-600 dark:bg-gray-900 dark:text-white dark:focus:border-primary-300 dark:focus:ring-primary-300/20',
  vars: 'dcf-harness-agent-editor__vars mt-1.5 flex flex-wrap gap-1',
  var: 'dcf-harness-agent-editor__var rounded-[5px] border border-gray-300 px-1.5 py-px font-mono text-[0.62rem] text-gray-500 dark:border-gray-600 dark:text-gray-400',
  kv: 'dcf-harness-agent-editor__kv flex items-center justify-between gap-2 py-[3px] text-xs text-gray-500 dark:text-gray-400',
  kvValue: 'dcf-harness-agent-editor__kv-value font-semibold text-gray-900 dark:text-white',
  mono: 'dcf-harness-agent-editor__mono font-mono',
  toolList: 'dcf-harness-agent-editor__tool-list m-0 flex list-none flex-col gap-0.5 p-0',
  toolRow:
    'dcf-harness-agent-editor__tool-row flex items-center gap-2 py-1 text-xs text-gray-900 dark:text-white',
  toolDot:
    'dcf-harness-agent-editor__tool-dot grid h-4 w-4 place-items-center rounded-full bg-success-50 text-[0.55rem] text-success-700 dark:bg-success-500/10 dark:text-success-400',
  toggle:
    "dcf-harness-agent-editor__toggle relative h-[15px] w-[26px] flex-none rounded-full bg-primary-500 after:absolute after:top-0.5 after:right-0.5 after:h-[11px] after:w-[11px] after:rounded-full after:bg-white after:content-[''] dark:bg-primary-400",
  muted: 'dcf-harness-agent-editor__muted m-0 text-xs text-gray-500 dark:text-gray-400',
  scope: 'dcf-harness-agent-editor__scope flex rounded-lg bg-gray-100 p-0.5 dark:bg-white/10',
  scopeItem:
    'dcf-harness-agent-editor__scope-item flex-1 rounded-md px-[3px] py-1 text-center text-[0.65rem] text-gray-500 dark:text-gray-400',
  scopeItemActive:
    'dcf-harness-agent-editor__scope-item dcf-harness-agent-editor__scope-item--active flex-1 rounded-md bg-white px-[3px] py-1 text-center text-[0.65rem] font-semibold text-gray-900 dark:bg-white/15 dark:text-white',
  actions: 'dcf-harness-agent-editor__actions flex gap-2',
  button:
    'dcf-harness-agent-editor__button min-h-6 cursor-pointer rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-gray-900 hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-primary-500 disabled:cursor-not-allowed disabled:opacity-60 dark:border-gray-600 dark:bg-white/[0.04] dark:text-white dark:hover:bg-white/[0.08] dark:focus-visible:outline-primary-400',
  buttonPrimary:
    'dcf-harness-agent-editor__button dcf-harness-agent-editor__button--primary min-h-6 cursor-pointer rounded-lg border border-transparent bg-primary-500 px-3 py-1.5 text-white hover:bg-primary-600 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-primary-500 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-primary-400 dark:text-gray-900 dark:hover:bg-primary-300 dark:focus-visible:outline-primary-400',
} as const satisfies IHarnessAgentEditorTheme;
