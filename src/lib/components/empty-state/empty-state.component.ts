/**
 * @module lib/components/empty-state/empty-state.component
 * @description Card-backed empty-state component.
 */
import { ChangeDetectionStrategy, Component, OnInit, computed, input, output } from '@angular/core';
import { OperationKeys } from '@decaf-ts/db-decorators';
import { TranslatePipe } from '@ngx-translate/core';
import { DcfBaseDirective } from '../../directives/base/base.directive';
import { Dynamic } from '../../engine/decorators';
import { escapeHtml } from '../../shared/helpers';
import type { ElementColor, ElementFill } from '../../shared/types';
import { DcfButtonComponent } from '../button/button.component';
import type { ButtonSize } from '../button/theme';
import { DcfCardComponent, DcfCardSubtitleComponent, DcfCardTitleComponent } from '../card/card.component';
import { DcfIconComponent } from '../icon/icon.component';
import { DcfSkeletonComponent } from '../skeleton/skeleton.component';
import type { IEmptyStateTheme } from './theme';
import { emptyStateTheme } from './theme';
import { mergeTheme } from '../../shared/helpers';

/** Displays an icon, message and optional action inside the local card primitive. */
@Dynamic()
@Component({
  selector: 'ngx-decaf-empty-state',
  templateUrl: './empty-state.component.html',
  styleUrl: './empty-state.component.scss',
  imports: [
    DcfCardComponent,
    DcfCardTitleComponent,
    DcfCardSubtitleComponent,
    DcfIconComponent,
    DcfButtonComponent,
    DcfSkeletonComponent,
    TranslatePipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfEmptyStateComponent extends DcfBaseDirective implements OnInit {
  override readonly title = input('', { transform: (value?: string) => value ?? '' });

  /**
   * @description Template class slots of the empty state component.
   * @summary Carries the theme map consumed by the template (the refresh spinner container).
   * @type {IEmptyStateTheme}
   * @memberOf DcfEmptyStateComponent
   */
  /**
   * @description Consumer theme override input.
   * @summary Overrides individual slots of the component theme; the effective map is {@link resolvedTheme}.
   * @type {InputSignal<Partial<IEmptyStateTheme>>}
   */
  readonly theme = input<Partial<IEmptyStateTheme>>();

  /**
   * @description Effective theme map.
   * @summary Default component theme merged one level deep with the consumer `theme` override.
   * @type {Signal<IEmptyStateTheme>}
   */
  protected readonly resolvedTheme = computed<IEmptyStateTheme>(() => mergeTheme<IEmptyStateTheme>(emptyStateTheme, this.theme()));

  /** Resolves the loading announcement synchronously, with a safe label for minimal host mocks. */
  protected get loadingLabel(): string {
    const key = 'component.loading.loading';
    try {
      const translator = this.translateService as unknown as { instant?: (translationKey: string) => unknown };
      const label = translator?.instant?.(key);
      if (typeof label === 'string' && label.trim() && label !== key) return label;
    } catch {
      // A host may provide a partial TranslateService mock without instant().
    }
    return 'Loading';
  }

  override readonly name = input('EmptyStateComponent');
  readonly subtitle = input('');
  readonly icon = input('folder-open');
  readonly showIcon = input(true);
  readonly buttonText = input('');
  readonly titleColor = input<ElementColor | string>('');
  readonly subtitleColor = input<ElementColor | string>('');
  readonly iconSize = input<'large' | 'small'>('large');
  readonly iconColor = input<ElementColor | string>('medium');
  readonly buttonLink = input<string | (() => void) | undefined>(undefined);
  readonly fill = input<ElementFill>('solid');
  readonly color = input<ElementColor>('primary');
  readonly size = input<ButtonSize>('default');
  readonly searchValue = input('');
  readonly buttonEvent = output<void>();

  /**
   * @description Whether the action button should render.
   * @summary Mirrors upstream, where the button is reachable from an explicit `buttonLink` or,
   * when none is given, from `model` plus `route` alone (`enableCreationByModelRoute`) — the path
   * `handleButtonClick` uses to navigate to `/{route}/create`, and only when the granted
   * `operations` allow CREATE. An explicit `buttonText` still
   * renders the button on its own; without one the label falls back to the
   * `component.empty_state.button_create` translation key.
   * @type {Signal<boolean>}
   * @memberOf DcfEmptyStateComponent
   */
  protected readonly showActionButton = computed<boolean>(
    () =>
      !!this.buttonText() ||
      !!this.buttonLink() ||
      !!(this.model() && this.route() && this.isAllowed(OperationKeys.CREATE))
  );

  /**
   * @description Angular lifecycle hook that initializes the component.
   * @summary Runs the shared base initialization so props, locale and model bindings resolve.
   * @return {Promise<void>} Resolves once initialization completes.
   * @memberOf DcfEmptyStateComponent
   */
  async ngOnInit(): Promise<void> {
    await this.initialize();
  }

  async handleButtonClick(): Promise<void> {
    const link = this.buttonLink();
    if (typeof link === 'string' && link) {
      await this.router.navigate([link]);
    } else if (typeof link === 'function') {
      link();
    } else if (this.model() && this.route()) {
      await this.router.navigate([`/${this.route()}/create`]);
    }
    this.buttonEvent.emit();
  }
  /**
   * @description The search term escaped for the translated subtitle interpolation.
   * @summary The subtitle is bound through `[innerHTML]` after `{0}`/`{{0}}` interpolation, so the
   * caller-supplied search term is HTML-escaped first and renders as literal text (C10 fix).
   * @return {string} The escaped search value.
   * @memberOf DcfEmptyStateComponent
   */
  protected escapedSearchValue(): string {
    return escapeHtml(this.searchValue());
  }
}
