/**
 * @module harness-ui/workspaces/harness-file-preview/harness-file-preview.component
 * @description In-harness preview for workspace files.
 * @summary Renders markdown as a small subset of blocks, images from an authenticated blob URL
 * and everything else as preformatted text, through an external template and the
 * `harnessFilePreviewTheme` slots.
 */
import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  model,
  untracked,
} from '@angular/core';
import {
  AngularEngineKeys,
  DcfSpinnerComponent,
  DcfTranslatePipe,
  Dynamic,
  NgxMediaService,
  generateRandomValue,
} from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import type { HarnessFilePreviewKind, IHarnessFilePreviewTheme, InlineToken, MarkdownBlock } from './theme';
import { harnessFilePreviewTheme } from './theme';

/**
 * @description Lowercase extensions rendered with the markdown viewer.
 * @summary Includes `md`, `markdown`, and `mdx`.
 * @const {Set<string>} MARKDOWN_EXTENSIONS
 * @category Harness UI
 */
const MARKDOWN_EXTENSIONS = new Set(['md', 'markdown', 'mdx']);
/**
 * @description Lowercase extensions rendered as inline images.
 * @summary Covers common raster formats (`png`, `jpg`, `jpeg`, `gif`, `webp`, `bmp`, `ico`,
 * `avif`); vector `svg` is rendered as preformatted code.
 * @const {Set<string>} IMAGE_EXTENSIONS
 * @category Harness UI
 */
const IMAGE_EXTENSIONS = new Set(['png', 'jpg', 'jpeg', 'gif', 'webp', 'bmp', 'ico', 'avif']);
/**
 * @description Lowercase extensions rendered as preformatted code.
 * @summary Covers common source, config, markup, and script extensions.
 * @const {Set<string>} CODE_EXTENSIONS
 * @category Harness UI
 */
const CODE_EXTENSIONS = new Set([
  'ts',
  'tsx',
  'js',
  'jsx',
  'mjs',
  'cjs',
  'json',
  'jsonc',
  'html',
  'htm',
  'css',
  'scss',
  'sass',
  'less',
  'xml',
  'svg',
  'yml',
  'yaml',
  'toml',
  'ini',
  'sh',
  'bash',
  'zsh',
  'py',
  'rb',
  'go',
  'rs',
  'java',
  'kt',
  'kts',
  'c',
  'cc',
  'cpp',
  'h',
  'hpp',
  'cs',
  'php',
  'swift',
  'sql',
  'graphql',
  'gql',
  'vue',
  'svelte',
  'dockerfile',
  'makefile',
]);
/**
 * @description Case-insensitive basenames treated as code files.
 * @summary Matches extensionless build and dependency manifests such as `Dockerfile` and
 * `Makefile`.
 * @const {Set<string>} CODE_BASENAMES
 * @category Harness UI
 */
const CODE_BASENAMES = new Set(['dockerfile', 'makefile', 'gemfile', 'rakefile']);
/**
 * @description Allowed scheme/path prefix for rendered markdown links.
 * @summary Rejects `javascript:` and other active schemes before a link is rendered; only
 * http(s), mailto, absolute paths, fragments, and relative paths are permitted.
 * @const {RegExp} SAFE_SCHEME
 * @category Harness UI
 */
