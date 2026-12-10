/** @module scrum/helpers */
import type { ScrumConfig } from './interfaces';

/**
 * Normalizes a task's sprint id. `null`, `undefined` and the empty string
 * identify backlog tasks; non-empty ids are returned without trimming.
 * @param config Scrum task accessors.
 * @param item Host task to inspect.
 * @returns Sprint id or `null` when the task is in the backlog.
 */
export function scrumSprintIdOf<T>(config: ScrumConfig<T>, item: T): string | null {
  const value = config.sprint(item);
  return value === null || value === undefined || value === '' ? null : String(value);
}
