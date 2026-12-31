/** @module for-angular/graph/document/GraphCanvasAnnotations
 * @summary Canvas-annotation helpers for the Angular graph editor (P4-13 / UI12).
 * @description Mirrors the wire contract of the shared `GraphCanvasAnnotation`
 * (`@decaf-ts/as-graph/shared`) because the editor consumes the built shared
 * library; the annotation itself persists under `document.ui.annotations`, so
 * it round-trips with the canonical document while staying out of the engine and
 * semantic surfaces. Keep this shape in sync with
 * `as-graph/src/shared/graph/document/GraphCanvasAnnotation.ts`; on read, a
 * document entry without `size` is normalised to the current default size so
 * older documents keep rendering.
 */
import { ValidationError } from '@decaf-ts/db-decorators';
import type { GraphJsonValue, GraphWorkflowDocument } from '@decaf-ts/as-graph/shared';

/** The only canvas-annotation kind supported by the editor. */
export const GRAPH_CANVAS_ANNOTATION_TYPE = 'sticky-note' as const;

/** Discriminator value identifying a sticky-note annotation. */
export type GraphCanvasAnnotationType = typeof GRAPH_CANVAS_ANNOTATION_TYPE;

/** Canvas-space position of an annotation. */
export interface GraphCanvasAnnotationPosition {
  x: number;
  y: number;
}

/** Canvas-space size of an annotation. */
export interface GraphCanvasAnnotationSize {
  width: number;
  height: number;
}

/** A persisted canvas annotation stored under `document.ui.annotations`. */
export interface GraphCanvasAnnotation {
  id: string;
  type: GraphCanvasAnnotationType;
  text: string;
  position: GraphCanvasAnnotationPosition;
  /** Canvas-space size of the note; older documents without it read the default size. */
  size: GraphCanvasAnnotationSize;
  color?: string;
  metadata?: Record<string, GraphJsonValue>;
}

/** Declarative numeric/structural input accepted when creating an annotation. */
export interface GraphCanvasAnnotationInput {
  id?: string;
  type?: GraphCanvasAnnotationType;
  text?: string;
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  position?: GraphCanvasAnnotationPosition;
  size?: GraphCanvasAnnotationSize;
  color?: string;
  metadata?: Record<string, GraphJsonValue>;
}

/** Patch accepted when updating an existing annotation. */
export interface GraphCanvasAnnotationPatch {
  text?: string;
  color?: string;
  position?: GraphCanvasAnnotationPosition;
  size?: GraphCanvasAnnotationSize;
}

/** Default size of a fresh sticky note, in canvas units. */
export const GRAPH_CANVAS_ANNOTATION_DEFAULT_SIZE: GraphCanvasAnnotationSize = {
  width: 240,
  height: 150,
};

/** Minimum canvas-space size a sticky note can be resized to. */
export const GRAPH_CANVAS_ANNOTATION_MIN_SIZE: GraphCanvasAnnotationSize = {
  width: 150,
  height: 80,
};

/** Default fill colour of a fresh sticky note. */
export const GRAPH_CANVAS_ANNOTATION_DEFAULT_COLOR = '#fde68a';

/**
 * One preset fill offered by the sticky-note colour picker.
 *
 * @property {string} color - Opaque `#rrggbb` fill persisted as `annotation.color`.
 * @property {string} labelKey - Locale key naming the colour in the picker.
 */
export interface GraphCanvasAnnotationColorPreset {
  readonly color: string;
  readonly labelKey: string;
}

/**
 * Preset fills of the sticky-note colour picker, ordered like the n8n sticky
 * variants (yellow, gold, red, green, blue, purple, neutral). The first entry
 * is the default fill; every preset keeps black/white ink at >=4.5:1 in both
 * palettes.
 */
