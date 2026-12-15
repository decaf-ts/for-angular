import type { Meta, StoryObj } from '@storybook/angular-vite';
import { applicationConfig } from '@storybook/angular-vite';
import { expect, userEvent, waitFor } from 'storybook/test';
import { NEVER, of, throwError } from 'rxjs';
import { HarnessAgenticRunPage } from '@decaf-ts/for-angular/harness-ui';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';
import { createHarnessStoryApi, harnessStoryProviders } from '../utils/harness-story-data';

/**
 * @module stories/harness-agentic-run-page
 * @description Storybook stories for `HarnessAgenticRunPage` (`ngx-decaf-harness-agentic-run`).
 * @summary Covers the `runId`, `session` and `hierarchy` inputs, the idle team-run surface, the
 * streamed SSE frames with the delegation tree, warning, usage and budget exceeded states, the
 * transcript from durable session events, starting and stopping a run, the no-agents, loading and
 * error states, and the closing `Dark mode` story.
 */

const STREAM_BODY = [
  'event: agentic/run-start',
  'data: {"type":"agentic/run-start","runId":"run-agentic-1","sessionId":"session-ops-1"}',
  '',
  'event: agentic/delegate',
  'data: {"type":"agentic/delegate","runId":"run-agentic-1","sessionId":"session-ops-1","payload":{"childSessionId":"session-ops-1-child-1","parentSessionId":"session-ops-1","agentId":"ops-triage","label":"Triage specialist","depth":1}}',
  '',
  'event: agentic/warning',
  'data: {"type":"agentic/warning","runId":"run-agentic-1","message":"Budget guardrail at 80%."}',
  '',
  'event: agentic/run-end',
  'data: {"type":"agentic/run-end","runId":"run-agentic-1","payload":{"status":"done","usage":{"inputTokens":1240,"outputTokens":480,"totalTokens":1720},"budgetExceeded":true}}',
  '',
].join('\n');

const STREAM_URL = `data:text/event-stream,${encodeURIComponent(STREAM_BODY)}`;

const OPEN_STREAM_BODY = [
  'event: agentic/run-start',
  'data: {"type":"agentic/run-start","runId":"run-agentic-1","sessionId":"session-ops-1"}',
  '',
].join('\n');

const OPEN_STREAM_URL = `data:text/event-stream,${encodeURIComponent(OPEN_STREAM_BODY)}`;

function streamApi(url: string) {
  return createHarnessStoryApi({ agenticRunStreamUrl: () => url });
}

const meta: Meta<HarnessAgenticRunPage> = {
  title: 'Components/Harness/Agentic Run',
  component: HarnessAgenticRunPage,
  ...getStoryMeta(
    [DcfThemeToggleButtonComponent],
    harnessStoryProviders(createHarnessStoryApi()),
    {
      argTypes: {
        runId: { control: 'text', description: 'Run id to open from a deep link' },
        session: { control: 'text', description: 'Session id to preselect inside the run' },
        hierarchy: { control: 'text', description: 'Hierarchy id resolved for orchestrator and children' },
      },
      args: {},
    },
    'page'
  ),
};

export default meta;
type Story = StoryObj<HarnessAgenticRunPage>;

export const Default: Story = {};

export const Streamed: Story = {
  name: 'Streamed run',
  args: {
    runId: 'run-agentic-1',
    session: 'session-ops-1',
  },
  decorators: [
    applicationConfig({
      providers: harnessStoryProviders(streamApi(STREAM_URL)),
    }),
  ],
  play: async ({ canvasElement }) => {
    await waitFor(() => {
      expect(canvasElement.querySelector('[data-testid="agentic-status"]')?.getAttribute('data-status')).toBe('done');
      expect(canvasElement.querySelectorAll('[data-testid="agentic-delegation"]')).toHaveLength(2);
      expect(canvasElement.querySelector('[data-testid="agentic-usage"]')?.textContent).toContain('1240');
      expect(canvasElement.querySelector('[data-testid="agentic-budget-exceeded"]')).not.toBeNull();
      expect(canvasElement.querySelector('[data-testid="agentic-warning"]')?.textContent).toContain(
        'Budget guardrail at 80%.'
      );
      expect(canvasElement.querySelector('[data-testid="agentic-transcript"]')?.textContent).toContain(
        'Classify the open tickets'
      );
    });
  },
};

