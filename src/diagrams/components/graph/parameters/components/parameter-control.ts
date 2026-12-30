/**
 * @module diagrams/components/graph/parameters/components/parameter-control
 * @description Normalizes the values emitted by native events and kit controls for parameter renderers.
 */

/**
 * Reads the edited value out of either a legacy native/Ionic-style event (`{ target: { value } }`),
 * a kit control emission (`{ value }` detail or a raw primitive/array), so a renderer handler can
 * serve both without duplicating its parsing logic.
 *
 * @param event - Native event, kit control detail, or raw emitted value.
 * @returns The edited value carried by the input.
 */
export function parameterControlValueOf(event: unknown): unknown {
  if (event && typeof event === 'object') {
    if (Array.isArray(event)) return event;
    if ('target' in event) {
      return (event as { target?: { value?: unknown } | null }).target?.value;
    }
    if ('detail' in event) {
      const detail = (event as { detail?: unknown }).detail;
      if (detail && typeof detail === 'object' && 'value' in detail) {
        return (detail as { value?: unknown }).value;
      }
    }
    if ('value' in event) {
      return (event as { value?: unknown }).value;
    }
  }
  return event;
}
