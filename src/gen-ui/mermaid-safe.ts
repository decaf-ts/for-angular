/**
 * Pure Mermaid source utilities shared by the lazy Mermaid renderer
 * @summary Ported from the upstream gen-ui renderer and deliberately free of
 * any Mermaid import, so the heavy engine bundle is only fetched when a diagram
 * actually renders. The helpers read a diagram's leading token past YAML
 * frontmatter and `%%` comments, repair common flowchart quoting mistakes, make
 * non-ASCII sankey labels parseable, and infer a missing `graph` header.
 * @module gen-ui/mermaid-safe
 */

const FRONTMATTER = /^\s*---[ \t]*\r?\n[\s\S]*?^---[ \t]*(?:\r?\n|$)/m;

function diagramBody(source: string): string {
  const frontmatter = FRONTMATTER.exec(source);
  const rest = frontmatter?.index === 0 ? source.slice(frontmatter[0].length) : source;
  return rest.replace(/^(?:\s|%%\{[\s\S]*?\}%%|%%[^\n]*)*/, '');
}

/**
 * @description Read the diagram kind from the first meaningful token
 * @summary Skips a leading YAML frontmatter block (only when `---` starts the
 * source), any whitespace, `%%{...}%%` directives, and `%%` comments before
 * reading the first `[A-Za-z][A-Za-z0-9-]*` token. Reading the kind this way,
 * instead of from the literal first line, lets callers recognize diagrams that
 * open with a comment header or frontmatter.
 * @param {string} source Mermaid source, optionally with frontmatter/comments.
 * @returns {string} The leading kind token, or `""` when none is present.
 * @function
 * @memberOf module:gen-ui
 */
export function mermaidKind(source: string): string {
  return /^[A-Za-z][A-Za-z0-9-]*/.exec(diagramBody(source))?.[0] ?? '';
}

/**
 * @description Repair common flowchart mistakes that Mermaid rejects
 * @summary Only acts on `graph`/`flowchart` sources. It strips backticks and
 * `<br>` tags, normalizes pipe-link forms, and quotes node labels that contain
 * parentheses, slashes, whitespace, or CJK characters, while leaving quoted
 * text, comments, and pure connector tokens untouched. Edge and pipe-label spans
 * are masked and restored so rewriting node text never corrupts a link. Returns
 * the input unchanged when nothing needs fixing, so callers can detect success
 * by identity.
 * @param {string} code Mermaid source.
 * @returns {string} The repaired source, or the original when unchanged.
 * @function
 * @memberOf module:gen-ui
 */
