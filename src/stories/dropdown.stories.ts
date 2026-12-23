import { signal } from '@angular/core';
import { provideRouter } from '@angular/router';
import { IonCard, IonContent } from '@ionic/angular';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { DcfCardComponent } from '../lib/components/card/card.component';
import { DcfDropdownComponent } from '../lib/components/dropdown/dropdown.component';
import { DcfDropdownItemComponent } from '../lib/components/dropdown/item/dropdown-item.component';
import { DcfIconComponent } from '../lib/components/icon/icon.component';
import { DcfThemeToggleButtonComponent } from '../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from './utils/dark-mode';
import { getStoryMeta } from './utils/story-meta';

/**
 * @module stories/dropdown
 * @description Storybook stories for {@link DcfDropdownComponent} and {@link DcfDropdownItemComponent}
 * in the standard meta pattern (real component as the meta target, helper-owned shell).
 * @summary Covers the conditional panel contract (`isOpen` open vs closed rendering nothing), the
 * outside-`mousedown` `closeEvent` (including the `aria-controls` toggle exemption and the legacy
 * `.dropdown-toggle` fallback), menuitem and menuitemradio semantics with `aria-checked`,
 * accessible menu name, panel `id`, icon-only item `ariaLabel`, initial focus and Arrow/Home/End
 * keyboard behavior, the item click/route dispatch (`clickEvent` for plain items, silent `Router`
 * navigation for `route` items), item skin overrides (`className`/`baseClassName`) and panel
 * repositioning through `baseClassName`. The closing `Dark mode` story enters in dark (a story decorator forces
 * `dcf-palette-dark` on mount) and carries the in-canvas theme toggle button. `closeEvent` is
 * wired with `fn()` at the meta level and item `clickEvent` with `fn()` per story for the
 * Actions panel. The old file-local `DropdownDummyPageComponent` route target is gone (the
 * pattern bans story-local component classes): the route now points at the standalone
 * `DcfCardComponent`, already imported into the story module, so the route item still navigates
 * without a "cannot match any route" error. Deliberate omissions: none — every declared input
 * and output of both components is exercised. `Clipping containers` opens the menu inside an
 * `overflow:hidden` box and inside `ion-card` in a scrolling `ion-content`, proving the top-layer
 * panel is not clipped, flips near the bottom and follows its trigger.
 */
const meta: Meta<DcfDropdownComponent> = {
  title: 'For Angular/Dropdown',
  component: DcfDropdownComponent,
  ...getStoryMeta(
    [DcfDropdownItemComponent, DcfIconComponent, DcfThemeToggleButtonComponent],
    [
      // The route item navigates programmatically, so the router needs at least one match.
      // Story-local component classes are banned by the meta pattern, so the (already
      // standalone, already imported) card component is the harmless navigation target.
      provideRouter([{ path: 'invoices', component: DcfCardComponent }]),
    ],
    {
      args: {
        theme: undefined,
        isOpen: true,
        id: undefined,
        className: '',
        closeEvent: fn(),
      },
      argTypes: {
        id: {
          control: 'text',
          description: 'Optional id rendered on the role=menu panel for aria-controls references',
        },
      },
    }
  ),
};
export default meta;
type Story = StoryObj<DcfDropdownComponent>;

/**
 * @description Open panel with three plain items.
 * @summary The panel renders only while `isOpen` is true; item clicks log through the
 * `clickEvent` spy and outside clicks log `closeEvent` (the panel stays because `isOpen` is
 * args-driven — see Toggle interaction for the closing wiring).
 */
export const Default: Story = {
  render: (args) => ({
    props: { ...args, clickEvent: fn() },
    template: `
      <div class="flex min-h-64 items-start justify-end p-6">
        <div class="relative">
          <span class="dropdown-toggle inline-block rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 shadow-theme-xs dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200">Account menu</span>
          <ngx-decaf-dropdown [theme]="theme" [id]="id" [isOpen]="isOpen" [className]="className" (closeEvent)="closeEvent($event)">
            <ngx-decaf-dropdown-item (clickEvent)="clickEvent($event)">Profile</ngx-decaf-dropdown-item>
            <ngx-decaf-dropdown-item (clickEvent)="clickEvent($event)">Billing</ngx-decaf-dropdown-item>
            <ngx-decaf-dropdown-item (clickEvent)="clickEvent($event)">Sign out</ngx-decaf-dropdown-item>
          </ngx-decaf-dropdown>
        </div>
      </div>
    `,
  }),
};

/**
 * @description Keyboard-operable menu with a disabled item.
 * @summary The menu receives its accessible name from the visible trigger label, focuses the
 * first enabled item when opened, and supports ArrowDown/ArrowUp/Home/End navigation.
 */
