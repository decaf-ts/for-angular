import { signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { darkStory } from 'src/stories/utils/dark-mode';
import { getStoryMeta } from 'src/stories/utils/story-meta';
import { DcfIconComponent } from '../icon/icon.component';
import type { IContextMenuItem, IContextMenuPoint } from './theme';
import { DcfContextMenuComponent } from './context-menu.component';

/**
 * @module stories/context-menu
 * @description Storybook stories for {@link DcfContextMenuComponent} in the standard meta pattern.
 * @summary Covers every input and output: the projected area with right click, Shift+F10,
 * ContextMenu key and touch long press, the caller-controlled button (`open` + `anchor`), opening
 * at a `point`, `beside` an anchor, `placement` top and bottom, `searchable`, `disabled`, the
 * projected `#row` template with its row state, `label`/`labelParams` translations, `className`,
 * `uid`, `theme`, `locale`, `refreshing` and `enableDarkMode` controls, every row ability (icons,
 * image icon, check, radio, danger, divider, shortcut key, secondary action and its pressed switch,
 * submenu, disabled row), a long label that wraps, and the closing `Dark mode` story. `selectEvent`,
 * `actionEvent` and `closeEvent` are wired with `fn()` for the Actions panel. Deliberate omissions:
 * none.
 */
const storyItems: IContextMenuItem[] = [
  { id: 'open', label: 'Open', literal: true, icon: 'external-link' },
  {
    id: 'open-with',
    label: 'Open with',
    literal: true,
    icon: 'apps',
    children: [
      {
        id: 'code',
        label: 'VS Code',
        literal: true,
        icon: 'code',
        action: { icon: 'pin', label: 'Pin app', pressed: false },
      },
      {
        id: 'terminal',
        label: 'Terminal',
        literal: true,
        icon: 'terminal',
        action: { icon: 'pin', label: 'Pin app', pressed: true },
      },
    ],
  },
  { id: 'rename', label: 'Rename', literal: true, icon: 'pencil', key: 'R' },
  { id: 'pinned', label: 'Pinned', literal: true, icon: 'pin', checked: true, key: 'P' },
  { id: 'sort-name', label: 'Sort by name', literal: true, radio: true, checked: true },
  { id: 'sort-date', label: 'Sort by date', literal: true, radio: true, checked: false },
  { id: 'delete', label: 'Delete', literal: true, icon: 'trash', danger: true, separatorBefore: true, key: 'D' },
];

const meta: Meta<DcfContextMenuComponent> = {
  title: 'For Angular/Context menu',
  component: DcfContextMenuComponent,
  ...getStoryMeta([DcfIconComponent], [], {
    parameters: { dcfFrame: 'default' },
    args: {
      theme: undefined,
      open: false,
      items: storyItems,
      label: '',
      labelParams: undefined,
      point: null,
      anchor: null,
      placement: 'bottom',
      beside: false,
      searchable: false,
      disabled: false,
      className: '',
      uid: 'story-context-menu',
      locale: '',
      refreshing: false,
      enableDarkMode: true,
      selectEvent: fn(),
      actionEvent: fn(),
      closeEvent: fn(),
    },
    argTypes: {
      uid: { control: 'text' },
      locale: { control: 'text' },
    },
  }),
};
export default meta;
type Story = StoryObj<DcfContextMenuComponent>;

/**
 * @description Right click on the projected area opens the menu at the pointer (Controls drive every input).
 * @summary The area answers to right click, Shift+F10, the ContextMenu key and a touch long press;
 * outside it the browser menu opens. Rows open a submenu, run a shortcut key and emit the outputs.
 */
export const Default: Story = {
  render: (args) => ({
    props: { ...args },
    template: `
      <ngx-decaf-context-menu
        [items]="items"
        [open]="open"
        [label]="label"
        [labelParams]="labelParams"
        [point]="point"
        [anchor]="anchor"
        [placement]="placement"
        [beside]="beside"
        [searchable]="searchable"
        [disabled]="disabled"
        [className]="className"
        [uid]="uid"
        [locale]="locale"
        [refreshing]="refreshing"
        [enableDarkMode]="enableDarkMode"
        [theme]="theme"
        (selectEvent)="selectEvent($event)"
        (actionEvent)="actionEvent($event)"
        (closeEvent)="closeEvent($event)"
      >
        <div class="flex h-40 w-full max-w-md cursor-context-menu items-center justify-center rounded-lg border border-dashed border-gray-300 text-sm text-gray-500 dark:border-gray-700 dark:text-gray-400">
          Right click here
        </div>
      </ngx-decaf-context-menu>
    `,
  }),
};

/**
 * @description A button opens the same menu through `anchor` and `open`.
 * @summary Caller-controlled path without a projected area: the toggle sets `open`, `closeEvent`
 * closes it again.
 */
export const ButtonTrigger: Story = {
  name: 'Button trigger',
  render: () => ({
    props: {
      items: storyItems,
      open: signal(false),
      anchor: signal<HTMLElement | null>(null),
      selectEvent: fn(),
      actionEvent: fn(),
      closeEvent: fn(),
    },
    template: `
      <div class="flex min-h-72 items-center justify-center">
        <button
          #trigger
          type="button"
          class="cursor-pointer rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 shadow-theme-xs hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
          (click)="anchor.set(trigger); open.set(true)"
        >
          Open menu
        </button>
        <ngx-decaf-context-menu
          [items]="items"
          [open]="open()"
          [anchor]="anchor()"
          (selectEvent)="selectEvent($event)"
          (actionEvent)="actionEvent($event)"
          (closeEvent)="closeEvent($event); open.set(false)"
        ></ngx-decaf-context-menu>
      </div>
    `,
  }),
};

/**
 * @description Opens at a caller-given point (for example the position of a left click).
 * @summary Click anywhere in the box: the menu opens at the pointer and closes on Escape or an outside click.
 */
export const PointOpen: Story = {
  name: 'Open at a point',
  render: () => ({
    props: {
      items: storyItems,
      open: signal(false),
      point: signal<IContextMenuPoint | null>(null),
      selectEvent: fn(),
      actionEvent: fn(),
      closeEvent: fn(),
    },
    template: `
      <div class="flex min-h-72 items-center justify-center">
        <div
          class="flex h-40 w-full max-w-md cursor-pointer items-center justify-center rounded-lg border border-dashed border-gray-300 text-sm text-gray-500 dark:border-gray-700 dark:text-gray-400"
          (click)="point.set({ x: $event.clientX, y: $event.clientY }); open.set(true)"
        >
          Click here to open at the pointer
        </div>
        <ngx-decaf-context-menu
          [items]="items"
          [open]="open()"
          [point]="point()"
          (selectEvent)="selectEvent($event)"
          (actionEvent)="actionEvent($event)"
          (closeEvent)="closeEvent($event); open.set(false)"
        ></ngx-decaf-context-menu>
      </div>
    `,
  }),
};

/**
 * @description The first box opens beside an anchor, for a row of another panel.
 * @summary Takes no focus on open; a press outside the box and the anchor closes it.
 */
export const BesideAnchor: Story = {
  name: 'Beside an anchor',
  render: () => ({
    props: {
      items: storyItems,
      open: signal(false),
      anchor: signal<HTMLElement | null>(null),
      selectEvent: fn(),
      actionEvent: fn(),
      closeEvent: fn(),
    },
    template: `
      <div class="flex min-h-72 items-center justify-center">
        <div
          #row
          class="flex w-72 items-center justify-between rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
        >
          <span>Document.pdf</span>
          <button
            type="button"
            class="cursor-pointer rounded-md border-0 bg-transparent px-2 py-1 text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-white/5"
            (click)="anchor.set(row); open.set(true)"
          >
            More
          </button>
        </div>
        <ngx-decaf-context-menu
          [items]="items"
          [open]="open()"
          [anchor]="anchor()"
          [beside]="true"
          (selectEvent)="selectEvent($event)"
          (actionEvent)="actionEvent($event)"
          (closeEvent)="closeEvent($event); open.set(false)"
        ></ngx-decaf-context-menu>
      </div>
    `,
  }),
};

/**
 * @description `placement="top"` asks for the first box above the trigger, near the bottom edge.
 * @summary The dropdown flips it when there is no room above.
 */
export const PlacementTop: Story = {
  name: 'Placement top',
  render: () => ({
    props: {
      items: storyItems,
      open: signal(false),
      anchor: signal<HTMLElement | null>(null),
      selectEvent: fn(),
      actionEvent: fn(),
      closeEvent: fn(),
    },
    template: `
      <div class="flex min-h-72 items-end justify-center">
        <button
          #trigger
          type="button"
          class="cursor-pointer rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 shadow-theme-xs hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
          (click)="anchor.set(trigger); open.set(true)"
        >
          Open above
        </button>
        <ngx-decaf-context-menu
          [items]="items"
          [open]="open()"
          [anchor]="anchor()"
          placement="top"
          (selectEvent)="selectEvent($event)"
          (actionEvent)="actionEvent($event)"
          (closeEvent)="closeEvent($event); open.set(false)"
        ></ngx-decaf-context-menu>
      </div>
    `,
  }),
};

/**
 * @description `searchable`: a field on top filters the rows as a combobox over a listbox.
 * @summary The checked row starts pointed and in view; ArrowDown/ArrowUp/Home/End/Enter/Escape
 * work from the field; an empty result shows `component.context_menu.empty`.
 */
export const Searchable: Story = {
  name: 'Search',
  render: (args) => ({
    props: { ...args, searchable: true },
    template: `
      <ngx-decaf-context-menu
        [items]="items"
        [searchable]="searchable"
        [label]="''"
        (selectEvent)="selectEvent($event)"
        (actionEvent)="actionEvent($event)"
        (closeEvent)="closeEvent($event)"
      >
        <div class="flex h-40 w-full max-w-md cursor-context-menu items-center justify-center rounded-lg border border-dashed border-gray-300 text-sm text-gray-500 dark:border-gray-700 dark:text-gray-400">
          Right click to search the actions
        </div>
      </ngx-decaf-context-menu>
    `,
  }),
};

/**
 * @description The created `#row` template draws the row content with item and state.
 * @summary The component keeps the role, the keyboard, the search and the shortcuts; the template
 * reads `state.active`, `state.disabled`, `state.checked`, `state.hasChildren` and `state.level`.
 */
export const ProjectedRow: Story = {
  name: 'Projected row template',
  render: () => ({
    props: { items: storyItems, selectEvent: fn(), actionEvent: fn(), closeEvent: fn() },
    template: `
      <ngx-decaf-context-menu
        [items]="items"
        (selectEvent)="selectEvent($event)"
        (actionEvent)="actionEvent($event)"
        (closeEvent)="closeEvent($event)"
      >
        <div class="flex h-40 w-full max-w-md cursor-context-menu items-center justify-center rounded-lg border border-dashed border-gray-300 text-sm text-gray-500 dark:border-gray-700 dark:text-gray-400">
          Right click here (projected row)
        </div>
        <ng-template #row let-item let-state="state">
          <span class="font-mono text-xs opacity-60">L{{ state.level }}</span>
          <span class="min-w-0 flex-1">{{ item.label }}</span>
          @if (state.checked) {
            <span aria-hidden="true">✓</span>
          }
          @if (state.hasChildren) {
            <span aria-hidden="true">›</span>
          }
          @if (state.disabled) {
            <span aria-hidden="true">off</span>
          }
        </ng-template>
      </ngx-decaf-context-menu>
    `,
  }),
};

/**
 * @description Every row state and variant in one open box: icons, image icon, check, radio,
 * danger, divider, shortcut key, secondary action and its pressed switch, a disabled row and a submenu.
 * @summary The box opens at a fixed point so the variants are visible without interaction.
 */
export const States: Story = {
  name: 'Row states',
  render: () => ({
    props: {
      items: [
        ...storyItems,
        { id: 'image', label: 'Image icon', literal: true, icon: '/assets/icons/search.svg' },
        { id: 'disabled-row', label: 'Disabled row', literal: true, icon: 'lock', disabled: true },
        {
          id: 'switch-off',
          label: 'Switch off',
          literal: true,
          action: { icon: 'pin', label: 'Toggle pin', pressed: false },
        },
        {
          id: 'switch-on',
          label: 'Switch on',
          literal: true,
          action: { icon: 'pin', label: 'Toggle pin', pressed: true },
        },
      ] as IContextMenuItem[],
      point: { x: 120, y: 120 } as IContextMenuPoint,
      selectEvent: fn(),
      actionEvent: fn(),
      closeEvent: fn(),
    },
    template: `
      <div class="flex h-40 w-full max-w-md cursor-context-menu items-center justify-center rounded-lg border border-dashed border-gray-300 text-sm text-gray-500 dark:border-gray-700 dark:text-gray-400">
        The box opens at a point over the page.
      </div>
      <ngx-decaf-context-menu
        [items]="items"
        [open]="true"
        [point]="point"
        (selectEvent)="selectEvent($event)"
        (actionEvent)="actionEvent($event)"
        (closeEvent)="closeEvent($event)"
      ></ngx-decaf-context-menu>
    `,
  }),
};

/**
 * @description A long label wraps inside the box instead of being cut; the box stays inside 320 px.
 * @summary Unbroken text breaks on the row; the box caps at `w-64` and `calc(100vw-1rem)`.
 */
export const LongLabel: Story = {
  name: 'Long label',
  render: () => ({
    props: {
      items: [
        {
          id: 'long',
          label: 'A very long action label that keeps wrapping inside the box without being cut',
          literal: true,
          icon: 'info',
        },
        { id: 'unbroken', label: 'supercalifragilisticexpialidocious-without-any-spaces-at-all', literal: true },
        { id: 'short', label: 'Short', literal: true },
      ] as IContextMenuItem[],
      point: { x: 24, y: 24 } as IContextMenuPoint,
      selectEvent: fn(),
      closeEvent: fn(),
    },
    template: `
      <div class="flex h-40 w-full max-w-md cursor-context-menu items-center justify-center rounded-lg border border-dashed border-gray-300 text-sm text-gray-500 dark:border-gray-700 dark:text-gray-400">
        A long label wraps inside the box.
      </div>
      <ngx-decaf-context-menu
        [items]="items"
        [open]="true"
        [point]="point"
        (selectEvent)="selectEvent($event)"
        (closeEvent)="closeEvent($event)"
      ></ngx-decaf-context-menu>
    `,
  }),
};

/**
 * @description `disabled`: the projected area leaves the browser menu alone.
 * @summary Right click inside the area opens the browser menu; the component never opens by itself.
 */
export const Disabled: Story = {
  name: 'Disabled menu',
  render: () => ({
    props: { items: storyItems, closeEvent: fn() },
    template: `
      <ngx-decaf-context-menu [items]="items" [disabled]="true" (closeEvent)="closeEvent($event)">
        <div class="flex h-40 w-full max-w-md cursor-context-menu items-center justify-center rounded-lg border border-dashed border-gray-300 text-sm text-gray-500 dark:border-gray-700 dark:text-gray-400">
          Disabled: right click opens the browser menu here
        </div>
      </ngx-decaf-context-menu>
    `,
  }),
};

/**
 * @description Dark palette reaction: enters in dark and carries the in-canvas theme toggle.
 * @summary The box, rows, muted text, pointer row and danger row follow the library tokens in both palettes.
 */
export const DarkMode: Story = {
  ...darkStory(
    `
      <div class="flex h-40 w-full max-w-md cursor-context-menu items-center justify-center rounded-lg border border-dashed border-gray-300 text-sm text-gray-500 dark:border-gray-700 dark:text-gray-400">
        The menu opens at a point over the page.
      </div>
      <ngx-decaf-context-menu
        [items]="items"
        [open]="true"
        [point]="point"
        (selectEvent)="selectEvent($event)"
        (actionEvent)="actionEvent($event)"
        (closeEvent)="closeEvent($event)"
      ></ngx-decaf-context-menu>
    `,
    () => ({
      items: storyItems,
      point: { x: 120, y: 120 } as IContextMenuPoint,
      selectEvent: fn(),
      actionEvent: fn(),
      closeEvent: fn(),
    })
  ),
  name: 'Dark mode',
};
