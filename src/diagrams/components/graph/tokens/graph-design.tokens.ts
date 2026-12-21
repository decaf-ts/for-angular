/**
 * @module for-angular/graph/tokens/graph-design
 * @summary Framework-agnostic design tokens for the graph editor UI.
 * @description Defines the spacing, typography, accent, border, density, motion,
 * and focus scales plus the CSS custom-property names that back them, exposed as
 * a frozen value object and an Angular injection token. Typography sizes and
 * control heights are desktop reference values: the CSS custom properties alias
 * the library `--text-*` and `--dcf-control-height` tokens so overrides and the
 * narrow/touch media query apply. Because a custom property holding `var()`
 * resolves where it is declared, every graph component scope re-declares those
 * aliases from the library tokens, so a scoped `--dcf-control-height` /
 * `--text-*` override on an ancestor reaches the graph (a direct ancestor
 * `--gx-*` sizing/typography override is superseded inside a graph host).
 */
import { InjectionToken } from '@angular/core';

/** Spacing scale tokens. */
export interface GraphSpacingTokens {
  /** Half-step unit in pixels. */
  readonly halfStep: number;
  /** Full spacing scale in pixels. */
  readonly scale: readonly number[];
  /** Vertical rhythm between sections in pixels. */
  readonly sectionRhythm: number;
  /** Control padding in pixels. */
  readonly controlPadding: number;
}

/** Typography size, line-height, and weight tokens. */
export interface GraphTypographyTokens {
  /** Small body font size in desktop reference pixels (`--gx-font-size-body-sm` → `--text-sm`). */
  readonly bodySmall: number;
  /** Body font size in desktop reference pixels (`--gx-font-size-body` → `--text-base`). */
  readonly body: number;
  /** Label font size in desktop reference pixels (`--gx-font-size-label` → `--text-xs`). */
  readonly label: number;
  /** Small body line height multiplier. */
  readonly lineHeightBodySmall: number;
  /** Body line height multiplier. */
  readonly lineHeightBody: number;
  /** Label line height multiplier. */
  readonly lineHeightLabel: number;
  /** Regular font weight. */
  readonly weightRegular: number;
  /** Medium font weight. */
  readonly weightMedium: number;
  /** Semibold font weight. */
  readonly weightSemibold: number;
  /** Bold font weight. */
  readonly weightBold: number;
  /** Label letter-spacing value. */
  readonly labelLetterSpacing: string;
}

/** Accent colour tokens. */
export interface GraphAccentTokens {
  /** Primary accent colour. */
  readonly primary: string;
  /** Strong accent colour. */
  readonly strong: string;
  /** Contrast colour used on the accent. */
  readonly contrast: string;
  /** Lifted accent colour for always-dark surfaces in both palettes. */
  readonly lifted: string;
}

/** Border width and radius tokens. */
export interface GraphBorderTokens {
  /** Standard border width in pixels. */
  readonly width: number;
  /** Strong border width in pixels. */
  readonly widthStrong: number;
  /** Small radius in pixels. */
  readonly radiusSmall: number;
  /** Medium radius in pixels. */
  readonly radiusMedium: number;
  /** Large radius in pixels. */
  readonly radiusLarge: number;
  /** Extra-large radius in pixels. */
  readonly radiusExtraLarge: number;
  /** Pill radius in pixels. */
  readonly radiusPill: number;
}

/** Control-density tokens. */
export interface GraphDensityTokens {
  /**
   * Compact control height in desktop reference pixels (`--gx-control-height` per host:
   * `var(--gx-density-control-height, var(--dcf-control-height))`, 36px desktop / 44px narrow).
   */
  readonly compactControlHeight: number;
  /**
   * Comfortable control height in desktop reference pixels (`--gx-control-height-lg`,
   * `calc(var(--dcf-control-height) + 0.75rem)`, 48px / 56px).
   */
  readonly comfortableControlHeight: number;
  /** Minimum touch-target size in pixels. */
  readonly touchTarget: number;
}

/** Motion duration and easing tokens. */
export interface GraphMotionTokens {
  /** Fast transition duration in milliseconds. */
  readonly fastMs: number;
  /** Base transition duration in milliseconds. */
  readonly baseMs: number;
  /** Standard easing curve. */
  readonly easing: string;
  /** Media query that requests reduced motion. */
  readonly reducedMotionQuery: string;
}

/** Focus-ring tokens. */
export interface GraphFocusTokens {
  /** Focus-ring width in pixels. */
  readonly ringWidth: number;
  /** Focus-ring offset in pixels. */
  readonly ringOffset: number;
  /** Minimum touch-target size in pixels. */
  readonly minTouchTarget: number;
  /** Text-field focus glow width (box-shadow spread) in pixels. */
  readonly fieldGlowWidth: number;
  /** Text-field focus glow colour: the focus colour at 20% over the field surface. */
  readonly fieldGlowColor: string;
}

