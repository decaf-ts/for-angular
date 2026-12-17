/**
 * @module stories/slots/slot-outlet
 * @description Storybook stories for `SlotOutletComponent` (`ngx-decaf-slot-outlet`).
 * @summary Covers the outlet rendering a registered entry (the entry replaces the projected
 * fallback), the projected fallback shown when the slot has no entry, and the closing `Dark mode`
 * story — it enters in dark and carries the in-canvas theme toggle.
 */
import { Component, input } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { SLOT_REGISTRY, SlotOutletComponent, SlotRegistry } from '@decaf-ts/for-angular/slots';
import { darkModeTemplate, enterDarkMode } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';

const ENTRY_BASE =
  'inline-flex cursor-pointer items-center rounded-full border px-3 py-1 font-[inherit] text-[13px] transition-colors motion-reduce:transition-none';
const ENTRY_NEUTRAL = `${ENTRY_BASE} border-gray-300 bg-gray-50 text-gray-700 hover:bg-gray-100 dark:border-gray-600 dark:bg-white/[0.03] dark:text-gray-200 dark:hover:bg-white/[0.05]`;
const ENTRY_ACCENT = `${ENTRY_BASE} border-primary-300 bg-primary-50 text-primary-700 hover:bg-primary-100 dark:border-primary-500 dark:bg-primary-500/10 dark:text-primary-300 dark:hover:bg-primary-500/20`;

/** Payload component mounted by the outlet through a registration. */
@Component({
  selector: 'story-slot-entry',
  standalone: true,
  template: `<button type="button" [class]="tone() === 'accent' ? accent : neutral">{{ label() }}</button>`,
})
export class StorySlotEntryComponent {
  /** Button label. */
  readonly label = input('Toolbar action');
  /** Visual tone hook. */
  readonly tone = input('neutral');
  /** Accent classes of the entry. */
  protected readonly accent = ENTRY_ACCENT;
  /** Neutral classes of the entry. */
  protected readonly neutral = ENTRY_NEUTRAL;
}

function populatedRegistry(): SlotRegistry {
  const registry = new SlotRegistry();
  registry.declare('chat.composer.toolbar', { kind: 'single' }, 'storybook');
  registry.register({
    name: 'chat.composer.toolbar',
    component: StorySlotEntryComponent,
    label: 'Toolbar action',
    registrant: 'storybook',
    data: { label: 'Attach file', tone: 'accent' },
  });
  return registry;
}

const meta: Meta<SlotOutletComponent> = {
  title: 'Libraries/Slots/Outlet',
  component: SlotOutletComponent,
  ...getStoryMeta([StorySlotEntryComponent], [{ provide: SLOT_REGISTRY, useFactory: populatedRegistry }], {
    args: {
      name: 'chat.composer.toolbar',
    },
  }),
};
export default meta;
type Story = StoryObj<SlotOutletComponent>;

/** The registered entry replaces the projected fallback content. */
export const Default: Story = {};

/** With no entry registered, the projected fallback content shows. */
export const ProjectedFallback: Story = {
  name: 'Projected fallback',
  args: { name: 'chat.composer.empty' },
  render: (args) => ({
    template:
      '<ngx-decaf-slot-outlet [name]="name">' +
      '<span class="text-[13px] text-gray-500 dark:text-gray-400">No extension registered</span>' +
      '</ngx-decaf-slot-outlet>',
    props: args,
  }),
};

/** The outlet in dark palette, with the in-canvas theme toggle. */
export const DarkMode: Story = {
  name: 'Dark mode',
  decorators: [enterDarkMode()],
  render: (args) => ({
    ...darkModeTemplate(
      '<ngx-decaf-slot-outlet name="chat.composer.toolbar"></ngx-decaf-slot-outlet>',
      'Slot outlet'
    ),
    props: args,
  }),
};
