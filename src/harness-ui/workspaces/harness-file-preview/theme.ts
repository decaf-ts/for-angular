/**
 * @module harness-ui/workspaces/harness-file-preview/theme
 * @description Theme and preview-model types of the harness workspace file preview.
 * @summary Holds the class slots rendered by
 * {@link HarnessFilePreviewComponent} and the block/inline model produced by its markdown
 * parser. Every slot is a plain Tailwind class string; a class that changes between palettes
 * carries its `dark:` counterpart in the same string.
 */

/**
 * @description Rendering mode selected for a workspace file preview.
 * @summary `"markdown"` renders the lightweight markdown view, `"image"` renders an
 * authenticated blob URL, `"code"` and `"text"` render preformatted content without syntax
 * highlighting.
 * @typedef {("markdown"|"image"|"text"|"code")} HarnessFilePreviewKind
 * @category Harness UI
 */
export type HarnessFilePreviewKind = 'markdown' | 'image' | 'text' | 'code';

/**
 * @description Block kinds emitted by the markdown parser.
 * @summary Covers headings, paragraphs, lists, fenced code blocks, block quotes, and
 * horizontal rules.
 * @typedef {("heading"|"paragraph"|"list"|"code"|"quote"|"hr")} MarkdownBlockType
 * @category Harness UI
 */
export type MarkdownBlockType = 'heading' | 'paragraph' | 'list' | 'code' | 'quote' | 'hr';

/**
 * @description One parsed markdown block rendered by the preview template.
 * @summary Heading levels and list items are optional because they only apply to the matching
 * block type; `lang` is the trimmed fence info string.
 * @interface MarkdownBlock
 * @category Harness UI
 */
export interface MarkdownBlock {
  readonly type: MarkdownBlockType;
  readonly level?: number;
  readonly text?: string;
  readonly lang?: string;
  readonly ordered?: boolean;
  readonly items?: readonly string[];
}

/**
 * @description Inline token kinds produced by the inline markdown tokenizer.
 * @summary Covers plain text, inline code, bold, emphasis, and safe links.
 * @typedef {("text"|"code"|"strong"|"em"|"link")} InlineTokenType
 * @category Harness UI
 */
export type InlineTokenType = 'text' | 'code' | 'strong' | 'em' | 'link';

/**
 * @description One parsed inline token rendered inside a markdown block.
 * @summary `href` is present for `"link"` tokens and has already passed the component's safe
 * href policy.
 * @interface InlineToken
 * @category Harness UI
 */
export interface InlineToken {
  readonly type: InlineTokenType;
  readonly value: string;
  readonly href?: string;
}

/**
 * @description Tailwind class slots rendered by the harness workspace file preview.
 * @summary Every slot is a plain Tailwind class string with its `dark:` counterparts in the
 * same string, so light and dark never drift apart. Heading slots are keyed by markdown
 * heading level; level 6 renders through {@link IHarnessFilePreviewTheme.heading5}.
 * @property {string} root - Host hook class, layout and base text palette.
 * @property {string} surface - Scrollable preview surface that fills the available box.
 * @property {string} image - Authenticated blob image fitted inside the surface.
 * @property {string} loading - Image-loading row that hosts the spinner and its text.
 * @property {string} pre - Preformatted block for code and plain-text previews.
 * @property {string} codeBlock - Fenced markdown code block surface.
 * @property {string} markdown - Markdown document container and body typography.
 * @property {string} heading1 - Level-1 markdown heading.
 * @property {string} heading2 - Level-2 markdown heading.
 * @property {string} heading3 - Level-3 markdown heading.
 * @property {string} heading4 - Level-4 markdown heading.
 * @property {string} heading5 - Level-5 and level-6 markdown heading.
 * @property {string} list - Ordered and unordered list layout; the marker style is bound in
 * the template.
 * @property {string} quote - Block-quote rule and muted text.
 * @property {string} hr - Horizontal rule.
 * @property {string} link - Safe markdown link.
 * @property {string} empty - Loading text beside the spinner.
 * @interface IHarnessFilePreviewTheme
 * @memberOf module:harness-ui/workspaces/harness-file-preview/theme
 */
export interface IHarnessFilePreviewTheme {
  readonly root: string;
  readonly surface: string;
  readonly image: string;
  readonly loading: string;
  readonly pre: string;
  readonly codeBlock: string;
  readonly markdown: string;
  readonly heading1: string;
  readonly heading2: string;
  readonly heading3: string;
  readonly heading4: string;
  readonly heading5: string;
  readonly list: string;
  readonly quote: string;
  readonly hr: string;
  readonly link: string;
  readonly empty: string;
}

/**
 * @description Theme of the harness workspace file preview.
 * @summary `as const satisfies` keeps the class strings literal while the compiler enforces
 * that every slot of {@link IHarnessFilePreviewTheme} is covered.
 * @const harnessFilePreviewTheme
 * @type {IHarnessFilePreviewTheme}
 * @memberOf module:harness-ui/workspaces/harness-file-preview/theme
 */
export const harnessFilePreviewTheme = {
  root: 'harness-file-preview flex min-h-0 flex-1 flex-col text-gray-900 dark:text-white',
  surface: 'harness-file-preview__surface flex min-h-0 flex-1 flex-col overflow-auto',
  image: 'harness-file-preview__image m-auto block max-h-full max-w-full object-contain',
  loading: 'flex items-center gap-2 p-2 text-sm text-gray-500 dark:text-gray-400',
  pre: 'harness-file-preview__pre m-0 overflow-auto whitespace-pre p-2 font-mono text-[0.78rem] leading-normal [tab-size:2]',
  codeBlock:
    'harness-file-preview__pre m-0 overflow-x-auto whitespace-pre rounded-lg bg-gray-100 p-3 font-mono text-[0.78rem] leading-normal [tab-size:2] dark:bg-white/[0.06]',
  markdown: 'harness-file-preview__markdown p-2 text-sm leading-relaxed [overflow-wrap:anywhere]',
  heading1: 'mt-4 mb-2 text-[1.35rem] font-semibold leading-tight text-gray-900 dark:text-white',
  heading2: 'mt-4 mb-2 text-[1.2rem] font-semibold leading-tight text-gray-900 dark:text-white',
  heading3: 'mt-4 mb-2 text-[1.05rem] font-semibold leading-tight text-gray-900 dark:text-white',
  heading4: 'mt-4 mb-2 text-base font-semibold leading-tight text-gray-900 dark:text-white',
  heading5: 'mt-4 mb-2 text-sm font-semibold leading-tight text-gray-900 dark:text-white',
  list: 'my-2 space-y-1 ps-6',
  quote: 'my-3 border-s-2 border-gray-300 ps-3 text-gray-600 dark:border-gray-600 dark:text-gray-300',
  hr: 'my-4 border-0 border-t border-gray-200 dark:border-gray-700',
  link: 'text-primary-600 underline underline-offset-2 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300',
  empty: 'harness-file-preview__empty m-0 text-xs text-gray-500 dark:text-gray-400',
} as const satisfies IHarnessFilePreviewTheme;
