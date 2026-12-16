import { DOCUMENT } from '@angular/common';
import {
  Component,
  ElementRef,
  type OnDestroy,
  type OnInit,
  SecurityContext,
  computed,
  effect,
  inject,
  input,
  model,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { DomSanitizer, type SafeHtml } from '@angular/platform-browser';
import {
  AngularEngineKeys,
  DcfAlertComponent,
  Dynamic,
  NgxMediaService,
  generateRandomValue,
} from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import type { IGenuiVisualTheme } from './theme';
import { genuiVisualTheme } from './theme';
import { GenuiI18nService } from '../../i18n/genui-i18n';
import { GENUI_LIMITS } from '../../limits';
import {
  GENUI_VISUAL_BRIDGE,
  MAX_VISUAL_ERROR_LENGTH,
  MAX_VISUAL_FRAME_HEIGHT,
  buildVisualDocument,
  readVisualTheme,
} from '../../visual-document';

/**
 * @description Renders a freeform GenUI `visual` node in an isolated iframe
 * @summary The model-authored HTML is never inserted into the host DOM. It is
 * composed into a nested, sandboxed `srcdoc` document (see
 * {@link buildVisualDocument}) with a strict no-network CSP and
 * `sandbox="allow-scripts"` only, then bridged to the host through
 * source-checked `postMessage`. The component relays theme tokens down, clamps
 * and applies the child-reported height, surfaces child errors, and shows a
 * localized structured rejection for blank, non-string, or oversized input
 * without ever executing it. Both alert surfaces render through the library
 * `ngx-decaf-alert` (permanent and unanimated), so the `error` and `invalid`
 * hooks, their `role="alert"` and their palette live on the alert surface; the
 * component stylesheet only spaces them under the frame.
 *
 * The component renders through an external template and stylesheet, takes its
 * class hooks from {@link genuiVisualTheme}, implements {@link IDecafComponent},
 * carries `@Dynamic()` so the engine registry can render it by tag, and follows
 * the media service's dark palette through
 * {@link AngularEngineKeys.DARK_PALETTE_CLASS}. The stylesheet compiles the
 * `_genui-palette.scss` dark mixin, so the published package carries the dark
 * `--decaf-*` vocabulary with no extra consumer `styles` entry.
 * @class GenuiVisualComponent
 * @example
 * ```html
 * <ngx-decaf-genui-visual [html]="node.html" [title]="node.title ?? null" />
 * ```
 * @mermaid
 * sequenceDiagram
 *   autonumber
 *   participant Host as Angular host
 *   participant Outer as Outer srcdoc document
 *   participant Child as Sandboxed fragment
 *   activate Host
 *   Host->>Outer: assign composed srcdoc (buildVisualDocument)
 *   deactivate Host
 *   activate Outer
 *   Outer->>Child: mount nested sandboxed iframe
 *   deactivate Outer
 *   activate Child
 *   Child-->>Outer: ready
 *   deactivate Child
 *   activate Outer
 *   Outer-->>Host: relay ready (source-checked)
 *   deactivate Outer
 *   activate Host
 *   Host->>Outer: bounded theme tokens (on load and theme mutation)
 *   deactivate Host
 *   activate Outer
 *   Outer->>Child: forward theme
 *   deactivate Outer
 *   activate Child
 *   Child-->>Outer: height / error
 *   deactivate Child
 *   activate Outer
 *   Outer-->>Host: relay height / error (origin "null")
 *   deactivate Outer
 *   activate Host
 *   Host->>Host: clamp height, surface or clear error
 *   deactivate Host
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-genui-visual',
  templateUrl: './genui-visual.component.html',
  styleUrl: './genui-visual.component.scss',
  imports: [DcfAlertComponent],
  standalone: true,
})
export class GenuiVisualComponent implements IDecafComponent, OnInit, OnDestroy {
  /** Theme slots (published class hooks) of the visual renderer. */
  protected readonly theme: IGenuiVisualTheme = genuiVisualTheme;
  private readonly doc = inject(DOCUMENT);
  private readonly sanitizer = inject(DomSanitizer);
  private readonly i18n = inject(GenuiI18nService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);
  private readonly frame = viewChild<ElementRef<HTMLIFrameElement>>('frame');

  /** @description Candidate HTML fragment from the `visual` node. */
  readonly html = input<unknown>('');
  /** @description Optional accessible heading for the visual. */
  readonly title = input<string | null>(null);
  /** Caller-provided classes joined to the root slot. */
  readonly className = input('');
  /** Unique component instance id. */
  readonly uid = input(`dcf-genui-visual-${generateRandomValue()}`);
  /** Application locale. */
  readonly locale = model('');
  /** Whether the component is refreshing. */
  readonly refreshing = model(false);
  /** Whether the component follows the media service's dark palette. */
  readonly enableDarkMode = input(true);

  /** @description Child-reported height, clamped to the renderer ceiling. */
  readonly height = signal<number | null>(null);
  /** @description Most recent child-reported error, if any. */
  readonly error = signal<string | null>(null);

  /** @description Maximum accepted HTML length. */
  readonly limit = GENUI_LIMITS.maxCode;

  /** Root theme classes joined with caller classes. */
  readonly elementClass = computed(() => `${this.theme.root} ${this.className()}`.trim());

  /** @description Whether the fragment is safe to attempt to render. */
  readonly renderable = computed<boolean>(() => {
    const html = this.html();
    return typeof html === 'string' && html.length > 0 && html.length <= GENUI_LIMITS.maxCode && html.trim().length > 0;
  });

  /** @description Accessible iframe title, falling back to a localized label. */
  readonly frameTitle = computed<string>(() => {
    const heading = this.title();
    return typeof heading === 'string' && heading.trim().length > 0 ? heading : this.i18n.t('visual.label');
  });

  /** @description Escaped, fully sandboxed document assigned to `srcdoc`. */
  readonly document = computed<SafeHtml>(() => {
    const html = this.html();
    const fragment = typeof html === 'string' ? html : '';
    return this.sanitizer.bypassSecurityTrustHtml(buildVisualDocument(fragment, this.frameTitle(), this.i18n.locale()));
  });

  private observer: MutationObserver | null = null;

  constructor() {
    effect(() => {
      this.html();
      this.height.set(null);
      this.error.set(null);
    });

    effect(() => {
      const enabled = this.enableDarkMode();
      const isDark = enabled && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, isDark));
    });
  }

  ngOnInit(): void {
    const view = this.doc.defaultView;
    if (view !== null) view.addEventListener('message', this.onMessage);
  }

  ngOnDestroy(): void {
    const view = this.doc.defaultView;
    if (view !== null) view.removeEventListener('message', this.onMessage);
    this.observer?.disconnect();
    this.observer = null;
  }

  /**
   * @description Localize a GenUI chrome key
   * @summary Resolves a renderer dictionary key against the active locale, with
   * the supplied placeholders interpolated. Used by the template for the invalid
   * and error messages so no user-facing string is hardcoded.
   * @param {string} key Dictionary key.
   * @param {Record<string, string|number>} [params] Placeholder values.
   * @returns {string} Localized text.
   */
  t(key: Parameters<GenuiI18nService['t']>[0], params?: Record<string, string | number>): string {
    return this.i18n.t(key, params);
  }

  /**
   * @description Forward the current host theme to the isolated document
   * @summary Reads a bounded set of computed theme tokens from the host iframe
   * and posts them to the child bridge. Safe to call repeatedly: it is invoked
   * on iframe load, on child `ready`, and on observed host theme mutations, and
   * no-ops when the view or iframe element is unavailable.
   * @returns {void}
   */
  sendTheme(): void {
    const view = this.doc.defaultView;
    const element = this.frame()?.nativeElement;
    if (view === null || element === undefined) return;
    const value = readVisualTheme(element, view);
    element.contentWindow?.postMessage({ bridge: GENUI_VISUAL_BRIDGE, type: 'theme', value }, '*');
  }

  // Only accept reports whose source is the sandboxed frame itself and whose
  // origin is the opaque "null" origin. The parent page origin is never trusted
  // to forge a report, and no other frame can inject one.
  private readonly onMessage = (event: MessageEvent): void => {
    const element = this.frame()?.nativeElement;
    if (element === undefined) return;
    const data = event.data as { bridge?: unknown; type?: unknown; value?: unknown } | null;
    if (data === null || typeof data !== 'object' || data.bridge !== GENUI_VISUAL_BRIDGE) return;
    if (event.source !== element.contentWindow || event.origin !== 'null') return;

    if (data.type === 'ready') {
      this.sendTheme();
      this.observeTheme();
      return;
    }
    if (data.type === 'height') {
      const value = data.value;
      if (typeof value === 'number' && Number.isFinite(value) && value >= 0) {
        this.height.set(Math.min(MAX_VISUAL_FRAME_HEIGHT, Math.ceil(value)));
      }
      return;
    }
    if (data.type === 'error' && typeof data.value === 'string') {
      this.error.set(data.value.slice(0, MAX_VISUAL_ERROR_LENGTH));
    }
  };

  private observeTheme(): void {
    const view = this.doc.defaultView;
    if (view === null || this.observer !== null) return;
    const target = this.doc.body;
    const root = this.doc.documentElement;
    if (target === null || root === null) return;
    const options: MutationObserverInit = {
      attributes: true,
      attributeFilter: ['class', 'style', 'data-theme', 'data-ds-dark-theme'],
    };
    this.observer = new view.MutationObserver(() => this.sendTheme());
    this.observer.observe(target, options);
    this.observer.observe(root, options);
  }
}
