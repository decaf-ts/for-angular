import { provideHttpClient } from '@angular/common/http';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, fn, userEvent, waitFor } from 'storybook/test';
import {
  GenuiFenceComponent,
  provideGenui,
  type GenuiRenderContext,
} from '@decaf-ts/for-angular/gen-ui';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';

/**
 * @module stories/gen-ui/genui-fence
 * @description Storybook stories for `GenuiFenceComponent` (`ngx-decaf-genui-fence`).
 * @summary Covers the text/GenUI fence splitting states: prose around an inline `dsh-ui` fence
 * with the `action` and `openLink` outputs wired with `fn()` and driven by `play`, a plain message
 * that keeps a non-GenUI fence as text, multiple inline fences in document order, a `panel: true`
 * fence showing the panel hint when published, an unresolved fence falling back to a `<pre>` block,
 * and the closing `Dark mode` story — it enters in dark and carries the in-canvas theme toggle.
 */
const action = fn();
const openLink = fn();

const CONTEXT: GenuiRenderContext = {
  sessionId: 'fence-story',
  blockId: 'block-1',
  specId: 'spec-1',
};

function fenceBody(spec: object): string {
  return ['```dsh-ui', JSON.stringify(spec), '```'].join('\n');
}

const DEFAULT_TEXT = [
  'Here is the generated release checklist.',
  '',
  fenceBody({
    title: 'Release checklist',
    items: [
      { type: 'callout', tone: 'info', title: 'Fence block', content: 'Rendered from a dsh-ui fence.' },
      { type: 'button', label: 'Approve release', action: 'approve' },
      { type: 'link', label: 'Open runbook', href: '/docs/runbook' },
    ],
  }),
  '',
  'Approve when every check is green.',
].join('\n');

const MULTIPLE_TEXT = [
  'First segment.',
  fenceBody({ items: [{ type: 'text', content: 'Inline text node' }] }),
  'Between segments.',
  fenceBody({ items: [{ type: 'callout', tone: 'success', content: 'Second inline block' }] }),
  'Final segment.',
].join('\n');

const meta: Meta<GenuiFenceComponent> = {
  title: 'Components/Gen UI/Fence',
  component: GenuiFenceComponent,
  ...getStoryMeta(
    [DcfThemeToggleButtonComponent],
    [provideHttpClient(), ...provideGenui({ autoRelay: false })],
    {
      argTypes: {
        text: { control: 'text' },
        context: { control: false },
      },
      args: {
        text: DEFAULT_TEXT,
        context: CONTEXT,
        action,
        openLink,
      },
    }
  ),
};
export default meta;
type Story = StoryObj<GenuiFenceComponent>;

export const Default: Story = {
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
      expect(openLink).toHaveBeenCalledWith({ href: '/docs/runbook', blockId: 'block-1', specId: 'spec-1' })
    );
  },
};

export const PlainText: Story = {
  name: 'Plain text',
  args: {
    text: [
      'An assistant reply with no GenUI fence at all.',
      '',
      'It still keeps a regular markdown fence as text:',
      '',
      '```json',
      '{ "status": "ok" }',
      '```',
    ].join('\n'),
  },
};

export const MultipleFences: Story = {
  name: 'Multiple fences',
  args: {
    text: MULTIPLE_TEXT,
  },
};

export const PanelRouted: Story = {
  name: 'Panel routed',
  args: {
    text: [
      'Intro before the panel fence.',
      fenceBody({
        panel: true,
        title: 'Session panel',
        items: [{ type: 'text', content: 'Panel content' }],
      }),
    ].join('\n'),
  },
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(canvasElement.querySelector('.genui-fence__panel')).not.toBeNull());
    expect(canvasElement.querySelector('ngx-decaf-genui-block')).toBeNull();
  },
};

export const Unresolved: Story = {
  name: 'Unresolved',
  args: {
    text: ['```dsh-ui', '{"items":[ not json', '```'].join('\n'),
  },
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(canvasElement.querySelector('.genui-fence__fallback')).not.toBeNull());
    expect(canvasElement.querySelector('ngx-decaf-genui-block')).toBeNull();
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
    ...darkModeTemplate(
      '<ngx-decaf-genui-fence [text]="text" [context]="context"></ngx-decaf-genui-fence>',
      'Gen UI Fence Theme Colors'
    ),
    props: { ...args },
  }),
};
