/**
 * @module stories/ascii/ascii
 * @description Storybook stories for `DcfAsciiComponent` (`ngx-decaf-ascii`) in the standard meta pattern.
 * @summary Covers the real component driven by Controls (`Default`), static and animated pieces,
 * option-driven and direct pieces, animation playback (`Playback`, `FpsOverride`), canvas pieces
 * (`CanvasPieces`, `CanvasTraces`), mono text fallback (`Mono`), width handling
 * (`WideCharacters`), theme override (`CustomTheme`), unknown and empty piece states
 * (`UnknownPiece`, `Empty`) and the closing `Dark mode` story — it enters in dark and carries the
 * in-canvas theme toggle. The component declares no outputs; the theme toggle is imported for
 * the framed dark-mode template.
 */
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { cellWidth, DcfAsciiComponent } from '@decaf-ts/for-angular/ascii';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate, enterDarkMode } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';
import {
  ANIMATED_PIECES,
  CANVAS_PIECES,
  STATIC_PIECES,
  TRACE_PIECE,
  WIDTH_PIECE,
  WIDTH_SAMPLES,
} from './ascii-fixtures';

const meta: Meta<DcfAsciiComponent> = {
  title: 'Libraries/Ascii/Ascii',
  component: DcfAsciiComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    argTypes: {
      piece: { control: 'text', description: 'Piece name, piece object or piece module' },
      options: { control: 'object', description: 'MountOptions forwarded to mount()' },
      label: { control: 'text', description: 'Accessible image name' },
      mono: { control: 'boolean', description: 'Force coloured pieces into a text pre' },
      fps: { control: 'number', description: 'Frame-rate override' },
      theme: { control: 'object', description: 'Partial ascii theme override' },
      className: { control: 'text', description: 'Additional surface classes' },
      uid: { control: 'text', description: 'Stable surface identifier' },
      enableDarkMode: { control: 'boolean', description: 'Follow the media service dark palette' },
    },
    args: {
      piece: 'donut',
      options: {},
      label: undefined,
      mono: false,
      fps: undefined,
      theme: undefined,
      className: '',
      uid: 'dcf-ascii-story',
      locale: '',
      refreshing: false,
      enableDarkMode: true,
    },
  }),
};
export default meta;
type Story = StoryObj<DcfAsciiComponent>;

export const Default: Story = {
  render: (args) => ({
    ...darkModeTemplate(
      `<ngx-decaf-ascii
        [piece]="piece"
        [options]="options"
        [label]="label"
        [mono]="mono"
        [fps]="fps"
        [theme]="theme"
        [className]="className"
        [uid]="uid"
        [locale]="locale"
        [refreshing]="refreshing"
        [enableDarkMode]="enableDarkMode"
      ></ngx-decaf-ascii>`,
      'ASCII piece'
    ),
    props: { ...args },
  }),
};

/**
 * Gallery of representative static text pieces plus the option-driven `big-text` piece.
 */
export const StaticPieces: Story = {
  name: 'Static pieces',
  render: () => ({
    ...darkModeTemplate(
      `<div class="space-y-6 text-xs">
        ${STATIC_PIECES.map(
          (piece) =>
            `<div class="overflow-x-auto"><h4 class="mb-2 text-sm font-semibold">${piece.label}</h4><ngx-decaf-ascii piece="${piece.name}" label="${piece.label}"></ngx-decaf-ascii></div>`
        ).join('')}
        <div class="overflow-x-auto"><h4 class="mb-2 text-sm font-semibold">Big text (options.text)</h4><ngx-decaf-ascii piece="big-text" [options]="{ text: 'ASCII' }" label="Big text"></ngx-decaf-ascii></div>
      </div>`,
      'Static ASCII pieces'
    ),
  }),
};

/**
 * Gallery of representative animated text pieces.
 */
export const AnimatedPieces: Story = {
  name: 'Animated pieces',
  render: () => ({
    ...darkModeTemplate(
      `<div class="grid gap-6 md:grid-cols-2 text-xs">
        ${ANIMATED_PIECES.map(
          (piece) =>
            `<div class="overflow-x-auto"><h4 class="mb-2 text-sm font-semibold">${piece.label}</h4><ngx-decaf-ascii piece="${piece.name}" label="${piece.label}"></ngx-decaf-ascii></div>`
        ).join('')}
      </div>`,
      'Animated ASCII pieces'
    ),
  }),
};

/**
 * Playback controls through the `options` input: forced motion regardless of reduced-motion
 * preference, plus the `fps` override.
 */
export const Playback: Story = {
  name: 'Playback',
  args: {
    piece: 'cat',
    fps: 12,
    options: { motion: true },
    label: 'Cat with forced motion',
  },
};

/**
 * Frame-rate override through the dedicated `fps` input, which wins over `options.fps`.
 */
export const FpsOverride: Story = {
  name: 'FPS override',
  args: {
    piece: 'donut',
    fps: 4,
    options: { fps: 60 },
    label: 'Slow donut',
  },
};

/**
 * Gallery of coloured pieces drawn on a canvas.
 */
