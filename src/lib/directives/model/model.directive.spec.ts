/**
 * @module lib/directives/model.directive.spec
 * @description Unit tests for the CRUD-page orchestration directive.
 * @summary Exercises {@link DcfModelDirective} standalone against a seeded SessionRamAdapter
 * repository: record resolution for each operation (C1-C5), submit dispatch without a client-side
 * merge step (C6-C9) and the architecture one-way doors (C10-C11) — see
 * workdocs/ai/specs/features/model-directive/checks.md.
 */
import { Component, computed, input } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { oneToOne, pk } from '@decaf-ts/core';
import { Metadata } from '@decaf-ts/decoration';
import { OperationKeys, readonly, timestamp } from '@decaf-ts/db-decorators';
import { Model, model, required } from '@decaf-ts/decorator-validation';
import { ComponentEventNames, uichild } from '@decaf-ts/ui-decorators';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { provideTestEngine } from '../../../tests/TestEngine';
import { getModelAndRepository } from '../../engine/helpers';
import type { IDcfTransactionContext, IModelComponentSubmitEvent } from '../../shared/interfaces';
import type { CrudEvent, DecafRepository } from '../../shared/types';
import { NgxTransactionHandler } from '../../handlers/NgxTransactionHandler';
import { provideDecafModelTransactionHandler } from '../../shared/providers';
import { DcfRepositoryDirective } from '../repository/repository.directive';
import { DcfModelDirective } from './model.directive';

/**
 * @description Nested relation model mirroring the live `CategoryModel` shape.
 * @summary Carries a readonly numeric pk and a mandatory creation timestamp — exactly the
 * readonly/hidden fields a form submission never delivers (BUG-22-09-2026-08).
 * @class ModelDirectiveCategory
 */
@model()
class ModelDirectiveCategory extends Model {
  /**
   * @description Readonly numeric primary key.
   */
  @pk({ type: Number })
  @readonly()
  id!: number;

  /**
   * @description Required display name.
   */
  @required()
  name!: string;

  /**
   * @description Mandatory creation timestamp; hidden on forms.
   */
  @timestamp()
  createdAt!: Date;

  constructor(args?: Record<string, unknown>) {
    super(args);
  }
}

/**
 * @description Root model with a nested one-to-one relation, mirroring `DemoModel`.
 * @class ModelDirectiveItem
 */
@model()
class ModelDirectiveItem extends Model {
  /**
   * @description Numeric primary key.
   */
  @pk({ type: Number })
  id!: number;

  /**
   * @description Required display name.
   */
  @required()
  name!: string;

  /**
   * @description Nested relation persisted through its own repository.
   */
  @oneToOne(ModelDirectiveCategory)
  category!: ModelDirectiveCategory;

  constructor(args?: Record<string, unknown>) {
    super(args);
  }
}

/**
 * @description Concrete component exposing the abstract model directive to TestBed.
 * @class TestModelPage
 * @extends {DcfModelDirective<ModelDirectiveItem>}
 */
@Component({ selector: 'test-model-page', template: '', standalone: true })
class TestModelPage extends DcfModelDirective<ModelDirectiveItem> {
  /** @description Theme input (fixture shim). */
  readonly theme = input<Partial<object>>();
  /** @description Effective theme map (fixture shim). */
  protected readonly resolvedTheme = computed<object>(() => this.theme() ?? {});

  // LoggedClass's constructor is protected; redeclare it public so TestBed can instantiate.
  constructor() {
    super();
  }
}

/**
 * @description Repository-backed child of a layout-wrapper model, mirroring
 * `@uichild`-composed layouts (nested model children rendered beside form fields).
 * @class ModelDirectiveWrapperChild
 */
@model()
class ModelDirectiveWrapperChild extends Model {
  @pk({ type: Number })
  id!: number;

  @required()
  label!: string;

  constructor(args?: Record<string, unknown>) {
    super(args);
  }
}

