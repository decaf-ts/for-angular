/**
 * @module app/handlers/FeatureFlagsHandler.spec
 * @description Contract tests for {@link FeatureFlagsHandler}.
 */
import { signal } from '@angular/core';
import { FeatureFlagRuntime } from '@decaf-ts/integrations/feature-flags';
import { Subject } from 'rxjs';
import { NgxRenderingEngine } from 'src/lib/engine/NgxRenderingEngine';
import { FeatureFlagsControlsModel, FeatureFlagsPageModel } from '../models/FeatureFlagsPageModel';
import { FEATURE_FLAG_BADGE_MARKERS, FeatureFlagsHandler, type FeatureFlagBadgeKey } from './FeatureFlagsHandler';

function fakeCheckbox(propName: string, initial: boolean) {
  return {
    name: signal(propName),
    checked: signal(initial),
    value: signal<unknown>(initial),
    changeEvent: new Subject<{ value?: unknown }>(),
  };
}

function fakeBadge(marker: FeatureFlagBadgeKey) {
  return {
    className: () => `${marker} w-full`,
    content: signal<string | undefined>(''),
  };
}

async function setup() {
  const controls = {
    demoClass: fakeCheckbox('demoClass', true),
    demoField: fakeCheckbox('demoField', true),
    demoRender: fakeCheckbox('demoRender', true),
    demoHideAlias: fakeCheckbox('demoHideAlias', true),
    demoStackA: fakeCheckbox('demoStackA', true),
    demoStackB: fakeCheckbox('demoStackB', true),
    demoComposeA: fakeCheckbox('demoComposeA', true),
    demoComposeB: fakeCheckbox('demoComposeB', true),
    demoFormFlag: fakeCheckbox('demoFormFlag', true),
    baselineDenied: fakeCheckbox('baselineDenied', true),
    operationDelete: fakeCheckbox('operationDelete', false),
    includeHidden: fakeCheckbox('includeHidden', false),
  };

  const badges = Object.fromEntries(FEATURE_FLAG_BADGE_MARKERS.map((marker) => [marker, fakeBadge(marker)])) as Record<
    FeatureFlagBadgeKey,
    ReturnType<typeof fakeBadge>
  >;

  const handler = new FeatureFlagsHandler();
  for (const checkbox of Object.values(controls)) {
    await handler.render.call(checkbox, checkbox);
  }
  for (const badge of Object.values(badges)) {
    await handler.render.call(badge, badge);
  }
  return { controls, badges, handler };
}

describe('FeatureFlagsHandler', () => {
  afterEach(() => {
    FeatureFlagsHandler.resetStatics();
    FeatureFlagRuntime.reset();
  });

  it('initializes the runtime and syncs all section badges', async () => {
    const { badges } = await setup();

    expect(badges['dcf-ff-badge-provider-active'].content()).toBe('decaf-in-memory');
    expect(badges['dcf-ff-badge-provider-default'].content()).toBe('decaf-environment');
    expect(badges['dcf-ff-badge-class'].content()).toContain('allowed');
    expect(badges['dcf-ff-badge-class'].content()).toContain('classField');
    expect(badges['dcf-ff-badge-baseline'].content()).toContain('skipped: 1');
    expect(badges['dcf-ff-badge-form-state'].content()).not.toContain('hiddenRequired');
    expect(badges['dcf-ff-badge-eval'].content()).toContain('enabled=9/9');
    expect(badges['dcf-ff-badge-eval'].content()).toContain('FLAG_NOT_FOUND');
    expect(badges['dcf-ff-badge-eval'].content()).toContain('PROVIDER_NOT_READY');
  });

  it('toggles class and form flags through checkbox changeEvent', async () => {
    const { controls, badges } = await setup();

    controls.demoClass.changeEvent.next({ value: 'false' });
    await vi.waitFor(() => expect(badges['dcf-ff-badge-class'].content()).toContain('denied'));
    expect(badges['dcf-ff-badge-class'].content()).toContain('fields: none');

    controls.demoFormFlag.changeEvent.next({ value: 'false' });
    await vi.waitFor(() => expect(badges['dcf-ff-badge-form-state'].content()).not.toContain('flagRequired'));
  });

  it('demonstrates boolean props.hidden omission vs includeHidden opt-in and DELETE @hideOn', async () => {
    const { controls, badges } = await setup();

    controls.includeHidden.changeEvent.next({ value: 'true' });
    await vi.waitFor(() => {
      expect(badges['dcf-ff-badge-baseline'].content()).toContain('hiddenRequired (hidden)');
      expect(badges['dcf-ff-badge-baseline'].content()).toContain('skipped: 0');
      expect(badges['dcf-ff-badge-form-state'].content()).toContain('hiddenRequired');
    });

    controls.operationDelete.changeEvent.next({ value: 'true' });
    await vi.waitFor(() =>
      expect(badges['dcf-ff-badge-baseline'].content()).toContain('op(delete): operationField (hidden)')
    );
  });

  it('submits the form and resets all flags and checkboxes on reset click', async () => {
    const { controls, badges, handler } = await setup();

    await handler.handleClick(undefined, undefined, 'submitForm');
    expect(badges['dcf-ff-badge-form-submit'].content()).toContain('valid=true');
    expect(badges['dcf-ff-badge-form-submit'].content()).not.toContain('hiddenRequired');

    controls.demoClass.changeEvent.next({ value: 'false' });
    controls.includeHidden.changeEvent.next({ value: 'true' });
    await vi.waitFor(() => expect(badges['dcf-ff-badge-class'].content()).toContain('denied'));

    await handler.handleClick(undefined, undefined, 'reset');
    expect(controls.demoClass.checked()).toBe(true);
    expect(controls.includeHidden.checked()).toBe(false);
    expect(badges['dcf-ff-badge-class'].content()).toContain('allowed');
    expect(badges['dcf-ff-badge-form-submit'].content()).toBe('Not submitted yet.');
  });

  it('subscribes once when the same checkbox render hook runs twice', async () => {
    const { controls, handler } = await setup();
    await handler.render.call(controls.demoField, controls.demoField);

    expect(controls.demoField.changeEvent.observers).toHaveLength(1);
  });

  it('keeps accessible row ordering, live result badges, and AA outline button color on FeatureFlagsPageModel', () => {
    const engine = NgxRenderingEngine.instance();
    const controlsDef = engine.getDecorators(new FeatureFlagsControlsModel(), {});
    const byName = new Map(
      (controlsDef.children ?? []).map((child) => [String(child.props?.['name'] ?? ''), child.props])
    );

    expect(byName.get('panelTitle')?.['row']).toBe(1);
    expect(byName.get('panelHint')?.['row']).toBe(2);
    expect(byName.get('demoClass')?.['row']).toBe(3);
    expect(byName.get('includeHidden')?.['row']).toBe(3);
    expect(byName.get('reset')?.['row']).toBe(4);
    expect(byName.get('reset')?.['color']).toBe('medium');

    const rootDef = engine.getDecorators(new FeatureFlagsPageModel(), {});
    const dynamicBadges = (rootDef.children ?? [])
      .flatMap((section) => section.children ?? [])
      .filter(
        (child) => child.tag === 'ngx-decaf-badge' && !String(child.props?.['className'] ?? '').includes('provider')
      );

    expect(dynamicBadges.length).toBe(8);
    for (const badge of dynamicBadges) {
      expect(badge.props?.['ariaLive']).toBe('polite');
      expect(badge.props?.['shape']).toBe('rounded');
    }
  });
});