export const GRAPH_CANVAS_ANNOTATION_COLOR_PRESETS: readonly GraphCanvasAnnotationColorPreset[] = [
  { color: GRAPH_CANVAS_ANNOTATION_DEFAULT_COLOR, labelKey: 'graph.editor.annotations.colors.yellow' },
  { color: '#fed7aa', labelKey: 'graph.editor.annotations.colors.gold' },
  { color: '#fecaca', labelKey: 'graph.editor.annotations.colors.red' },
  { color: '#bbf7d0', labelKey: 'graph.editor.annotations.colors.green' },
  { color: '#bfdbfe', labelKey: 'graph.editor.annotations.colors.blue' },
  { color: '#e9d5ff', labelKey: 'graph.editor.annotations.colors.purple' },
  { color: '#e5e7eb', labelKey: 'graph.editor.annotations.colors.neutral' },
];

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function isPositiveNumber(value: unknown): value is number {
  return isFiniteNumber(value) && value > 0;
}

/** Returns the shared annotation fields of `value`, or `null` when any is malformed. */
function annotationRecordOf(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const record = value as Record<string, unknown>;
  if (typeof record['id'] !== 'string' || !record['id']) return null;
  if (record['type'] !== GRAPH_CANVAS_ANNOTATION_TYPE) return null;
  if (typeof record['text'] !== 'string') return null;
  const position = record['position'];
  if (!position || typeof position !== 'object' || Array.isArray(position)) return null;
  if (
    !isFiniteNumber((position as Record<string, unknown>)['x']) ||
    !isFiniteNumber((position as Record<string, unknown>)['y'])
  ) {
    return null;
  }
  const color = record['color'];
  if (color !== undefined && typeof color !== 'string') return null;
  return record;
}

/** Returns a validated positive size, or `null` when `value` is not one. */
function validAnnotationSizeOf(value: unknown): GraphCanvasAnnotationSize | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const width = (value as Record<string, unknown>)['width'];
  const height = (value as Record<string, unknown>)['height'];
  return isPositiveNumber(width) && isPositiveNumber(height) ? { width, height } : null;
}

/**
 * Type guard for a well-formed persisted {@link GraphCanvasAnnotation}.
 *
 * @param value - Value to check.
 * @returns {boolean} Whether `value` is a well-formed sticky-note annotation with an explicit size.
 */
export function isGraphCanvasAnnotation(value: unknown): value is GraphCanvasAnnotation {
  const record = annotationRecordOf(value);
  return record !== null && validAnnotationSizeOf(record['size']) !== null;
}

/**
 * Normalises one persisted annotation: an absent `size` takes the current
 * default size; a malformed size rejects the entry.
 */
function graphCanvasAnnotationNormalizedOf(value: unknown): GraphCanvasAnnotation | null {
  const record = annotationRecordOf(value);
  if (!record) return null;
  const rawSize = record['size'];
  const size =
    rawSize === undefined ? { ...GRAPH_CANVAS_ANNOTATION_DEFAULT_SIZE } : validAnnotationSizeOf(rawSize);
  if (!size) return null;
  const position = record['position'] as Record<string, unknown>;
  const annotation: GraphCanvasAnnotation = {
    id: record['id'] as string,
    type: GRAPH_CANVAS_ANNOTATION_TYPE,
    text: record['text'] as string,
    position: { x: position['x'] as number, y: position['y'] as number },
    size,
  };
  if (typeof record['color'] === 'string') annotation.color = record['color'];
  if (record['metadata'] !== undefined) {
    annotation.metadata = cloneGraphMetadata(record['metadata'] as Record<string, GraphJsonValue>);
  }
  return annotation;
}

/**
 * Returns the document's persisted canvas annotations, or an empty array when
 * it carries none. The stored value is normalised defensively: any malformed
 * entry is dropped so a corrupt document never breaks the canvas, and an entry
 * persisted without a size takes the current default size.
 */
export function graphWorkflowAnnotationsOf(document: GraphWorkflowDocument | undefined): GraphCanvasAnnotation[] {
  const raw = (document?.ui as Record<string, unknown> | undefined)?.['annotations'];
  if (!Array.isArray(raw)) return [];
  return raw
    .map((entry) => graphCanvasAnnotationNormalizedOf(entry))
    .filter((entry): entry is GraphCanvasAnnotation => entry !== null);
}

