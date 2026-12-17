import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, fn, userEvent } from 'storybook/test';
import { of } from 'rxjs';
import { AtFileSettingsComponent, AtFileService, type AtFileSettings } from '@decaf-ts/for-angular/files';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate, enterDarkMode } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';

/**
 * @module stories/files/at-file-settings
 * @description Storybook stories for `AtFileSettingsComponent` (`ngx-decaf-at-file-settings`).
 * @summary Covers the panel loaded from a stubbed `AtFileService` with the global rules
 * (`Default`), the workspace scope with its own entry (`Workspace`), and the closing `Dark mode`
 * story — it enters in dark and carries the in-canvas theme toggle. The error, saving and empty
 * states are covered by the component spec, which drives the HTTP layer directly.
 */

const SETTINGS: AtFileSettings = {
  enabled: true,
  ignoreFiles: ['desktop.ini', 'Thumbs.db', '.DS_Store'],
  ignoreFilesConfigured: true,
  workspaceIgnoreFiles: [{ workspace: '/work/app', ignoreFiles: ['node_modules', '*.log'] }],
  ignorePastedMentions: true,
};

const updateSettings = fn();

function applyUpdate(update: { field: string; value: unknown }): AtFileSettings {
  return { ...SETTINGS, [update.field]: update.value } as AtFileSettings;
}

/** Stubbed files client so the panel renders its rules without a backend. */
export const atFileServiceStub = {
  getSettings: () => of(SETTINGS),
  updateSettings: (update: { field: string; value: unknown }) => {
    updateSettings(update);
    return of(applyUpdate(update));
  },
  search: () => of({ files: [], truncated: false }),
  invalidate: () => undefined,
};

const meta: Meta<AtFileSettingsComponent> = {
  title: 'Libraries/Files/At File Settings',
  component: AtFileSettingsComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [{ provide: AtFileService, useValue: atFileServiceStub }], {
    args: {
      workspace: '',
    },
  }),
  // The stub is a provider value imported by the story spec, not a story.
  excludeStories: ['atFileServiceStub'],
};
export default meta;
type Story = StoryObj<AtFileSettingsComponent>;

export const Default: Story = {};

export const Workspace: Story = {
  name: 'Workspace',
  args: { workspace: '/work/app' },
  play: async ({ canvasElement }) => {
    const tabs = canvasElement.querySelectorAll('.at-file-settings__tab');
    await userEvent.click(tabs[1] as HTMLElement);
    await expect(canvasElement.textContent).toContain('node_modules');
  },
};

export const DarkMode: Story = {
  name: 'Dark mode',
  decorators: [enterDarkMode()],
  render: () => ({
    ...darkModeTemplate(
      '<ngx-decaf-at-file-settings></ngx-decaf-at-file-settings>',
      'At File Settings Theme Colors'
    ),
  }),
};
