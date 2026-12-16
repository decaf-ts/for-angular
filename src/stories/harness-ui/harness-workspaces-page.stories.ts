import type { Meta, StoryObj } from '@storybook/angular-vite';
import { applicationConfig } from '@storybook/angular-vite';
import { expect, fn, userEvent, waitFor } from 'storybook/test';
import { NEVER, of, throwError } from 'rxjs';
import { HarnessWorkspacesPage } from '@decaf-ts/for-angular/harness-ui';
import type { TerminalInteractionSnapshot } from '@decaf-ts/for-angular/terminal';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { directoryResult } from '../../harness-ui/testing/harness-fixtures';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';
import { createHarnessStoryApi, harnessStoryProviders } from '../utils/harness-story-data';

/**
 * @module stories/harness-workspaces-page
 * @description Storybook stories for `HarnessWorkspacesPage` (`ngx-decaf-harness-workspaces-page`).
 * @summary Covers the API-backed workspace list, activity sessions and index tag, workspace
 * switching, the files tree and inline preview, the terminal interaction input, the session open
 * output, archiving a session, the new-workspace dialog, folder browser and creation flow, the
 * loading, error and empty states, and the closing `Dark mode` story.
 */

const TERMINAL_INTERACTIONS: TerminalInteractionSnapshot[] = [
  {
    id: 'term-1',
    sessionId: 'session-ops-1',
    kind: 'approval',
    status: 'pending',
    payload: {
      toolName: 'npm test',
      toolDescription: 'Run the operations workspace test suite.',
      arguments: { command: 'npm test -- --run' },
    },
    createdAt: 1_700_000_000_000,
    updatedAt: 1_700_000_000_000,
  },
];

const meta: Meta<HarnessWorkspacesPage> = {
  title: 'Components/Harness/Workspaces',
  component: HarnessWorkspacesPage,
  ...getStoryMeta(
    [DcfThemeToggleButtonComponent],
    harnessStoryProviders(createHarnessStoryApi()),
    {
      argTypes: {
        terminalInteractions: {
          control: false,
          description: 'Pending terminal interactions forwarded to the embedded terminal surface',
        },
      },
      args: {
        terminalInteractions: [],
        sessionOpen: fn(),
      },
    },
    'page'
  ),
};

export default meta;
type Story = StoryObj<HarnessWorkspacesPage>;

function findButton(canvasElement: HTMLElement, selector: string, label: string): HTMLButtonElement | null {
  return (
    (Array.from(canvasElement.querySelectorAll(selector)).find((element) =>
      (element.textContent ?? '').includes(label)
    ) as HTMLButtonElement | undefined) ?? null
  );
}

export const Default: Story = {};

export const WorkspaceSwitch: Story = {
  name: 'Workspace switch',
  play: async ({ canvasElement }) => {
    const hr = await waitFor(() => {
      const button = canvasElement.querySelector('[data-testid="workspace-ws-hr"]') as HTMLButtonElement | null;
      expect(button).not.toBeNull();
      return button as HTMLButtonElement;
    });
    await userEvent.click(hr);
    await waitFor(() => {
      expect(canvasElement.querySelector('[data-testid="workspace-ws-hr"]')?.getAttribute('aria-current')).toBe('true');
      expect(canvasElement.querySelector('[data-testid="workspace-session-session-hr-1"]')).not.toBeNull();
    });
  },
};

export const FilePreview: Story = {
  name: 'File preview',
  play: async ({ canvasElement }) => {
    const entry = await waitFor(() => {
      const button = findButton(canvasElement, '[data-testid="workspaces-entry"]', 'README.md');
      expect(button).not.toBeNull();
      return button as HTMLButtonElement;
    });
    await userEvent.click(entry);
    await waitFor(() =>
      expect(canvasElement.querySelector('[data-testid="workspaces-editor-surface"]')?.textContent).toContain(
        'Harness workspace'
      )
    );
  },
};

export const DirectoryNavigation: Story = {
  name: 'Directory navigation',
  play: async ({ canvasElement }) => {
    const docs = await waitFor(() => {
      const button = findButton(canvasElement, '[data-testid="workspaces-entry"]', 'docs');
      expect(button).not.toBeNull();
      return button as HTMLButtonElement;
    });
    await userEvent.click(docs);
    const runbook = await waitFor(() => {
      const button = findButton(canvasElement, '[data-testid="workspaces-entry"]', 'runbook.md');
      expect(button).not.toBeNull();
      return button as HTMLButtonElement;
    });
    await userEvent.click(runbook);
    await waitFor(() =>
      expect(canvasElement.querySelector('[data-testid="workspaces-editor-surface"]')?.textContent).toContain(
        'Incident runbook'
      )
    );
  },
};

