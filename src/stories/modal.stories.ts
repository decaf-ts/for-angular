import { EnvironmentInjector, inject, provideAppInitializer, signal } from '@angular/core';
import { OperationKeys } from '@decaf-ts/db-decorators';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { DemoModel } from '../app/models/DemoModel';
import { DcfIconComponent } from '../lib/components/icon/icon.component';
import { presentModalAlert, presentModalConfirm } from '../lib/components/modal/modal-confirm.component';
import { DcfModalComponent } from '../lib/components/modal/modal.component';
import { presentModalPin } from '../lib/components/form-elements/pin/pin-modal';
import { DcfSpinnerComponent } from '../lib/components/spinner/spinner.component';
import { DcfThemeToggleButtonComponent } from '../lib/components/utils/theme-toggle/theme-toggle-button.component';
import type { KeyValue } from '../lib/shared/types';
import { darkModeTemplate } from './utils/dark-mode';
import { getStoryMeta } from './utils/story-meta';

/**
 * @module stories/modal
 * @description Storybook stories for DcfModalComponent (and the confirm/alert presentation
 * helpers) in the standard meta pattern — the real component is the meta target and the shell
 * and module wiring come from `getStoryMeta`; engine globals (environment, i18n, dynamic
 * registry) stay in `preview.ts`.
 * @summary The modal overlay stays CLOSED on load: each canvas shows a static, non-interactive
 * preview of the modal's inner panel (title header + body, mirroring the story variation) above
 * one "Click to open" trigger, and the real modal is dismissed by its own close button (two-way
 * `isOpen` model). Covers the inline-content default, `fullscreen`, `expandable`, `lightBox`,
 * hidden header, transparent header, the model-driven (READ) body, the loading body, and the
 * confirm-family helpers (`presentModalConfirm` delete + code gate, `presentModalAlert`) and the
 * `presentModalPin` flow in both helper modes (returned modal and `awaitDismiss`) — each with a static dialog-body preview and the real overlay launched on click. The closing
 * `Dark mode` story enters in dark (a story decorator forces `dcf-palette-dark` on mount) and
 * carries the in-canvas theme toggle button. `willDismissEvent` is wired with `fn()` for the
 * Actions panel.
 */

/**
 * @description Root environment injector captured at storybook bootstrap.
 * @summary The presentation helpers need a renderer-capable injector when the engine mounts
 * the modal outside an Angular injection context (story button clicks); the initializer stores
 * it here and each confirm story hands it over explicitly.
 */
let storyInjector: EnvironmentInjector | undefined;

/**
 * @description Bindings shared by every canvas that mounts the real modal element.
 * @summary One source of truth for the modal input bindings so the interactive canvases (meta
 * render and the dark mode story) stay in sync.
 */
const modalBindings = `
  [theme]="theme"
  [title]="title"
  [inlineContent]="inlineContent"
  [inlineContentPosition]="inlineContentPosition"
  [fullscreen]="fullscreen"
  [expandable]="expandable"
  [lightBox]="lightBox"
  [headerTransparent]="headerTransparent"
  [headerBackground]="headerBackground"
  [showHeader]="showHeader"
  [showCloseButton]="showCloseButton"
  [model]="model"
  [globals]="globals"
  (willDismissEvent)="willDismissEvent($event)"
`;

/**
 * @description Opens the modal defined by the story args, bound two-way to the isOpen model.
 * @summary The page body shows a static, non-interactive preview of the modal's inner panel
 * (title header + body content, mirroring the story variation) above the "Click to open"
 * trigger; the real modal stays CLOSED on load and its own close button dismisses it.
 */
