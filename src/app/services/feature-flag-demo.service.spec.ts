/**
 * @module app/services/feature-flag-demo.service.spec
 * @description Unit tests for {@link FeatureFlagDemoService} and shared visibility/form helpers.
 */
import { TestBed } from '@angular/core/testing';
import { OperationKeys } from '@decaf-ts/db-decorators';
import { FeatureFlagRuntime } from '@decaf-ts/integrations/feature-flags';
import { NgxRenderingEngine } from '../../lib/engine/NgxRenderingEngine';
import {
  buildFeatureFlagFormState,
  FEATURE_FLAG_DEMO_DEFAULTS,
  FEATURE_FLAG_DEMO_KEYS,
  FeatureFlagDemoService,
  partitionVisibleChildren,
  submitFeatureFlagForm,
} from './feature-flag-demo.service';
import { FeatureFlagsBaselineDemoModel } from '../pages/feature-flags/feature-flags.models';

describe('FeatureFlagDemoService', () => {
  let service: FeatureFlagDemoService;

  beforeEach(async () => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(FeatureFlagDemoService);
    await service.initialize();
  });

  afterEach(() => {
    FeatureFlagRuntime.reset();
    TestBed.resetTestingModule();
  });

  it('warms the builtin in-memory provider with all demo flags enabled', () => {
    expect(service.providerName).toBe('decaf-in-memory');
    expect(service.defaultProviderName).toBe('decaf-environment');
    expect(service.flags()).toEqual(FEATURE_FLAG_DEMO_DEFAULTS);
    expect(service.client()?.getBooleanValue('demo.class', false)).toBe(true);
  });

  it('updates and resets individual flags in the runtime snapshot', async () => {
    await service.setFlag('demo.class', false);
    expect(service.flags()['demo.class']).toBe(false);
    expect(service.client()?.getBooleanValue('demo.class', true)).toBe(false);

    await service.resetFlags();
    for (const key of FEATURE_FLAG_DEMO_KEYS) {
      expect(service.flags()[key]).toBe(true);
      expect(service.client()?.getBooleanValue(key, false)).toBe(true);
    }
  });

  it('partitions boolean-hidden children and switches form participation with includeHidden', () => {
    const engine = NgxRenderingEngine.instance();
    const baselineDef = engine.getDecorators(new FeatureFlagsBaselineDemoModel(), {
      operation: OperationKeys.CREATE,
      namespaces: ['feature-demo:hide'],
    });

    const skipped = partitionVisibleChildren(baselineDef, { includeHidden: false });
    expect(skipped.skippedCount).toBe(1);
    expect(skipped.visible).toHaveLength(1);

    const included = partitionVisibleChildren(baselineDef, { includeHidden: true });
    expect(included.skippedCount).toBe(0);
    expect(included.visible.some((entry) => entry.hidden)).toBe(true);

    const defaultForm = buildFeatureFlagFormState(engine, { baselineDenied: true, includeHidden: false });
    expect(defaultForm.controls).not.toContain('hiddenRequired');
    expect(submitFeatureFlagForm(defaultForm.form).payload).not.toHaveProperty('hiddenRequired');

    const includedForm = buildFeatureFlagFormState(engine, { baselineDenied: true, includeHidden: true });
    expect(includedForm.controls).toContain('hiddenRequired');
    expect(submitFeatureFlagForm(includedForm.form).payload).toHaveProperty('hiddenRequired', 'kept-hidden-value');
  });
});
