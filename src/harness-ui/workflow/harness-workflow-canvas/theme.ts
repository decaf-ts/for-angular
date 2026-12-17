/**
 * @module harness-ui/workflow/harness-workflow-canvas/theme
 * @description Tailwind class slots of the harness workflow canvas.
 * @summary Holds the class strings rendered by {@link HarnessWorkflowCanvas}.
 * Every slot is a plain Tailwind class string; a class that changes between
 * palettes carries its `dark:` counterpart in the same string. Colours come
 * only from the library palette (`primary-*`, `secondary-light-*`,
 * `success-*`, `warning-*`, `error-*` and `gray-*`), muted text uses the
 * AA-safe `text-gray-500 dark:text-gray-400` pairing and surfaces use
 * `bg-white dark:bg-white/[0.03]`. The keyed records paint the states the
 * canvas derives (mix badge, wire branch, node tone, node/run status,
 * validation outcome and log-entry event).
 */
import type { BlockMixBadge, WorkflowRunStatus } from '../../api/types';
import type { WorkflowStageTone } from '../workflow-stage';

/**
 * @description Wire branch keys of the stage edges.
 * @summary `default` paints an unconditional wire; `true`/`false` paint the
 * two conditional branches.
 * @typedef {('default'|'true'|'false')} WireBranchKey
 * @memberOf module:harness-ui/workflow/harness-workflow-canvas/theme
 */
export type WireBranchKey = 'default' | 'true' | 'false';

/**
 * @description Swatch keys of the stage legend.
 * @summary Every stage tone the legend shows plus the `branch` swatch of
 * conditional wires; `control` has no legend swatch.
 * @typedef {(Exclude<WorkflowStageTone,'control'>|'branch')} SwatchToneKey
 * @memberOf module:harness-ui/workflow/harness-workflow-canvas/theme
 */
export type SwatchToneKey = Exclude<WorkflowStageTone, 'control'> | 'branch';

/**
 * @description Validation outcome keys of the validation panel.
 * @typedef {('valid'|'invalid')} ValidationKey
 * @memberOf module:harness-ui/workflow/harness-workflow-canvas/theme
 */
export type ValidationKey = 'valid' | 'invalid';

/**
 * @description Log-entry event keys painted with their own left border.
 * @typedef {('run-end'|'cancel')} LogEntryEventKey
 * @memberOf module:harness-ui/workflow/harness-workflow-canvas/theme
 */
export type LogEntryEventKey = 'run-end' | 'cancel';