export const KeyboardMenu: Story = {
  name: 'Keyboard menu',
  render: () => ({
    props: { closeEvent: fn(), open: signal(true) },
    template: `
      <div class="flex min-h-64 items-start justify-end p-6">
        <div class="relative">
          <span id="actions-trigger-label" class="dropdown-toggle inline-block rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200">Actions</span>
          <ngx-decaf-dropdown [isOpen]="open()" ariaLabelledBy="actions-trigger-label" (closeEvent)="closeEvent($event); open.set(false)">
            <ngx-decaf-dropdown-item>First action</ngx-decaf-dropdown-item>
            <ngx-decaf-dropdown-item [disabled]="true">Disabled action</ngx-decaf-dropdown-item>
            <ngx-decaf-dropdown-item>Last action</ngx-decaf-dropdown-item>
          </ngx-decaf-dropdown>
        </div>
      </div>
    `,
  }),
};

/**
 * @description Menu radio group with `checked`, `ariaLabel`, panel `id` and `aria-controls`.
 * @summary Positions render as `role="menuitemradio"` with `aria-checked`; the trigger points
 * `aria-controls` at the panel `id` (no `.dropdown-toggle` class) and `aria-haspopup="menu"`,
 * so clicking the trigger keeps the menu open while another control or outside click closes it.
 */
export const RadioItems: Story = {
  name: 'Radio items',
  render: () => ({
    props: { closeEvent: fn(), clickEvent: fn(), open: signal(true) },
    template: `
      <div class="flex min-h-64 items-start justify-end p-6">
        <div class="relative">
          <button
            type="button"
            aria-haspopup="menu"
            aria-controls="dropdown-radio-menu"
            [attr.aria-expanded]="open()"
            class="cursor-pointer rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 shadow-theme-xs transition hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
            (click)="open.set(!open())"
          >
            Position
          </button>
          <ngx-decaf-dropdown
            id="dropdown-radio-menu"
            [isOpen]="open()"
            ariaLabel="Position"
            (closeEvent)="closeEvent($event); open.set(false)"
          >
            <ngx-decaf-dropdown-item
              [checked]="true"
              ariaLabel="Top left (current)"
              (clickEvent)="clickEvent($event); open.set(false)"
            >Top left</ngx-decaf-dropdown-item>
            <ngx-decaf-dropdown-item
              [checked]="false"
              ariaLabel="Top right"
              (clickEvent)="clickEvent($event); open.set(false)"
            >Top right</ngx-decaf-dropdown-item>
          </ngx-decaf-dropdown>
        </div>
      </div>
    `,
  }),
};

/**
 * @description Icon-only items named by `ariaLabel`.
 * @summary Each item projects only an `ngx-decaf-icon`, so `ariaLabel` supplies the accessible
 * name; the first item is also the checked radio choice.
 */
export const IconOnlyItems: Story = {
  name: 'Icon-only items',
  render: () => ({
    props: { closeEvent: fn(), clickEvent: fn() },
    template: `
      <div class="flex min-h-64 items-start justify-end p-6">
        <div class="relative">
          <span class="dropdown-toggle inline-block rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 shadow-theme-xs dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200">Actions</span>
          <ngx-decaf-dropdown [isOpen]="true" ariaLabel="Actions" (closeEvent)="closeEvent($event)">
            <ngx-decaf-dropdown-item
              ariaLabel="Align left"
              [checked]="true"
              (clickEvent)="clickEvent($event)"
            >
              <ngx-decaf-icon name="check" [size]="16" />
            </ngx-decaf-dropdown-item>
            <ngx-decaf-dropdown-item ariaLabel="Align right" (clickEvent)="clickEvent($event)">
              <ngx-decaf-icon name="language" [size]="16" />
            </ngx-decaf-dropdown-item>
          </ngx-decaf-dropdown>
        </div>
      </div>
    `,
  }),
};

/**
 * @description Closed panel: `isOpen` false renders nothing.
 * @summary Only the trigger is visible — the conditional `@if` inside the panel template drops
 * the whole wrapper, so consumers can keep the element mounted permanently.
 */
export const ClosedRendersNothing: Story = {
  name: 'Closed renders nothing',
  args: {
    isOpen: false,
  },
  render: (args) => ({
    props: { ...args },
    template: `
      <div class="flex min-h-64 items-start justify-end p-6">
        <div class="relative">
          <span class="dropdown-toggle inline-block rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 shadow-theme-xs dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200">Account menu</span>
          <ngx-decaf-dropdown [isOpen]="isOpen">
            <ngx-decaf-dropdown-item>Profile</ngx-decaf-dropdown-item>
          </ngx-decaf-dropdown>
        </div>
      </div>
    `,
  }),
};

