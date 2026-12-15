import { NgTemplateOutlet } from "@angular/common";
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from "@angular/core";
import { DecafTranslatePipe } from "@decaf-ts/for-angular";

/**
 * @description Rendering mode selected for a workspace file preview.
 * @summary `"markdown"` renders the lightweight markdown view, `"image"`
 * renders an authenticated blob URL, `"code"` and `"text"` render preformatted
 * content without syntax highlighting.
 * @typedef {("markdown"|"image"|"text"|"code")} HarnessFilePreviewKind
 * @category Harness UI
 */
export type HarnessFilePreviewKind = "markdown" | "image" | "text" | "code";

/**
 * @description Block kinds emitted by {@link parseMarkdown}.
 * @summary Covers headings, paragraphs, lists, fenced code blocks, block
 * quotes, and horizontal rules.
 * @typedef {("heading"|"paragraph"|"list"|"code"|"quote"|"hr")} BlockType
 * @category Harness UI
 */
type BlockType = "heading" | "paragraph" | "list" | "code" | "quote" | "hr";

/**
 * @description One parsed markdown block rendered by the preview template.
 * @summary Heading levels and list items are optional because they only apply
 * to the matching block type; `lang` is the trimmed fence info string.
 * @interface MarkdownBlock
 * @category Harness UI
 */
interface MarkdownBlock {
  readonly type: BlockType;
  readonly level?: number;
  readonly text?: string;
  readonly lang?: string;
  readonly ordered?: boolean;
  readonly items?: readonly string[];
}

/**
 * @description Inline token kinds produced by {@link tokenizeInline}.
 * @summary Covers plain text, inline code, bold, emphasis, and safe links.
 * @typedef {("text"|"code"|"strong"|"em"|"link")} InlineType
 * @category Harness UI
 */
type InlineType = "text" | "code" | "strong" | "em" | "link";

/**
 * @description One parsed inline token rendered inside a markdown block.
 * @summary `href` is present for `"link"` tokens and has already passed
 * {@link isSafeHref}.
 * @interface InlineToken
 * @category Harness UI
 */
interface InlineToken {
  readonly type: InlineType;
  readonly value: string;
  readonly href?: string;
}

/**
 * @description Lowercase extensions rendered with the markdown viewer.
 * @summary Includes `md`, `markdown`, and `mdx`.
 * @const {Set<string>} MARKDOWN_EXTENSIONS
 * @category Harness UI
 */
const MARKDOWN_EXTENSIONS = new Set(["md", "markdown", "mdx"]);
/**
 * @description Lowercase extensions rendered as inline images.
 * @summary Covers common raster formats (`png`, `jpg`, `jpeg`, `gif`, `webp`,
 * `bmp`, `ico`, `avif`); vector `svg` is rendered as preformatted code.
 * @const {Set<string>} IMAGE_EXTENSIONS
 * @category Harness UI
 */
const IMAGE_EXTENSIONS = new Set([
  "png",
  "jpg",
  "jpeg",
  "gif",
  "webp",
  "bmp",
  "ico",
  "avif",
]);
/**
 * @description Lowercase extensions rendered as preformatted code.
 * @summary Covers common source, config, markup, and script extensions.
 * @const {Set<string>} CODE_EXTENSIONS
 * @category Harness UI
 */
const CODE_EXTENSIONS = new Set([
  "ts",
  "tsx",
  "js",
  "jsx",
  "mjs",
  "cjs",
  "json",
  "jsonc",
  "html",
  "htm",
  "css",
  "scss",
  "sass",
  "less",
  "xml",
  "svg",
  "yml",
  "yaml",
  "toml",
  "ini",
  "sh",
  "bash",
  "zsh",
  "py",
  "rb",
  "go",
  "rs",
  "java",
  "kt",
  "kts",
  "c",
  "cc",
  "cpp",
  "h",
  "hpp",
  "cs",
  "php",
  "swift",
  "sql",
  "graphql",
  "gql",
  "vue",
  "svelte",
  "dockerfile",
  "makefile",
]);
/**
 * @description Case-insensitive basenames treated as code files.
 * @summary Matches extensionless build and dependency manifests such as
 * `Dockerfile` and `Makefile`.
 * @const {Set<string>} CODE_BASENAMES
 * @category Harness UI
 */
