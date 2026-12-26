/**
 * @module graph/components/feature-host/graph-feature-host-helpers
 * @description Shared helpers for the graph's optional feature hosts.
 */
import { Type, reflectComponentType } from '@angular/core';

/** Subscription handle exposed by an Angular output reference or model signal. */
export interface GraphFeatureHostSubscription {
  /** Stops forwarding values from the registered component. */
  unsubscribe(): void;
}

/**
 * Keeps only the candidate inputs the registered component declares, because setting an undeclared
 * input throws NG0303.
 * @param component - Registered component class, or `null` when the host falls back.
 * @param candidates - Candidate input values keyed by input name.
 * @return The declared inputs with their values; empty without a registered component.
 */
export function declaredComponentInputs(
  component: Type<unknown> | null,
  candidates: Record<string, unknown>
): Record<string, unknown> {
  if (!component) return {};
  const declared = new Set(
    (reflectComponentType(component)?.inputs ?? []).flatMap((input) => [input.propName, input.templateName])
  );
  return Object.fromEntries(Object.entries(candidates).filter(([name]) => declared.has(name)));
}

/**
 * Subscribes to the first output or model reference named in `names` that exposes `subscribe`.
 * Angular `output()` refs, `EventEmitter`s and `model()` signals all implement it; a `model()`
 * without an alias has no `codeChange` property on the instance, so callers pass both names.
 * @param instance - Activated registered component instance.
 * @param names - Reference names to try, in order.
 * @param next - Callback receiving each emitted value.
 * @return The active subscription, or `undefined` when none of the names exposes `subscribe`.
 */
export function subscribeComponentReference<T>(
  instance: unknown,
  names: readonly string[],
  next: (value: T) => void
): GraphFeatureHostSubscription | undefined {
  const record = instance as Record<string, unknown> | null;
  for (const name of names) {
    const reference = record?.[name] as
      | { subscribe?: (callback: (value: T) => void) => GraphFeatureHostSubscription }
      | undefined;
    if (reference && typeof reference.subscribe === 'function') {
      return reference.subscribe(next);
    }
  }
  return undefined;
}
