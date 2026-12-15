import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, fn, userEvent, waitFor } from 'storybook/test';
import { HarnessMemorySkillsComponent } from '@decaf-ts/for-angular/harness-ui';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from '../utils/dark-mode';
import { ops } from '../utils/harness-story-data';
import { getStoryMeta } from '../utils/story-meta';

/**
 * @module stories/harness-memory-skills
 * @description Storybook stories for `HarnessMemorySkillsComponent` (`ngx-decaf-harness-memory-skills`).
 * @summary Covers the available/unavailable surface, discovered skills with evolution opt-out,
 * empty catalogue, busy and error states, rename and merge previews with confirmation validation,
 * custom-root settings save, history ledger with undo, discovery refresh, the `applyRequest`,
 * `historyRequest`, `settingsSave`, `discoveryRefresh` and `undoRequest` outputs, and the closing
 * `Dark mode` story.
 */

const SKILL = ops.memorySkills.skills[0];
const CUSTOM_SKILL = ops.memorySkills.skills[1];

const meta: Meta<HarnessMemorySkillsComponent> = {
  title: 'Components/Harness/Memory Skills',
  component: HarnessMemorySkillsComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    argTypes: {
      skills: { control: false },
      links: { control: false },
      settings: { control: false },
      history: { control: false },
    },
    args: {
      ...ops.memorySkills,
      applyRequest: fn(),
      historyRequest: fn(),
      settingsSave: fn(),
      discoveryRefresh: fn(),
      undoRequest: fn(),
    },
  }),
};

export default meta;
type Story = StoryObj<HarnessMemorySkillsComponent>;

export const Default: Story = {};

export const Unavailable: Story = {
  name: 'Unavailable',
  args: { available: false },
};

export const Empty: Story = {
  name: 'Empty',
  args: { skills: [], history: [] },
};

export const Busy: Story = {
  name: 'Busy',
  args: { busy: true },
};

export const Error: Story = {
  name: 'Error',
  args: { error: 'Discovery failed: permission denied' },
};

export const Rename: Story = {
  name: 'Rename apply',
  play: async ({ canvasElement, args }) => {
    const renameButton = canvasElement.querySelector(
      `[data-testid="memory-rename-${SKILL.id}"]`
    ) as HTMLButtonElement;
    await userEvent.click(renameButton);
    await waitFor(() => expect(canvasElement.querySelector('[data-testid="memory-rename-panel"]')).not.toBeNull());
    const input = canvasElement.querySelector('[data-testid="memory-rename-name"]') as HTMLInputElement;
    await userEvent.clear(input);
    await userEvent.type(input, 'ops-runbook-search-v2');
    const apply = canvasElement.querySelector('[data-testid="memory-rename-apply"]') as HTMLButtonElement;
    await waitFor(() => expect(apply.disabled).toBe(false));
    await userEvent.click(apply);
    await waitFor(() => expect(args.applyRequest).toHaveBeenCalled());
  },
};

export const RenameValidation: Story = {
  name: 'Rename validation',
  play: async ({ canvasElement }) => {
    const renameButton = canvasElement.querySelector(
      `[data-testid="memory-rename-${CUSTOM_SKILL.id}"]`
    ) as HTMLButtonElement;
    await userEvent.click(renameButton);
    await waitFor(() => expect(canvasElement.querySelector('[data-testid="memory-rename-panel"]')).not.toBeNull());
    const input = canvasElement.querySelector('[data-testid="memory-rename-name"]') as HTMLInputElement;
    await userEvent.clear(input);
    await userEvent.type(input, 'Bad Name!');
    await waitFor(() => expect(canvasElement.querySelector('[data-testid="memory-preview-blocked"]')).not.toBeNull());
    expect((canvasElement.querySelector('[data-testid="memory-rename-apply"]') as HTMLButtonElement).disabled).toBe(
      true
    );
  },
};

export const Merge: Story = {
  name: 'Merge apply',
  play: async ({ canvasElement, args }) => {
    const mergeButton = canvasElement.querySelector(
      `[data-testid="memory-merge-${SKILL.id}"]`
    ) as HTMLButtonElement;
    await userEvent.click(mergeButton);
    await waitFor(() => expect(canvasElement.querySelector('[data-testid="memory-merge-panel"]')).not.toBeNull());
    const source = canvasElement.querySelector(
      `[data-testid="memory-merge-source-${CUSTOM_SKILL.id}"]`
    ) as HTMLInputElement;
    await userEvent.click(source);
    await waitFor(() => expect(canvasElement.querySelector('[data-testid="memory-merge-confirm-scope"]')).not.toBeNull());
    for (const testId of [
      'memory-merge-confirm-scope',
      'memory-merge-confirm-eval',
      'memory-merge-confirm-evolution',
    ]) {
      const checkbox = canvasElement.querySelector(`[data-testid="${testId}"]`) as HTMLInputElement;
      await userEvent.click(checkbox);
    }
    const apply = canvasElement.querySelector('[data-testid="memory-merge-apply"]') as HTMLButtonElement;
    await waitFor(() => expect(apply.disabled).toBe(false));
    await userEvent.click(apply);
    await waitFor(() => expect(args.applyRequest).toHaveBeenCalled());
  },
};

export const Settings: Story = {
  name: 'Settings',
  play: async ({ canvasElement, args }) => {
    await userEvent.click(canvasElement.querySelector('[data-testid="memory-root-open"]') as HTMLButtonElement);
    await waitFor(() => expect(canvasElement.querySelector('[data-testid="memory-root-panel"]')).not.toBeNull());
    await userEvent.click(canvasElement.querySelector('[data-testid="memory-root-save"]') as HTMLButtonElement);
    await waitFor(() => expect(args.settingsSave).toHaveBeenCalled());
  },
};

export const History: Story = {
  name: 'History and undo',
  play: async ({ canvasElement, args }) => {
    await userEvent.click(
      canvasElement.querySelector(`[data-testid="memory-history-${SKILL.id}"]`) as HTMLButtonElement
    );
    await waitFor(() => expect(args.historyRequest).toHaveBeenCalled());
    await waitFor(() => expect(canvasElement.querySelector('[data-testid="memory-history-panel"]')).not.toBeNull());
    await waitFor(() => expect(canvasElement.querySelector('[data-testid="memory-history-entry"]')).not.toBeNull());
    await userEvent.click(canvasElement.querySelector('[data-testid="memory-undo"]') as HTMLButtonElement);
    await waitFor(() => expect(args.undoRequest).toHaveBeenCalled());
  },
};

export const Refresh: Story = {
  name: 'Refresh',
  play: async ({ canvasElement, args }) => {
    await userEvent.click(
      canvasElement.querySelector('[data-testid="memory-discovery-refresh"]') as HTMLButtonElement
    );
    await waitFor(() => expect(args.discoveryRefresh).toHaveBeenCalled());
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
      '<ngx-decaf-harness-memory-skills [available]="available" [skills]="skills" [links]="links" [settings]="settings" [history]="history" [busy]="busy" [error]="error"></ngx-decaf-harness-memory-skills>',
      'Memory Skills Theme Colors'
    ).template,
  }),
};
