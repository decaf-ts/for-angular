/**
 * @module for-angular/feature-flags/components/feature-flag-loading/feature-flag-loading.component
 * @description Default loading/unknown/error component rendered by pending feature-flag gates.
 * @summary Exposes {@link FeatureFlagLoadingComponent} (`ngx-decaf-feature-flag-loading`), a
 * standalone accessible status surface with configurable state, message, aria label, color and
 * theme classes used by {@link FeatureFlagDirective} when no custom loading UI is provided.
 */
import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  type Signal,
} from '@angular/core';
import {
  Dynamic,
  DcfSpinnerComponent,
  mergeTheme,
  type ElementColor,
  type IDecafComponent,
} from '@decaf-ts/for-angular';
import type { IFeatureFlagLoadingTheme, FeatureFlagLoadState } from './theme';
import { featureFlagLoadingTheme } from './theme';

/**
 * @description Accessible loading state shown by feature-flag gates while evaluation is pending.
 * @summary Renders a status region driven by the `state` input (`loading`, `unknown` or `error`),
 * with optional custom message and aria label, theme merging and host state attribute for styling
 * and testing.
 * @class FeatureFlagLoadingComponent
 * @memberOf module:for-angular/feature-flags/components/feature-flag-loading/feature-flag-loading.component
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-feature-flag-loading',
  templateUrl: './feature-flag-loading.component.html',
  imports: [CommonModule, DcfSpinnerComponent],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.data-feature-flag-state]': 'state()',
  },
})
export class FeatureFlagLoadingComponent implements IDecafComponent {
  /** Current pending state reflected on the host and used to pick the status presentation. */
  readonly state = input<FeatureFlagLoadState>('loading');
  /** Optional message rendered alongside the loading indicator. */
  readonly message = input<string | undefined>(undefined);
  /** Optional accessible label overriding the default status label. */
  readonly label = input<string | undefined>(undefined);
  /** Decaf element color applied to the loading indicator; defaults to `primary`. */
  readonly color = input<ElementColor>('primary');
  /** Additional base class applied to the host element. */
  readonly baseClassName = input<string>('');
  /** Caller-provided class applied to the host element. */
  readonly className = input<string>('');
  /** Partial theme overriding the built-in loading theme slots. */
  readonly theme = input<Partial<IFeatureFlagLoadingTheme> | undefined>(
    undefined
  );

  /** Merged loading theme combining the built-in defaults with the `theme` input. */
  protected readonly resolvedTheme = computed<IFeatureFlagLoadingTheme>(() =>
    mergeTheme<IFeatureFlagLoadingTheme>(featureFlagLoadingTheme, this.theme())
  );

  /** Final host class string joining base, theme root and caller classes. */
  readonly elementClass: Signal<string> = computed(() =>
    [
      this.baseClassName(),
      this.resolvedTheme().host,
      this.className(),
    ]
      .filter(Boolean)
      .join(' ')
  );
}
