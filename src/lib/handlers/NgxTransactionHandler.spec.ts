/**
 * @module lib/handlers/NgxTransactionHandler.spec
 * @description Tests for the complete overridable model submit pipeline.
 * @summary Exercises repository resolution, CRUD transactions, final outcomes, feedback and
 * consumer overrides through a real model directive backed by SessionRamAdapter.
 */
import { Component, computed, input } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { oneToOne, pk } from '@decaf-ts/core';
import { Metadata } from '@decaf-ts/decoration';
import { CrudOperations, OperationKeys } from '@decaf-ts/db-decorators';
import { Model, model, required } from '@decaf-ts/decorator-validation';
import { ComponentEventNames, uichild } from '@decaf-ts/ui-decorators';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { provideTestEngine, spyTestToast, useEnglishTranslations } from '../../tests/TestEngine';
import { getModelAndRepository } from '../engine/helpers';
import type {
  IDcfResolvedTransactionContext,
  IDcfTransactionContext,
  IDcfTransactionFinishContext,
  IModelComponentSubmitEvent,
} from '../shared/interfaces';
import type { CrudEvent, DecafRepository } from '../shared/types';
import { getLogger } from '../shared/helpers';
import { getNgxToast } from '../utils/NgxToast';
import { DcfModelDirective } from '../directives/model/model.directive';
import { NgxTransactionHandler } from './NgxTransactionHandler';

/** @description Model persisted by transaction handler tests. */
@model()
class TransactionHandlerRecord extends Model {
  @pk({ type: Number })
  id!: number;

  @required()
  name!: string;

  constructor(args: Record<string, unknown> = {}) {
    super(args);
  }
}

/** @description Separate table used to prove context override repository selection. */
@model()
class AlternateTransactionRecord extends Model {
  @pk({ type: Number })
  id!: number;

  @required()
  name!: string;

  constructor(args: Record<string, unknown> = {}) {
    super(args);
  }
}

/** @description Model with an additional relation-like key for transaction-model assembly tests. */
@model()
class RelatedTransactionRecord extends Model {
  @pk({ type: Number })
  id!: number;

  @required()
  parentId!: number;

  @required()
  name!: string;

  constructor(args: Record<string, unknown> = {}) {
    super(args);
  }
}

/** @description Repository-backed child used to exercise handler-owned wrapper reads. */
@model()
class WrappedTransactionRecord extends Model {
  @pk({ type: Number })
  id!: number;

  @required()
  label!: string;

  constructor(args: Record<string, unknown> = {}) {
    super(args);
  }
}

/** @description Layout wrapper with a repository-backed child and no repository of its own. */
@model()
class TransactionWrapperRecord extends Model {
  @oneToOne(WrappedTransactionRecord)
  @uichild(WrappedTransactionRecord.name, 'ngx-decaf-fieldset', {})
  child!: WrappedTransactionRecord;

  constructor(args: Record<string, unknown> = {}) {
    super(args);
  }
}

/** @description Concrete directive host for transaction tests. */
@Component({ selector: 'test-transaction-page', standalone: true, template: '' })
class TestTransactionPage extends DcfModelDirective<TransactionHandlerRecord> {
  /** @description Theme input (fixture shim). */
  readonly theme = input<Partial<object>>();
  /** @description Effective theme map (fixture shim). */
  protected readonly resolvedTheme = computed<object>(() => this.theme() ?? {});

  constructor() {
    super();
  }
}

/** @description Test subclass exposing protected transaction assembly steps. */
class InspectableTransactionHandler extends NgxTransactionHandler<TransactionHandlerRecord> {
  /** @description Exposes transaction model construction to its focused specs. */
  build(
    data: Record<string, unknown> | Record<string, unknown>[],
    repository: DecafRepository<TransactionHandlerRecord>,
    operation: CrudOperations,
    ctx: IDcfTransactionContext<TransactionHandlerRecord>
  ): unknown {
    return this.buildTransactionModel(data, repository, operation, ctx);
  }

  /** @description Exposes pre-hook execution to its focused specs. */
  begin(
    data: Record<string, unknown>,
    repository: DecafRepository<TransactionHandlerRecord>,
    operation: CrudOperations,
    ctx: IDcfTransactionContext<TransactionHandlerRecord>
  ): Promise<unknown> {
    return this.transactionBegin(data, repository, operation, ctx);
  }

