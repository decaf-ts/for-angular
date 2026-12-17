import { provideHttpClient } from '@angular/common/http';
import { signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { applicationConfig } from '@storybook/angular-vite';
import { expect, waitFor } from 'storybook/test';
import {
  GenuiActionProvenanceComponent,
  GenuiActionService,
  type GenuiActionProvenance,
} from '@decaf-ts/for-angular/gen-ui';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';

/**
 * @module stories/gen-ui/genui-action-provenance
 * @description Storybook stories for `GenuiActionProvenanceComponent`
 * (`ngx-decaf-genui-action-provenance`).
 * @summary Covers the sent action record with its status badge, name and pretty payload details, the
 * pending and failed status labels, the null record that renders nothing, and the closing
 * `Dark mode` story — it enters in dark and carries the in-canvas theme toggle. The shared
 * `GenuiActionService` is replaced with a deterministic stub so no relay or network runs.
 */
const SENT: GenuiActionProvenance = {
  name: 'approve',
  payload: { label: 'Approve', note: 'Release 4.2' },
  blockId: 'block-1',
  specId: 'spec-1',
  status: 'sent',
  at: 1735000000000,
};

const PENDING: GenuiActionProvenance = { ...SENT, status: 'pending', at: 1735000001000 };

const FAILED: GenuiActionProvenance = {
  ...SENT,
  status: 'failed',
  at: 1735000002000,
  error: 'Network unavailable',
};

function provenanceProvider(record: GenuiActionProvenance | null) {
  return { provide: GenuiActionService, useValue: { provenance: signal(record) } };
}

const meta: Meta<GenuiActionProvenanceComponent> = {
  title: 'Libraries/Gen UI/Action provenance',
  component: GenuiActionProvenanceComponent,
  ...getStoryMeta(
    [DcfThemeToggleButtonComponent],
    [provideHttpClient(), provenanceProvider(SENT)],
    {
      args: {},
      parameters: { provenance: SENT },
    }
  ),
};
export default meta;
type Story = StoryObj<GenuiActionProvenanceComponent>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const root = canvasElement.querySelector('.genui-provenance');
    expect(root).not.toBeNull();
    expect(root?.getAttribute('data-status')).toBe('sent');
    expect(canvasElement.querySelector('.genui-provenance__name')?.textContent?.trim()).toBe('approve');
    await waitFor(() =>
      expect(canvasElement.querySelector('.genui-provenance__json')?.textContent).toContain('"label": "Approve"')
    );
  },
};

export const Pending: Story = {
  name: 'Pending',
  parameters: { provenance: PENDING },
  decorators: [applicationConfig({ providers: [provenanceProvider(PENDING)] })],
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(canvasElement.querySelector('.genui-provenance')).not.toBeNull());
    expect(canvasElement.querySelector('.genui-provenance')?.getAttribute('data-status')).toBe('pending');
    expect(canvasElement.querySelector('.genui-provenance__status')?.textContent).toContain('Sending…');
  },
};

export const Failed: Story = {
  name: 'Failed',
  parameters: { provenance: FAILED },
  decorators: [applicationConfig({ providers: [provenanceProvider(FAILED)] })],
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(canvasElement.querySelector('.genui-provenance')).not.toBeNull());
    expect(canvasElement.querySelector('.genui-provenance')?.getAttribute('data-status')).toBe('failed');
    expect(canvasElement.querySelector('.genui-provenance__status')?.textContent).toContain(
      'Action could not be sent'
    );
  },
};

export const Empty: Story = {
  name: 'Empty',
  parameters: { provenance: null },
  decorators: [applicationConfig({ providers: [provenanceProvider(null)] })],
  play: async ({ canvasElement }) => {
    expect(canvasElement.querySelector('.genui-provenance')).toBeNull();
  },
};

export const DarkMode: Story = {
  name: 'Dark mode',
  parameters: { provenance: SENT },
  decorators: [
    (Story) => {
      const root = document.documentElement;
      root.classList.add('dcf-palette-dark');
      root.style.colorScheme = 'dark';
      localStorage.setItem('dcf-color-scheme', 'dark');
      return Story();
    },
    applicationConfig({ providers: [provenanceProvider(SENT)] }),
  ],
  render: (args) => ({
    ...darkModeTemplate(
      '<ngx-decaf-genui-action-provenance></ngx-decaf-genui-action-provenance>',
      'Gen UI Action Provenance Theme Colors'
    ),
    props: { ...args },
  }),
};
