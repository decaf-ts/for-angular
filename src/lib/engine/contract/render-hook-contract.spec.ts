/**
 * @module lib/engine/contract/render-hook-contract.spec
 * @description Characterization of the `@uionrender` / `@uihandlers({ render })` hooks.
 * @summary ew-frontend declares field hooks as `uionrender(() => ProductHandler)(Product, 'productCode')`: a LAZY
 * reference to a handler CLASS whose `render` method runs when the field renders. Upstream resolves it in
 * `DecafComponent.parseEvents` (`fn()` -> class -> `new Class()[key]`). Observed here: which of the two
 * declaration styles reach the handler.
 */
import { Component, input } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { pk, Repository } from '@decaf-ts/core';
import { OperationKeys } from '@decaf-ts/db-decorators';
import { model, Model, required, type type ModelArg } from '@decaf-ts/decorator-validation';
import { uielement, uihandlers, uilayout, uilayoutprop, uimodel, uionrender } from '@decaf-ts/ui-decorators';
import { TranslateModule } from '@ngx-translate/core';
import { vi } from 'vitest';
import { provideTestEngine, registerProductionRendererComponents } from '../../../tests/TestEngine';
import { DcfCrudFieldComponent } from '../../components/crud-field/crud-field.component';
import { DcfRendererComponent } from '../../components/renderer/renderer.component';

/** @description Records every `render` hook invocation. */
const renderCalls: Array<{ name: unknown; value: unknown; instanceName: string }> = [];

/** @description Handler class whose `render` hook is observable. */
class HookHandler {
  /**
   * @description Render hook called with the component, its name and its value.
   * @param {{ constructor: { name: string } }} component - Rendered component.
   * @param {unknown} name - Field name.
   * @return {void}
   */
  render(component: { constructor: { name: string } }, name: unknown, value: unknown): void {
    renderCalls.push({ name, value, instanceName: component.constructor.name });
  }
}

/** @description Field hooked through `@uionrender` with a lazy class reference (the ew-frontend style). */
@uilayout('ngx-decaf-layout', true, 1)
@model()
class LazyHookModel extends Model {
  /** @description Field with the lazy render hook. */
  @uielement('ngx-decaf-crud-field', { label: 'a', type: 'text' })
  @uionrender(() => HookHandler)
  @uilayoutprop(1)
  a!: string;

  /** @description Sibling field without a handler of its own. */
  @uielement('ngx-decaf-crud-field', { label: 'b', type: 'text' })
  @uilayoutprop(1)
  b!: string;

  constructor(args: ModelArg<LazyHookModel> = {}) {
    super(args);
  }
}

/** @description Field hooked through an asynchronous factory. */
@uilayout('ngx-decaf-layout', true, 1)
@model()
class AsyncLazyHookModel extends Model {
  /** @description Field with an async render hook factory. */
  @uielement('ngx-decaf-crud-field', { label: 'c', type: 'text' })
  @uionrender(async () => HookHandler)
  @uilayoutprop(1)
  c!: string;

  constructor(args: ModelArg<AsyncLazyHookModel> = {}) {
    super(args);
  }
}

/** @description Handler class with no `render` member: the parser falls back to its `handle` method. */
class HandleOnlyHandler {
  /**
   * @description Fallback invoked by the render hook when the class has no member named like the key.
   * @param {{ constructor: { name: string } }} component - Rendered component.
   * @param {unknown} name - Field name.
   * @return {void}
   */
  handle(component: { constructor: { name: string } }, name: unknown, value: unknown): void {
    renderCalls.push({ name, value, instanceName: component.constructor.name });
  }
}

/** @description Model whose class handlers resolve through the `handle` fallback. */
@uilayout('ngx-decaf-layout', true, 1)
@uihandlers({ render: HandleOnlyHandler })
@model()
class HandleFallbackModel extends Model {
  /** @description Plain field; the hook comes from the class handlers. */
  @uielement('ngx-decaf-crud-field', { label: 'b', type: 'text' })
  @uilayoutprop(1)
  b!: string;

  constructor(args: ModelArg<HandleFallbackModel> = {}) {
    super(args);
  }
}

/** @description Field hooked through the class-level `@uihandlers({ render })`. */
@uilayout('ngx-decaf-layout', true, 1)
@uihandlers({ render: HookHandler })
@model()
class HandlersHookModel extends Model {
  /** @description Plain field; the hook comes from the class handlers. */
  @uielement('ngx-decaf-crud-field', { label: 'b', type: 'text' })
  @uilayoutprop(1)
  b!: string;

  constructor(args: ModelArg<HandlersHookModel> = {}) {
    super(args);
  }
}

