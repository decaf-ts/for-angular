import type { Meta, StoryObj } from '@storybook/angular-vite';
import { applicationConfig } from '@storybook/angular-vite';
import { expect, fn, userEvent, waitFor } from 'storybook/test';
import { NEVER, of, throwError } from 'rxjs';
import { HarnessWorkspaceFilesTab } from '@decaf-ts/for-angular/harness-ui';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { directoryResult } from '../../harness-ui/testing/harness-fixtures';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';
import { createHarnessStoryApi, harnessStoryProviders } from '../utils/harness-story-data';

/**
 * @module stories/harness-workspace-files-tab
 * @description Storybook stories for `HarnessWorkspaceFilesTab` (`ngx-decaf-harness-workspace-files-tab`).
 * @summary Covers the `workspaceId` input and `fileSelected` output, the directory tree with
 * folder navigation and back-stack, the inline preview and its close action, the no-workspace,
 * loading, empty and error states, the preview error and the closing `Dark mode` story.
 */

const meta: Meta<HarnessWorkspaceFilesTab> = {
  title: 'Components/Harness/Workspace Files Tab',
  component: HarnessWorkspaceFilesTab,
  ...getStoryMeta([DcfThemeToggleButtonComponent], harnessStoryProviders(createHarnessStoryApi()), {
    argTypes: {
      workspaceId: { control: 'text', description: 'Workspace whose directory tree is listed' },
    },
    args: {
      workspaceId: 'ws-ops',
      fileSelected: fn(),
    },
  }),
};

export default meta;
type Story = StoryObj<HarnessWorkspaceFilesTab>;

function entryButton(canvasElement: HTMLElement, label: string): HTMLButtonElement | null {
  return (
    (Array.from(canvasElement.querySelectorAll('[data-testid="workspace-files-entry"]')).find((element) =>
      (element.textContent ?? '').includes(label)
    ) as HTMLButtonElement | undefined) ?? null
  );
}

export const Default: Story = {};

export const DirectoryNavigation: Story = {
  name: 'Directory navigation',
  play: async ({ canvasElement }) => {
    const docs = await waitFor(() => {
      const button = entryButton(canvasElement, 'docs');
      expect(button).not.toBeNull();
      return button as HTMLButtonElement;
    });
    await userEvent.click(docs);
    await waitFor(() =>
      expect(canvasElement.querySelector('[data-testid="workspace-files-path"]')?.textContent?.trim()).toBe('docs')
    );
    const runbook = await waitFor(() => {
      const button = entryButton(canvasElement, 'runbook.md');
      expect(button).not.toBeNull();
      return button as HTMLButtonElement;
    });
    await userEvent.click(runbook);
    await waitFor(() =>
      expect(canvasElement.querySelector('[data-testid="workspace-files-preview"]')?.textContent).toContain(
        'Incident runbook'
      )
    );
    const up = canvasElement.querySelector('[data-testid="workspace-files-up"]') as HTMLButtonElement;
    await userEvent.click(up);
    await waitFor(() =>
      expect(canvasElement.querySelector('[data-testid="workspace-files-path"]')?.textContent?.trim()).toBe('.')
    );
  },
};

export const FileSelected: Story = {
  name: 'File selected',
  play: async ({ canvasElement, args }) => {
    const readme = await waitFor(() => {
      const button = entryButton(canvasElement, 'README.md');
      expect(button).not.toBeNull();
      return button as HTMLButtonElement;
    });
    await userEvent.click(readme);
    await waitFor(() => {
      expect(args.fileSelected).toHaveBeenCalledWith({
        name: 'README.md',
        path: 'README.md',
        type: 'file',
      });
      expect(canvasElement.querySelector('[data-testid="workspace-files-preview"]')).not.toBeNull();
    });
    await userEvent.click(canvasElement.querySelector('[data-testid="workspace-files-preview-close"]') as HTMLButtonElement);
    await waitFor(() => expect(canvasElement.querySelector('[data-testid="workspace-files-preview"]')).toBeNull());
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
    const readme = await waitFor(() => {
      const button = entryButton(canvasElement, 'README.md');
      expect(button).not.toBeNull();
      return button as HTMLButtonElement;
    });
    await userEvent.click(readme);
    await waitFor(() => {
      const preview = canvasElement.querySelector('[data-testid="workspace-files-preview"]');
      expect(preview?.querySelector('[role="alert"]')?.textContent).toContain('File preview unavailable.');
    });
  },
};

export const NoWorkspace: Story = {
  name: 'No workspace',
  args: { workspaceId: null },
};

export const Loading: Story = {
  name: 'Loading',
  decorators: [
    applicationConfig({
      providers: harnessStoryProviders(createHarnessStoryApi({ workspaceFiles: () => NEVER })),
    }),
  ],
};

export const Error: Story = {
  name: 'Error',
  decorators: [
    applicationConfig({
      providers: harnessStoryProviders(
        createHarnessStoryApi({
          workspaceFiles: () => throwError(() => new globalThis.Error('Files unavailable.')),
        })
      ),
    }),
  ],
};

export const Empty: Story = {
  name: 'Empty',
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
      '<ngx-decaf-harness-workspace-files-tab [workspaceId]="workspaceId"></ngx-decaf-harness-workspace-files-tab>',
      'Workspace Files Tab Theme Colors'
    ).template,
  }),
};