function openTriggerTemplate(): string {
  return `
    <div class="flex flex-col items-center gap-6">
      <div
        aria-hidden="true"
        class="pointer-events-none w-full max-w-md overflow-hidden rounded-lg border border-gray-200 bg-white text-left shadow-lg dark:border-gray-700 dark:bg-gray-800"
      >
        @if (showHeader && title?.length) {
          <div class="flex items-center justify-between border-b border-gray-200 p-4 dark:border-gray-700">
            <h3 class="text-xl font-semibold text-gray-900 dark:text-white">{{ title }}</h3>
            <ngx-decaf-icon name="ti-x" color="medium" size="16" />
          </div>
        }
        <div class="p-6">
          @if (inlineContent?.length) {
            <div class="text-gray-500 dark:text-gray-400" [innerHTML]="inlineContent"></div>
          } @else if (model) {
            <p class="text-sm text-gray-500 dark:text-gray-400">
              Demo Item fields render here — open the modal to see them.
            </p>
          } @else {
            <div class="flex justify-center py-10"><ngx-decaf-spinner name="crescent" color="primary" /></div>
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
      <ngx-decaf-modal [(isOpen)]="open" ${modalBindings}></ngx-decaf-modal>
    </div>
  `;
}

/**
 * @description Baseline props every modal canvas needs.
 * @summary Explicit undefined bindings override signal-input defaults, so the template bindings
 * need these baseline values; story args still override them when the key is authored.
 */
const baselineModalProps = {
  title: 'Modal title',
  inlineContentPosition: 'top',
  showHeader: true,
  showCloseButton: true,
} as Record<string, unknown>;

const meta: Meta<DcfModalComponent> = {
  title: 'For Angular/Modal',
  component: DcfModalComponent,
  ...getStoryMeta(
    [DcfSpinnerComponent, DcfIconComponent, DcfThemeToggleButtonComponent],
    [
      // The presentation helpers create the modal outside an Angular injection context (story
      // button clicks), so the story captures its environment injector at bootstrap and hands it
      // to presentModalConfirm/presentModalAlert. Environment, i18n and the dynamic components
      // registry come from preview.ts.
      provideAppInitializer(async () => {
        storyInjector = inject(EnvironmentInjector);
      }),
    ],
    {
      render: (args) => ({
        props: {
          ...baselineModalProps,
          ...args,
          open: signal(!!args['isOpen']),
          willDismissEvent: fn(),
        },
        template: openTriggerTemplate(),
      }),
      argTypes: {
        inlineContentPosition: {
          control: 'inline-radio',
          options: ['top', 'bottom'],
          description: 'Position of the inline content relative to the main content',
        },
        headerBackground: {
          control: 'select',
          options: ['transparent', 'primary', 'secondary', 'tertiary', 'danger', 'medium', 'dark', 'light'],
          description: 'Ionic color used for the modal header background',
        },
        isOpen: {
          control: 'boolean',
          description: 'Seeds whether the story loads with the modal already open',
        },
      },
    }
  ),
};
export default meta;
type Story = StoryObj<DcfModalComponent>;

/**
 * @description Default visible content for modal stories.
 * @summary Every non-`loading` story renders a title and a lorem ipsum body so the panel shows
 * real content instead of the bare loading spinner; `loading` stays empty on purpose.
 */
const storyTitle = 'Modal title';
const loremBody = `<p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.</p><p class="mt-3">Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur, sed do eiusmod tempor incididunt.</p>`;
const storyDefaults = {
  theme: undefined,
  title: storyTitle,
  inlineContent: loremBody,
  inlineContentPosition: 'top' as const,
};

export const init: Story = {
  args: { ...storyDefaults },
};

export const fullscreen: Story = {
  args: { ...storyDefaults, fullscreen: true },
};

export const expandable: Story = {
  args: { ...storyDefaults, expandable: true },
};

export const lightBox: Story = {
  args: {
    lightBox: true,
    headerBackground: 'primary',
    title: undefined,
    // A symbol sprite renders nothing visible on its own; the lightbox needs a real image.
    inlineContent: '<img src="assets/icons/icon-512.webp" alt="" />',
  },
};

export const noHeader: Story = {
  args: { ...storyDefaults, showHeader: false },
};

export const transparentHeader: Story = {
  args: { ...storyDefaults, headerTransparent: true, headerBackground: 'primary' },
};

export const withModel: Story = {
  args: {
    inlineContent: undefined,
    model: new DemoModel({ name: 'Demo Item' }),
    globals: { operation: OperationKeys.READ },
  },
};

export const loading: Story = {
  args: {
    title: undefined,
    inlineContent: undefined,
  },
};