/**
 * @description Layout-wrapper model with no primary key of its own — only a property backed by
 * a registered repository, exactly the shape `NgxTransactionHandler` resolves for wrapper reads
 * and submit context.
 * @class ModelDirectiveWrapper
 */
@model()
class ModelDirectiveWrapper extends Model {
  @oneToOne(ModelDirectiveWrapperChild)
  @uichild(ModelDirectiveWrapperChild.name, 'ngx-decaf-fieldset', {})
  child!: ModelDirectiveWrapperChild;

  constructor(args?: Record<string, unknown>) {
    super(args);
  }
}

/**
 * @description Concrete component exposing the directive bound to a layout-wrapper model.
 * @class TestWrapperPage
 * @extends {DcfModelDirective<ModelDirectiveWrapper>}
 */
@Component({ selector: 'test-wrapper-page', template: '', standalone: true })
class TestWrapperPage extends DcfModelDirective<ModelDirectiveWrapper> {
  /** @description Theme input (fixture shim). */
  readonly theme = input<Partial<object>>();
  /** @description Effective theme map (fixture shim). */
  protected readonly resolvedTheme = computed<object>(() => this.theme() ?? {});

  constructor() {
    super();
  }
}

/** @description App-provided handler that records each directive host. */
class AppProvidedTransactionHandler extends NgxTransactionHandler<Model> {
  static readonly hosts: DcfModelDirective<Model>[] = [];
  static readonly instances: AppProvidedTransactionHandler[] = [];
  static processCalls = 0;

  constructor(host: DcfModelDirective<Model>) {
    super(host);
    AppProvidedTransactionHandler.hosts.push(host);
    AppProvidedTransactionHandler.instances.push(this);
  }

  override async process(
    event: CrudEvent<Model>,
    _redirect: boolean,
    _ctx: IDcfTransactionContext<Model>
  ): Promise<IModelComponentSubmitEvent<Model>> {
    AppProvidedTransactionHandler.processCalls += 1;
    return { ...event, success: true, aborted: false, message: 'app handler', model: null };
  }
}

/** @description Per-component input handler used to prove input precedence. */
class InputTransactionHandler extends NgxTransactionHandler<ModelDirectiveItem> {
  constructor(host: DcfModelDirective<ModelDirectiveItem>) {
    super(host);
  }

  override async process(
    event: CrudEvent<ModelDirectiveItem>,
    _redirect: boolean,
    _ctx: IDcfTransactionContext<ModelDirectiveItem>
  ): Promise<IModelComponentSubmitEvent<ModelDirectiveItem>> {
    return { ...event, success: true, aborted: false, message: 'input handler', model: null };
  }
}

