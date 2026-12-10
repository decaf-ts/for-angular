/**
 * @module lib/engine/uidecorators/DecafComponent.spec
 * @description Unit tests for the ported UI component base class.
 */
import { Model } from '@decaf-ts/decorator-validation';
import { DecafEventHandler, type UIEventProperty } from '@decaf-ts/ui-decorators';
import { signal } from '@angular/core';
import { DecafComponent, type CallbackRegistry, type CallbackRegistrySource } from './DecafComponent';

/**
 * @description Reads the plain callback record behind a registry member.
 * @summary A registry is the record itself or a function returning it (a signal-backed registry).
 * @param {CallbackRegistrySource} registry - Registry member of the subject.
 * @return {CallbackRegistry} The record of resolved callbacks.
 */
function registryOf(registry: CallbackRegistrySource): CallbackRegistry {
  return typeof registry === 'function' ? registry() : registry;
}

/** @description Exposes the protected parser methods for isolated contract tests. */
class DecafComponentTestSubject extends DecafComponent<Model> {
  constructor() {
    super();
  }

  /** @description Resolves an event map with the inherited upstream parser. */
  parseTestEvents(events: UIEventProperty): UIEventProperty {
    return this.parseEvents(events, this);
  }

  /** @description Resolves a handler map with the inherited upstream parser. */
  parseTestHandlers(handlers: UIEventProperty): UIEventProperty {
    return this.parseHandlers(handlers, this);
  }
}

/** @description Handler class whose named render method is resolved by the event parser. */
class RenderEvent {
  /** @description Render callback. */
  render(): void {}
}

/** @description Handler class without the requested event method. */
class MissingEvent {}

/** @description Handler class used to verify asynchronous event resolution. */
class AsyncRenderEvent {
  /** @description Render callback. */
  render(...args: unknown[]): unknown {
    return args;
  }
}

/** @description Handler class exposing a named event handler. */
class NamedHandler extends DecafEventHandler {
  /** @description Named callback used by parseHandlers. */
  override async render(): Promise<void> {}
}

/** @description Handler class exposing only the fallback `handle` method. */
class FallbackHandler extends DecafEventHandler {
  /** @description Fallback callback used by parseHandlers. */
  override handle(): void {}
}

describe('DecafComponent', () => {
  let subject: DecafComponentTestSubject;

  beforeEach(() => {
    subject = new DecafComponentTestSubject();
  });

  it('resolves a synchronous event factory returning a class with the matching method', () => {
    const result = subject.parseTestEvents({ render: () => RenderEvent });

    expect(result['render']).toBeInstanceOf(Function);
    expect(registryOf(subject['events'])['render']).toBe(result['render']);
  });

  it('ignores a class without the matching method', () => {
    expect(() => subject.parseTestEvents({ render: () => MissingEvent })).not.toThrow();
    expect(registryOf(subject['events'])['render']).toBeUndefined();
  });

  it('resolves an async event factory returning a class and forwards hook context and arguments', async () => {
    const factory = async () => AsyncRenderEvent;
    const result = subject.parseTestEvents({ render: factory });
    const component = { marker: true };
    const callback = vi.spyOn(AsyncRenderEvent.prototype, 'render');

    await result['render']!.call(component, component, 'field', 'value');

    expect(callback).toHaveBeenCalledWith(component, 'field', 'value');
    expect(callback.mock.instances[0]).toBe(component);
    expect(registryOf(subject['events'])['render']).toBe(result['render']);
    callback.mockRestore();
  });

  it('ignores an async class without the matching method', async () => {
    const result = subject.parseTestEvents({ render: async () => MissingEvent });

    await expect(result['render']!()).resolves.toBeUndefined();
  });

  it('calls an async factory resolving to a plain function', async () => {
    const handler = vi.fn();
    const result = subject.parseTestEvents({ render: async () => handler });

    await result['render']!('component', 'field', 'value');

    expect(handler).toHaveBeenCalledWith('component', 'field', 'value');
  });

  it('stores a plain event factory as the original function', () => {
    const factory = () => undefined;
    const result = subject.parseTestEvents({ render: factory });

    expect(result['render']).toBe(factory);
    expect(registryOf(subject['events'])['render']).toBe(factory);
  });

  it('resolves a handler class method matching the key', () => {
    const result = subject.parseTestHandlers({ render: NamedHandler } as unknown as UIEventProperty);

    expect(result['render']).toBeInstanceOf(Function);
    expect(registryOf(subject['handlers'])['render']).toBe(result['render']);
  });

  it('falls back to the handle method when the handler class has no member named like the key', () => {
    const result = subject.parseTestHandlers({ validate: FallbackHandler } as unknown as UIEventProperty);

    expect(result['validate']).toBe(FallbackHandler.prototype.handle);
    expect(registryOf(subject['handlers'])['validate']).toBe(FallbackHandler.prototype.handle);
  });

  it('stores a plain handler function as-is', () => {
    const handler = () => undefined;
    const result = subject.parseTestHandlers({ render: handler });

    expect(result['render']).toBe(handler);
    expect(registryOf(subject['handlers'])['render']).toBe(handler);
  });

  it('keeps the original function of an inline async factory, receiving the hook arguments later', async () => {
    const inline = vi.fn(async (..._args: unknown[]) => undefined);
    const result = subject.parseTestEvents({ render: inline });

    // the factory is invoked once while parsing, without arguments, like upstream
    expect(inline).toHaveBeenCalledTimes(1);
    expect(inline).toHaveBeenLastCalledWith();

    await result['render']!.call('component', 'component', 'field', 'value');

    expect(inline).toHaveBeenCalledTimes(2);
    expect(inline).toHaveBeenLastCalledWith('component', 'field', 'value');
  });

  it('passes the hook arguments to an inline synchronous callback', () => {
    const inline = vi.fn();
    const result = subject.parseTestEvents({ render: inline });

    result['render']!('component', 'field', 'value');

    expect(result['render']).toBe(inline);
    expect(inline).toHaveBeenLastCalledWith('component', 'field', 'value');
  });

  it('merges the resolved callbacks into a signal-backed registry', () => {
    const registry = signal<Record<string, unknown>>({ keep: 1 });
    Object.assign(subject, { events: registry, handlers: signal<Record<string, unknown>>({}) });
    const handler = () => undefined;

    subject.parseTestEvents({ render: handler });
    subject.parseTestHandlers({ submit: handler });

    expect(registry()).toEqual({ keep: 1, render: handler });
    expect((subject as unknown as { handlers: () => unknown }).handlers()).toEqual({ submit: handler });
  });
});