/**
 * @description Builds a confirm-section story that launches the real presentation helper.
 * @summary The confirm flow renders through the engine (`presentModalConfirm`/`presentModalAlert`),
 * so the story shows a static, non-interactive preview of the dialog body above the trigger —
 * the helper boots and presents the real overlay on click.
 * @param {string} label - Trigger button label.
 * @param {string} preview - Static inner-body mock shown on the page.
 * @param {Function} launch - The presentation helper invocation.
 * @return {Story} The confirm story.
 */
function confirmStory(label: string, preview: string, launch: () => Promise<unknown>): Story {
  return {
    render: () => ({
      props: {
        launch: (): void =>
          void launch().catch((error: unknown) => ((window as unknown as KeyValue)['__confirmError'] = String(error))),
      },
      template: `
        <div class="flex flex-col items-center gap-6">
          <div
            aria-hidden="true"
            class="pointer-events-none w-full max-w-sm rounded-lg border border-gray-200 bg-white text-left shadow-lg dark:border-gray-700 dark:bg-gray-800"
          >
            ${preview}
          </div>
          <button
            type="button"
            class="cursor-pointer rounded-lg border border-error-300 bg-white px-3 py-2 text-sm font-medium text-error-600 shadow-theme-xs transition hover:bg-error-50 dark:border-error-700 dark:bg-gray-800 dark:text-error-400 dark:hover:bg-gray-700"
            (click)="launch()"
          >
            ${label}
          </button>
        </div>
      `,
    }),
  };
}

const confirmData: KeyValue = { uid: '1', item: 'Demo Item', pk: 'id' };

const confirmPreviewDelete = `
  <div class="p-6">
    <div class="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-full bg-danger-tint text-danger dark:bg-danger/20 dark:text-danger-tint">
      <ngx-decaf-icon name="ti-trash" size="22" />
    </div>
    <p class="text-sm text-gray-500 dark:text-gray-400">Are you sure you want to delete the item 1 from Demo Item?</p>
    <p class="mt-1 text-sm font-bold text-error-500">This action cannot be undone.</p>
    <div class="mt-4 flex items-center justify-end gap-2">
      <span class="px-2 text-sm text-gray-700 dark:text-gray-300">Cancel</span>
      <span class="rounded-lg bg-error-500 px-4 py-2 text-sm text-white">Confirm</span>
    </div>
  </div>
`;

const confirmPreviewAlert = `
  <div class="p-6">
    <div class="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-full bg-primary-tint text-primary dark:bg-primary/20 dark:text-primary-tint">
      <ngx-decaf-icon name="ti-alert-square-rounded" size="22" />
    </div>
    <p class="text-sm font-bold text-primary-500">Attention</p>
    <p class="mt-2 text-sm text-gray-500 dark:text-gray-400">Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.</p>
    <div class="mt-4 flex items-center justify-end gap-2">
      <span class="rounded-lg bg-primary-500 px-4 py-2 text-sm text-white">OK</span>
    </div>
  </div>
`;

const confirmPreviewCodeGate = `
  <div class="p-6">
    <div class="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-full bg-danger-tint text-danger dark:bg-danger/20 dark:text-danger-tint">
      <ngx-decaf-icon name="ti-trash" size="22" />
    </div>
    <p class="text-sm text-gray-500 dark:text-gray-400">Type confirm code <strong>b8gjht</strong> to allow submit.</p>
    <div class="mt-3 h-9 w-full rounded-lg border border-gray-300 dark:border-gray-700"></div>
    <div class="mt-4 flex items-center justify-end gap-2">
      <span class="px-2 text-sm text-gray-700 dark:text-gray-300">Cancel</span>
      <span class="rounded-lg bg-error-500/40 px-4 py-2 text-sm text-white">Confirm</span>
    </div>
  </div>
`;

/**
 * Confirm dialog variant (role DELETE) with the default cancel/confirm pair.
 */
export const confirmDelete: Story = confirmStory('Open confirm (delete)', confirmPreviewDelete, () =>
  presentModalConfirm({ data: confirmData, role: OperationKeys.DELETE }, undefined, storyInjector)
);

/**
 * Alert variant: single confirm action, no cancel button; renders an "Attention" warning with
 * lorem ipsum body instead of the default delete message.
 */
