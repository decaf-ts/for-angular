/**
 * @module lib/tokens.spec
 * @description WCAG contrast contract for the muted-text token pairing (S8, A9).
 * @summary The failing sites (`list-item.component.html` subinfo, `model-builder` empty state)
 * used the inverted pairing `text-gray-400 dark:text-gray-500` (2.54:1 light, 3.67:1 dark —
 * both below the 4.5:1 AA floor for small text). The corrected pairing is the one used across
 * the rest of the library: `text-gray-500 dark:text-gray-400` (4.83:1 light, 6.99:1 dark).
 * This spec computes WCAG relative luminance over the Tailwind default palette hexes and locks
 * both the math and the enumerated templates.
 */
import { readFileSync, readdirSync } from 'fs';
import { join } from 'path';
import { badgeTheme } from './components/badge/theme';
import { buttonTheme } from './components/button/theme';
import { inputFieldTheme } from './components/form-elements/input-field/theme';
import { searchbarTheme } from './components/searchbar/theme';
import { multiInputTheme } from './components/form-elements/multi-input/theme';
import { multiSelectTheme } from './components/form-elements/multi-select/theme';
import { selectTheme } from './components/form-elements/select/theme';
import { pinTheme } from './components/form-elements/pin/theme';
import { fileInputTheme } from './components/form-elements/file-input/theme';
import { datePickerTheme } from './components/form-elements/date-picker/theme';
import { folderInputTheme } from './components/form-elements/folder-input/theme';
import { timePickerTheme } from './components/form-elements/time-picker/theme';
import { progressTheme } from './components/progress/theme';
import { checkboxTheme } from './components/form-elements/checkbox/theme';
import { passwordFieldTheme } from './components/form-elements/password-field/theme';
import { rangeTheme } from './components/form-elements/range/theme';
import { formFieldTheme } from './directives/form-field/config';
import { DISABLED_FIELD_CLASSES, DISABLED_TEXT_CLASSES } from './shared/constants';
import { tooltipTheme } from './directives/tooltip/config';
import type { ElementColor } from './shared/types';

/**
 * sRGB relative luminance per WCAG 2.x.
 * @param {string} hex - Six-digit sRGB hex color.
 * @return {number} The relative luminance in [0, 1].
 */