export const CanvasPieces: Story = {
  name: 'Canvas pieces',
  render: () => ({
    ...darkModeTemplate(
      `<div class="grid gap-6 md:grid-cols-2">
        ${CANVAS_PIECES.map(
          (piece) =>
            `<div class="min-w-0"><h4 class="mb-2 text-sm font-semibold">${piece.label}</h4><ngx-decaf-ascii piece="${piece.name}" label="${piece.label}"></ngx-decaf-ascii></div>`
        ).join('')}
      </div>`,
      'Coloured ASCII pieces'
    ),
  }),
};

/**
 * Canvas traces: per-cell colour indices and full-width glyphs on a canvas, beside the same
 * piece forced into text.
 */
export const CanvasTraces: Story = {
  name: 'Canvas traces',
  render: () => ({
    ...darkModeTemplate(
      `<div class="grid gap-6 md:grid-cols-2">
        <div><h4 class="mb-2 text-sm font-semibold">Canvas with palette and wide glyphs</h4><ngx-decaf-ascii [piece]="tracePiece" label="Canvas trace"></ngx-decaf-ascii></div>
        <div><h4 class="mb-2 text-sm font-semibold">Mono fallback</h4><ngx-decaf-ascii [piece]="tracePiece" [mono]="true" label="Canvas trace mono"></ngx-decaf-ascii></div>
      </div>`,
      'Canvas ASCII traces'
    ),
    props: { tracePiece: TRACE_PIECE },
  }),
};

/**
 * The `mono` input forces a coloured piece into a text pre.
 */
export const Mono: Story = {
  name: 'Mono',
  args: {
    piece: 'rust',
    mono: true,
    label: 'Rust logo in mono',
  },
};

/**
 * Width handling: `cellWidth` values beside a direct piece containing narrow and full-width
 * characters, on text and on canvas.
 */
export const WideCharacters: Story = {
  name: 'Wide characters',
  render: () => ({
    ...darkModeTemplate(
      `<div class="grid gap-6 md:grid-cols-2">
        <div>
          <h4 class="mb-2 text-sm font-semibold">cellWidth</h4>
          <table class="w-full max-w-xs text-left text-sm">
            <thead><tr class="border-b border-gray-200 dark:border-gray-700"><th class="py-1">Character</th><th class="py-1">Cells</th></tr></thead>
            <tbody>
              @for (sample of widthSamples; track sample.char) {
                <tr class="border-b border-gray-100 dark:border-gray-800"><td class="py-1 font-mono">{{ sample.char }}</td><td class="py-1">{{ sample.cells }}</td></tr>
              }
            </tbody>
          </table>
        </div>
        <div class="space-y-4">
          <div><h4 class="mb-2 text-sm font-semibold">Direct piece in text</h4><ngx-decaf-ascii [piece]="widthPiece" label="Width sample"></ngx-decaf-ascii></div>
          <div><h4 class="mb-2 text-sm font-semibold">Canvas trace with wide glyphs</h4><ngx-decaf-ascii [piece]="tracePiece" label="Canvas trace"></ngx-decaf-ascii></div>
        </div>
      </div>`,
      'ASCII width handling'
    ),
    props: {
      widthPiece: WIDTH_PIECE,
      tracePiece: TRACE_PIECE,
      widthSamples: WIDTH_SAMPLES.map((char) => ({ char, cells: cellWidth(char.charCodeAt(0)) })),
    },
  }),
};

/**
 * Partial theme override through the `theme` input, with caller classes joined through
 * `className`.
 */
export const CustomTheme: Story = {
  name: 'Custom theme',
  args: {
    piece: 'donut',
    className: 'text-primary-500',
    theme: {
      root: 'block rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 p-4',
    },
    label: 'Themed donut',
  },
};

/**
 * Unknown piece name: nothing is rendered because `isPiece` rejects it.
 */
export const UnknownPiece: Story = {
  name: 'Unknown piece',
  args: { piece: 'not-a-piece' },
};

/**
 * Empty edge case: no piece supplied, no surface rendered.
 */
export const Empty: Story = {
  args: { piece: null },
};

/**
 * Closing story: enters in dark mode and carries the in-canvas theme toggle.
 */
export const DarkMode: Story = {
  name: 'Dark mode',
  decorators: [enterDarkMode()],
  render: (args) => ({
    ...darkModeTemplate(
      `<div class="grid gap-6 md:grid-cols-2 text-xs">
        <div class="overflow-x-auto"><h4 class="mb-2 text-sm font-semibold">Animated piece</h4><ngx-decaf-ascii piece="donut" label="Donut"></ngx-decaf-ascii></div>
        <div class="overflow-x-auto"><h4 class="mb-2 text-sm font-semibold">Static piece</h4><ngx-decaf-ascii piece="box-frames" label="Box frames"></ngx-decaf-ascii></div>
        <div class="min-w-0"><h4 class="mb-2 text-sm font-semibold">Canvas piece</h4><ngx-decaf-ascii piece="rust" label="Rust logo"></ngx-decaf-ascii></div>
        <div class="min-w-0"><h4 class="mb-2 text-sm font-semibold">Canvas trace</h4><ngx-decaf-ascii [piece]="tracePiece" label="Canvas trace"></ngx-decaf-ascii></div>
      </div>`,
      'ASCII Theme Colors'
    ),
    props: { ...args, tracePiece: TRACE_PIECE },
  }),
};
