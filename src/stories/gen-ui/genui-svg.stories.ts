import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, waitFor } from 'storybook/test';
import { GenuiSvgComponent } from '@decaf-ts/for-angular/gen-ui';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';

/**
 * @module stories/gen-ui/genui-svg
 * @description Storybook stories for `GenuiSvgComponent` (`ngx-decaf-genui-svg`).
 * @summary Covers the rendered sanitized SVG with gradient and same-document `#` references, the
 * title-less state, the allowlist sanitizer stripping scripts, event handlers, style attributes,
 * foreign objects and `javascript:` links, the localized `image.failed` fallback for empty,
 * malformed and non-SVG-root markup, and the closing `Dark mode` story — it enters in dark and
 * carries the in-canvas theme toggle.
 */
const CHART_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" role="img" aria-label="Quarterly revenue">
  <defs>
    <linearGradient id="bar" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#3b5bdb"/>
      <stop offset="1" stop-color="#91a7ff"/>
    </linearGradient>
  </defs>
  <rect x="0" y="0" width="320" height="180" rx="12" fill="#eef2ff"/>
  <rect x="48" y="90" width="32" height="60" rx="4" fill="url(#bar)"/>
  <rect x="104" y="64" width="32" height="86" rx="4" fill="url(#bar)"/>
  <rect x="160" y="44" width="32" height="106" rx="4" fill="url(#bar)"/>
  <rect x="216" y="28" width="32" height="122" rx="4" fill="url(#bar)"/>
  <path d="M 56 76 L 112 54 L 168 34 L 224 18" fill="none" stroke="#e8590c" stroke-width="3" stroke-linecap="round"/>
  <text x="160" y="164" text-anchor="middle" font-size="12" fill="#1f2430">Q1 · Q2 · Q3 · Q4</text>
</svg>`;

const UNSAFE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 60" onload="alert('x')">
  <script>alert('x')</script>
  <foreignObject width="100" height="60"><div xmlns="http://www.w3.org/1999/xhtml">html</div></foreignObject>
  <a href="javascript:alert('x')"><rect width="100" height="60" fill="#dbe4ff" style="cursor:pointer" onclick="alert('x')"/></a>
  <circle cx="50" cy="30" r="16" fill="#3b5bdb"/>
</svg>`;

const meta: Meta<GenuiSvgComponent> = {
  title: 'Components/Gen UI/Svg',
  component: GenuiSvgComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    argTypes: {
      code: { control: 'text' },
      title: { control: 'text' },
      height: { control: 'number' },
    },
    args: {
      code: CHART_SVG,
      title: 'Quarterly revenue',
      height: 220,
    },
  }),
};
export default meta;
type Story = StoryObj<GenuiSvgComponent>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    await waitFor(() => {
      expect(canvasElement.querySelector('.genui-svg__frame svg')).not.toBeNull();
      const caption = canvasElement.querySelector('.genui-svg figcaption') as HTMLElement | null;
      expect(caption?.textContent).toContain('Quarterly revenue');
    });
  },
};

export const Sanitized: Story = {
  name: 'Sanitized',
  args: {
    code: UNSAFE_SVG,
    title: 'Sanitized allowlist',
  },
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(canvasElement.querySelector('.genui-svg__frame svg')).not.toBeNull());
    const frame = canvasElement.querySelector('.genui-svg__frame svg') as SVGElement;
    expect(frame.querySelector('script')).toBeNull();
    expect(frame.querySelector('foreignObject')).toBeNull();
    expect(frame.querySelector('[onload]')).toBeNull();
    expect(frame.querySelector('[onclick]')).toBeNull();
    expect(frame.querySelector('[style]')).toBeNull();
    expect(frame.querySelector('a')).toBeNull();
    expect(frame.querySelector('circle')).not.toBeNull();
  },
};

export const NoTitle: Story = {
  name: 'No title',
  args: {
    title: null,
    height: 160,
  },
};

export const Empty: Story = {
  name: 'Empty',
  args: {
    code: '',
    title: 'Empty markup',
  },
};

export const InvalidMarkup: Story = {
  name: 'Invalid markup',
  args: {
    code: '<div>not an svg root</div>',
    title: 'Non-SVG root',
  },
};

export const Malformed: Story = {
  name: 'Malformed',
  args: {
    code: '<svg xmlns="http://www.w3.org/2000/svg"><rect',
    title: 'Malformed XML',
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
      '<ngx-decaf-genui-svg [code]="code" [title]="title" [height]="height"></ngx-decaf-genui-svg>',
      'Gen UI Svg Theme Colors'
    ),
    props: { ...args },
  }),
};
