/**
 * @module stories/ascii/ascii-pieces
 * @description Storybook gallery of representative `ascii` library pieces rendered through `DcfAsciiComponent`.
 * @summary Groups the pieces by kind — static, animated text, canvas and option-driven — together
 * with a width/edge gallery proving full-width handling and empty states.
 */
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { DcfAsciiComponent } from '@decaf-ts/for-angular/ascii';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate, enterDarkMode } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';
import { ANIMATED_PIECES, CANVAS_PIECES, STATIC_PIECES, TRACE_PIECE, WIDTH_PIECE } from './ascii-fixtures';

const meta: Meta<DcfAsciiComponent> = {
  title: 'Libraries/Ascii/Pieces',
  component: DcfAsciiComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    args: {
      piece: 'box-frames',
      uid: 'dcf-ascii-pieces',
    },
  }),
};
export default meta;
type Story = StoryObj<DcfAsciiComponent>;

/**
 * Representative static pieces, including the option-driven `big-text` piece.
 */
export const Static: Story = {
  render: () => ({
    ...darkModeTemplate(
      `<div class="space-y-6 text-xs">
        ${STATIC_PIECES.map(
          (piece) =>
            `<div class="overflow-x-auto"><h4 class="mb-2 text-sm font-semibold">${piece.name}</h4><ngx-decaf-ascii piece="${piece.name}" label="${piece.label}"></ngx-decaf-ascii></div>`
        ).join('')}
        <div class="overflow-x-auto"><h4 class="mb-2 text-sm font-semibold">big-text</h4><ngx-decaf-ascii piece="big-text" [options]="{ text: 'PIECE' }" label="Big text"></ngx-decaf-ascii></div>
      </div>`,
      'Static pieces'
    ),
  }),
};

/**
 * Representative animated text pieces.
 */
export const Animated: Story = {
  render: () => ({
    ...darkModeTemplate(
      `<div class="grid gap-6 md:grid-cols-2 text-xs">
        ${ANIMATED_PIECES.map(
          (piece) =>
            `<div class="overflow-x-auto"><h4 class="mb-2 text-sm font-semibold">${piece.name}</h4><ngx-decaf-ascii piece="${piece.name}" label="${piece.label}"></ngx-decaf-ascii></div>`
        ).join('')}
      </div>`,
      'Animated pieces'
    ),
  }),
};

/**
 * Representative coloured pieces drawn on a canvas.
 */
export const Canvas: Story = {
  render: () => ({
    ...darkModeTemplate(
      `<div class="grid gap-6 md:grid-cols-2">
        ${CANVAS_PIECES.map(
          (piece) =>
            `<div class="min-w-0"><h4 class="mb-2 text-sm font-semibold">${piece.name}</h4><ngx-decaf-ascii piece="${piece.name}" label="${piece.label}"></ngx-decaf-ascii></div>`
        ).join('')}
      </div>`,
      'Canvas pieces'
    ),
    props: {},
  }),
};

/**
 * Canvas traces and full-width glyph handling.
 */
export const CanvasTraces: Story = {
  name: 'Canvas traces',
  render: () => ({
    ...darkModeTemplate(
      `<div class="grid gap-6 md:grid-cols-2">
        <div><h4 class="mb-2 text-sm font-semibold">Canvas trace</h4><ngx-decaf-ascii [piece]="tracePiece" label="Canvas trace"></ngx-decaf-ascii></div>
        <div><h4 class="mb-2 text-sm font-semibold">Wide characters in text</h4><ngx-decaf-ascii [piece]="widthPiece" label="Width sample"></ngx-decaf-ascii></div>
      </div>`,
      'Canvas traces and width'
    ),
    props: { tracePiece: TRACE_PIECE, widthPiece: WIDTH_PIECE },
  }),
};

/**
 * Empty and unknown edge states render no surface.
 */
export const EdgeStates: Story = {
  name: 'Edge states',
  render: () => ({
    ...darkModeTemplate(
      `<div class="grid gap-6 md:grid-cols-2">
        <div><h4 class="mb-2 text-sm font-semibold">Missing piece</h4><ngx-decaf-ascii [piece]="null" label="Empty"></ngx-decaf-ascii></div>
        <div><h4 class="mb-2 text-sm font-semibold">Unknown piece name</h4><ngx-decaf-ascii piece="not-a-piece" label="Unknown"></ngx-decaf-ascii></div>
      </div>`,
      'ASCII edge states'
    ),
  }),
};

/**
 * Closing dark-mode gallery across static, animated and canvas pieces.
 */
export const DarkMode: Story = {
  name: 'Dark mode',
  decorators: [enterDarkMode()],
  render: (args) => ({
    ...darkModeTemplate(
      `<div class="grid gap-6 md:grid-cols-2 text-xs">
        <div class="overflow-x-auto"><h4 class="mb-2 text-sm font-semibold">Static</h4><ngx-decaf-ascii piece="box-frames" label="Box frames"></ngx-decaf-ascii></div>
        <div class="overflow-x-auto"><h4 class="mb-2 text-sm font-semibold">Animated</h4><ngx-decaf-ascii piece="donut" label="Donut"></ngx-decaf-ascii></div>
        <div class="min-w-0"><h4 class="mb-2 text-sm font-semibold">Canvas</h4><ngx-decaf-ascii piece="rust" label="Rust logo"></ngx-decaf-ascii></div>
        <div class="min-w-0"><h4 class="mb-2 text-sm font-semibold">Canvas trace</h4><ngx-decaf-ascii [piece]="tracePiece" label="Canvas trace"></ngx-decaf-ascii></div>
      </div>`,
      'ASCII Pieces Theme Colors'
    ),
    props: { ...args, tracePiece: TRACE_PIECE },
  }),
};
