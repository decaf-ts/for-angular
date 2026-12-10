/**
 * @module for-angular/stories/slot-outlet
 * @summary Storybook stories for the reusable UI slot registry outlet.
 * @description Covers {@link SlotOutletComponent} rendering a registered entry
 * (the entry replaces the projected fallback) and the projected-content
 * fallback shown when the slot has no active entry.
 */
import { Component } from '@angular/core';
import { applicationConfig, type Meta, type StoryObj } from '@storybook/angular-vite';
import { SLOT_REGISTRY, SlotOutletComponent, SlotRegistry } from '@decaf-ts/for-angular/slots';
import { darkModeTemplate } from './utils/dark-mode';
import { getStoryMeta } from './utils/story-meta';

/** Payload component mounted by the outlet through a registration. */
@Component({
  selector: 'story-slot-entry',
  standalone: true,
  template: `
    <button type="button" class="story-slot-entry" [attr.data-tone]="tone">
      {{ label }}
    </button>
  `,
  styles: [
    `
      .story-slot-entry {
        padding: 0.25rem 0.75rem;
        border: 1px solid #d1d5db;
        border-radius: 999px;
        background: #f9fafb;
        color: #374151;
        font: inherit;
        cursor: pointer;
      }
      .story-slot-entry[data-tone='accent'] {
        border-color: #93c5fd;
        background: #dbeafe;
        color: #1d4ed8;
      }
    `,
  ],
})
export class StorySlotEntryComponent {
  /** Button label. */
  label = 'Toolbar action';
  /** Visual tone hook. */
  tone = 'neutral';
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
  title: 'Components/Slots/Outlet',
  component: SlotOutletComponent,
  ...getStoryMeta(
    [StorySlotEntryComponent],
    [{ provide: SLOT_REGISTRY, useFactory: populatedRegistry }],
    {
      args: {
        name: 'chat.composer.toolbar',
      },
    }
  ),
};
export default meta;
type Story = StoryObj<SlotOutletComponent>;

/** The registered entry replaces the projected fallback content. */
export const Default: Story = {};

/** With no entry registered, the projected fallback content shows. */
export const ProjectedFallback: Story = {
  name: 'Projected fallback',
  decorators: [
    // A fresh registry without the story registration, so the slot is empty.
    applicationConfig({
      providers: [{ provide: SLOT_REGISTRY, useFactory: () => new SlotRegistry() }],
    }),
  ],
  render: (args) => ({
    template:
      '<ngx-decaf-slot-outlet name="chat.composer.toolbar">' +
      '<span class="story-slot-fallback">No extension registered</span>' +
      '</ngx-decaf-slot-outlet>',
    props: args,
  }),
};

/** The outlet in dark palette, with the in-canvas theme toggle. */
export const DarkMode: Story = {
  name: 'Dark mode',
  decorators: [
    (story) => {
      const root = document.documentElement;
      root.classList.add('dcf-palette-dark');
      root.style.colorScheme = 'dark';
      localStorage.setItem('dcf-color-scheme', 'dark');
      return story();
    },
  ],
  render: (args) => ({
    ...darkModeTemplate(
      '<ngx-decaf-slot-outlet name="chat.composer.toolbar"></ngx-decaf-slot-outlet>',
      'Slot outlet'
    ),
    props: args,
  }),
};
