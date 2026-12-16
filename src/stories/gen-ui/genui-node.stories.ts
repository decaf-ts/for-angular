import { provideHttpClient } from '@angular/common/http';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, waitFor } from 'storybook/test';
import {
  GenuiBlockState,
  GenuiNodeComponent,
  provideGenui,
  type GenuiNode,
} from '@decaf-ts/for-angular/gen-ui';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';

/**
 * @module stories/gen-ui/genui-node
 * @description Storybook stories for `GenuiNodeComponent` (`ngx-decaf-genui-node`).
 * @summary Covers the renderer switch on a text node, a `card` container recursing into its child
 * nodes, an unmet `enableWhen` rendering the localized gate line with `aria-disabled`, an unknown
 * type rendering the localized fallback with the type in the message, and the closing `Dark mode`
 * story — it enters in dark and carries the in-canvas theme toggle. Every story shares a fresh
 * `GenuiBlockState`, so no interaction state leaks between canvases.
 */
const TEXT_NODE: GenuiNode = { type: 'text', content: 'GenUI renders this text node.' } as GenuiNode;

const CONTAINER_NODE: GenuiNode = {
  type: 'card',
  title: 'Recursive container',
  eyebrow: 'Card',
  items: [
    { type: 'text', content: 'First child node.' },
    { type: 'callout', tone: 'info', content: 'Second child node inside the card body.' },
  ],
} as GenuiNode;

const GATED_NODE: GenuiNode = {
  type: 'text',
  content: 'This content unlocks when the plan answer is Pro.',
  enableWhen: { field: 'plan', op: 'eq', value: 'pro' },
} as GenuiNode;

const UNKNOWN_NODE = { type: 'unknown-widget' } as unknown as GenuiNode;

const meta: Meta<GenuiNodeComponent> = {
  title: 'Components/Gen UI/Node',
  component: GenuiNodeComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [provideHttpClient(), ...provideGenui({ autoRelay: false })], {
    argTypes: {
      node: { control: false },
      state: { control: false },
      depth: { control: 'number' },
    },
    args: {
      node: TEXT_NODE,
      state: new GenuiBlockState(),
      depth: 0,
    },
  }),
};
export default meta;
type Story = StoryObj<GenuiNodeComponent>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    await waitFor(() => {
      const text = canvasElement.querySelector('.genui-text') as HTMLElement | null;
      expect(text?.textContent).toContain('GenUI renders this text node.');
    });
  },
};

export const Container: Story = {
  name: 'Container',
  args: {
    node: CONTAINER_NODE,
  },
};

export const Gated: Story = {
  name: 'Gated',
  args: {
    node: GATED_NODE,
  },
  play: async ({ canvasElement }) => {
    await waitFor(() => {
      const gate = canvasElement.querySelector('.genui-node__gate') as HTMLElement | null;
      expect(gate?.textContent).toContain('Not available yet');
      expect(canvasElement.querySelector('.genui-node')?.getAttribute('aria-disabled')).toBe('true');
    });
  },
};

export const Fallback: Story = {
  name: 'Fallback',
  args: {
    node: UNKNOWN_NODE,
  },
  play: async ({ canvasElement }) => {
    await waitFor(() => {
      const fallback = canvasElement.querySelector('.genui-fallback') as HTMLElement | null;
      expect(fallback?.textContent).toContain('Unsupported component: unknown-widget');
    });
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
      '<ngx-decaf-genui-node [node]="node" [state]="state" [depth]="depth"></ngx-decaf-genui-node>',
      'Gen UI Node Theme Colors'
    ),
    props: { ...args },
  }),
};
