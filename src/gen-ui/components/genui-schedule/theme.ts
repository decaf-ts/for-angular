/**
 * @module gen-ui/components/genui-schedule/theme
 * @description Theme of the GenUI schedule renderer.
 * @summary Holds the class slots rendered by {@link GenuiScheduleComponent}. The
 * slot values are the entry's published class hooks, kept byte for byte because
 * the gen-ui wiring spec, the story `play` functions and consumers query them.
 * Colors are not carried here: the component stylesheet resolves them through
 * the `--dsl-g-*` → `--dsw-alias-*` → `--decaf-*` → `--dcf-color-*` token chain
 * and compiles the `_genui-palette.scss` dark mixin.
 */

/**
 * @description Class slots rendered by the schedule renderer.
 * @summary The published hooks of the `schedule` node: the figure root, its
 * title and empty state, the scrolling shell, the week/timeline board with its
 * axis and ruler, the per-row tracks with their guides, the event controls and
 * the detail tooltip. They are stable selectors, not Tailwind utilities.
 * @property {string} root - Figure root hook.
 * @property {string} title - Optional figcaption hook.
 * @property {string} empty - Empty-state paragraph hook.
 * @property {string} shell - Bordered scroll shell hook.
 * @property {string} viewport - Scrollable region hook (`role="region"`).
 * @property {string} board - Grid board hook holding the axis and rows.
 * @property {string} axis - Sticky clock-axis column hook.
 * @property {string} ruler - Tick label ruler hook.
 * @property {string} tick - One clock tick label hook.
 * @property {string} guide - Horizontal position guide hook.
 * @property {string} row - One schedule row hook.
 * @property {string} heading - Row and axis heading hook.
 * @property {string} track - Event track hook (`data-genui-schedule-track`).
 * @property {string} event - Event control hook (`data-genui-schedule-event`).
 * @property {string} tooltip - Detail popover hook (`role="tooltip"`).
 * @interface IGenuiScheduleTheme
 * @memberOf module:gen-ui/components/genui-schedule/theme
 */
export interface IGenuiScheduleTheme {
  readonly root: string;
  readonly title: string;
  readonly empty: string;
  readonly shell: string;
  readonly viewport: string;
  readonly board: string;
  readonly axis: string;
  readonly ruler: string;
  readonly tick: string;
  readonly guide: string;
  readonly row: string;
  readonly heading: string;
  readonly track: string;
  readonly event: string;
  readonly tooltip: string;
}

/**
 * @description Theme of the schedule renderer.
 * @summary `as const satisfies` keeps the class strings literal while the
 * compiler enforces that every slot of {@link IGenuiScheduleTheme} is covered.
 * The values are the published `genui-schedule*` hooks; the stylesheet owns the
 * look so the token-based dark palette keeps working.
 * @const genuiScheduleTheme
 * @type {IGenuiScheduleTheme}
 * @memberOf module:gen-ui/components/genui-schedule/theme
 */
export const genuiScheduleTheme = {
  root: 'genui-schedule',
  title: 'genui-schedule__title',
  empty: 'genui-schedule__empty',
  shell: 'genui-schedule__shell',
  viewport: 'genui-schedule__viewport',
  board: 'genui-schedule__board',
  axis: 'genui-schedule__axis',
  ruler: 'genui-schedule__ruler',
  tick: 'genui-schedule__tick',
  guide: 'genui-schedule__guide',
  row: 'genui-schedule__row',
  heading: 'genui-schedule__heading',
  track: 'genui-schedule__track',
  event: 'genui-schedule__event',
  tooltip: 'genui-schedule__tooltip',
} as const satisfies IGenuiScheduleTheme;
