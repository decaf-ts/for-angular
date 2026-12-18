import { signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { DcfLoadingComponent } from '../lib/components/loading/loading.component';
import { DcfSpinnerComponent } from '../lib/components/spinner/spinner.component';
import { DcfThemeToggleButtonComponent } from '../lib/components/utils/theme-toggle/theme-toggle-button.component';
import type { SpinnerName } from '../lib/components/spinner/theme';
import { darkModeTemplate } from './utils/dark-mode';
import { getStoryMeta } from './utils/story-meta';

/**
 * @module stories/loading
 * @description Stories for the {@link DcfLoadingComponent} loading overlay, in the standard meta
 * pattern (real component as the meta target, no host classes, helper-owned shell).
 * @summary Covers the spinner variants (crescent, dots, pulse) and the spinner-less mode, the
 * message (short and long), backdrop on/off, backdrop-tap dismissal, duration auto-dismiss,
 * translucent card and the full lifecycle event wiring. Every story keeps the real overlay
 * CLOSED on load and shows a static, non-interactive preview of the card above a single
 * "Click to open" trigger, mirroring the overlay story convention. The closing `Dark mode`
 * story enters in dark (a story decorator forces `dcf-palette-dark` on mount) and carries the
 * in-canvas theme toggle button. Enter/leave transitions are the component's own native
 * `animate.enter`/`animate.leave` bindings — stories wire nothing extra.
 */

/**
 * @description Builds the story template for one loading-overlay variation.
 * @summary Static preview of the card (spinner + message, `pointer-events-none` +
 * `aria-hidden`) above one "Click to open" trigger; the real overlay presents through the
 * two-way `isOpen` model and stays closed until the click.
 * @param {string} loadingBindings - Bindings forwarded to the real overlay element.
 * @param {string} [previewExtra] - Extra hint line rendered under the trigger.
 * @return {string} Story template.
 */
function loadingTemplate(loadingBindings: string, previewExtra = ''): string {
  return `
    <div class="flex flex-col items-center gap-6">
      <div
        aria-hidden="true"
        class="pointer-events-none flex min-h-40 w-full max-w-md items-center justify-center rounded-lg border border-gray-200 bg-gray-50 p-8 dark:border-gray-700 dark:bg-gray-900"
      >
        <div class="flex items-center gap-4 rounded-md bg-white px-6 py-6 text-sm text-gray-900 shadow-theme-lg dark:bg-gray-800 dark:text-white">
          @if (spinnerName) {
            <ngx-decaf-spinner [name]="spinnerName" [color]="spinnerColor" />
          }
          @if (message) {
            <span class="font-bold">{{ message }}</span>
          }
        </div>
      </div>
      <button
        type="button"
        class="cursor-pointer rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 shadow-theme-xs transition hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
        (click)="open.set(true)"
      >
        Click to open
      </button>
      @if (previewExtra) {
        <p class="text-xs text-gray-500 dark:text-gray-400">{{ previewExtra }}</p>
      }
      <ngx-decaf-loading [(isOpen)]="open" [theme]="theme" ${loadingBindings}></ngx-decaf-loading>
    </div>
  `;
}

const meta: Meta<DcfLoadingComponent> = {
  title: 'For Angular/Loading',
  component: DcfLoadingComponent,
  ...getStoryMeta([DcfSpinnerComponent, DcfThemeToggleButtonComponent], [], {
    argTypes: {
      spinner: {
        control: 'radio',
        options: ['crescent', 'dots', 'pulse', null],
        description: 'Spinner design; null drops the spinner slot entirely',
      },
      spinnerColor: {
        control: 'radio',
        options: ['primary', 'success', 'warning', 'danger', 'info', 'medium'],
        description: 'Semantic palette color painted on the inner spinner',
      },
    },
    args: {
      theme: undefined,
      message: 'Loading records...',
      spinner: 'crescent',
      spinnerColor: 'primary',
      showBackdrop: true,
      backdropDismiss: false,
      duration: 0,
      translucent: false,
      animated: true,
    },
  }),
};
export default meta;
type Story = StoryObj<DcfLoadingComponent>;

/**
 * @description Default loading overlay: crescent spinner with a message.
 * @summary Static preview plus one trigger; the overlay presents on click and dismisses through
 * the `duration`/programmatic path (here: the story trigger stays until reload, so toggling is
 * via `backdropDismiss` variations in the sibling stories).
 */
export const Default: Story = {
  render: (args) => ({
    props: {
      ...args,
      open: signal(false),
      spinnerName: (args['spinner'] ?? 'crescent') as SpinnerName,
      previewExtra: '',
    },
    template: loadingTemplate(
      `
        [message]="message"
        [spinner]="spinner"
        [spinnerColor]="spinnerColor"
        [showBackdrop]="showBackdrop"
        [translucent]="translucent"
        [animated]="animated"
        [duration]="duration"
      `
    ),
  }),
};

/**
 * @description Spinner design gallery: crescent, dots and pulse side by side.
 * @summary Static previews only — the designs come from the first-party spinner, so the overlay
 * variation is identical apart from the `spinner` input.
 */
export const SpinnerVariants: Story = {
  render: (args) => ({
    props: { ...args, open: signal(false), previewExtra: '' },
    template: `
      <div class="flex flex-col items-center gap-6">
        <div class="flex flex-wrap items-start justify-center gap-6">
          @for (name of ['crescent', 'dots', 'pulse']; track name) {
            <div
              aria-hidden="true"
              class="pointer-events-none flex w-44 flex-col items-center gap-3 rounded-lg border border-gray-200 bg-gray-50 p-6 dark:border-gray-700 dark:bg-gray-900"
            >
              <div class="flex items-center gap-3 rounded-md bg-white px-5 py-5 text-sm text-gray-900 shadow-theme-lg dark:bg-gray-800 dark:text-white">
                <ngx-decaf-spinner [name]="name" color="primary" />
                <span class="font-bold">{{ name }}</span>
              </div>
            </div>
          }
        </div>
        <button
          type="button"
          class="cursor-pointer rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 shadow-theme-xs transition hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
          (click)="open.set(true)"
        >
          Click to open (crescent)
        </button>
        <ngx-decaf-loading [(isOpen)]="open" message="Loading records..." spinner="crescent"></ngx-decaf-loading>
      </div>
    `,
  }),
};

/**
 * @description Spinner-less loading: `spinner` set to `null` drops the spinner slot entirely.
 * @summary Mirrors the upstream contract where a falsy spinner renders message-only; the
 * `aria-labelledby` wiring keeps pointing at the message.
 */
export const NoSpinner: Story = {
  args: {
    spinner: null,
    message: 'Almost there...',
  },
  render: (args) => ({
    props: { ...args, open: signal(false), spinnerName: null, previewExtra: '' },
    template: loadingTemplate('[message]="message" [spinner]="spinner"'),
  }),
};

/**
 * @description No backdrop: `showBackdrop` false floats the card over undimmed content.
 * @summary The overlay still blocks the viewport; only the dimmed layer is removed.
 */
export const NoBackdrop: Story = {
  args: {
    showBackdrop: false,
  },
  render: (args) => ({
    props: { ...args, open: signal(false), spinnerName: 'crescent', previewExtra: '' },
    template: loadingTemplate(
      `
        [message]="message"
        [showBackdrop]="showBackdrop"
      `,
      'The card floats over undimmed content.'
    ),
  }),
};

/**
 * @description Backdrop-tap dismissal: `backdropDismiss` true closes on outside click.
 * @summary Open the overlay, then click anywhere outside the card — the dismissal carries the
 * `backdrop` role on `willDismissEvent`/`didDismissEvent` (see the Events story for the log).
 */
export const BackdropDismiss: Story = {
  args: {
    backdropDismiss: true,
  },
  render: (args) => ({
    props: { ...args, open: signal(false), spinnerName: 'crescent', previewExtra: '' },
    template: loadingTemplate(
      `
        [message]="message"
        [backdropDismiss]="backdropDismiss"
      `,
      'Open, then click outside the card to dismiss (role: backdrop).'
    ),
  }),
};

/**
 * @description Auto-dismiss after `duration` milliseconds.
 * @summary Presents with `duration = 3000`; the overlay dismisses itself with the `timeout`
 * role without any interaction.
 */
export const AutoDismiss: Story = {
  args: {
    duration: 3000,
  },
  render: (args) => ({
    props: { ...args, open: signal(false), spinnerName: 'crescent', previewExtra: '' },
    template: loadingTemplate(
      `
        [message]="message"
        [duration]="duration"
      `,
      'Dismisses itself 3s after opening (role: timeout).'
    ),
  }),
};

/**
 * @description Translucent card: blurred backdrop-filter treatment over the content.
 * @summary Mirrors the upstream `translucent` prop; most visible over rich content, so the
 * preview panel uses a gradient background behind the trigger.
 */
export const Translucent: Story = {
  args: {
    translucent: true,
    message: 'Blurred behind...',
  },
  render: (args) => ({
    props: { ...args, open: signal(false), previewExtra: '' },
    template: `
      <div class="flex flex-col items-center gap-6">
        <div class="h-48 w-full max-w-md rounded-lg bg-gradient-to-br from-primary-300 via-white to-secondary-light-300 dark:from-gray-700 dark:via-gray-900 dark:to-gray-700"></div>
        <button
          type="button"
          class="cursor-pointer rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 shadow-theme-xs transition hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
          (click)="open.set(true)"
        >
          Click to open
        </button>
        <ngx-decaf-loading [(isOpen)]="open" [message]="message" [translucent]="translucent"></ngx-decaf-loading>
      </div>
    `,
  }),
};

/**
 * @description Long message content inside the card.
 * @summary Proves the `max-w-[280px]` wrapper wraps instead of stretching with the text.
 */
export const LongContent: Story = {
  args: {
    message:
      'Fetching and reconciling every record in the workspace before the migration can continue — this line is intentionally long to prove wrapping.',
  },
  render: (args) => ({
    props: { ...args, open: signal(false), spinnerName: 'crescent', previewExtra: '' },
    template: loadingTemplate('[message]="message"'),
  }),
};

/**
 * @description Full lifecycle event wiring with every output logged.
 * @summary `willPresentEvent`, `presentEvent`, `willDismissEvent` and `didDismissEvent` are
 * wired to `fn()` spies — open once and dismiss with backdrop tap (enabled here) to see the
 * four events in the Actions panel with their dismissal roles.
 */
export const Events: Story = {
  args: {
    backdropDismiss: true,
    willPresentEvent: fn(),
    presentEvent: fn(),
    willDismissEvent: fn(),
    didDismissEvent: fn(),
  },
  render: (args) => ({
    props: {
      ...args,
      open: signal(false),
      spinnerName: 'crescent',
      previewExtra: '',
    },
    template: loadingTemplate(
      `
        [message]="message"
        [backdropDismiss]="backdropDismiss"
        (willPresentEvent)="willPresentEvent($event)"
        (presentEvent)="presentEvent($event)"
        (willDismissEvent)="willDismissEvent($event)"
        (didDismissEvent)="didDismissEvent($event)"
      `,
      'Open and dismiss by tapping outside; the Actions panel logs the four lifecycle events.'
    ),
  }),
};

/**
 * @description Message-less loading: undefined, empty or whitespace-only `message` renders spinner only.
 * @summary Blank messages drop the `.loading-content` slot and the `aria-labelledby` reference; the card shrinks to the spinner box.
 */
export const NoMessage: Story = {
  args: {
    message: undefined as unknown as string,
    spinner: 'crescent',
  },
  render: (args) => ({
    props: { ...args, open: signal(false), spinnerName: 'crescent', previewExtra: '' },
    template: loadingTemplate('[message]="message" [spinner]="spinner"'),
  }),
};

/**
 * @description Live progress updates while the overlay is open.
 * @summary Mirrors the {@link NgxSpinner} `update(message, value)` contract: opening the demo
 * advances through successive step messages ("Fetching records...", "Validating records...",
 * "Saving results...") while the progress increments by the configured `progressStep` value on
 * every tick, rendered as `message (NN%)`, never regressing and capped at 99. The overlay is
 * fullscreen, so the update driver runs automatically instead of behind buttons the overlay
 * would cover.
 */
export const ProgressUpdate: StoryObj<DcfLoadingComponent & { progressStep: number }> = {
  args: {
    message: 'Processing records...',
    progressStep: 20,
  },
  argTypes: {
    progressStep: { control: { type: 'number', min: 5, max: 50, step: 5 } },
  },
  render: (args) => {
    const label = signal(String(args['message'] ?? ''));
    const open = signal(false);
    let timer: ReturnType<typeof setInterval> | undefined;
    return {
      props: {
        ...args,
        open,
        spinnerName: 'crescent',
        label,
        previewExtra: '',
        startDemo: () => {
          open.set(true);
          const steps = ['Fetching records...', 'Validating records...', 'Saving results...'];
          let index = 0;
          let progress = 0;
          const step = Math.max(Number(args['progressStep']) || 20, 5);
          label.set(`${steps[0]} (0%)`);
          if (timer) clearInterval(timer);
          timer = setInterval(() => {
            progress = Math.min(progress + step, 99);
            index = (index + 1) % steps.length;
            label.set(`${steps[index]} (${progress}%)`);
            if (progress >= 99 && timer) {
              clearInterval(timer);
              timer = undefined;
            }
          }, 1100);
        },
      },
      template: `
        <div class="flex flex-col items-center gap-6">
          <div
            aria-hidden="true"
            class="pointer-events-none flex min-h-40 w-full max-w-md items-center justify-center rounded-lg border border-gray-200 bg-gray-50 p-8 dark:border-gray-700 dark:bg-gray-900"
          >
            <div class="flex items-center gap-4 rounded-md bg-white px-6 py-6 text-sm text-gray-900 shadow-theme-lg dark:bg-gray-800 dark:text-white">
              <ngx-decaf-spinner name="crescent" color="primary" />
              <span class="font-bold">{{ label() }}</span>
            </div>
          </div>
          <button
            type="button"
            class="cursor-pointer rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 shadow-theme-xs transition hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
            (click)="startDemo()"
          >
            Open with live progress
          </button>
          <p class="text-xs text-gray-500 dark:text-gray-400">Opening cycles the step message while progress increments by the progressStep value (Controls), capped at 99%.</p>
          <ngx-decaf-loading [(isOpen)]="open" [message]="label()" spinner="crescent"></ngx-decaf-loading>
        </div>
      `,
    };
  },
};

/**
 * Dark mode: the overlay card (spinner + message) and its trigger under the dark palette.
 * Enters in dark mode — the story decorator applies `dcf-palette-dark` on mount (the same
 * contract the toolbar global uses) — and the in-canvas theme toggle button flips to light and
 * back inside the story.
 */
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
    props: { ...args, open: signal(false), spinnerName: 'crescent', previewExtra: '' },
    template: darkModeTemplate(loadingTemplate('[message]="message"'), 'Loading Theme Colors').template,
  }),
};