/** Returns the first unused id in the `base`, `base-2`, `base-3`, … sequence. */
function uniqueGraphCanvasAnnotationId(base: string, used: ReadonlySet<string>): string {
  if (!used.has(base)) return base;
  let counter = 2;
  while (used.has(`${base}-${counter}`)) counter += 1;
  return `${base}-${counter}`;
}

/**
 * Normalises declarative numeric/structural input into a validated annotation.
 *
 * @param input - Numeric or structural annotation input.
 * @param usedIds - Ids already present, used to derive a unique id.
 * @returns {GraphCanvasAnnotation} The normalised annotation.
 */
export function graphCanvasAnnotationOf(
  input: GraphCanvasAnnotationInput,
  usedIds: ReadonlySet<string> = new Set<string>()
): GraphCanvasAnnotation {
  const position = input.position ?? {
    x: isFiniteNumber(input.x) ? input.x : 0,
    y: isFiniteNumber(input.y) ? input.y : 0,
  };
  const size = input.size ?? {
    width: isPositiveNumber(input.width) ? input.width : GRAPH_CANVAS_ANNOTATION_DEFAULT_SIZE.width,
    height: isPositiveNumber(input.height) ? input.height : GRAPH_CANVAS_ANNOTATION_DEFAULT_SIZE.height,
  };
  if (
    !isFiniteNumber(position.x) ||
    !isFiniteNumber(position.y) ||
    !isPositiveNumber(size.width) ||
    !isPositiveNumber(size.height)
  ) {
    throw new ValidationError('Canvas annotation requires a finite position and a positive size.');
  }
  const baseId = typeof input.id === 'string' && input.id ? input.id : 'note';
  const annotation: GraphCanvasAnnotation = {
    id: uniqueGraphCanvasAnnotationId(baseId, usedIds),
    type: input.type ?? GRAPH_CANVAS_ANNOTATION_TYPE,
    text: typeof input.text === 'string' ? input.text : '',
    position: { x: position.x, y: position.y },
    size: { width: size.width, height: size.height },
  };
  if (input.color !== undefined) annotation.color = input.color;
  if (input.metadata !== undefined) annotation.metadata = cloneGraphMetadata(input.metadata);
  return annotation;
}

/** Returns a defensive clone of `annotation`. */
export function graphCanvasAnnotationCloneOf(annotation: GraphCanvasAnnotation): GraphCanvasAnnotation {
  const clone: GraphCanvasAnnotation = {
    id: annotation.id,
    type: annotation.type,
    text: annotation.text,
    position: { ...annotation.position },
    size: { ...annotation.size },
  };
  if (annotation.color !== undefined) clone.color = annotation.color;
  if (annotation.metadata !== undefined) clone.metadata = cloneGraphMetadata(annotation.metadata);
  return clone;
}

/** Merges `patch` into `annotation`, returning a new validated annotation. */
export function graphCanvasAnnotationPatchedOf(
  annotation: GraphCanvasAnnotation,
  patch: GraphCanvasAnnotationPatch
): GraphCanvasAnnotation {
  const next: GraphCanvasAnnotation = {
    ...graphCanvasAnnotationCloneOf(annotation),
    ...(patch.text !== undefined ? { text: patch.text } : {}),
    ...(patch.color !== undefined ? { color: patch.color } : {}),
    ...(patch.position !== undefined ? { position: { ...patch.position } } : {}),
    ...(patch.size !== undefined ? { size: { ...patch.size } } : {}),
  };
  if (!isGraphCanvasAnnotation(next)) {
    throw new ValidationError(`Canvas annotation '${annotation.id}' patch produced an invalid annotation.`);
  }
  return next;
}

function cloneGraphMetadata(metadata: Record<string, GraphJsonValue>): Record<string, GraphJsonValue> {
  return JSON.parse(JSON.stringify(metadata)) as Record<string, GraphJsonValue>;
}
