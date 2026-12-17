/**
 * @module for-angular/primitives
 * @description Public API for the `@decaf-ts/for-angular/primitives` secondary entry point.
 * @summary Re-exports the text, badge, stack, surface and decorated-model
 * renderer components plus their shared tone/field types.
 *
 * @link {@link PrimitiveModelComponent}
 */

export { PrimitiveTextComponent } from './primitive-text/primitive-text.component';
export { PrimitiveBadgeComponent } from './primitive-badge/primitive-badge.component';
export { PrimitiveStackComponent } from './primitive-stack/primitive-stack.component';
export { PrimitiveSurfaceComponent } from './primitive-surface/primitive-surface.component';
export { PrimitiveModelComponent } from './primitive-model/primitive-model.component';
export { projectDecoratedModel, resolveDecoratedModelHeading } from './field-projection';
export {
  primitiveKindForTag,
  primitiveTextOf,
  primitiveToneOf,
  type PrimitiveField,
  type PrimitiveFieldKind,
  type PrimitiveTone,
} from './types';
