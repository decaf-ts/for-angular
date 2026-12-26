/**
 * @module for-angular/i18n/agent-translate-fallback.pipe
 * @summary Impure translate pipe with mandatory fallback for library templates
 * that resolve `agent.*` keys (the terminal entry).
 * @description Resolves a translation key through the optional
 * `@ngx-translate` {@link TranslateService} and renders the given fallback
 * string whenever the key is missing (or not yet loaded), so
 * `ngx-decaf-terminal-*` templates never render a raw key. Declared
 * `pure: false` because the translation service's locale can change without
 * the pipe's input changing.
 */
import { Pipe, PipeTransform, inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

/**
 * Usage: `{{ 'agent.terminal.surface.title' | translateFallback: 'Terminal' }}`.
 *
 * @param key - Translation key (the `agent.*` subtree); missing/empty keys render the fallback directly.
 * @param fallback - Text rendered when the key is absent or empty, when no `TranslateService` is provided, or when the key has no translation.
 * @returns The translated string, or the fallback.
 */
@Pipe({
  name: 'translateFallback',
  standalone: true,
  pure: false,
})
export class AgentTranslateFallbackPipe implements PipeTransform {
  private readonly translate = inject(TranslateService, { optional: true });

  transform(key: string | undefined, fallback: string): string {
    if (!key) return fallback;
    if (!this.translate) return fallback;
    const translated = this.translate.instant(key);
    return translated === key ? fallback : translated;
  }
}
