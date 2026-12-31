/**
 * @module stories/offcanvas
 * @description Storybook stories for {@link DcfOffcanvasComponent}.
 * @summary Covers the right and left anchors, the three presentation modes (`slide`, `push`,
 * `none`), the page mask on and off, the fullscreen top-layer presentation, the three
 * close-button variants with a props override, the projected header/footer/body slots, renderer
 * content by `tag`, the closed state and the dark palette. The `Push` story mounts the panel as
 * a flex sibling so the layout-reflow behaviour is visible. The closing `Dark mode` story enters
 * in dark (a story decorator forces `dcf-palette-dark` on mount) and carries the in-canvas theme
 * toggle. Every lifecycle output is wired with `fn()` for the Actions panel. Deliberate
 * omissions: none — every declared input, output, mode, side and slot is exercised.
 */

import { signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { DcfButtonComponent } from '../button/button.component';
import { DcfOffcanvasComponent } from './offcanvas.component';
import { darkStory } from 'src/stories/utils/dark-mode';
import { getStoryMeta } from 'src/stories/utils/story-meta';

const meta: Meta<DcfOffcanvasComponent> = {
  title: 'For Angular/Offcanvas',
  component: DcfOffcanvasComponent,
  ...getStoryMeta([DcfButtonComponent], [], {
    args: {
      theme: undefined,
      isOpen: true,
      side: 'right',
      mode: 'slide',
      overlay: false,
      width: '290px',
      maxHeight: undefined,
      offsetTop: undefined,
      escClose: true,
      bgClose: true,
      closeButton: 'icon',
      closeButtonProps: {},
      fullscreen: false,
      title: 'Filters',
      willOpenEvent: fn(),
      openEvent: fn(),
      willCloseEvent: fn(),
      closeEvent: fn(),
    },
  }),
};
export default meta;
type Story = StoryObj<DcfOffcanvasComponent>;

const BODY = `
  <p class="text-sm text-gray-500 dark:text-gray-400">
    The panel body scrolls on its own while the header and footer stay pinned.
  </p>
  <div class="mt-4 space-y-2">
    <label class="block text-sm font-medium text-gray-900 dark:text-white" for="offcanvas-story-filter">Filter</label>
    <input id="offcanvas-story-filter" type="search" autofocus class="h-11 w-full rounded-lg border border-gray-300 px-3 text-sm text-gray-900 dark:border-gray-700 dark:bg-gray-800 dark:text-white" placeholder="Type a filter" />
  </div>
`;

const FOOTER = `
  <div offcanvasFooter class="flex items-center justify-end gap-2">
    <ngx-decaf-button fill="clear" color="dark" size="small" label="Reset"></ngx-decaf-button>
    <ngx-decaf-button fill="solid" color="primary" size="small" label="Apply"></ngx-decaf-button>
  </div>
`;

/**
 * @description Open right-anchored slide panel driven by Controls.
 * @summary The canvas is the real component with projected body and footer; every input and
 * lifecycle output is args-driven.
 */
export const Default: Story = {
  render: (args) => ({
    props: args,
    template: `
      <ngx-decaf-offcanvas [theme]="theme"
        [isOpen]="isOpen"
        [side]="side"
        [mode]="mode"
        [overlay]="overlay"
        [width]="width"
        [maxHeight]="maxHeight"
        [offsetTop]="offsetTop"
        [escClose]="escClose"
        [bgClose]="bgClose"
        [closeButton]="closeButton"
        [closeButtonProps]="closeButtonProps"
        [fullscreen]="fullscreen"
        [title]="title"
        (willOpenEvent)="willOpenEvent($event)"
        (openEvent)="openEvent($event)"
        (willCloseEvent)="willCloseEvent($event)"
        (closeEvent)="closeEvent($event)"
      >
        ${BODY}
        ${FOOTER}
      </ngx-decaf-offcanvas>
    `,
  }),
};

/**
 * @description Text close button.
 * @summary The `button` variant: a text button carrying the translated close label, no icon.
 */
export const ButtonClose: Story = {
  name: 'Close button — text',
  args: { closeButton: 'button', title: 'Text close' },
  render: Default.render,
};

/**
 * @description No close control.
 * @summary The `none` variant: the header renders only with a title or a projected header.
 */
export const NoClose: Story = {
  name: 'Close button — none',
  args: { closeButton: 'none', title: 'No close button' },
  render: Default.render,
};

/**
 * @description Close button with caller overrides.
 * @summary `closeButtonProps` overrides the icon variant defaults: a solid primary default-size
 * button with another icon, a visible label, a custom accessible name and a hook class.
 */
export const ClosePropsOverride: Story = {
  name: 'Close button — props override',
  args: {
    title: 'Custom close',
    closeButtonProps: {
      fill: 'solid',
      color: 'primary',
      size: 'default',
      icon: 'ti-plus',
      text: 'Fechar',
      ariaLabel: 'Close filters',
      className: 'rounded-full!',
    },
  },
  render: Default.render,
};

/**
 * @description Full-viewport-height panel through the Popover API top layer.
 * @summary While open the panel escapes the page containment and covers the whole viewport
 * height, painting above an application header; `fullscreen` toggles live through Controls.
 */
export const Fullscreen: Story = {
  name: 'Fullscreen',
  args: { fullscreen: true, title: 'Fullscreen panel' },
  render: Default.render,
};

/**
 * @description Panel constrained by `maxHeight` and `offsetTop`.
 * @summary The panel starts below the top edge and never grows past the tighter of `maxHeight`
 * and the remaining viewport height; the body scrolls while the header and footer stay visible.
 */
export const SizeLimits: Story = {
  name: 'Size limits',
  args: { maxHeight: '70vh', offsetTop: '3rem', title: 'Size limits' },
  render: Default.render,
};

/**
 * @description Left-anchored panel.
 * @summary Mirrors `Default` on the opposite edge, showing the mirrored transform and border.
 */
export const LeftSide: Story = {
  name: 'Left side',
  args: { side: 'left', title: 'Navigation' },
  render: Default.render,
};

/**
 * @description `push` mode with a visible flex sibling.
 * @summary The panel is in flow: opening animates its width from zero and the main column is
 * pushed by layout reflow. No mask is rendered in this mode, and clicking the main column never
 * closes the panel (`bgClose` is ignored in `push`); Escape and the close button still close it.
 */
export const Push: Story = {
  render: () => ({
    props: { open: signal(true), closeEvent: fn(), openEvent: fn() },
    template: `
      <div class="flex h-[420px] w-full overflow-hidden rounded-lg border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-900">
        <div class="min-w-0 flex-1 p-6">
          <button type="button" class="rounded-lg bg-primary-500 px-3 py-2 text-sm font-medium text-white" (click)="open.set(!open())">Toggle panel</button>
          <p class="mt-4 text-sm text-gray-500 dark:text-gray-400">Main content — the panel pushes this column through layout reflow.</p>
        </div>
        <ngx-decaf-offcanvas
          [isOpen]="open()"
          mode="push"
          side="right"
          width="260px"
          title="Details"
          (openEvent)="openEvent($event)"
          (closeEvent)="closeEvent($event); open.set(false)"
        >
          ${BODY}
        </ngx-decaf-offcanvas>
      </div>
    `,
  }),
};

/**
 * @description `none` mode: fixed placement without the transition.
 * @summary Useful for reduced-motion hosts and for panels that should appear instantly.
 */
export const NoAnimation: Story = {
  name: 'No animation',
  args: { mode: 'none', title: 'Instant panel' },
  render: Default.render,
};

/**
 * @description Overlay mask on, with the page scroll locked while open.
 * @summary `aria-modal` is exposed and clicks on the mask close the panel.
 */
export const Overlay: Story = {
  args: { overlay: true, title: 'Overlay panel' },
  render: Default.render,
};

/**
 * @description Both projection slots populated.
 * @summary A custom `offcanvasHeader` block sits next to the title and an `offcanvasFooter`
 * row carries the actions; the default body projection renders between them.
 */
export const ProjectedSlots: Story = {
  name: 'Projected slots',
  render: (args) => ({
    props: args,
    template: `
      <ngx-decaf-offcanvas [isOpen]="true" side="right" mode="slide" [overlay]="true" title="Projected" (closeEvent)="closeEvent($event)">
        <div offcanvasHeader class="rounded-full bg-primary-50 px-2 py-0.5 text-xs font-medium text-primary-600 dark:bg-primary-500/20 dark:text-primary-300">Custom header</div>
        ${BODY}
        ${FOOTER}
      </ngx-decaf-offcanvas>
    `,
  }),
};

/**
 * @description Body rendered by `tag` through `ngx-decaf-renderer`.
 * @summary The kit button is materialized inside the panel from the `tag` input and the
 * `globals` bag.
 */
export const RendererContent: Story = {
  name: 'Renderer content',
  render: () => ({
    props: { globals: { label: 'Rendered by tag', fill: 'solid' } },
    template: `
      <ngx-decaf-offcanvas
        [isOpen]="true"
        side="right"
        mode="slide"
        tag="ngx-decaf-button"
        [globals]="globals"
        title="Renderer"
      ></ngx-decaf-offcanvas>
    `,
  }),
};

/**
 * @description Closed panel.
 * @summary The panel stays inert and out of the tab order; a trigger opens it after the first
 * click, proving the closed state renders nothing visible.
 */
export const Closed: Story = {
  render: () => ({
    props: { open: signal(false) },
    template: `
      <div class="p-6">
        <button type="button" class="rounded-lg bg-primary-500 px-3 py-2 text-sm font-medium text-white" (click)="open.set(true)">Open panel</button>
      </div>
      <ngx-decaf-offcanvas [(isOpen)]="open" side="right" mode="slide" title="Closed">
        ${BODY}
      </ngx-decaf-offcanvas>
    `,
  }),
};

/**
 * @description Dark palette reaction.
 * @summary The open overlay panel under the dark palette. Enters in dark mode — the story
 * decorator applies `dcf-palette-dark` on mount — and the in-canvas theme toggle flips to light
 * and back inside the story.
 */
export const DarkMode: Story = {
  ...darkStory(
    `
      <ngx-decaf-offcanvas [isOpen]="true" side="right" mode="slide" [overlay]="true" title="Dark panel" (closeEvent)="closeEvent($event)">
        ${BODY}
        ${FOOTER}
      </ngx-decaf-offcanvas>
    `,
    () => ({ closeEvent: fn() })
  ),
  name: 'Dark mode',
};
