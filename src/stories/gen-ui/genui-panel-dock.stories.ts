import { provideHttpClient } from '@angular/common/http';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { applicationConfig } from '@storybook/angular-vite';
import { expect, fn, userEvent, waitFor } from 'storybook/test';
import {
  GenuiPanelDockComponent,
  GenuiPanelService,
  provideGenui,
  type GenuiRenderContext,
  type GenuiSpec,
} from '@decaf-ts/for-angular/gen-ui';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';

/**
 * @module stories/gen-ui/genui-panel-dock
 * @description Storybook stories for `GenuiPanelDockComponent` (`ngx-decaf-genui-panel-dock`).
 * @summary Covers the open dock rendering a published session panel with the `action` and
 * `openLink` outputs wired with `fn()` and driven by `play`, the localized `panel.empty` empty
 * state, a tabbed panel switching tabs, the close button clearing the session and emitting
 * `closed`, and the closing `Dark mode` story — it enters in dark and carries the in-canvas theme
 * toggle.
 */
const action = fn();
const openLink = fn();
const closed = fn();

const CONTEXT: GenuiRenderContext = {
  sessionId: 'panel-story',
  blockId: 'block-1',
  specId: 'spec-1',
};

const DEFAULT_SPEC: GenuiSpec = {
  title: 'Release overview',
  items: [
    { type: 'callout', tone: 'info', content: 'All checks are green.' },
    { type: 'button', label: 'Approve release', action: 'approve' },
    { type: 'link', label: 'Open release notes', href: '/docs/release' },
  ],
} as GenuiSpec;

const TABS_SPEC: GenuiSpec = {
  title: 'Release overview',
  items: [
    {
      type: 'tabs',
      tabs: [
        { label: 'Summary', items: [{ type: 'text', content: 'Summary tab content' }] },
        { label: 'Checks', items: [{ type: 'callout', tone: 'success', content: 'Checks tab content' }] },
      ],
    },
  ],
} as GenuiSpec;

function panelDecorator(spec: GenuiSpec) {
  return applicationConfig({
    providers: [
      {
        provide: GenuiPanelService,
        useFactory: () => {
          const service = new GenuiPanelService();
          service.publish(CONTEXT.sessionId, spec);
          return service;
        },
      },
    ],
  });
}

const meta: Meta<GenuiPanelDockComponent> = {
  title: 'Libraries/Gen UI/Panel Dock',
  component: GenuiPanelDockComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [provideHttpClient(), ...provideGenui({ autoRelay: false })], {
    argTypes: {
      context: { control: false },
    },
    args: {
      context: CONTEXT,
      action,
      openLink,
      closed,
    },
  }),
};
export default meta;
type Story = StoryObj<GenuiPanelDockComponent>;

export const Default: Story = {
  decorators: [panelDecorator(DEFAULT_SPEC)],
  play: async ({ canvasElement }) => {
    const button = canvasElement.querySelector('.genui-button') as HTMLButtonElement | null;
    const link = canvasElement.querySelector('.genui-link') as HTMLAnchorElement | null;
    expect(button).not.toBeNull();
    expect(link).not.toBeNull();
    const guard = (event: Event): void => event.preventDefault();
    canvasElement.addEventListener('click', guard, true);
    try {
      await userEvent.click(button as HTMLButtonElement);
      await userEvent.click(link as HTMLAnchorElement);
    } finally {
      canvasElement.removeEventListener('click', guard, true);
    }
    await waitFor(() => expect(action).toHaveBeenCalled());
    await waitFor(() =>
      expect(openLink).toHaveBeenCalledWith({ href: '/docs/release', blockId: 'block-1', specId: 'spec-1' })
    );
  },
};

export const Empty: Story = {
  name: 'Empty',
  decorators: [
    applicationConfig({
      providers: [{ provide: GenuiPanelService, useFactory: () => new GenuiPanelService() }],
    }),
  ],
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(canvasElement.querySelector('.genui-panel__empty')).not.toBeNull());
    expect(canvasElement.querySelector('ngx-decaf-genui-block')).toBeNull();
  },
};

export const Tabs: Story = {
  name: 'Tabs',
  decorators: [panelDecorator(TABS_SPEC)],
  play: async ({ canvasElement }) => {
    const tabs = canvasElement.querySelectorAll('[role="tablist"] [role="tab"]');
    expect(tabs).toHaveLength(2);
    await userEvent.click(tabs[1] as HTMLButtonElement);
    await waitFor(() =>
      expect(canvasElement.querySelector('[role="tabpanel"]:not([hidden])')?.textContent).toContain(
        'Checks tab content'
      )
    );
  },
};

export const Close: Story = {
  name: 'Close',
  decorators: [panelDecorator(DEFAULT_SPEC)],
  play: async ({ canvasElement }) => {
    const close = canvasElement.querySelector('.genui-panel__close button') as HTMLButtonElement | null;
    expect(close).not.toBeNull();
    await userEvent.click(close as HTMLButtonElement);
    await waitFor(() => expect(closed).toHaveBeenCalled());
    await waitFor(() => expect(canvasElement.querySelector('.genui-panel__empty')).not.toBeNull());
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
    panelDecorator(DEFAULT_SPEC),
  ],
  render: (args) => ({
    ...darkModeTemplate(
      '<ngx-decaf-genui-panel-dock [context]="context"></ngx-decaf-genui-panel-dock>',
      'Gen UI Panel Dock Theme Colors'
    ),
    props: { ...args },
  }),
};
