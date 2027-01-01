/**
 * @module for-angular/feature-flags/feature-flag.directive
 * @description Structural directive gating Angular templates on feature flags.
 * @summary Exposes {@link FeatureFlagDirective} (`[dcfFeatureFlag]`), which evaluates one or more
 * flag keys through {@link FeatureFlagsService} and renders the host template when enabled, an
 * else/denied template when denied, a loading/unknown/error state while pending, or nothing when
 * configured to hide while loading.
 */
import {
  ChangeDetectorRef,
  Directive,
  TemplateRef,
  ViewContainerRef,
  effect,
  inject,
  input,
  type Type,
} from '@angular/core';
import type {
  FeatureFlagEvaluation,
  FeatureFlagEvaluationContext,
  FeatureFlagEvaluationStatus,
  FeatureFlagGateConfig,
  FeatureFlagMatchMode,
} from './contract';
import { FeatureFlagLoadingComponent } from './components/feature-flag-loading/feature-flag-loading.component';
import type { FeatureFlagLoadState } from './components/feature-flag-loading/theme';
import { FeatureFlagsService } from './feature-flags.service';
import {
  FEATURE_FLAG_LOADING_CONFIG,
  type FeatureFlagLoadingConfig,
} from './tokens';

interface IResolvedGate {
  readonly keys: string | readonly string[];
  readonly match: FeatureFlagMatchMode;
  readonly defaultValue: boolean;
  readonly context?: FeatureFlagEvaluationContext;
  readonly loading?: TemplateRef<unknown> | Type<unknown>;
  readonly elseTemplate?: TemplateRef<unknown>;
  readonly hideWhileLoading?: boolean;
}

interface IRenderedGateState {
  readonly kind: 'allowed' | 'denied' | 'pending' | 'hidden';
  readonly status: FeatureFlagEvaluationStatus;
  readonly template?: TemplateRef<unknown>;
  readonly component?: Type<unknown>;
  readonly text?: string;
  readonly ariaLabel?: string;
}

function isGateConfig(
  value: string | readonly string[] | FeatureFlagGateConfig | null | undefined
): value is FeatureFlagGateConfig {
  return (
    !!value &&
    typeof value === 'object' &&
    !Array.isArray(value) &&
    'keys' in value
  );
}

function isTemplateRef(value: unknown): value is TemplateRef<unknown> {
  return value instanceof TemplateRef;
}

function isComponentType(value: unknown): value is Type<unknown> {
  return typeof value === 'function';
}

function loadStateOf(
  status: FeatureFlagEvaluationStatus
): FeatureFlagLoadState {
  if (status === 'error') return 'error';
  if (status === 'unknown') return 'unknown';
  return 'loading';
}

/**
 * @description Structural directive that conditionally renders its host template based on feature flags.
 * @summary Selector `[dcfFeatureFlag]`. Evaluates the supplied key, key array or
 * {@link FeatureFlagGateConfig}; renders the host template when allowed, the else/denied template
 * when ready and denied, the configured or built-in loading component while pending, or hides the
 * host when `hideWhileLoading` is enabled.
 * @class FeatureFlagDirective
 * @memberOf module:for-angular/feature-flags/feature-flag.directive
 */
@Directive({
  // eslint-disable-next-line @angular-eslint/directive-selector -- mirrors dcfOverlayPanel / dcf-grid library prefixes
  selector: '[dcfFeatureFlag]',
  standalone: true,
})
export class FeatureFlagDirective {
  /** Feature-flag key, key array or full {@link FeatureFlagGateConfig} evaluated by the gate. */
  readonly dcfFeatureFlag = input<
    string | readonly string[] | FeatureFlagGateConfig | null | undefined
  >(undefined);
  /** Optional evaluation context overriding the service default for this gate. */
  readonly dcfFeatureFlagContext = input<
    FeatureFlagEvaluationContext | undefined
  >(undefined);
  /** Combination mode for multiple keys, overriding the gate config; defaults to `any`. */
  readonly dcfFeatureFlagMatch = input<FeatureFlagMatchMode | undefined>(
    undefined
  );
  /** Default boolean used when a flag key is absent; defaults to `false`. */
  readonly dcfFeatureFlagDefault = input<boolean | undefined>(undefined);
  /** Custom loading template or component type rendered while the gate is pending. */
  readonly dcfFeatureFlagLoading = input<
    TemplateRef<unknown> | Type<unknown> | null | undefined
  >(undefined);
  /** Template rendered when the gate is ready and denied. */
  readonly dcfFeatureFlagElse = input<TemplateRef<unknown> | null | undefined>(
    undefined
  );
  /** Alias for `dcfFeatureFlagElse` used to express a denied state. */
  readonly dcfFeatureFlagDenied = input<TemplateRef<unknown> | null | undefined>(
    undefined
  );
  /** Whether to render nothing while flags are loading instead of showing a loading state. */
  readonly dcfFeatureFlagHideWhileLoading = input<boolean | undefined>(
    undefined
  );

