/**
 * @module for-angular/graph/document/GraphDocumentCommands.annotations.spec
 * @summary P4-13 / UI12 evidence: canvas-annotation document commands.
 * @description Proves the reducer is the single mutation path for sticky notes:
 * `annotation.add`/`update`/`remove`/`move` write the canonical
 * `document.ui.annotations` bag, never touch nodes/edges, preserve sibling UI
 * keys, and reject malformed payloads or unknown ids with a Decaf
 * `ValidationError`.
 */
import { ValidationError } from '@decaf-ts/db-decorators';
import type {
  GraphWorkflowDocument,
  GraphWorkflowViewport,
} from '@decaf-ts/as-graph/shared';

import { applyGraphDocumentCommand } from './GraphDocumentCommands';
import {
  type GraphCanvasAnnotation,
  graphCanvasAnnotationOf,
  graphWorkflowAnnotationsOf,
} from './GraphCanvasAnnotations';

function documentOf(ui?: Record<string, unknown>): GraphWorkflowDocument {
  return {
    id: 'wf-annotations',
    name: 'Annotations workflow',
    inputs: [],
    outputs: [],
    nodes: [
      { id: 'node-1', kind: 'core.flow.log', parameters: {} },
    ],
    edges: [],
    ...(ui ? { ui } : {}),
  } as GraphWorkflowDocument;
}

function note(
  overrides: Partial<GraphCanvasAnnotation> = {}
): GraphCanvasAnnotation {
  return {
    id: 'note-1',
    type: 'sticky-note',
    text: 'remember this',
    position: { x: 10, y: 20 },
    size: { width: 240, height: 150 },
    ...overrides,
  };
}

function expectValidationError(run: () => unknown, match?: RegExp): void {
  try {
    run();
  } catch (e) {
    expect(e).toBeInstanceOf(ValidationError);
    expect((e as ValidationError).code).toBe(422);
    if (match) expect((e as Error).message).toMatch(match);
    return;
  }
  throw new Error('expected a ValidationError but nothing was thrown');
}

describe('applyGraphDocumentCommand — annotation.add (P4-13 / UI12)', () => {
  it('adds a sticky note under ui.annotations without touching nodes/edges', () => {
    const original = documentOf();
    const next = applyGraphDocumentCommand(original, {
      type: 'annotation.add',
      annotation: note(),
    }) as GraphWorkflowDocument;

    expect(next.ui?.['annotations']).toEqual([note()]);
    expect(next.nodes).toEqual(original.nodes);
    expect(next.edges).toEqual(original.edges);
    // The reducer is immutable: the source document is untouched.
    expect(original.ui).toBeUndefined();
  });

  it('preserves existing annotations and sibling UI keys', () => {
    const viewport: GraphWorkflowViewport = { x: 1, y: 2, zoom: 1.5 };
    const next = applyGraphDocumentCommand(
      documentOf({ viewport, annotations: [note()] }),
      { type: 'annotation.add', annotation: note({ id: 'note-2' }) }
    ) as GraphWorkflowDocument;

    expect(graphWorkflowAnnotationsOf(next).map((entry) => entry.id)).toEqual([
      'note-1',
      'note-2',
    ]);
    expect(next.ui?.['viewport']).toEqual(viewport);
  });

  it('rejects a malformed annotation', () => {
    expectValidationError(
      () =>
        applyGraphDocumentCommand(documentOf(), {
          type: 'annotation.add',
          annotation: { id: 'broken', type: 'sticky-note' } as never,
        }),
      /well-formed sticky note/
    );
  });

  it('rejects a duplicate annotation id', () => {
    expectValidationError(
      () =>
        applyGraphDocumentCommand(documentOf({ annotations: [note()] }), {
          type: 'annotation.add',
          annotation: note(),
        }),
      /already exists/
    );
  });

  it('rejects an annotation command before a document is set', () => {
    expectValidationError(
      () =>
        applyGraphDocumentCommand(null, {
          type: 'annotation.add',
          annotation: note(),
        }),
      /before a document was set/
    );
  });
});