/** Complete graph design-token set. */
export interface GraphDesignTokens {
  /** Spacing tokens. */
  readonly spacing: GraphSpacingTokens;
  /** Typography tokens. */
  readonly typography: GraphTypographyTokens;
  /** Accent tokens. */
  readonly accent: GraphAccentTokens;
  /** Border tokens. */
  readonly borders: GraphBorderTokens;
  /** Density tokens. */
  readonly density: GraphDensityTokens;
  /** Motion tokens. */
  readonly motion: GraphMotionTokens;
  /** Focus tokens. */
  readonly focus: GraphFocusTokens;
  /** CSS custom-property names for each token. */
  readonly cssVariables: Readonly<Record<string, string>>;
}

/** Frozen default token values. */
export const GRAPH_DESIGN_TOKEN_VALUES: GraphDesignTokens = Object.freeze({
  spacing: Object.freeze({
    halfStep: 4,
    scale: Object.freeze([4, 8, 12, 16, 24, 32, 40, 48, 64]),
    sectionRhythm: 24,
    controlPadding: 12,
  }),
  typography: Object.freeze({
    bodySmall: 14,
    body: 16,
    label: 12,
    lineHeightBodySmall: 1.45,
    lineHeightBody: 1.5,
    lineHeightLabel: 1.2,
    weightRegular: 400,
    weightMedium: 500,
    weightSemibold: 600,
    weightBold: 700,
    labelLetterSpacing: '0.08em',
  }),
  accent: Object.freeze({
    primary: '#5b2ecc',
    strong: '#4c25b8',
    contrast: '#ffffff',
    lifted: '#a78bfa',
  }),
  borders: Object.freeze({
    width: 1,
    widthStrong: 1.5,
    radiusSmall: 8,
    radiusMedium: 12,
    radiusLarge: 16,
    radiusExtraLarge: 20,
    radiusPill: 999,
  }),
  density: Object.freeze({
    compactControlHeight: 36,
    comfortableControlHeight: 48,
    touchTarget: 44,
  }),
  motion: Object.freeze({
    fastMs: 120,
    baseMs: 160,
    easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
    reducedMotionQuery: '(prefers-reduced-motion: reduce)',
  }),
  focus: Object.freeze({
    ringWidth: 2,
    ringOffset: 2,
    minTouchTarget: 44,
    fieldGlowWidth: 3,
    fieldGlowColor: 'color-mix(in srgb, var(--gx-focus-ring-color) 20%, transparent)',
  }),
  cssVariables: Object.freeze({
    spaceHalfStep: '--gx-space-1',
    space2: '--gx-space-2',
    space3: '--gx-space-3',
    space4: '--gx-space-4',
    sectionRhythm: '--gx-rhythm-section',
    controlPaddingX: '--gx-control-padding-x',
    fontSans: '--gx-font-sans',
    fontMono: '--gx-font-mono',
    fontSizeBodySmall: '--gx-font-size-body-sm',
    fontSizeBody: '--gx-font-size-body',
    fontSizeLabel: '--gx-font-size-label',
    accent: '--gx-accent',
    accentStrong: '--gx-accent-strong',
    accentContrast: '--gx-accent-contrast',
    accentLifted: '--gx-accent-lifted',
    borderWidth: '--gx-border-width',
    borderColor: '--gx-border-color',
    borderSurface: '--gx-border-surface',
    radiusSmall: '--gx-radius-sm',
    radiusMedium: '--gx-radius-md',
    radiusLarge: '--gx-radius-lg',
    radiusPill: '--gx-radius-pill',
    controlHeight: '--gx-control-height',
    touchTarget: '--gx-touch-target',
    motionFast: '--gx-motion-fast',
    motionBase: '--gx-motion-base',
    easing: '--gx-easing-standard',
    focusRingWidth: '--gx-focus-ring-width',
    focusRingOffset: '--gx-focus-ring-offset',
    focusRingColor: '--gx-focus-ring-color',
    focusFieldGlowWidth: '--gx-focus-field-glow-width',
    focusFieldGlowColor: '--gx-focus-field-glow-color',
  }),
});

/** Angular injection token backing the graph design tokens. */
export const GRAPH_DESIGN_TOKENS = new InjectionToken<GraphDesignTokens>('GRAPH_DESIGN_TOKENS', {
  providedIn: 'root',
  factory: () => GRAPH_DESIGN_TOKEN_VALUES,
});
