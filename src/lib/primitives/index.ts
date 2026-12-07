/**
 * @module module:lib/primitives
 * @description Public barrel for the reusable decorated-model UI primitives.
 * @summary Re-exports the text, badge, stack, surface and decorated-model
 * renderer components plus their shared tone/field types.
 *
 * @link {@link PrimitiveModelComponent}
 */

export { PrimitiveTextComponent } from "./primitive-text.component";
export { PrimitiveBadgeComponent } from "./primitive-badge.component";
export { PrimitiveStackComponent } from "./primitive-stack.component";
export { PrimitiveSurfaceComponent } from "./primitive-surface.component";
export { PrimitiveModelComponent } from "./primitive-model.component";
export {
  projectDecoratedModel,
  resolveDecoratedModelHeading,
} from "./field-projection";
export {
  primitiveKindForTag,
  primitiveTextOf,
  primitiveToneOf,
  type PrimitiveField,
  type PrimitiveFieldKind,
  type PrimitiveTone,
} from "./types";
