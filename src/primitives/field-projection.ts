/**
 * @module for-angular/primitives/field-projection
 * @description Pure projection of decorated models onto primitive fields.
 * @summary Extracts the metadata-to-field mapping from the Angular component so
 * the decorated-model parity can be verified without a renderer. The function
 * reads the same `@uimodel`/`@uielement` metadata and visibility gates as the
 * model renderer, then produces the ordered primitive field list.
 *
 * @link {@link projectDecoratedModel}
 */

import { Model } from "@decaf-ts/decorator-validation";
import type { Constructor } from "@decaf-ts/decoration";
import type { UIModelMetadata } from "@decaf-ts/ui-decorators";
import "@decaf-ts/ui-decorators";
import type { PrimitiveField, PrimitiveTone } from "./types";
import {
  primitiveKindForTag,
  primitiveTextOf,
  primitiveToneOf,
} from "./types";

interface FieldDecoration {
  readonly tag?: string;
  readonly props?: Record<string, unknown>;
}

interface DecoratedModelStatics {
  uiPropertiesOf(constructor: Constructor<Model>): string[] | undefined;
  uiElementOf(
    constructor: Constructor<Model>,
    property: string
  ): FieldDecoration | undefined;
  uiTypeOf(
    constructor: Constructor<Model>,
    property: string
  ): FieldDecoration;
  uiModelOf(constructor: Constructor<Model>): UIModelMetadata | undefined;
  uiIsHidden(constructor: Constructor<Model>, property: string): boolean;
}

const decoratedModel = Model as unknown as DecoratedModelStatics;

function safe<T>(read: () => T, fallback: T): T {
  try {
    return read();
  } catch {
    return fallback;
  }
}

function humanize(value: string): string {
  return value
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^./, (character) => character.toUpperCase());
}

function decorationOf(
  constructor: Constructor<Model>,
  property: string
): FieldDecoration {
  const element = safe<FieldDecoration | undefined>(
    () => decoratedModel.uiElementOf(constructor, property),
    undefined
  );
  if (element) return element;
  const type = safe<FieldDecoration | undefined>(
    () => decoratedModel.uiTypeOf(constructor, property),
    undefined
  );
  return type ?? {};
}

function labelOf(property: string, props: Record<string, unknown>): string {
  for (const key of ["label", "name", "title"]) {
    const candidate = props[key];
    if (typeof candidate === "string" && candidate.length > 0) {
      return candidate;
    }
  }
  return humanize(property);
}

function toneOf(props: Record<string, unknown>, value: unknown): PrimitiveTone {
  const tone = props["tone"];
  if (typeof tone === "string") return tone as PrimitiveTone;
  return primitiveToneOf(value);
}

/**
 * @description Project a decorated model instance onto primitive fields.
 * @summary Fields follow `Model.uiPropertiesOf` declaration order, refine by
 * the decoration's numeric `order`, drop properties hidden by visibility
 * gates, and map badge/divider tags to their primitive families.
 * @param {Model} model - decorated model instance.
 * @return {PrimitiveField[]} ordered, render-ready fields.
 * @function projectDecoratedModel
 */
export function projectDecoratedModel(model: Model | undefined): PrimitiveField[] {
  if (!model) return [];
  const constructor = model.constructor as Constructor<Model>;
  const properties = safe<string[]>(
    () => decoratedModel.uiPropertiesOf(constructor) ?? [],
    []
  );
  const fields: PrimitiveField[] = [];
  properties.forEach((property, index) => {
    const hidden = safe(
      () => decoratedModel.uiIsHidden(constructor, property),
      false
    );
    if (hidden) return;
    const decoration = decorationOf(constructor, property);
    const value = (model as unknown as Record<string, unknown>)[property];
    const props = decoration.props ?? {};
    fields.push({
      name: property,
      label: labelOf(property, props),
      value: primitiveTextOf(value),
      kind: primitiveKindForTag(decoration.tag),
      tone: toneOf(props, value),
      order: typeof props["order"] === "number" ? props["order"] : index,
    });
  });
  return fields.sort((left, right) => left.order - right.order);
}

/**
 * @description Resolve a decorated model's display heading.
 * @summary Prefers an explicit override, then `@uimodel` `props.title`, then a
 * humanized class name.
 * @param {Model} model - decorated model instance.
 * @param {string} [override] - caller-supplied heading.
 * @return {string} display heading.
 * @function resolveDecoratedModelHeading
 */
export function resolveDecoratedModelHeading(
  model: Model | undefined,
  override?: string
): string {
  if (override) return override;
  if (!model) return "";
  const constructor = model.constructor as Constructor<Model>;
  const meta = safe<UIModelMetadata | undefined>(
    () => decoratedModel.uiModelOf(constructor),
    undefined
  );
  const title = meta?.props?.["title"];
  if (typeof title === "string" && title.length > 0) return title;
  return humanize(constructor.name);
}
