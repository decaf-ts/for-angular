import { FormControl, ReactiveFormsModule } from '@angular/forms';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { HarnessWorkspacePickerComponent } from '@decaf-ts/for-angular/harness-ui';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { workspaceView } from '../../harness-ui/testing/harness-fixtures';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';

/**
 * @module stories/harness-workspace-picker
 * @description Storybook stories for `HarnessWorkspacePickerComponent` (`ngx-decaf-harness-workspace-picker`).
 * @summary Covers the workspace list, an empty registry, a selected workspace, an unknown stored
 * id, the disabled control, long workspace names, and the closing `Dark mode` story.
 */

const WORKSPACES = [
  workspaceView({ workspaceId: 'ws-1', title: 'Main workspace', path: '/work/main' }),
  workspaceView({ workspaceId: 'ws-2', title: 'Scratch workspace', path: '/work/scratch' }),
  workspaceView({ workspaceId: 'ws-3', title: 'Release workspace', path: '/work/release' }),
];

const LONG_WORKSPACES = [
  workspaceView({
    workspaceId: 'ws-long-1',
    title: 'Platform engineering monorepo with every harness package linked locally',
    path: '/home/developer/workspaces/platform-engineering/harness-migration-2026',
  }),
  workspaceView({
    workspaceId: 'ws-long-2',
    title: 'Pharmaledger toolkit integration workspace',
    path: '/home/developer/workspaces/pharmaledger/_ptp/workspace/toolkit',
  }),
];

const meta: Meta<HarnessWorkspacePickerComponent> = {
  title: 'Components/Harness/Workspace Picker',
  component: HarnessWorkspacePickerComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent, ReactiveFormsModule], [], {
    argTypes: {
      workspaces: { control: false },
    },
    args: {
      workspaces: WORKSPACES,
      controlId: 'workspace-picker-story',
      testIdPrefix: 'workspace-picker-story',
    },
  }),
};

export default meta;
type Story = StoryObj<HarnessWorkspacePickerComponent>;

function formRender(value: string | null, disabled = false) {
  return (args: Story['args']) => {
    const control = new FormControl({ value, disabled });
    return {
      props: { ...args, control },
      template: `<ngx-decaf-harness-workspace-picker [workspaces]="workspaces" [controlId]="controlId" [testIdPrefix]="testIdPrefix" [formControl]="control"></ngx-decaf-harness-workspace-picker>`,
    };
  };
}

export const Default: Story = {};

export const Empty: Story = {
  name: 'Empty',
  args: { workspaces: [] },
};

export const Selected: Story = {
  name: 'Selected',
  render: formRender('ws-2'),
};

export const Unknown: Story = {
  name: 'Unknown',
  render: formRender('ws-missing'),
};

export const Disabled: Story = {
  name: 'Disabled',
  render: formRender('ws-1', true),
};

export const LongContent: Story = {
  name: 'Long content',
  args: { workspaces: LONG_WORKSPACES },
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
      '<ngx-decaf-harness-workspace-picker [workspaces]="workspaces" [controlId]="controlId" [testIdPrefix]="testIdPrefix"></ngx-decaf-harness-workspace-picker>',
      'Workspace Picker Theme Colors'
    ).template,
  }),
};
