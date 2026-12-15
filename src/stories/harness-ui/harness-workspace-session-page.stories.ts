import type { Meta, StoryObj } from '@storybook/angular-vite';
import { applicationConfig } from '@storybook/angular-vite';
import { expect, userEvent, waitFor } from 'storybook/test';
import { NEVER, of, throwError } from 'rxjs';
import { HarnessWorkspaceSessionPage } from '@decaf-ts/for-angular/harness-ui';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { agenticSessionEvent } from '../../harness-ui/testing/harness-fixtures';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';
import { createHarnessStoryApi, harnessStoryProviders } from '../utils/harness-story-data';

/**
 * @module stories/harness-workspace-session-page
 * @description Storybook stories for `HarnessWorkspaceSessionPage` (`ngx-decaf-harness-workspace-session`).
 * @summary Covers the `workspaceId` input, the session list and transcript messages, session
 * switching, the run graph, changed-files and checks tabs, the usage/cost tab, the loading, error,
 * empty and transcript-error states, and the closing `Dark mode` story. The page exposes no
 * outputs.
 */

const PATCH = [
  '*** Update File: src/app.ts',
  '@@ -1 +1,2 @@',
  ' const keep = true;',
  '+const fresh = 1;',
  '-const stale = 0;',
].join('\n');

const TOOL_SESSION_EVENTS = [
  agenticSessionEvent({
    id: 'session-ops-1:1',
    sessionId: 'session-ops-1',
    seq: 1,
    type: 'user/message',
    payload: { content: 'Please update the page.' },
  }),
  agenticSessionEvent({
    id: 'session-ops-1:2',
    sessionId: 'session-ops-1',
    seq: 2,
    type: 'tool/call',
    payload: { call: { id: 'call-1', name: 'apply_patch' }, arguments: PATCH },
  }),
  agenticSessionEvent({
    id: 'session-ops-1:3',
    sessionId: 'session-ops-1',
    seq: 3,
    type: 'tool/result',
    payload: { call: { id: 'call-1', name: 'apply_patch' }, result: { content: 'applied', isError: false } },
  }),
  agenticSessionEvent({
    id: 'session-ops-1:4',
    sessionId: 'session-ops-1',
    seq: 4,
    type: 'tool/call',
    payload: { call: { id: 'check-1', name: 'npm test' }, arguments: { command: 'npm test' } },
  }),
  agenticSessionEvent({
    id: 'session-ops-1:5',
    sessionId: 'session-ops-1',
    seq: 5,
    type: 'tool/result',
    payload: { call: { id: 'check-1', name: 'npm test' }, result: { content: 'all green', isError: false } },
  }),
];

const meta: Meta<HarnessWorkspaceSessionPage> = {
  title: 'Components/Harness/Workspace Session',
  component: HarnessWorkspaceSessionPage,
  ...getStoryMeta(
    [DcfThemeToggleButtonComponent],
    harnessStoryProviders(createHarnessStoryApi()),
    {
      argTypes: {
        workspaceId: { control: 'text', description: 'Workspace id whose sessions and transcript are shown' },
      },
      args: {
        workspaceId: 'ws-ops',
      },
    },
    'page'
  ),
};

export default meta;
type Story = StoryObj<HarnessWorkspaceSessionPage>;

export const Default: Story = {};

export const SessionSwitch: Story = {
  name: 'Session switch',
  play: async ({ canvasElement }) => {
    const second = await waitFor(() => {
      const button = canvasElement.querySelector('[data-testid="workspace-session-session-ops-2"]') as HTMLButtonElement | null;
      expect(button).not.toBeNull();
      return button as HTMLButtonElement;
    });
    await userEvent.click(second);
    await waitFor(() => expect(second.classList.contains('is-active')).toBe(true));
  },
};

export const GraphTab: Story = {
  name: 'Run graph tab',
  play: async ({ canvasElement }) => {
    await waitFor(() =>
      expect(canvasElement.querySelector('ngx-decaf-run-graph-mini')).not.toBeNull()
    );
    expect(canvasElement.querySelector('[data-testid="workspace-session-tab-graph"]')?.classList.contains('is-active')).toBe(
      true
    );
  },
};

export const FilesAndChecksTabs: Story = {
  name: 'Files and checks tabs',
  decorators: [
    applicationConfig({
      providers: harnessStoryProviders(createHarnessStoryApi({ sessionEvents: () => of(TOOL_SESSION_EVENTS) })),
    }),
  ],
  play: async ({ canvasElement }) => {
    await waitFor(() =>
      expect(canvasElement.querySelector('[data-testid="workspace-session-tool-apply_patch"]')).not.toBeNull()
    );
    await userEvent.click(canvasElement.querySelector('[data-testid="workspace-session-tab-files"]') as HTMLButtonElement);
    await waitFor(() => {
      const changed = canvasElement.querySelector('[data-testid="workspace-session-changed"]');
      expect(changed?.textContent).toContain('src/app.ts');
      expect(changed?.textContent).toContain('+1');
      expect(changed?.textContent).toContain('-1');
    });
    await userEvent.click(canvasElement.querySelector('[data-testid="workspace-session-tab-checks"]') as HTMLButtonElement);
    await waitFor(() =>
      expect(canvasElement.querySelector('[data-testid="workspace-session-check"]')?.textContent).toContain('npm test')
    );
  },
};

export const UsageTab: Story = {
  name: 'Usage tab',
  play: async ({ canvasElement }) => {
    const tab = await waitFor(() => {
      const button = canvasElement.querySelector('[data-testid="workspace-session-tab-usage"]') as HTMLButtonElement | null;
      expect(button).not.toBeNull();
      return button as HTMLButtonElement;
    });
    await userEvent.click(tab);
    await waitFor(() => {
      const cost = canvasElement.querySelector('[data-testid="workspace-session-cost"]');
      expect(cost?.textContent).toContain('2.15');
    });
  },
};

export const TranscriptError: Story = {
  name: 'Transcript error',
  decorators: [
    applicationConfig({
      providers: harnessStoryProviders(
        createHarnessStoryApi({
          sessionEvents: () => throwError(() => new globalThis.Error('Transcript unavailable.')),
        })
      ),
    }),
  ],
};

export const Loading: Story = {
  name: 'Loading',
  decorators: [
    applicationConfig({
      providers: harnessStoryProviders(createHarnessStoryApi({ workspaces: () => NEVER })),
    }),
  ],
};

export const Error: Story = {
  name: 'Error',
  decorators: [
    applicationConfig({
      providers: harnessStoryProviders(
        createHarnessStoryApi({
          workspaces: () => throwError(() => new globalThis.Error('Workspace session unavailable.')),
        })
      ),
    }),
  ],
};

export const Empty: Story = {
  name: 'Empty',
  decorators: [
    applicationConfig({
      providers: harnessStoryProviders(createHarnessStoryApi({ workspaces: () => of([]) })),
    }),
  ],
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
      '<ngx-decaf-harness-workspace-session [workspaceId]="workspaceId"></ngx-decaf-harness-workspace-session>',
      'Workspace Session Theme Colors'
    ).template,
  }),
};
