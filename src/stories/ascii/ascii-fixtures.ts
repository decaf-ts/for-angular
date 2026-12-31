/**
 * @module stories/ascii/ascii-fixtures
 * @description Deterministic synthetic pieces and sample lists shared by the ascii stories.
 * @summary Provides wide-character and canvas-trace pieces, plus the representative static,
 * animated and canvas piece names used by the galleries.
 */
import type { FontName, Piece, ShadowName } from '@decaf-ts/for-angular/ascii';
import { fonts, shadows } from '@decaf-ts/for-angular/ascii';

/**
 * @description Narrow and full-width characters laid out in a deterministic frame.
 */
export const WIDTH_PIECE: Piece = {
  meta: {
    name: 'width sample',
    category: 'type',
    note: 'narrow and full-width characters in one frame',
    cols: 5,
    rows: 4,
    fps: 0,
  },
  default: () => () => ['A新BアC', '新新 A ', '-新A新-', 'A   B  C'].join('\n'),
};

/**
 * @description Canvas piece with per-cell colour indices and full-width glyphs.
 */
export const TRACE_PIECE: Piece = {
  meta: {
    name: 'canvas trace',
    category: 'data',
    note: 'colour indices and wide glyphs drawn on a canvas',
    cols: 5,
    rows: 3,
    fps: 0,
    palette: ['#f97316', '#22c55e', '#3b82f6', '#a855f7'],
    ground: '#0f172a',
    cell: 2,
  },
  default: () => (_t, env) => {
    env?.color?.set([0, 1, 2, 3, 0, 1, 2, 3, 0, 1, 2, 3, 0, 1, 2]);
    return ['A新BアC', '新ABアC', '新新A B'].join('\n');
  },
};

/** Static pieces rendered in the galleries. */
export const STATIC_PIECES = [
  { name: 'box-frames', label: 'Box frames' },
  { name: 'dividers', label: 'Dividers' },
] as const;

/** Animated text pieces rendered in the galleries. */
export const ANIMATED_PIECES = [
  { name: 'donut', label: 'Donut' },
  { name: 'cat', label: 'Sleeping cat' },
  { name: 'aurora', label: 'Aurora' },
] as const;

/** Coloured pieces rendered on canvas in the galleries. */
export const CANVAS_PIECES = [
  { name: 'rust', label: 'Rust logo' },
  { name: 'typescript', label: 'TypeScript logo' },
  { name: 'python', label: 'Python logo' },
] as const;

/** Every banner font name for the font gallery. */
export const FONT_NAMES = Object.keys(fonts) as FontName[];

/** Every banner shadow name plus `none` for the shadow gallery. */
export const SHADOW_NAMES: readonly (ShadowName | 'none')[] = ['none', ...(Object.keys(shadows) as ShadowName[])];

/** Characters whose cell width is shown in the width story. */
export const WIDTH_SAMPLES = ['a', 'A', '新', 'ア', '한'] as const;
