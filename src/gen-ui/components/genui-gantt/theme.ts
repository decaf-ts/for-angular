/**
 * @module gen-ui/components/genui-gantt/theme
 * @description Theme of the GenUI gantt renderer.
 * @summary Holds the class slots rendered by {@link GenuiGanttComponent}. The
 * slot values are the entry's published class hooks, kept byte for byte because
 * the gen-ui wiring spec, the story `play` functions and consumers query them.
 * Colors are not carried here: the component stylesheet resolves them through
 * the `--dsl-g-*` → `--dsw-alias-*` → `--decaf-*` → `--dcf-color-*` token chain
 * and compiles the `_genui-palette.scss` dark mixin.
 */

/**
 * @description Class slots rendered by the gantt renderer.
 * @summary The published hooks of the `gantt` node: the figure root, its header
 * summary and empty state, the scrolling shell, the axis rulers and ticks, the
 * collapsible groups, the task rows with their tracks, weekend bands, guides and
 * now markers, the task bars with their progress fill, milestones, the collapsed
 * summary bracket and the detail tooltip. They are stable selectors, not
 * Tailwind utilities.
 * @property {string} root - Figure root hook.
 * @property {string} header - Header figcaption hook.
 * @property {string} title - Header title hook.
 * @property {string} summary - Task-count/range summary hook.
 * @property {string} summaryNow - Now chip inside the summary hook.
 * @property {string} empty - Empty-state paragraph hook.
 * @property {string} shell - Bordered scroll shell hook.
 * @property {string} viewport - Scrollable region hook (`role="region"`).
 * @property {string} board - Board hook sizing the chart.
 * @property {string} ruler - Root and per-group ruler hook.
 * @property {string} tick - One clock/datetime tick label hook.
 * @property {string} dayLabel - One inclusive date-axis day column hook.
 * @property {string} group - Group container hook (`role="group"`).
 * @property {string} groupToggle - Group collapse button hook.
 * @property {string} groupCount - Group item-count badge hook.
 * @property {string} taskRow - One task row hook.
 * @property {string} taskTime - Task time label hook.
 * @property {string} track - Task track hook (`data-genui-schedule-track`).
 * @property {string} weekend - Weekend band hook.
 * @property {string} guide - Vertical tick guide hook.
 * @property {string} nowLine - Vertical now marker hook.
 * @property {string} nowDot - Root now dot hook.
 * @property {string} bar - Task bar control hook (`data-genui-schedule-event`).
 * @property {string} barBody - Painted bar body hook.
 * @property {string} barProgress - Partial progress overlay hook.
 * @property {string} milestone - Milestone control hook.
 * @property {string} diamond - Milestone diamond marker hook.
 * @property {string} summaryBracket - Collapsed-group bracket hook.
 * @property {string} tooltip - Detail popover hook (`role="tooltip"`).
 * @interface IGenuiGanttTheme
 * @memberOf module:gen-ui/components/genui-gantt/theme
 */
export interface IGenuiGanttTheme {
  readonly root: string;
  readonly header: string;
  readonly title: string;
  readonly summary: string;
  readonly summaryNow: string;
  readonly empty: string;
  readonly shell: string;
  readonly viewport: string;
  readonly board: string;
  readonly ruler: string;
  readonly tick: string;
  readonly dayLabel: string;
  readonly group: string;
  readonly groupToggle: string;
  readonly groupCount: string;
  readonly taskRow: string;
  readonly taskTime: string;
  readonly track: string;
  readonly weekend: string;
  readonly guide: string;
  readonly nowLine: string;
  readonly nowDot: string;
  readonly bar: string;
  readonly barBody: string;
  readonly barProgress: string;
  readonly milestone: string;
  readonly diamond: string;
  readonly summaryBracket: string;
  readonly tooltip: string;
}

/**
 * @description Theme of the gantt renderer.
 * @summary `as const satisfies` keeps the class strings literal while the
 * compiler enforces that every slot of {@link IGenuiGanttTheme} is covered.
 * The values are the published `genui-gantt*` hooks; the stylesheet owns the
 * look so the token-based dark palette keeps working.
 * @const genuiGanttTheme
 * @type {IGenuiGanttTheme}
 * @memberOf module:gen-ui/components/genui-gantt/theme
 */
export const genuiGanttTheme = {
  root: 'genui-gantt',
  header: 'genui-gantt__header',
  title: 'genui-gantt__title',
  summary: 'genui-gantt__summary',
  summaryNow: 'genui-gantt__summary-now',
  empty: 'genui-gantt__empty',
  shell: 'genui-gantt__shell',
  viewport: 'genui-gantt__viewport',
  board: 'genui-gantt__board',
  ruler: 'genui-gantt__ruler',
  tick: 'genui-gantt__tick',
  dayLabel: 'genui-gantt__day-label',
  group: 'genui-gantt__group',
  groupToggle: 'genui-gantt__group-toggle',
  groupCount: 'genui-gantt__group-count',
  taskRow: 'genui-gantt__task-row',
  taskTime: 'genui-gantt__task-time',
  track: 'genui-gantt__track',
  weekend: 'genui-gantt__weekend-band',
  guide: 'genui-gantt__guide',
  nowLine: 'genui-gantt__now-line',
  nowDot: 'genui-gantt__now-dot',
  bar: 'genui-gantt__bar',
  barBody: 'genui-gantt__bar-body',
  barProgress: 'genui-gantt__bar-progress',
  milestone: 'genui-gantt__milestone',
  diamond: 'genui-gantt__diamond',
  summaryBracket: 'genui-gantt__summary-bracket',
  tooltip: 'genui-gantt__tooltip',
} as const satisfies IGenuiGanttTheme;
