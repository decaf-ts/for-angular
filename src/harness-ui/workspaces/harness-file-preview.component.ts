import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { DcfTranslatePipe } from '@decaf-ts/for-angular';

/**
 * @module for-angular/harness-ui/workspaces/harness-file-preview
 * @description Inline file preview surface (`ngx-decaf-harness-file-preview`).
 * @summary RECONSTRUCTED LOCALLY: upstream `6183eb1e` ships the consumers of
 * this component (the `/harness-ui` export, the workspace files tab and the
 * workspaces page) but never committed the component file itself, so its tree
 * does not build on its own. The public surface below — selector, inputs
 * (`path`, `kind`, `text`, `imageUrl`), `filePreviewKind` and
 * `HarnessFilePreviewKind` — is exactly the one those consumers bind; the
 * extension classification lists are our choice, not upstream content.
 */

/** Rendering modes the preview supports, selected by {@link filePreviewKind}. */
export type HarnessFilePreviewKind = 'text' | 'markdown' | 'code' | 'image';

/** Extensions rendered through the raw blob endpoint as images. */
const IMAGE_EXTENSIONS = ['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg', 'bmp', 'avif', 'ico'];
/** Extensions rendered as Markdown text (plain-text rendering, no HTML). */
const MARKDOWN_EXTENSIONS = ['md', 'markdown', 'mdown', 'mkd'];
/** Extensions rendered as code text. */
const CODE_EXTENSIONS = [
  'ts',
  'tsx',
  'js',
  'jsx',
  'mjs',
  'cjs',
  'json',
  'html',
  'css',
  'scss',
  'less',
  'py',
  'java',
  'go',
  'rs',
  'rb',
  'php',
  'sh',
  'bash',
  'yml',
  'yaml',
  'xml',
  'sql',
  'c',
  'cpp',
  'h',
  'hpp',
  'kt',
  'swift',
];

/**
 * @description Classify one workspace path into its preview rendering mode.
 * @summary Matches the path extension case-insensitively; extension-less or
 * unknown paths fall back to plain text. `image` is the only mode the callers
 * fetch through the raw blob endpoint; every other mode reads bounded text.
 * @param {string} path - workspace-relative file path.
 * @returns {HarnessFilePreviewKind} the rendering mode for the path.
 * @function
 */
export function filePreviewKind(path: string): HarnessFilePreviewKind {
  const dot = path.lastIndexOf('.');
  if (dot < 0 || dot === path.length - 1) return 'text';
  const ext = path.slice(dot + 1).toLowerCase();
  if (IMAGE_EXTENSIONS.includes(ext)) return 'image';
  if (MARKDOWN_EXTENSIONS.includes(ext)) return 'markdown';
  if (CODE_EXTENSIONS.includes(ext)) return 'code';
  return 'text';
}

/**
 * @description Renders one already-loaded file preview payload.
 * @summary Stateless surface: the host loads the content (bounded text or a
 * raw image blob URL) and only decides the mode with {@link filePreviewKind}.
 * Images render an `<img>` when an object URL exists, otherwise the localized
 * "Image preview" placeholder; every other mode renders the text as-is.
 * @class HarnessFilePreviewComponent
 * @category Harness UI
 */
@Component({
  selector: 'ngx-decaf-harness-file-preview',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DcfTranslatePipe],
  host: { class: 'harness-file-preview' },
  template: `
    @if (kind() === 'image') {
      @if (imageUrl(); as url) {
        <img class="harness-file-preview__image" [src]="url" [alt]="path()" />
      } @else {
        <p class="harness-file-preview__fallback" role="status">
          {{ 'harness.workspaces.preview.image' | translate }}
        </p>
      }
    } @else {
      <pre class="harness-file-preview__text" [attr.data-kind]="kind()">{{ text() }}</pre>
    }
  `,
  styles: [
    `
      :host {
        display: block;
        min-width: 0;
        color: var(--dcf-alias-text-primary, CanvasText);
      }
      .harness-file-preview__image {
        max-width: 100%;
        max-height: 24rem;
        display: block;
      }
      .harness-file-preview__text {
        margin: 0;
        overflow: auto;
        font-family: var(--dcf-font-mono, monospace);
        white-space: pre-wrap;
        word-break: break-word;
      }
    `,
  ],
})
export class HarnessFilePreviewComponent {
  /** Workspace-relative path of the previewed file (used as the image alt). */
  readonly path = input<string>('');
  /** Rendering mode selected by the host through {@link filePreviewKind}. */
  readonly kind = input<HarnessFilePreviewKind>('text');
  /** Bounded text content for text, Markdown, and code modes. */
  readonly text = input<string>('');
  /** Object URL for image mode, or `null` while no image is loaded. */
  readonly imageUrl = input<string | null>(null);
}
