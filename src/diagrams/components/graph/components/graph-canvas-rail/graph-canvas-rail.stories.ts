/**
 * @module for-angular/stories/graph-canvas-rail
 * @summary Storybook stories for the graph canvas right rail.
 * @description Covers {@link GraphCanvasRailComponent}: the five-icon vertical pill (add node,
 * search, sticky note, inspector panel, assistant), the read-only disabled state, the
 * panel/palette expanded states and the closing dark-palette story.
 */
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { GraphCanvasRailComponent } from '@decaf-ts/for-angular/diagrams';
import { darkStory } from 'src/stories/utils/dark-mode';
import { getStoryMeta } from 'src/stories/utils/story-meta';

const meta: Meta<GraphCanvasRailComponent> = {
  title: 'Libraries/Diagrams/Canvas rail',
  component: GraphCanvasRailComponent,
  ...getStoryMeta([], [], {
    parameters: { dcfFrame: 'full' },
    args: {
      canEdit: true,
      panelOpen: false,
      paletteOpen: false,
      addNodeEvent: fn(),
      searchEvent: fn(),
      addNoteEvent: fn(),
      panelToggleEvent: fn(),
    },
  }),
};
export default meta;
type Story = StoryObj<GraphCanvasRailComponent>;

type RailArgs = Partial<{ canEdit: boolean; panelOpen: boolean; paletteOpen: boolean }>;

function railStory(args: RailArgs = {}): Story {
  return {
    args,
    render: (storyArgs) => ({
      props: storyArgs,
      template: `<div class="relative h-64 w-full rounded-xl bg-gray-100 dark:bg-gray-950">
        <ngx-decaf-graph-canvas-rail
          [canEdit]="canEdit"
          [panelOpen]="panelOpen"
          [paletteOpen]="paletteOpen"
          (addNodeEvent)="addNodeEvent()"
          (searchEvent)="searchEvent()"
          (addNoteEvent)="addNoteEvent()"
          (panelToggleEvent)="panelToggleEvent()"
        ></ngx-decaf-graph-canvas-rail>
      </div>`,
    }),
  };
}

export const Default: Story = railStory();

/** Read-only capability mode: add node and sticky note are disabled. */
export const readOnly: Story = {
  name: 'Read only',
  args: { canEdit: false },
  render: (storyArgs) => ({
    props: storyArgs,
    template: `<div class="relative h-64 w-full rounded-xl bg-gray-100 dark:bg-gray-950">
      <ngx-decaf-graph-canvas-rail
        [canEdit]="canEdit"
        [panelOpen]="panelOpen"
        [paletteOpen]="paletteOpen"
        (addNodeEvent)="addNodeEvent()"
        (searchEvent)="searchEvent()"
        (addNoteEvent)="addNoteEvent()"
        (panelToggleEvent)="panelToggleEvent()"
      ></ngx-decaf-graph-canvas-rail>
    </div>`,
  }),
};

/** Inspector dock open: the panel control reports `aria-expanded="true"`. */
export const panelOpen: Story = {
  name: 'Panel open',
  args: { panelOpen: true },
  render: (storyArgs) => ({
    props: storyArgs,
    template: `<div class="relative h-64 w-full rounded-xl bg-gray-100 dark:bg-gray-950">
      <ngx-decaf-graph-canvas-rail
        [canEdit]="canEdit"
        [panelOpen]="panelOpen"
        [paletteOpen]="paletteOpen"
        (addNodeEvent)="addNodeEvent()"
        (searchEvent)="searchEvent()"
        (addNoteEvent)="addNoteEvent()"
        (panelToggleEvent)="panelToggleEvent()"
      ></ngx-decaf-graph-canvas-rail>
    </div>`,
  }),
};

/** Add-node palette open: the add-node control reports `aria-expanded="true"`. */
export const paletteOpen: Story = {
  name: 'Palette open',
  args: { paletteOpen: true },
  render: (storyArgs) => ({
    props: storyArgs,
    template: `<div class="relative h-64 w-full rounded-xl bg-gray-100 dark:bg-gray-950">
      <ngx-decaf-graph-canvas-rail
        [canEdit]="canEdit"
        [panelOpen]="panelOpen"
        [paletteOpen]="paletteOpen"
        (addNodeEvent)="addNodeEvent()"
        (searchEvent)="searchEvent()"
        (addNoteEvent)="addNoteEvent()"
        (panelToggleEvent)="panelToggleEvent()"
      ></ngx-decaf-graph-canvas-rail>
    </div>`,
  }),
};

/** Closing dark-palette story: the pill on a dark canvas. */
export const DarkMode: Story = darkStory(
  `<div class="relative h-64 w-full rounded-xl bg-gray-100 dark:bg-gray-950">
    <ngx-decaf-graph-canvas-rail></ngx-decaf-graph-canvas-rail>
  </div>`,
  (args) => args
);
