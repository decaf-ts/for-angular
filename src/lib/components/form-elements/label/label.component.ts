/**
 * @module lib/components/form-elements/label
 * @description Standalone form field label component.
 * @summary Exposes {@link DcfLabelComponent}, a standalone label presentation component supporting text, i18n translation, content projection, and required field indicators.
 */
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { Dynamic } from '../../../engine/decorators';
import type { IDecafComponent } from '../../../shared/interfaces';
import type { ILabelTheme } from './theme';
import { labelTheme } from './theme';
import { mergeTheme } from '../../../shared/helpers';

/**
 * @description Standalone form field label component.
 * @summary Renders accessible form control labels with optional required marker, localization via ngx-translate, and caller-provided styling. Supports both input text and transcluded content.
 * @class DcfLabelComponent
 * @example
 * ```html
 * <ngx-decaf-label [for]="'username'" [label]="'form.username'" [required]="true" />
 * <ngx-decaf-label [for]="'terms'"><span>Accept Terms</span></ngx-decaf-label>
 * ```
 * @mermaid
 * sequenceDiagram
 *   ParentForm->>DcfLabelComponent: label / required / for inputs updated
 *   DcfLabelComponent-->>Template: Render label element with translation and required indicator
 * @category Decorators
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-label',
  imports: [TranslatePipe],
  templateUrl: './label.component.html',
  styleUrl: './label.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfLabelComponent implements IDecafComponent {
  /**
   * @description Template class slots of the label component.
   * @summary Carries the theme map consumed by the template (the required asterisk mark).
   * @type {ILabelTheme}
   * @memberOf DcfLabelComponent
   */
  /**
   * @description Consumer theme override input.
   * @summary Overrides individual slots of the component theme; the effective map is {@link resolvedTheme}.
   * @type {InputSignal<Partial<ILabelTheme>>}
   */
  readonly theme = input<Partial<ILabelTheme>>();

  /**
   * @description Effective theme map.
   * @summary Default component theme merged one level deep with the consumer `theme` override.
   * @type {Signal<ILabelTheme>}
   */
  protected readonly resolvedTheme = computed<ILabelTheme>(() => mergeTheme<ILabelTheme>(labelTheme, this.theme()));

  /**
   * @description Additional CSS class names supplied by the caller.
   */
  className = input<string>('');

  /**
   * @description Stable identifier for the component instance.
   */
  uid = input<string>('');

  /**
   * @description HTML `for` attribute linking this label to a form control ID or name.
   */
  for = input<string | undefined>('');

  /**
   * @description Label text or translation key to render inside the label.
   */
  label = input<string | undefined>('');

  /**
   * @description Fallback/alias label text when `label` is not directly set.
   */
  text = input<string | undefined>('');

  /**
   * @description Whether the associated form control is required. Renders a red asterisk when true.
   */
  required = input<boolean | undefined>(false);

  /**
   * @description Resolved display text combining `label` or `text`.
   */
  readonly displayLabel = computed(() => this.label() || this.text() || '');

  /**
   * @description Composite CSS class string applied to the `<label>` element.
   */
  get elementClass(): string {
    return ('mb-1.5 flex items-center text-sm font-medium text-gray-700 dark:text-gray-400 ' + this.className()).trim();
  }
}
