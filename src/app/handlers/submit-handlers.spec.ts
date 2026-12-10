/**
 * @module app/handlers/submit-handlers.spec
 * @description End-to-end tests for handlers demo submit persistence.
 * @summary Exercises model and route submit handlers through the generated page, renderer,
 * model directive, transaction hooks and SessionRamAdapter repository.
 */
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Repository } from '@decaf-ts/core';
import { OperationKeys } from '@decaf-ts/db-decorators';
import { TranslateModule } from '@ngx-translate/core';
import { RouterTestingHarness } from '@angular/router/testing';
import { ComponentEventNames } from '@decaf-ts/ui-decorators';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { MockInstance } from 'vitest';
import { DcfCrudFormComponent } from '../../lib/components/crud-form/crud-form.component';
import { DcfPageComponent } from '../../lib/components/page/page.component';
import { DcfRendererComponent } from '../../lib/components/renderer/renderer.component';
import { provideDecafRoutes } from '../../lib/shared/providers';
import { provideTestEngine, registerProductionRendererComponents, spyTestToast } from '../../tests/TestEngine';
import { HandlersDemoModel } from '../models/HandlersDemoModel';
import { RenderProbeHandler } from './RenderProbeHandler';
import { RouteHandlersDemoHandler } from './RouteHandlersDemoHandler';

describe('handler demo submit persistence', () => {
  let harness: RouterTestingHarness;
  let renderProbeHandler: MockInstance<RenderProbeHandler['handle']>;
  let routeHandler: MockInstance<RouteHandlersDemoHandler['handle']>;
  let beforeCreate: MockInstance<RenderProbeHandler['beforeCreate']>;
  let afterCreate: MockInstance<RenderProbeHandler['afterCreate']>;

  beforeEach(async () => {
    vi.restoreAllMocks();
    registerProductionRendererComponents();
    renderProbeHandler = vi.spyOn(RenderProbeHandler.prototype, 'handle');
    routeHandler = vi.spyOn(RouteHandlersDemoHandler.prototype, 'handle');
    beforeCreate = vi.spyOn(RenderProbeHandler.prototype, 'beforeCreate');
    afterCreate = vi.spyOn(RenderProbeHandler.prototype, 'afterCreate');
    spyTestToast();
    await TestBed.configureTestingModule({
      imports: [DcfPageComponent, TranslateModule.forRoot()],
      providers: [
        ...provideTestEngine({ withDbAdapter: true }),
        provideDecafRoutes([
          { path: 'handlers-classes', model: HandlersDemoModel },
          {
            path: 'handlers-route',
            model: HandlersDemoModel,
            handlers: { [ComponentEventNames.Submit]: RouteHandlersDemoHandler },
          },
        ]),
      ],
    }).compileComponents();
    harness = await RouterTestingHarness.create();
  });

  afterEach(() => vi.restoreAllMocks());

  it('runs the model fallback once, bound to the model directive, then persists with transaction hooks', async () => {
    await navigate('/handlers-classes/create');
    const form = renderedForm();
    form.formGroup?.get('name')?.setValue('Model handler persisted');
    await form.submit();
    await harness.fixture.whenStable();

    const submitCalls = renderProbeHandler.mock.calls
      .map((args, index) => ({ args, index }))
      .filter(({ args }) => (args[0] as { name?: string } | undefined)?.name === ComponentEventNames.Submit);
    expect(submitCalls).toHaveLength(1);
    const call = submitCalls[0];
    const instance = call?.args[2];
    expect(instance).toBeInstanceOf(DcfRendererComponent);
    expect(renderProbeHandler.mock.contexts[call?.index ?? -1]).toBe(instance);
    expect(call?.args[3]).toBe(OperationKeys.CREATE);
    expect(beforeCreate).toHaveBeenCalledTimes(1);
    expect(afterCreate).toHaveBeenCalledTimes(1);
    expect((await Repository.forModel(HandlersDemoModel).select().execute()).map((record) => record.name)).toContain(
      'Model handler persisted'
    );
  });

  it('runs the route replacement once and keeps model transaction hooks and persistence', async () => {
    await navigate('/handlers-route/create');
    const form = renderedForm();
    form.formGroup?.get('name')?.setValue('Route handler persisted');
    await form.submit();
    await harness.fixture.whenStable();

    const submitCalls = routeHandler.mock.calls
      .map((args, index) => ({ args, index }))
      .filter(({ args }) => (args[0] as { name?: string } | undefined)?.name === ComponentEventNames.Submit);
    expect(submitCalls).toHaveLength(1);
    const call = submitCalls[0];
    const instance = call?.args[2];
    expect(instance).toBeInstanceOf(DcfRendererComponent);
    expect(routeHandler.mock.contexts[call?.index ?? -1]).toBe(instance);
    expect(call?.args[3]).toBe(OperationKeys.CREATE);
    expect(beforeCreate).toHaveBeenCalledTimes(1);
    expect(afterCreate).toHaveBeenCalledTimes(1);
    expect((await Repository.forModel(HandlersDemoModel).select().execute()).map((record) => record.name)).toContain(
      'Route handler persisted'
    );
  });

  /** @description Navigates through generated routes and waits for the rendered page to settle. */
  async function navigate(url: string): Promise<HTMLElement> {
    await harness.navigateByUrl(url, DcfPageComponent);
    for (let round = 0; round < 5; round++) {
      harness.fixture.detectChanges();
      await harness.fixture.whenStable();
    }
    return harness.routeNativeElement as HTMLElement;
  }

  /** @description Reads the rendered CRUD form. */
  function renderedForm(): DcfCrudFormComponent {
    return harness.fixture.debugElement.query(By.css('ngx-decaf-crud-form')).componentInstance as DcfCrudFormComponent;
  }
});
