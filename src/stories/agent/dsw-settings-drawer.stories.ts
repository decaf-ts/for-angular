import { signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { model, Model, type ModelArg } from '@decaf-ts/decorator-validation';
import { uielement, uimodel } from '@decaf-ts/ui-decorators';
import { DcfDswSettingsDrawerComponent } from '@decaf-ts/for-angular/agent';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';

@uimodel('ngx-decaf-crud-form')
@model()
class DswWorkspaceSettingsModel extends Model {
  @uielement('ngx-decaf-crud-field', {
    label: 'agent.dsw.settings.fields.workspace.label',
    placeholder: 'agent.dsw.settings.fields.workspace.placeholder',
    type: 'text',
  })
  workspace!: string;

  @uielement('ngx-decaf-crud-field', {
    label: 'agent.dsw.settings.fields.autoSave.label',
    type: 'checkbox',
  })
  autoSave!: boolean;

  constructor(arg: ModelArg<DswWorkspaceSettingsModel> = {}) {
    super(arg);
  }
}

const SETTINGS_MODEL = new DswWorkspaceSettingsModel({
  workspace: 'acme/release-1.4',
  autoSave: true,
});

/**
 * @module stories/agent/dsw-settings-drawer
 * @description Storybook stories for `DcfDswSettingsDrawerComponent` in the standard meta pattern.
 * @summary Covers the open drawer with a renderer-backed settings model, the `panel` and `drawer`
 * variants, the empty state, the closed state with its reopen trigger, the open/close/Escape
 * interactions (close button, scrim click and Escape emit `openChange`/`dismissEvent`), the projected
 * content slot, custom fallback labels, every output wired with `fn()` and the closing
 * `Dark mode` story — it enters in dark and carries the in-canvas theme toggle.
 */
const meta: Meta<DcfDswSettingsDrawerComponent> = {
  title: 'Libraries/Agent/DSW Settings Drawer',
  component: DcfDswSettingsDrawerComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    argTypes: {
      open: { control: 'boolean' },
      variant: { control: 'inline-radio', options: ['drawer', 'panel'] },
      models: { control: 'object' },
    },
    args: {
      open: true,
      models: [],
      variant: 'drawer',
      titleKey: 'agent.dsw.settings.title',
      titleFallback: 'Settings',
      emptyKey: 'agent.dsw.settings.empty',
      emptyFallback: 'No settings available',
      closeLabelKey: 'agent.dsw.settings.close',
      closeLabelFallback: 'Close settings',
      className: '',
      uid: 'dsw-settings-drawer-story',
      locale: '',
      refreshing: false,
      enableDarkMode: true,
      openChange: fn(),
      dismissEvent: fn(),
    },
  }),
};
export default meta;
type Story = StoryObj<DcfDswSettingsDrawerComponent>;

function controlledRender(args: Story['args'], content = '') {
  const open = signal(args?.open ?? true);
  const onOpenChange = (next: boolean) => {
    (args?.openChange as unknown as ((value: boolean) => void) | undefined)?.(next);
    open.set(next);
  };
  return {
    props: { ...args, isOpen: open, onOpenChange },
    template: `
      <div class="relative min-h-[420px]">
        <button
          type="button"
          class="rounded-lg border border-gray-300 px-3 py-1.5 text-sm dark:border-gray-700"
          (click)="isOpen.set(true)"
        >
          Open settings
        </button>
        <ngx-decaf-dsw-settings-drawer
          [open]="isOpen()"
          [models]="models"
          [variant]="variant"
          [titleKey]="titleKey"
          [titleFallback]="titleFallback"
          [emptyKey]="emptyKey"
          [emptyFallback]="emptyFallback"
          [closeLabelKey]="closeLabelKey"
          [closeLabelFallback]="closeLabelFallback"
          [className]="className"
          [uid]="uid"
          [locale]="locale"
          [(refreshing)]="refreshing"
          [enableDarkMode]="enableDarkMode"
          (openChange)="onOpenChange($event)"
          (dismissEvent)="dismissEvent()"
        >${content}</ngx-decaf-dsw-settings-drawer>
      </div>
    `,
  };
}

export const Default: Story = {
  args: { models: [SETTINGS_MODEL] },
  render: (args) => controlledRender(args),
};

export const DrawerVariant: Story = {
  name: 'Drawer variant',
  args: { variant: 'drawer', models: [SETTINGS_MODEL] },
  render: (args) => controlledRender(args),
};

export const PanelVariant: Story = {
  name: 'Panel variant',
  args: { variant: 'panel', models: [SETTINGS_MODEL] },
  render: (args) => controlledRender(args),
};

export const Empty: Story = {
  args: { models: [] },
  render: (args) => controlledRender(args),
};

export const Closed: Story = {
  args: { open: false, models: [SETTINGS_MODEL] },
  render: (args) => controlledRender(args),
};

export const ProjectedContent: Story = {
  name: 'Projected content',
  args: { models: [SETTINGS_MODEL] },
  render: (args) =>
    controlledRender(
      args,
      '<p class="text-xs text-gray-500 dark:text-gray-400">Workspace preferences are synced with the backend on save.</p>'
    ),
};

export const CustomLabels: Story = {
  name: 'Custom labels',
  args: {
    models: [],
    titleKey: '',
    titleFallback: 'Workspace settings',
    emptyKey: '',
    emptyFallback: 'Nothing configured yet',
    closeLabelKey: '',
    closeLabelFallback: 'Dismiss settings',
  },
  render: (args) => controlledRender(args),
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
  render: () => ({
    props: { settingsModels: [SETTINGS_MODEL] },
    ...darkModeTemplate(
      `
      <div class="max-w-xl">
        <ngx-decaf-dsw-settings-drawer
          [open]="true"
          [models]="settingsModels"
          variant="panel"
        />
      </div>
      `,
      'DSW Settings Drawer Theme Colors'
    ),
  }),
};
