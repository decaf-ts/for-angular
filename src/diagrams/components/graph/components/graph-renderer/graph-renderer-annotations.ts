/**
 * @module for-angular/graph/components/graph-renderer/graph-renderer-annotations
 * @summary Sticky-note annotation state and drag handling for the graph canvas.
 * @description Reads persisted canvas annotations from the canonical document UI block, projects them into canvas pixels and commits add, edit, move and remove operations through the document store.
 */
import { computed, signal, type WritableSignal } from '@angular/core';
import type { GraphTranslateService } from '../../i18n/graph-translate.service';
import type { GraphWorkflowDocumentStore } from '../../document/GraphWorkflowDocumentStore';
import {
  type GraphCanvasAnnotation,
  GRAPH_CANVAS_ANNOTATION_DEFAULT_COLOR,
  graphCanvasAnnotationOf,
  graphWorkflowAnnotationsOf,
} from '../../document/GraphCanvasAnnotations';

/**
 * @description Dependencies injected into {@link GraphRendererAnnotations}.
 * @summary Supplies the document store, edit gate, translation service and the canvas and annotation coordinate projections.
 * @interface GraphRendererAnnotationsDeps
 */
export interface GraphRendererAnnotationsDeps {
  /** @description Document store owning the workflow and its canvas annotations; `null` when no store is available. */
  documentStore: GraphWorkflowDocumentStore | null;
  /** @description Whether the selected engine allows editing the workflow. */
  canEditWorkflow: () => boolean;
  /** @description Translation service resolving annotation labels. */
  i18n: GraphTranslateService;
  /** @description Viewport revision read to re-project overlays after pan/zoom. */
  viewportRevision: () => number;
  /** @description Current canvas viewport scale (`1` = 100%). */
  canvasViewportScale: () => number;
  /** @description Canvas element bounds used to project flow coordinates into overlay pixels. */
  annotationCanvasRect: () => DOMRect | null;
  /** @description Projects client coordinates into flow space, or `null` before initialization. */
  clientToFlowPosition: (clientX: number, clientY: number) => { x: number; y: number } | null;
  /** @description Projects flow-space coordinates into client pixels, or `null` before initialization. */
  flowToClientPoint: (point: { x: number; y: number }) => { x: number; y: number } | null;
}

/**
 * @description Sticky-note annotation state and drag handling for the graph canvas (P4-13 / UI12).
 * @summary Persisted notes come from the canonical document store's UI block and are projected into canvas pixels by {@link annotationViews}.
 * @class GraphRendererAnnotations
 */
export class GraphRendererAnnotations {
  /** Default sticky-note fill, exposed to the annotation template. */
  readonly defaultAnnotationColor = GRAPH_CANVAS_ANNOTATION_DEFAULT_COLOR;

  /** In-flight annotation drag preview (canvas-space position), cleared on drop. */
  private readonly annotationPreview: WritableSignal<{ id: string; position: { x: number; y: number } } | null> =
    signal(null);

  /** Persisted canvas annotations (P4-13 / UI12) read from the document UI block. */
  readonly annotations = computed(() =>
    graphWorkflowAnnotationsOf(this.deps.documentStore?.signals.document() ?? undefined)
  );

  /** Annotation overlay geometry: canvas-space notes projected into canvas pixels. */
  readonly annotationViews = computed(() => {
    this.deps.viewportRevision();
    const preview = this.annotationPreview();
    const scale = this.deps.canvasViewportScale();
    const rect = this.deps.annotationCanvasRect();
    return this.annotations().map((annotation) => {
      const position = preview?.id === annotation.id ? preview.position : annotation.position;
      const client = this.deps.flowToClientPoint(position);
      return {
        annotation,
        left: client && rect ? client.x - rect.left : position.x * scale,
        top: client && rect ? client.y - rect.top : position.y * scale,
        width: annotation.size.width * scale,
        height: annotation.size.height * scale,
      };
    });
  });

