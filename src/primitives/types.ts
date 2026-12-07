/**
 * @module for-angular/primitives/types
 * @description Shared types for the decorated-model UI primitives.
 * @summary Defines the primitive tones and the field view-model the model
 * renderer derives from `@uimodel`/`@uielement` decoration before handing each
 * field to a concrete primitive component.
 *
 * @link {@link PrimitiveModelComponent}
 */

/**
 * @description Visual tone understood by every primitive.
 * @typedef {('neutral'|'accent'|'success'|'warning'|'danger'|'muted')} PrimitiveTone
 */
export type PrimitiveTone =
  | "neutral"
  | "accent"
  | "success"
  | "warning"
  | "danger"
  | "muted";

/**
 * @description Primitive family a decorated field maps to.
 * @typedef {('text'|'badge'|'divider')} PrimitiveFieldKind
 */
export type PrimitiveFieldKind = "text" | "badge" | "divider";

/**
 * @description Flattened, render-ready projection of one decorated property.
 * @interface PrimitiveField
 */
export interface PrimitiveField {
  /** Property name on the source model. */
  readonly name: string;
  /** Human-readable label derived from decoration or the property name. */
  readonly label: string;
  /** Stringified value safe to render as text. */
  readonly value: string;
  /** Primitive family selected from the decoration tag. */
  readonly kind: PrimitiveFieldKind;
  /** Visual tone derived from decoration or value. */
  readonly tone: PrimitiveTone;
  /** Explicit sort order; unset fields keep declaration order. */
  readonly order: number;
}

/**
 * @description Map a decorated tag to a primitive family.
 * @summary Badge-like tags (`badge`, `chip`, `tag`, `status`) render as badges,
 * separator tags render as dividers, everything else renders as text.
 * @param {string} [tag] - decoration tag.
 * @return {PrimitiveFieldKind} the primitive family.
 * @function primitiveKindForTag
 */
export function primitiveKindForTag(tag?: string): PrimitiveFieldKind {
  const normalized = (tag ?? "").toLowerCase();
  if (normalized.includes("divider") || normalized.includes("separator")) {
    return "divider";
  }
  if (
    normalized.includes("badge") ||
    normalized.includes("chip") ||
    normalized.includes("tag") ||
    normalized.includes("status")
  ) {
    return "badge";
  }
  return "text";
}

/**
 * @description Convert an arbitrary decorated value into display text.
 * @param {unknown} value - raw property value.
 * @return {string} safe display text.
 * @function primitiveTextOf
 */
export function primitiveTextOf(value: unknown): string {
  if (value === null || value === undefined) return "";
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }
  if (value instanceof Date) return value.toISOString();
  if (Array.isArray(value)) return value.map(primitiveTextOf).join(", ");
  if (typeof value === "object") {
    const candidate = value as { toString?: () => string };
    if (
      candidate.toString &&
      candidate.toString !== Object.prototype.toString
    ) {
      return candidate.toString();
    }
    try {
      return JSON.stringify(value);
    } catch {
      return String(value);
    }
  }
  return String(value);
}

/**
 * @description Derive a tone from a raw value when decoration omits one.
 * @param {unknown} value - raw property value.
 * @return {PrimitiveTone} derived tone.
 * @function primitiveToneOf
 */
export function primitiveToneOf(value: unknown): PrimitiveTone {
  if (value === true) return "success";
  if (value === false) return "muted";
  if (value === null || value === undefined || value === "") return "muted";
  return "neutral";
}