/**
 * @description Full open/close interaction driven by the component's own contracts.
 * @summary The toggle carries the mandatory `dropdown-toggle` class, so its clicks only flip the
 * signal; a `mousedown` anywhere else on the canvas hits the document listener and emits
 * `closeEvent`, which closes the panel and logs the spy. Open it, then click outside to dismiss.
 */
export const ToggleInteraction: Story = {
  name: 'Toggle interaction',
  render: (args) => ({
    props: {
      ...args,
      open: signal(false),
      clickEvent: fn(),
    },
    template: `
      <div class="flex min-h-64 items-start justify-end p-6">
        <div class="relative">
          <button
            type="button"
            class="dropdown-toggle cursor-pointer rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 shadow-theme-xs transition hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
            (click)="open.set(!open())"
          >
            {{ open() ? 'Close menu' : 'Open menu' }}
          </button>
          <ngx-decaf-dropdown [isOpen]="open()" (closeEvent)="closeEvent($event); open.set(false)">
            <ngx-decaf-dropdown-item (clickEvent)="clickEvent($event)">Profile</ngx-decaf-dropdown-item>
            <ngx-decaf-dropdown-item (clickEvent)="clickEvent($event)">Sign out</ngx-decaf-dropdown-item>
          </ngx-decaf-dropdown>
        </div>
      </div>
      <p class="px-6 text-xs text-gray-500 dark:text-gray-400">Open, then click anywhere outside the panel — the outside mousedown emits closeEvent and the panel closes.</p>
    `,
  }),
};

/**
 * @description Route item vs plain item dispatch.
 * @summary An item with a non-empty `route` navigates through `Router.navigateByUrl` and does
 * NOT emit; the plain item next to it keeps emitting `clickEvent`.
 */
export const RouteNavigation: Story = {
  name: 'Route navigation',
  render: (args) => ({
    props: { ...args, clickEvent: fn() },
    template: `
      <div class="flex min-h-64 items-start justify-end p-6">
        <div class="relative">
          <span class="dropdown-toggle inline-block rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 shadow-theme-xs dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200">Workspace menu</span>
          <ngx-decaf-dropdown [isOpen]="isOpen">
            <ngx-decaf-dropdown-item [route]="'/invoices'">Go to invoices (navigates, no emission)</ngx-decaf-dropdown-item>
            <ngx-decaf-dropdown-item (clickEvent)="clickEvent($event)">Plain item (emits only)</ngx-decaf-dropdown-item>
          </ngx-decaf-dropdown>
        </div>
      </div>
    `,
  }),
};

/**
 * @description Item skin overrides.
 * @summary The first item keeps the default skin; the second appends a `className` highlight and
 * the third replaces `baseClassName` entirely, proving both style inputs on
 * `ngx-decaf-dropdown-item`.
 */
export const ItemVariants: Story = {
  name: 'Item style variants',
  render: (args) => ({
    props: { ...args, clickEvent: fn() },
    template: `
      <div class="flex min-h-64 items-start justify-end p-6">
        <div class="relative">
          <span class="dropdown-toggle inline-block rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 shadow-theme-xs dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200">Style variants</span>
          <ngx-decaf-dropdown [isOpen]="isOpen">
            <ngx-decaf-dropdown-item (clickEvent)="clickEvent($event)">Default skin</ngx-decaf-dropdown-item>
            <ngx-decaf-dropdown-item className="font-semibold text-primary-700 dark:text-primary-300" (clickEvent)="clickEvent($event)">Appended className</ngx-decaf-dropdown-item>
            <ngx-decaf-dropdown-item baseClassName="block w-full text-left px-4 py-2 text-sm text-white bg-primary-600 hover:bg-primary-700" (clickEvent)="clickEvent($event)">Replaced baseClassName</ngx-decaf-dropdown-item>
          </ngx-decaf-dropdown>
        </div>
      </div>
    `,
  }),
};

/**
 * @description Panel repositioning through `baseClassName`.
 * @summary The default panel anchors right (`right-0 mt-2`); overriding `baseClassName` moves it
 * to the left edge of the trigger, the documented way to reposition the dropdown.
 */
