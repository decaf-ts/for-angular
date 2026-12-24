/**
 * @module stories/dashboard-builder
 * @description Storybook stories for DcfBuilderDashboardComponent in the standard meta pattern
 * (real component as the meta target, helper-owned shell, no hand-rolled decorators).
 * @summary Covers create, update, read and delete operations, the edit/view display modes, the
 * floating edit button anchor variants, saved layouts, custom grid dimensions, output actions and
 * the local dark palette. Add a card from the palette to exercise drag, resize and save; switch
 * `mode` (or click the floating cog button in view mode) to flip between composing and viewing.
 * Rows are always unlimited in this builder generation (`rows` resolves to `0`), so the canvas
 * grows with its widgets and no row-limit story exists. The closing `Dark mode` story enters in
 * dark (a story decorator forces `dcf-palette-dark` on mount); the builder is a full-page surface
 * that fills the canvas, so it renders without the `darkModeTemplate` frame — the toolbar Theme
 * global flips back to light.
 */
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { OperationKeys } from '@decaf-ts/db-decorators';
import { dashcomponent } from '@decaf-ts/ui-decorators';
import { fn } from 'storybook/test';
import { DcfCardComponent } from '@decaf-ts/for-angular';
import { DcfBuilderDashboardComponent } from '@decaf-ts/for-angular/builders';
import type { DashDocument } from '@decaf-ts/for-angular/builders';
import { darkStory } from 'src/stories/utils/dark-mode';
import { getStoryMeta } from 'src/stories/utils/story-meta';

// Story-only palette entry; the card remains an ordinary library component.
dashcomponent('ngx-decaf-card', { label: 'Card', defaultSize: { cols: 2, rows: 1 } })(DcfCardComponent);

const saved: DashDocument = {
  name: 'Example dashboard',
  cols: 4,
  rows: 4,
  placements: [
    {
      id: 'card_1',
      tag: 'ngx-decaf-card',
      labelKey: 'Card',
      col: 1,
      row: 1,
      cols: 2,
      rows: 1,
      config: { title: 'Revenue', description: 'Example dashboard card' },
    },
  ],
};

const meta: Meta<DcfBuilderDashboardComponent> = {
  title: 'Libraries/Builders/Dashboard Builder',
  component: DcfBuilderDashboardComponent,
  ...getStoryMeta([], [], {
    parameters: { dcfFrame: 'full' },
    args: {
      operation: OperationKeys.CREATE,
      mode: 'edit',
      buttonEditPosition: 'bottom-right',
      cols: 4,
      rows: 4,
      allowDuplicates: false,
      showGrid: true,
      saveEvent: fn(),
      deletedEvent: fn(),
    },
    argTypes: {
      mode: { control: 'radio', options: ['edit', 'view'] },
      buttonEditPosition: {
        control: 'select',
        options: ['top-left', 'top-center', 'top-right', 'bottom-left', 'bottom-right'],
      },
    },
  }),
};
export default meta;
type Story = StoryObj<DcfBuilderDashboardComponent>;

export const Default: Story = {};
export const Update: Story = { args: { operation: OperationKeys.UPDATE, document: saved } };
// READ renders through the same chromeless view surface: the mode governs the display,
// so the read view binds mode='view' (document re-fed for the composition).
export const Read: Story = { args: { operation: OperationKeys.READ, document: saved, mode: 'view' } };
export const Delete: Story = { args: { operation: OperationKeys.DELETE, document: saved } };
export const CustomGrid: Story = { args: { cols: 6, rows: 3 } };
export const View: Story = {
  args: { mode: 'view', document: saved },
  name: 'View Mode',
  parameters: {
    docs: {
      description: {
        story:
          'View mode renders the saved document through the Decaf renderer with no editor chrome. The floating cog button (hover to expand "Edit Dashboard") returns to the editor.',
      },
    },
  },
};
export const ViewLive: Story = {
  args: { mode: 'view' },
  name: 'View Live Canvas',
  parameters: {
    docs: {
      description: {
        story:
          'View mode without a document renders the live canvas snapshot as it stood at the switch — here the empty view keeps only the renderer surface and the floating button.',
      },
    },
  },
};
export const ViewTopLeft: Story = {
  args: { mode: 'view', document: saved, buttonEditPosition: 'top-left' },
  name: 'View Edit Button Top Left',
  parameters: {
    docs: {
      description: {
        story:
          'The floating edit button anchored at top-left through buttonEditPosition; invalid values fall back to bottom-right.',
      },
    },
  },
};
export const NoDuplicates: Story = {
  args: { document: saved },
  name: 'Duplicates Denied',
  parameters: {
    docs: {
      description: {
        story:
          'Default policy: the Card is already placed, so its palette entry renders disabled at the end of the list until the tile is removed.',
      },
    },
  },
};
/**
 * Dark mode: the full builder canvas (palette, settings, grid, save bar) under the dark palette.
 * Enters in dark — the story decorator applies `dcf-palette-dark` on mount (the same contract the
 * toolbar global uses). The builder is a full-page surface that fills the canvas, so it renders
 * without the `darkModeTemplate` frame; the toolbar Theme global flips back to light.
 */
export const DarkMode: Story = {
  // The wrapper keeps the `ion-page` content (absolute) below the header of the bare frame.
  ...darkStory(
    `
      <div class="relative flex-1 min-h-150">
        <ion-content class="ion-page h-full">
          <main class="h-full">
            <ngx-decaf-container>
              <ngx-decaf-card color="transparent">
                <ngx-decaf-builder-dashboard />
              </ngx-decaf-card>
            </ngx-decaf-container>
          </main>
        </ion-content>
      </div>
    `,
    {},
    { frame: false }
  ),
  name: 'Dark mode',
};
