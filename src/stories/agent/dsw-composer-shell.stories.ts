import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { DcfDswComposerShellComponent, DswComposerSlotDirective } from '@decaf-ts/for-angular/agent';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';

/**
 * @module stories/agent/dsw-composer-shell
 * @description Storybook stories for `DcfDswComposerShellComponent` in the standard meta pattern.
 * @summary Covers the draft shell, the running state, the disabled state, the permissions tool
 * (active and inactive), the plain and i18n-key notices, every projection slot (accessory,
 * dock, tools, footer) in `ComposedContent`, long multi-line drafts, every output wired with
 * `fn()` and the closing `Dark mode` story — it enters in dark and carries the in-canvas theme
 * toggle.
 */
const meta: Meta<DcfDswComposerShellComponent> = {
  title: 'Libraries/Agent/DSW Composer Shell',
  component: DcfDswComposerShellComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent, DswComposerSlotDirective], [], {
    argTypes: {
      value: { control: 'text' },
      running: { control: 'boolean' },
      disabled: { control: 'boolean' },
      showPermissions: { control: 'boolean' },
      permissionsActive: { control: 'boolean' },
    },
    args: {
      value: 'Draft a release note for the new sidebar.',
      running: false,
      disabled: false,
      placeholder: 'Message the workspace…',
      minRows: 1,
      maxRows: 6,
      notice: '',
      noticeKey: '',
      showPermissions: false,
      permissionsActive: false,
      permissionsLabelKey: 'agent.dsw.composer.permissions',
      permissionsLabelFallback: 'Permissions',
      className: '',
      uid: 'dsw-composer-shell-story',
      locale: '',
      refreshing: false,
      enableDarkMode: true,
      sendEvent: fn(),
      stopEvent: fn(),
      valueChange: fn(),
      slashQueryEvent: fn(),
      permissionsOpenEvent: fn(),
    },
  }),
};
export default meta;
type Story = StoryObj<DcfDswComposerShellComponent>;

export const Default: Story = {};

export const Running: Story = {
  args: { running: true, value: 'Waiting for the agent…' },
};

export const Disabled: Story = {
  args: { disabled: true },
};

export const Permissions: Story = {
  args: { showPermissions: true, permissionsActive: false },
};

export const PermissionsActive: Story = {
  name: 'Permissions active',
  args: { showPermissions: true, permissionsActive: true },
};

export const Notice: Story = {
  args: { notice: 'Workspace memory is read-only in this session.' },
};

export const NoticeKey: Story = {
  name: 'Notice key',
  args: { noticeKey: 'agent.dsw.composer.notice', notice: '' },
};

export const ComposedContent: Story = {
  name: 'Composed content',
  args: { showPermissions: true, permissionsActive: true },
  render: (args) => ({
    props: args,
    template: `
      <div class="max-w-2xl">
        <ngx-decaf-dsw-composer-shell
          [value]="value"
          [running]="running"
          [disabled]="disabled"
          [placeholder]="placeholder"
          [minRows]="minRows"
          [maxRows]="maxRows"
          [notice]="notice"
          [noticeKey]="noticeKey"
          [showPermissions]="showPermissions"
          [permissionsActive]="permissionsActive"
          [permissionsLabelKey]="permissionsLabelKey"
          [permissionsLabelFallback]="permissionsLabelFallback"
          (sendEvent)="sendEvent($event)"
          (stopEvent)="stopEvent()"
          (valueChange)="valueChange($event)"
          (slashQueryEvent)="slashQueryEvent($event)"
          (permissionsOpenEvent)="permissionsOpenEvent()"
        >
          <span dswComposerDock class="text-xs text-gray-500">Session dock · workspace acme/release-1.4</span>
          <span dswComposerAccessory class="rounded bg-gray-100 px-2 py-1 text-xs text-gray-600">Model · GPT-5</span>
          <button type="button" dswComposerTools class="rounded border border-gray-300 px-2 py-1 text-xs">Attach</button>
          <span dswComposerFooter class="text-xs text-gray-500">Enter to send · Shift+Enter for a new line</span>
        </ngx-decaf-dsw-composer-shell>
      </div>
    `,
  }),
};

export const LongContent: Story = {
  name: 'Long content',
  args: {
    value:
      'Summarize the release blockers:\n- Sidebar collapse loses focus.\n- Composer notice overflows on narrow screens.\n- Settings drawer does not close on Escape.\n- Session header status label is stale.',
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
  render: () => ({
    props: {
      emit: fn(),
    },
    ...darkModeTemplate(
      `
      <div class="max-w-2xl">
        <ngx-decaf-dsw-composer-shell
          value="Draft a release note for the new sidebar."
          notice="Workspace memory is read-only in this session."
          [showPermissions]="true"
          [permissionsActive]="true"
          [permissionsLabelKey]="'agent.dsw.composer.permissions'"
          (permissionsOpenEvent)="emit()"
        >
          <span dswComposerDock class="text-xs text-gray-400">Session dock · acme/release-1.4</span>
          <span dswComposerAccessory class="rounded bg-gray-800 px-2 py-1 text-xs text-gray-300">Model · GPT-5</span>
          <span dswComposerFooter class="text-xs text-gray-400">Enter to send · Shift+Enter for a new line</span>
        </ngx-decaf-dsw-composer-shell>
      </div>
      `,
      'DSW Composer Shell Theme Colors'
    ),
  }),
};
