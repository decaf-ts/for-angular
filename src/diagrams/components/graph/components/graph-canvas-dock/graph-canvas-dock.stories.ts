/**
 * @module for-angular/stories/graph-canvas-dock
 * @summary Storybook stories for the graph canvas control dock.
 * @description Covers {@link GraphCanvasDockComponent}: the four-icon pill (Fit, Zoom in,
 * Zoom out, Arrange), the zoom-bound disabled states, Arrange disabled while a run is in
 * flight and the closing dark-palette story.
 */
import { computed, signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { GraphCanvasControlService, GraphCanvasDockComponent } from '@decaf-ts/for-angular/diagrams';
import { darkStory } from 'src/stories/utils/dark-mode';
import { getStoryMeta } from 'src/stories/utils/story-meta';

const CAN_ZOOM_IN = signal(true);
const CAN_ZOOM_OUT = signal(true);

const CANVAS_CONTROLS_MOCK = {
  connected: signal(true),
  nodesExpanded: signal(true),
  scale: signal(1),
  zoomPercent: computed(() => 100),
  canZoomIn: CAN_ZOOM_IN,
  canZoomOut: CAN_ZOOM_OUT,
  register: () => undefined,
  unregister: () => undefined,
  zoomIn: () => undefined,
  zoomOut: () => undefined,
  fitToContent: () => undefined,
  expandAllNodes: () => undefined,
  collapseAllNodes: () => undefined,
  toggleNodesExpanded: () => undefined,
};

function withZoomBounds(state: { canZoomIn?: boolean; canZoomOut?: boolean }): void {
  CAN_ZOOM_IN.set(state.canZoomIn ?? true);
  CAN_ZOOM_OUT.set(state.canZoomOut ?? true);
}

const meta: Meta<GraphCanvasDockComponent> = {
  title: 'Libraries/Diagrams/Canvas dock',
  component: GraphCanvasDockComponent,
  ...getStoryMeta(
    [],
    [{ provide: GraphCanvasControlService, useValue: CANVAS_CONTROLS_MOCK }],
    {
      parameters: { dcfFrame: 'full' },
      args: { isRunning: false, arrangeWorkflowEvent: fn() },
    }
  ),
};
export default meta;
type Story = StoryObj<GraphCanvasDockComponent>;

function dockStory(state: { canZoomIn?: boolean; canZoomOut?: boolean } = {}): Story {
  return {
    render: (args) => {
      withZoomBounds(state);
      return {
        props: args,
        template: `<div class="relative h-48 w-full rounded-xl bg-gray-100 dark:bg-gray-950">
          <app-graph-canvas-dock
            [isRunning]="isRunning"
            (arrangeWorkflowEvent)="arrangeWorkflowEvent()"
          ></app-graph-canvas-dock>
        </div>`,
      };
    },
  };
}

export const Default: Story = dockStory();

/** Zoom bound at the minimum: Zoom out is disabled, Zoom in stays available. */
export const zoomAtMin: Story = {
  name: 'Zoom at minimum',
  render: (args) => {
    withZoomBounds({ canZoomOut: false });
    return {
      props: args,
      template: `<div class="relative h-48 w-full rounded-xl bg-gray-100 dark:bg-gray-950">
        <app-graph-canvas-dock
          [isRunning]="isRunning"
          (arrangeWorkflowEvent)="arrangeWorkflowEvent()"
        ></app-graph-canvas-dock>
      </div>`,
    };
  },
};

/** Zoom bound at the maximum: Zoom in is disabled, Zoom out stays available. */
export const zoomAtMax: Story = {
  name: 'Zoom at maximum',
  render: (args) => {
    withZoomBounds({ canZoomIn: false });
    return {
      props: args,
      template: `<div class="relative h-48 w-full rounded-xl bg-gray-100 dark:bg-gray-950">
        <app-graph-canvas-dock
          [isRunning]="isRunning"
          (arrangeWorkflowEvent)="arrangeWorkflowEvent()"
        ></app-graph-canvas-dock>
      </div>`,
    };
  },
};

/** A run in flight: Arrange is disabled; viewport controls stay available. */
export const running: Story = {
  args: { isRunning: true },
  render: (args) => {
    withZoomBounds({});
    return {
      props: args,
      template: `<div class="relative h-48 w-full rounded-xl bg-gray-100 dark:bg-gray-950">
        <app-graph-canvas-dock
          [isRunning]="isRunning"
          (arrangeWorkflowEvent)="arrangeWorkflowEvent()"
        ></app-graph-canvas-dock>
      </div>`,
    };
  },
};

/** Closing dark-palette story: the pill on a dark canvas. */
export const DarkMode: Story = darkStory(
  `<div class="relative h-48 w-full rounded-xl bg-gray-100 dark:bg-gray-950">
    <app-graph-canvas-dock [isRunning]="false"></app-graph-canvas-dock>
  </div>`,
  (args) => {
    withZoomBounds({});
    return args;
  }
);