const SAFE_SCHEME = /^(https?:\/\/[^/\\]|mailto:|#|\/(?![/\\])|\.{1,2}\/)/i;

/**
 * @description Check whether a markdown link target is safe to render.
 * @summary Trims the href and tests it against {@link SAFE_SCHEME}.
 * @param {string} href - the raw link target.
 * @returns {boolean} `true` when the target uses an allowed scheme or path.
 * @function isSafeHref
 * @category Harness UI
 */
function isSafeHref(href: string): boolean {
  return SAFE_SCHEME.test(href.trim());
}

/**
 * @description Extract the lowercase extension or code basename from a path.
 * @summary Ignores query/hash suffixes, handles dotfiles such as `.bashrc`, and maps known
 * extensionless basenames (`dockerfile`, `makefile`, and others) to their lowercase basename.
 * @param {string} path - the workspace-relative file path.
 * @returns {string} the normalized extension or basename token.
 * @function extensionOf
 * @category Harness UI
 */
function extensionOf(path: string): string {
  const cleaned = (path ?? '').split(/[?#]/)[0];
  const name = cleaned.split(/[/\\]/).pop() ?? '';
  const lower = name.toLowerCase();
  if (CODE_BASENAMES.has(lower)) return lower;
  if (lower.startsWith('.') && !lower.slice(1).includes('.')) {
    return lower.slice(1);
  }
  const dot = lower.lastIndexOf('.');
  return dot >= 0 ? lower.slice(dot + 1) : '';
}

/**
 * @description Classify a workspace path into a preview rendering mode.
 * @summary Uses {@link extensionOf} and the markdown, image, and code extension sets; unknown
 * extensions fall back to `"text"`.
 * @param {string} path - the workspace-relative file path.
 * @returns {HarnessFilePreviewKind} the rendering mode for the file.
 * @function filePreviewKind
 * @category Harness UI
 */
export function filePreviewKind(path: string): HarnessFilePreviewKind {
  const extension = extensionOf(path);
  if (MARKDOWN_EXTENSIONS.has(extension)) return 'markdown';
  if (IMAGE_EXTENSIONS.has(extension)) return 'image';
  if (CODE_EXTENSIONS.has(extension)) return 'code';
  return 'text';
}

/**
 * @description Tokenize one line of inline markdown into renderable tokens.
 * @summary Recognizes inline code spans, safe markdown links, bold (`**`), and emphasis (`*`
 * or `_`). Unmatched delimiters stay as literal text, and links whose href fails
 * {@link isSafeHref} are left as text.
 * @param {string} text - the inline markdown text to tokenize.
 * @param {boolean} [bold=false] - suppresses link parsing while nested in bold.
 * @returns {InlineToken[]} the ordered inline tokens.
 * @function tokenizeInline
 * @category Harness UI
 */
function tokenizeInline(text: string, bold = false): InlineToken[] {
  const tokens: InlineToken[] = [];
  let buffer = '';
  const flush = (): void => {
    if (buffer.length > 0) {
      tokens.push({ type: 'text', value: buffer });
      buffer = '';
    }
  };
  let index = 0;
  while (index < text.length) {
    const char = text[index];
    if (char === '`') {
      const end = text.indexOf('`', index + 1);
      if (end > index) {
        flush();
        tokens.push({ type: 'code', value: text.slice(index + 1, end) });
        index = end + 1;
        continue;
      }
    }
    if (char === '[' && !bold) {
      const close = text.indexOf(']', index + 1);
      const open = close >= 0 ? text.indexOf('(', close + 1) : -1;
      const end = open >= 0 ? text.indexOf(')', open + 1) : -1;
      if (close > index && open === close + 1 && end > open) {
        const label = text.slice(index + 1, close);
        const href = text.slice(open + 1, end);
        if (isSafeHref(href)) {
          flush();
          tokens.push({ type: 'link', value: label, href: href.trim() });
          index = end + 1;
          continue;
        }
      }
    }
    if (char === '*' && text[index + 1] === '*') {
      const end = text.indexOf('**', index + 2);
      if (end > index + 1) {
        flush();
        tokens.push({ type: 'strong', value: text.slice(index + 2, end) });
        index = end + 2;
        continue;
      }
    }
    if (char === '*' || char === '_') {
      const end = text.indexOf(char, index + 1);
      if (end > index + 1) {
        flush();
        tokens.push({ type: 'em', value: text.slice(index + 1, end) });
        index = end + 1;
        continue;
      }
    }
    buffer += char;
    index += 1;
  }
  flush();
  return tokens;
}

/**
 * @description Parse markdown text into the preview's block model.
 * @summary Supports fenced code, ATX headings, horizontal rules, block quotes, ordered and
 * unordered lists, and paragraphs separated by blank lines. It is intentionally a small
 * subset and never interprets raw HTML.
 * @param {string} source - the markdown source text.
 * @returns {MarkdownBlock[]} the parsed blocks in document order.
 * @function parseMarkdown
 * @category Harness UI
 */
function parseMarkdown(source: string): MarkdownBlock[] {
  const lines = source.replace(/\r\n?/g, '\n').split('\n');
  const blocks: MarkdownBlock[] = [];
  let index = 0;
  const paragraph: string[] = [];

  const flushParagraph = (): void => {
    if (paragraph.length === 0) return;
    blocks.push({ type: 'paragraph', text: paragraph.join(' ').trim() });
    paragraph.length = 0;
  };

  while (index < lines.length) {
    const line = lines[index];
    const trimmed = line.trim();

    const fence = /^```(.*)$/.exec(trimmed);
    if (fence) {
      flushParagraph();
      const lang = fence[1].trim() || undefined;
      const body: string[] = [];
      index += 1;
      while (index < lines.length && !/^```/.test(lines[index].trim())) {
        body.push(lines[index]);
        index += 1;
      }
      index += 1;
      blocks.push({ type: 'code', text: body.join('\n'), ...(lang ? { lang } : {}) });
      continue;
    }

    if (trimmed === '') {
      flushParagraph();
      index += 1;
      continue;
    }

    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      flushParagraph();
      blocks.push({ type: 'hr' });
      index += 1;
      continue;
    }

    const heading = /^(#{1,6})\s+(.*)$/.exec(trimmed);
    if (heading) {
      flushParagraph();
      blocks.push({ type: 'heading', level: heading[1].length, text: heading[2].trim() });
      index += 1;
      continue;
    }

    if (/^>\s?/.test(trimmed)) {
      flushParagraph();
      const quote: string[] = [];
      while (index < lines.length && /^>\s?/.test(lines[index].trim())) {
        quote.push(lines[index].trim().replace(/^>\s?/, ''));
        index += 1;
      }
      blocks.push({ type: 'quote', text: quote.join(' ').trim() });
      continue;
    }

    const ordered = /^\d+\.\s+/.test(trimmed);
    const unordered = /^[-*+]\s+/.test(trimmed);
    if (ordered || unordered) {
      flushParagraph();
      const items: string[] = [];
      const matcher = ordered ? /^\d+\.\s+/ : /^[-*+]\s+/;
      while (index < lines.length) {
        const current = lines[index].trim();
        if (!matcher.test(current)) break;
        items.push(current.replace(matcher, '').trim());
        index += 1;
      }
      blocks.push({ type: 'list', ordered, items });
      continue;
    }

    paragraph.push(trimmed);
    index += 1;
  }

  flushParagraph();
  return blocks;
}

/**
 * @description In-harness preview for workspace files
 * (`ngx-decaf-harness-file-preview`).
 * @summary Renders markdown as a small subset of blocks, images from an authenticated blob
 * URL, and everything else as preformatted text. It is a pure presentational component: the
 * host supplies the path, preview kind, text, and optional image URL. Every visual class comes
 * from {@link harnessFilePreviewTheme}; the host palette follows {@link NgxMediaService}.
 * @class HarnessFilePreviewComponent
 * @category Harness UI
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-harness-file-preview',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DcfSpinnerComponent, DcfTranslatePipe, NgTemplateOutlet],
  templateUrl: './harness-file-preview.component.html',
  styleUrl: './harness-file-preview.component.scss',
})
export class HarnessFilePreviewComponent implements IDecafComponent {
  /** Theme slots of the file preview. */
  protected readonly theme: IHarnessFilePreviewTheme = harnessFilePreviewTheme;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);

  /** Workspace-relative path of the file being previewed. */
  readonly path = input<string>('');
  /** Rendering mode chosen by {@link filePreviewKind}. */
  readonly kind = input<HarnessFilePreviewKind>('text');
  /** Text content for markdown, code, and plain-text previews. */
  readonly text = input<string>('');
  /** Object URL for an image preview, or `null` while loading. */
  readonly imageUrl = input<string | null>(null);
  /** Caller-provided classes joined to the root slot. */
  readonly className = input('');
  /** Unique component instance id. */
  readonly uid = input(`dcf-harness-file-preview-${generateRandomValue()}`);
  /** Application locale. */
  readonly locale = model('');
  /** Whether the component is refreshing. */
  readonly refreshing = model(false);
  /** Whether the component follows the media service's dark palette. */
  readonly enableDarkMode = input(true);

  /** Markdown blocks derived from {@link text}. */
  readonly markdownBlocks = computed(() => parseMarkdown(this.text()));

  /** Root theme classes joined with caller classes. */
  readonly elementClass = computed(() => `${this.theme.root} ${this.className()}`.trim());

  constructor() {
    effect(() => {
      const enabled = this.enableDarkMode();
      const isDark = enabled && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, isDark));
    });
  }

  /**
   * @description Tokenize one line of inline markdown for template rendering.
   * @summary Delegates to {@link tokenizeInline}; the template calls this for paragraph, list,
   * and quote text.
   * @param {string} text - the inline markdown text.
   * @returns {InlineToken[]} the ordered inline tokens.
   * @method
   */
  inline(text: string): InlineToken[] {
    return tokenizeInline(text);
  }
}
