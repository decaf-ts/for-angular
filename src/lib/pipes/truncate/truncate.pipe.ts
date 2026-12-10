/**
 * @module lib/pipes/truncate
 * @description Standalone Angular pipe for truncating text and stripping HTML markup.
 * @summary Exposes {@link DcfTruncatePipe}, a pure pipe that strips HTML tags and shortens
 * strings exceeding a specified character limit, appending an optional trail string.
 */
import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'truncate',
  pure: true,
  standalone: true,
})
export class DcfTruncatePipe implements PipeTransform {
  /**
   * @description Truncates a string to a given length and appends a trailing string when exceeded.
   * @param {string} value - The input text or HTML markup to transform.
   * @param {number} [limit=30] - Maximum number of characters allowed before truncating.
   * @param {string} [trail='...'] - Suffix appended when truncation occurs.
   * @return {string} Truncated string with trail, or sanitized original string.
   */
  transform(value: string, limit: number = 30, trail: string = '...'): string {
    if (!value) {
      return '';
    }
    const sanitized = this.sanitize(value);
    return sanitized.length > limit ? `${sanitized.substring(0, limit)}${trail}` : sanitized;
  }

  /**
   * @description Strips HTML tags from text and trims whitespace.
   * @param {string} value - Raw string potentially containing HTML tags.
   * @return {string} Plain text with HTML tags stripped.
   */
  sanitize(value: string): string {
    return value.replace(/<[^>]+>/g, '').trim();
  }
}