describe('DcfModelDirective', () => {
  let fixture: ComponentFixture<TestModelPage>;
  let component: TestModelPage;
  let itemRepository: DecafRepository<ModelDirectiveItem>;

  /**
   * @description Builds a submit-shaped event without going through the rendering engine.
   */
  function submitEvent(data: Record<string, unknown>, role?: OperationKeys): CrudEvent<ModelDirectiveItem> {
    return {
      name: ComponentEventNames.Submit,
      data,
      role,
    } as unknown as CrudEvent<ModelDirectiveItem>;
  }

  let seeded = false;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      imports: [TestModelPage],
      providers: [...provideTestEngine({ withDbAdapter: true })],
    }).compileComponents();
    fixture = TestBed.createComponent(TestModelPage);
    component = fixture.componentInstance;
    component.modelName.set('ModelDirectiveItem');
    fixture.detectChanges();

    // Seeded once, AFTER a component has bootstrapped this suite's own environment injector:
    // provideDecafDbAdapter's environment initializer only captures the current injector on
    // first use inside it, so resolving a repository any earlier (e.g. from `beforeAll`, before
    // any component in THIS suite exists) can read a previous spec file's already-destroyed
    // injector in a full-suite run.
    if (!seeded) {
      // The @oneToOne cascade creates the nested category through its own repository — no
      // standalone category seed, which would conflict on the shared pk. Seeds go through the
      // SAME resolution path the directive uses, so both hit the same adapter storage.
      itemRepository = getModelAndRepository('ModelDirectiveItem')!.repository as DecafRepository<ModelDirectiveItem>;
      await itemRepository.create(
        new ModelDirectiveItem({
          id: 1,
          name: 'item-1',
          // No explicit createdAt: the @timestamp create handler owns it (an explicit Date is
          // serialized by the model constructor and regenerated by the handler anyway).
          category: new ModelDirectiveCategory({ id: 10, name: 'First' }),
        })
      );
      seeded = true;
    }
  });

  it('extends DcfRepositoryDirective directly', () => {
    expect(component).toBeInstanceOf(DcfModelDirective);
    expect(component).toBeInstanceOf(DcfRepositoryDirective);
  });

  it('READ exposes the built record', async () => {
    fixture.componentRef.setInput('operation', OperationKeys.READ);
    component.modelId.set('1');
    await component.refresh();

    expect(component.errorMessage()).toBeUndefined();
    const instance = component.model() as unknown as ModelDirectiveItem;
    expect(instance).toBeInstanceOf(ModelDirectiveItem);
    expect(instance?.id).toBe(1);
    expect(instance?.name).toBe('item-1');
  });

  it('READ falls back to the loaded record when the after-read hook returns false', async () => {
    fixture.componentRef.setInput('operation', OperationKeys.READ);
    fixture.componentRef.setInput('handlers', { afterRead: () => false });
    component.modelId.set('1');

    await component.refresh();

    expect(component.model()).toMatchObject({ id: 1, name: 'item-1' });
    expect(component.errorMessage()).toBeUndefined();
  });

  it('READ returns undefined when the repository read rejects', async () => {
    fixture.componentRef.setInput('operation', OperationKeys.READ);
    component.modelId.set('1');
    const repository = component.repository;
    component.repository = {
      ...repository,
      class: repository.class,
      read: async () => {
        throw new Error('read failed');
      },
    } as unknown as DecafRepository<ModelDirectiveItem>;
    try {
      await component.refresh();

      expect(component.model()).toBeUndefined();
      expect(component.errorMessage()).toBe('errors.not_found');
    } finally {
      component.repository = repository;
    }
  });

  it('delegates record reads to the configured transaction handler', async () => {
    fixture.componentRef.setInput('operation', OperationKeys.READ);
    component.modelId.set('1');
    const readRecord = new ModelDirectiveItem({ id: 1, name: 'handler-read' });
    const read = vi.fn().mockResolvedValue(readRecord);
    fixture.componentRef.setInput('transactionHandler', { read } as never);

    await component.refresh();

    expect(read).toHaveBeenCalledOnce();
    expect(read.mock.calls[0][0]).toBe('1');
    expect(component.model()).toBe(readRecord);
  });

  it('UPDATE exposes the built record', async () => {
    fixture.componentRef.setInput('operation', OperationKeys.UPDATE);
    component.modelId.set('1');
    await component.refresh();

    expect(component.errorMessage()).toBeUndefined();
    const instance = component.model() as unknown as ModelDirectiveItem;
    expect(instance).toBeInstanceOf(ModelDirectiveItem);
    expect(instance?.id).toBe(1);
  });

  it('DELETE exposes the built record', async () => {
    fixture.componentRef.setInput('operation', OperationKeys.DELETE);
    component.modelId.set('1');
    await component.refresh();

    expect(component.errorMessage()).toBeUndefined();
    const instance = component.model() as unknown as ModelDirectiveItem;
    expect(instance).toBeInstanceOf(ModelDirectiveItem);
    expect(instance?.id).toBe(1);
  });

  it('unresolvable modelId surfaces not-found without throwing', async () => {
    fixture.componentRef.setInput('operation', OperationKeys.READ);
    component.modelId.set('999');
    await expect(component.refresh()).resolves.toBeUndefined();

    expect(component.errorMessage()).toBe('errors.not_found');
    expect(component.model()).toBeUndefined();
  });

  it('CREATE exposes a new empty instance', async () => {
    fixture.componentRef.setInput('operation', OperationKeys.CREATE);
    await component.refresh();

    expect(component.errorMessage()).toBeUndefined();
    const instance = component.model() as unknown as ModelDirectiveItem;
    expect(instance).toBeInstanceOf(ModelDirectiveItem);
    expect(instance?.id).toBeUndefined();
    expect(instance?.name).toBeUndefined();
  });

  it('CREATE calls repository.create and returns success', async () => {
    fixture.componentRef.setInput('operation', OperationKeys.CREATE);
    const result = await component.submit(
      submitEvent({
        id: 2,
        name: 'created-item',
        // No explicit createdAt: the form never submits it (@hideOn CREATE/UPDATE, readonly).
        category: { id: 11, name: 'Fresh' },
      })
    );

    expect(result.success).toBe(true);
    expect(result.message).toContain('operations.create.success');
    const stored = (await itemRepository.read(2)) as unknown as ModelDirectiveItem;
    expect(stored.name).toBe('created-item');
  });

  it('UPDATE preserves nested readonly fields without a merge step', async () => {
    fixture.componentRef.setInput('operation', OperationKeys.UPDATE);
    component.modelId.set('1');
    // The page flow loads the record before the form submits it.
    await component.refresh();
    // The original stored timestamp, captured before the update touches anything.
    const originalCreatedAt = (
      ((await itemRepository.read(1)) as unknown as Record<string, Record<string, unknown>>)['category'] as Record<
        string,
        unknown
      >
    )['createdAt'];
    // Form-shaped data: NgxFormService.getFormData no longer skips readonly controls (it now
    // sends them like upstream — see LESSONS), so a readonly nested id (`@readonly()`, not
    // `@hideOn`) DOES arrive in the submitted data. Only a genuinely hidden field (createdAt,
    // `@hideOn`) is absent from the form and therefore from this submit payload.
    const result = await component.submit(
      submitEvent({ id: 1, name: 'renamed-item', category: { id: 10, name: 'Renamed' } })
    );

    expect(result.success).toBe(true);
    const stored = (await itemRepository.read(1)) as unknown as ModelDirectiveItem;
    expect(stored.name).toBe('renamed-item');
    expect(stored['category'].name).toBe('Renamed');
    // The stored child is updated in place (same pk), not duplicated. createdAt is never a form
    // control (@hideOn, timestamp) so only its presence, not its value, is meaningfully
    // assertable here.
    expect(stored['category'].id).toBe(10);
    expect(stored['category'].createdAt).toBeDefined();
    expect(originalCreatedAt).toBeDefined();
  });

  it('DELETE calls repository.delete and returns success', async () => {
    fixture.componentRef.setInput('operation', OperationKeys.DELETE);
    component.modelId.set('1');
    const result = await component.submit(submitEvent({ id: 1 } as Partial<ModelDirectiveItem>));

    expect(result.success).toBe(true);
    await expect(itemRepository.read(1)).rejects.toThrow();
  });

  it('repository throw is caught and returned as a failed result', async () => {
    fixture.componentRef.setInput('operation', OperationKeys.CREATE);
    const result = await component.submit(submitEvent({ name: undefined as unknown as string }));

    expect(result.success).toBe(false);
    expect((result.message ?? '').length).toBeGreaterThan(0);
  });

  describe('transaction hooks (handlers input)', () => {
    it('afterRead transforms the exposed record', async () => {
      fixture.componentRef.setInput('operation', OperationKeys.CREATE);
      await component.submit(submitEvent({ id: 89, name: 'seed-for-read', category: { id: 89, name: 'c89' } }));

      fixture.componentRef.setInput('operation', OperationKeys.READ);
      fixture.componentRef.setInput('handlers', {
        afterRead: (model: ModelDirectiveItem) => {
          model.name = 'read-transformed';
          return model;
        },
      });
      component.modelId.set('89');
      await component.refresh();

      expect(component.errorMessage()).toBeUndefined();
      expect((component.model() as unknown as ModelDirectiveItem)?.name).toBe('read-transformed');
    });

    it('a beforeCreate hook aborting the operation returns aborted without persisting', async () => {
      fixture.componentRef.setInput('operation', OperationKeys.CREATE);
      fixture.componentRef.setInput('handlers', { beforeCreate: () => false });

      const result = await component.submit(submitEvent({ id: 90, name: 'blocked' }));

      expect(result.aborted).toBe(true);
      expect(result.success).toBe(false);
      await expect(itemRepository.read(90)).rejects.toThrow();
    });

    it('afterCreate transforms the persisted result before it is returned', async () => {
      fixture.componentRef.setInput('operation', OperationKeys.CREATE);
      fixture.componentRef.setInput('handlers', {
        afterCreate: (model: ModelDirectiveItem) => {
          model.name = 'create-transformed';
          return model;
        },
      });

      const result = await component.submit(
        submitEvent({ id: 91, name: 'created-item', category: { id: 91, name: 'c91' } })
      );

      expect(result.success).toBe(true);
      expect((result.model as ModelDirectiveItem).name).toBe('create-transformed');
    });

    it('an afterCreate hook returning false still reports the persisted create as successful', async () => {
      fixture.componentRef.setInput('operation', OperationKeys.CREATE);
      fixture.componentRef.setInput('handlers', { afterCreate: () => false });

      const result = await component.submit(
        submitEvent({ id: 92, name: 'created-item', category: { id: 92, name: 'c92' } })
      );

      expect(result.success).toBe(true);
      const stored = (await itemRepository.read(92)) as unknown as ModelDirectiveItem;
      expect(stored.name).toBe('created-item');
    });

    it('afterUpdate transforms the persisted result before it is returned', async () => {
      fixture.componentRef.setInput('operation', OperationKeys.CREATE);
      await component.submit(submitEvent({ id: 88, name: 'seed-for-update', category: { id: 88, name: 'c88' } }));

      fixture.componentRef.setInput('operation', OperationKeys.UPDATE);
      component.modelId.set('88');
      await component.refresh();
      fixture.componentRef.setInput('handlers', {
        afterUpdate: (model: ModelDirectiveItem) => {
          model.name = 'update-transformed';
          return model;
        },
      });

      const result = await component.submit(submitEvent({ id: 88, name: 'renamed-again' }));

      expect(result.success).toBe(true);
      expect((result.model as ModelDirectiveItem).name).toBe('update-transformed');
    });

    it('afterDelete fires after a successful delete', async () => {
      fixture.componentRef.setInput('operation', OperationKeys.CREATE);
      await component.submit(submitEvent({ id: 93, name: 'to-delete', category: { id: 93, name: 'c93' } }));

      let sawDeletedModel: unknown;
      fixture.componentRef.setInput('operation', OperationKeys.DELETE);
      fixture.componentRef.setInput('handlers', {
        afterDelete: (model: unknown) => {
          sawDeletedModel = model;
          return model;
        },
      });
      const result = await component.submit(submitEvent({ id: 93 } as Partial<ModelDirectiveItem>));

      expect(result.success).toBe(true);
      expect(sawDeletedModel).toBeDefined();
    });
  });

  describe('submit error message fallback', () => {
    it('a mapped repository error code translates to its mapped key', async () => {
      fixture.componentRef.setInput('operation', OperationKeys.CREATE);
      const failingRepo = {
        class: itemRepository.class,
        create: async () => {
          throw Object.assign(new Error('conflict'), { code: 409 });
        },
      } as unknown as DecafRepository<ModelDirectiveItem>;

      const result = await component.submit(submitEvent({ id: 94, name: 'x' }), failingRepo);

      expect(result.success).toBe(false);
      expect(result.message).toBe('errors.conflict');
    });

    it('an unmapped repository error code falls back to errors.generic', async () => {
      fixture.componentRef.setInput('operation', OperationKeys.CREATE);
      const failingRepo = {
        class: itemRepository.class,
        create: async () => {
          throw Object.assign(new Error('unknown failure'), { code: 555 });
        },
      } as unknown as DecafRepository<ModelDirectiveItem>;

      const result = await component.submit(submitEvent({ id: 95, name: 'x' }), failingRepo);

      expect(result.success).toBe(false);
      expect(result.message).toBe('errors.generic');
    });

    it('a repository error without a code surfaces its own message', async () => {
      fixture.componentRef.setInput('operation', OperationKeys.CREATE);
      const failingRepo = {
        class: itemRepository.class,
        create: async () => {
          throw new Error('boom');
        },
      } as unknown as DecafRepository<ModelDirectiveItem>;

      const result = await component.submit(submitEvent({ id: 96, name: 'x' }), failingRepo);

      expect(result.success).toBe(false);
      expect(result.message).toBe('boom');
    });
  });

  describe('DcfModelDirective.handleEvent instance binding', () => {
    it('binds a handler to the component when no instance is supplied', async () => {
      const data = { id: 101, name: 'component-bound' };
      const role = OperationKeys.CREATE;
      let observedThis: unknown;
      let observedArgs: unknown[] = [];
      const handler = vi.fn(function (this: unknown, ...args: unknown[]): void {
        observedThis = this;
        observedArgs = args;
      });
      const event = {
        name: 'custom-event',
        data,
        role,
        handler,
      } as unknown as CrudEvent<ModelDirectiveItem>;
      const listenSpy = vi.spyOn(component.listenEvent, 'emit');
      const submitSpy = vi.spyOn(component, 'submit');

      await component.handleEvent(event);

      expect(handler).toHaveBeenCalledOnce();
      expect(observedThis).toBe(component);
      expect(observedArgs).toEqual([event, data, component, role]);
      expect(listenSpy).not.toHaveBeenCalled();
      expect(submitSpy).not.toHaveBeenCalled();
    });

    it('binds a handler and its component argument to the supplied instance', async () => {
      const data = { id: 102, name: 'instance-bound' };
      const role = OperationKeys.UPDATE;
      const instance = { marker: 'handler-instance' };
      let observedThis: unknown;
      let observedArgs: unknown[] = [];
      const handler = vi.fn(function (this: unknown, ...args: unknown[]): void {
        observedThis = this;
        observedArgs = args;
      });
      const event = {
        name: 'custom-event',
        data,
        role,
        handler,
      } as unknown as CrudEvent<ModelDirectiveItem>;
      const listenSpy = vi.spyOn(component.listenEvent, 'emit');
      const submitSpy = vi.spyOn(component, 'submit');

      await component.handleEvent(event, undefined, instance);

      expect(handler).toHaveBeenCalledOnce();
      expect(observedThis).toBe(instance);
      expect(observedArgs).toEqual([event, data, instance, role]);
      expect(observedThis).not.toBe(component);
      expect(observedArgs[2]).not.toBe(component);
      expect(listenSpy).not.toHaveBeenCalled();
      expect(submitSpy).not.toHaveBeenCalled();
    });

    it('ignores the supplied instance for an unhandled non-submit event', async () => {
      const event = { name: 'custom-event', data: {} } as unknown as CrudEvent<ModelDirectiveItem>;
      const instance = { marker: 'unused-instance' };
      const listenSpy = vi.spyOn(component.listenEvent, 'emit');

      await component.handleEvent(event, undefined, instance);

      expect(listenSpy).toHaveBeenCalledOnce();
      expect(listenSpy).toHaveBeenCalledWith(event);
    });

    it('persists a submit through the component when an instance is supplied', async () => {
      fixture.componentRef.setInput('operation', OperationKeys.CREATE);
      const event = submitEvent({
        id: 103,
        name: 'component-submit',
        category: { id: 103, name: 'submit-category' },
      });
      const instanceSubmitSpy = vi.fn();
      const instance = { submit: instanceSubmitSpy };
      const submitSpy = vi.spyOn(component, 'submit');

      await component.handleEvent(event, undefined, instance);

      expect(submitSpy).toHaveBeenCalledOnce();
      expect(submitSpy).toHaveBeenCalledWith(event, undefined, true);
      expect(instanceSubmitSpy).not.toHaveBeenCalled();
      const persisted = (await itemRepository.read(103)) as unknown as ModelDirectiveItem;
      expect(persisted.name).toBe('component-submit');
    });

    it('waits for a handler promise and propagates its resolved value', async () => {
      const data = { id: 104, name: 'async-handler' };
      const role = OperationKeys.CREATE;
      let resolveHandler!: (value: string) => void;
      const handlerResult = new Promise<string>((resolve) => {
        resolveHandler = resolve;
      });
      const handler = vi.fn(() => handlerResult);
      const event = {
        name: 'custom-event',
        data,
        role,
        handler,
      } as unknown as CrudEvent<ModelDirectiveItem>;
      const handled = component.handleEvent(event);
      let resultSettled = false;
      void handled.then(() => {
        resultSettled = true;
      });

      await Promise.resolve();

      expect(handler).toHaveBeenCalledOnce();
      expect(resultSettled).toBe(false);
      resolveHandler('handler-result');
      await expect(handled).resolves.toBe('handler-result');
    });
  });
});

