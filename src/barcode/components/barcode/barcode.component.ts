/**
 * @module barcode/components/barcode
 * @description Accessible Angular barcode renderer backed by the barcode entry point helpers.
 */
import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  input,
  model,
  output,
  PendingTasks,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import {
  AngularEngineKeys,
  DcfEmptyStateComponent,
  DcfTranslatePipe,
  Dynamic,
  generateRandomValue,
  NgxMediaService,
} from '@decaf-ts/for-angular';
import type { UIFunctionLike } from '@decaf-ts/ui-decorators';
import type { BarcodeRenderOptions } from '../../barcode-renderer/interfaces';
import { renderBarcodeSvg } from '../../barcode-renderer/barcode-renderer';
import { BarcodeTypes } from '../../barcode-renderer/constants';
import type { BarcodeType } from '../../barcode-renderer/types';
import type { IBarcodeTheme } from './theme';
import { barcodeTheme } from './theme';

/** Renders validated barcode SVG for a consumer-provided payload. */
@Dynamic()
@Component({
  selector: 'ngx-decaf-barcode',
  standalone: true,
  imports: [CommonModule, DcfEmptyStateComponent, DcfTranslatePipe],
  templateUrl: './barcode.component.html',
  styleUrl: './barcode.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfBarcodeComponent implements IDecafComponent {
  /**
   * @description Text encoded in the rendered barcode.
   * @summary Exposed as a writable model that the host or an event handler holding the component
   * instance can replace; it also supports two-way binding, and the selected {@link type}
   * determines its barcode symbology.
   */
  readonly value = model('');
  /**
   * @description Symbology used to encode {@link value}.
   * @summary Defaults to Data Matrix and is forwarded as the `bcid` option to the barcode
   * renderer. The model also exposes `typeChange` for two-way binding.
   */
  readonly type = model<BarcodeType>(BarcodeTypes.datamatrix);
  /**
   * @description Optional rendering options for bwip-js.
   * @summary Overrides the renderer's defaults and is passed with the payload and symbology;
   * output always retains a white background and non-zero padding on every side. The writable
   * model exposes `optionsChange` for two-way binding.
   */
  readonly options = model<BarcodeRenderOptions['options']>();
  /**
   * @description Accessible label for the rendered barcode.
   * @summary Accepts translated text or a translation key; an empty value uses the component's
   * translated default label.
   */
  readonly label = input('');
  /**
   * @description Additional classes for the barcode root element.
   * @summary Appended to the root classes supplied by the component theme.
   */
  readonly className = input('');
  /**
   * @description Stable identifier for this component instance.
   * @summary Defaults to a generated `dcf-barcode-*` value and is written to the root's
   * `data-uid` attribute.
   */
  readonly uid = input(`dcf-barcode-${generateRandomValue()}`);
  /**
   * @description Locale model shared with other Decaf components.
   * @summary An empty value follows the application locale; a supplied value is retained as the
   * component's explicit locale state.
   */
  readonly locale = model('');
  /**
   * @description Refresh-state model shared with other Decaf components.
   * @summary Allows the host to bind loading/refresh state to this instance in both directions.
   */
  readonly refreshing = model(false);
  /**
   * @description Controls automatic dark-palette handling.
   * @summary Defaults to true; when enabled, the component follows the operating-system dark
   * preference through the media service.
   */
  readonly enableDarkMode = input(true);
  /**
   * @description Emits the message when barcode rendering fails.
   * @summary The component keeps rendering failures in its empty-state UI and emits the
   * associated error message for host handling.
   */
  readonly renderError = output<string>();
  /** Handler registry written by the rendering engine; a component outside `DcfBaseDirective` needs it for `render` hooks to fire. */
  readonly handlers = model<Record<string, UIFunctionLike>>({});
  /** Event registry written by the rendering engine (see {@link handlers}). */
  readonly events = model<Record<string, UIFunctionLike>>({});

  protected readonly theme: IBarcodeTheme = barcodeTheme;
  protected readonly errorMessage = signal('');
  /**
   * @description Computed class string for the barcode root.
   * @summary Combines the root slot from {@link theme} with the caller-provided {@link className}.
   */
  readonly elementClass = computed(() => `${this.theme.root} ${this.className()}`.trim());
  protected readonly container = viewChild<ElementRef<HTMLDivElement>>('barcodeContainer');

  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);
  private readonly pendingTasks = inject(PendingTasks);

  constructor() {
    effect(() => {
      const enabled = this.enableDarkMode();
      const dark = enabled && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.elementRef, AngularEngineKeys.DARK_PALETTE_CLASS, dark));
    });

    effect((onCleanup) => {
      const container = this.container()?.nativeElement;
      const value = this.value();
      const type = this.type();
      const options = this.options();
      container?.replaceChildren();
      this.errorMessage.set('');
      if (typeof value === 'string' && !value.trim()) return;
      if (!container) return;

      // The encoder loads on demand: drop results of superseded inputs or a destroyed component.
      let stale = false;
      onCleanup(() => (stale = true));
      const done = this.pendingTasks.add();
      void renderBarcodeSvg(value, { bcid: type, options })
        .then((markup) => {
          if (stale) return;
          if (typeof DOMParser === 'undefined') throw new Error('DOMParser is unavailable.');
          const parsed = new DOMParser().parseFromString(markup, 'text/html');
          const root = parsed.body.children[0];
          if (
            parsed.body.children.length !== 1 ||
            !root ||
            root.localName !== 'svg' ||
            root.namespaceURI !== 'http://www.w3.org/2000/svg'
          ) {
            throw new Error('Invalid barcode SVG root.');
          }
          const svg = document.importNode(root, true) as SVGSVGElement;
          // bwip-js emits only a viewBox; without intrinsic size the svg collapses to 0 in shrink-to-fit parents.
          const [, , vbWidth, vbHeight] = (svg.getAttribute('viewBox') ?? '').split(/\s+/).map(Number);
          if (vbWidth > 0 && vbHeight > 0) {
            svg.setAttribute('width', String(vbWidth));
            svg.setAttribute('height', String(vbHeight));
          }
          container.replaceChildren(svg);
        })
        .catch((error) => {
          if (stale) return;
          container.replaceChildren();
          const message = error instanceof Error ? error.message : String(error);
          this.errorMessage.set(message);
          this.renderError.emit(message);
        })
        .finally(done);
    });
  }
}
