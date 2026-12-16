import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, userEvent, waitFor } from 'storybook/test';
import { HarnessShellComponent } from '@decaf-ts/for-angular/harness-ui';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';

/**
 * @module stories/harness-shell
 * @description Storybook stories for `HarnessShellComponent` (`ngx-decaf-harness-shell`).
 * @summary Covers the projected rail, topbar, sidebar, main, inspector and dock regions, the
 * sidebar/inspector/dock visibility inputs, custom region labels, the mobile inspector drawer
 * toggle and close interaction, and the closing `Dark mode` story.
 */

const meta: Meta<HarnessShellComponent> = {
  title: 'Components/Harness/Shell',
  component: HarnessShellComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    argTypes: {
      showSidebar: { control: 'boolean' },
      showInspector: { control: 'boolean' },
      showDock: { control: 'boolean' },
    },
    args: {
      showSidebar: true,
      showInspector: true,
      showDock: true,
      sidebarLabel: 'Context',
      inspectorLabel: 'Inspector',
      inspectorCloseLabel: 'Close inspector',
    },
  }, 'none'),
};

export default meta;
type Story = StoryObj<HarnessShellComponent>;

function renderShell(args: Story['args']) {
  return {
    props: args,
    template: `
      <div class="h-[640px]">
        <ngx-decaf-harness-shell
          [showSidebar]="showSidebar"
          [showInspector]="showInspector"
          [showDock]="showDock"
          [sidebarLabel]="sidebarLabel"
          [inspectorLabel]="inspectorLabel"
          [inspectorCloseLabel]="inspectorCloseLabel"
        >
          <nav harnessRail class="flex w-full flex-col items-center gap-2 p-2 text-xs">
            <span class="rounded bg-black/5 p-2">B</span>
            <span class="rounded bg-black/5 p-2">P</span>
          </nav>
          <header harnessTopbar class="flex items-center gap-2 text-sm font-semibold">
            <span>Harness</span>
            <span class="text-xs font-normal opacity-60">Topbar</span>
          </header>
          <aside harnessSidebar class="p-3 text-sm">
            <h2 class="mb-2 font-semibold">Sessions</h2>
            <p class="opacity-70">Recent workspace sessions</p>
          </aside>
          <main class="p-4">
            <h1 class="text-lg font-semibold">Workspace</h1>
            <p class="mt-1 text-sm opacity-70">Main content region</p>
          </main>
          <aside harnessInspector class="p-3 text-sm">
            <h2 class="mb-2 font-semibold">Inspector</h2>
            <p class="opacity-70">Selected task details</p>
          </aside>
          <footer harnessDock class="p-3 text-sm">
            <p class="font-semibold">Dock</p>
            <p class="opacity-70">Run output and logs</p>
          </footer>
        </ngx-decaf-harness-shell>
      </div>
    `,
  };
}

export const Default: Story = {
  render: (args) => renderShell(args),
};

export const SidebarHidden: Story = {
  name: 'Sidebar hidden',
  args: { showSidebar: false },
  render: (args) => renderShell(args),
};

export const InspectorHidden: Story = {
  name: 'Inspector hidden',
  args: { showInspector: false },
  render: (args) => renderShell(args),
};

export const DockHidden: Story = {
  name: 'Dock hidden',
  args: { showDock: false },
  render: (args) => renderShell(args),
};

export const CustomLabels: Story = {
  name: 'Custom labels',
  args: {
    sidebarLabel: 'Sections',
    inspectorLabel: 'Details',
    inspectorCloseLabel: 'Dismiss inspector',
  },
  render: (args) => renderShell(args),
};

export const MobileDrawer: Story = {
  name: 'Mobile drawer',
  render: (args) => renderShell(args),
  play: async ({ canvasElement }) => {
    const toggle = canvasElement.querySelector('[data-testid="inspector-toggle"]') as HTMLButtonElement;
    const shell = canvasElement.querySelector('[data-testid="harness-shell"]') as HTMLElement;
    await userEvent.click(toggle);
    await waitFor(() => expect(toggle.getAttribute('aria-expanded')).toBe('true'));
    expect(shell.getAttribute('data-drawer')).toBe('open');
    await userEvent.click(canvasElement.querySelector('[data-testid="harness-shell-inspector-close"]') as HTMLButtonElement);
    await waitFor(() => expect(toggle.getAttribute('aria-expanded')).toBe('false'));
    expect(shell.getAttribute('data-drawer')).toBe('closed');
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
    template: darkModeTemplate(renderShell(args).template, 'Shell Theme Colors').template,
  }),
};