describe('DcfModelDirective — layout wrapper model', () => {
  let wrapperFixture: ComponentFixture<TestWrapperPage>;
  let wrapperComponent: TestWrapperPage;
  let childRepository: DecafRepository<ModelDirectiveWrapperChild>;

  function submitEvent(data: Record<string, unknown>, role?: OperationKeys): CrudEvent<ModelDirectiveWrapper> {
    return { name: ComponentEventNames.Submit, data, role } as unknown as CrudEvent<ModelDirectiveWrapper>;
  }

  let seeded = false;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      imports: [TestWrapperPage],
      providers: [...provideTestEngine({ withDbAdapter: true })],
    }).compileComponents();
    wrapperFixture = TestBed.createComponent(TestWrapperPage);
    wrapperComponent = wrapperFixture.componentInstance;
    wrapperComponent.modelName.set('ModelDirectiveWrapper');
    wrapperFixture.detectChanges();

    // Seeded once, AFTER a component has bootstrapped this suite's own environment injector:
    // provideDecafDbAdapter's environment initializer only captures the current injector on
    // first use inside it, so resolving a repository any earlier (e.g. from `beforeAll`) can
    // still read a previous suite's already-destroyed injector.
    if (!seeded) {
      childRepository = getModelAndRepository('ModelDirectiveWrapperChild')!
        .repository as DecafRepository<ModelDirectiveWrapperChild>;
      await childRepository.create(new ModelDirectiveWrapperChild({ id: 20, label: 'wrapped-child' }));
      seeded = true;
    }
  });

  it('READ resolves the child record through its own repository', async () => {
    wrapperFixture.componentRef.setInput('operation', OperationKeys.READ);
    wrapperComponent.modelId.set('20');
    await wrapperComponent.refresh();

    expect(wrapperComponent.errorMessage()).toBeUndefined();
    const instance = wrapperComponent.model() as unknown as { child: ModelDirectiveWrapperChild };
    expect(instance?.child).toBeDefined();
    expect(instance.child.label).toBe('wrapped-child');
  });

  it('READ resolves the wrapper child from @uichild when reflected property type is missing', async () => {
    const type = vi.spyOn(Metadata, 'type').mockReturnValue(undefined as never);
    try {
      wrapperFixture.componentRef.setInput('operation', OperationKeys.READ);
      wrapperComponent.modelId.set('20');
      await wrapperComponent.refresh();

      expect(wrapperComponent.errorMessage()).toBeUndefined();
      expect((wrapperComponent.model() as unknown as { child: ModelDirectiveWrapperChild }).child.label).toBe(
        'wrapped-child'
      );
    } finally {
      type.mockRestore();
    }
  });

  it('submit routes a wrapper-model event through the child repository', async () => {
    wrapperFixture.componentRef.setInput('operation', OperationKeys.CREATE);

    const result = await wrapperComponent.submit(submitEvent({ child: { id: 21, label: 'created-child' } }));

    expect(result.success).toBe(true);
    const stored = (await childRepository.read(21)) as unknown as ModelDirectiveWrapperChild;
    expect(stored.label).toBe('created-child');
  });
});