  /** @description Localized add-note affordance label. */
  readonly addNoteLabel = computed(() => this.deps.i18n.key('graph.editor.annotations.add', 'Add note'));
  /** @description Title for the add-note control; explains read-only mode when editing is disabled. */
  readonly addNoteTitle = computed(() =>
    this.deps.canEditWorkflow()
      ? this.deps.i18n.key('graph.editor.annotations.addTitle', 'Add a sticky note to the canvas')
      : this.deps.i18n.key('graph.editor.node.readonly.body', 'The selected engine does not support editing workflows.')
  );
  /** @description Accessible region label for the canvas annotation overlay. */
  readonly annotationsLabel = computed(() =>
    this.deps.i18n.key('graph.editor.annotations.region', 'Canvas annotations')
  );
  /** @description Localized header label for a sticky-note card. */
  readonly annotationHeaderLabel = computed(() => this.deps.i18n.key('graph.editor.annotations.title', 'Sticky note'));
  /** @description Label for deleting a sticky note. */
  readonly removeNoteLabel = computed(() =>
    this.deps.i18n.key('graph.editor.annotations.remove', 'Delete sticky note')
  );
  /** @description Accessible label for a sticky note's text area. */
  readonly noteTextLabel = computed(() => this.deps.i18n.key('graph.editor.annotations.text', 'Sticky note text'));
  /** @description Placeholder shown in an empty sticky-note text area. */
  readonly notePlaceholder = computed(() => this.deps.i18n.key('graph.editor.annotations.placeholder', 'Add a note…'));

  /**
   * @description Creates the annotation controller.
   * @param deps - Dependencies for document access, edit gating and coordinate projection.
   */
  constructor(private readonly deps: GraphRendererAnnotationsDeps) {}

  /**
   * Adds a sticky note near the canvas centre (P4-13 / UI12). The note is
   * written through the canonical document store, so it persists with the
   * workflow and is authorable through the builder/JSON path too.
   */
  addStickyNote(): void {
    const store = this.deps.documentStore;
    if (!store || !this.deps.canEditWorkflow()) return;
    const used = new Set(this.annotations().map((annotation) => annotation.id));
    const position = this.defaultAnnotationPosition(used.size);
    const annotation = graphCanvasAnnotationOf({ text: '', x: position.x, y: position.y }, used);
    store.addAnnotation(annotation);
  }

  /**
   * @description Persists a sticky note's edited text through the document store.
   * @param annotationId - Id of the annotation being edited.
   * @param event - Input event carrying the new text value.
   */
  updateAnnotationText(annotationId: string, event: Event): void {
    if (!this.deps.canEditWorkflow()) return;
    const value = (event.target as HTMLTextAreaElement | null)?.value ?? '';
    this.deps.documentStore?.updateAnnotation(annotationId, { text: value });
  }

  /**
   * @description Deletes a sticky note through the document store.
   * @param annotationId - Id of the annotation to remove.
   * @param event - Originating click event, stopped so it never starts a drag.
   */
  removeAnnotation(annotationId: string, event: Event): void {
    event.stopPropagation();
    if (!this.deps.canEditWorkflow()) return;
    this.deps.documentStore?.removeAnnotation(annotationId);
  }

  /**
   * @description Drags a sticky note across the canvas. The note previews locally during the gesture and commits one `annotation.move` on pointer-up, mirroring the node drag-end commit path. Only the primary button on an editable workflow starts a drag.
   * @param event - Primary pointer-down event starting the gesture.
   * @param annotation - Annotation being dragged.
   */
  onAnnotationPointerDown(event: PointerEvent, annotation: GraphCanvasAnnotation): void {
    if (!this.deps.canEditWorkflow() || event.button !== 0) return;
    if (typeof document === 'undefined') return;
    event.preventDefault();
    event.stopPropagation();
    const startClientX = event.clientX;
    const startClientY = event.clientY;
    const origin = { ...annotation.position };
    const scale = this.deps.canvasViewportScale() || 1;
    const move = (moveEvent: PointerEvent) => {
      this.annotationPreview.set({
        id: annotation.id,
        position: {
          x: origin.x + (moveEvent.clientX - startClientX) / scale,
          y: origin.y + (moveEvent.clientY - startClientY) / scale,
        },
      });
    };
    const finish = () => {
      document.removeEventListener('pointermove', move);
      document.removeEventListener('pointerup', finish);
      document.removeEventListener('pointercancel', finish);
      const preview = this.annotationPreview();
      this.annotationPreview.set(null);
      if (preview) {
        this.deps.documentStore?.moveAnnotation(annotation.id, preview.position);
      }
    };
    document.addEventListener('pointermove', move);
    document.addEventListener('pointerup', finish);
    document.addEventListener('pointercancel', finish);
  }

  /** A fresh note position: canvas centre, offset so stacked notes stay visible. */
  private defaultAnnotationPosition(offset: number): GraphCanvasAnnotation['position'] {
    const rect = this.deps.annotationCanvasRect();
    const centre = rect ? this.deps.clientToFlowPosition(rect.left + rect.width / 2, rect.top + rect.height / 2) : null;
    const base = centre ?? { x: 80, y: 80 };
    return { x: base.x + offset * 16, y: base.y + offset * 16 };
  }
}