  /** @description Exposes post-hook execution to its focused specs. */
  end(
    model: TransactionHandlerRecord,
    repository: DecafRepository<TransactionHandlerRecord>,
    operation: CrudOperations,
    ctx: IDcfTransactionContext<TransactionHandlerRecord>
  ): Promise<unknown> {
    return this.transactionEnd(model, repository, operation, ctx);
  }
}

/** @description Handler that owns a custom final outcome. */
class CustomFinishHandler extends NgxTransactionHandler<TransactionHandlerRecord> {
  override async finish(
    outcome: IDcfTransactionFinishContext<TransactionHandlerRecord>
  ): Promise<IModelComponentSubmitEvent<TransactionHandlerRecord>> {
    return { ...outcome.event, success: true, aborted: false, message: 'custom finish', model: null };
  }
}

/** @description Handler that routes the submit to an alternate repository and payload. */
class CustomContextHandler extends NgxTransactionHandler<TransactionHandlerRecord> {
  constructor(
    host: DcfModelDirective<TransactionHandlerRecord>,
    private readonly alternateRepository: DecafRepository<AlternateTransactionRecord>
  ) {
    super(host);
  }

  override async getTransactionContext(
    _event: CrudEvent<TransactionHandlerRecord>,
    _ctx: IDcfTransactionContext<TransactionHandlerRecord>
  ): Promise<IDcfResolvedTransactionContext<TransactionHandlerRecord>> {
    return {
      repository: this.alternateRepository as unknown as DecafRepository<TransactionHandlerRecord>,
      data: { name: 'context override record' },
    };
  }
}

