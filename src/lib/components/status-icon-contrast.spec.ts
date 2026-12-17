/**
 * @module lib/components/status-icon-contrast.spec
 * @description WCAG contract for the alert and toast status-icon ink in light mode.
 * @summary Every tone's icon text must clear 3:1 against that tone's own tint. The foreground is
 * resolved from the theme maps themselves (a token ink like `text-success`, or a
 * `color-mix(in srgb, var(--color-<tone>-shade) N%, var(--dcf-color-contrast-black))` expression),
 * and the background from the palette declared in `src/tailwind.theme.css`. Nothing is copied by
 * hand: the pre-fix inks (`text-success` on `bg-success-tint` = 2.08:1, `text-warning` on
 * `bg-warning-tint` = 1.78:1) fail this spec, which is what makes it a regression guard.
 */
import { readFileSync } from 'fs';
import { join } from 'path';
import { alertTheme } from './alert/theme';
import { toastTheme } from './toast/theme';

type Rgb = [number, number, number];

/** @description Tones every status icon map must declare. */
const TONES = [
  'success',
  'danger',
  'warning',
  'primary',
  'secondary',
  'tertiary',
  'info',
  'light',
  'medium',
  'dark',
  'default',
] as const;

/**
 * @description Resolved palette hexes, read from the shipped theme sources.
 * @return {Record<string, string>} Token name to `#rrggbb` value.
 */
function palette(): Record<string, string> {
  const theme = readFileSync(join(process.cwd(), 'src/tailwind.theme.css'), 'utf-8');
  const vars = readFileSync(join(process.cwd(), 'src/assets/theme/variables.scss'), 'utf-8');
  const colors: Record<string, string> = {};
  for (const match of theme.matchAll(/--color-([a-z0-9-]+):\s*(#[0-9a-f]{6});/g)) {
    colors[match[1]] = match[2];
  }
  const black = /\$dcf-color-contrast-black:\s*(#[0-9a-f]{6});/.exec(vars);
  colors['contrast-black'] = black![1];
  return colors;
}

/**
 * @param {string} hex - Six-digit sRGB hex.
 * @return {Rgb} The three channels in `[0, 255]`.
 */
const channels = (hex: string): Rgb => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as Rgb;

/**
 * @description WCAG 2.x relative luminance.
 * @param {Rgb} rgb - Color channels in `[0, 255]`.
 * @return {number} Relative luminance in `[0, 1]`.
 */
function luminance([red, green, blue]: Rgb): number {
  const linear = [red, green, blue].map((value) => {
    const channel = value / 255;
    return channel <= 0.03928 ? channel / 12.92 : Math.pow((channel + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}

/**
 * @param {Rgb} foreground - Raw color channels.
 * @param {Rgb} background - Raw color channels.
 * @return {number} WCAG contrast ratio (>= 1).
 */
function contrast(foreground: Rgb, background: Rgb): number {
  const first = luminance(foreground);
  const second = luminance(background);
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}

/**
 * @description Light-mode part of a theme class string (`dark:` entries are out of scope here).
 * @param {string} classes - Theme slot classes.
 * @return {string} The classes before the first `dark:` variant.
 */
const light = (classes: string): string => classes.split('dark:')[0];

/** Matches the darkened ink expression of the theme maps. */
const MIXED_INK =
  /text-\[color:color-mix\(in_srgb,var\(--color-([a-z0-9-]+)-shade\)_(\d+)%,var\(--dcf-color-contrast-black\)\)\]/;

/** Matches a plain token ink (`text-success`, `text-medium-shade`). */
const TOKEN_INK = /text-([a-z0-9-]+)/;

/**
 * @description Resolves a tone's light-mode icon ink and tint from its theme classes.
 * @param {string} tone - Color key of the theme map.
 * @param {string} classes - Theme slot classes.
 * @param {Record<string, string>} colors - Resolved palette.
 * @return {{ ink: string, tint: string }} Resolved hex values.
 */
function toneColors(tone: string, classes: string, colors: Record<string, string>): { ink: string; tint: string } {
  const slot = light(classes);
  const mixed = MIXED_INK.exec(slot);
  let ink: string | undefined;
  if (mixed) {
    const shade = colors[`${mixed[1]}-shade`];
    const percent = Number(mixed[2]) / 100;
    ink =
      '#' +
      channels(shade)
        .map((value) =>
          Math.round(value * percent + channels(colors['contrast-black'])[0] * (1 - percent))
            .toString(16)
            .padStart(2, '0')
        )
        .join('');
  } else {
    const token = TOKEN_INK.exec(slot);
    ink = token ? colors[token[1]] : undefined;
  }
  const background = /\bbg-([a-z0-9-]+)/.exec(slot);
  const tint = background ? colors[background[1]] : undefined;
  if (!ink || !tint) {
    throw new Error(`cannot resolve ink/tint of tone "${tone}" from "${classes}"`);
  }
  return { ink, tint };
}

describe('status icon ink contrast (>= 3:1 on its tint)', () => {
  const colors = palette();

  for (const [name, theme] of [
    ['alert', alertTheme.icon],
    ['toast', toastTheme.icon],
  ] as const) {
    it(`${name}: every tone clears 3:1 against its own tint`, () => {
      expect(Object.keys(theme).sort()).toEqual([...TONES].sort());
      for (const tone of TONES) {
        const { ink, tint } = toneColors(tone, theme[tone], colors);
        const ratio = contrast(channels(ink), channels(tint));
        expect(ratio, `${name}.${tone}: ${ink} on ${tint}`).toBeGreaterThanOrEqual(3);
      }
    });
  }

  it('the pre-fix token inks fail, proving the mix is required', () => {
    // Both are below the 3:1 floor, so the plain `text-<tone>` ink cannot satisfy the contract.
    expect(contrast(channels(colors['success']), channels(colors['success-tint']))).toBeLessThan(3); // 2.08
    expect(contrast(channels(colors['warning']), channels(colors['warning-tint']))).toBeLessThan(3); // 1.78
  });
});
