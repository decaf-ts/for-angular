# Story file template — canonical set (badge pattern)

Skeleton of a component story file. A new component gets it from the generator
(`ng g @decaf-ts/for-angular:component <name>`, or `:storybook <name>` for a component that exists): do not write it by
hand. Delete what does not apply and keep the order.
Reference rules: [meta-pattern.md](meta-pattern.md) (shells, non-negotiables).

```ts
/**
 * @module lib/components/widget/widget.stories
 * @description Stories of `DcfWidgetComponent`.
 * @summary `Default` is driven by the Controls; `Dark mode` closes the file. The frame comes from `getStoryMeta`:
 * no outer container, padding or title here. Keep this comment away from `meta`, or it takes the place of the
 * component description in the docs page.
 */
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { darkStory } from 'src/stories/utils/dark-mode';
import { storySections } from 'src/stories/utils/story-frame';
import { getStoryMeta } from 'src/stories/utils/story-meta';
import { DcfWidgetComponent } from './widget.component';

const meta: Meta<DcfWidgetComponent> = {
  title: 'For Angular/Widget',
  component: DcfWidgetComponent,
  ...getStoryMeta([], [], {
    // small (form fields), default or full (tables, charts, boards)
    parameters: { dcfFrame: 'default' },
    argTypes: {
      fill: { control: 'select', options: ['solid', 'light', 'outline'], description: 'Visual fill treatment' },
      size: { control: 'select', options: ['small', 'default', 'large'], description: 'Size preset' },
    },
    args: {
      fill: 'light',
      size: 'default',
      // every output wired: Actions panel
      clickEvent: fn(),
    },
  }),
};
export default meta;
type Story = StoryObj<DcfWidgetComponent>;

// `{}` when all content comes from inputs. When the label is projected (ng-content), bind the inputs through
// render: a pure `{}` renders an empty shell.
export const Default: Story = {
  render: (args) => ({
    props: args,
    template: `<ngx-decaf-widget [fill]="fill" [size]="size" (clickEvent)="clickEvent($event)">Widget</ngx-decaf-widget>`,
  }),
};

// One gallery per variant union, never one story per value.
export const Fill: Story = {
  render: () => ({
    template: `<div class="flex flex-wrap items-center gap-3">
      <ngx-decaf-widget fill="solid">Solid</ngx-decaf-widget>
      <ngx-decaf-widget fill="light">Light</ngx-decaf-widget>
      <ngx-decaf-widget fill="outline">Outline</ngx-decaf-widget>
    </div>`,
  }),
};

export const Disabled: Story = { args: { disabled: true } };

// Several unions in one story: always `storySections`, so the labels and the spacing are the same everywhere.
export const DarkMode: Story = darkStory(
  storySections({
    Fill: `
      <ngx-decaf-widget fill="solid">Solid</ngx-decaf-widget>
      <ngx-decaf-widget fill="light">Light</ngx-decaf-widget>
    `,
    Size: `
      <ngx-decaf-widget size="small">Small</ngx-decaf-widget>
      <ngx-decaf-widget size="large">Large</ngx-decaf-widget>
    `,
  })
);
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