export const StartRun: Story = {
  name: 'Start run',
  decorators: [
    applicationConfig({
      providers: harnessStoryProviders(streamApi(STREAM_URL)),
    }),
  ],
  play: async ({ canvasElement }) => {
    const request = await waitFor(() => {
      const textarea = canvasElement.querySelector('[data-testid="agentic-request"]') as HTMLTextAreaElement | null;
      expect(textarea).not.toBeNull();
      return textarea as HTMLTextAreaElement;
    });
    await userEvent.type(request, 'Summarise the open tickets.');
    const run = canvasElement.querySelector('[data-testid="agentic-run"]') as HTMLButtonElement;
    await waitFor(() => expect(run.disabled).toBe(false));
    await userEvent.click(run);
    await waitFor(() => {
      expect(canvasElement.querySelector('[data-testid="agentic-status"]')?.getAttribute('data-status')).toBe('done');
      expect(canvasElement.querySelector('[data-testid="agentic-delegation-tree"]')).not.toBeNull();
    });
  },
};

export const StopRun: Story = {
  name: 'Stop run',
  args: {
    runId: 'run-agentic-1',
  },
  decorators: [
    applicationConfig({
      providers: harnessStoryProviders(streamApi(OPEN_STREAM_URL)),
    }),
  ],
  play: async ({ canvasElement }) => {
    const stop = await waitFor(() => {
      const button = canvasElement.querySelector('[data-testid="agentic-stop"]') as HTMLButtonElement | null;
      expect(button?.disabled).toBe(false);
      return button as HTMLButtonElement;
    });
    await userEvent.click(stop);
    await waitFor(() =>
      expect(canvasElement.querySelector('[data-testid="agentic-status"]')?.getAttribute('data-status')).toBe(
        'cancelled'
      )
    );
  },
};

export const HierarchyRun: Story = {
  name: 'Hierarchy run',
  args: {
    hierarchy: 'hierarchy-ops',
  },
  play: async ({ canvasElement }) => {
    await waitFor(() => {
      expect(canvasElement.querySelector('[data-testid="agentic-hierarchy"]')?.textContent).toContain('Operations Pod');
      const orchestrator = canvasElement.querySelector('[data-testid="agentic-orchestrator"]') as HTMLSelectElement | null;
      expect(orchestrator?.value).toBe('ops-orchestrator');
    });
  },
};

export const NoAgents: Story = {
  name: 'No agents',
  decorators: [
    applicationConfig({
      providers: harnessStoryProviders(createHarnessStoryApi({ agents: () => of([]) })),
    }),
  ],
};

export const Loading: Story = {
  name: 'Loading',
  decorators: [
    applicationConfig({
      providers: harnessStoryProviders(createHarnessStoryApi({ agents: () => NEVER })),
    }),
  ],
};

export const RunError: Story = {
  name: 'Run error',
  args: {
    runId: 'run-agentic-error',
  },
  decorators: [
    applicationConfig({
      providers: harnessStoryProviders(
        createHarnessStoryApi({
          agenticRun: () => throwError(() => new globalThis.Error('Agentic run unavailable.')),
          agenticRunStreamUrl: () => STREAM_URL,
        })
      ),
    }),
  ],
  play: async ({ canvasElement }) => {
    await waitFor(() => {
      const alert = canvasElement.querySelector('[data-testid="agentic-error"]');
      expect(alert).not.toBeNull();
      expect(alert?.textContent).toContain('Agentic run unavailable.');
    });
  },
};

export const DarkMode: Story = {
  name: 'Dark mode',
  decorators: [
    (Story) => {
      const root = document.documentElement;
      root.classList.add('dcf-palette-dark');
      root.style.colorScheme = 'dark';
      localStorage.setItem('dcf-color-scheme', 'dark');
      return Story();
    },
  ],
  render: (args) => ({
    props: args,
    template: darkModeTemplate(
      `<ngx-decaf-harness-agentic-run
        [runId]="runId"
        [session]="session"
        [hierarchy]="hierarchy"
      ></ngx-decaf-harness-agentic-run>`,
      'Agentic Run Theme Colors'
    ).template,
  }),
};
