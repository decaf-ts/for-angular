import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { DcfDswSessionHeaderComponent } from '@decaf-ts/for-angular/agent';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';

/**
 * @module stories/agent/dsw-session-header
 * @description Storybook stories for `DcfDswSessionHeaderComponent` in the standard meta pattern.
 * @summary Covers the default header, the `Statuses` gallery with every value of the status union
 * (idle, running, done, error), the hidden status and menu states, the i18n key resolution and
 * fallback title, both projection slots (leading and actions) in `ComposedContent`, long content,
 * the `menuEvent` output wired with `fn()` and the closing `Dark mode` story — it enters in dark and
 * carries the in-canvas theme toggle.
 */
const meta: Meta<DcfDswSessionHeaderComponent> = {
  title: 'Libraries/Agent/DSW Session Header',
  component: DcfDswSessionHeaderComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    argTypes: {
      status: { control: 'select', options: ['idle', 'running', 'done', 'error'] },
      showStatus: { control: 'boolean' },
      showMenu: { control: 'boolean' },
    },
    args: {
      title: 'Release readiness',
      titleKey: '',
      titleFallback: 'Session',
      subtitle: 'Workspace: acme/release-1.4',
      status: 'idle',
      showStatus: true,
      showMenu: true,
      menuLabelKey: 'agent.dsw.session.menu',
      menuLabelFallback: 'Session actions',
      className: '',
      uid: 'dsw-session-header-story',
      locale: '',
      refreshing: false,
      enableDarkMode: true,
      menuEvent: fn(),
    },
  }),
};
export default meta;
type Story = StoryObj<DcfDswSessionHeaderComponent>;

export const Default: Story = {};

export const Statuses: Story = {
  name: 'Statuses',
  render: () => ({
    template: `
      <div class="max-w-2xl space-y-3">
        <ngx-decaf-dsw-session-header title="Idle session" subtitle="Waiting for a prompt" status="idle" />
        <ngx-decaf-dsw-session-header title="Running session" subtitle="The agent is executing tools" status="running" [showMenu]="true" />
        <ngx-decaf-dsw-session-header title="Done session" subtitle="Run completed" status="done" />
        <ngx-decaf-dsw-session-header title="Error session" subtitle="Run failed" status="error" />
      </div>
    `,
  }),
};

export const WithoutStatus: Story = {
  name: 'Without status',
  args: { showStatus: false },
};

export const WithoutMenu: Story = {
  name: 'Without menu',
  args: { showMenu: false },
};

export const I18nKeys: Story = {
  name: 'i18n keys',
  args: { titleKey: 'agent.dsw.session.title', title: '', titleFallback: 'Fallback title' },
};

export const FallbackTitle: Story = {
  name: 'Fallback title',
  args: { titleKey: 'agent.dsw.session.unknown', title: '', titleFallback: 'Custom fallback title' },
};

export const ComposedContent: Story = {
  name: 'Composed content',
  render: () => ({
    props: { onMenu: fn() },
    template: `
      <div class="max-w-2xl">
        <ngx-decaf-dsw-session-header
          title="Release readiness"
          subtitle="Workspace: acme/release-1.4"
          status="running"
          [showMenu]="true"
          (menuEvent)="onMenu()"
        >
          <span dswSessionHeaderLeading class="text-sm text-gray-500">←</span>
          <button type="button" dswSessionHeaderActions class="rounded border border-gray-300 px-2 py-1 text-xs">Share</button>
        </ngx-decaf-dsw-session-header>
      </div>
    `,
  }),
};

export const LongContent: Story = {
  name: 'Long content',
  args: {
    title: 'Release readiness review across the European analytics and automation workspace',
    subtitle: 'Workspace: acme/european-release-programme-1.4 · 18 open tasks · 4 blocking checks',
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
    props: { emit: fn() },
    ...darkModeTemplate(
      `
      <div class="max-w-2xl space-y-3">
        <ngx-decaf-dsw-session-header title="Running session" subtitle="The agent is executing tools" status="running" [showMenu]="true" (menuEvent)="emit()" />
        <ngx-decaf-dsw-session-header title="Done session" subtitle="Run completed" status="done" />
        <ngx-decaf-dsw-session-header title="Error session" subtitle="Run failed" status="error" />
      </div>
      `,
      'DSW Session Header Theme Colors'
    ),
  }),
};