export function repairMermaidSource(code: string): string {
  const body = diagramBody(code);
  if (!/^(?:graph|flowchart(?:-v2|-elk)?)\b/.test(body)) return code;
  const prelude = code.slice(0, code.length - body.length);
  const cleaned = body.replace(/`/g, '').replace(/<br\s*\/?>/gi, ' ');
  const EDGE = /(--|==|-\.)(?!>)[ \t]*([^-\n]|-(?!--))*?[ \t]*(-->|==>|\.->)/g;
  const spans: string[] = [];
  const masked = cleaned.replace(EDGE, (span) => {
    if (/^[-=.<>]+$/.test(span)) return span;
    spans.push(span);
    return `\uE000${spans.length - 1}\uE001`;
  });
  const PIPE_LINK = /(?:<|[ox])?(?:-{2,}[>ox]?|={2,}[>ox]?|-\.+-[>ox]?)[ \t]*\|/y;
  const pipeSpans: string[] = [];
  const closers: string[] = [];
  let inQuote = false;
  let copied = 0;
  let maskedPipes = '';
  for (let i = 0; i < masked.length; i++) {
    const ch = masked[i]!;
    if (inQuote) {
      if (ch === '\\') i++;
      else if (ch === '"') inQuote = false;
      continue;
    }
    if (ch === '"') {
      inQuote = true;
      continue;
    }
    if (ch === '%' && masked[i + 1] === '%') {
      const end = masked.indexOf('\n', i);
      if (end === -1) break;
      i = end;
      continue;
    }
    if ('[({'.includes(ch)) {
      closers.push(ch === '[' ? ']' : ch === '(' ? ')' : '}');
      continue;
    }
    if (ch === closers[closers.length - 1]) {
      closers.pop();
      continue;
    }
    if (closers.length > 0 || !'<ox-='.includes(ch)) continue;
    if (i > 0 && '-=.'.includes(masked[i - 1]!)) continue;
    PIPE_LINK.lastIndex = i;
    const link = PIPE_LINK.exec(masked);
    if (link === null) continue;
    const start = PIPE_LINK.lastIndex;
    let end = start;
    let labelQuote = false;
    for (; end < masked.length && masked[end] !== '\n'; end++) {
      if (masked[end] === '\\' && labelQuote) {
        end++;
        continue;
      }
      if (masked[end] === '"') labelQuote = !labelQuote;
      if (masked[end] === '|' && !labelQuote) break;
    }
    if (masked[end] !== '|') continue;
    const text = masked.slice(start, end);
    const trimmed = text.trim();
    const label = /[@[\]]/.test(trimmed) && !trimmed.includes('"') ? `"${trimmed}"` : text;
    pipeSpans.push(`${link[0]}${label}|`);
    maskedPipes += masked.slice(copied, i) + `\uE002${pipeSpans.length - 1}\uE003`;
    copied = end + 1;
    i = end;
  }
  maskedPipes += masked.slice(copied);
  const quoted = maskedPipes.replace(
    /"(?:\\.|[^"\\\n])*"|%%[^\n]*|(\b[A-Za-z0-9_-]+)\[([^[\]"\n]+)\]|([[(])([^()[\]{}"'\n]*)([\])])/g,
    (whole, id?: string, square?: string, open?: string, bare?: string, close?: string) => {
      if (square !== undefined) {
        const label = square.trim();
        if (/^\(.*\)$|^[/\\].*[/\\]$/.test(label)) return whole;
        return /[():/\s\u4e00-\u9fff\u3040-\u30ff\uac00-\ud7af]/.test(label) ? `${id}["${label}"]` : whole;
      }
      if (bare !== undefined && /[\s\u4e00-\u9fff\u3040-\u30ff\uac00-\ud7af]/.test(bare.trim())) {
        return `${open}"${bare.trim()}"${close}`;
      }
      return whole;
    }
  );
  return (
    prelude +
    quoted
      .replace(/\uE002(\d+)\uE003/g, (whole, i: string) => pipeSpans[Number(i)] ?? whole)
      .replace(/\uE000(\d+)\uE001/g, (whole, i: string) => spans[Number(i)] ?? whole)
  );
}

function escapeXmlText(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Mermaid 11's sankey lexer is ASCII-only: Unicode labels fail to parse. Swap
// Unicode runs for tokens before rendering and restore the original text in the
// produced SVG string.
/**
 * @description Encode non-ASCII sankey labels for Mermaid 11's ASCII-only lexer
 * @summary Mermaid 11's sankey lexer rejects Unicode labels, so node text fails
 * to parse. Each distinct Unicode run in the diagram body is swapped for a
 * reserved `MSNK<n>X` token and the returned `restore` maps those tokens back to
 * XML-escaped original text in the produced SVG. Sources with no non-ASCII text
 * return their own input plus an identity `restore`, so callers can use the
 * result unconditionally.
 * @param {string} source Sankey source, potentially with Unicode labels.
 * @returns {{code: string, restore: function(string): string}} The ASCII-encoded
 * source and a function that restores the original labels in rendered SVG.
 * @function
 * @memberOf module:gen-ui
 */
export function prepareSankeySource(source: string): { code: string; restore: (svg: string) => string } {
  const body = diagramBody(source);
  const start = source.length - body.length;
  const tokenPattern = /MSNK\d+X/g;
  const reserved = new Set(source.match(tokenPattern) ?? []);
  const tokens = new Map<string, string>();
  const labels = new Map<string, string>();
  let next = 0;
  const encoded = body.replace(/[^\p{ASCII}]+/gu, (text) => {
    const existing = tokens.get(text);
    if (existing !== undefined) return existing;
    let token: string;
    do {
      token = `MSNK${next++}X`;
    } while (reserved.has(token));
    tokens.set(text, token);
    labels.set(token, text);
    return token;
  });
  if (labels.size === 0) return { code: source, restore: (svg) => svg };
  return {
    code: source.slice(0, start) + encoded,
    restore: (svg) =>
      svg.replace(tokenPattern, (token) => {
        const original = labels.get(token);
        return original === undefined ? token : escapeXmlText(original);
      }),
  };
}

const FLOWCHART_EDGE = /-->(?!>)|==>|-\.->/;

/**
 * @description Infer a `graph` header for a headerless flowchart body
 * @summary When the source declares no `graph`/`flowchart` header but contains
 * a flowchart edge (`-->`, `==>`, or `-.->`), prefixes `graph TD` after any
 * frontmatter so Mermaid can parse it. Sources that already declare a kind, or
 * that contain no flowchart edge, are returned unchanged.
 * @param {string} code Mermaid source.
 * @returns {string} The source with an inferred `graph TD` header when needed.
 * @function
 * @memberOf module:gen-ui
 */
export function ensureFlowchartKind(code: string): string {
  const trimmed = code.trim();
  const body = diagramBody(trimmed);
  if (/^(?:graph|flowchart)\b/.test(body) || !FLOWCHART_EDGE.test(body)) return code;
  return trimmed.slice(0, trimmed.length - body.length) + `graph TD\n${body}`;
}