const CODE_BASENAMES = new Set(["dockerfile", "makefile", "gemfile", "rakefile"]);
/**
 * @description Allowed scheme/path prefix for rendered markdown links.
 * @summary Rejects `javascript:` and other active schemes before a link is
 * rendered; only http(s), mailto, absolute paths, fragments, and relative paths
 * are permitted.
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
 * @summary Ignores query/hash suffixes, handles dotfiles such as `.bashrc`, and
 * maps known extensionless basenames (`dockerfile`, `makefile`, and others) to
 * their lowercase basename.
 * @param {string} path - the workspace-relative file path.
 * @returns {string} the normalized extension or basename token.
 * @function extensionOf
 * @category Harness UI
 */
function extensionOf(path: string): string {
  const cleaned = (path ?? "").split(/[?#]/)[0];
  const name = cleaned.split(/[/\\]/).pop() ?? "";
  const lower = name.toLowerCase();
  if (CODE_BASENAMES.has(lower)) return lower;
  if (lower.startsWith(".") && !lower.slice(1).includes(".")) {
    return lower.slice(1);
  }
  const dot = lower.lastIndexOf(".");
  return dot >= 0 ? lower.slice(dot + 1) : "";
}

/**
 * @description Classify a workspace path into a preview rendering mode.
 * @summary Uses {@link extensionOf} and the markdown, image, and code
 * extension sets; unknown extensions fall back to `"text"`.
 * @param {string} path - the workspace-relative file path.
 * @returns {HarnessFilePreviewKind} the rendering mode for the file.
 * @function filePreviewKind
 * @category Harness UI
 */
export function filePreviewKind(path: string): HarnessFilePreviewKind {
  const extension = extensionOf(path);
  if (MARKDOWN_EXTENSIONS.has(extension)) return "markdown";
  if (IMAGE_EXTENSIONS.has(extension)) return "image";
  if (CODE_EXTENSIONS.has(extension)) return "code";
  return "text";
}

/**
 * @description Tokenize one line of inline markdown into renderable tokens.
 * @summary Recognizes inline code spans, safe markdown links, bold (`**`), and
 * emphasis (`*` or `_`). Unmatched delimiters stay as literal text, and links
 * whose href fails {@link isSafeHref} are left as text.
 * @param {string} text - the inline markdown text to tokenize.
 * @param {boolean} [bold=false] - suppresses link parsing while nested in bold.
 * @returns {InlineToken[]} the ordered inline tokens.
 * @function tokenizeInline
 * @category Harness UI
 */
function tokenizeInline(text: string, bold = false): InlineToken[] {
  const tokens: InlineToken[] = [];
  let buffer = "";
  const flush = (): void => {
    if (buffer.length > 0) {
      tokens.push({ type: "text", value: buffer });
      buffer = "";
    }
  };
  let index = 0;
  while (index < text.length) {
    const char = text[index];
    if (char === "`") {
      const end = text.indexOf("`", index + 1);
      if (end > index) {
        flush();
        tokens.push({ type: "code", value: text.slice(index + 1, end) });
        index = end + 1;
        continue;
      }
    }
    if (char === "[" && !bold) {
      const close = text.indexOf("]", index + 1);
      const open = close >= 0 ? text.indexOf("(", close + 1) : -1;
      const end = open >= 0 ? text.indexOf(")", open + 1) : -1;
      if (close > index && open === close + 1 && end > open) {
        const label = text.slice(index + 1, close);
        const href = text.slice(open + 1, end);
        if (isSafeHref(href)) {
          flush();
          tokens.push({ type: "link", value: label, href: href.trim() });
          index = end + 1;
          continue;
        }
      }
    }
    if (char === "*" && text[index + 1] === "*") {
      const end = text.indexOf("**", index + 2);
      if (end > index + 1) {
        flush();
        tokens.push({ type: "strong", value: text.slice(index + 2, end) });
        index = end + 2;
        continue;
      }
    }
    if (char === "*" || char === "_") {
      const end = text.indexOf(char, index + 1);
      if (end > index + 1) {
        flush();
        tokens.push({ type: "em", value: text.slice(index + 1, end) });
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
 * @summary Supports fenced code, ATX headings, horizontal rules, block quotes,
 * ordered and unordered lists, and paragraphs separated by blank lines. It is
 * intentionally a small subset and never interprets raw HTML.
 * @param {string} source - the markdown source text.
 * @returns {MarkdownBlock[]} the parsed blocks in document order.
 * @function parseMarkdown
 * @category Harness UI
 */
function parseMarkdown(source: string): MarkdownBlock[] {
  const lines = source.replace(/\r\n?/g, "\n").split("\n");
  const blocks: MarkdownBlock[] = [];
  let index = 0;
  const paragraph: string[] = [];

  const flushParagraph = (): void => {
    if (paragraph.length === 0) return;
    blocks.push({ type: "paragraph", text: paragraph.join(" ").trim() });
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
      blocks.push({ type: "code", text: body.join("\n"), ...(lang ? { lang } : {}) });
      continue;
    }

    if (trimmed === "") {
      flushParagraph();
      index += 1;
      continue;
    }

    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      flushParagraph();
      blocks.push({ type: "hr" });
      index += 1;
      continue;
    }

    const heading = /^(#{1,6})\s+(.*)$/.exec(trimmed);
    if (heading) {
      flushParagraph();
      blocks.push({ type: "heading", level: heading[1].length, text: heading[2].trim() });
      index += 1;
      continue;
    }

    if (/^>\s?/.test(trimmed)) {
      flushParagraph();
      const quote: string[] = [];
      while (index < lines.length && /^>\s?/.test(lines[index].trim())) {
        quote.push(lines[index].trim().replace(/^>\s?/, ""));
        index += 1;
      }
      blocks.push({ type: "quote", text: quote.join(" ").trim() });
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
        items.push(current.replace(matcher, "").trim());
        index += 1;
      }
      blocks.push({ type: "list", ordered, items });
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
 * @summary Renders markdown as a small subset of blocks, images from an
 * authenticated blob URL, and everything else as preformatted text. It is a
 * pure presentational component: the host supplies the path, preview kind,
 * text, and optional image URL.
 * @class HarnessFilePreviewComponent
 * @category Harness UI
 */
@Component({
  selector: "ngx-decaf-harness-file-preview",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DecafTranslatePipe, NgTemplateOutlet],
  host: { class: "harness-file-preview" },
  template: `
    <div
      class="harness-file-preview__surface"
      [attr.data-preview-kind]="kind()"
    >
      @switch (kind()) {
        @case ("image") {
          @if (imageUrl(); as src) {
            <img
              class="harness-file-preview__image"
              [src]="src"
              [alt]="path() || ('harness.workspaces.preview.image' | translate)"
            />
          } @else {
            <p class="harness-file-preview__empty" role="status">
              {{ "harness.workspaces.fileLoading" | translate }}
            </p>
          }
        }
        @case ("markdown") {
          <div class="harness-file-preview__markdown">
            @for (block of markdownBlocks(); track $index) {
              @switch (block.type) {
                @case ("heading") {
                  @switch (block.level) {
                    @case (1) {
                      <h1>{{ block.text }}</h1>
                    }
                    @case (2) {
                      <h2>{{ block.text }}</h2>
                    }
                    @case (3) {
                      <h3>{{ block.text }}</h3>
                    }
                    @case (4) {
                      <h4>{{ block.text }}</h4>
                    }
                    @default {
                      <h5>{{ block.text }}</h5>
                    }
                  }
                }
                @case ("code") {
                  <pre><code [attr.data-lang]="block.lang ?? ''">{{ block.text }}</code></pre>
                }
                @case ("list") {
                  @if (block.ordered) {
                    <ol>
                      @for (item of block.items ?? []; track $index) {
                        <li>
                          @for (token of inline(item); track $index) {
                            <ng-container
                              [ngTemplateOutlet]="tokenTpl"
                              [ngTemplateOutletContext]="{ $implicit: token }"
                            />
                          }
                        </li>
                      }
                    </ol>
                  } @else {
                    <ul>
                      @for (item of block.items ?? []; track $index) {
                        <li>
                          @for (token of inline(item); track $index) {
                            <ng-container
                              [ngTemplateOutlet]="tokenTpl"
                              [ngTemplateOutletContext]="{ $implicit: token }"
                            />
                          }
                        </li>
                      }
                    </ul>
                  }
                }
                @case ("quote") {
                  <blockquote>
                    @for (token of inline(block.text ?? ""); track $index) {
                      <ng-container
                        [ngTemplateOutlet]="tokenTpl"
                        [ngTemplateOutletContext]="{ $implicit: token }"
                      />
                    }
                  </blockquote>
                }
                @case ("hr") {
                  <hr />
                }
                @default {
                  <p>
                    @for (token of inline(block.text ?? ""); track $index) {
                      <ng-container
                        [ngTemplateOutlet]="tokenTpl"
                        [ngTemplateOutletContext]="{ $implicit: token }"
                      />
                    }
                  </p>
                }
              }
            }
          </div>
        }
        @default {
          <pre class="harness-file-preview__pre">{{ text() }}</pre>
        }
      }
    </div>

    <ng-template #tokenTpl let-token>
      @switch (token.type) {
        @case ("code") {
          <code>{{ token.value }}</code>
        }
        @case ("strong") {
          <strong>{{ token.value }}</strong>
        }
        @case ("em") {
          <em>{{ token.value }}</em>
        }
        @case ("link") {
          <a [href]="token.href" target="_blank" rel="noopener noreferrer">{{ token.value }}</a>
        }
        @default {
          {{ token.value }}
        }
      }
    </ng-template>
  `,
  styles: [
    `
      :host {
        display: flex;
        flex-direction: column;
        min-height: 0;
        flex: 1 1 auto;
        color: var(--dcf-alias-text-primary, CanvasText);
      }
      .harness-file-preview__surface {
        display: flex;
        flex-direction: column;
        min-height: 0;
        flex: 1 1 auto;
        overflow: auto;
      }
      .harness-file-preview__image {
        display: block;
        max-width: 100%;
        max-height: 100%;
        margin: auto;
        object-fit: contain;
      }
      .harness-file-preview__pre {
        margin: 0;
        padding: var(--dcf-alias-space-2, 0.5rem);
        overflow: auto;
        font-family: var(--dcf-alias-font-mono, ui-monospace, monospace);
        font-size: 0.78rem;
        line-height: 1.5;
        white-space: pre;
        tab-size: 2;
      }
      .harness-file-preview__markdown {
        padding: var(--dcf-alias-space-2, 0.5rem);
        font-size: 0.875rem;
        line-height: 1.6;
        overflow-wrap: anywhere;
      }
      .harness-file-preview__markdown h1,
      .harness-file-preview__markdown h2,
      .harness-file-preview__markdown h3,
      .harness-file-preview__markdown h4,
      .harness-file-preview__markdown h5 {
        margin: 1em 0 0.5em;
        line-height: 1.3;
      }
      .harness-file-preview__markdown h1 { font-size: 1.35rem; }
      .harness-file-preview__markdown h2 { font-size: 1.2rem; }
      .harness-file-preview__markdown h3 { font-size: 1.05rem; }
      .harness-file-preview__markdown p { margin: 0.5em 0; }
      .harness-file-preview__markdown ul,
      .harness-file-preview__markdown ol { margin: 0.5em 0; padding-inline-start: 1.4em; }
      .harness-file-preview__markdown code {
        font-family: var(--dcf-alias-font-mono, ui-monospace, monospace);
        font-size: 0.85em;
        padding: 0.1em 0.35em;
        border-radius: 4px;
        background: var(--dcf-alias-code-bg, color-mix(in srgb, CanvasText 8%, Canvas));
      }
      .harness-file-preview__markdown pre {
        overflow-x: auto;
        padding: 0.75rem;
        border-radius: 8px;
        background: var(--dcf-alias-code-bg, color-mix(in srgb, CanvasText 8%, Canvas));
      }
      .harness-file-preview__markdown pre code { padding: 0; background: transparent; }
      .harness-file-preview__markdown blockquote {
        margin: 0.75em 0;
        padding-inline-start: 0.85em;
        border-inline-start: 3px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 16%, transparent));
        color: var(--dcf-alias-text-secondary, color-mix(in srgb, CanvasText 78%, Canvas));
      }
      .harness-file-preview__markdown hr {
        border: 0;
        border-top: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 16%, transparent));
        margin: 1em 0;
      }
      .harness-file-preview__markdown a {
        color: var(--dcf-alias-brand-primary, Highlight);
        text-decoration: underline;
      }
      .harness-file-preview__empty {
        margin: 0;
        padding: var(--dcf-alias-space-2, 0.5rem);
        font-size: 0.8rem;
        opacity: 0.75;
      }
    `,
  ],
})
export class HarnessFilePreviewComponent {
  /** Workspace-relative path of the file being previewed. */
  readonly path = input<string>("");
  /** Rendering mode chosen by {@link filePreviewKind}. */
  readonly kind = input<HarnessFilePreviewKind>("text");
  /** Text content for markdown, code, and plain-text previews. */
  readonly text = input<string>("");
  /** Object URL for an image preview, or `null` while loading. */
  readonly imageUrl = input<string | null>(null);

  /** Markdown blocks derived from {@link text}. */
  readonly markdownBlocks = computed(() => parseMarkdown(this.text()));

  /**
   * @description Tokenize one line of inline markdown for template rendering.
   * @summary Delegates to {@link tokenizeInline}; the template calls this for
   * paragraph, list, and quote text.
   * @param {string} text - the inline markdown text.
   * @returns {InlineToken[]} the ordered inline tokens.
   * @method
   */
  inline(text: string): InlineToken[] {
    return tokenizeInline(text);
  }
}
