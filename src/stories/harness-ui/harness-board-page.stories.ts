import type { Meta, StoryObj } from '@storybook/angular-vite';
import { applicationConfig } from '@storybook/angular-vite';
import { expect, userEvent, waitFor } from 'storybook/test';
import { NEVER, of, throwError } from 'rxjs';
import { HarnessBoardPage } from '@decaf-ts/for-angular/harness-ui';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';
import { createHarnessStoryApi, harnessStoryProviders } from '../utils/harness-story-data';

/**
 * @module stories/harness-board-page
 * @description Storybook stories for `HarnessBoardPage` (`ngx-decaf-harness-board-page`).
 * @summary Covers the API-backed board columns, the project scope input, the task drawer opened
 * from a card, source intake and its failure alert, the loading, error and empty states, and the
 * closing `Dark mode` story. Data comes from the shared `createHarnessStoryApi` story fake; the
 * page exposes no outputs.
 */

const meta: Meta<HarnessBoardPage> = {
  title: 'Components/Harness/Board',
  component: HarnessBoardPage,
  ...getStoryMeta(
    [DcfThemeToggleButtonComponent],
    harnessStoryProviders(createHarnessStoryApi()),
    {
      argTypes: {
        projectId: { control: 'text', description: 'Project scope forwarded to board and intake requests' },
      },
      args: {
        projectId: null,
      },
    },
    'page'
  ),
};

export default meta;
type Story = StoryObj<HarnessBoardPage>;

export const Default: Story = {};

export const ProjectScoped: Story = {
  name: 'Project scoped',
  args: { projectId: 'project-ops' },
};

export const TaskDrawer: Story = {
  name: 'Task drawer',
  play: async ({ canvasElement }) => {
    const card = canvasElement.querySelector('[data-testid="board-card-task-ops-1"]') as HTMLElement | null;
    expect(card).not.toBeNull();
    await userEvent.click(card as HTMLElement);
    await waitFor(() => expect(canvasElement.querySelector('[data-testid="board-drawer"]')).not.toBeNull());
  },
};

export const Intake: Story = {
  name: 'Intake',
  play: async ({ canvasElement }) => {
    const intake = canvasElement.querySelector('[data-testid="board-intake-jira"]') as HTMLButtonElement | null;
    expect(intake).not.toBeNull();
    await userEvent.click(intake as HTMLButtonElement);
    await waitFor(() => expect(canvasElement.querySelector('[data-testid="board-alert"]')).toBeNull());
    expect(canvasElement.querySelector('[data-testid="board-card-task-ops-1"]')).not.toBeNull();
  },
};

export const IntakeError: Story = {
  name: 'Intake error',
  decorators: [
    applicationConfig({
      providers: harnessStoryProviders(
        createHarnessStoryApi({
          boardIntake: () => throwError(() => new globalThis.Error('Intake source unavailable.')),
        })
      ),
    }),
  ],
  play: async ({ canvasElement }) => {
    const intake = canvasElement.querySelector('[data-testid="board-intake-jira"]') as HTMLButtonElement | null;
    expect(intake).not.toBeNull();
    await userEvent.click(intake as HTMLButtonElement);
    await waitFor(() => {
      const alert = canvasElement.querySelector('[data-testid="board-alert"]');
      expect(alert?.textContent).toContain('Intake source unavailable.');
    });
  },
};

export const Loading: Story = {
  name: 'Loading',
  decorators: [
    applicationConfig({
      providers: harnessStoryProviders(createHarnessStoryApi({ board: () => NEVER })),
    }),
  ],
};

export const Error: Story = {
  name: 'Error',
  decorators: [
    applicationConfig({
      providers: harnessStoryProviders(
        createHarnessStoryApi({
          board: () => throwError(() => new globalThis.Error('Board unavailable.')),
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
        createHarnessStoryApi({
          board: () => of({ columns: [], sources: [] }),
        })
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
      `<ngx-decaf-harness-board-page [projectId]="projectId"></ngx-decaf-harness-board-page>`,
      'Board Theme Colors'
    ).template,
  }),
};