/** @description CRUD model used to prove renderer loads do not duplicate render hooks. */
@uimodel('ngx-decaf-crud-form', {})
@uihandlers({ render: HookHandler })
@model()
class RendererLoadHookModel extends Model {
  /** @description Numeric primary key. */
  @pk({ type: Number })
  id!: number;

  /** @description Required hooked field. */
  @required()
  @uielement('ngx-decaf-crud-field', { label: 'name', type: 'text' })
  name!: string;

  constructor(args: ModelArg<RendererLoadHookModel> = {}) {
    super(args);
  }
}

/** @description Host that exposes renderer inputs to the CRUD hook contract. */
@Component({
  selector: 'ngx-decaf-render-load-hook-host',
  imports: [DcfRendererComponent],
  template: `<ngx-decaf-renderer
    [model]="source()"
    [operation]="operation() ?? ''"
    [modelId]="modelId() ?? ''"
    [props]="props()"
  />`,
})
class RenderLoadHookHostComponent {
  readonly source = input<Model | string>();
  readonly operation = input<string>();
  readonly modelId = input<number>();
  readonly props = input<Record<string, unknown>>({});
}

/** @description Host binding a model. */
@Component({
  selector: 'ngx-decaf-render-hook-host',
  imports: [DcfRendererComponent],
  template: `<ngx-decaf-renderer [model]="source()" />`,
})
class RenderHookHostComponent {
  /** @description Rendered model. */
  readonly source = input<Model>();
}