export const PreviewError: Story = {
  name: 'Preview error',
  decorators: [
    applicationConfig({
      providers: harnessStoryProviders(
        createHarnessStoryApi({
          workspaceFile: () => throwError(() => new globalThis.Error('File preview unavailable.')),
        })
      ),
    }),
  ],
  play: async ({ canvasElement }) => {
    const entry = await waitFor(() => {
      const button = findButton(canvasElement, '[data-testid="workspaces-entry"]', 'README.md');
      expect(button).not.toBeNull();
      return button as HTMLButtonElement;
    });
    await userEvent.click(entry);
    await waitFor(() => {
      const alert = canvasElement.querySelector('[data-testid="workspaces-editor-error"]');
      expect(alert?.textContent).toContain('File preview unavailable.');
    });
  },
};

export const SessionOpen: Story = {
  name: 'Session open',
  play: async ({ canvasElement, args }) => {
    const open = await waitFor(() => {
      const button = canvasElement.querySelector(
        '[data-testid="workspace-session-open-session-ops-1"]'
      ) as HTMLButtonElement | null;
      expect(button).not.toBeNull();
      return button as HTMLButtonElement;
    });
    await userEvent.click(open);
    await waitFor(() =>
      expect(args.sessionOpen).toHaveBeenCalledWith({ workspaceId: 'ws-ops', sessionId: 'session-ops-1' })
    );
  },
};

export const ArchiveSession: Story = {
  name: 'Archive session',
  play: async ({ canvasElement }) => {
    const archive = await waitFor(() => {
      const button = canvasElement.querySelector(
        '[data-testid="workspace-session-archive-session-ops-1"]'
      ) as HTMLButtonElement | null;
      expect(button).not.toBeNull();
      return button as HTMLButtonElement;
    });
    await userEvent.click(archive);
    await waitFor(() => {
      expect(canvasElement.querySelector('[data-testid="workspace-archived-session-session-ops-1"]')).not.toBeNull();
      expect(canvasElement.querySelector('[data-testid="workspace-session-session-ops-1"]')).toBeNull();
    });
  },
};

export const TerminalInteractions: Story = {
  name: 'Terminal interactions',
  args: {
    terminalInteractions: TERMINAL_INTERACTIONS,
  },
  play: async ({ canvasElement }) => {
    await waitFor(() => {
      expect(canvasElement.querySelector('.terminal-surface__count-value')?.textContent?.trim()).toBe('1');
      expect(canvasElement.querySelector('.terminal-surface__item-label')?.textContent).toContain('npm test');
    });
  },
};

export const NewWorkspaceDialog: Story = {
  name: 'New workspace dialog',
  play: async ({ canvasElement }) => {
    const open = await waitFor(() => {
      const button = canvasElement.querySelector('[data-testid="new-workspace-open"]') as HTMLButtonElement | null;
      expect(button).not.toBeNull();
      return button as HTMLButtonElement;
    });
    await userEvent.click(open);
    await waitFor(() => expect(canvasElement.querySelector('[data-testid="new-workspace-form"]')).not.toBeNull());
    const browse = canvasElement.querySelector('[data-testid="new-workspace-browse"]') as HTMLButtonElement;
    await userEvent.click(browse);
    await waitFor(() => {
      expect(canvasElement.querySelector('[data-testid="new-workspace-browser"]')).not.toBeNull();
      expect(canvasElement.querySelector('[data-testid="new-workspace-browser-entry-ops-hub"]')).not.toBeNull();
    });
  },
};

export const CreateWorkspace: Story = {
  name: 'Create workspace',
  play: async ({ canvasElement }) => {
    const open = await waitFor(() => {
      const button = canvasElement.querySelector('[data-testid="new-workspace-open"]') as HTMLButtonElement | null;
      expect(button).not.toBeNull();
      return button as HTMLButtonElement;
    });
    await userEvent.click(open);
    await waitFor(() => expect(canvasElement.querySelector('[data-testid="new-workspace-form"]')).not.toBeNull());
    const path = canvasElement.querySelector('[data-testid="new-workspace-path"]') as HTMLInputElement;
    const title = canvasElement.querySelector('[data-testid="new-workspace-title"]') as HTMLInputElement;
    await userEvent.type(path, '/workspaces/ops-sandbox');
    await userEvent.type(title, 'Ops Sandbox');
    const submit = canvasElement.querySelector('[data-testid="new-workspace-submit"]') as HTMLButtonElement;
    await waitFor(() => expect(submit.disabled).toBe(false));
    await userEvent.click(submit);
    await waitFor(() => {
      const notice = canvasElement.querySelector('[data-testid="new-workspace-success"]');
      expect(notice?.textContent).toContain('Ops Sandbox');
      expect(canvasElement.querySelector('[data-testid="workspace-ws-created-3"]')).not.toBeNull();
    });
  },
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
          workspaces: () => throwError(() => new globalThis.Error('Workspaces unavailable.')),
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

export const EmptyFiles: Story = {
  name: 'Empty files',
  decorators: [
    applicationConfig({
      providers: harnessStoryProviders(
        createHarnessStoryApi({ workspaceFiles: () => of(directoryResult({ path: '.', entries: [] })) })
      ),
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
      `<ngx-decaf-harness-workspaces-page
        [terminalInteractions]="terminalInteractions"
      ></ngx-decaf-harness-workspaces-page>`,
      'Workspaces Theme Colors'
    ).template,
  }),
};
