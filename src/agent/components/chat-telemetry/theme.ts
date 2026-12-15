/** Tailwind class slots for the telemetry disclosure and its run summaries. */
export interface IChatTelemetryTheme {
  readonly root: string;
  readonly trigger: string;
  readonly title: string;
  readonly count: string;
  readonly content: string;
  readonly rows: string;
  readonly row: string;
  readonly summary: string;
  readonly run: string;
  readonly duration: string;
  readonly status: string;
  readonly replayed: string;
  readonly nodes: string;
  readonly tokens: string;
  readonly error: string;
  readonly metadata: string;
  readonly meta: string;
  readonly mono: string;
  readonly context: string;
  readonly contextTitle: string;
  readonly json: string;
  readonly empty: string;
  readonly statusTone: Readonly<Record<'queued' | 'running' | 'succeeded' | 'failed', string>>;
}

/** Tailwind theme for the telemetry disclosure. */
export const chatTelemetryTheme = {
  root: 'dcf-chat-telemetry block min-w-0 rounded-xl border border-gray-200 bg-white text-gray-700 shadow-theme-xs dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300',
  trigger:
    'dcf-chat-telemetry__trigger dcf-touch-target flex min-h-11 w-full items-center gap-2 rounded-xl px-3 text-left text-sm focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2 forced-colors:focus-visible:outline-[Highlight] dark:text-gray-200',
  title: 'dcf-chat-telemetry__title flex-1 font-semibold',
  count: 'dcf-chat-telemetry__count rounded-full bg-gray-100 px-2 py-0.5 text-xs dark:bg-gray-800',
  content: 'dcf-chat-telemetry__content border-t border-gray-200 p-3 dark:border-gray-700',
  rows: 'dcf-chat-telemetry__rows m-0 list-none space-y-3 p-0',
  row: 'dcf-chat-telemetry__row min-w-0 border-b border-gray-100 pb-3 last:border-0 dark:border-gray-800',
  summary: 'dcf-chat-telemetry__summary flex flex-wrap items-center gap-x-3 gap-y-1 text-xs',
  run: 'dcf-chat-telemetry__run font-mono font-semibold text-gray-800 dark:text-gray-100',
  duration: 'dcf-chat-telemetry__duration text-gray-600 dark:text-gray-300',
  status: 'dcf-chat-telemetry__status text-gray-600 dark:text-gray-300',
  replayed:
    'dcf-chat-telemetry__replayed rounded-full bg-primary-50 px-2 py-0.5 text-primary-700 dark:bg-primary-500/[0.12] dark:text-primary-300',
  nodes: 'dcf-chat-telemetry__nodes text-gray-500 dark:text-gray-400',
  tokens: 'dcf-chat-telemetry__tokens text-gray-500 dark:text-gray-400',
  error: 'dcf-chat-telemetry__error mt-2 text-sm text-danger-shade dark:text-danger-tint',
  metadata: 'dcf-chat-telemetry__metadata mt-2 grid gap-2 sm:grid-cols-2',
  meta: 'dcf-chat-telemetry__meta grid grid-cols-[auto_1fr] gap-2 text-xs',
  mono: 'dcf-chat-telemetry__mono font-mono',
  context: 'dcf-chat-telemetry__context mt-2',
  contextTitle: 'dcf-chat-telemetry__context-title text-xs font-semibold',
  json: 'dcf-chat-telemetry__json mt-1 max-h-48 overflow-auto rounded-lg bg-gray-50 p-2 font-mono text-xs focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2 dark:bg-gray-800',
  empty: 'dcf-chat-telemetry__empty py-2',
  statusTone: {
    queued: 'text-gray-600 dark:text-gray-300',
    running: 'text-primary-700 dark:text-primary-300',
    succeeded: 'text-success-shade dark:text-success-tint',
    failed: 'text-danger-shade dark:text-danger-tint',
  },
} as const satisfies IChatTelemetryTheme;