export const PanelPlacement: Story = {
  name: 'Panel placement override',
  args: {
    baseClassName:
      'absolute z-40 left-0 top-full mt-2 rounded-xl border border-gray-200 bg-white shadow-theme-lg overflow-hidden dark:border-gray-700 dark:bg-gray-800',
  },
  render: (args) => ({
    props: { ...args, clickEvent: fn() },
    template: `
      <div class="flex min-h-64 items-start justify-start p-6">
        <div class="relative">
          <span class="dropdown-toggle inline-block rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 shadow-theme-xs dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200">Left-anchored menu</span>
          <ngx-decaf-dropdown [isOpen]="isOpen" [baseClassName]="baseClassName">
            <ngx-decaf-dropdown-item (clickEvent)="clickEvent($event)">Profile</ngx-decaf-dropdown-item>
            <ngx-decaf-dropdown-item (clickEvent)="clickEvent($event)">Sign out</ngx-decaf-dropdown-item>
          </ngx-decaf-dropdown>
        </div>
      </div>
    `,
  }),
};

/**
 * @description Menus inside clipping containers.
 * @summary Open each menu: the panel is not cut by the `overflow:hidden` box, the `ion-card` or the
 * `ion-content` scroll area. Scroll the content area: the panel follows its trigger and flips
 * above it when there is no room below.
 */
export const ClippingContainers: Story = {
  name: 'Clipping containers',
  render: () => ({
    props: { closeEvent: fn(), first: signal(false), second: signal(false) },
    template: `
      <div class="flex flex-col gap-4 p-4">
        <div id="clip-box" class="relative h-16 w-72 overflow-hidden rounded-lg border border-dashed border-gray-400 p-2">
          <div class="relative inline-block">
            <button type="button" id="clip-box-trigger" class="dropdown-toggle cursor-pointer rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200" (click)="first.set(!first())">Overflow hidden</button>
            <ngx-decaf-dropdown [isOpen]="first()" ariaLabel="Overflow hidden" baseClassName="absolute z-40 left-0 top-full mt-2 min-w-48 rounded-xl border border-gray-200 bg-white shadow-lg overflow-hidden dark:border-gray-700 dark:bg-gray-800" (closeEvent)="closeEvent($event); first.set(false)">
              <ngx-decaf-dropdown-item>Profile</ngx-decaf-dropdown-item>
              <ngx-decaf-dropdown-item>Billing</ngx-decaf-dropdown-item>
              <ngx-decaf-dropdown-item>Sign out</ngx-decaf-dropdown-item>
            </ngx-decaf-dropdown>
          </div>
        </div>
        <div class="relative h-96 w-full">
          <ion-content>
            <div class="h-72"></div>
            <ion-card class="overflow-hidden">
              <div class="relative inline-block p-2">
                <button type="button" id="clip-card-trigger" class="dropdown-toggle cursor-pointer rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200" (click)="second.set(!second())">Inside ion-card</button>
                <ngx-decaf-dropdown [isOpen]="second()" ariaLabel="Inside ion-card" baseClassName="absolute z-40 left-0 top-full mt-2 min-w-48 rounded-xl border border-gray-200 bg-white shadow-lg overflow-hidden dark:border-gray-700 dark:bg-gray-800" (closeEvent)="closeEvent($event); second.set(false)">
                  <ngx-decaf-dropdown-item>Profile</ngx-decaf-dropdown-item>
                  <ngx-decaf-dropdown-item>Billing</ngx-decaf-dropdown-item>
                  <ngx-decaf-dropdown-item>Sign out</ngx-decaf-dropdown-item>
                </ngx-decaf-dropdown>
              </div>
            </ion-card>
            <div class="h-96"></div>
          </ion-content>
        </div>
      </div>
    `,
    moduleMetadata: { imports: [IonContent, IonCard] },
  }),
};

/**
 * @description Dark palette reaction.
 * @summary The open panel and its items under the dark palette. Enters in dark mode — the story
 * decorator applies `dcf-palette-dark` on mount (the same contract the toolbar global uses) —
 * and the in-canvas theme toggle button flips to light and back inside the story.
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
    props: { closeEvent: fn(), clickEvent: fn() },
    ...darkModeTemplate(
      `
      <div class="flex items-start justify-end p-6">
        <div class="relative">
          <span class="dropdown-toggle inline-block rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 shadow-theme-xs dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200">Account menu</span>
          <ngx-decaf-dropdown [isOpen]="true" (closeEvent)="closeEvent($event)">
            <ngx-decaf-dropdown-item (clickEvent)="clickEvent($event)">Profile</ngx-decaf-dropdown-item>
            <ngx-decaf-dropdown-item (clickEvent)="clickEvent($event)">Billing</ngx-decaf-dropdown-item>
            <ngx-decaf-dropdown-item (clickEvent)="clickEvent($event)">Sign out</ngx-decaf-dropdown-item>
          </ngx-decaf-dropdown>
        </div>
      </div>
    `,
      'Dropdown Theme Colors'
    ),
  }),
};