  private readonly template = inject(TemplateRef<unknown>);
  private readonly viewContainer = inject(ViewContainerRef);
  private readonly changeDetector = inject(ChangeDetectorRef);
  private readonly service = inject(FeatureFlagsService);
  private readonly loadingConfig = inject(FEATURE_FLAG_LOADING_CONFIG, {
    optional: true,
  });
  private rendered?: IRenderedGateState;

  constructor() {
    effect(() => {
      const gate = this.resolveGate();
      const evaluation = this.service.evaluateKeys(gate.keys, {
        match: gate.match,
        defaultValue: gate.defaultValue,
        context: gate.context,
      });
      const loadingConfig = this.loadingConfig ?? {};
      const hideWhileLoading =
        gate.hideWhileLoading ?? loadingConfig.hideWhileLoading ?? false;
      if (evaluation.enabled) {
        this.render(this.allowedState());
        return;
      }
      if (evaluation.status === 'ready') {
        this.render(this.deniedState(gate));
        return;
      }
      if (hideWhileLoading) {
        this.render({
          kind: 'hidden',
          status: evaluation.status,
        });
        return;
      }
      this.render(this.pendingState(evaluation, gate, loadingConfig));
    });
  }

  private resolveGate(): IResolvedGate {
    const raw = this.dcfFeatureFlag();
    const config = isGateConfig(raw) ? raw : undefined;
    const keys: string | readonly string[] = config
      ? config.keys
      : typeof raw === 'string' || Array.isArray(raw)
        ? (raw as string | readonly string[])
        : [];
    const loadingInput = this.dcfFeatureFlagLoading();
    const elseInput =
      this.dcfFeatureFlagElse() ?? this.dcfFeatureFlagDenied();
    const configLoading =
      isTemplateRef(config?.loading) || isComponentType(config?.loading)
        ? config?.loading
        : undefined;
    const configElse = isTemplateRef(config?.else)
      ? config?.else
      : undefined;
    return {
      keys,
      match: this.dcfFeatureFlagMatch() ?? config?.match ?? 'any',
      defaultValue:
        this.dcfFeatureFlagDefault() ?? config?.defaultValue ?? false,
      context: this.dcfFeatureFlagContext() ?? config?.context,
      loading:
        loadingInput ??
        (configLoading as TemplateRef<unknown> | Type<unknown> | undefined),
      elseTemplate:
        elseInput ?? (configElse as TemplateRef<unknown> | undefined),
      hideWhileLoading:
        this.dcfFeatureFlagHideWhileLoading() ?? config?.hideWhileLoading,
    };
  }

  private allowedState(): IRenderedGateState {
    return {
      kind: 'allowed',
      status: 'ready',
      template: this.template,
    };
  }

  private deniedState(gate: IResolvedGate): IRenderedGateState {
    return {
      kind: 'denied',
      status: 'ready',
      template: gate.elseTemplate,
    };
  }

  private pendingState(
    evaluation: FeatureFlagEvaluation,
    gate: IResolvedGate,
    loadingConfig: FeatureFlagLoadingConfig
  ): IRenderedGateState {
    const loading = gate.loading;
    const template = isTemplateRef(loading)
      ? loading
      : isTemplateRef(loadingConfig.template)
        ? loadingConfig.template
        : undefined;
    const component =
      loading && isComponentType(loading)
        ? loading
        : loadingConfig.component;
    return {
      kind: 'pending',
      status: evaluation.status,
      template,
      component,
      text: loadingConfig.text,
      ariaLabel: loadingConfig.ariaLabel,
    };
  }

  private render(next: IRenderedGateState): void {
    if (this.sameState(next)) return;
    this.viewContainer.clear();
    this.rendered = next;
    if (next.kind === 'hidden') {
      this.changeDetector.markForCheck();
      return;
    }
    if (next.template) {
      this.viewContainer.createEmbeddedView(next.template);
      this.changeDetector.markForCheck();
      return;
    }
    if (next.kind === 'pending') {
      if (next.component) {
        this.viewContainer.createComponent(next.component);
      } else {
        const componentRef = this.viewContainer.createComponent(
          FeatureFlagLoadingComponent
        );
        componentRef.setInput('state', loadStateOf(next.status));
        if (next.text !== undefined) {
          componentRef.setInput('message', next.text);
        }
        if (next.ariaLabel !== undefined) {
          componentRef.setInput('label', next.ariaLabel);
        }
      }
    }
    this.changeDetector.markForCheck();
  }

  private sameState(next: IRenderedGateState): boolean {
    const current = this.rendered;
    if (!current) return false;
    return (
      current.kind === next.kind &&
      current.status === next.status &&
      current.template === next.template &&
      current.component === next.component &&
      current.text === next.text &&
      current.ariaLabel === next.ariaLabel
    );
  }
}
