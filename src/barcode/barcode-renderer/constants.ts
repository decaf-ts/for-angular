/**
 * @module barcode/barcode-renderer/constants
 * @description Constants and validation allowlists for barcode rendering.
 * @memberOf module:barcode/barcode-renderer
 */

/**
 * Supported barcode symbologies.
 * @memberOf module:barcode/barcode-renderer/constants
 */
export const BarcodeTypes = {
  gs1datamatrix: 'gs1datamatrix',
  datamatrix: 'datamatrix',
  qrcode: 'qrcode',
} as const;

/**
 * Default rendering options shared by the supported symbologies. The renderer
 * always retains a white background and at least one unit of padding per side.
 * @memberOf module:barcode/barcode-renderer/constants
 */
export const DEFAULT_BARCODE_OPTIONS = {
  text: '',
  includeBarcodeText: true,
  scale: 4,
  textxalign: 'center',
  textyalign: 'center',
  backgroundcolor: 'ffffff',
  paddingwidth: 4,
  paddingheight: 4,
} as const;

/**
 * Minimum quiet-zone padding accepted on each barcode side.
 * @internal
 * @memberOf module:barcode/barcode-renderer/constants
 */
export const MIN_BARCODE_PADDING = 1;

function readOnlySet<T extends string>(values: readonly T[]): ReadonlySet<T> {
  const set = new Set(values);
  const readOnly = new Proxy(set, {
    get(target, property) {
      if (property === 'add' || property === 'delete' || property === 'clear') {
        return () => {
          throw new TypeError('Cannot modify a read-only set.');
        };
      }
      if (property === 'forEach') {
        return (callback: (value: T, valueAgain: T, collection: ReadonlySet<T>) => void, thisArg?: unknown) =>
          target.forEach((value) => callback.call(thisArg, value, value, readOnly));
      }
      const value = Reflect.get(target, property, target);
      return typeof value === 'function' ? value.bind(target) : value;
    },
  });
  return Object.freeze(readOnly);
}

/**
 * Padding options that can override the default quiet zone.
 * @internal
 * @memberOf module:barcode/barcode-renderer/constants
 */
export const BARCODE_PADDING_OPTIONS = readOnlySet([
  'padding',
  'paddingwidth',
  'paddingheight',
  'paddingtop',
  'paddingleft',
  'paddingright',
  'paddingbottom',
]);

/**
 * SVG element names permitted in validated barcode output.
 *
 * Barcode rendering only needs vector shapes, so any element outside this set
 * (including `script`, `foreignObject`, `image`, and `a`) is rejected.
 *
 * @internal
 * @memberOf module:barcode/barcode-renderer/constants
 */
export const ALLOWED_BARCODE_SVG_ELEMENTS: ReadonlySet<string> = readOnlySet([
  'svg',
  'defs',
  'clippath',
  'rect',
  'path',
]);

/**
 * SVG attribute names permitted in validated barcode output.
 *
 * Presentation attributes are allowlisted explicitly; event handlers, `style`,
 * `href`, and `xlink:href` are intentionally absent so they can never reach
 * markup bound through `[innerHTML]`.
 *
 * @internal
 * @memberOf module:barcode/barcode-renderer/constants
 */
export const ALLOWED_BARCODE_SVG_ATTRIBUTES: ReadonlySet<string> = readOnlySet([
  'viewbox',
  'xmlns',
  'width',
  'height',
  'fill',
  'd',
  'fill-rule',
  'stroke',
  'stroke-width',
  'stroke-linecap',
  'stroke-linejoin',
  'transform',
  'clip-path',
  'clip-rule',
  'id',
  'opacity',
]);

/**
 * Cheap shape pre-check: matches markup whose entire content is a single
 * `<svg>` root element.
 *
 * This is not the security boundary; it rejects obviously malformed input
 * before {@link validateBarcodeSvg} parses the markup into a DOM tree.
 *
 * @internal
 * @memberOf module:barcode/barcode-renderer/constants
 */
export const BARCODE_SVG_ROOT_PATTERN = /^<svg[\s\S]*<\/svg>$/;
/**
 * The SVG namespace every validated element must belong to.
 * @internal
 * @memberOf module:barcode/barcode-renderer/constants
 */
export const SVG_NAMESPACE = 'http://www.w3.org/2000/svg';
/**
 * Matches a `javascript:`, `vbscript:`, or `data:` scheme URI in an attribute
 * value.
 *
 * {@link validateBarcodeSvg} tests the DOM-parsed attribute values, so
 * entity-encoded schemes are inspected after decoding.
 *
 * @internal
 * @memberOf module:barcode/barcode-renderer/constants
 */
export const BARCODE_SCHEME_URI_PATTERN = /(?:javascript|vbscript|data)\s*:/i;

/**
 * Rendering options validated as finite numbers (or numeric strings).
 * @internal
 * @memberOf module:barcode/barcode-renderer/constants
 */
