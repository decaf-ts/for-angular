import type { Meta, StoryObj } from '@storybook/angular-vite';
import { applicationConfig } from '@storybook/angular-vite';
import { expect, waitFor } from 'storybook/test';
import { GenuiAssetLoaderService, GenuiMermaidComponent } from '@decaf-ts/for-angular/gen-ui';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';

/**
 * @module stories/gen-ui/genui-mermaid
 * @description Storybook stories for `GenuiMermaidComponent` (`ngx-decaf-genui-mermaid`).
 * @summary Covers the rendered SVG state through an injected engine stub (no network asset), the
 * loading state while the engine resolves, the localized error state for an unsupported diagram
 * kind and for a failing engine, and the closing `Dark mode` story — it enters in dark and carries
 * the in-canvas theme toggle.
 */
const SVG_STUB =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 90"><rect width="280" height="90" rx="8" fill="#eef2ff"/><text x="140" y="50" text-anchor="middle" font-size="14" fill="#1f2430">Storybook Mermaid stub</text></svg>';

const renderingLoader = {
  provide: GenuiAssetLoaderService,
  useValue: {
    load: async () => ({
      initialize: () => undefined,
      render: async () => ({ svg: SVG_STUB }),
    }),
  },
};

const failingLoader = {
  provide: GenuiAssetLoaderService,
  useValue: { load: async () => Promise.reject(new globalThis.Error('Mermaid asset unavailable')) },
};

const loadingLoader = {
  provide: GenuiAssetLoaderService,
  useValue: { load: () => new Promise(() => undefined) },
};

const CODE = `flowchart LR
  A[Composer] --> B[Runner]
  B --> C{Review}
  C -->|pass| D[Ship]
  C -->|fail| B`;

const meta: Meta<GenuiMermaidComponent> = {
  title: 'Components/Gen UI/Mermaid',
  component: GenuiMermaidComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [renderingLoader], {
    argTypes: {
      code: { control: 'text' },
    },
    args: {
      code: CODE,
    },
  }),
};
export default meta;
type Story = StoryObj<GenuiMermaidComponent>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    await waitFor(() => {
      const figure = canvasElement.querySelector('figure.genui-mermaid') as HTMLElement | null;
      expect(figure).not.toBeNull();
      expect(figure?.querySelector('svg')).not.toBeNull();
      expect(figure?.textContent).toContain('Storybook Mermaid stub');
    });
  },
};

export const Loading: Story = {
  name: 'Loading',
  decorators: [
    applicationConfig({
      providers: [loadingLoader],
    }),
  ],
};

export const UnsupportedKind: Story = {
  name: 'Unsupported kind',
  args: { code: 'unknownKind\n  A --> B' },
};

export const Failure: Story = {
  name: 'Failure',
  decorators: [
    applicationConfig({
      providers: [failingLoader],
    }),
  ],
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
      '<ngx-decaf-genui-mermaid [code]="code"></ngx-decaf-genui-mermaid>',
      'Gen UI Mermaid Theme Colors'
    ),
    props: { ...args },
  }),
};
