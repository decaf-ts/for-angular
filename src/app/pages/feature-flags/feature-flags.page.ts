import { JsonPipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { OperationKeys } from '@decaf-ts/db-decorators';
import { FeatureFlagEngine } from '@decaf-ts/integrations/feature-flags';
import { IonContent } from '@ionic/angular/standalone';
import { HeaderComponent } from 'src/app/components/header/header.component';
import {
  FeatureFlagDemoKey,
  FeatureFlagDemoService,
  FEATURE_FLAG_DEMO_KEYS,
} from 'src/app/services/feature-flag-demo.service';
import { ContainerComponent } from 'src/lib/components';
import { NgxFormService, NgxRenderingEngine } from 'src/lib/engine';
import { DecafTranslatePipe } from 'src/lib/pipes';
import {
  FeatureFlagsBaselineDemoModel,
  FeatureFlagsClassDemoModel,
  FeatureFlagsCompositionDemoModel,
  FeatureFlagsFieldDemoModel,
  FeatureFlagsFormDemoModel,
  FeatureFlagsOperationDemoModel,
  FeatureFlagsStackedDemoModel,
} from './feature-flags.models';

interface FeatureFlagToggle {
  key: FeatureFlagDemoKey;
  slug: string;
  labelKey: string;
}

interface EvaluationRow {
  key: string;
  value: boolean | undefined;
  reason: string;
  errorCode: string;
}

/**
 * `/feature-flags` demo page.
 *
 * Configures a builtin in-memory provider through `FeatureFlagRuntime` and lets
 * the user toggle flags from the UI. Every rendered surface is derived from the
 * real rendering engine (`NgxRenderingEngine.getDecorators`) so the live result
 * is exactly the framework visibility decision:
 *
 * - all feature-flag gates (`@featureFlag`, `@featureRender`, `@featureHide`)
 *   are render gates — denied means the host is absent from the DOM, with no
 *   control and no submitted value;
 * - the pre-existing `@hideFor`/`@hideOn`/`@hidden` baseline stays in the DOM
 *   but hidden, and is excluded from form registration and the submitted
 *   payload unless `includeHidden`;
 * - the pre-existing `@renderIf`/`@showFor` baseline stays a render gate that
 *   removes the host.
 *
 * @category Demo Pages
 */
@Component({
  selector: 'app-feature-flags-page',
  standalone: true,
  imports: [
    JsonPipe,
    IonContent,
    HeaderComponent,
    ContainerComponent,
    DecafTranslatePipe,
  ],
  templateUrl: './feature-flags.page.html',
  styleUrl: './feature-flags.page.scss',
})
export class FeatureFlagsPage implements OnInit {
  protected readonly demo = inject(FeatureFlagDemoService);

  protected readonly ready = signal(false);

  /** When true the baseline namespace set denies `@hideFor` and `@renderIf`. */
  protected readonly baselineDenied = signal(true);

  /** Toggles `@hideOn(OperationKeys.DELETE)` on the operation demo card. */
  protected readonly operationIsDelete = signal(false);

  protected readonly submitted = signal<{
    valid: boolean;
    payload: Record<string, unknown>;
  } | null>(null);

  protected readonly flags = this.demo.flags;

  protected readonly toggles: FeatureFlagToggle[] = [
    { key: 'demo.class', slug: 'demo-class', labelKey: 'featureFlags.flags.demoClass' },
    { key: 'demo.field', slug: 'demo-field', labelKey: 'featureFlags.flags.demoField' },
    { key: 'demo.render', slug: 'demo-render', labelKey: 'featureFlags.flags.demoRender' },
    { key: 'demo.hideAlias', slug: 'demo-hide-alias', labelKey: 'featureFlags.flags.demoHideAlias' },
    { key: 'demo.stack.a', slug: 'demo-stack-a', labelKey: 'featureFlags.flags.demoStackA' },
    { key: 'demo.stack.b', slug: 'demo-stack-b', labelKey: 'featureFlags.flags.demoStackB' },
    { key: 'demo.compose.a', slug: 'demo-compose-a', labelKey: 'featureFlags.flags.demoComposeA' },
    { key: 'demo.compose.b', slug: 'demo-compose-b', labelKey: 'featureFlags.flags.demoComposeB' },
    { key: 'demo.form.flag', slug: 'demo-form-flag', labelKey: 'featureFlags.flags.demoFormFlag' },
  ];

  protected readonly providerName = this.demo.providerName;

  protected readonly defaultProviderName = this.demo.defaultProviderName;

  private readonly engine = NgxRenderingEngine.get() as unknown as NgxRenderingEngine;

  private readonly notReadyEngine = new FeatureFlagEngine();

  /** Evaluation context shared by feature-flag and baseline gates. */
  private globals(): Record<string, unknown> {
    return {
      operation: OperationKeys.CREATE,
      namespaces: this.baselineDenied()
        ? ['feature-demo:hide']
        : ['feature-demo:render'],
    };
  }

  protected readonly classDef = computed(() => {
    this.flags();
    return this.engine.getDecorators(new FeatureFlagsClassDemoModel(), this.globals());
  });

  protected readonly fieldDef = computed(() => {
    this.flags();
    return this.engine.getDecorators(new FeatureFlagsFieldDemoModel(), this.globals());
  });

  protected readonly stackDef = computed(() => {
    this.flags();
    return this.engine.getDecorators(new FeatureFlagsStackedDemoModel(), this.globals());
  });

  protected readonly composeDef = computed(() => {
    this.flags();
    return this.engine.getDecorators(new FeatureFlagsCompositionDemoModel(), this.globals());
  });

  protected readonly baselineDef = computed(() => {
    this.flags();
    return this.engine.getDecorators(new FeatureFlagsBaselineDemoModel(), this.globals());
  });

  protected readonly operationDef = computed(() => {
    this.flags();
    return this.engine.getDecorators(new FeatureFlagsOperationDemoModel(), {
      operation: this.operationIsDelete()
        ? OperationKeys.DELETE
        : OperationKeys.CREATE,
    });
  });

  protected readonly formState = computed(() => {
    const flags = this.flags();
    const denied = this.baselineDenied();
    const def = this.engine.getDecorators(new FeatureFlagsFormDemoModel(), {
      operation: OperationKeys.CREATE,
      namespaces: denied ? ['feature-demo:hide'] : ['feature-demo:render'],
    });
    const children = def.children ?? [];
    const form = NgxFormService.createFormFromChildren(
      `ff-demo-form-${denied ? 'denied' : 'allowed'}-${flags['demo.form.flag'] ? 'on' : 'off'}`,
      false,
      children as never
    );
    return {
      form,
      controls: Object.keys(form.controls),
      value: { ...form.value } as Record<string, unknown>,
      valid: form.valid,
    };
  });

  protected readonly evaluationDetails = computed<EvaluationRow[]>(() => {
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
    this.flags();
    return this.demo.client()?.getBooleanDetails('demo.unknown', true);
  });

  protected readonly notReadyDetails = this.notReadyEngine.getBooleanDetails(
    'demo.unknown',
    false
  );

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

  protected submitForm(): void {
    const { form } = this.formState();
    const valid = NgxFormService.validateFields(form);
    this.submitted.set({
      valid,
      payload: NgxFormService.getFormData(form),
    });
  }

  protected childrenOf(def: { children?: unknown[] } | undefined): any[] {
    return (def?.children as any[]) ?? [];
  }

  protected childName(child: any): string {
    return (child?.props?.name as string) ?? '';
  }

  protected childLabel(child: any): string {
    return (child?.props?.label as string) ?? this.childName(child);
  }

  protected isHidden(child: any): boolean {
    return child?.props?.visibility?.hidden === true;
  }
}