/**
 * @description Tailwind class slots rendered by the workflow canvas.
 * @summary Modifier slots (`buttonPrimary`, `buttonDanger`, `chipActive`,
 * `nodeActive`, `nodeHeld`, `runChipActive`, `linkNeutral`, `logLineError`)
 * repeat the base classes they compose, so one class binding renders the whole
 * element; the property each modifier overrides is carried only by the
 * modifier, never duplicated from its base. Record entries are selected by the
 * state the canvas derives (`mix().badge`, `edge.branch`, `entry.tone`,
 * `entry.status`, `result.valid`, `entry.type`).
 * @property {string} root - Root column layout, padding and base text colour.
 * @property {string} header - Header row holding the heading and the actions.
 * @property {string} heading - Heading cluster (title, mix badge, meta).
 * @property {string} title - Page title typography.
 * @property {string} mix - Mix badge row holding the badge and the counts.
 * @property {string} counts - Deterministic/LLM/total counts, tabular.
 * @property {string} meta - Node/gate/cap meta line.
 * @property {string} actions - Header action button row.
 * @property {string} button - Secondary action button, disabled state included.
 * @property {string} buttonPrimary - Primary action button (solid brand fill).
 * @property {string} buttonDanger - Destructive action button (solid danger fill).
 * @property {string} alert - Error paragraph.
 * @property {string} status - Success/status paragraph.
 * @property {string} list - Workflow chip row.
 * @property {string} chip - Workflow chip surface.
 * @property {string} chipActive - Workflow chip surface for the selected workflow.
 * @property {string} chipMeta - Chip revision/badge meta line.
 * @property {string} body - Palette/canvas/inspector grid, stacked below `md`.
 * @property {string} canvas - Centre editor column.
 * @property {string} field - Name field column.
 * @property {string} input - Text-like field, focus indicator and disabled state.
 * @property {string} toolbar - Add/select toolbar surface.
 * @property {string} toolbarField - Toolbar select column.
 * @property {string} toolbarHint - Toolbar hint paragraph.
 * @property {string} canvasframe - Stage frame (border, surface, overflow).
 * @property {string} stagescroll - Scrollable stage region with its dot grid.
 * @property {string} stage - Positioned stage canvas.
 * @property {string} wires - Wire SVG overlay.
 * @property {string} wireLabel - Branch label of a conditional wire.
 * @property {string} nodes - Absolute node list reset.
 * @property {string} node - Stage node card.
 * @property {string} nodeActive - Stage node card in the selected state.
 * @property {string} nodeHeld - Stage node card parked at the human gate.
 * @property {string} nodeHead - Node header row (kind, status badges).
 * @property {string} nodeKind - Uppercase node kind tag.
 * @property {string} nodeSelected - Selected badge of the node.
 * @property {string} nodeGate - Human-gate badge of the node.
 * @property {string} nodeLabel - Node label line.
 * @property {string} nodeIo - Node footer with cost/agent/gate hints.
 * @property {string} port - Node port dot.
 * @property {string} portIn - Incoming port dot positioned on the left edge.
 * @property {string} portOut - Outgoing port dot positioned on the right edge.
 * @property {string} legend - Stage legend list.
 * @property {string} swatch - Legend swatch base.
 * @property {string} stageHint - Stage scroll hint.
 * @property {string} edges - Edge editor section.
 * @property {string} edgeForm - Edge from/to/branch form row.
 * @property {string} edgeList - Document edge list.
 * @property {string} edge - One document edge row.
 * @property {string} subtitle - Section subtitle typography.
 * @property {string} link - Destructive text button (edge removal).
 * @property {string} linkNeutral - Neutral text button (run reload).
 * @property {string} run - Run panel column.
 * @property {string} runForm - Run input/start/cancel row.
 * @property {string} live - Live streaming indicator.
 * @property {string} liveDot - Pulsing live dot.
 * @property {string} runs - Recorded run list section.
 * @property {string} runsHead - Recorded run section header row.
 * @property {string} hint - Muted small hint text.
 * @property {string} runList - Recorded run list reset.
 * @property {string} runChip - Recorded run chip.
 * @property {string} runChipActive - Recorded run chip of the open run.
 * @property {string} runChipId - Run id (mono).
 * @property {string} runChipStatus - Run status label.
 * @property {string} runChipCost - Run cost/duration label.
 * @property {string} empty - Empty-state paragraph.
 * @property {string} runResult - Open run detail surface.
 * @property {string} runHead - Run identity/summary header.
 * @property {string} runSummary - Run id/status/elapsed/cost summary row.
 * @property {string} runId - Run id rendered as code.
 * @property {string} runTime - Run start/finish times.
 * @property {string} gate - Human-gate decision row.
 * @property {string} costs - Per-block cost table with its cell separators.
 * @property {string} costsRowActive - Cost row of the running block.
 * @property {string} logs - Run log section.
 * @property {string} logList - Event log list reset.
 * @property {string} logEntry - One event log entry with its left rule.
 * @property {string} logHead - Event log entry header row.
 * @property {string} logEvent - Event type tag.
 * @property {string} logLine - Log text line.
 * @property {string} logLineError - Log text line of a failed block.
 * @property {string} log - Per-block output/error block with its left rule.
 * @property {Readonly<Record<BlockMixBadge, string>>} badge - Mix badge per composition badge.
 * @property {Readonly<Record<WireBranchKey, string>>} wire - Stage wire per branch key.
 * @property {Readonly<Record<WorkflowStageTone, string>>} nodeTone - Node left rule per stage tone.
 * @property {Readonly<Record<SwatchToneKey, string>>} swatchTone - Legend swatch per tone.
 * @property {Readonly<Record<WorkflowRunStatus, string>>} nodeStatus - Node status badge per run status.
 * @property {Readonly<Record<WorkflowRunStatus, string>>} state - Run/block status pill per run status.
 * @property {Readonly<Record<ValidationKey, string>>} validation - Validation panel per outcome.
 * @property {Readonly<Record<LogEntryEventKey, string>>} logEntryEvent - Event log entry per event.
 * @interface IHarnessWorkflowCanvasTheme
 * @memberOf module:harness-ui/workflow/harness-workflow-canvas/theme
 */
