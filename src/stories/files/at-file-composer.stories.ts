/**
 * @module for-angular/stories/at-file-composer
 * @summary Storybook stories for the `@path` workspace reference composer.
 * @description Covers {@link AtFileComposerComponent} (draft, running, disabled and
 * settings-unavailable states) and {@link AtFileSettingsComponent} (panel with
 * global rules). The composer needs the files plugin backend for real
 * `@path` suggestions; without it the settings request fails and the composer
 * renders its localized error state, which counts as a covered state. The
 * closing `Dark mode` story enters dark through `enterDarkMode()` and carries
 * the in-canvas theme toggle.
 */
import { provideHttpClient } from '@angular/common/http';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { AtFileComposerComponent, AtFileSettingsComponent } from '@decaf-ts/for-angular/files';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate, enterDarkMode } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';

const valueChange = fn();
const sendEvent = fn();
const stopEvent = fn();
const slashQueryEvent = fn();
const openPathEvent = fn();

const meta: Meta<AtFileComposerComponent> = {
  title: 'Libraries/Files/At File Composer',
  component: AtFileComposerComponent,
  ...getStoryMeta([AtFileSettingsComponent, DcfThemeToggleButtonComponent], [provideHttpClient()], {
    args: {
      value: 'Summarize @src/index.ts for the release notes',
      sessionId: null,
      running: false,
      disabled: false,
      placeholder: null,
      valueChange,
      sendEvent,
      stopEvent,
      slashQueryEvent,
      openPathEvent,
    },
  }),
};
export default meta;
type Story = StoryObj<AtFileComposerComponent>;

/** A composer with a draft referencing a workspace path. */
export const Default: Story = {};

/** The composer while an agent roundtrip is in flight. */
export const Running: Story = {
  args: { running: true },
};

/** The composer fully disabled. */
export const Disabled: Story = {
  args: { disabled: true },
};

/**
 * The composer when the files plugin backend is unavailable: the settings
 * request fails and the localized error state renders.
 */
export const BackendUnavailable: Story = {};

/** The standalone settings panel with the built-in global rules. */
export const Settings: Story = {
  name: 'Settings panel',
  render: () => ({
    template: '<ngx-decaf-at-file-settings [workspace]="workspace" />',
    props: { workspace: '/work/app' },
  }),
};

/** The composer in dark mode, with the in-canvas theme toggle. */
export const DarkMode: Story = {
  name: 'Dark mode',
  decorators: [enterDarkMode()],
  render: (args) => ({
    ...darkModeTemplate(
      '<ngx-decaf-at-file-composer [value]="value" [running]="running" [disabled]="disabled" [placeholder]="placeholder"></ngx-decaf-at-file-composer>',
      'At File Composer Theme Colors',
      { frame: false }
    ),
    props: { ...args },
  }),
};
