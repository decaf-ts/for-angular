/**
 * @module stories/dialog-section
 * @description Storybook stories for {@link DcfDialogSectionComponent}.
 * @summary Covers the wrapping scroll block with its default styles, a caller `max-h-*` height
 * limit with long lines, a partial `theme` override, the `IDecafComponent` surface and the
 * closing `Dark mode` story. The section has no colours of its own; its stories render inside a
 * dialog-coloured surface so the text stays legible in both palettes.
 */
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { darkStory } from 'src/stories/utils/dark-mode';
import { getStoryMeta } from 'src/stories/utils/story-meta';
import { DcfDialogSectionComponent } from './dialog-section.component';

const LONG_LINES = `
  <p class="m-0">/home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/lib/components/dialog-section/dialog-section.component.ts</p>
  <p class="m-0">description identifiers that run past the dialog edge should wrap instead of widening the dialog</p>
  <p class="m-0">third line to make the block tall enough to scroll when a height limit is set</p>
  <p class="m-0">fourth line to make the block tall enough to scroll when a height limit is set</p>
  <p class="m-0">fifth line to make the block tall enough to scroll when a height limit is set</p>
  <p class="m-0">sixth line to make the block tall enough to scroll when a height limit is set</p>
`;

const SURFACE = 'rounded-lg border border-gray-200 bg-white p-4 text-gray-900 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100';

const meta: Meta<DcfDialogSectionComponent> = {
  title: 'For Angular/Dialog Section',
  component: DcfDialogSectionComponent,
  ...getStoryMeta([], [], {
    parameters: { dcfFrame: 'default' },
    args: {
      theme: undefined,
      className: '',
      uid: 'story-dialog-section',
      locale: '',
      refreshing: false,
      enableDarkMode: true,
    },
  }),
};
export default meta;
type Story = StoryObj<DcfDialogSectionComponent>;

/**
 * @description Wrapping content block with the default section classes.
 * @summary Long lines wrap and the block scrolls only vertically.
 */
export const Default: Story = {
  render: () => ({
    template: `<div class="${SURFACE}"><ngx-decaf-dialog-section>${LONG_LINES}</ngx-decaf-dialog-section></div>`,
  }),
};

/**
 * @description Caller height limit.
 * @summary `className="max-h-24"` limits the block so it scrolls on its own.
 */
export const HeightLimit: Story = {
  name: 'Height limit',
  render: () => ({
    template: `<div class="${SURFACE}"><ngx-decaf-dialog-section className="max-h-24">${LONG_LINES}</ngx-decaf-dialog-section></div>`,
  }),
};

/**
 * @description Partial theme override.
 * @summary `theme` replaces only the given slot; the default section classes are kept.
 */
export const ThemeOverride: Story = {
  name: 'Theme override',
  render: () => ({
    template: `<div class="${SURFACE}"><ngx-decaf-dialog-section [theme]="theme">${LONG_LINES}</ngx-decaf-dialog-section></div>`,
    props: { theme: { section: 'min-w-0 overflow-x-hidden overflow-y-auto text-sm wrap-anywhere italic' } },
  }),
};

/**
 * @description Dark palette reaction.
 * @summary The section inside a dark dialog-coloured surface, with the in-canvas theme toggle.
 */
export const DarkMode: Story = {
  ...darkStory(`<div class="${SURFACE}"><ngx-decaf-dialog-section>${LONG_LINES}</ngx-decaf-dialog-section></div>`),
  name: 'Dark mode',
};
