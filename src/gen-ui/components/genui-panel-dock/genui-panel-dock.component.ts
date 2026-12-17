import { Component, ElementRef, computed, effect, inject, input, model, output, untracked } from '@angular/core';
import {
  AngularEngineKeys,
  DcfBadgeComponent,
  DcfButtonComponent,
  DcfIconComponent,
  Dynamic,
  NgxMediaService,
  generateRandomValue,
} from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import type { IGenuiPanelDockTheme } from './theme';
import { genuiPanelDockTheme } from './theme';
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
 * @description Session panel dock showing the spec published by fences
 * @summary Reads the active spec for `context.sessionId` from
 * {@link GenuiPanelService} and renders it in a block. Closing the dock clears
 * the session panel and emits {@link GenuiPanelDockComponent.closed}.
 *
 * The component renders through an external template and stylesheet, takes its
 * class hooks from {@link genuiPanelDockTheme}, implements {@link IDecafComponent},
 * carries `@Dynamic()` so the engine registry can render it by tag, and follows
 * the media service's dark palette through
 * {@link AngularEngineKeys.DARK_PALETTE_CLASS}. The stylesheet compiles the
 * `_genui-palette.scss` dark mixin, so the published package carries the dark
 * `--decaf-*` vocabulary with no extra consumer `styles` entry.
 * @class GenuiPanelDockComponent
 * @example
 * ```html
 * <ngx-decaf-genui-panel-dock [context]="context" (closed)="hidePanel()" />
 * ```
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-genui-panel-dock',
  templateUrl: './genui-panel-dock.component.html',
  styleUrl: './genui-panel-dock.component.scss',
  imports: [DcfBadgeComponent, DcfButtonComponent, DcfIconComponent, GenuiBlockComponent],
  standalone: true,
})
export class GenuiPanelDockComponent implements IDecafComponent {
  /** Theme slots (published class hooks) of the session panel dock. */
  protected readonly theme: IGenuiPanelDockTheme = genuiPanelDockTheme;
  private readonly panels = inject(GenuiPanelService);
  private readonly i18n = inject(GenuiI18nService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);

  /** @description Session whose panel spec is displayed. */
  readonly context = input<GenuiRenderContext>(EMPTY_GENUI_CONTEXT);

  /** @description Re-emitted action from the docked block. */
  readonly action = output<GenuiActionRequest>();
  /** @description Re-emitted link request from the docked block. */
  readonly openLink = output<GenuiOpenLinkEvent>();
  /** @description Emitted after the dock is closed and the panel cleared. */
  readonly closed = output<void>();

  /** @description Localized dock title. */
  readonly title = this.i18n.t('panel.title');
  /** @description Localized empty-state text. */
  readonly emptyText = this.i18n.t('panel.empty');
  /** @description Localized close-button label. */
  readonly closeLabel = this.i18n.t('panel.close');
  /** @description Localized panel badge label. */
  readonly badge = this.i18n.t('panel.badge');

  /** Caller-provided classes joined to the root slot. */
  readonly className = input('');
  /** Unique component instance id. */
  readonly uid = input(`dcf-genui-panel-dock-${generateRandomValue()}`);
  /** Application locale. */
  readonly locale = model('');
  /** Whether the component is refreshing. */
  readonly refreshing = model(false);
  /** Whether the component follows the media service's dark palette. */
  readonly enableDarkMode = input(true);

  /** @description Current panel spec for the session, if any. */
  readonly spec = computed(() => this.panels.forSession(this.context().sessionId));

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
   * @description Clear the session panel and notify the host
   * @returns {void}
   */
  close(): void {
    this.panels.clear(this.context().sessionId);
    this.closed.emit();
  }
}