describe('applyGraphDocumentCommand — annotation.update (P4-13 / UI12)', () => {
  it('merges text/colour/position/size into the addressed note', () => {
    const next = applyGraphDocumentCommand(documentOf({ annotations: [note()] }), {
      type: 'annotation.update',
      annotationId: 'note-1',
      patch: {
        text: 'updated text',
        color: '#ff0000',
        position: { x: 5, y: 6 },
        size: { width: 100, height: 80 },
      },
    }) as GraphWorkflowDocument;

    expect(next.ui?.['annotations']).toEqual([
      note({
        text: 'updated text',
        color: '#ff0000',
        position: { x: 5, y: 6 },
        size: { width: 100, height: 80 },
      }),
    ]);
  });

  it('keeps the other notes untouched', () => {
    const next = applyGraphDocumentCommand(
      documentOf({ annotations: [note(), note({ id: 'note-2', text: 'keep me' })] }),
      {
        type: 'annotation.update',
        annotationId: 'note-1',
        patch: { text: 'changed' },
      }
    ) as GraphWorkflowDocument;

    expect(graphWorkflowAnnotationsOf(next)[1]).toEqual(
      note({ id: 'note-2', text: 'keep me' })
    );
  });

  it('rejects an unknown annotation id', () => {
    expectValidationError(
      () =>
        applyGraphDocumentCommand(documentOf({ annotations: [note()] }), {
          type: 'annotation.update',
          annotationId: 'ghost',
          patch: { text: 'x' },
        }),
      /does not exist/
    );
  });

  it('rejects a patch that produces an invalid annotation', () => {
    expectValidationError(
      () =>
        applyGraphDocumentCommand(documentOf({ annotations: [note()] }), {
          type: 'annotation.update',
          annotationId: 'note-1',
          patch: { size: { width: 0, height: 10 } },
        }),
      /patch produced an invalid annotation/
    );
  });
});

describe('applyGraphDocumentCommand — annotation.remove (P4-13 / UI12)', () => {
  it('removes the addressed note', () => {
    const next = applyGraphDocumentCommand(
      documentOf({ annotations: [note(), note({ id: 'note-2' })] }),
      { type: 'annotation.remove', annotationId: 'note-1' }
    ) as GraphWorkflowDocument;

    expect(graphWorkflowAnnotationsOf(next).map((entry) => entry.id)).toEqual([
      'note-2',
    ]);
  });

  it('deletes the annotations bag when the last note is removed', () => {
    const next = applyGraphDocumentCommand(documentOf({ annotations: [note()] }), {
      type: 'annotation.remove',
      annotationId: 'note-1',
    }) as GraphWorkflowDocument;

    expect(next.ui && Object.hasOwn(next.ui, 'annotations')).toBe(false);
  });

  it('rejects an unknown annotation id', () => {
    expectValidationError(
      () =>
        applyGraphDocumentCommand(documentOf({ annotations: [note()] }), {
          type: 'annotation.remove',
          annotationId: 'ghost',
        }),
      /does not exist/
    );
  });
});

describe('applyGraphDocumentCommand — annotation.move (P4-13 / UI12)', () => {
  it('commits a new canvas position on the addressed note', () => {
    const next = applyGraphDocumentCommand(documentOf({ annotations: [note()] }), {
      type: 'annotation.move',
      annotationId: 'note-1',
      position: { x: 400, y: 320 },
    }) as GraphWorkflowDocument;

    expect(graphWorkflowAnnotationsOf(next)[0].position).toEqual({
      x: 400,
      y: 320,
    });
  });

  it('rejects a non-finite position', () => {
    expectValidationError(
      () =>
        applyGraphDocumentCommand(documentOf({ annotations: [note()] }), {
          type: 'annotation.move',
          annotationId: 'note-1',
          position: { x: NaN, y: 0 },
        }),
      /numeric x\/y position/
    );
  });

  it('rejects an unknown annotation id', () => {
    expectValidationError(
      () =>
        applyGraphDocumentCommand(documentOf({ annotations: [note()] }), {
          type: 'annotation.move',
          annotationId: 'ghost',
          position: { x: 1, y: 2 },
        }),
      /does not exist/
    );
  });

  it('works with a locally normalised note from graphCanvasAnnotationOf', () => {
    const annotation = graphCanvasAnnotationOf({ text: 'declarative', x: 3, y: 4 });
    const added = applyGraphDocumentCommand(documentOf(), {
      type: 'annotation.add',
      annotation,
    }) as GraphWorkflowDocument;
    const moved = applyGraphDocumentCommand(added, {
      type: 'annotation.move',
      annotationId: annotation.id,
      position: { x: 50, y: 60 },
    }) as GraphWorkflowDocument;

    expect(graphWorkflowAnnotationsOf(moved)[0]).toMatchObject({
      id: annotation.id,
      text: 'declarative',
      position: { x: 50, y: 60 },
    });
  });
});