export const NUMERIC_BARCODE_OPTIONS = readOnlySet([
  'scale',
  'scaleX',
  'scaleY',
  'height',
  'width',
  'padding',
  'paddingwidth',
  'paddingheight',
  'paddingtop',
  'paddingleft',
  'paddingright',
  'paddingbottom',
  'textsize',
  'textgaps',
  'textxoffset',
  'textyoffset',
  'borderwidth',
  'borderleft',
  'borderright',
  'bordertop',
  'borderbottom',
  'addontextxoffset',
  'addontextyoffset',
  'addontextsize',
  'guardwidth',
  'guardheight',
  'guardleftpos',
  'guardrightpos',
  'guardleftypos',
  'guardrightypos',
  'inkspread',
  'inkspreadh',
  'inkspreadv',
  'sizelimit',
]);

/**
 * Rendering options validated as booleans.
 * @internal
 * @memberOf module:barcode/barcode-renderer/constants
 */
export const BOOLEAN_BARCODE_OPTIONS = readOnlySet([
  'includeBarcodeText',
  'includecheck',
  'includecheckintext',
  'includetext',
  'parse',
  'parsefnc',
  'dotty',
  'binarytext',
  'showborder',
  'guardwhitespace',
  'monochrome',
]);

/**
 * Rendering options validated as hexadecimal colours.
 * @internal
 * @memberOf module:barcode/barcode-renderer/constants
 */
export const COLOR_BARCODE_OPTIONS = readOnlySet(['backgroundcolor', 'barcolor', 'textcolor', 'bordercolor']);

/**
 * Rendering options restricted to a fixed set of values, keyed by option name.
 * @internal
 * @memberOf module:barcode/barcode-renderer/constants
 */
export const ENUM_BARCODE_OPTIONS = {
  textxalign: ['offleft', 'left', 'center', 'right', 'offright', 'justify'],
  textyalign: ['below', 'center', 'above'],
  rotate: ['N', 'R', 'L', 'I'],
} as const satisfies Record<string, readonly string[]>;

/**
 * Rendering options validated as font names.
 * @internal
 * @memberOf module:barcode/barcode-renderer/constants
 */
export const FONT_BARCODE_OPTIONS = readOnlySet(['textfont', 'addontextfont']);
/**
 * Rendering options validated as bounded plain text.
 * @internal
 * @memberOf module:barcode/barcode-renderer/constants
 */
export const TEXT_BARCODE_OPTIONS = readOnlySet(['alttext']);

/**
 * Matches a plain decimal number, optionally negative and fractional.
 * @internal
 * @memberOf module:barcode/barcode-renderer/constants
 */
export const BARCODE_NUMBER_PATTERN = /^-?\d+(?:\.\d+)?$/;
/**
 * Matches a three-, six-, or eight-digit hexadecimal colour with an optional
 * leading `#`.
 * @internal
 * @memberOf module:barcode/barcode-renderer/constants
 */
export const BARCODE_COLOR_PATTERN = /^#?(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;
/**
 * Matches a short font name made of letters, digits, spaces, and a few safe
 * punctuation characters.
 * @internal
 * @memberOf module:barcode/barcode-renderer/constants
 */
export const BARCODE_FONT_PATTERN = /^[A-Za-z0-9 _.,+-]{1,64}$/;
/**
 * Matches bounded text that contains no angle brackets.
 * @internal
 * @memberOf module:barcode/barcode-renderer/constants
 */
export const BARCODE_TEXT_PATTERN = /^[^<>]{0,1024}$/;
/**
 * Maximum accepted payload length for {@link renderBarcodeSvg}; covers the
 * largest supported symbologies while bounding per-render work.
 * @internal
 * @memberOf module:barcode/barcode-renderer/constants
 */
export const MAX_BARCODE_TEXT_LENGTH = 4096;
/**
 * Default inclusive range for numeric rendering options.
 * @internal
 * @memberOf module:barcode/barcode-renderer/constants
 */
export const DEFAULT_BARCODE_NUMERIC_RANGE: readonly [number, number] = [-10000, 10000];
/**
 * Per-option inclusive ranges that keep rendering work bounded.
 * @internal
 * @memberOf module:barcode/barcode-renderer/constants
 */
export const BARCODE_NUMERIC_RANGES: Record<string, readonly [number, number]> = {
  scale: [0.01, 100],
  scaleX: [0.01, 100],
  scaleY: [0.01, 100],
  height: [1, 10000],
  width: [1, 10000],
  textsize: [0, 1000],
  addontextsize: [0, 1000],
  padding: [0, 1000],
  paddingwidth: [0, 1000],
  paddingheight: [0, 1000],
  paddingtop: [0, 1000],
  paddingleft: [0, 1000],
  paddingright: [0, 1000],
  paddingbottom: [0, 1000],
  borderwidth: [0, 1000],
  borderleft: [0, 1000],
  borderright: [0, 1000],
  bordertop: [0, 1000],
  borderbottom: [0, 1000],
};

/**
 * Accepted CSS dimension shape for {@link createBarcodeContainer}: up to five
 * digits with an optional `px` suffix, so no arbitrary CSS can reach the
 * container's `style` attribute.
 *
 * @internal
 * @memberOf module:barcode/barcode-renderer/constants
 */
export const BARCODE_DIMENSION_PATTERN = /^\d{1,5}(px)?$/;