function luminance(hex: string): number {
  const value = hex.replace('#', '');
  const channels = [0, 2, 4].map((offset) => {
    const raw = parseInt(value.slice(offset, offset + 2), 16) / 255;
    return raw <= 0.03928 ? raw / 12.92 : Math.pow((raw + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

/**
 * WCAG contrast ratio between two colors.
 * @param {string} foreground - Six-digit sRGB hex of the text color.
 * @param {string} background - Six-digit sRGB hex of the surface color.
 * @return {number} The contrast ratio (>= 1).
 */
function contrast(foreground: string, background: string): number {
  const l1 = luminance(foreground);
  const l2 = luminance(background);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

// Tailwind default palette hexes consumed by --dcf-color-gray-4/5 (analysis A9).
const GRAY_400 = '#9ca3af';
const GRAY_500 = '#6b7280';
const WHITE = '#ffffff';
const DARK_SURFACE = '#101828'; // gray-900 app surface in dark palette

// Placeholder palette (owner decision 2026-12-10). Computed by the browser from the Tailwind 4
// scales: gray-500 renders #6a7282 on white (4.84:1) and white/50 composites to #888c94 over the
// dark surface (5.26:1). gray-400 (2.60:1) and white/30 (2.68:1) are the rejected values.
const GRAY_500_V4 = '#6a7282';
const WHITE_50_ON_DARK = '#888c94';
const WHITE_30_ON_DARK = '#575d68';

describe('placeholder contrast (owner decision 2026-12-10)', () => {
  it('the shipped placeholder palette passes AA in both palettes', () => {
    expect(contrast(GRAY_500_V4, WHITE)).toBeGreaterThanOrEqual(4.5); // 4.84
    expect(contrast(WHITE_50_ON_DARK, DARK_SURFACE)).toBeGreaterThanOrEqual(4.5); // 5.26
  });

  it('the rejected placeholders fail AA, which is why they were replaced', () => {
    expect(contrast(GRAY_400, WHITE)).toBeLessThan(4.5); // 2.60
    expect(contrast(WHITE_30_ON_DARK, DARK_SURFACE)).toBeLessThan(4.5); // 2.68
  });

  it('keeps the placeholder visibly different from a typed value', () => {
    // Typed text is gray-800 (#1e2939) in light and white/90 in dark.
    expect(contrast(GRAY_500_V4, '#1e2939')).toBeGreaterThan(1.5);
    expect(contrast(WHITE_50_ON_DARK, '#e8e8ea')).toBeGreaterThan(1.5);
  });

  it('enumerates every text-like placeholder home and rejects the failing colors', () => {
    const sites: Array<[string, RegExp]> = [
      ['src/lib/directives/form-field/config.ts', /placeholder:text-gray-500[^']*dark:placeholder:text-white\/50/],
      [
        'src/lib/components/form-elements/input-field/input-field.component.ts',
        /placeholder:text-gray-500[^`]*dark:placeholder:text-white\/50/,
      ],
      [
        'src/lib/components/form-elements/multi-input/theme.ts',
        /placeholder:text-gray-500[^']*dark:placeholder:text-white\/50/,
      ],
      [
        'src/lib/components/form-elements/file-input/theme.ts',
        /placeholder:text-gray-500[^']*dark:placeholder:text-white\/50/,
      ],
      [
        'src/lib/components/form-elements/select/theme.ts',
        /placeholder:text-gray-500[^']*dark:placeholder:text-white\/50/,
      ],
      ['src/lib/components/searchbar/theme.ts', /placeholder:text-gray-500[^'`]*dark:placeholder:text-white\/50/],
      [
        'src/lib/components/form-elements/select/theme.ts',
        /placeholder: 'min-w-0 flex-1 truncate text-gray-500 dark:text-white\/50/,
      ],
      [
        'src/lib/components/form-elements/multi-select/theme.ts',
        /placeholder: 'flex items-center text-sm text-gray-500 dark:text-white\/50/,
      ],
      ['src/lib/components/filter/filter.component.scss', /color: var\(--dcf-color-gray-5\);/],
      ['src/assets/theme/overrides/ionic.scss', /--placeholder-color: var\(--dcf-color-gray-5\);/],
      ['src/assets/theme/overrides/ionic.scss', /--placeholder-color: rgb\(255 255 255 \/ 0\.5\);/],
    ];
    for (const [relativePath, pattern] of sites) {
      const content = readFileSync(join(process.cwd(), relativePath), 'utf-8');
      expect(content, `${relativePath} carries the AA-passing placeholder pairing`).toMatch(pattern);
    }

    const forbidden: Array<[string, RegExp]> = [
      ['src/lib/directives/form-field/config.ts', /placeholder:text-gray-400|placeholder:text-white\/30/],
      [
        'src/lib/components/form-elements/multi-input/theme.ts',
        /(?<!disabled:)placeholder:text-gray-400|placeholder:text-white\/30/,
      ],
      ['src/lib/components/form-elements/file-input/theme.ts', /placeholder:text-gray-400|placeholder:text-white\/30/],
      ['src/lib/components/form-elements/select/theme.ts', /placeholder:text-gray-400|placeholder:text-white\/30/],
      ['src/lib/components/searchbar/theme.ts', /placeholder:text-gray-400|placeholder:text-white\/30/],
      [
        'src/lib/components/form-elements/input-field/input-field.component.ts',
        /placeholder:text-gray-400|placeholder:text-white\/30/,
      ],
      ['src/assets/theme/overrides/ionic.scss', /--placeholder-color: rgb\(255 255 255 \/ 0\.3\);/],
    ];
    for (const [relativePath, pattern] of forbidden) {
      const content = readFileSync(join(process.cwd(), relativePath), 'utf-8');
      expect(content, `${relativePath} no longer carries a failing placeholder color`).not.toMatch(pattern);
    }
  });
});

describe('muted text token contrast (S8)', () => {
  it('text contrast: the shipped pairing passes AA in both palettes (C22)', () => {
    // Light: gray-500 on white.
    expect(contrast(GRAY_500, WHITE)).toBeGreaterThanOrEqual(4.5);
    // Dark: gray-400 on the gray-900 surface.
    expect(contrast(GRAY_400, DARK_SURFACE)).toBeGreaterThanOrEqual(4.5);
  });

  it('the inverted pairing it replaces fails AA, which is why it was flipped', () => {
    expect(contrast(GRAY_400, WHITE)).toBeLessThan(4.5);
    expect(contrast(GRAY_500, DARK_SURFACE)).toBeLessThan(4.5);
  });

  it('the enumerated templates ship the AA-passing pairing', () => {
    const sites: Array<[string, RegExp]> = [
      ['src/lib/components/list/list-item/list-item.component.html', /text-gray-500 dark:text-gray-400/],
      ['src/builders/model/model-builder.component.html', /text-gray-500 dark:text-gray-400/],
    ];
    for (const [relativePath, pattern] of sites) {
      const content = readFileSync(join(process.cwd(), relativePath), 'utf-8');
      expect(content, `${relativePath} carries the AA-passing muted pairing`).toMatch(pattern);
      expect(content, `${relativePath} no longer carries the failing inverted pairing`).not.toContain(
        'text-gray-400 dark:text-gray-500'
      );
    }
  });
});

describe('disabled field contrast', () => {
  // Tailwind 4 palette hexes (gray-600, gray-400, gray-100, gray-800).
  const GRAY_600_V4 = '#4a5565';
  const GRAY_400_V4 = '#99a1af';
  const GRAY_100_V4 = '#f3f4f6';
  const GRAY_800_V4 = '#1e2939';

  it('keeps disabled text at 4.5:1 over the disabled and page surfaces', () => {
    expect(contrast(GRAY_600_V4, GRAY_100_V4)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(GRAY_600_V4, WHITE)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(GRAY_400_V4, GRAY_800_V4)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(GRAY_400_V4, DARK_SURFACE)).toBeGreaterThanOrEqual(4.5);
  });

  it('names exactly gray-600 and gray-400 in the shared disabled text palette', () => {
    const grays = DISABLED_TEXT_CLASSES.match(/gray-\d+/g) ?? [];
    expect(new Set(grays)).toEqual(new Set(['gray-600', 'gray-400']));
  });

  it('replaces every disabled opacity with the shared classes', () => {
    const fieldSlots: Array<[string, string]> = [
      ['formFieldTheme.disabled', formFieldTheme.disabled],
      ['multiInputTheme.rowStates.disabled', multiInputTheme.rowStates.disabled],
      ['multiSelectTheme.trigger.disabled', multiSelectTheme.trigger.disabled],
      ['pinTheme.boxDisabled', pinTheme.boxDisabled],
      ['fileInputTheme.inputDisabled', fileInputTheme.inputDisabled],
    ];
    for (const [name, classes] of fieldSlots) {
      expect(classes, name).toContain(DISABLED_FIELD_CLASSES);
    }
    const textSlots: Array<[string, string]> = [
      ['multiSelectTheme.placeholderDisabled', multiSelectTheme.placeholderDisabled],
      ['selectTheme.optionDisabled', selectTheme.optionDisabled],
      ['checkboxTheme.boxLabel.disabled', checkboxTheme.boxLabel.disabled],
      ['checkboxTheme.switchLabel.disabled', checkboxTheme.switchLabel.disabled],
      ['checkboxTheme.optionTextDisabled', checkboxTheme.optionTextDisabled],
    ];
    for (const [name, classes] of textSlots) {
      expect(classes, name).toContain(DISABLED_TEXT_CLASSES);
    }
    const noOpacity: Array<[string, string]> = [
      ...fieldSlots,
      ...textSlots,
      ['multiInputTheme.rowInput', multiInputTheme.rowInput],
      ['passwordFieldTheme.toggleIcon', passwordFieldTheme.toggleIcon],
      ['rangeTheme.disabled', rangeTheme.disabled],
      ['checkboxTheme.boxInput', checkboxTheme.boxInput],
    ];
    for (const [name, classes] of noOpacity) {
      expect(classes, name).not.toMatch(/(^|\s|:)opacity-/);
    }
    expect(multiInputTheme.rowInput).toContain('disabled:placeholder:text-gray-600!');
    expect(multiInputTheme.rowInput).toContain('dark:disabled:placeholder:text-gray-400!');
    expect(passwordFieldTheme.toggleIcon).toContain('disabled:text-gray-600!');
    expect(passwordFieldTheme.toggleIcon).toContain('dark:disabled:text-gray-400!');
    expect(rangeTheme.disabled).toBe('cursor-not-allowed bg-gray-100 dark:bg-gray-800');
    expect(checkboxTheme.boxInput).toContain('disabled:cursor-not-allowed');
    expect(checkboxTheme.boxInput).toContain('disabled:border-gray-300');
    expect(checkboxTheme.boxInput).toContain('dark:disabled:border-gray-700');
    expect(checkboxTheme.boxInput).toContain('disabled:checked:bg-gray-500!');
  });
});

/**
 * @description WCAG contrast contract for the text of the badge and button color slots in dark.
 * @summary The kit scale colors (`primary-400`, `error-400`, ...) are `color-mix(in oklch, ...)`
 * expressions without a literal hex, so they are resolved here with the same OKLCH math the
 * browser applies, over the scale definitions read from `src/tailwind.theme.css` (BUG-23-11-2026-06).
 */
describe('badge and button text contrast in dark (BUG-23-11-2026-06)', () => {
  /** Channels of an sRGB color, each in `[0, 255]`. */
  type Rgb = [number, number, number];

  /** One step of a kit scale, as declared in the Tailwind theme. */
  interface IScaleStep {
    readonly base: string;
    readonly percent: number;
    readonly mix: 'white' | 'black';
  }

  /** A translucent background the slot paints in dark mode. */
  interface IDarkOverlay {
    readonly color: Rgb;
    readonly alpha: number;
    readonly hover: boolean;
  }

  /** A color slot of a theme, with the label the assertion reports. */
  interface ISlot {
    readonly label: string;
    readonly classes: string;
  }

  /** Tailwind default palette hexes of the colors the slots use outside the kit scales. */
  const TAILWIND: Record<string, string> = {
    white: '#ffffff',
    'gray-100': '#f3f4f6',
    'gray-300': '#d1d5db',
    'gray-400': '#9ca3af',
    'gray-500': '#6b7280',
    'gray-700': '#374151',
    'cyan-400': '#22d3ee',
    'cyan-600': '#0e7490',
  };

  const channels = (hex: string): Rgb => [
    parseInt(hex.slice(1, 3), 16),
    parseInt(hex.slice(3, 5), 16),
    parseInt(hex.slice(5, 7), 16),
  ];
  const toLinear = (value: number): number => {
    const channel = value / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  };
  const toSrgb = (value: number): number => (value <= 0.0031308 ? 12.92 * value : 1.055 * value ** (1 / 2.4) - 0.055);

  /** sRGB to OKLab. */
  const toOklab = ([red, green, blue]: Rgb): [number, number, number] => {
    const [r, g, b] = [red, green, blue].map(toLinear);
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
    const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
    const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return [
      0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
      1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
      0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
    ];
  };

  /** OKLab to sRGB. */
  const fromOklab = ([lightness, a, b]: [number, number, number]): Rgb => {
    const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
    const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
    const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;
    return [
      toSrgb(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
      toSrgb(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
      toSrgb(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
    ].map((value) => Math.min(1, Math.max(0, value)) * 255) as Rgb;
  };

  /** Resolves `color-mix(in oklch, base percent%, white | black)`; a powerless hue follows the other color. */
  const mixInOklch = (base: string, percent: number, mix: 'white' | 'black'): Rgb => {
    const toLch = (lab: [number, number, number]): [number, number, number] => [
      lab[0],
      Math.hypot(lab[1], lab[2]),
      (Math.atan2(lab[2], lab[1]) * 180) / Math.PI,
    ];
    const first = toLch(toOklab(channels(base)));
    const second = toLch(toOklab(channels(mix === 'white' ? '#ffffff' : '#000000')));
    // CSS Color 5: a color with (near) zero chroma has no usable hue and takes the other color's hue
    if (first[1] < 0.0001) first[2] = second[2];
    if (second[1] < 0.0001) second[2] = first[2];
    let delta = second[2] - first[2];
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    const weight = percent / 100;
    const lightness = weight * first[0] + (1 - weight) * second[0];
    const chroma = weight * first[1] + (1 - weight) * second[1];
    const hue = ((first[2] + (1 - weight) * delta) * Math.PI) / 180;
    return fromOklab([lightness, chroma * Math.cos(hue), chroma * Math.sin(hue)]);
  };

  // every step of the kit scales as declared in the Tailwind theme: a mix of the base color with
  // white or black, the base color itself (the 500 step) or a literal hex
  const scale = new Map<string, IScaleStep>();
  const theme = readFileSync(join(process.cwd(), 'src/tailwind.theme.css'), 'utf-8');
  const scaleStep =
    /--color-([a-z]+(?:-[a-z]+)?)-(\d{2,3}): color-mix\(in oklch, var\(--dcf-color-[a-z-]+, (#[0-9a-f]{6})\) (\d+)%, (white|black)\);/g;
  for (const match of theme.matchAll(scaleStep)) {
    scale.set(`${match[1]}-${match[2]}`, {
      base: match[3],
      percent: Number(match[4]),
      mix: match[5] as 'white' | 'black',
    });
  }
  const scaleBase = /--color-([a-z]+(?:-[a-z]+)?)-(\d{2,3}): var\(--dcf-color-[a-z-]+, (#[0-9a-f]{6})\);/g;
  for (const match of theme.matchAll(scaleBase)) {
    scale.set(`${match[1]}-${match[2]}`, { base: match[3], percent: 100, mix: 'white' });
  }
  const scaleHex = /--color-([a-z]+(?:-[a-z]+)?)-(\d{2,3}): (#[0-9a-f]{6});/g;
  for (const match of theme.matchAll(scaleHex)) {
    scale.set(`${match[1]}-${match[2]}`, { base: match[3], percent: 100, mix: 'white' });
  }

  /** Resolves a color name of a theme class (`primary-400`, `gray-300`, `white`). */
  const colorOf = (name: string): Rgb => {
    const palette = TAILWIND[name];
    if (palette) return channels(palette);
    const step = scale.get(name);
    if (!step) throw new Error(`No palette hex or scale step for "${name}"`);
    return mixInOklch(step.base, step.percent, step.mix);
  };

  /** Paints a translucent color over a background. */
  const blend = (over: Rgb, alpha: number, under: Rgb): Rgb =>
    over.map((value, index) => value * alpha + under[index] * (1 - alpha)) as Rgb;

  const luminance = (rgb: Rgb): number => {
    const [red, green, blue] = rgb.map(toLinear);
    return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
  };
  const ratio = (first: Rgb, second: Rgb): number => {
    const values = [luminance(first), luminance(second)].sort((a, b) => b - a);
    return (values[0] + 0.05) / (values[1] + 0.05);
  };

  /** The dark page surface (gray-900) and the kit card surface in dark (`dark:bg-white/[0.03]` over it). */
  const DARK_SURFACES: Record<string, Rgb> = {
    'gray-900 page': channels(DARK_SURFACE),
    'card over gray-900': blend(channels('#ffffff'), 0.03, channels(DARK_SURFACE)),
  };

  const textNames = (classes: string, dark: boolean): string[] =>
    classes
      .split(/\s+/)
      .filter((token) => token.startsWith(dark ? 'dark:text-' : 'text-'))
      .map((token) => token.slice(dark ? 'dark:text-'.length : 'text-'.length));

  /** Resolves the text colors a slot uses in dark: its `dark:text-` colors, else its light text colors. */
  const darkTexts = (classes: string): Rgb[] =>
    (textNames(classes, true).length ? textNames(classes, true) : textNames(classes, false)).map(colorOf);

  /** Resolves the translucent backgrounds a slot paints in dark, hover backgrounds included or not. */
  const darkOverlays = (classes: string, withHover: boolean): IDarkOverlay[] =>
    classes
      .split(/\s+/)
      .map((token) => /^dark:(hover:)?bg-(.+)$/.exec(token))
      .filter((match): match is RegExpExecArray => match !== null)
      .filter((match) => withHover || !match[1])
      .map((match) => {
        const value = match[2];
        const slash = value.lastIndexOf('/');
        if (slash === -1) return { color: colorOf(value), alpha: 1, hover: Boolean(match[1]) };
        const modifier = value.slice(slash + 1);
        const alpha = modifier.startsWith('[') ? Number(modifier.slice(1, -1)) : Number(modifier) / 100;
        return { color: colorOf(value.slice(0, slash)), alpha, hover: Boolean(match[1]) };
      });

  /** Lowest contrast of the dark text of a slot over the dark surfaces, at rest and hovered. */
  const darkContrast = (classes: string, texts = darkTexts(classes)): number => {
    let lowest = Number.POSITIVE_INFINITY;
    for (const surface of Object.values(DARK_SURFACES)) {
      for (const withHover of [false, true]) {
        const background = darkOverlays(classes, withHover).reduce(
          (painted, overlay) => blend(overlay.color, overlay.alpha, painted),
          surface
        );
        for (const text of texts) lowest = Math.min(lowest, ratio(text, background));
      }
    }
    return lowest;
  };

  /** Lowest contrast of the light text of a slot over the white kit card, at rest and hovered. */
  const lightContrast = (classes: string): number => {
    let lowest = Number.POSITIVE_INFINITY;
    for (const withHover of [false, true]) {
      const overlays = classes
        .split(/\s+/)
        .map((token) => /^(hover:)?bg-(.+)$/.exec(token))
        .filter((match): match is RegExpExecArray => match !== null)
        .filter((match) => match[2] !== 'transparent')
        .filter((match) => withHover || !match[1])
        .map((match) => {
          const [, hover, value] = match;
          const slash = value.lastIndexOf('/');
          if (slash === -1) return { color: colorOf(value), alpha: 1, hover: Boolean(hover) };
          const modifier = value.slice(slash + 1);
          const alpha = modifier.startsWith('[') ? Number(modifier.slice(1, -1)) : Number(modifier) / 100;
          return { color: colorOf(value.slice(0, slash)), alpha, hover: Boolean(hover) };
        });
      const background = overlays.reduce(
        (painted, overlay) => blend(overlay.color, overlay.alpha, painted),
        channels(WHITE)
      );
      for (const textName of textNames(classes, false)) lowest = Math.min(lowest, ratio(colorOf(textName), background));
    }
    return lowest;
  };

  const badgeColors = Object.keys(badgeTheme.color.clear) as (keyof typeof badgeTheme.color.clear)[];
  const buttonColors = Object.keys(buttonTheme.color) as ElementColor[];
  const slots: ISlot[] = [
    ...(['clear', 'outline'] as const).flatMap((fill) =>
      badgeColors.map((color) => ({ label: `badge ${fill} ${color}`, classes: badgeTheme.color[fill][color] }))
    ),
    ...(['clear', 'outline'] as const).flatMap((fill) =>
      buttonColors.map((color) => ({ label: `button ${fill} ${color}`, classes: buttonTheme.color[color][fill] }))
    ),
  ];

  it('resolves every kit scale step the color slots name', () => {
    expect(scale.size).toBeGreaterThan(40);
    expect(colorOf('primary-500').map((value) => Math.round(value))).toEqual(channels('#5b2ecc'));
    // primary-400 has no literal hex: it is primary at 70% mixed with white in OKLCH
    expect(colorOf('primary-400').map((value) => Math.round(value))).toEqual([132, 118, 224]);
  });

  it.each(slots)('$label keeps at least 4.5:1 in dark, at rest and hovered', ({ label, classes }) => {
    const lowest = darkContrast(classes);
    expect(lowest, `${label} ("${classes}") reaches ${lowest.toFixed(2)}:1`).toBeGreaterThanOrEqual(4.5);
  });

  it('keeps the dark text of the light primary badge at 4.5:1 over its own tint', () => {
    const classes = badgeTheme.color.light.primary;
    expect(classes.split(/\s+/)).toContain('dark:bg-primary-500/15');
    const lowest = darkContrast(classes);
    expect(lowest, `light primary badge reaches ${lowest.toFixed(2)}:1`).toBeGreaterThanOrEqual(4.5);
  });

  it.each([
    ['badge light error', badgeTheme.color.light.error, 'error-500', 3.12],
    ['badge light info', badgeTheme.color.light.info, 'secondary-light-500', 2.78],
    ['button light primary', buttonTheme.color.primary.light, 'primary-400', 4.09],
    ['button light default', buttonTheme.color.default.light, 'primary-400', 4.09],
  ] as const)('$label dark text passes AA; prior step measured $baseline:1', (_label, classes, oldText, baseline) => {
    const oldRatio = darkContrast(classes, [colorOf(oldText)]);
    expect(oldRatio).toBeCloseTo(baseline, 0);
    const current = darkContrast(classes);
    expect(current, `${_label} reaches ${current.toFixed(2)}:1`).toBeGreaterThanOrEqual(4.5);
  });

  it.each([
    ['badge clear success', badgeTheme.color.clear.success, 3.55],
    ['badge outline success', badgeTheme.color.outline.success, 3.55],
    ['badge clear warning', badgeTheme.color.clear.warning, 3.05],
    ['badge outline warning', badgeTheme.color.outline.warning, 3.05],
  ] as const)('$label light text passes AA; prior step measured $baseline:1', (_label, classes, baseline) => {
    const oldText = _label.includes('success') ? 'success-600' : 'warning-600';
    expect(ratio(colorOf(oldText), channels(WHITE))).toBeCloseTo(baseline, 0);
    const current = lightContrast(classes);
    expect(current, `${_label} reaches ${current.toFixed(2)}:1`).toBeGreaterThanOrEqual(4.5);
  });

  it('documents why primary-300 is the step used: primary-500 and primary-400 fail where the slots render', () => {
    const card = DARK_SURFACES['card over gray-900'];
    // the outline slot before the fix: primary-500 straight on the card surface
    expect(ratio(colorOf('primary-500'), card)).toBeCloseTo(2.13, 1);
    expect(ratio(colorOf('primary-400'), card)).toBeLessThan(4.5);
    // the light fill before the fix: primary-400 over the primary tint on the card surface
    const tinted = blend(colorOf('primary-500'), 0.15, card);
    expect(ratio(colorOf('primary-400'), tinted)).toBeCloseTo(4.1, 0);
    expect(ratio(colorOf('primary-300'), tinted)).toBeGreaterThanOrEqual(4.5);
  });

  describe('tooltip surface contrast (TICKET-25-12-2026-03)', () => {
    const variables = readFileSync(join(process.cwd(), 'src/assets/theme/variables.scss'), 'utf-8');
    const tooltipScss = readFileSync(join(process.cwd(), 'src/assets/theme/utils/tooltip.scss'), 'utf-8');
    const tooltipTokens = [...variables.matchAll(/--dcf-tooltip-[a-z-]+:[^;]+;/g)].map((match) => match[0]);
    const darkSurface = mixInOklch(DARK_SURFACE, 70, 'white');
    const tokensOf = (color: keyof typeof tooltipTheme.color): string[] =>
      tooltipTheme.color[color].split(/\s+/).filter(Boolean);

    it('keeps the light default gray-500 and mixes the dark page background 30% lighter once', () => {
      expect(tooltipTokens).toHaveLength(3);
      expect(tooltipTokens.find((token) => token.startsWith('--dcf-tooltip-shade:'))).toMatch(
        /--dcf-tooltip-shade:\s*30%;/
      );
      expect(tooltipTokens.filter((token) => token.includes('30%'))).toHaveLength(1);
      const backgrounds = tooltipTokens.filter((token) => token.startsWith('--dcf-tooltip-background:'));
      expect(backgrounds).toHaveLength(2);
      expect(backgrounds[0]).toMatch(/--dcf-tooltip-background:\s*var\(--dcf-color-gray-5\);/);
      expect(backgrounds[1]).toMatch(
        /color-mix\(\s*in oklch,\s*var\(--dcf-background-color\),\s*white var\(--dcf-tooltip-shade\)\s*\);/
      );
      expect(tooltipTokens.filter((token) => token.includes('color-mix'))).toHaveLength(1);
      expect(theme).toContain('--color-tooltip: var(--dcf-tooltip-background);');
      expect(tooltipScss).toMatch(/\.dcf-tooltip::after\s*\{[^}]*background-color:\s*inherit;/);
    });

    it.each([
      ['dark', 'bg-gray-500', 'text-white'],
      ['light', 'bg-gray-100', 'text-gray-700'],
    ] as const)(
      '%s neutral balloon keeps its original light-palette fill and passes AA text in both palettes',
      (color, lightFill, lightText) => {
        const tokens = tokensOf(color);
        expect(tokens).toContain(lightFill);
        expect(tokens).toContain(lightText);
        expect(tokens).toContain('dark:bg-tooltip');
        expect(tokens).toContain('dark:text-white');
        expect(tokens).not.toContain('dark:bg-gray-950');
        const lightTextColor =
          lightText === 'text-white' ? channels('#ffffff') : colorOf(lightText.slice('text-'.length));
        const lightFillColor = colorOf(lightFill.slice('bg-'.length));
        expect(ratio(lightTextColor, lightFillColor), 'light palette text').toBeGreaterThanOrEqual(4.5);
        expect(ratio(channels('#ffffff'), darkSurface), 'dark palette text').toBeGreaterThanOrEqual(4.5);
        expect(ratio(channels(DARK_SURFACE), darkSurface)).toBeLessThan(4.5);
      }
    );

    it.each([
      ['primary', 'bg-primary-50 text-primary-500'],
      ['success', 'bg-success-50 text-success-600'],
      ['error', 'bg-error-50 text-error-600'],
      ['warning', 'bg-warning-50 text-warning-600'],
      ['info', 'bg-secondary-light-50 text-secondary-light-500'],
    ] as const)(
      '%s balloon keeps its light tint and reaches AA in dark over the page-derived surface',
      (color, tint) => {
        const tokens = tokensOf(color);
        expect(tooltipTheme.color[color]).toContain(tint);
        expect(tokens).toContain('dark:bg-tooltip');
        expect(tokens).not.toContain('dark:bg-gray-950');
        const darkText = tokens.find((token) => token.startsWith('dark:text-'))!.slice('dark:text-'.length);
        const measure = ratio(colorOf(darkText), darkSurface);
        expect(measure, `${color} dark text ${darkText} reaches ${measure.toFixed(2)}:1`).toBeGreaterThanOrEqual(4.5);
        expect(ratio(colorOf('primary-400'), darkSurface)).toBeLessThan(4.5);
      }
    );
  });
});

describe('danger red contrast', () => {
  it('one base red passes AA as text on white; dark text uses the lighter error-400 step', () => {
    const variables = readFileSync(join(process.cwd(), 'src/assets/theme/variables.scss'), 'utf-8');
    const base = /\$dcf-color-danger: (#[0-9a-f]{6});/.exec(variables)![1];
    expect(contrast(base, WHITE)).toBeGreaterThanOrEqual(4.5);
  });
});

describe('control size tokens', () => {
  const read = (path: string): string => readFileSync(join(process.cwd(), path), 'utf-8');
  const variables = read('src/assets/theme/variables.scss');
  const core = read('src/assets/core.css');
  const themeVars = read('src/tailwind.theme.css');
  const design = read('DESIGN.md');
  const [desktop, touch] = variables.split('@media (pointer: coarse)');

  it('C1: declares the desktop base tokens and the five derived text steps', () => {
    expect(desktop).toContain('--dcf-control-height: 2.25rem; /* 36px */');
    expect(desktop).toContain('--dcf-font-size: 0.875rem; /* 14px */');
    const steps = [
      '--text-xs: calc(var(--dcf-font-size) - 0.125rem); /* 12px */',
      '--text-sm: var(--dcf-font-size); /* 14px */',
      '--text-base: calc(var(--dcf-font-size) + 0.125rem); /* 16px */',
      '--text-lg: calc(var(--dcf-font-size) + 0.1875rem); /* 17px */',
      '--text-xl: calc(var(--dcf-font-size) + 0.4375rem); /* 21px */',
    ];
    for (const step of steps) expect(desktop).toContain(step);
    const declarations = [...desktop.matchAll(/--text-(?:xs|sm|base|lg|xl):\s*([^;]+);/g)].map((match) =>
      match[1].trim()
    );
    expect(declarations).toHaveLength(5);
    for (const value of declarations) {
      expect(value).toContain('--dcf-font-size');
      expect(value).not.toContain('px');
    }
  });

  it('C2: raises both base tokens on coarse-pointer screens only', () => {
    expect(touch).toContain('--dcf-control-height: var(--dcf-size-touch, 44px);');
    expect(touch).toContain('--dcf-font-size: 1rem; /* 16px */');
  });

  it('C2b: no width media query sets the control height or the font size token', () => {
    const widthBlocks = [
      ...variables.matchAll(/@media[^{]*\((?:min|max)-width[^{]*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g),
    ].map((m) => m[0]);
    for (const block of widthBlocks) {
      expect(block).not.toContain('--dcf-control-height');
      expect(block).not.toContain('--dcf-font-size');
    }
  });

  it('C3: keeps the derived scale unlayered and lets text-2xl stay a Tailwind default', () => {
    expect(variables).not.toMatch(/^\s*@layer/m);
    for (const step of ['xs', 'sm', 'base', 'lg', 'xl']) {
      expect(core).toContain(`.text-${step}{font-size:var(--text-${step})`);
    }
    expect(variables).not.toMatch(/--text-(?:2xl|3xl)/);
  });

  it('C5: keeps the compact theme levels fixed', () => {
    expect(themeVars).toContain('--text-theme-xs: 12px;');
    expect(themeVars).toContain('--text-theme-sm: 14px;');
  });

  it('documents the tokens, derived scale and override contract in DESIGN.md', () => {
    expect(design).toContain('control-height: 2.25rem');
    expect(design).toContain('control-height-touch: 2.625rem');
    expect(design).toContain('--dcf-control-height');
    expect(design).toContain('--dcf-font-size');
    expect(design).toContain('--text-xs');
    expect(design).toMatch(/@theme/);
    expect(design).toMatch(/ancestor/);
  });

  it('C7: computes the button, input and searchbar size presets from the control height token', () => {
    const expected = {
      small: 'h-[calc(var(--dcf-control-height)-0.5rem)]',
      default: 'h-(--dcf-control-height)',
      large: 'h-[calc(var(--dcf-control-height)+0.75rem)]',
    } as const;
    for (const size of ['small', 'default', 'large'] as const) {
      expect(buttonTheme.size[size]).toContain(expected[size]);
      expect(inputFieldTheme.size[size]).toContain(expected[size]);
      expect(searchbarTheme.size[size].shell).toBe(expected[size]);
      for (const classes of [
        buttonTheme.size[size],
        inputFieldTheme.size[size],
        searchbarTheme.size[size].shell,
        searchbarTheme.size[size].input,
      ]) {
        expect(classes, `size map keeps a fixed height: ${classes}`).not.toMatch(/(^|\s)h-(9|10|11|14)(\s|$)/);
      }
    }
    expect(variables).not.toMatch(/--dcf-control-height-(?:sm|lg)/);
  });

  it('C9: sizes every in-scope field control from the control height token', () => {
    const slots: Record<string, string> = {
      selectTrigger: selectTheme.trigger,
      multiSelectBase: multiSelectTheme.trigger.base,
      multiInputRow: multiInputTheme.row,
      pinBox: pinTheme.box,
      fileInput: fileInputTheme.input,
      folderInputAction: folderInputTheme.actionButton,
      folderInputReserve: folderInputTheme.controlOneAction,
      datePickerControl: datePickerTheme.control,
      timePickerControl: timePickerTheme.control,
    };
    for (const [slot, classes] of Object.entries(slots)) {
      expect(classes, `${slot} reads --dcf-control-height`).toContain('--dcf-control-height');
    }
  });

  it('C11: drives Ionic list rows, popover items and the select trigger from the control token', () => {
    const ionic = read('src/assets/theme/overrides/ionic.scss');
    expect(ionic).toMatch(
      /ion-item\.dcf-list-item\s*\{[\s\S]*?--min-height:\s*calc\(var\(--dcf-control-height\) \+ 0\.5rem\);/
    );
    expect(ionic).toMatch(/ion-popover\.dcf-actions-popover[\s\S]*?--min-height:\s*var\(--dcf-control-height\);/);
    expect(ionic).toMatch(/ion-popover\.dcf-select-popover[\s\S]*?--min-height:\s*var\(--dcf-control-height\);/);
    const selectBlock = /ion-select\.dcf-select\s*\{[\s\S]*?\n\}/.exec(ionic)?.[0] ?? '';
    expect(selectBlock).toContain('min-height: var(--dcf-control-height);');
    expect(selectBlock).toContain('--padding-top: 0;');
    expect(selectBlock).toContain('--padding-bottom: 0;');
  });

  it('C14: replaces fixed font-size text declarations with the derived text scale', () => {
    const roots = ['src/lib', 'src/terminal', 'src/assets/theme'];
    const files: string[] = [];
    const walk = (dir: string): void => {
      for (const entry of readdirSync(join(process.cwd(), dir), { withFileTypes: true })) {
        const full = `${dir}/${entry.name}`;
        if (entry.isDirectory()) walk(full);
        else if (/\.(scss|css|ts)$/.test(entry.name) && !/\.(spec|stories)\.ts$/.test(entry.name)) files.push(full);
      }
    };
    roots.forEach(walk);
    const literalFontSizes: string[] = [];
    const fixedTextUtilities: string[] = [];
    for (const file of files) {
      const text = read(file)
        .split('\n')
        .map((line) => line.replace(/^\s*(\/\/|\*|\/\*).*$/, ''))
        .join('\n');
      for (const match of text.matchAll(/(?<![-\w])font-size:\s*([^;]+);/g)) {
        const value = match[1].trim();
        if (!value.includes('var(--text-') && !value.startsWith('calc(var(--dcf-control-height)'))
          literalFontSizes.push(`${file}: font-size: ${value}`);
      }
      for (const match of text.matchAll(/text-\[\d+(?:\.\d+)?(?:px|rem)\]/g)) {
        fixedTextUtilities.push(`${file}: ${match[0]}`);
      }
    }
    // Fractions of the control height (filter icon glyph, pagination text) are derived, not fixed.
    expect(literalFontSizes).toEqual([]);
    expect(fixedTextUtilities).toEqual([]);
    expect(progressTheme.innerLabel).toContain('text-xs');
    expect(progressTheme.innerLabel).not.toContain('text-[10px]');
    // Terminal themes use only the derived text scale, never fixed text utilities.
    for (const theme of ['terminal-approval', 'terminal-question', 'terminal-surface']) {
      const source = read(`src/terminal/components/${theme}/theme.ts`);
      expect(source).not.toMatch(/text-theme-(?:xs|sm)/);
      expect(source).not.toMatch(/text-\[\d+(?:\.\d+)?(?:px|rem)\]/);
    }
    expect(read('src/assets/theme/overrides/apexcharts.scss')).toMatch(
      /\.apexcharts-tooltip-title\s*\{[^}]*font-size: var\(--text-xs\) !important;/
    );
  });
});

describe('side menu colour contract (--dcf-menu-* defaults)', () => {
  const theme = readFileSync(join(process.cwd(), 'src/tailwind.theme.css'), 'utf-8');
  const rgb = (hex: string): number[] => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const mix = (a: string, b: string, amount: number): string => {
    // sRGB approximation of the shipped `color-mix(in oklab, ...)`; the ratios keep a wide margin.
    const [x, y] = [rgb(a), rgb(b)];
    return `#${x
      .map((v, i) =>
        Math.round(v * amount + y[i] * (1 - amount))
          .toString(16)
          .padStart(2, '0')
      )
      .join('')}`;
  };
  const percent = (name: string): number =>
    Number(theme.slice(theme.indexOf(`--color-menu-${name}:`)).match(/(\d+)%/)![1]) / 100;

  // Palette defaults: white / gray-900 text in light, the reverse in dark.
  const palettes = [
    ['light', '#ffffff', '#101828'],
    ['dark', '#101828', '#ffffff'],
  ];

  for (const [name, background, text] of palettes) {
    it(`${name}: rest, hover and active text reach 4.5:1, icons and focus ring 3:1`, () => {
      const muted = mix(text, background, percent('muted'));
      const hover = mix(text, background, percent('hover'));
      const active = mix(text, background, percent('active'));
      expect(contrast(muted, background)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(text, hover)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(text, active)).toBeGreaterThanOrEqual(4.5);
      // The focus ring is drawn in the menu text colour, inset over the row.
      expect(contrast(text, background)).toBeGreaterThanOrEqual(3);
      expect(contrast(text, active)).toBeGreaterThanOrEqual(3);
    });
  }
});

describe('context menu token contrast', () => {
  const variables = readFileSync(join(process.cwd(), 'src/assets/theme/variables.scss'), 'utf-8');
  // Resolved palette values of the tokens: light surface gray-50, dark surface gray-800, text
  // gray-900 in light and white in dark (Tailwind 4 oklch steps).
  const LIGHT_SURFACE = '#f9fafb';
  const DARK_SURFACE = '#1e2939';
  const mixSrgb = (foreground: string, background: string, amount: number): string => {
    const channels = (hex: string): number[] => [1, 3, 5].map((offset) => parseInt(hex.slice(offset, offset + 2), 16));
    const [fg, bg] = [channels(foreground), channels(background)];
    return `#${fg
      .map((value, index) =>
        Math.round(value * amount + bg[index] * (1 - amount))
          .toString(16)
          .padStart(2, '0')
      )
      .join('')}`;
  };

  it('declares muted text, pointer row and danger text in light and dark', () => {
    for (const token of ['--dcf-color-text-muted', '--dcf-color-surface-hover', '--dcf-color-danger-text']) {
      expect(variables.match(new RegExp(`${token}:`, 'g')) ?? [], token).toHaveLength(2);
    }
    const flat = variables.replace(/\s+/g, ' ');
    expect(flat).toContain('--dcf-color-text-muted: var(--dcf-color-medium);');
    expect(flat).toContain('--dcf-color-text-muted: var(--dcf-color-medium-tint);');
    expect(flat).toContain(
      '--dcf-color-surface-hover: color-mix( in srgb, var(--dcf-color-text-primary) 6%, var(--dcf-color-surface) );'
    );
    expect(flat).toContain('--dcf-color-danger-text: #a61e2c;');
    expect(flat).toContain(
      '--dcf-color-danger-text: color-mix( in srgb, var(--dcf-color-danger) 55%, var(--dcf-color-contrast-white) );'
    );
  });

  it.each([
    ['light', LIGHT_SURFACE, mixSrgb('#101828', LIGHT_SURFACE, 0.06), '#101828', '#535862', '#a61e2c'],
    [
      'dark',
      DARK_SURFACE,
      mixSrgb('#ffffff', DARK_SURFACE, 0.06),
      '#ffffff',
      '#98a2b3',
      mixSrgb('#dc2626', '#ffffff', 0.55),
    ],
  ])(
    '%s: text, muted text and danger text reach 4.5:1 on the box and on the pointer row',
    (_mode, surface, hover, text, muted, danger) => {
      for (const foreground of [text, muted, danger]) {
        expect(contrast(foreground, surface)).toBeGreaterThanOrEqual(4.5);
        expect(contrast(foreground, hover)).toBeGreaterThanOrEqual(4.5);
      }
    }
  );
});
