/**
 * @module lib/pipes/translate
 * @description Angular pipe for translating text using the `@ngx-translate/core` library.
 * @summary Exposes {@link DcfTranslatePipe}, an impure standalone pipe that resolves
 * translation keys dynamically through {@link TranslateService}, bypassing translation when
 * disabled via {@link I18nLoader.enabled}.
 */
import { ChangeDetectorRef, inject, Pipe, PipeTransform, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
import { TranslateService } from '@ngx-translate/core';
import { I18nLoader } from '../../i18n';

@Pipe({
  name: 'translate',
  pure: false,
  standalone: true,
})
export class DcfTranslatePipe implements PipeTransform, OnDestroy {
  /**
   * @description Injected instance of the TranslateService.
   */
  translate: TranslateService = inject(TranslateService);

  /**
   * Host view's change detector; absent when the pipe is instantiated through DI (specs).
   */
  private readonly cdr = inject(ChangeDetectorRef, { optional: true });

  /** Translation/lifecycle subscriptions, released on destroy. */
  private readonly subscriptions = new Subscription();

  constructor() {
    // The pipe is impure but a host rendered once before the catalog arrives never re-runs CD
    // (OnPush page): mark the view for check whenever the translation state changes, mirroring
    // ngx-translate's own pipe.
    const mark = (): void => this.cdr?.markForCheck();
    this.subscriptions.add(this.translate.onLangChange.subscribe(mark));
    this.subscriptions.add(this.translate.onDefaultLangChange.subscribe(mark));
    this.subscriptions.add(this.translate.onTranslationChange.subscribe(mark));
  }

  /**
   * @description Transforms a text key into its localized string representation.
   * @param {string} value - The translation key to be transformed.
   * @param {...unknown[]} args - Optional arguments to interpolate within the translation string.
   * @return {string} The translated string, or the raw key when translations are disabled or empty.
   */
  transform(value: string, ...args: unknown[]): string {
    if (!value?.length) {
      return value;
    }

    if (!I18nLoader.enabled) {
      return value;
    }

    return this.translate.instant(value, ...(args as []));
  }

  /**
   * @description Releases the translation event subscriptions with the host view.
   * @return {void}
   */
  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }
}