export const confirmAlert: Story = confirmStory('Open alert', confirmPreviewAlert, () =>
  presentModalAlert(
    {
      message:
        '<p class="font-bold text-primary-500">Attention</p><p class="mt-2">Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.</p>',
    },
    undefined,
    storyInjector
  )
);

/**
 * Code-gate variant: the confirm action requires typing a confirmation code.
 */
export const confirmCodeGate: Story = confirmStory('Open confirm (code gate)', confirmPreviewCodeGate, () =>
  presentModalConfirm(
    { data: confirmData, role: OperationKeys.DELETE, requireConfirmCode: true },
    undefined,
    storyInjector
  )
);

const pinPreview = `
  <div class="flex flex-col items-center gap-3 p-6">
    <p class="text-base font-semibold text-gray-900 dark:text-white">Enter your PIN</p>
    <div class="flex items-center justify-center gap-2">
      <span class="block size-10 rounded-lg border border-gray-300 text-center text-sm font-extrabold leading-10 text-gray-900 dark:border-gray-700 dark:text-white">•</span>
      <span class="block size-10 rounded-lg border border-gray-300 text-center text-sm font-extrabold leading-10 text-gray-900 dark:border-gray-700 dark:text-white">•</span>
      <span class="block size-10 rounded-lg border border-gray-300 text-center text-sm font-extrabold leading-10 text-gray-900 dark:border-gray-700 dark:text-white">•</span>
      <span class="block size-10 rounded-lg border border-gray-300 text-center text-sm font-extrabold leading-10 text-gray-900 dark:border-gray-700 dark:text-white"></span>
    </div>
  </div>
`;

/**
 * Pin modal flow: opens `ngx-decaf-pin` through `presentModalPin`; partial typing does not
 * dismiss, completing the code confirms with the code, and closing cancels.
 */
export const pinModal: Story = confirmStory('Open pin modal', pinPreview, () =>
  presentModalPin({ length: 4, mustConfirmCode: false, showIcon: true }, false, storyInjector)
);

/**
 * Pin modal helper, `awaitDismiss` mode: the helper presents, awaits the dismiss itself and
 * resolves the final data — the confirmed code, or `undefined` on cancel — rendered under the
 * trigger after each run.
 */
const pinAwaitCode = signal<string | undefined>(undefined);
export const pinModalAwait: Story = {
  render: () => ({
    props: {
      code: pinAwaitCode,
      launch: (): void =>
        void presentModalPin({ length: 4, mustConfirmCode: false, showIcon: true }, true, storyInjector).then((code) =>
          pinAwaitCode.set(code)
        ),
    },
    template: `
      <div class="flex flex-col items-center gap-6">
        <div
          aria-hidden="true"
          class="pointer-events-none w-full max-w-sm rounded-lg border border-gray-200 bg-white text-left shadow-lg dark:border-gray-700 dark:bg-gray-800"
        >
          ${pinPreview}
        </div>
        <button
          type="button"
          class="cursor-pointer rounded-lg border border-error-300 bg-white px-3 py-2 text-sm font-medium text-error-600 shadow-theme-xs transition hover:bg-error-50 dark:border-error-700 dark:bg-gray-800 dark:text-error-400 dark:hover:bg-gray-700"
          (click)="launch()"
        >
          Open pin modal (awaitDismiss)
        </button>
        <p class="text-sm text-gray-500 dark:text-gray-400">
          Resolved code:
          <span class="font-mono font-bold text-gray-900 dark:text-white">{{ code() || '—' }}</span>
        </p>
      </div>
    `,
  }),
};

/**
 * Dark mode: the modal panel preview (title header + lorem body) with the live open/close
 * contract under the dark palette — the trigger presents the real overlay and its own close
 * button dismisses it. Enters in dark mode — the story decorator applies `dcf-palette-dark` on
 * mount (the same contract the toolbar global uses) — and the in-canvas theme toggle button
 * flips to light and back inside the story.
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
  render: () => ({
    props: {
      ...baselineModalProps,
      ...storyDefaults,
      open: signal(false),
      willDismissEvent: fn(),
    },
    template: darkModeTemplate(openTriggerTemplate(), 'Modal Theme Colors').template,
  }),
};
