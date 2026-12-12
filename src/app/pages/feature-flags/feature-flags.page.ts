/**
 * @module app/pages/feature-flags/feature-flags.page
 * @description `/feature-flags` demo page using our kit components and boolean `hidden`/`includeHidden` contract.
 */
import { JsonPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { OperationKeys } from '@decaf-ts/db-decorators';
import { FeatureFlagEngine } from '@decaf-ts/integrations/feature-flags';
import { IonContent } from '@ionic/angular';
import { TranslatePipe } from '@ngx-translate/core';
import { DcfBadgeComponent } from '../../../lib/components/badge/badge.component';
import { DcfButtonComponent } from '../../../lib/components/button/button.component';
import { DcfCardComponent, DcfCardTitleComponent } from '../../../lib/components/card/card.component';
import { DcfContainerComponent } from '../../../lib/components/container/container.component';
import { DcfCheckboxComponent } from '../../../lib/components/form-elements/checkbox/checkbox.component';
import { DcfSpinnerComponent } from '../../../lib/components/spinner/spinner.component';
import { DcfGridDirective } from '../../../lib/directives/grid/grid.directive';
import { NgxRenderingEngine } from '../../../lib/engine/NgxRenderingEngine';
import { resolveDefinitionVisibility } from '../../../lib/shared/helpers';
import type { KeyValue } from '../../../lib/shared/types';
import {
  buildFeatureFlagFormState,
  FEATURE_FLAG_DEMO_KEYS,
  FEATURE_FLAG_TOGGLES,
  FeatureFlagDemoKey,
  FeatureFlagDemoService,
  partitionVisibleChildren,
  submitFeatureFlagForm,
} from '../../services/feature-flag-demo.service';
import {
  FeatureFlagsBaselineDemoModel,
  FeatureFlagsClassDemoModel,
  FeatureFlagsCompositionDemoModel,
  FeatureFlagsFieldDemoModel,
  FeatureFlagsOperationDemoModel,
  FeatureFlagsStackedDemoModel,
} from './feature-flags.models';

interface IEvaluationRow {
  key: string;
  value: boolean | undefined;
  reason: string;
  errorCode: string;
}

/**
 * `/feature-flags` demo page.
 *
 * Drives `NgxRenderingEngine.instance().getDecorators` and `resolveDefinitionVisibility` live so
 * every section demonstrates OUR boolean `props.hidden` / `includeHidden` contract:
 * - feature-flag gates (`@featureFlag`, `@featureRender`, `@featureHide`) and `@renderIf` omit
 *   definitions before materialization (`renderSatisfied === false`);
 * - boolean `props.hidden` gates (`@hideFor` / `@hideOn`) create no component, form control,
 *   validation, or submit value unless `includeHidden` is enabled.
 */
@Component({
  selector: 'app-feature-flags-page',
  standalone: true,
  imports: [
    JsonPipe,
    IonContent,
    TranslatePipe,
    DcfContainerComponent,
    DcfCardComponent,
    DcfCardTitleComponent,
    DcfCheckboxComponent,
    DcfButtonComponent,
    DcfBadgeComponent,
    DcfSpinnerComponent,
    DcfGridDirective,
  ],
  templateUrl: './feature-flags.page.html',
  styleUrl: './feature-flags.page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FeatureFlagsPage implements OnInit {
  protected readonly demo = inject(FeatureFlagDemoService);

  protected readonly ready = signal(false);

  /** When true the baseline namespace set denies `@hideFor` and `@renderIf`. */
  protected readonly baselineDenied = signal(true);

  /** Toggles `@hideOn(OperationKeys.DELETE)` on the operation demo card. */
  protected readonly operationIsDelete = signal(false);

  /** Toggles `includeHidden` to show our boolean-hidden omission vs visually hidden opt-in. */
  protected readonly includeHidden = signal(false);

  protected readonly submitted = signal<{
    valid: boolean;
    payload: Record<string, unknown>;
  } | null>(null);

  protected readonly flags = this.demo.flags;

  protected readonly toggles = FEATURE_FLAG_TOGGLES;

  protected readonly providerName = this.demo.providerName;

  protected readonly defaultProviderName = this.demo.defaultProviderName;

  private readonly engine = NgxRenderingEngine.instance();

  private readonly notReadyEngine = new FeatureFlagEngine();

  /** Evaluation context shared by feature-flag and baseline gates. */
  private globals(): Record<string, unknown> {
    return {
      operation: OperationKeys.CREATE,
      namespaces: this.baselineDenied() ? ['feature-demo:hide'] : ['feature-demo:render'],
      includeHidden: this.includeHidden(),
    };
  }

  protected readonly classDef = computed(() => {
    this.ready();
    this.flags();
    return this.engine.getDecorators(new FeatureFlagsClassDemoModel(), this.globals());
  });

  protected readonly fieldDef = computed(() => {
    this.ready();
    this.flags();
    return this.engine.getDecorators(new FeatureFlagsFieldDemoModel(), this.globals());
  });

  protected readonly stackDef = computed(() => {
    this.ready();
    this.flags();
    return this.engine.getDecorators(new FeatureFlagsStackedDemoModel(), this.globals());
  });

  protected readonly composeDef = computed(() => {
    this.ready();
    this.flags();
    return this.engine.getDecorators(new FeatureFlagsCompositionDemoModel(), this.globals());
  });

  protected readonly baselineDef = computed(() => {
    this.ready();
    this.flags();
    return this.engine.getDecorators(new FeatureFlagsBaselineDemoModel(), this.globals());
  });

  protected readonly operationDef = computed(() => {
    this.ready();
    this.flags();
    return this.engine.getDecorators(new FeatureFlagsOperationDemoModel(), {
      operation: this.operationIsDelete() ? OperationKeys.DELETE : OperationKeys.CREATE,
      includeHidden: this.includeHidden(),
    });
  });

  protected readonly classVisible = computed(() =>
    partitionVisibleChildren(this.classDef(), { includeHidden: this.includeHidden() })
  );

  protected readonly fieldVisible = computed(() =>
    partitionVisibleChildren(this.fieldDef(), { includeHidden: this.includeHidden() })
  );

  protected readonly stackVisible = computed(() =>
    partitionVisibleChildren(this.stackDef(), { includeHidden: this.includeHidden() })
  );

  protected readonly composeVisible = computed(() =>
    partitionVisibleChildren(this.composeDef(), { includeHidden: this.includeHidden() })
  );

  protected readonly baselineVisible = computed(() =>
    partitionVisibleChildren(this.baselineDef(), { includeHidden: this.includeHidden() })
  );

  protected readonly operationVisible = computed(() =>
    partitionVisibleChildren(this.operationDef(), {
      includeHidden: this.includeHidden(),
      operation: this.operationIsDelete() ? OperationKeys.DELETE : OperationKeys.CREATE,
    })
  );

  protected readonly formState = computed(() => {
    this.ready();
    this.flags();
    return buildFeatureFlagFormState(this.engine, {
      baselineDenied: this.baselineDenied(),
      includeHidden: this.includeHidden(),
    });
  });

  protected readonly evaluationDetails = computed<IEvaluationRow[]>(() => {
    this.ready();
    this.flags();
    const client = this.demo.client();
    if (!client) return [];
    return FEATURE_FLAG_DEMO_KEYS.map((key) => {
      const details = client.getBooleanDetails(key, false);
      return {
        key,
        value: details.value,
        reason: details.reason ?? '',
        errorCode: details.errorCode ?? '',
      };
    });
  });

  protected readonly unknownFlagDetails = computed(() => {
    this.ready();
    this.flags();
    return this.demo.client()?.getBooleanDetails('demo.unknown', true);
  });

  protected readonly notReadyDetails = this.notReadyEngine.getBooleanDetails('demo.unknown', false);

  async ngOnInit(): Promise<void> {
    await this.demo.initialize();
    this.ready.set(true);
  }

  protected async toggleFlag(key: FeatureFlagDemoKey): Promise<void> {
    await this.demo.setFlag(key, !this.flags()[key]);
  }

  protected toggleBaseline(): void {
    this.baselineDenied.update((value) => !value);
  }

  protected toggleOperation(): void {
    this.operationIsDelete.update((value) => !value);
  }

  protected toggleIncludeHidden(): void {
    this.includeHidden.update((value) => !value);
  }

  protected submitForm(): void {
    const { form } = this.formState();
    this.submitted.set(submitFeatureFlagForm(form));
  }

  protected childrenOf(def: { children?: unknown[] } | undefined): KeyValue[] {
    return (def?.children as KeyValue[] | undefined) ?? [];
  }

  protected childName(child: KeyValue): string {
    return String((child['props'] as KeyValue | undefined)?.['name'] ?? '');
  }

  protected childLabel(child: KeyValue): string {
    const label = (child['props'] as KeyValue | undefined)?.['label'];
    return typeof label === 'string' && label.length > 0 ? label : this.childName(child);
  }

  protected isHidden(child: KeyValue, operation: string = OperationKeys.CREATE): boolean {
    return resolveDefinitionVisibility(child, {
      inheritedIncludeHidden: this.includeHidden(),
      operation,
    }).isBooleanHidden;
  }
}