describe('NgxTransactionHandler', () => {
  let fixture: ComponentFixture<TestTransactionPage>;
  let component: TestTransactionPage;
  let repository: DecafRepository<TransactionHandlerRecord>;
  let toastSuccess: ReturnType<typeof vi.spyOn>;
  let toastError: ReturnType<typeof vi.spyOn>;

  /** @description Builds a submit event for the requested operation. */
  function event(data: Record<string, unknown>, role = OperationKeys.CREATE): CrudEvent<TransactionHandlerRecord> {
    return {
      name: ComponentEventNames.Submit,
      component: 'NgxTransactionHandler.spec',
      data,
      role: role as CrudOperations,
    } as unknown as CrudEvent<TransactionHandlerRecord>;
  }

  /** @description Captures current directive values for direct transaction-step specs. */
  function context(
    overrides: Partial<IDcfTransactionContext<TransactionHandlerRecord>> = {}
  ): IDcfTransactionContext<TransactionHandlerRecord> {
    const currentRepository = component.repository;
    return {
      instance: component,
      repository: currentRepository,
      current: component._data(),
      modelId: component.modelId(),
      operation: component.currentOperation(),
      pk: component.pk(),
      pkType: component.pkType(),
      handlers: component.handlers() || {},
      modelName: component.modelName(),
      ...overrides,
    };
  }

  beforeEach(async () => {
    vi.restoreAllMocks();
    await TestBed.configureTestingModule({
      imports: [TestTransactionPage, TranslateModule.forRoot()],
      providers: [...provideTestEngine({ withDbAdapter: true })],
    }).compileComponents();
    fixture = TestBed.createComponent(TestTransactionPage);
    component = fixture.componentInstance;
    component.modelName.set(TransactionHandlerRecord.name);
    fixture.detectChanges();
    await fixture.whenStable();
    repository = getModelAndRepository(TransactionHandlerRecord.name)!
      .repository as DecafRepository<TransactionHandlerRecord>;
    useEnglishTranslations(TestBed.inject(TranslateService));
    toastSuccess = spyTestToast().success;
    toastError = vi.spyOn(getNgxToast(), 'error').mockResolvedValue('dismiss' as never);
  });

  afterEach(() => {
    fixture?.destroy();
    vi.restoreAllMocks();
  });

  it('persists create, update and delete and returns success outcomes', async () => {
    const created = await component.submit(event({ name: 'created' }));
    expect(created.success).toBe(true);
    expect(created.aborted).toBe(false);
    expect(created.model).toMatchObject({ name: 'created' });
    const id = (created.model as TransactionHandlerRecord).id;

    const updated = await component.submit(event({ id, name: 'updated' }, OperationKeys.UPDATE));
    expect(updated.success).toBe(true);
    expect((await repository.read(id))?.name).toBe('updated');

    const deleted = await component.submit(event({ id }, OperationKeys.DELETE));
    expect(deleted.success).toBe(true);
    await expect(repository.read(id)).rejects.toThrow();
  });

  it('lets event handlers override context hook keys while retaining other context hooks', async () => {
    const contextBefore = vi.fn((model: TransactionHandlerRecord) => model);
    const eventBefore = vi.fn((model: TransactionHandlerRecord) => {
      model.name = 'event hook';
      return model;
    });
    const contextAfter = vi.fn((model: TransactionHandlerRecord) => model);
    fixture.componentRef.setInput('handlers', { beforeCreate: contextBefore, afterCreate: contextAfter });

    const result = await component.submit({
      ...event({ name: 'original' }),
      handlers: { beforeCreate: eventBefore },
    } as CrudEvent<TransactionHandlerRecord>);

    expect(result.success).toBe(true);
    expect(contextBefore).not.toHaveBeenCalled();
    expect(eventBefore).toHaveBeenCalledOnce();
    expect(contextAfter).toHaveBeenCalledOnce();
    expect((result.model as TransactionHandlerRecord).name).toBe('event hook');
  });

  it('runs the handler-owned before hook, supports model transforms, and logs/vetoes hook errors', async () => {
    const handler = new InspectableTransactionHandler(component);
    const model = await handler.begin(
      { name: 'before transform' },
      repository,
      OperationKeys.CREATE,
      context({ handlers: { beforeCreate: (value: TransactionHandlerRecord) => ({ ...value, name: 'changed' }) } })
    );
    expect(model).toMatchObject({ name: 'changed' });

    const loggedError = vi
      .spyOn(Object.getPrototypeOf(getLogger(component)), 'error')
      .mockImplementation(() => undefined);
    const aborted = await component.submit({
      ...event({ name: 'hook failure' }),
      handlers: {
        beforeCreate: () => {
          throw new Error('before hook failed');
        },
      },
    } as CrudEvent<TransactionHandlerRecord>);
    expect(aborted).toMatchObject({ success: false, aborted: true, model: null });
    expect(loggedError).toHaveBeenCalledWith('before hook failed');
    expect(await repository.select().execute()).not.toContainEqual(expect.objectContaining({ name: 'hook failure' }));
  });

  it('builds create, update, delete and array transaction models from captured state', () => {
    const handler = new InspectableTransactionHandler(component);
    const setModelId = vi.spyOn(component.modelId, 'set');
    const create = handler.build({ name: 'create model' }, repository, OperationKeys.CREATE, context());
    expect(create).toMatchObject({ name: 'create model', id: undefined });
    expect(setModelId).toHaveBeenCalledOnce();
    expect(setModelId).toHaveBeenCalledWith(undefined);

    const update = handler.build(
      { name: 'update model' },
      repository,
      OperationKeys.UPDATE,
      context({ modelId: '42' })
    );
    expect(update).toMatchObject({ id: 42, name: 'update model' });
    expect(handler.build({ id: '42' }, repository, OperationKeys.DELETE, context()) as number).toBe(42);

    const array = handler.build(
      [
        { id: 42, name: 'one' },
        { id: 43, name: 'two' },
      ],
      repository,
      OperationKeys.UPDATE,
      context()
    );
    expect(array).toMatchObject([
      { id: 42, name: 'one' },
      { id: 43, name: 'two' },
    ]);
  });

  it('fills relation-like keys from the captured model identifier', () => {
    const handler = new InspectableTransactionHandler(component);
    const relatedRepository = getModelAndRepository(RelatedTransactionRecord.name)!
      .repository as unknown as DecafRepository<TransactionHandlerRecord>;
    const related = handler.build(
      { name: 'related' },
      relatedRepository,
      OperationKeys.CREATE,
      context({ modelId: 51, pk: 'parentId' })
    );
    expect(related).toMatchObject({ id: undefined, parentId: 51, name: 'related' });
  });

  it('runs after hooks as handler-owned transformations', async () => {
    const handler = new InspectableTransactionHandler(component);
    const model = new TransactionHandlerRecord({ id: 9, name: 'before after hook' });
    const transformed = await handler.end(
      model,
      repository,
      OperationKeys.CREATE,
      context({ handlers: { afterCreate: (value: TransactionHandlerRecord) => ({ ...value, name: 'after hook' }) } })
    );
    expect(transformed).toMatchObject({ id: 9, name: 'after hook' });
  });

  it('reads direct records, returns undefined for missing records, and applies READ hooks', async () => {
    const handler = new NgxTransactionHandler<TransactionHandlerRecord>(component);
    await repository.create(new TransactionHandlerRecord({ id: 72, name: 'read source' }));
    const transformed = await handler.read(
      72,
      context({ handlers: { afterRead: (record: TransactionHandlerRecord) => ({ ...record, name: 'read result' }) } })
    );
    expect(transformed).toMatchObject({ id: 72, name: 'read result' });
    expect(await handler.read(99999, context())).toBeUndefined();

    const vetoed = await handler.read(72, context({ handlers: { afterRead: () => false } }));
    expect(vetoed).toMatchObject({ id: 72, name: 'read source' });
    const missingHookResult = await handler.read(72, context({ handlers: { afterRead: () => undefined } }));
    expect(missingHookResult).toMatchObject({ id: 72, name: 'read source' });
  });

  it('restores only the direct read pk when it is initially empty', async () => {
    const handler = new NgxTransactionHandler<TransactionHandlerRecord>(component);
    const captured = context({ pk: '', pkType: '' });
    component.pk.set('');
    component.pkType.set('');

    expect(await handler.read(72, captured)).toMatchObject({ id: 72 });
    expect(component.pk()).toBe('id');
    expect(component.pkType()).toBe('');

    component.pk.set('customId');
    component.pkType.set('Number');
    expect(await handler.read(72, context({ pk: 'customId', pkType: 'Number' }))).toMatchObject({ id: 72 });
    expect(component.pk()).toBe('customId');
    expect(component.pkType()).toBe('Number');
  });

  it('returns undefined when a direct repository read fails', async () => {
    const handler = new NgxTransactionHandler<TransactionHandlerRecord>(component);
    const failing = {
      ...repository,
      class: repository.class,
      read: async () => {
        throw new Error('read failed');
      },
    } as unknown as DecafRepository<TransactionHandlerRecord>;

    expect(await handler.read(73, context({ repository: failing }))).toBeUndefined();
  });

  it('reads wrapper children through the @uichild fallback when design:type is missing', async () => {
    const childRepository = getModelAndRepository(WrappedTransactionRecord.name)!
      .repository as DecafRepository<WrappedTransactionRecord>;
    await childRepository.create(new WrappedTransactionRecord({ id: 74, label: 'wrapped read' }));
    const handler = new NgxTransactionHandler<TransactionHandlerRecord>(component);
    const contextWithWrapper = context({
      repository: undefined,
      modelName: TransactionWrapperRecord.name,
      pk: '',
      pkType: '',
    });
    component.pk.set('');
    component.pkType.set('');
    const type = vi.spyOn(Metadata, 'type').mockReturnValue(undefined as never);
    try {
      const result = await handler.read(74, contextWithWrapper);
      expect(result).toBeInstanceOf(TransactionWrapperRecord);
      expect((result as unknown as TransactionWrapperRecord).child.label).toBe('wrapped read');

      expect(component.pk()).toBe('id');
      expect(component.pkType()).toBe('Number');

      const afterReadMissing = await handler.read(74, {
        ...contextWithWrapper,
        handlers: { afterRead: () => undefined },
      });
      expect((afterReadMissing as unknown as TransactionWrapperRecord).child.label).toBe('wrapped read');

      component.pk.set('existingPk');
      component.pkType.set('String');
      const retained = await handler.read(74, contextWithWrapper);
      expect((retained as unknown as TransactionWrapperRecord).child.label).toBe('wrapped read');
      expect(component.pk()).toBe('existingPk');
      expect(component.pkType()).toBe('String');
    } finally {
      type.mockRestore();
    }
  });

  it('lets a submit handler own persistence with the model directive as this and argument three', async () => {
    const beforeCreate = vi.fn((model: TransactionHandlerRecord) => model);
    const afterCreate = vi.fn((model: TransactionHandlerRecord) => model);
    fixture.componentRef.setInput('handlers', { beforeCreate, afterCreate });
    let handlerCalls = 0;
    let boundInstance: DcfModelDirective<TransactionHandlerRecord> | undefined;
    let thirdArgument: unknown;
    const submitEvent = event({ name: 'handler-owned' });
    const submitHandler = async function (
      this: DcfModelDirective<TransactionHandlerRecord>,
      submitted: CrudEvent<TransactionHandlerRecord>,
      _data: unknown,
      instance: unknown
    ) {
      handlerCalls += 1;
      boundInstance = this;
      thirdArgument = instance;
      return this.submit(submitted);
    };

    await component.handleEvent({ ...submitEvent, handler: submitHandler } as never);

    expect(handlerCalls).toBe(1);
    expect(boundInstance).toBe(component);
    expect(thirdArgument).toBe(component);
    expect(beforeCreate).toHaveBeenCalledOnce();
    expect(afterCreate).toHaveBeenCalledOnce();
    expect((await repository.select().execute()).map((record) => record.name)).toContain('handler-owned');
  });

  it('emits one successful modal-child outcome with the persisted record without re-entering its own handler', async () => {
    const emissions: unknown[] = [];
    component.listenEvent.subscribe((emission) => emissions.push(emission));
    const handleEvent = vi.spyOn(component, 'handleEvent');

    const outcome = await component.submit({ ...event({ name: 'modal saved' }), isModalChild: true } as never);

    expect(emissions).toHaveLength(1);
    expect(emissions[0]).toMatchObject({ success: true, data: outcome.model });
    expect((emissions[0] as { data: TransactionHandlerRecord }).data).toMatchObject({ name: 'modal saved' });
    expect(handleEvent).not.toHaveBeenCalled();
  });

  it.each([
    ['event flag', (fixture: ComponentFixture<TestTransactionPage>) => undefined, true],
    [
      'input flag',
      (fixture: ComponentFixture<TestTransactionPage>) => fixture.componentRef.setInput('isModalChild', true),
      false,
    ],
  ])(
    'emits one modal cancel outcome with undefined data on persistence failure (%s)',
    async (_name, setInput, eventFlag) => {
      setInput(fixture);
      const emissions: unknown[] = [];
      component.listenEvent.subscribe((emission) => emissions.push(emission));
      const failing = {
        class: repository.class,
        create: async () => {
          throw new Error('persist failed');
        },
      } as unknown as DecafRepository<TransactionHandlerRecord>;

      await component.submit(
        { ...event({ name: 'failure' }), ...(eventFlag ? { isModalChild: true } : {}) } as never,
        failing
      );

      expect(emissions).toHaveLength(1);
      expect(emissions[0]).toMatchObject({ data: undefined, success: false, message: 'persist failed' });
    }
  );

  it('emits one modal cancel outcome with undefined data when a before hook vetoes', async () => {
    fixture.componentRef.setInput('isModalChild', true);
    fixture.componentRef.setInput('handlers', { beforeCreate: () => false });
    const emissions: unknown[] = [];
    component.listenEvent.subscribe((emission) => emissions.push(emission));

    const outcome = await component.submit(event({ name: 'vetoed modal' }));

    expect(emissions).toHaveLength(1);
    expect(emissions[0]).toMatchObject({ data: undefined, success: false, aborted: true, message: outcome.message });
  });

  it.each([
    ['success', async () => component.submit(event({ name: 'non-modal success' }))],
    [
      'failure',
      async () =>
        component.submit(event({ name: 'non-modal failure' }), {
          class: repository.class,
          create: async () => {
            throw new Error('non-modal failure');
          },
        } as unknown as DecafRepository<TransactionHandlerRecord>),
    ],
  ])('does not emit listenEvent for a non-modal submit (%s)', async (_name, submit) => {
    const emissions: unknown[] = [];
    component.listenEvent.subscribe((emission) => emissions.push(emission));

    await submit();

    expect(emissions).toHaveLength(0);
  });

  it('returns an aborted outcome when a before hook vetoes and does not redirect', async () => {
    const back = vi.spyOn(component.location, 'back');
    fixture.componentRef.setInput('handlers', { beforeCreate: () => false });

    const result = await component.submit(event({ name: 'vetoed' }), undefined, true);

    expect(result).toMatchObject({ success: false, aborted: true, model: null });
    expect(result.message).toBe('Operation aborted by before hook');
    expect(back).not.toHaveBeenCalled();
    expect(await repository.select().execute()).not.toContainEqual(expect.objectContaining({ name: 'vetoed' }));
  });

  it('maps known and unknown error codes and keeps un-coded error messages', async () => {
    const makeFailingRepository = (failure: unknown): DecafRepository<TransactionHandlerRecord> =>
      ({
        class: repository.class,
        create: async () => {
          throw failure;
        },
      }) as unknown as DecafRepository<TransactionHandlerRecord>;

    const known = await component.submit(event({ name: 'known error' }), makeFailingRepository({ code: 409 }));
    expect(known).toMatchObject({ success: false, aborted: false, message: 'errors.conflict', model: null });
    const unknown = await component.submit(event({ name: 'unknown code' }), makeFailingRepository({ code: 987 }));
    expect(unknown.message).toBe('errors.generic');
    const plain = await component.submit(
      event({ name: 'plain error' }),
      makeFailingRepository(new Error('plain failure'))
    );
    expect(plain.message).toBe('plain failure');
    expect(toastError).toHaveBeenCalledTimes(3);
  });

  it('updates modelId, redirects only when requested and not for modal children', async () => {
    const back = vi.spyOn(component.location, 'back');
    const redirected = await component.submit(event({ name: 'redirected' }), undefined, true);
    expect(redirected.success).toBe(true);
    expect(component.modelId()).toBe((redirected.model as TransactionHandlerRecord).id);
    expect(back).toHaveBeenCalledTimes(1);

    fixture.componentRef.setInput('isModalChild', true);
    await component.submit(event({ name: 'modal submit' }), undefined, true);
    expect(back).toHaveBeenCalledTimes(1);
  });

  it('shows success and error feedback only when notifications are enabled', async () => {
    await component.submit(event({ name: 'toast success' }));
    expect(toastSuccess).toHaveBeenCalledOnce();

    const failing = {
      class: repository.class,
      create: async () => {
        throw new Error('toast error');
      },
    } as unknown as DecafRepository<TransactionHandlerRecord>;
    await component.submit(event({ name: 'toast error' }), failing);
    expect(toastError).toHaveBeenCalledOnce();

    fixture.componentRef.setInput('notification', false);
    await component.submit(event({ name: 'quiet success' }));
    expect(toastSuccess).toHaveBeenCalledOnce();
  });

  it('returns a custom finish outcome supplied by a transaction-handler subclass', async () => {
    fixture.componentRef.setInput('transactionHandler', new CustomFinishHandler(component));

    const result = await component.submit(event({ name: 'custom finish' }));

    expect(result).toMatchObject({ success: true, aborted: false, message: 'custom finish', model: null });
  });

  it('awaits an asynchronous custom context repository and payload from a transaction-handler subclass', async () => {
    const alternate = getModelAndRepository(AlternateTransactionRecord.name)!
      .repository as DecafRepository<AlternateTransactionRecord>;
    fixture.componentRef.setInput('transactionHandler', new CustomContextHandler(component, alternate));

    const result = await component.submit(event({ name: 'ignored event payload' }));

    expect(result.success).toBe(true);
    expect((await alternate.select().execute()).map((record) => record.name)).toContain('context override record');
    expect(await repository.select().execute()).not.toContainEqual(
      expect.objectContaining({ name: 'context override record' })
    );
  });

  it('returns the existing failure outcome when no repository resolves', async () => {
    component.modelName.set('MissingTransactionRecord');
    const handler = new NgxTransactionHandler<TransactionHandlerRecord>(component);

    const result = await handler.process(event({ name: 'missing repo' }), false, {
      instance: component,
      current: component._data(),
      modelId: component.modelId(),
      operation: component.currentOperation(),
      pk: component.pk(),
      pkType: component.pkType(),
      handlers: component.handlers(),
      modelName: component.modelName(),
    });

    expect(result).toMatchObject({
      success: false,
      aborted: false,
      model: null,
      message: 'No repository resolved for model MissingTransactionRecord',
    });
  });

  it('uses a supplied repository override before the directive repository', async () => {
    const alternate = getModelAndRepository(AlternateTransactionRecord.name)!
      .repository as DecafRepository<AlternateTransactionRecord>;
    const result = await component.submit(event({ name: 'explicit override' }), alternate as never);

    expect(result.success).toBe(true);
    expect((await alternate.select().execute()).map((record) => record.name)).toContain('explicit override');
  });
});