export interface IHarnessWorkflowCanvasTheme {
  readonly root: string;
  readonly header: string;
  readonly heading: string;
  readonly title: string;
  readonly mix: string;
  readonly counts: string;
  readonly meta: string;
  readonly actions: string;
  readonly button: string;
  readonly buttonPrimary: string;
  readonly buttonDanger: string;
  readonly alert: string;
  readonly status: string;
  readonly list: string;
  readonly chip: string;
  readonly chipActive: string;
  readonly chipMeta: string;
  readonly body: string;
  readonly canvas: string;
  readonly field: string;
  readonly input: string;
  readonly toolbar: string;
  readonly toolbarField: string;
  readonly toolbarHint: string;
  readonly canvasframe: string;
  readonly stagescroll: string;
  readonly stage: string;
  readonly wires: string;
  readonly wireLabel: string;
  readonly nodes: string;
  readonly node: string;
  readonly nodeActive: string;
  readonly nodeHeld: string;
  readonly nodeHead: string;
  readonly nodeKind: string;
  readonly nodeSelected: string;
  readonly nodeGate: string;
  readonly nodeLabel: string;
  readonly nodeIo: string;
  readonly port: string;
  readonly portIn: string;
  readonly portOut: string;
  readonly legend: string;
  readonly swatch: string;
  readonly stageHint: string;
  readonly edges: string;
  readonly edgeForm: string;
  readonly edgeList: string;
  readonly edge: string;
  readonly subtitle: string;
  readonly link: string;
  readonly linkNeutral: string;
  readonly run: string;
  readonly runForm: string;
  readonly live: string;
  readonly liveDot: string;
  readonly runs: string;
  readonly runsHead: string;
  readonly hint: string;
  readonly runList: string;
  readonly runChip: string;
  readonly runChipActive: string;
  readonly runChipId: string;
  readonly runChipStatus: string;
  readonly runChipCost: string;
  readonly empty: string;
  readonly runResult: string;
  readonly runHead: string;
  readonly runSummary: string;
  readonly runId: string;
  readonly runTime: string;
  readonly gate: string;
  readonly costs: string;
  readonly costsRowActive: string;
  readonly logs: string;
  readonly logList: string;
  readonly logEntry: string;
  readonly logHead: string;
  readonly logEvent: string;
  readonly logLine: string;
  readonly logLineError: string;
  readonly log: string;
  readonly badge: Readonly<Record<BlockMixBadge, string>>;
  readonly wire: Readonly<Record<WireBranchKey, string>>;
  readonly nodeTone: Readonly<Record<WorkflowStageTone, string>>;
  readonly swatchTone: Readonly<Record<SwatchToneKey, string>>;
  readonly nodeStatus: Readonly<Record<WorkflowRunStatus, string>>;
  readonly state: Readonly<Record<WorkflowRunStatus, string>>;
  readonly validation: Readonly<Record<ValidationKey, string>>;
  readonly logEntryEvent: Readonly<Record<LogEntryEventKey, string>>;
}

