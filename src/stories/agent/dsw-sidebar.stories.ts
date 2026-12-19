import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { DcfDswSidebarComponent } from '@decaf-ts/for-angular/agent';
import type { DswSidebarPluginStatus } from '@decaf-ts/for-angular/agent';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';

const PLUGINS: DswSidebarPluginStatus[] = [
  { id: 'graph', label: 'Graph', state: 'active' },
  { id: 'files', label: 'Files', state: 'inactive', detail: 'Indexing workspace files' },
  { id: 'search', label: 'Search', state: 'error', detail: 'Index unavailable' },
];

const ACTIVE_PLUGINS: DswSidebarPluginStatus[] = [{ id: 'graph', label: 'Graph', state: 'active' }];
const INACTIVE_PLUGINS: DswSidebarPluginStatus[] = [
  { id: 'files', label: 'Files', state: 'inactive', detail: 'Indexing workspace files' },
];
const ERROR_PLUGINS: DswSidebarPluginStatus[] = [
  { id: 'search', label: 'Search', state: 'error', detail: 'Index unavailable' },
];

/**
 * @module stories/agent/dsw-sidebar
 * @description Storybook stories for `DcfDswSidebarComponent` in the standard meta pattern.
 * @summary Covers the expanded sidebar, the collapsed rail, the non-collapsible state, the
 * disabled new-session button, the `Plugin states` gallery with active, inactive and error
 * plugins, the empty and hidden plugin status states, title key resolution and fallback title,
 * long titles, every projection slot (brand, sessions, footer) in `ComposedContent`, every
 * output wired with `fn()` and the closing `Dark mode` story — it enters in dark and carries the
 * in-canvas theme toggle.
 */
const meta: Meta<DcfDswSidebarComponent> = {
  title: 'Libraries/Agent/DSW Sidebar',
  component: DcfDswSidebarComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    argTypes: {
      collapsed: { control: 'boolean' },
      collapsible: { control: 'boolean' },
      newSessionDisabled: { control: 'boolean' },
      showPluginStatus: { control: 'boolean' },
      plugins: { control: 'object' },
    },
    args: {
      collapsed: false,
      collapsible: true,
      title: '',
      titleKey: 'agent.dsw.sidebar.title',
      titleFallback: 'Harness',
      newSessionLabelKey: 'agent.dsw.sidebar.newSession',
      newSessionLabelFallback: 'New session',
      newSessionDisabled: false,
      plugins: PLUGINS,
      showPluginStatus: true,
      ariaLabelKey: '',
      ariaLabelFallback: 'Sidebar',
      sessionsLabelKey: 'agent.dsw.sidebar.sessions',
      sessionsLabelFallback: 'Sessions',
      pluginsLabelKey: 'agent.dsw.sidebar.plugins',
      pluginsLabelFallback: 'Plugin status',
      collapseLabelKey: 'agent.dsw.sidebar.collapse',
      collapseLabelFallback: 'Collapse sidebar',
      expandLabelKey: 'agent.dsw.sidebar.expand',
      expandLabelFallback: 'Expand sidebar',
      className: '',
      uid: 'dsw-sidebar-story',
      locale: '',
      refreshing: false,
      enableDarkMode: true,
      newSessionEvent: fn(),
      pluginOpenEvent: fn(),
      collapseChangeEvent: fn(),
    },
  }),
};
export default meta;
type Story = StoryObj<DcfDswSidebarComponent>;

export const Default: Story = {};

export const Collapsed: Story = {
  args: { collapsed: true },
};

export const NotCollapsible: Story = {
  name: 'Not collapsible',
  args: { collapsible: false },
};

export const NewSessionDisabled: Story = {
  name: 'New session disabled',
  args: { newSessionDisabled: true },
};

export const PluginStates: Story = {
  name: 'Plugin states',
  render: () => ({
    props: {
      activePlugins: ACTIVE_PLUGINS,
      inactivePlugins: INACTIVE_PLUGINS,
      errorPlugins: ERROR_PLUGINS,
    },
    template: `
      <div class="flex h-72 gap-4">
        <ngx-decaf-dsw-sidebar titleKey="" titleFallback="Active plugin" [plugins]="activePlugins" />
        <ngx-decaf-dsw-sidebar titleKey="" titleFallback="Inactive plugin" [plugins]="inactivePlugins" />
        <ngx-decaf-dsw-sidebar titleKey="" titleFallback="Error plugin" [plugins]="errorPlugins" />
      </div>
    `,
  }),
};

export const NoPlugins: Story = {
  name: 'No plugins',
  args: { plugins: [] },
};

export const HiddenPluginStatus: Story = {
  name: 'Hidden plugin status',
  args: { showPluginStatus: false },
};

export const FallbackTitle: Story = {
  name: 'Fallback title',
  args: { titleKey: '', title: '', titleFallback: 'Acme workspace' },
};

export const LongContent: Story = {
  name: 'Long content',
  args: {
    titleKey: '',
    title: 'Analytics and automation workspace for the European release programme',
  },
};

export const ComposedContent: Story = {
  name: 'Composed content',
  render: (args) => ({
    props: args,
    template: `
      <div class="flex h-72 gap-4">
        <ngx-decaf-dsw-sidebar
          [collapsed]="collapsed"
          [collapsible]="collapsible"
          [title]="title"
          [titleKey]="titleKey"
          [titleFallback]="titleFallback"
          [newSessionLabelKey]="newSessionLabelKey"
          [newSessionLabelFallback]="newSessionLabelFallback"
          [newSessionDisabled]="newSessionDisabled"
          [plugins]="plugins"
          [showPluginStatus]="showPluginStatus"
          [ariaLabelKey]="ariaLabelKey"
          [ariaLabelFallback]="ariaLabelFallback"
          [sessionsLabelKey]="sessionsLabelKey"
          [sessionsLabelFallback]="sessionsLabelFallback"
          [pluginsLabelKey]="pluginsLabelKey"
          [pluginsLabelFallback]="pluginsLabelFallback"
          [collapseLabelKey]="collapseLabelKey"
          [collapseLabelFallback]="collapseLabelFallback"
          [expandLabelKey]="expandLabelKey"
          [expandLabelFallback]="expandLabelFallback"
          (newSessionEvent)="newSessionEvent()"
          (pluginOpenEvent)="pluginOpenEvent($event)"
          (collapseChangeEvent)="collapseChangeEvent($event)"
        >
          <span dswSidebarBrand class="text-base">◆</span>
          <div dswSidebarSessions class="space-y-1 p-1 text-sm">
            <p>Release notes session</p>
            <p>Incident triage</p>
          </div>
          <span dswSidebarFooter class="text-xs text-gray-500">v1.4.0</span>
        </ngx-decaf-dsw-sidebar>
      </div>
    `,
  }),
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
    props: { darkPlugins: PLUGINS },
    ...darkModeTemplate(
      `
      <div class="flex h-72">
        <ngx-decaf-dsw-sidebar [plugins]="darkPlugins" titleFallback="Harness">
          <span dswSidebarBrand class="text-base">◆</span>
          <div dswSidebarSessions class="space-y-1 p-1 text-sm">
            <p>Release notes session</p>
            <p>Incident triage</p>
          </div>
          <span dswSidebarFooter class="text-xs text-gray-400">v1.4.0</span>
        </ngx-decaf-dsw-sidebar>
      </div>
      `,
      'DSW Sidebar Theme Colors'
    ),
  }),
};