describe('DcfModelDirective — application transaction handler provider', () => {
  const fixtures: ComponentFixture<TestModelPage>[] = [];

  async function configure(withApplicationHandler: boolean): Promise<TestModelPage> {
    AppProvidedTransactionHandler.hosts.length = 0;
    AppProvidedTransactionHandler.instances.length = 0;
    AppProvidedTransactionHandler.processCalls = 0;
    await TestBed.configureTestingModule({
      imports: [TestModelPage],
      providers: [
        ...provideTestEngine({ withDbAdapter: true }),
        ...(withApplicationHandler ? [provideDecafModelTransactionHandler(AppProvidedTransactionHandler)] : []),
      ],
    }).compileComponents();
    const fixture = TestBed.createComponent(TestModelPage);
    fixture.componentInstance.modelName.set(ModelDirectiveItem.name);
    fixture.detectChanges();
    fixtures.push(fixture);
    return fixture.componentInstance;
  }

  afterEach(() => {
    fixtures.splice(0).forEach((fixture) => fixture.destroy());
    TestBed.resetTestingModule();
  });

  function event(): CrudEvent<ModelDirectiveItem> {
    return {
      name: ComponentEventNames.Submit,
      data: { name: 'handler provider' },
      role: OperationKeys.CREATE,
    } as unknown as CrudEvent<ModelDirectiveItem>;
  }

  it('uses a plain NgxTransactionHandler when no provider or input exists', async () => {
    const component = await configure(false);
    const handler = (component as unknown as { defaultTransactionHandler: NgxTransactionHandler<ModelDirectiveItem> })
      .defaultTransactionHandler;

    expect(component.transactionHandler()).toBeUndefined();
    expect(handler).toBeInstanceOf(NgxTransactionHandler);
    expect(handler.constructor).toBe(NgxTransactionHandler);
  });

  it('instantiates the provided handler with this directive as host and runs it on submit', async () => {
    const component = await configure(true);

    const result = await component.submit(event());

    expect(result.message).toBe('app handler');
    expect(AppProvidedTransactionHandler.processCalls).toBe(1);
    expect(AppProvidedTransactionHandler.hosts[0]).toBe(component);
  });

  it('lets the transactionHandler input override the application provider', async () => {
    const component = await configure(true);
    const inputHandler = new InputTransactionHandler(component);
    fixtures[fixtures.length - 1].componentRef.setInput('transactionHandler', inputHandler);

    const result = await component.submit(event());

    expect(result.message).toBe('input handler');
    expect(AppProvidedTransactionHandler.processCalls).toBe(0);
  });

  it('constructs a distinct provided handler for each directive instance', async () => {
    const first = await configure(true);
    const secondFixture = TestBed.createComponent(TestModelPage);
    secondFixture.componentInstance.modelName.set(ModelDirectiveItem.name);
    secondFixture.detectChanges();
    fixtures.push(secondFixture);

    expect(AppProvidedTransactionHandler.instances).toHaveLength(2);
    expect(AppProvidedTransactionHandler.instances[0]).not.toBe(AppProvidedTransactionHandler.instances[1]);
    expect(AppProvidedTransactionHandler.hosts).toEqual([first, secondFixture.componentInstance]);
  });
});
