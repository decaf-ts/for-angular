# Story file template — canonical set (badge pattern)

Complete skeleton for a new/migrated component story file. Copy, replace the placeholders
(`Widget`, input names, union values, title strings), delete what does not apply — keep the order.
Reference rules: [meta-pattern.md](meta-pattern.md) (shells, non-negotiables).

```ts
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { DcfWidgetComponent } from '../lib/components/widget/widget.component';
import { DcfThemeToggleButtonComponent } from '../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from './utils/dark-mode';
import { getStoryMeta } from './utils/story-meta';

/**
 * @module stories/widget
 * @description Storybook stories for `DcfWidgetComponent` in the standard meta pattern.
 * @summary The meta component is the real component and every story is plain `args` (Controls
 * drive the default canvas). Coverage: each `fill` treatment, every `color`, the `size` presets,
 * the boolean states and the closing `Dark mode` story, which enters in dark and carries the
 * in-canvas theme toggle. Outputs are wired with `fn()`.
 */

const meta: Meta<DcfWidgetComponent> = {
  title: 'Components/Widget',
  component: DcfWidgetComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    argTypes: {
      fill: {
        control: 'inline-radio',
        options: ['solid', 'light', 'outline'],
        description: 'Visual fill treatment',
      },
      color: {
        control: 'select',
        options: ['primary', 'success', 'error', 'warning', 'info', 'light', 'dark'],
        description: 'Semantic theme color token',
      },
      size: {
        control: 'inline-radio',
        options: ['small', 'default', 'large'],
        description: 'Size preset',
      },
    },
    args: {
      fill: 'light',
      color: 'primary',
      size: 'default',
      // every output wired — Actions panel
      clickEvent: fn(),
    },
  }),
};

export default meta;
type Story = StoryObj<DcfWidgetComponent>;

// Default: pure `{}` ONLY when all content comes from inputs. WHEN the label is projected
// (ng-content), bind every input through render with a representative label — a pure `{}`
// default renders an empty shell.
export const Default: Story = {
  render: (args) => ({
    props: args,
    template: `<ngx-decaf-widget [color]="color" [fill]="fill" [size]="size">Widget</ngx-decaf-widget>`,
  }),
};

// One gallery per variant union — never one story per value.
export const Fills: Story = {
  name: 'Fills',
  render: () => ({
    template: `
      <div class="flex flex-wrap items-center gap-3">
        <ngx-decaf-widget fill="solid">Solid</ngx-decaf-widget>
        <ngx-decaf-widget fill="light">Light</ngx-decaf-widget>
        <ngx-decaf-widget fill="outline">Outline</ngx-decaf-widget>
      </div>
    `,
  }),
};

export const Colors: Story = {
  name: 'Colors',
  render: () => ({
    template: `
      <div class="flex flex-wrap items-center gap-2">
        <ngx-decaf-widget color="primary">Primary</ngx-decaf-widget>
        <ngx-decaf-widget color="success">Success</ngx-decaf-widget>
        <ngx-decaf-widget color="error">Error</ngx-decaf-widget>
        <ngx-decaf-widget color="warning">Warning</ngx-decaf-widget>
        <ngx-decaf-widget color="info">Info</ngx-decaf-widget>
        <ngx-decaf-widget color="light">Light</ngx-decaf-widget>
        <ngx-decaf-widget color="dark">Dark</ngx-decaf-widget>
      </div>
    `,
  }),
};

export const Sizes: Story = {
  name: 'Sizes',
  render: () => ({
    template: `
      <div class="flex flex-wrap items-center gap-3">
        <ngx-decaf-widget size="small">Small</ngx-decaf-widget>
        <ngx-decaf-widget size="default">Default</ngx-decaf-widget>
        <ngx-decaf-widget size="large">Large</ngx-decaf-widget>
      </div>
    `,
  }),
};

// Boolean/state inputs side by side (inside a padded frame when width matters).
export const States: Story = {
  name: 'States',
  render: () => ({
    template: `
      <div class="max-w-sm space-y-3 rounded-xl border border-dashed border-gray-300 p-4 dark:border-gray-700">
        <ngx-decaf-widget disabled>Disabled</ngx-decaf-widget>
      </div>
    `,
  }),
};

// Long-content edge case when meaningful.
export const LongContent: Story = {
  name: 'Long content',
  render: () => ({
    template: `
      <div class="max-w-xs">
        <ngx-decaf-widget>Deployment pending approval from the platform guild</ngx-decaf-widget>
      </div>
    `,
  }),
};

// Closing story: enters in dark (decorator forces the palette on mount, the same contract the
// toolbar global uses) and the frame carries the in-canvas toggle button. The title argument is
// '<Component> Theme Colors'.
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
  render: () =>
    darkModeTemplate(
      `
      @for (fill of ['outline', 'light', 'solid']; track fill) {
        <div>
          <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">{{ fill }} fills</h4>
          <div class="flex flex-wrap items-center gap-2">
            <ngx-decaf-widget [fill]="fill" color="primary">Primary</ngx-decaf-widget>
            <ngx-decaf-widget [fill]="fill" color="success">Success</ngx-decaf-widget>
            <ngx-decaf-widget [fill]="fill" color="error">Error</ngx-decaf-widget>
          </div>
        </div>
      }
    `,
      'Widget Theme Colors'
    ),
};
```

## Variants of the skeleton

**Data-driven components** (list, table, crud surfaces): repo-backed data instead of per-value
galleries.

```ts
import './setup'; // volatile RAM seed — no localStorage, no SessionRamAdapter

const meta: Meta<DcfListComponent<CategoryModel>> = {
  title: 'Components/Widget',
  component: DcfListComponent,
  ...getStoryMeta([ChildComponent], [], {
    args: { model: new CategoryModel({}), clickEvent: fn() }, // decorators supply tag/mapper
    // ...
  }, 'page'), // data surfaces mount in the page habitat
};
```

**Shell per component kind** (4th arg of `getStoryMeta`): `'component'` (default — presentational
and overlays), `'page'` (data/page-shell surfaces), `'none'` (stories that ARE a shell, e.g.
menus). Full-page surfaces may render the `DarkMode` decorator without the frame.

**Icons**: registered Tabler NAMES only (`[startIcon]="'check'"` → sprite `#tabler-check`), never
inline SVG constants. **Every i18n key rendered must exist** in `src/lib/i18n/data/*.json`.
**No component `.ts`/`.html`/`.scss` changes inside a story migration** — surfaced bugs are
findings, not drive-by fixes.
