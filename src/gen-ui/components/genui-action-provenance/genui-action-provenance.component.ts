import { Component, ElementRef, computed, effect, inject, input, model, untracked } from '@angular/core';
import {
  AngularEngineKeys,
  DcfBadgeComponent,
  Dynamic,
  NgxMediaService,
  generateRandomValue,
} from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import type { IGenuiActionProvenanceTheme } from './theme';
import { genuiActionProvenanceTheme } from './theme';
import { GenuiActionService } from '../../genui-action.service';
import { GenuiI18nService } from '../../i18n/genui-i18n';

/**
 * @description Shows the delivery status of the last relayed GenUI action
 * @summary Reads {@link GenuiActionService.provenance} and presents a localized
 * status label plus a truncated payload summary and full details. Intended as a
 * subtle audit affordance under a block; it renders nothing when no action has
 * been relayed.
 *
 * The component renders through an external template and stylesheet, takes its
 * class hooks from {@link genuiActionProvenanceTheme}, implements
 * {@link IDecafComponent}, carries `@Dynamic()` so the engine registry can
 * render it by tag, and follows the media service's dark palette through
 * {@link AngularEngineKeys.DARK_PALETTE_CLASS}. The status label renders through
 * the library `ngx-decaf-badge`, whose theme supplies the fill and its dark
 * palette for each delivery status; the stylesheet compiles the
 * `_genui-palette.scss` dark mixin.
 * @class GenuiActionProvenanceComponent
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-genui-action-provenance',
  templateUrl: './genui-action-provenance.component.html',
  styleUrl: './genui-action-provenance.component.scss',
  imports: [DcfBadgeComponent],
  standalone: true,
})
export class GenuiActionProvenanceComponent implements IDecafComponent {
  /** Theme slots (published class hooks) of the provenance renderer. */
  protected readonly theme: IGenuiActionProvenanceTheme = genuiActionProvenanceTheme;
  private readonly actions = inject(GenuiActionService);
  private readonly i18n = inject(GenuiI18nService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);

  /** @description Latest relayed action, or `null` before the first action. */
  readonly provenance = this.actions.provenance;
  /** @description Truncated JSON summary of the action payload. */
  readonly summary = computed(() => {
    const current = this.provenance();
    if (current === null) return '';
    try {
      const text = JSON.stringify(current.payload);
      return text.length > 160 ? `${text.slice(0, 157)}…` : text;
    } catch {
      return '';
    }
  });
  /** @description Localized status label for the current provenance state. */
  readonly statusLabel = computed(() => {
    const current = this.provenance();
    if (current === null) return '';
    if (current.status === 'pending') return this.i18n.t('provenance.pending');
    if (current.status === 'failed') return this.i18n.t('provenance.failed');
    return this.i18n.t('provenance.sent');
  });
  /**
   * @description Semantic badge color for the current delivery status
   * @summary `sent` maps to `success`, `pending` to `warning` and `failed` to `error`; the badge
   * theme owns the fill and its dark-palette counterpart.
   * @return {'success' | 'warning' | 'error'} The `ngx-decaf-badge` color.
   */
  readonly badgeColor = computed<'success' | 'warning' | 'error'>(() => {
    const status = this.provenance()?.status;
    if (status === 'pending') return 'warning';
    if (status === 'failed') return 'error';
    return 'success';
  });
  /** @description Pretty-printed JSON payload for the details view. */
  readonly details = computed(() => {
    const current = this.provenance();
    if (current === null) return '';
    try {
      return JSON.stringify(current.payload, null, 2);
    } catch {
      return '';
    }
  });
  /** @description Localized provenance title. */
  readonly title = this.i18n.t('provenance.title');
  /** @description Localized action-name label. */
  readonly actionLabel = this.i18n.t('block.actionName');
  /** @description Localized payload label. */
  readonly payloadLabel = this.i18n.t('block.payload');
  /** @description Localized empty-payload label. */
  readonly emptyLabel = this.i18n.t('block.noPayload');

  /** Caller-provided classes joined to the root slot. */
  readonly className = input('');
  /** Unique component instance id. */
  readonly uid = input(`dcf-genui-action-provenance-${generateRandomValue()}`);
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
      const enabled = this.enableDarkMode();
      const isDark = enabled && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, isDark));
    });
  }
}
