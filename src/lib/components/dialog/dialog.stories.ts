/**
 * @module stories/dialog
 * @description Storybook stories for {@link DcfDialogComponent}.
 * @summary Covers the dialog frame driven by Controls: every input (title, description,
 * classes, headless, the six size presets, `bodySize` blank, `maxHeight` inherit/auto, fullscreen
 * toggle, resize, backdrop blur, shortcut scope, close/expand/collapse labels, escape and
 * close-disabled switches, the animation preset, `theme` override and the `IDecafComponent`
 * surface), the projected title-icon/actions/body/footer slots, the closed state with its reopen
 * trigger, an empty dialog without projected regions, a story per animation preset, and the
 * closing `Dark mode` story. The dialog is a top-layer overlay, so it opens over the page (`NO_FRAME`)
 * and each story renders the real component open with a trigger behind it. Deliberate
 * omissions: none — the six presets each have a story because a top-layer overlay cannot show
 * them side by side.
 */
import { signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { DcfButtonComponent } from '../button/button.component';
import { DcfIconComponent } from '../icon/icon.component';
import { DcfDialogComponent } from './dialog.component';
import type { DialogAnimation, DialogSize } from './theme';
import { darkStory } from 'src/stories/utils/dark-mode';
import { getStoryMeta } from 'src/stories/utils/story-meta';

const BODY = `
  <p class="text-sm text-gray-600 dark:text-gray-300">
    The dialog body scrolls on its own while the header and footer stay pinned.
  </p>
`;

const FOOTER = `
  <div dcfDialogFooter>
    <ngx-decaf-button fill="clear" color="dark" size="small" (clickEvent)="open.set(false)">Cancel</ngx-decaf-button>
    <ngx-decaf-button fill="solid" color="primary" size="small" (clickEvent)="open.set(false)">Confirm</ngx-decaf-button>
  </div>
`;

const TITLE_ICON = `<ngx-decaf-icon dcfDialogTitleIcon name="folder" [size]="20" ariaLabel="" />`;

const ACTIONS = `
  <ngx-decaf-button dcfDialogActions size="small" fill="clear" color="default" ariaLabel="Help" (clickEvent)="actionClick()">
    <ngx-decaf-icon name="help" size="small" ariaLabel="" />
  </ngx-decaf-button>
`;

/** Canvas template: the real dialog open over a trigger, every input bound from the args. */
function dialogTemplate(content: string = BODY + FOOTER): string {
  return `
    <div class="flex min-h-[240px] items-center justify-center p-6">
      <button
        type="button"
        class="cursor-pointer rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
        (click)="open.set(true)"
      >
        Open dialog
      </button>
    </div>
    <ngx-decaf-dialog
      [(open)]="open"
      [theme]="theme"
      [className]="className"
      [uid]="uid"
      [locale]="locale"
      [refreshing]="refreshing"
      [enableDarkMode]="enableDarkMode"
      [title]="title"
      [description]="description"
      [titleClassName]="titleClassName"
      [contentClassName]="contentClassName"
      [headless]="headless"
      [size]="size"
      [bodySize]="bodySize"
      [maxHeight]="maxHeight"
      [fullscreenToggle]="fullscreenToggle"
      [resizable]="resizable"
      [backdropBlur]="backdropBlur"
      [animation]="animation"
      [shortcutModal]="shortcutModal"
      [closeLabel]="closeLabel"
      [closeOnEscape]="closeOnEscape"
      [closeDisabled]="closeDisabled"
      [expandLabel]="expandLabel"
      [collapseLabel]="collapseLabel"
      (closeEvent)="closeEvent()"
    >
      ${TITLE_ICON}
      ${ACTIONS}
      ${content}
    </ngx-decaf-dialog>
  `;
}

const baselineArgs = {
  theme: undefined,
  className: '',
  uid: 'story-dialog',
  locale: '',
  refreshing: false,
  enableDarkMode: true,
  title: 'Node details',
  description: 'Configure the step and inspect its run data.',
  titleClassName: '',
  contentClassName: '',
  headless: false,
  size: 'default' as DialogSize,
  bodySize: 'default' as 'default' | 'blank',
  maxHeight: 'inherit' as 'inherit' | 'auto',
  fullscreenToggle: false,
  resizable: false,
  backdropBlur: true,
  animation: 'slide-bottom' as DialogAnimation,
  shortcutModal: undefined,
  closeLabel: undefined,
  closeOnEscape: true,
  closeDisabled: false,
  expandLabel: undefined,
  collapseLabel: undefined,
  closeEvent: fn(),
};

const meta: Meta<DcfDialogComponent> = {
  title: 'For Angular/Dialog',
  component: DcfDialogComponent,
  ...getStoryMeta([DcfButtonComponent, DcfIconComponent], [], {
    args: baselineArgs,
    argTypes: {
      size: {
        control: 'select',
        options: ['small', 'default', 'large', 'xlarge', 'expand', 'full'],
      },
      animation: {
        control: 'select',
        options: ['slide-bottom', 'fade', 'scale'],
      },
      bodySize: {
        control: 'inline-radio',
        options: ['default', 'blank'],
      },
      maxHeight: {
        control: 'inline-radio',
        options: ['inherit', 'auto'],
      },
    },
    render: (args) => ({
      props: { ...args, open: signal(true), actionClick: fn() },
      template: dialogTemplate(),
    }),
  }),
};
export default meta;
type Story = StoryObj<DcfDialogComponent>;

/**
 * @description Dialog with header, body and footer driven by Controls.
 * @summary The canvas mounts the real component open over a reopen trigger; every input and the
 * `closeEvent` output are args-driven.
 */
export const Default: Story = {};

/**
 * @description `size="small"` width preset.
 * @summary The narrow preset width cap; each of the six presets has its own story because the
 * top-layer overlay cannot show them side by side.
 */
export const Small: Story = {
  name: 'Size — small',
  args: { size: 'small' },
};

/**
 * @description `size="large"` width preset.
 * @summary The second wide preset cap.
 */
export const Large: Story = {
  name: 'Size — large',
  args: { size: 'large' },
};

/**
 * @description `size="xlarge"` width preset.
 * @summary The third wide preset cap.
 */
export const XLarge: Story = {
  name: 'Size — xlarge',
  args: { size: 'xlarge' },
};

/**
 * @description `size="expand"` width preset.
 * @summary The widest capped preset.
 */
export const Expand: Story = {
  name: 'Size — expand',
  args: { size: 'expand' },
};

/**
 * @description `size="full"` width preset.
 * @summary Fills the available height and width; the resize handle is not offered.
 */
export const Full: Story = {
  name: 'Size — full',
  args: { size: 'full' },
};

/**
 * @description Header fullscreen toggle.
 * @summary The toggle renders in the controls row next to the close button and switches the
 * dialog between the preset and fullscreen when clicked.
 */
export const FullscreenToggle: Story = {
  name: 'Fullscreen toggle',
  args: { fullscreenToggle: true, title: 'Fullscreen toggle' },
};

/**
 * @description Corner resize handle.
 * @summary The handle renders in the bottom end corner; drag it or focus it and press the arrow
 * keys, and double-click it to reset to the preset size.
 */
export const Resizable: Story = {
  name: 'Resizable',
  args: { resizable: true, title: 'Resizable dialog' },
};

/**
 * @description Backdrop without blur.
 * @summary `backdropBlur` off removes the scrim blur class; the mask click still closes.
 */
export const NoBackdropBlur: Story = {
  name: 'No backdrop blur',
  args: { backdropBlur: false, title: 'Sharp backdrop' },
};

/**
 * @description Shortcut scope attribute.
 * @summary `shortcutModal` is written to `data-shortcut-modal` on the dialog section.
 */
export const ShortcutModal: Story = {
  name: 'Shortcut scope',
  args: { shortcutModal: 'editor', title: 'Shortcut scope' },
};

/**
 * @description Default content alone in the dialog.
 * @summary No header, close button, body region, footer or resize handle; the projected content
 * sits directly in the dialog surface.
 */
export const Headless: Story = {
  args: { headless: true, title: 'Headless' },
};

/**
 * @description Close disabled while a caller action runs.
 * @summary The close button is disabled and Escape and mask clicks are ignored; the reopen
 * trigger in the page behind is the only way out until the input flips back.
 */
export const CloseDisabled: Story = {
  name: 'Close disabled',
  args: { closeDisabled: true, title: 'Close disabled' },
};

/**
 * @description Escape left to the caller.
 * @summary `closeOnEscape` off keeps the dialog open on Escape; the close button and the mask
 * click still close it.
 */
export const CloseOnEscapeOff: Story = {
  name: 'Close on escape off',
  args: { closeOnEscape: false, title: 'Close on escape off' },
};

/**
 * @description Blank body padding.
 * @summary `bodySize="blank"` drops the dialog and body padding so the content reaches the dialog
 * edges, while the header and footer keep their padding.
 */
export const BlankBody: Story = {
  name: 'Body size — blank',
  args: { bodySize: 'blank', title: 'Blank body' },
};

/**
 * @description Height cap up to the screen.
 * @summary `maxHeight="auto"` lets the dialog grow with its content up to the screen instead of
 * the `size` preset cap.
 */
export const AutoHeight: Story = {
  name: 'Max height — auto',
  args: { maxHeight: 'auto', size: 'large', title: 'Auto height' },
};

/**
 * @description Caller labels for the built-in controls.
 * @summary `closeLabel`, `expandLabel` and `collapseLabel` replace the translated labels as
 * given; the fullscreen toggle shows the state-dependent label.
 */
export const CustomLabels: Story = {
  name: 'Custom labels',
  args: {
    fullscreenToggle: true,
    closeLabel: 'Dismiss',
    expandLabel: 'Grow',
    collapseLabel: 'Shrink',
    title: 'Custom labels',
  },
};

/**
 * @description No description line.
 * @summary An absent description renders nothing and leaves `aria-describedby` off the dialog.
 */
export const NoDescription: Story = {
  name: 'No description',
  args: { description: undefined, title: 'No description' },
};

/**
 * @description Caller classes on the dialog, title and body.
 * @summary `className`, `titleClassName` and `contentClassName` land on the dialog surface, the
 * heading and the body region.
 */
export const CustomClasses: Story = {
  name: 'Custom classes',
  args: {
    titleClassName: 'underline',
    contentClassName: 'bg-gray-50 dark:bg-gray-700/40',
    className: 'ring-2 ring-primary-500',
    title: 'Custom classes',
  },
};

/**
 * @description Partial theme override.
 * @summary `theme` replaces only the given slots; the rest keep the `dialogTheme` defaults.
 */
export const ThemeOverride: Story = {
  name: 'Theme override',
  args: {
    theme: { overlay: 'bg-primary-900/60', dialog: 'rounded-none' },
    title: 'Theme override',
  },
};

/**
 * @description Dark palette not followed.
 * @summary `enableDarkMode` off keeps the host from toggling the dark palette class from
 * `NgxMediaService`; the `dark:` utilities still react to the document palette.
 */
export const EnableDarkModeOff: Story = {
  name: 'Dark mode input off',
  args: { enableDarkMode: false, title: 'Dark mode input off' },
};

/**
 * @description Surface animation preset: fade.
 * @summary `animation="fade"` fades the dialog surface in place while the scrim fades; the
 * preset also drives the leave mirror.
 */
export const AnimationFade: Story = {
  name: 'Animation — fade',
  args: { animation: 'fade', title: 'Fade animation' },
};

/**
 * @description Surface animation preset: scale.
 * @summary `animation="scale"` enters the dialog surface from scale 1.5 while fading and leaves
 * back to it.
 */
export const AnimationScale: Story = {
  name: 'Animation — scale',
  args: { animation: 'scale', title: 'Scale animation' },
};

/**
 * @description Dialog without projected content.
 * @summary No body region and no footer row render when the caller projects nothing; the header
 * and controls stay.
 */
export const Empty: Story = {
  render: (args) => ({
    props: { ...args, open: signal(true), actionClick: fn() },
    template: dialogTemplate(''),
  }),
  args: { title: 'Empty dialog' },
};

/**
 * @description Closed dialog with a reopen trigger.
 * @summary The closed dialog renders nothing; the trigger opens it and the close button, Escape
 * or the mask closes it again, emitting `closeEvent`.
 */
export const Closed: Story = {
  render: (args) => ({
    props: { ...args, open: signal(false), actionClick: fn() },
    template: dialogTemplate(),
  }),
  args: { title: 'Closed dialog' },
};

/**
 * @description Dark palette reaction.
 * @summary The open dialog under the dark palette. Enters in dark mode — the story decorator
 * applies `dcf-palette-dark` on mount — and the in-canvas theme toggle flips to light and back.
 */
export const DarkMode: Story = {
  ...darkStory(dialogTemplate(), () => ({ ...baselineArgs, open: signal(true), closeEvent: fn(), actionClick: fn() }), {
    frame: false,
  }),
  name: 'Dark mode',
};
