import type { Meta, StoryObj } from '@storybook/angular-vite';
import { darkStory } from 'src/stories/utils/dark-mode';
import { storySections } from 'src/stories/utils/story-frame';
import { getStoryMeta } from 'src/stories/utils/story-meta';
import { DcfSkeletonComponent } from './skeleton.component';

/**
 * @module lib/components/skeleton/skeleton.stories
 * @description Stories of `DcfSkeletonComponent`.
 * @summary Coverage: `Default` is driven by the Controls (shape, lines, width, height, animated,
 * label, className, theme); `Shapes` renders text, rect and circle side by side; `Lines` the line
 * counts; `Dimensions` the width/height inputs (pixels and CSS lengths); `Static` the `animated`
 * false state; `CustomLabel` the `label` override; `LongContent` a multi-line block; `Dark mode`
 * closes the file entering in dark with the in-canvas toggle. The component declares no outputs,
 * so there is nothing to wire with `fn()`.
 */
const meta: Meta<DcfSkeletonComponent> = {
  title: 'For Angular/Skeleton',
  component: DcfSkeletonComponent,
  ...getStoryMeta([], [], {
    parameters: { dcfFrame: 'default' },
    argTypes: {
      shape: {
        control: 'inline-radio',
        options: ['text', 'rect', 'circle'],
        description: 'Placeholder shape',
      },
      lines: { control: 'number', description: 'Number of text lines (text shape only)' },
      width: { control: 'text', description: 'Width as a CSS length or pixel number' },
      height: { control: 'text', description: 'Height as a CSS length or pixel number' },
      animated: { control: 'boolean', description: 'Runs the pulse animation' },
      label: { control: 'text', description: 'Screen-reader loading text; defaults to the translated catalog value' },
      className: { control: 'text', description: 'Extra classes on the status wrapper' },
    },
    args: {
      theme: undefined,
      shape: 'text',
      lines: 1,
      width: undefined,
      height: undefined,
      animated: true,
      label: undefined,
      className: '',
    },
  }),
};

export default meta;
type Story = StoryObj<DcfSkeletonComponent>;

export const Default: Story = {};

export const Shapes: Story = {
  render: () => ({
    template: `
      <div class="flex flex-wrap items-start gap-8">
        <div class="w-64">
          <ngx-decaf-skeleton shape="text" [lines]="3" />
        </div>
        <div class="w-40">
          <ngx-decaf-skeleton shape="rect" />
        </div>
        <ngx-decaf-skeleton shape="circle" />
      </div>
    `,
  }),
};

export const Lines: Story = {
  render: () => ({
    template: `
      <div class="flex flex-wrap items-start gap-8">
        <div class="w-48"><ngx-decaf-skeleton [lines]="1" /></div>
        <div class="w-48"><ngx-decaf-skeleton [lines]="3" /></div>
        <div class="w-48"><ngx-decaf-skeleton [lines]="5" /></div>
      </div>
    `,
  }),
};

export const Dimensions: Story = {
  render: () => ({
    template: `
      <div class="flex flex-wrap items-start gap-8">
        <ngx-decaf-skeleton shape="circle" [width]="24" [height]="24" />
        <ngx-decaf-skeleton shape="circle" [width]="48" [height]="48" />
        <ngx-decaf-skeleton shape="rect" width="160px" height="64px" />
        <div class="w-64"><ngx-decaf-skeleton width="60%" /></div>
      </div>
    `,
  }),
};

export const Static: Story = { args: { animated: false, lines: 3 } };

export const CustomLabel: Story = { args: { label: 'Fetching records...' } };

export const LongContent: Story = {
  render: () => ({
    template: `<div class="w-96"><ngx-decaf-skeleton [lines]="6" /></div>`,
  }),
};

export const DarkMode: Story = darkStory(
  storySections({
    Shapes: `
      <div class="w-64"><ngx-decaf-skeleton [lines]="3" /></div>
      <div class="w-40"><ngx-decaf-skeleton shape="rect" /></div>
      <ngx-decaf-skeleton shape="circle" />
    `,
    Static: `
      <div class="w-64"><ngx-decaf-skeleton [lines]="2" [animated]="false" /></div>
    `,
  })
);
