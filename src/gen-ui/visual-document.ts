import type { GenuiLocale } from './i18n/genui-i18n';

/**
 * @description postMessage channel shared by the GenUI visual document bridge
 * @summary Every message on this channel is tagged with this bridge id. Both
 * the host relay and the isolated child check it before acting, so unrelated
 * cross-window traffic is ignored.
 * @constant
 * @type {string}
 * @memberOf module:gen-ui
 */
export const GENUI_VISUAL_BRIDGE = 'decaf-genui:visual';

/**
 * @description Maximum rendered iframe height accepted from the child
 * @summary The child reports its document height; the host clamps it to this
 * ceiling so a runaway layout cannot grow the host page without bound.
 * @constant
 * @type {number}
 * @memberOf module:gen-ui
 */
export const MAX_VISUAL_FRAME_HEIGHT = 4096;

/**
 * @description Maximum characters retained from a child error report
 * @summary Child errors are truncated to this length before they cross the
 * `postMessage` bridge, so a hostile or runaway fragment cannot flood the host
 * with an unbounded diagnostic string.
 * @constant
 * @type {number}
 * @memberOf module:gen-ui
 */
export const MAX_VISUAL_ERROR_LENGTH = 800;

// Security boundary (P1-1 / D1): model-authored HTML is only ever composed
// into the srcdoc of a sandboxed iframe. It is never assigned to a host DOM
// HTML sink. The outer document owns a strict, no-network CSP; a fragment can
// replace its own document, so the policy lives in the outer document as well
// as the inner one.
const LOCAL_POLICY =
  "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; " +
  "img-src data:; font-src data:; media-src data:; connect-src 'none'; " +
  "object-src 'none'; base-uri 'none'; form-action 'none'; navigate-to 'none'";

const CONTENT_STYLE = `
:root {
  color-scheme: light dark;
  --foreground: CanvasText; --background: Canvas; --primary: Highlight;
  --muted-foreground: GrayText; --border: color-mix(in srgb, CanvasText 20%, transparent);
  --viz-series-1: var(--primary); --font-size-base: 14px;
}
* { box-sizing: border-box; }
body { display: flow-root; margin: 0; background: transparent; color: var(--foreground);
  font: var(--font-size-base)/1.5 system-ui, sans-serif; overflow-wrap: anywhere; }
img, svg, canvas, video { max-width: 100%; }
button, input, select, textarea { font: inherit; accent-color: var(--primary); }
`;

