/**
 * @module harness-ui/studio/harness-agent-test-bench/theme
 * @description Tailwind class slots of the agent test bench.
 * @summary Holds the class strings rendered by {@link HarnessAgentTestBench}. Every slot is a
 * plain Tailwind class string; a class that changes between palettes carries its `dark:`
 * counterpart in the same string, and every colour comes from the library palette. The
 * `bubbleSys`, `bubbleUser` and `bubbleAgent` slots repeat the `bubble` base classes plus their
 * own modifier classes, so one conversation bubble slot paints each speaker.
 */

/**
 * @description Tailwind class slots rendered by the agent test bench.
 * @summary Colors come from the palette (`gray-*`, `white`, `primary-*`, `error-*`); there is no
 * off-palette hex. The text-like input carries the library focus pattern, and the run button
 * keeps the solid primary fill in both palettes with a disabled cursor and reduced opacity.
 * @property {string} root - Root column flow of the dry-run panel.
 * @property {string} head - Header row holding the title and the dry-run pill.
 * @property {string} title - Panel title typography.
 * @property {string} pill - Trailing dry-run badge pushed to the row end.
 * @property {string} body - Scrollable conversation area with its fixed max height.
 * @property {string} bubble - Conversation bubble base classes shared by every speaker.
 * @property {string} bubbleSys - System sample bubble: base plus the muted system surface.
 * @property {string} bubbleUser - Typed user bubble: base plus the end-aligned user surface.
 * @property {string} bubbleAgent - Agent output bubble: base plus the brand-tinted surface.
 * @property {string} error - Failure alert line rendered with `role="alert"`.
 * @property {string} meta - Provider/model/cost/token meta line typography.
 * @property {string} foot - Prompt row with its top divider.
 * @property {string} input - Native prompt input surface, size and focus ring.
 * @property {string} button - Native run button fill, focus ring and disabled state.
 * @interface IHarnessAgentTestBenchTheme
 * @memberOf module:harness-ui/studio/harness-agent-test-bench/theme
 */
export interface IHarnessAgentTestBenchTheme {
  readonly root: string;
  readonly head: string;
  readonly title: string;
  readonly pill: string;
  readonly body: string;
  readonly bubble: string;
  readonly bubbleSys: string;
  readonly bubbleUser: string;
  readonly bubbleAgent: string;
  readonly error: string;
  readonly meta: string;
  readonly foot: string;
  readonly input: string;
  readonly button: string;
}

/**
 * @description Tailwind classes consumed by the agent test bench template.
 * @summary `as const satisfies` keeps the class strings literal while the compiler enforces that
 * every slot of {@link IHarnessAgentTestBenchTheme} is covered. The
 * `dcf-harness-agent-test-bench__*` hook classes ride along with the slots as stable selectors.
 * @const harnessAgentTestBenchTheme
 * @type {IHarnessAgentTestBenchTheme}
 * @memberOf module:harness-ui/studio/harness-agent-test-bench/theme
 */
export const harnessAgentTestBenchTheme = {
  root: 'dcf-harness-agent-test-bench flex min-h-0 flex-col gap-2',
  head: 'dcf-harness-agent-test-bench__head flex items-center gap-2',
  title: 'dcf-harness-agent-test-bench__title m-0 text-[0.9rem] font-bold text-gray-900 dark:text-white',
  pill: 'dcf-harness-agent-test-bench__pill ms-auto rounded-full border border-gray-300 px-[0.45rem] py-px text-[0.62rem] text-gray-500 dark:border-gray-600 dark:text-gray-400',
  body: 'dcf-harness-agent-test-bench__body flex max-h-72 flex-col gap-1.5 overflow-y-auto p-0.5',
  bubble:
    'dcf-harness-agent-test-bench__bubble m-0 rounded-[0.55rem] border border-gray-200 px-[0.6rem] py-[0.45rem] text-[0.7rem] leading-relaxed whitespace-pre-wrap dark:border-gray-700',
  bubbleSys:
    'dcf-harness-agent-test-bench__bubble dcf-harness-agent-test-bench__bubble--sys m-0 rounded-[0.55rem] border border-gray-200 bg-gray-50 px-[0.6rem] py-[0.45rem] text-[0.7rem] leading-relaxed whitespace-pre-wrap text-gray-500 dark:border-gray-700 dark:bg-white/[0.04] dark:text-gray-400',
  bubbleUser:
    'dcf-harness-agent-test-bench__bubble dcf-harness-agent-test-bench__bubble--user m-0 self-end rounded-[0.55rem] border border-gray-200 bg-gray-100 px-[0.6rem] py-[0.45rem] text-[0.7rem] leading-relaxed whitespace-pre-wrap text-gray-900 dark:border-gray-700 dark:bg-white/[0.08] dark:text-white',
  bubbleAgent:
    'dcf-harness-agent-test-bench__bubble dcf-harness-agent-test-bench__bubble--agent m-0 rounded-[0.55rem] border border-transparent bg-primary-50 px-[0.6rem] py-[0.45rem] text-[0.7rem] leading-relaxed whitespace-pre-wrap text-gray-900 dark:border-transparent dark:bg-primary-500/[0.12] dark:text-white',
  error: 'dcf-harness-agent-test-bench__error m-0 text-xs text-error-600 dark:text-error-400',
  meta: 'dcf-harness-agent-test-bench__meta m-0 text-[0.65rem] text-gray-500 dark:text-gray-400',
  foot: 'dcf-harness-agent-test-bench__foot flex items-center gap-1.5 border-t border-gray-200 pt-1.5 dark:border-gray-700',
  input:
    'dcf-harness-agent-test-bench__input min-w-0 flex-1 rounded-md border border-gray-300 bg-white px-2 py-1.5 text-gray-900 focus:border-primary-500 focus:ring-3 focus:ring-primary-500/20 focus:outline-hidden dark:border-gray-600 dark:bg-gray-900 dark:text-white dark:focus:border-primary-300',
  button:
    'dcf-harness-agent-test-bench__button flex-none cursor-pointer rounded-md border border-primary-500 bg-primary-500 px-3 py-1.5 text-white hover:bg-primary-600 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-primary-500 disabled:cursor-not-allowed disabled:opacity-60 dark:border-primary-400 dark:bg-primary-500 dark:hover:bg-primary-400 dark:focus-visible:outline-primary-400',
} as const satisfies IHarnessAgentTestBenchTheme;