/** @description Tailwind classes consumed by the workflow canvas template. @const harnessWorkflowCanvasTheme @type {IHarnessWorkflowCanvasTheme} */
export const harnessWorkflowCanvasTheme = {
  root: 'dcf-harness-workflow-canvas flex min-h-0 flex-col gap-3 p-4 text-gray-900 dark:text-white',
  header: 'dcf-harness-workflow-canvas__header flex flex-wrap items-start justify-between gap-3',
  heading: 'dcf-harness-workflow-canvas__heading flex flex-wrap items-center gap-3',
  title: 'dcf-harness-workflow-canvas__title m-0 text-xl font-semibold',
  mix: 'dcf-harness-workflow-canvas__mix flex items-center gap-2 text-xs',
  counts: 'dcf-harness-workflow-canvas__counts text-gray-500 tabular-nums dark:text-gray-400',
  meta: 'dcf-harness-workflow-canvas__meta m-0 mt-0.5 flex flex-wrap gap-1 text-xs text-gray-500 *:whitespace-nowrap dark:text-gray-400',
  actions: 'dcf-harness-workflow-canvas__actions flex flex-wrap gap-1.5',
  button:
    'dcf-harness-workflow-canvas__button cursor-pointer rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-gray-900 disabled:cursor-not-allowed disabled:opacity-60 dark:border-gray-700 dark:bg-white/[0.03] dark:text-white',
  buttonPrimary:
    'dcf-harness-workflow-canvas__button dcf-harness-workflow-canvas__button--primary cursor-pointer rounded-lg border border-transparent bg-primary-500 px-2.5 py-1.5 text-white disabled:cursor-not-allowed disabled:opacity-60',
  buttonDanger:
    'dcf-harness-workflow-canvas__button dcf-harness-workflow-canvas__button--danger cursor-pointer rounded-lg border border-transparent bg-error-600 px-2.5 py-1.5 text-white disabled:cursor-not-allowed disabled:opacity-60',
  alert: 'dcf-harness-workflow-canvas__alert m-0 text-error-600 dark:text-error-400',
  status: 'dcf-harness-workflow-canvas__status m-0 text-gray-500 dark:text-gray-400',
  list: 'dcf-harness-workflow-canvas__list flex flex-wrap gap-1.5',
  chip: 'dcf-harness-workflow-canvas__chip flex cursor-pointer flex-col items-start rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-left text-gray-900 dark:border-gray-700 dark:bg-white/[0.03] dark:text-white',
  chipActive:
    'dcf-harness-workflow-canvas__chip dcf-harness-workflow-canvas__chip--active flex cursor-pointer flex-col items-start rounded-lg border border-primary-500 bg-white px-2.5 py-1.5 text-left text-gray-900 dark:border-primary-400 dark:bg-white/[0.03] dark:text-white',
  chipMeta: 'dcf-harness-workflow-canvas__chip-meta text-[11px] text-gray-500 dark:text-gray-400',
  body: 'dcf-harness-workflow-canvas__body grid grid-cols-1 items-start gap-2 md:grid-cols-[minmax(8.5rem,10rem)_minmax(0,1fr)_minmax(11rem,14rem)]',
  canvas: 'dcf-harness-workflow-canvas__canvas flex min-w-0 flex-col gap-3',
  field: 'dcf-harness-workflow-canvas__field flex flex-col gap-1 text-[13px]',
  input:
    'dcf-harness-workflow-canvas__input rounded-lg border border-gray-200 bg-white px-2 py-1.5 text-gray-900 focus:border-primary-500 focus:ring-3 focus:ring-primary-500/20 focus:outline-hidden disabled:cursor-not-allowed disabled:opacity-60 dark:border-gray-700 dark:bg-white/[0.03] dark:text-white dark:focus:border-primary-300',
  toolbar:
    'dcf-harness-workflow-canvas__toolbar flex flex-wrap items-end gap-2 rounded-lg border border-gray-200 bg-gray-50 px-2.5 py-2 dark:border-gray-700 dark:bg-white/[0.03]',
  toolbarField:
    'dcf-harness-workflow-canvas__toolbar-field flex flex-col gap-1 text-xs text-gray-500 dark:text-gray-400',
  toolbarHint:
    'dcf-harness-workflow-canvas__toolbar-hint m-0 flex-1 basis-48 text-[11px] text-gray-500 dark:text-gray-400',
  canvasframe:
    'dcf-harness-workflow-canvas__canvasframe relative min-w-0 overflow-hidden rounded-lg border border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-white/[0.03]',
  stagescroll:
    'dcf-harness-workflow-canvas__stagescroll max-h-120 overflow-auto scrollbar-gutter-stable bg-[radial-gradient(circle_at_1px_1px,var(--color-gray-200)_1px,transparent_0)] bg-[length:22px_22px] focus-visible:-outline-offset-2 focus-visible:outline-2 focus-visible:outline-primary-500 dark:bg-[radial-gradient(circle_at_1px_1px,var(--color-gray-700)_1px,transparent_0)] dark:focus-visible:outline-primary-400',
  stage: 'dcf-harness-workflow-canvas__stage relative',
  wires: 'dcf-harness-workflow-canvas__wires pointer-events-none absolute inset-0',
  wireLabel: 'dcf-harness-workflow-canvas__wire-label fill-gray-500 font-mono text-[10px] dark:fill-gray-400',
  nodes: 'dcf-harness-workflow-canvas__nodes absolute inset-0 m-0 list-none p-0',
  node: 'dcf-harness-workflow-canvas__node absolute flex min-h-[92px] cursor-pointer flex-col gap-1 rounded-[0.625rem] border border-l-[3px] border-gray-200 bg-white p-2 pl-3 text-gray-900 shadow-theme-xs dark:border-gray-700 dark:bg-white/[0.03] dark:text-white',
  nodeActive:
    'dcf-harness-workflow-canvas__node dcf-harness-workflow-canvas__node--active absolute flex min-h-[92px] cursor-pointer flex-col gap-1 rounded-[0.625rem] border border-l-[3px] border-gray-200 bg-primary-50 p-2 pl-3 text-gray-900 shadow-theme-xs ring-2 ring-primary-500/30 dark:border-gray-700 dark:bg-primary-500/[0.12] dark:text-white dark:ring-primary-400/30',
  nodeHeld:
    'dcf-harness-workflow-canvas__node dcf-harness-workflow-canvas__node--held absolute flex min-h-[92px] cursor-pointer flex-col gap-1 rounded-[0.625rem] border border-l-[3px] border-gray-200 bg-warning-50 p-2 pl-3 text-gray-900 shadow-theme-xs ring-2 ring-warning-500/30 dark:border-gray-700 dark:bg-warning-500/[0.12] dark:text-white dark:ring-warning-400/30',
  nodeHead: 'dcf-harness-workflow-canvas__node-head flex items-center gap-1.5',
  nodeKind:
    'dcf-harness-workflow-canvas__node-kind text-[10px] font-bold tracking-[0.05em] text-gray-500 uppercase dark:text-gray-400',
  nodeSelected:
    'dcf-harness-workflow-canvas__node-selected ml-auto rounded-full bg-primary-50 px-1 text-[9px] font-bold text-primary-700 lowercase dark:bg-primary-500/[0.12] dark:text-primary-400',
  nodeGate:
    'dcf-harness-workflow-canvas__node-gate ml-auto rounded-full bg-warning-50 px-1 text-[9px] font-bold text-warning-700 lowercase dark:bg-warning-500/[0.12] dark:text-warning-400',
  nodeLabel: 'dcf-harness-workflow-canvas__node-label truncate text-[13px] font-semibold',
  nodeIo:
    'dcf-harness-workflow-canvas__node-io mt-auto flex justify-between gap-2 font-mono text-[10px] text-gray-500 dark:text-gray-400',
  port: 'dcf-harness-workflow-canvas__port absolute top-1/2 -mt-[4.5px] h-[9px] w-[9px] rounded-full border-2 border-gray-500 bg-white dark:border-gray-400 dark:bg-gray-900',
  portIn:
    'dcf-harness-workflow-canvas__port dcf-harness-workflow-canvas__port--in absolute top-1/2 -left-[5px] -mt-[4.5px] h-[9px] w-[9px] rounded-full border-2 border-gray-500 bg-white dark:border-gray-400 dark:bg-gray-900',
  portOut:
    'dcf-harness-workflow-canvas__port dcf-harness-workflow-canvas__port--out absolute top-1/2 -right-[5px] -mt-[4.5px] h-[9px] w-[9px] rounded-full border-2 border-gray-500 bg-white dark:border-gray-400 dark:bg-gray-900',
  legend:
    'dcf-harness-workflow-canvas__legend m-0 flex list-none flex-wrap gap-x-3.5 gap-y-1.5 border-t border-gray-200 bg-white px-3 py-2 text-[11px] text-gray-500 *:inline-flex *:items-center *:gap-1 dark:border-gray-700 dark:bg-white/[0.03] dark:text-gray-400',
  swatch: 'dcf-harness-workflow-canvas__swatch inline-block h-[9px] w-[9px] rounded-[2px]',
  stageHint:
    'dcf-harness-workflow-canvas__stage-hint m-0 border-t border-gray-200 px-3 py-1.5 text-[11px] text-gray-500 dark:border-gray-700 dark:text-gray-400',
  edges: 'dcf-harness-workflow-canvas__edges flex flex-col gap-1.5',
  edgeForm: 'dcf-harness-workflow-canvas__edge-form flex flex-wrap gap-1.5',
  edgeList: 'dcf-harness-workflow-canvas__edge-list mx-0 mb-0 mt-1.5 flex list-none flex-col gap-1 p-0',
  edge: 'dcf-harness-workflow-canvas__edge flex items-center justify-between gap-2 text-xs',
  subtitle: 'dcf-harness-workflow-canvas__subtitle m-0 text-sm font-semibold',
  link: 'dcf-harness-workflow-canvas__link cursor-pointer border-0 bg-transparent p-0 text-error-600 disabled:cursor-not-allowed disabled:opacity-50 dark:text-error-400',
  linkNeutral:
    'dcf-harness-workflow-canvas__link dcf-harness-workflow-canvas__link--neutral cursor-pointer border-0 bg-transparent p-0 text-secondary-light-600 disabled:cursor-not-allowed disabled:opacity-50 dark:text-secondary-light-400',
  run: 'dcf-harness-workflow-canvas__run flex flex-col gap-2',
  runForm: 'dcf-harness-workflow-canvas__run-form flex flex-wrap items-center gap-1.5',
  live: 'dcf-harness-workflow-canvas__live inline-flex items-center gap-1.5 text-[11px] font-semibold text-success-700 dark:text-success-400',
  liveDot:
    'dcf-harness-workflow-canvas__live-dot h-2 w-2 animate-pulse rounded-full bg-success-500 dark:bg-success-400',
  runs: 'dcf-harness-workflow-canvas__runs flex flex-col gap-1.5',
  runsHead: 'dcf-harness-workflow-canvas__runs-head flex flex-wrap items-baseline gap-2',
  hint: 'dcf-harness-workflow-canvas__hint text-[11px] text-gray-500 dark:text-gray-400',
  runList: 'dcf-harness-workflow-canvas__run-list m-0 flex list-none flex-col gap-1 p-0',
  runChip:
    'dcf-harness-workflow-canvas__run-chip grid w-full cursor-pointer grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-2 rounded-lg border border-gray-200 bg-white px-2 py-1.5 text-left text-gray-900 dark:border-gray-700 dark:bg-white/[0.03] dark:text-white',
  runChipActive:
    'dcf-harness-workflow-canvas__run-chip dcf-harness-workflow-canvas__run-chip--active grid w-full cursor-pointer grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-2 rounded-lg border border-primary-500 bg-white px-2 py-1.5 text-left text-gray-900 dark:border-primary-400 dark:bg-white/[0.03] dark:text-white',
  runChipId: 'dcf-harness-workflow-canvas__run-chip-id truncate font-mono text-xs',
  runChipStatus: 'dcf-harness-workflow-canvas__run-chip-status text-[11px] font-semibold',
  runChipCost: 'dcf-harness-workflow-canvas__run-chip-cost text-[11px] text-gray-500 tabular-nums dark:text-gray-400',
  empty: 'dcf-harness-workflow-canvas__empty m-0 text-xs text-gray-500 dark:text-gray-400',
  runResult:
    'dcf-harness-workflow-canvas__run-result flex flex-col gap-2 rounded-lg border border-gray-200 p-2.5 text-[13px] dark:border-gray-700',
  runHead: 'dcf-harness-workflow-canvas__run-head flex flex-col gap-0.5',
  runSummary: 'dcf-harness-workflow-canvas__run-summary m-0 flex flex-wrap items-center gap-1.5',
  runId: 'dcf-harness-workflow-canvas__run-id font-mono text-xs [overflow-wrap:anywhere]',
  runTime: 'dcf-harness-workflow-canvas__run-time m-0 text-xs text-gray-500 dark:text-gray-400',
  gate: 'dcf-harness-workflow-canvas__gate flex flex-wrap items-center gap-1.5',
  costs:
    'dcf-harness-workflow-canvas__costs w-full border-collapse text-xs [&_td]:border-b [&_td]:border-gray-200 [&_td]:px-1.5 [&_td]:py-1 [&_td]:text-left [&_th]:border-b [&_th]:border-gray-200 [&_th]:px-1.5 [&_th]:py-1 [&_th]:text-left dark:[&_td]:border-gray-700 dark:[&_th]:border-gray-700',
  costsRowActive: 'dcf-harness-workflow-canvas__costs-row--active bg-primary-50 dark:bg-primary-500/[0.12]',
  logs: 'dcf-harness-workflow-canvas__logs flex flex-col gap-1.5',
  logList: 'dcf-harness-workflow-canvas__log-list m-0 flex list-none flex-col gap-1.5 p-0',
  logEntry:
    'dcf-harness-workflow-canvas__log-entry flex flex-col gap-0.5 border-l-2 border-gray-200 pl-2 dark:border-gray-700',
  logHead: 'dcf-harness-workflow-canvas__log-head flex flex-wrap items-center gap-1.5',
  logEvent:
    'dcf-harness-workflow-canvas__log-event rounded bg-gray-100 px-1 font-mono text-[10px] [overflow-wrap:anywhere] dark:bg-white/10',
  logLine: 'dcf-harness-workflow-canvas__log-line m-0 text-xs whitespace-pre-wrap',
  logLineError:
    'dcf-harness-workflow-canvas__log-line dcf-harness-workflow-canvas__log-line--error m-0 text-xs whitespace-pre-wrap text-error-600 dark:text-error-400',
  log: 'dcf-harness-workflow-canvas__log flex flex-col gap-0.5 border-l-2 border-gray-200 pl-2 dark:border-gray-700',
  badge: {
    deterministic:
      'dcf-harness-workflow-canvas__badge rounded-full bg-primary-50 px-2 py-0.5 text-xs font-semibold text-primary-700 dark:bg-primary-500/[0.12] dark:text-primary-400',
    mixed:
      'dcf-harness-workflow-canvas__badge rounded-full bg-warning-50 px-2 py-0.5 text-xs font-semibold text-warning-700 dark:bg-warning-500/[0.12] dark:text-warning-400',
    llm: 'dcf-harness-workflow-canvas__badge rounded-full bg-secondary-light-100 px-2 py-0.5 text-xs font-semibold text-secondary-light-700 dark:bg-secondary-light-500/[0.12] dark:text-secondary-light-400',
  },
  wire: {
    default: 'dcf-harness-workflow-canvas__wire fill-none stroke-2 stroke-gray-300 dark:stroke-gray-600',
    true: 'dcf-harness-workflow-canvas__wire fill-none stroke-2 stroke-success-500 dark:stroke-success-400',
    false: 'dcf-harness-workflow-canvas__wire fill-none stroke-2 stroke-error-500 dark:stroke-error-400',
  },
  nodeTone: {
    control: 'border-l-gray-400 dark:border-l-gray-500',
    llm: 'border-l-primary-500 dark:border-l-primary-400',
    agent: 'border-l-secondary-light-500 dark:border-l-secondary-light-400',
    human: 'border-l-warning-500 dark:border-l-warning-400',
    deterministic: 'border-l-success-500 dark:border-l-success-400',
  },
  swatchTone: {
    llm: 'dcf-harness-workflow-canvas__swatch inline-block h-[9px] w-[9px] rounded-[2px] bg-primary-500 dark:bg-primary-400',
    agent:
      'dcf-harness-workflow-canvas__swatch inline-block h-[9px] w-[9px] rounded-[2px] bg-secondary-light-500 dark:bg-secondary-light-400',
    human:
      'dcf-harness-workflow-canvas__swatch inline-block h-[9px] w-[9px] rounded-[2px] bg-warning-500 dark:bg-warning-400',
    deterministic:
      'dcf-harness-workflow-canvas__swatch inline-block h-[9px] w-[9px] rounded-[2px] bg-success-500 dark:bg-success-400',
    branch:
      'dcf-harness-workflow-canvas__swatch inline-block h-[9px] w-[9px] rounded-[2px] bg-success-500 dark:bg-success-400',
  },
  nodeStatus: {
    pending:
      'dcf-harness-workflow-canvas__node-status ml-auto rounded-full bg-primary-50 px-1 text-[9px] font-bold text-primary-700 lowercase dark:bg-primary-500/[0.12] dark:text-primary-400',
    running:
      'dcf-harness-workflow-canvas__node-status ml-auto rounded-full bg-primary-50 px-1 text-[9px] font-bold text-primary-700 lowercase dark:bg-primary-500/[0.12] dark:text-primary-400',
    awaiting_human:
      'dcf-harness-workflow-canvas__node-status ml-auto rounded-full bg-warning-50 px-1 text-[9px] font-bold text-warning-700 lowercase dark:bg-warning-500/[0.12] dark:text-warning-400',
    succeeded:
      'dcf-harness-workflow-canvas__node-status ml-auto rounded-full bg-success-50 px-1 text-[9px] font-bold text-success-700 lowercase dark:bg-success-500/[0.12] dark:text-success-400',
    failed:
      'dcf-harness-workflow-canvas__node-status ml-auto rounded-full bg-error-50 px-1 text-[9px] font-bold text-error-700 lowercase dark:bg-error-500/[0.12] dark:text-error-400',
    blocked:
      'dcf-harness-workflow-canvas__node-status ml-auto rounded-full bg-warning-50 px-1 text-[9px] font-bold text-warning-700 lowercase dark:bg-warning-500/[0.12] dark:text-warning-400',
    cancelled:
      'dcf-harness-workflow-canvas__node-status ml-auto rounded-full bg-gray-100 px-1 text-[9px] font-bold text-gray-600 lowercase dark:bg-white/10 dark:text-gray-300',
  },
  state: {
    pending:
      'dcf-harness-workflow-canvas__state inline-flex items-center rounded-full bg-primary-50 px-1.5 text-[11px] font-semibold text-primary-700 lowercase dark:bg-primary-500/[0.12] dark:text-primary-400',
    running:
      'dcf-harness-workflow-canvas__state inline-flex items-center rounded-full bg-primary-50 px-1.5 text-[11px] font-semibold text-primary-700 lowercase dark:bg-primary-500/[0.12] dark:text-primary-400',
    awaiting_human:
      'dcf-harness-workflow-canvas__state inline-flex items-center rounded-full bg-warning-50 px-1.5 text-[11px] font-semibold text-warning-700 lowercase dark:bg-warning-500/[0.12] dark:text-warning-400',
    succeeded:
      'dcf-harness-workflow-canvas__state inline-flex items-center rounded-full bg-success-50 px-1.5 text-[11px] font-semibold text-success-700 lowercase dark:bg-success-500/[0.12] dark:text-success-400',
    failed:
      'dcf-harness-workflow-canvas__state inline-flex items-center rounded-full bg-error-50 px-1.5 text-[11px] font-semibold text-error-700 lowercase dark:bg-error-500/[0.12] dark:text-error-400',
    blocked:
      'dcf-harness-workflow-canvas__state inline-flex items-center rounded-full bg-warning-50 px-1.5 text-[11px] font-semibold text-warning-700 lowercase dark:bg-warning-500/[0.12] dark:text-warning-400',
    cancelled:
      'dcf-harness-workflow-canvas__state inline-flex items-center rounded-full bg-gray-100 px-1.5 text-[11px] font-semibold text-gray-600 lowercase dark:bg-white/10 dark:text-gray-300',
  },
  validation: {
    valid:
      'dcf-harness-workflow-canvas__validation rounded-lg bg-success-50 px-2.5 py-2 text-[13px] [&_ul]:mt-1.5 [&_ul]:pl-4 dark:bg-success-500/[0.12]',
    invalid:
      'dcf-harness-workflow-canvas__validation rounded-lg bg-error-50 px-2.5 py-2 text-[13px] [&_ul]:mt-1.5 [&_ul]:pl-4 dark:bg-error-500/[0.12]',
  },
  logEntryEvent: {
    'run-end':
      'dcf-harness-workflow-canvas__log-entry flex flex-col gap-0.5 border-l-2 border-primary-500 pl-2 dark:border-primary-400',
    cancel:
      'dcf-harness-workflow-canvas__log-entry flex flex-col gap-0.5 border-l-2 border-error-500 pl-2 dark:border-error-400',
  },
} as const satisfies IHarnessWorkflowCanvasTheme;