describe('render hook contract — @uionrender and @uihandlers({ render })', () => {
  beforeEach(async () => {
    renderCalls.length = 0;
    registerProductionRendererComponents();
    await TestBed.configureTestingModule({
      imports: [RenderHookHostComponent, TranslateModule.forRoot()],
      providers: [...provideTestEngine({ withDbAdapter: true })],
    }).compileComponents();
  });

  /**
   * @description Renders a model and waits for the async initialization of the fields.
   * @param {Model} source - The primary model.
   * @return {Promise<void>} Resolves once settled.
   */
  async function render(source: Model): Promise<void> {
    const fixture = TestBed.createComponent(RenderHookHostComponent);
    fixture.componentRef.setInput('source', source);
    fixture.detectChanges();
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(renderCalls.length).toBeGreaterThan(0);
    });
    await fixture.whenStable();
    await new Promise((resolve) => setTimeout(resolve, 0));
    fixture.detectChanges();
  }

  /**
   * @description Renders a CRUD model source and waits for asynchronous model loads.
   * @param {Model | string} source - Registered model or instance.
   * @param {string} operation - CRUD operation.
   * @param {number} [modelId] - Persisted record id.
   * @return {Promise<ComponentFixture<RenderLoadHookHostComponent>>} The settled fixture.
   */
  async function renderCrud(
    source: Model | string,
    operation: string,
    modelId?: number,
    props: Record<string, unknown> = {}
  ) {
    const fixture = TestBed.createComponent(RenderLoadHookHostComponent);
    fixture.componentRef.setInput('source', source);
    fixture.componentRef.setInput('operation', operation);
    fixture.componentRef.setInput('modelId', modelId);
    fixture.componentRef.setInput('props', props);
    fixture.detectChanges();
    if ([OperationKeys.READ, OperationKeys.UPDATE, OperationKeys.DELETE].includes(operation as never)) {
      await vi.waitFor(() => {
        fixture.detectChanges();
        expect(fixture.debugElement.query(By.css('ngx-decaf-crud-field'))).toBeTruthy();
      });
    } else {
      await fixture.whenStable();
      fixture.detectChanges();
      await vi.waitFor(() => expect(fixture.debugElement.query(By.css('ngx-decaf-crud-field'))).toBeTruthy());
    }
    return fixture;
  }

  function renderedName(fixture: ComponentFixture<RenderLoadHookHostComponent>): string {
    const field = fixture.debugElement.query(By.css('ngx-decaf-crud-field')).componentInstance as DcfCrudFieldComponent;
    return String(field.value() ?? '');
  }

  it('@uihandlers({ render: Class }) runs only on the root when children declare no handlers', async () => {
    await render(new HandlersHookModel());
    expect(renderCalls.map((call) => call.name)).toEqual(['']);
  });

  it('@uihandlers falls back to the class `handle` method when the class has no member named like the key', async () => {
    await render(new HandleFallbackModel());
    expect(renderCalls.map((call) => call.name)).toEqual(['']);
  });

  it('@uionrender(() => Class) resolves the lazy class and calls its render hook once', async () => {
    await render(new LazyHookModel());
    expect(renderCalls).toHaveLength(1);
    expect(renderCalls[0]).toEqual({ name: 'a', value: undefined, instanceName: expect.any(String) });
  });

  it('a child runs its own render handler while a sibling without handlers does not', async () => {
    await render(new LazyHookModel());
    expect(renderCalls.map((call) => call.name)).toEqual(['a']);
  });

  it('async @uionrender(() => Class) resolves and calls the class render hook once', async () => {
    await render(new AsyncLazyHookModel());
    expect(renderCalls).toHaveLength(1);
    expect(renderCalls[0]).toEqual({ name: 'c', value: undefined, instanceName: expect.any(String) });
  });

  it.each([
    ['CREATE instance', () => new RendererLoadHookModel(), OperationKeys.CREATE, undefined],
    ['CREATE registered name', () => RendererLoadHookModel.name, OperationKeys.CREATE, undefined],
  ])('%s renders each hook once', async (_label, source, operation, modelId) => {
    await renderCrud(source(), operation, modelId);
    expect(renderCalls.map((call) => call.name)).toEqual(['']);
  });

  it.each([OperationKeys.READ, OperationKeys.UPDATE])(
    '%s loads persisted data and renders each hook once',
    async (operation) => {
      const fixture = TestBed.createComponent(RenderLoadHookHostComponent);
      const repository = Repository.forModel(RendererLoadHookModel);
      const id = operation === OperationKeys.READ ? 761 : 762;
      await repository.create(new RendererLoadHookModel({ id, name: `${operation} loaded` }));
      fixture.componentRef.setInput('source', new RendererLoadHookModel());
      fixture.componentRef.setInput('operation', operation);
      fixture.componentRef.setInput('modelId', id);
      fixture.detectChanges();
      await vi.waitFor(() => {
        fixture.detectChanges();
        expect(fixture.debugElement.query(By.css('ngx-decaf-crud-field'))).toBeTruthy();
      });

      expect(renderedName(fixture)).toBe(`${operation} loaded`);
      expect(renderCalls.map((call) => call.name)).toEqual(['']);

      renderCalls.length = 0;
      fixture.componentRef.setInput('props', { className: 'changed-props' });
      fixture.detectChanges();
      await vi.waitFor(() => {
        fixture.detectChanges();
        expect(fixture.debugElement.query(By.css('ngx-decaf-crud-field'))).toBeTruthy();
      });
      expect(renderedName(fixture)).toBe(`${operation} loaded`);
      expect(renderCalls.map((call) => call.name)).toEqual(['']);
    }
  );

  it('uses a swapped input instance when its refresh key is unchanged', async () => {
    const fixture = await renderCrud(new RendererLoadHookModel({ name: 'first' }), OperationKeys.CREATE);
    renderCalls.length = 0;
    fixture.componentRef.setInput('source', new RendererLoadHookModel({ name: 'second' }));
    fixture.detectChanges();
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(renderedName(fixture)).toBe('second');
      expect(renderCalls.length).toBeGreaterThan(0);
    });
    await fixture.whenStable();
    await new Promise((resolve) => setTimeout(resolve, 0));
    fixture.detectChanges();

    expect(renderCalls.map((call) => call.name)).toEqual(['']);
    expect(renderedName(fixture)).toBe('second');
  });

  it('keeps the loaded record visible when props change after READ', async () => {
    const fixture = TestBed.createComponent(RenderLoadHookHostComponent);
    await Repository.forModel(RendererLoadHookModel).create(new RendererLoadHookModel({ id: 763, name: 'loaded' }));
    fixture.componentRef.setInput('source', new RendererLoadHookModel());
    fixture.componentRef.setInput('operation', OperationKeys.READ);
    fixture.componentRef.setInput('modelId', 763);
    fixture.detectChanges();
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(fixture.debugElement.query(By.css('ngx-decaf-crud-field'))).toBeTruthy();
    });

    renderCalls.length = 0;
    fixture.componentRef.setInput('props', { className: 'changed-props' });
    fixture.detectChanges();
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(fixture.debugElement.query(By.css('ngx-decaf-crud-field'))).toBeTruthy();
    });

    expect(renderedName(fixture)).toBe('loaded');
    expect(renderCalls.map((call) => call.name)).toEqual(['']);
  });

  it('clears stale data when a READ id is missing', async () => {
    await Repository.forModel(RendererLoadHookModel).create(
      new RendererLoadHookModel({ id: 764, name: 'previously loaded' })
    );
    const fixture = await renderCrud(new RendererLoadHookModel(), OperationKeys.READ, 764);
    expect(renderedName(fixture)).toBe('previously loaded');

    const renderer = fixture.debugElement.query(By.directive(DcfRendererComponent))
      .componentInstance as DcfRendererComponent;
    fixture.componentRef.setInput('modelId', 765);
    fixture.detectChanges();
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(renderer.errorMessage()).toBe('errors.not_found');
      expect(renderedName(fixture)).toBe('');
    });
  });
});
