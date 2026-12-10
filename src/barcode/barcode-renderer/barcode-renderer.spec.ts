import BwipJs from '@bwip-js/browser';
import { ValidationError } from '@decaf-ts/db-decorators';
import { vi } from 'vitest';
import type { MockInstance } from 'vitest';
import { createBarcodeContainer, renderBarcodeSvg, validateBarcodeSvg } from './barcode-renderer';
import {
  ALLOWED_BARCODE_SVG_ATTRIBUTES,
  ALLOWED_BARCODE_SVG_ELEMENTS,
  BOOLEAN_BARCODE_OPTIONS,
  COLOR_BARCODE_OPTIONS,
  FONT_BARCODE_OPTIONS,
  NUMERIC_BARCODE_OPTIONS,
  TEXT_BARCODE_OPTIONS,
  BarcodeTypes,
} from './constants';
import type { BarcodeType } from './types';
import * as publicApi from '../public-api';

const GS1_PAYLOAD = '(01)09501101530003(17)261231';
const PLAIN_PAYLOAD = 'https://example.test/barcode?batch=42';

const SYMBOLOGIES: BarcodeType[] = [BarcodeTypes.gs1datamatrix, BarcodeTypes.datamatrix, BarcodeTypes.qrcode];

const ALLOWED_SVG_ELEMENTS = new Set(['svg', 'defs', 'clippath', 'rect', 'path']);
const ALLOWED_SVG_ATTRIBUTES = new Set([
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
const SVG_NAMESPACE = 'http://www.w3.org/2000/svg';
const XMLNS_NAMESPACE = 'http://www.w3.org/2000/xmlns/';
const SVG_SCHEME_URI_PATTERN = /(?:javascript|vbscript|data)\s*:/i;
const SVG_TAG_PATTERN = /<\/?([a-zA-Z][\w:.-]*)/g;
const SVG_ATTRIBUTE_PATTERN = /\s([a-zA-Z_:][\w:.-]*)\s*=/g;

/**
 * Bypasses reported by the SAA-1501 security gate against the regex-based
 * validator. They target the HTML parser's view of the markup rather than the
 * textual token stream, so only a parsed-DOM oracle can prove they never reach
 * the sink.
 */
const PARSER_DIFFERENTIAL_POCS = [
  '<svg><path d="M0 0"onmouseover="alert(document.domain)"/></svg>',
  "<svg><path d='M0 0'onmouseover='alert(1)'/></svg>",
  '<svg><path d="M0 0"href="https://attacker.example/"/></svg>',
  '<svg><path d="M0 0"href="&#106;avascript:alert(document.domain)"/></svg>',
  '<svg><path d="&#106;avascript:alert(document.domain)"/></svg>',
  '<svg><path d="&#100;ata:text/html;base64,PHNjcmlwdD5hbGVydCgxKTwvc2NyaXB0Pg=="/></svg>',
  '<svg></svg><svg></svg>',
  '<svg></svg>alert(1)<svg></svg>',
];

/** Payload fuzz corpus built from the SAA-1501 parser-differential constructs. */
const PARSER_DIFFERENTIAL_PAYLOADS = [
  '<svg><path d="M0 0"onmouseover="alert(1)"/></svg>',
  '"><svg><path d="M0 0"onmouseover="alert(1)"/></svg>',
  "' onload='alert(1)",
  'M0 0"onmouseover="alert(1)',
  '&#106;avascript:alert(document.domain)',
  '<svg></svg><svg></svg>',
  '<svg></svg>alert(1)<svg></svg>',
];

/** Option overrides that attempt the same constructs through encoder options. */
const PARSER_DIFFERENTIAL_OPTIONS: Array<Record<string, unknown>> = [
  { alttext: '"><path d="M0 0"onmouseover="alert(1)"/>' },
  { backgroundcolor: '"><path onmouseover="alert(1)"/>' },
  { textfont: "Arial' onload='alert(1)" },
  { barcolor: '&#106;avascript:alert(1)' },
  { rotate: 'N"><path onmouseover="alert(1)"/>' },
  { textxalign: 'center"onmouseover="alert(1)' },
];

const MALICIOUS_PAYLOADS = [
  '<script>alert(1)</script>',
  '"><script>alert(1)</script>',
  'onload=alert(1)',
  'javascript:alert(1)',
  'vbscript:msgbox(1)',
  'data:text/html;base64,PHNjcmlwdD5hbGVydCgxKTwvc2NyaXB0Pg==',
  '"double quotes"',
  "'single quotes'",
  'left < angle',
  'right > angle',
  'MiXeD<ScRiPt>CaSe</ScRiPt>',
  '<img src=x onerror=alert(1)>',
];

const MALICIOUS_OPTION_VALUES = [
  { backgroundcolor: '#ffffff" onload="alert(1)' },
  { backgroundcolor: 'javascript:alert(1)' },
  { backgroundcolor: '<script>alert(1)</script>' },
  { barcolor: '#ff0000" onload="alert(1)' },
  { barcolor: 'url(javascript:alert(1))' },
  { textcolor: '<script>alert(1)</script>' },
  { textcolor: '" onload="alert(1)' },
  { bordercolor: 'red;background:url(javascript:alert(1))' },
  { bordercolor: '<script>alert(1)</script>' },
  { textfont: '<script>alert(1)</script>' },
  { textfont: 'Arial;background:url(javascript:alert(1))' },
  { alttext: '<script>alert(1)</script>' },
  { alttext: '"><img src=x onerror=alert(1)>' },
  { foo: '<script>' },
  { rotate: 'X' },
  { rotate: '<script>' },
  { textxalign: 'middle' },
  { textyalign: '<script>' },
  { includetext: 'true' },
  { scale: 'not-a-number' },
  { scale: Number.NaN },
  { scale: Number.POSITIVE_INFINITY },
  { height: {} },
  { width: '12px' },
  { paddingwidth: '<script>' },
];

/**
 * Parser-oracle assertion for barcode output.
 *
 * Parses the markup with the same HTML sink semantics the application uses
 * (`DOMParser` -> `text/html`) and inspects the resulting DOM rather than the
 * source string. This is the assertion that closes the SAA-1501 parser
 * differential: an attribute that is only adjacent to a quoted value, or whose
 * scheme is entity-encoded in the source, still has to survive this walk.
 *
 * `xmlns` is the single tolerated namespaced attribute because the HTML parser
 * places it in the XMLNS namespace; every other namespaced attribute (for
 * example `xlink:href`) fails, and every attribute still has to be allowlisted.
 */
function expectSafeParsedSvg(svg: string): void {
  expect(typeof svg).toBe('string');

  const parsed = new DOMParser().parseFromString(svg, 'text/html');
  const roots = Array.from(parsed.body.children);
  expect(roots).toHaveLength(1);

  const root = roots[0];
  expect(root.namespaceURI).toBe(SVG_NAMESPACE);
  expect(root.localName.toLowerCase()).toBe('svg');

  const strayBodyNodes = Array.from(parsed.body.childNodes).filter(
    (node) => node !== root && !(node.nodeType === 3 && (node.textContent ?? '').trim().length === 0)
  );
  expect(strayBodyNodes).toHaveLength(0);

  const elements = [root, ...Array.from(root.querySelectorAll('*'))];
  expect(elements.length).toBeGreaterThan(0);

  for (const element of elements) {
    expect(element.namespaceURI).toBe(SVG_NAMESPACE);
    const elementName = element.localName.toLowerCase();
    expect(ALLOWED_SVG_ELEMENTS.has(elementName)).toBe(true);

    for (const attribute of Array.from(element.attributes)) {
      const attributeName = attribute.localName.toLowerCase();
      expect(attributeName.startsWith('on')).toBe(false);
      expect(ALLOWED_SVG_ATTRIBUTES.has(attributeName)).toBe(true);
      expect(SVG_SCHEME_URI_PATTERN.test(attribute.value)).toBe(false);

      if (attribute.namespaceURI !== null) {
        expect(attributeName).toBe('xmlns');
        expect(attribute.namespaceURI).toBe(XMLNS_NAMESPACE);
      }

      if (attributeName === 'xmlns') {
        expect(attribute.value).toBe(SVG_NAMESPACE);
      }
    }

    for (const child of Array.from(element.childNodes)) {
      if (child.nodeType === 3) {
        expect((child.textContent ?? '').trim()).toBe('');
      }
    }
  }
}

/**
 * Asserts the shared output contract from SAA-1459 F1 / SAA-1490.
 */
function expectSafeSvg(svg: string): void {
  expect(typeof svg).toBe('string');
  expect(svg).toMatch(/^<svg[\s\S]*<\/svg>$/);
  expect(svg).not.toMatch(/<script/i);
  expect(svg).not.toMatch(/(?:^|[\s/])on[a-z][\w:-]*\s*=/i);
  expect(svg).not.toMatch(/(?:javascript|vbscript|data)\s*:/i);
  expect(svg).not.toMatch(/\b(?:href|xlink:href)\s*=/i);

  const elements = Array.from(svg.matchAll(SVG_TAG_PATTERN), (match) => match[1].toLowerCase());
  expect(elements.length).toBeGreaterThan(0);
  for (const element of elements) {
    expect(ALLOWED_SVG_ELEMENTS.has(element)).toBe(true);
  }

  const attributes = Array.from(svg.matchAll(SVG_ATTRIBUTE_PATTERN), (match) => match[1].toLowerCase());
  for (const attribute of attributes) {
    expect(attribute.startsWith('on')).toBe(false);
    expect(attribute).not.toBe('href');
    expect(attribute).not.toBe('xlink:href');
  }

  expectSafeParsedSvg(svg);
}

async function renderOrThrow(text: unknown, options?: unknown): Promise<{ markup?: string; error?: unknown }> {
  try {
    return {
      markup: await renderBarcodeSvg(text as string, options as never),
    };
  } catch (error) {
    return { error };
  }
}

describe('barcode-renderer', () => {
  describe('public surface', () => {
    it('exports only the documented names', () => {
      expect(Object.keys(publicApi).sort()).toEqual(
        [
          'BarcodeTypes',
          'DEFAULT_BARCODE_OPTIONS',
          'DcfBarcodeComponent',
          'createBarcodeContainer',
          'renderBarcodeSvg',
          'validateBarcodeSvg',
        ].sort()
      );
      expect(Object.keys(publicApi)).not.toContain('BarcodeType');
      expect(Object.keys(publicApi)).not.toContain('BarcodeRenderOptions');
    });

    it('keeps the SVG allowlists read-only', () => {
      const allowlists = [
        ALLOWED_BARCODE_SVG_ELEMENTS,
        ALLOWED_BARCODE_SVG_ATTRIBUTES,
        NUMERIC_BARCODE_OPTIONS,
        BOOLEAN_BARCODE_OPTIONS,
        COLOR_BARCODE_OPTIONS,
        FONT_BARCODE_OPTIONS,
        TEXT_BARCODE_OPTIONS,
      ];

      for (const allowlist of allowlists) {
        expect(() => (allowlist as Set<string>).add('script')).toThrow();
        expect(() =>
          allowlist.forEach((_value, _valueAgain, collection) => (collection as Set<string>).add('script'))
        ).toThrow();
      }
      expect(ALLOWED_BARCODE_SVG_ELEMENTS.has('svg')).toBe(true);
      expect(ALLOWED_BARCODE_SVG_ELEMENTS.has('script')).toBe(false);
      expect(() => validateBarcodeSvg('<svg><script>alert(1)</script></svg>')).toThrow(ValidationError);
    });
  });

  describe('renderBarcodeSvg payload fuzzing', () => {
    it.each(MALICIOUS_PAYLOADS)('never emits unsafe markup for datamatrix payload %j', async (payload) => {
      const { markup, error } = await renderOrThrow(payload, {
        bcid: BarcodeTypes.datamatrix,
      });

      if (error) {
        expect(error).toBeInstanceOf(ValidationError);
        expect(markup).toBeUndefined();
        return;
      }

      expectSafeSvg(markup as string);
    });

    it.each(MALICIOUS_PAYLOADS)('never emits unsafe markup for qrcode payload %j', async (payload) => {
      const { markup, error } = await renderOrThrow(payload, {
        bcid: BarcodeTypes.qrcode,
      });

      if (error) {
        expect(error).toBeInstanceOf(ValidationError);
        expect(markup).toBeUndefined();
        return;
      }

      expectSafeSvg(markup as string);
    });

    it.each(MALICIOUS_PAYLOADS)('rejects or safely encodes gs1datamatrix payload %j', async (payload) => {
      const { markup, error } = await renderOrThrow(payload, {
        bcid: BarcodeTypes.gs1datamatrix,
      });

      // GS1 DataMatrix is strict about its application-identifier grammar, so
      // arbitrary payloads are rejected by the encoder itself rather than by
      // the option/text validators. Either way no markup may be returned.
      if (error) {
        expect(markup).toBeUndefined();
        return;
      }

      expectSafeSvg(markup as string);
    });

    it('renders a valid GS1 payload without echoing the payload as markup', async () => {
      const markup = await renderBarcodeSvg(GS1_PAYLOAD, {
        bcid: BarcodeTypes.gs1datamatrix,
      });

      expectSafeSvg(markup);
      expect(markup).not.toContain(GS1_PAYLOAD);
    });

    it('validates the real output for every supported symbology', async () => {
      for (const bcid of SYMBOLOGIES) {
        const text = bcid === BarcodeTypes.gs1datamatrix ? GS1_PAYLOAD : PLAIN_PAYLOAD;
        const markup = await renderBarcodeSvg(text, { bcid });

        expectSafeSvg(markup);
        expect(() => validateBarcodeSvg(markup)).not.toThrow();
      }
    });
  });

  describe('validateBarcodeSvg parser-differential PoCs (SAA-1501)', () => {
    it.each(PARSER_DIFFERENTIAL_POCS)('rejects %j', (svg) => {
      expect(() => validateBarcodeSvg(svg)).toThrow(ValidationError);
    });

    it('accepts a minimal safe svg through the parsed-DOM oracle', async () => {
      const svg = '<svg><path d="M0 0"/></svg>';

      expect(validateBarcodeSvg(svg)).toBe(svg);
      expectSafeParsedSvg(svg);
    });
  });

  describe('renderBarcodeSvg parser-differential fuzzing (SAA-1501)', () => {
    for (const bcid of SYMBOLOGIES) {
      it.each(PARSER_DIFFERENTIAL_PAYLOADS)(
        `renders or rejects ${bcid} payload %j with only safe parsed DOM output`,
        async (payload) => {
          const { markup, error } = await renderOrThrow(payload, { bcid });

          if (error) {
            expect(markup).toBeUndefined();
            return;
          }

          expectSafeParsedSvg(markup as string);
        }
      );

      it.each(PARSER_DIFFERENTIAL_OPTIONS)(
        `renders or rejects ${bcid} option %j with only safe parsed DOM output`,
        async (options) => {
          const text = bcid === BarcodeTypes.gs1datamatrix ? GS1_PAYLOAD : PLAIN_PAYLOAD;
          const { markup, error } = await renderOrThrow(text, {
            bcid,
            options: options as never,
          });

          if (error) {
            expect(markup).toBeUndefined();
            return;
          }

          expectSafeParsedSvg(markup as string);
        }
      );
    }
  });

  describe('bounded options and payload length (F-3)', () => {
    it.each([
      ['a numeric 1e9', 1e9],
      ['the numeric string 1e9', '1000000000'],
      ['the exponential string 1e9', '1e9'],
    ])('rejects scale supplied as %s', async (_name, scale) => {
      const { markup, error } = await renderOrThrow(PLAIN_PAYLOAD, {
        options: { scale },
      });

      expect(error).toBeInstanceOf(ValidationError);
      expect(markup).toBeUndefined();
    });

    it('rejects a payload longer than 4096 characters', async () => {
      const { markup, error } = await renderOrThrow('A'.repeat(4097), {
        bcid: BarcodeTypes.datamatrix,
      });

      expect(error).toBeInstanceOf(ValidationError);
      expect(markup).toBeUndefined();
    });

    it('still renders with an in-range scale', async () => {
      const markup = await renderBarcodeSvg(PLAIN_PAYLOAD, {
        bcid: BarcodeTypes.datamatrix,
        options: { scale: 4 },
      });

      expectSafeSvg(markup);
      expect(markup).toContain('<path');
    });
  });

  describe('renderBarcodeSvg option fuzzing', () => {
    it.each(MALICIOUS_OPTION_VALUES)('rejects dangerous option value %j with a ValidationError', async (badOptions) => {
      const { markup, error } = await renderOrThrow(PLAIN_PAYLOAD, {
        options: badOptions,
      });

      expect(error).toBeInstanceOf(ValidationError);
      expect(markup).toBeUndefined();
    });

    it('throws ValidationError and returns no markup for every dangerous option', async () => {
      for (const badOptions of MALICIOUS_OPTION_VALUES) {
        const { markup, error } = await renderOrThrow(PLAIN_PAYLOAD, {
          options: badOptions,
        });

        expect(markup).toBeUndefined();
        expect(error).toBeInstanceOf(ValidationError);
      }
    });

    it('never leaks a malicious option marker verbatim into returned markup', async () => {
      const marker = 'XSS_MARKER_9f3c2b';
      const maliciousOptions = [
        { alttext: `${marker}<script>` },
        { backgroundcolor: `${marker}" onload="alert(1)` },
        { textfont: `${marker};background:url(javascript:alert(1))` },
        { foo: marker },
      ];

      for (const options of maliciousOptions) {
        const { markup, error } = await renderOrThrow(PLAIN_PAYLOAD, { options });

        expect(error).toBeInstanceOf(ValidationError);
        expect(markup).toBeUndefined();
        if (markup !== undefined) {
          expect(markup).not.toContain(marker);
          expect(markup).not.toMatch(/<script|onload\s*=|javascript:/i);
        }
      }
    });
  });

  describe('renderBarcodeSvg argument validation', () => {
    it.each(['code128', 'ean13', '<script>', 'DATAMATRIX', ''])('rejects unsupported bcid %j', async (bcid) => {
      const { markup, error } = await renderOrThrow(PLAIN_PAYLOAD, { bcid });

      expect(error).toBeInstanceOf(ValidationError);
      expect(markup).toBeUndefined();
    });

    it('defaults to datamatrix when bcid is omitted', async () => {
      const markup = await renderBarcodeSvg(PLAIN_PAYLOAD);

      expectSafeSvg(markup);
      expect(markup).toContain('<path');
    });

    it('rejects prototype keys as symbology', async () => {
      for (const bcid of ['toString', 'constructor', '__proto__']) {
        await expect(renderBarcodeSvg(PLAIN_PAYLOAD, { bcid: bcid as never })).rejects.toThrow(ValidationError);
      }
    });

    it.each([[42], [null], [undefined], [{}], [[]], [true]])('rejects non-string text %j', async (text) => {
      const { markup, error } = await renderOrThrow(text, {
        bcid: BarcodeTypes.qrcode,
      });

      expect(error).toBeInstanceOf(ValidationError);
      expect(markup).toBeUndefined();
    });
  });

  describe('renderBarcodeSvg valid overrides', () => {
    const overrides: Array<Record<string, unknown>> = [
      { scale: 4 },
      { backgroundcolor: '#003366' },
      { barcolor: '123456', includetext: true },
      { rotate: 'R' },
      { textxalign: 'center' },
    ];

    for (const bcid of SYMBOLOGIES) {
      it.each(overrides)(`renders ${bcid} with %j`, async (options) => {
        const text = bcid === BarcodeTypes.gs1datamatrix ? GS1_PAYLOAD : PLAIN_PAYLOAD;
        const markup = await renderBarcodeSvg(text, { bcid, options: options as never });

        expectSafeSvg(markup);
        expect(markup.length).toBeGreaterThan(0);
      });
    }

    it.each(SYMBOLOGIES)('keeps a white background and non-zero quiet zone for %s', async (bcid) => {
      const text = bcid === BarcodeTypes.gs1datamatrix ? GS1_PAYLOAD : PLAIN_PAYLOAD;
      const markup = await renderBarcodeSvg(text, {
        bcid,
        options: {
          backgroundcolor: '#003366',
          padding: 0,
          paddingwidth: 0,
          paddingheight: 0,
          paddingtop: 0,
          paddingleft: 0,
          paddingright: 0,
          paddingbottom: 0,
        },
      });
      const svg = new DOMParser().parseFromString(markup, 'text/html').body.firstElementChild as SVGSVGElement;
      const background = svg.querySelector('rect');
      const [, , width, height] = (svg.getAttribute('viewBox') ?? '').split(/\s+/).map(Number);
      const pathValues = Array.from(svg.querySelectorAll('path'), (path) =>
        Array.from(path.getAttribute('d')?.matchAll(/-?\d+(?:\.\d+)?/g) ?? [], ([value]) => Number(value))
      ).flat();

      expect(background?.getAttribute('fill')).toBe('#ffffff');
      expect(pathValues.length).toBeGreaterThan(0);
      expect(Math.min(...pathValues)).toBeGreaterThanOrEqual(1);
      expect(Math.max(...pathValues)).toBeLessThanOrEqual(Math.max(width, height) - 1);
      expectSafeSvg(markup);
    });
  });

  describe('renderBarcodeSvg boundary examples', () => {
    it('accepts a 4096 character payload and rejects 4097', async () => {
      const encoder = vi.spyOn(BwipJs, 'toSVG').mockReturnValue('<svg><path d="M0 0"/></svg>');

      expect(await renderBarcodeSvg('A'.repeat(4096), { bcid: BarcodeTypes.qrcode })).toBe(
        '<svg><path d="M0 0"/></svg>'
      );
      await expect(renderBarcodeSvg('A'.repeat(4097))).rejects.toThrow(ValidationError);
      expect(encoder).toHaveBeenCalledTimes(1);
      encoder.mockRestore();
    });

    it('rejects a wrong-case symbology', async () => {
      await expect(renderBarcodeSvg(PLAIN_PAYLOAD, { bcid: 'DATAMATRIX' as never })).rejects.toThrow(ValidationError);
    });

    it('coerces a numeric string within the scale range and rejects it outside', async () => {
      const encoder = vi.spyOn(BwipJs, 'toSVG').mockReturnValue('<svg><path d="M0 0"/></svg>');

      await renderBarcodeSvg(PLAIN_PAYLOAD, { options: { scale: '0.01' } });
      await renderBarcodeSvg(PLAIN_PAYLOAD, { options: { scale: 100 } });
      expect(encoder).toHaveBeenNthCalledWith(1, expect.objectContaining({ scale: 0.01 }));
      expect(encoder).toHaveBeenNthCalledWith(2, expect.objectContaining({ scale: 100 }));
      await expect(renderBarcodeSvg(PLAIN_PAYLOAD, { options: { scale: 0.009 } })).rejects.toThrow(ValidationError);
      await expect(renderBarcodeSvg(PLAIN_PAYLOAD, { options: { scale: 100.01 } })).rejects.toThrow(ValidationError);
      encoder.mockRestore();
    });
  });

  describe('validateBarcodeSvg fails closed', () => {
    it('throws when DOMParser is unavailable', () => {
      vi.stubGlobal('DOMParser', undefined);
      try {
        expect(() => validateBarcodeSvg('<svg></svg>')).toThrow(ValidationError);
      } finally {
        vi.unstubAllGlobals();
      }
    });
  });

  describe('validateBarcodeSvg unsafe constructs', () => {
    it('rejects an XML comment', () => {
      expect(() => validateBarcodeSvg('<svg><!-- unsafe --></svg>')).toThrow(ValidationError);
    });

    it('rejects a processing instruction', () => {
      expect(() => validateBarcodeSvg('<svg><?unsafe instruction?></svg>')).toThrow(ValidationError);
    });

    it('rejects a CDATA section', () => {
      expect(() => validateBarcodeSvg('<svg><![CDATA[unsafe]]></svg>')).toThrow(ValidationError);
    });

    it('rejects non-whitespace text', () => {
      expect(() => validateBarcodeSvg('<svg>unsafe</svg>')).toThrow(ValidationError);
    });

    it('rejects a non-SVG-namespace element', () => {
      expect(() => validateBarcodeSvg('<svg><math><mi>x</mi></math></svg>')).toThrow(ValidationError);
    });

    it('rejects a wrong xmlns value', () => {
      expect(() => validateBarcodeSvg('<svg xmlns="http://example.test/evil"></svg>')).toThrow(ValidationError);
    });

    it('rejects more than one root', () => {
      expect(() => validateBarcodeSvg('<svg></svg><svg></svg>')).toThrow(ValidationError);
    });
  });

  describe('validateBarcodeSvg', () => {
    it('accepts real renderBarcodeSvg output', async () => {
      const markup = await renderBarcodeSvg(PLAIN_PAYLOAD, {
        bcid: BarcodeTypes.qrcode,
      });

      expect(validateBarcodeSvg(markup)).toBe(markup);
      expect(validateBarcodeSvg(`  ${markup}\n`)).toBe(markup);
    });

    it.each([
      ['a non-svg root', '<div>hello</div>'],
      ['an empty string', ''],
      ['a non-string value', 123 as unknown as string],
      ['markup outside the root element', '<svg></svg><script>alert(1)</script>'],
      ['a script element', '<svg><script>alert(1)</script></svg>'],
      ['an event-handler attribute', '<svg onload="alert(1)"></svg>'],
      ['a javascript URI', '<svg><path d="javascript:alert(1)" /></svg>'],
      ['a vbscript URI', '<svg><path d="vbscript:msgbox(1)" /></svg>'],
      ['a data URI', '<svg><path d="data:text/html,<script>alert(1)</script>" /></svg>'],
      ['a foreignObject element', '<svg><foreignObject></foreignObject></svg>'],
      ['an anchor element', '<svg><a href="https://example.test">x</a></svg>'],
      ['an href attribute', '<svg><path href="https://example.test" /></svg>'],
      ['an xlink:href attribute', '<svg><path xlink:href="https://example.test" /></svg>'],
      ['a style attribute', '<svg style="background:url(javascript:alert(1))"></svg>'],
      ['an unlisted element', '<svg><image /></svg>'],
      ['an unlisted attribute', '<svg><path data-x="1" /></svg>'],
    ])('rejects %s', (_name, svg) => {
      expect(() => validateBarcodeSvg(svg)).toThrow(ValidationError);
    });
  });

  describe('createBarcodeContainer', () => {
    let consoleErrorSpy: MockInstance<typeof console.error>;

    beforeEach(() => {
      consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    });

    afterEach(() => {
      consoleErrorSpy.mockRestore();
    });

    it('returns an element whose innerHTML is validated SVG', async () => {
      const container = await createBarcodeContainer(PLAIN_PAYLOAD, {
        bcid: BarcodeTypes.datamatrix,
        width: '280px',
        height: '120',
      });

      expect(container).toBeInstanceOf(HTMLElement);
      expect(container?.innerHTML).toMatch(/^<svg[\s\S]*<\/svg>$/);
      expect(() => validateBarcodeSvg(container?.innerHTML ?? '')).not.toThrow();
      expectSafeSvg(container?.innerHTML ?? '');
      expect(container?.getAttribute('style')).toBe('width: 280px; height: 120;');
    });

    it('returns an element for a valid GS1 payload', async () => {
      const container = await createBarcodeContainer(GS1_PAYLOAD, {
        bcid: BarcodeTypes.gs1datamatrix,
      });

      expect(container).toBeInstanceOf(HTMLElement);
      expect(() => validateBarcodeSvg(container?.innerHTML ?? '')).not.toThrow();
    });

    it.each(SYMBOLOGIES)('inherits the DOM-based validation for %s output', async (bcid) => {
      const text = bcid === BarcodeTypes.gs1datamatrix ? GS1_PAYLOAD : PLAIN_PAYLOAD;
      const container = await createBarcodeContainer(text, { bcid });

      expect(container).toBeInstanceOf(HTMLElement);
      expect(() => validateBarcodeSvg(container?.innerHTML ?? '')).not.toThrow();
      expectSafeParsedSvg(container?.innerHTML ?? '');
    });

    it.each(PARSER_DIFFERENTIAL_POCS)('never exposes the SAA-1501 PoC %j through the container', async (payload) => {
      const container = await createBarcodeContainer(payload, {
        bcid: BarcodeTypes.datamatrix,
      });

      if (container === undefined) {
        expect(consoleErrorSpy).toHaveBeenCalled();
        return;
      }

      expectSafeParsedSvg(container.innerHTML);
      expect(container.innerHTML).not.toMatch(SVG_SCHEME_URI_PATTERN);
    });

    it.each(MALICIOUS_OPTION_VALUES)('returns undefined when options are rejected (%j)', async (badOptions) => {
      const container = await createBarcodeContainer(PLAIN_PAYLOAD, {
        options: badOptions as never,
      });

      expect(container).toBeUndefined();
      expect(consoleErrorSpy).toHaveBeenCalled();
    });

    it.each(['280px; background: url(javascript:alert(1))', 'auto', '12rem', '123456', '<script>', '280 px'])(
      'still throws ValidationError for invalid width %j',
      async (width) => {
        await expect(createBarcodeContainer(PLAIN_PAYLOAD, { width })).rejects.toThrow(ValidationError);
      }
    );

    it.each(['280px; background: url(javascript:alert(1))', 'auto', '12rem', '123456', '<script>', '280 px'])(
      'still throws ValidationError for invalid height %j',
      async (height) => {
        await expect(createBarcodeContainer(PLAIN_PAYLOAD, { height })).rejects.toThrow(ValidationError);
      }
    );
  });

  describe('createBarcodeContainer dimensions', () => {
    it('rejects a width or height outside the numeric pattern', async () => {
      await expect(createBarcodeContainer(PLAIN_PAYLOAD, { width: '100000' })).rejects.toThrow(ValidationError);
      await expect(createBarcodeContainer(PLAIN_PAYLOAD, { height: 'auto' })).rejects.toThrow(ValidationError);
    });

    it('accepts the five digit edge and rejects out of pattern values before encoding', async () => {
      const encoder = vi.spyOn(BwipJs, 'toSVG').mockReturnValue('<svg><path d="M0 0"/></svg>');
      try {
        expect(await createBarcodeContainer(PLAIN_PAYLOAD, { width: '99999px' })).toBeInstanceOf(HTMLElement);
        expect(encoder).toHaveBeenCalledTimes(1);

        encoder.mockClear();
        for (const width of ['100000', '', '10\n']) {
          await expect(createBarcodeContainer(PLAIN_PAYLOAD, { width })).rejects.toThrow(ValidationError);
        }
        expect(encoder).not.toHaveBeenCalled();
      } finally {
        encoder.mockRestore();
      }
    });

    it('returns undefined and logs when encoding fails', async () => {
      const encoder = vi.spyOn(BwipJs, 'toSVG').mockImplementation(() => {
        throw new Error('encoding failed');
      });
      const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);

      expect(await createBarcodeContainer(PLAIN_PAYLOAD)).toBeUndefined();
      expect(consoleError).toHaveBeenCalledWith('Invalid barcode data supplied:', expect.any(Error));

      encoder.mockRestore();
      consoleError.mockRestore();
    });
  });
});
