import type { AgentChatTrackerStatus } from '../../types';

export interface ITrackerStepView {
  readonly id: 'box' | 'gps' | 'home';
  readonly icon: string;
  readonly threshold: number;
}
export const TRACKER_STEPS: readonly ITrackerStepView[] = [
  { id: 'box', icon: 'box', threshold: 34 },
  { id: 'gps', icon: 'gps', threshold: 71 },
  { id: 'home', icon: 'home', threshold: 100 },
];
export const TRACKER_PROGRESS: Readonly<Record<AgentChatTrackerStatus, number>> = {
  ordered: 34,
  shipped: 71,
  delivered: 100,
  cancelled: 0,
};

/** Tailwind class slots for the shipment tracker. */
export interface IChatToolTrackerTheme {
  readonly root: string;
  readonly header: string;
  readonly title: string;
  readonly status: string;
  readonly timeline: string;
  readonly step: string;
  readonly node: string;
  readonly stepLabel: string;
  readonly connector: string;
  readonly connectorFill: string;
  readonly progress: string;
  readonly progressFill: string;
  readonly footer: string;
  readonly progressLabel: string;
  readonly description: string;
  readonly statusClass: Readonly<Record<AgentChatTrackerStatus, string>>;
  readonly stepState: Readonly<Record<'complete' | 'active' | 'pending' | 'cancelled', string>>;
}

/** Tailwind theme for the shipment tracker. */
export const chatToolTrackerTheme = {
  root: 'dcf-chat-tool-tracker block min-w-0 rounded-xl border border-gray-200 bg-white p-3 text-gray-700 shadow-theme-xs dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300',
  header: 'dcf-chat-tool-tracker__header flex flex-wrap items-center gap-2',
  title: 'dcf-chat-tool-tracker__title m-0 flex-1 text-sm font-semibold text-gray-900 dark:text-white',
  status:
    'dcf-chat-tool-tracker__status rounded-full bg-primary-50 px-2 py-1 text-xs text-primary-700 dark:bg-primary-500/[0.12] dark:text-primary-300',
  timeline: 'dcf-chat-tool-tracker__timeline my-4 flex items-center',
  step: 'dcf-chat-tool-tracker__step flex min-w-0 flex-col items-center gap-1 text-center',
  node: 'dcf-chat-tool-tracker__node flex h-9 w-9 items-center justify-center rounded-full',
  stepLabel: 'dcf-chat-tool-tracker__step-label text-xs text-gray-500 dark:text-gray-400',
  connector:
    'dcf-chat-tool-tracker__connector h-1 min-w-2 flex-1 overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700',
  connectorFill: 'dcf-chat-tool-tracker__connector-fill block h-full bg-primary-600 dark:bg-primary-400',
  progress:
    'dcf-chat-tool-tracker__progress block h-2 overflow-hidden rounded-full bg-gray-200 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-shade dark:bg-gray-700 dark:focus-visible:outline-primary-tint',
  progressFill: 'dcf-chat-tool-tracker__progress-fill block h-full bg-primary-600 dark:bg-primary-400',
  footer: 'dcf-chat-tool-tracker__footer mt-3',
  progressLabel: 'dcf-chat-tool-tracker__progress-label text-sm font-semibold text-gray-800 dark:text-gray-100',
  description: 'dcf-chat-tool-tracker__description mt-1 text-sm text-gray-500 dark:text-gray-400',
  statusClass: {
    ordered: 'dcf-chat-tool-tracker--ordered',
    shipped: 'dcf-chat-tool-tracker--shipped',
    delivered: 'dcf-chat-tool-tracker--delivered',
    cancelled: 'dcf-chat-tool-tracker--cancelled',
  },
  stepState: {
    complete:
      'dcf-chat-tool-tracker__step--complete border border-success-500 bg-success-50 text-success-shade dark:bg-success-500/[0.12] dark:text-success-tint',
    active:
      'dcf-chat-tool-tracker__step--active border border-primary-500 bg-primary-50 text-primary-700 dark:bg-primary-500/[0.12] dark:text-primary-300',
    pending:
      'dcf-chat-tool-tracker__step--pending border border-gray-300 bg-white text-gray-500 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-400',
    cancelled:
      'dcf-chat-tool-tracker__step--cancelled border border-danger-500 bg-danger-50 text-danger-shade dark:bg-danger-500/[0.12] dark:text-danger-tint',
  },
} as const satisfies IChatToolTrackerTheme;