function escapeAttribute(text: string): string {
  return text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

// The child only ever reports readiness, height, and errors to its parent, and
// only accepts theme tokens from the parent. It never reads a theme message
// from any other source.
const CONTENT_BRIDGE = `(() => {
  const bridge = ${JSON.stringify(GENUI_VISUAL_BRIDGE)};
  const send = (type, value) => parent.postMessage({ bridge, type, value }, '*');
  addEventListener('error', event => send('error', String(event.message || 'Error').slice(0, ${MAX_VISUAL_ERROR_LENGTH})));
  addEventListener('unhandledrejection', event => send('error', String(event.reason).slice(0, ${MAX_VISUAL_ERROR_LENGTH})));
  addEventListener('message', event => {
    const data = event.data;
    if (event.source !== parent || data?.bridge !== bridge || data.type !== 'theme') return;
    const style = document.documentElement.style;
    for (const [key, value] of Object.entries(data.value || {})) {
      if (typeof key === 'string' && typeof value === 'string' && value.length <= 512) style.setProperty(key, value);
    }
  });
  addEventListener('DOMContentLoaded', () => {
    let lastHeight;
    function resize() {
      const height = Math.ceil(Math.max(document.body.scrollHeight, document.body.getBoundingClientRect().height));
      if (height !== lastHeight) { lastHeight = height; send('height', height); }
    }
    try { new ResizeObserver(resize).observe(document.body); } catch (_) {}
    addEventListener('load', resize);
    send('ready');
    resize();
  });
})();`;

// The relay runs in the outer, fully sandboxed document. It forwards only the
// three child report types up to the Angular host, and forwards host theme
// messages down to the child. Every direction checks the message source.
const RELAY = `(() => {
  const bridge = ${JSON.stringify(GENUI_VISUAL_BRIDGE)};
  const child = document.querySelector('iframe');
  if (!child) return;
  addEventListener('message', event => {
    const data = event.data;
    if (!data || data.bridge !== bridge) return;
    if (event.source === child.contentWindow && event.origin === 'null') {
      if (data.type === 'ready' || data.type === 'height' || data.type === 'error') parent.postMessage(data, '*');
    } else if (event.source === parent && data.type === 'theme') {
      child.contentWindow?.postMessage(data, '*');
    }
  });
})();`;

function head(frames: string, lang: string): string {
  return (
    `<!doctype html><html lang="${lang}"><head><meta charset="utf-8">` +
    `<meta http-equiv="Content-Security-Policy" content="${LOCAL_POLICY}; frame-src ${frames}">` +
    `<meta name="referrer" content="no-referrer"><meta name="viewport" content="width=device-width,initial-scale=1">`
  );
}

/**
 * @description Build the isolated outer document for a freeform visual
 * @summary Composes the model-supplied HTML into a doubly isolated browsing
 * context: the Angular host renders the returned document through a
 * `sandbox="allow-scripts"` (no `allow-same-origin`, forms, or popups) iframe;
 * the outer document holds a strict no-network CSP and contains a second
 * sandboxed iframe whose `srcdoc` is the model fragment. The outer relay
 * enforces message source and bridge id in both directions. The returned string
 * is always attribute-escaped, so the fragment cannot break out of `srcdoc`
 * into the host document.
 * @param {string} html The model-authored, server-validated HTML fragment.
 * @param {string} label Accessible iframe title; escaped before embedding.
 * @param {GenuiLocale} locale Locale used for the `lang` attribute.
 * @returns {string} The complete outer document to assign to the iframe `srcdoc`.
 * @function
 * @example
 * ```ts
 * const srcdoc = buildVisualDocument("<p>Hello</p>", "Generated visual", "en");
 * // srcdoc is a full HTML document with a nested sandboxed iframe;
 * // <p>Hello</p> only ever appears inside that inner iframe's srcdoc.
 * ```
 * @memberOf module:gen-ui
 */
export function buildVisualDocument(html: string, label: string, locale: GenuiLocale): string {
  const lang = locale === 'pt' ? 'pt' : 'en';
  const inner =
    `${head("'none'", lang)}<style>${CONTENT_STYLE}</style><script>${CONTENT_BRIDGE}</script></head>` +
    `<body>${html}</body></html>`;
  const outerStyle =
    'html,body,iframe{margin:0;width:100%;height:100%;border:0;display:block}html{color-scheme:light dark}';
  return (
    `${head('about:', lang)}<style>${outerStyle}</style></head><body>` +
    `<iframe sandbox="allow-scripts" referrerpolicy="no-referrer" title="${escapeAttribute(label)}" ` +
    `srcdoc="${escapeAttribute(inner)}"></iframe><script>${RELAY}</script></body></html>`
  );
}

/**
 * @description Read the host theme tokens forwarded to the visual document
 * @summary Reads computed values from the host iframe element so the isolated
 * document follows the app theme. Custom tokens fall back to system colors, and
 * every value is bounded before it crosses the bridge.
 * @param {HTMLElement} frame The host iframe element.
 * @param {Window} view The host window used to resolve computed style.
 * @returns {Record<string, string>} CSS custom properties for the child document.
 * @function
 * @example
 * ```ts
 * const element = document.querySelector("iframe") as HTMLIFrameElement;
 * const tokens = readVisualTheme(element, window);
 * element.contentWindow?.postMessage(
 *   { bridge: GENUI_VISUAL_BRIDGE, type: "theme", value: tokens },
 *   "*",
 * );
 * ```
 * @memberOf module:gen-ui
 */
export function readVisualTheme(frame: HTMLElement, view: Window): Record<string, string> {
  const style = view.getComputedStyle(frame);
  const token = (name: string, fallback: string): string => {
    const value = style.getPropertyValue(name).trim();
    return value.length > 0 && value.length <= 512 ? value : fallback;
  };
  return {
    'color-scheme': token('color-scheme', 'light dark'),
    '--foreground': token('color', 'CanvasText'),
    '--font-size-base': token('font-size', '14px'),
    '--background': token('--dsl-g-surface', 'Canvas'),
    '--primary': token('--dsl-g-accent', 'Highlight'),
    '--muted-foreground': token('--dsl-g-font-meta', token('--dsl-g-font-data', 'GrayText')),
    '--border': token('--dsl-g-border-strong', token('--dsl-g-border', 'GrayText')),
  };
}
