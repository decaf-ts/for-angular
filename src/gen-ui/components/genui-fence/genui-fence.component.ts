import { Component, ElementRef, computed, effect, inject, input, model, output, untracked } from '@angular/core';
import { AngularEngineKeys, Dynamic, NgxMediaService, generateRandomValue } from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import type { IGenuiFenceTheme } from './theme';
import { genuiFenceTheme } from './theme';
import { splitGenuiFences } from '../../fence';
import { GenuiI18nService } from '../../i18n/genui-i18n';
import { GenuiPanelService } from '../../genui-panel.service';
import {
  EMPTY_GENUI_CONTEXT,
  type GenuiActionRequest,
  type GenuiOpenLinkEvent,
  type GenuiRenderContext,
} from '../../render-context';
import { GenuiBlockComponent } from '../genui-block/genui-block.component';

/**
 * @description Renders assistant markdown, expanding embedded GenUI fences
 * @summary Splits `text` through {@link splitGenuiFences} into plain text and
 * GenUI segments. Inline specs render as blocks; specs marked `panel: true` are
 * published once to {@link GenuiPanelService} for the session instead of being
 * rendered inline. The host's `action` and `openLink` outputs are re-emitted
 * upward.
 *
 * The component renders through an external template and stylesheet, takes its
 * class hooks from {@link genuiFenceTheme}, implements {@link IDecafComponent},
 * carries `@Dynamic()` so the engine registry can render it by tag, and follows
 * the media service's dark palette through
 * {@link AngularEngineKeys.DARK_PALETTE_CLASS}. The stylesheet compiles the
 * `_genui-palette.scss` dark mixin, so the published package carries the dark
 * `--decaf-*` vocabulary with no extra consumer `styles` entry.
 * @class GenuiFenceComponent
 * @example
 * ```html
 * <ngx-decaf-genui-fence [text]="message.content" [context]="context" />
 * ```
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-genui-fence',
  templateUrl: './genui-fence.component.html',
  styleUrl: './genui-fence.component.scss',
  imports: [GenuiBlockComponent],
  standalone: true,
})
export class GenuiFenceComponent implements IDecafComponent {
  /** Theme slots (published class hooks) of the fence renderer. */
  protected readonly theme: IGenuiFenceTheme = genuiFenceTheme;
  private readonly panels = inject(GenuiPanelService);
  private readonly i18n = inject(GenuiI18nService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);
  private readonly published = new Set<string>();

  /** @description Localized hint shown for panel-routed fences. */
  readonly panelHint = this.i18n.t('block.panelFallback');

  /** @description Assistant message text containing zero or more GenUI fences. */
  readonly text = input.required<string>();
  /** @description Block identity applied to every inline segment. */
  readonly context = input<GenuiRenderContext>(EMPTY_GENUI_CONTEXT);

  /** @description Re-emitted action from an inline block. */
  readonly action = output<GenuiActionRequest>();
  /** @description Re-emitted link request from an inline block. */
  readonly openLink = output<GenuiOpenLinkEvent>();

  /** @description Parsed text/GenUI segments for the message. */
  readonly segments = computed(() => splitGenuiFences(this.text()));

  /** Caller-provided classes joined to the root slot. */
  readonly className = input('');
  /** Unique component instance id. */
  readonly uid = input(`dcf-genui-fence-${generateRandomValue()}`);
  /** Application locale. */
  readonly locale = model('');
  /** Whether the component is refreshing. */
  readonly refreshing = model(false);
  /** Whether the component follows the media service's dark palette. */
  readonly enableDarkMode = input(true);

  /** Root theme classes joined with caller classes. */
  readonly elementClass = computed(() => `${this.theme.root} ${this.className()}`.trim());

  constructor() {
    effect(() => {
      const context = this.context();
      for (const segment of this.segments()) {
        if (segment.kind !== 'genui' || segment.spec === null || segment.spec.panel !== true) continue;
        const fingerprint = `${context.sessionId}:${segment.spec.append === true ? 'append' : 'replace'}:${JSON.stringify(segment.spec)}`;
        if (this.published.has(fingerprint)) continue;
        this.published.add(fingerprint);
        this.panels.publish(context.sessionId, segment.spec);
      }
    });

    effect(() => {
      const enabled = this.enableDarkMode();
      const isDark = enabled && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, isDark));
    });
  }
}
