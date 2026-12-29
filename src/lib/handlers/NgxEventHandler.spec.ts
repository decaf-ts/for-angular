import type { EnvironmentInjector } from '@angular/core';
import { Model } from '@decaf-ts/decorator-validation';
import { DecafEventHandler } from '@decaf-ts/ui-decorators';
import type { ICrudFormEvent } from '../shared/interfaces';
import type { DecafRepositoryAdapter } from '../shared/types';
import { NgxEventHandler } from './NgxEventHandler';

class TestNgxEventHandler extends NgxEventHandler {
  get providedAdapter() {
    return this.adapter;
  }
}

class TypedModel extends Model {
  email!: string;
}

type TypedAdapter = DecafRepositoryAdapter & { consumerAdapter: true };

class TypedNgxEventHandler extends NgxEventHandler<TypedAdapter, TypedModel> {
  get typedAdapter(): TypedAdapter {
    return this.adapter;
  }

  readEmail(event: Partial<ICrudFormEvent<TypedModel>>): string | undefined {
    return event.data?.email;
  }
}

describe('NgxEventHandler', () => {
  let handler: TestNgxEventHandler;

  beforeEach(() => {
    handler = new TestNgxEventHandler();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('reads the adapter from the DB_ADAPTER_PROVIDER_TOKEN token of its injector', () => {
    const adapter = { flavour: 'test' };
    handler.injector = { get: () => adapter } as unknown as EnvironmentInjector;
    expect(handler.providedAdapter).toBe(adapter);
  });

  it('throws a clear error when no adapter was provided', () => {
    handler.injector = { get: () => null } as unknown as EnvironmentInjector;
    expect(() => handler.providedAdapter).toThrow(/No db adapter provided/);
  });

  it('extends DecafEventHandler from ui-decorators', () => {
    expect(handler).toBeInstanceOf(DecafEventHandler);
  });

  it('supports consumer adapter and CRUD event payload types', () => {
    const typedHandler = new TypedNgxEventHandler();

    expectTypeOf<TypedNgxEventHandler['typedAdapter']>().toEqualTypeOf<TypedAdapter>();
    expect(typedHandler.readEmail({ data: { email: 'typed@example.com' } })).toBe('typed@example.com');
  });

  it('dispatches custom events via handle', async () => {
    const info = vi.fn();
    vi.spyOn(handler['log'], 'for').mockReturnValue({ info } as never);
    await handler.handle({ name: 'custom' }, { key: 'val' } as unknown as Model);
    expect(info).toHaveBeenCalled();
  });

  it('resolves lifecycle hooks and CRUD operations', async () => {
    await expect(handler.render()).resolves.toBeUndefined();
    await expect(handler.process()).resolves.toBeUndefined();
    await expect(handler.delete()).resolves.toBeUndefined();
    await expect(handler.batchOperation()).resolves.toBeUndefined();
    await expect(handler.beforeCreate()).resolves.toBeUndefined();
    await expect(handler.beforeUpdate()).resolves.toBeUndefined();
    await expect(handler.afterCreate()).resolves.toBeUndefined();
    await expect(handler.afterUpdate()).resolves.toBeUndefined();
  });

  it('returns current fluent instance on from call', () => {
    const result = handler.from('test-source');
    expect(result).toBe(handler);
  });
});
