import { Component, ElementRef, computed, effect, inject, input, model, signal, untracked } from '@angular/core';
import { DomSanitizer, type SafeHtml } from '@angular/platform-browser';
import { AngularEngineKeys, Dynamic, NgxMediaService, generateRandomValue } from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import { GenuiAssetLoaderService } from '../../genui-asset-loader.service';
import { GenuiI18nService } from '../../i18n/genui-i18n';
import { ensureFlowchartKind, mermaidKind, prepareSankeySource, repairMermaidSource } from '../../mermaid-safe';
import { MERMAID_DIAGRAM_KINDS } from '../../schema';
import type { IGenuiMermaidTheme } from './theme';
import { genuiMermaidTheme } from './theme';

interface MermaidApi {
  initialize(config: Record<string, unknown>): void;
  render(id: string, code: string): Promise<{ svg: string }>;
}

let mermaidSequence = 0;

/**
 * @description Renders Mermaid diagrams through the lazily loaded engine
 * @summary Reads the diagram kind past comments and YAML frontmatter with
 * {@link mermaidKind}, infers a missing flowchart header with
 * {@link ensureFlowchartKind}, validates the kind against
 * {@link MERMAID_DIAGRAM_KINDS}, and loads the engine through
 * {@link GenuiAssetLoaderService}. Sankey sources have their non-ASCII labels
 * encoded before rendering and restored in the SVG with
 * {@link prepareSankeySource}; any render failure retries once with
 * {@link repairMermaidSource} before giving up. The engine renders with
 * `securityLevel: "strict"`, so its own output is trusted as the rendered SVG;
 * every failure renders a localized message instead of raw output.
 *
 * The component renders through an external template and stylesheet, takes its
 * class hooks from {@link genuiMermaidTheme}, implements {@link IDecafComponent},
 * carries `@Dynamic()` so the engine registry can render it by tag, and follows
 * the media service's dark palette through
 * {@link AngularEngineKeys.DARK_PALETTE_CLASS}. The stylesheet compiles the
 * `_genui-palette.scss` dark mixin, so the published package carries the dark
 * `--decaf-*` vocabulary with no extra consumer `styles` entry.
 * @class GenuiMermaidComponent
 * @example
 * ```html
 * <ngx-decaf-genui-mermaid [code]="node.code" />
 * ```
 * @mermaid
 * sequenceDiagram
 *   autonumber
 *   participant C as GenuiMermaidComponent
 *   participant U as mermaid-safe
 *   participant A as GenuiAssetLoaderService
 *   activate C
 *   C->>U: ensureFlowchartKind + mermaidKind (past comments/frontmatter)
 *   U-->>C: normalized source and kind
 *   C->>U: prepareSankeySource (sankey kinds only)
 *   U-->>C: ASCII code and restore()
 *   C->>A: load("mermaid") and render(code)
 *   A-->>C: svg, or throws
 *   alt render throws
 *     C->>U: repairMermaidSource(code)
 *     U-->>C: repaired code, or unchanged
 *     C->>A: render(repaired) when it changed
 *     A-->>C: svg, or throws again
 *   end
 *   C->>U: restore(svg) (sankey kinds only)
 *   U-->>C: svg with original labels
 *   C->>C: trust the SVG root, or set a localized failure
 *   deactivate C
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-genui-mermaid',
  templateUrl: './genui-mermaid.component.html',
  styleUrl: './genui-mermaid.component.scss',
  standalone: true,
})
export class GenuiMermaidComponent implements IDecafComponent {
  /** Theme slots (published class hooks) of the Mermaid renderer. */
  protected readonly theme: IGenuiMermaidTheme = genuiMermaidTheme;
  private readonly assets = inject(GenuiAssetLoaderService);
  private readonly sanitizer = inject(DomSanitizer);
  private readonly i18n = inject(GenuiI18nService);
  private readonly mediaService = inject(NgxMediaService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /** @description Mermaid source; first token must be an allowlisted kind. */
  readonly code = input<string>('');
  /** Caller-provided classes joined to the root slot. */
  readonly className = input('');
  /** Unique component instance id. */
  readonly uid = input(`dcf-genui-mermaid-${generateRandomValue()}`);
  /** Application locale. */
  readonly locale = model('');
  /** Whether the component is refreshing. */
  readonly refreshing = model(false);
  /** Whether the component follows the media service's dark palette. */
  readonly enableDarkMode = input(true);

  /** @description Sanitized SVG ready to render, or `null`. */
  readonly html = signal<SafeHtml | null>(null);
  /** @description Whether the last render attempt failed. */
  readonly failed = signal(false);
  /** @description Localized failure message. */
  readonly failureText = signal(this.i18n.t('mermaid.failed'));
  /** @description Localized loading message. */
  readonly loadingText = this.i18n.t('map.loading');

  /** Root theme classes joined with caller classes. */
  readonly elementClass = computed(() => `${this.theme.root} ${this.className()}`.trim());

  constructor() {
    effect(() => {
      const code = this.code();
      void this.render(code);
    });

    effect(() => {
      const enabled = this.enableDarkMode();
      const isDark = enabled && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, isDark));
    });
  }

  /**
   * @description Normalize, validate, and render the current Mermaid source
   * @summary Detects the kind past comments/frontmatter, prepares sankey labels,
   * renders once, and on failure retries with repaired source before falling
   * back to a localized error.
   * @param {string} code Raw Mermaid source.
   * @returns {Promise<void>} Resolves after the html/failed signals settle.
   */
  private async render(code: string): Promise<void> {
    this.html.set(null);
    this.failed.set(false);
    if (code.trim() === '') {
      this.failed.set(true);
      return;
    }
    const source = ensureFlowchartKind(code);
    const kind = mermaidKind(source);
    if (!MERMAID_DIAGRAM_KINDS.has(kind)) {
      this.failed.set(true);
      this.failureText.set(this.i18n.t('mermaid.unsupported', { kind: kind || '?' }));
      return;
    }
    const sankey = /^sankey(-beta)?$/i.test(kind) ? prepareSankeySource(source) : null;
    const renderCode = sankey === null ? source : sankey.code;
    try {
      const svg = await this.renderSource(renderCode);
      if (svg === null) {
        this.failed.set(true);
        return;
      }
      this.applySvg(sankey === null ? svg : sankey.restore(svg));
    } catch {
      const repaired = repairMermaidSource(renderCode);
      if (repaired === renderCode) {
        this.failed.set(true);
        this.failureText.set(this.i18n.t('mermaid.failed'));
        return;
      }
      try {
        const svg = await this.renderSource(repaired);
        if (svg === null) {
          this.failed.set(true);
          return;
        }
        this.applySvg(sankey === null ? svg : sankey.restore(svg));
      } catch {
        this.failed.set(true);
        this.failureText.set(this.i18n.t('mermaid.failed'));
      }
    }
  }

  /**
   * @description Render one code string through the lazily loaded engine
   * @param {string} code Mermaid source to render.
   * @returns {Promise<string|null>} The rendered SVG, or `null` when empty.
   */
  private async renderSource(code: string): Promise<string | null> {
    const engine = (await this.assets.load('mermaid')) as MermaidApi;
    engine.initialize({ startOnLoad: false, securityLevel: 'strict', suppressErrorRendering: true });
    const id = `genui-mermaid-${++mermaidSequence}`;
    const result = await engine.render(id, code);
    return result.svg;
  }

  /**
   * @description Publish engine-rendered SVG as trusted HTML
   * @summary The Mermaid engine renders with `securityLevel: "strict"`, so its
   * own output (labels, scoped `<style>`, `<foreignObject>`) is already treating
   * the source as untrusted data; re-running it through the GenUI author-SVG
   * allowlist would strip presentation and labels. Only a well-formed `<svg>`
   * root is accepted; anything else marks the render failed.
   * @param {string} svg Rendered SVG, possibly already label-restored.
   * @returns {void}
   */
  private applySvg(svg: string): void {
    const cleaned = svg.trim();
    if (!/^<svg[\s>]/i.test(cleaned)) {
      this.failed.set(true);
      return;
    }
    this.html.set(this.sanitizer.bypassSecurityTrustHtml(cleaned));
  }

  readonly resolved = computed(() => this.html() !== null);
}
