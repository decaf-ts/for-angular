/**
 * @module for-angular/graph/document/GraphWorkflowDocumentStore.annotations.spec
 * @summary P4-13 / UI12 evidence: the store persists canvas annotations.
 * @description Proves the canonical store is the single source of truth for
 * sticky notes:
 *
 * - `addAnnotation`/`updateAnnotation`/`removeAnnotation`/`moveAnnotation`
 *   dispatch through the command pipeline, bump the version and mark the store
 *   dirty, and persist `document.ui.annotations`;
 * - `snapshot()` keeps the annotations (deep-cloned);
 * - annotations are editor-only: `graphWorkflowDocumentWithoutUi` and the
 *   semantic hash exclude them, so a note never changes validity/run identity;
 * - a rejected command (unknown id) throws before mutating the stored document.
 */
import { ValidationError } from '@decaf-ts/db-decorators';
import type { GraphWorkflowDocument } from '@decaf-ts/as-graph/shared';

import { GraphWorkflowDocumentStore } from './GraphWorkflowDocumentStore';
import {
  type GraphCanvasAnnotation,
  graphCanvasAnnotationOf,
  graphWorkflowAnnotationsOf,
} from './GraphCanvasAnnotations';
import {
  graphWorkflowDocumentSemanticHashOf,
  graphWorkflowDocumentWithoutUi,
} from './GraphDocumentSelectors';

function documentOf(): GraphWorkflowDocument {
  return {
    id: 'wf-store-annotations',
    name: 'Store annotations workflow',
    inputs: [],
    outputs: [],
    nodes: [
      {
        id: 'node-1',
        kind: 'core.flow.log',
        parameters: {},
        ui: { position: { x: 0, y: 0 } },
      },
    ],
    edges: [],
    ui: { viewport: { x: 0, y: 0, zoom: 1 } },
  };
}

function seededStore(): GraphWorkflowDocumentStore {
  const store = new GraphWorkflowDocumentStore();
  store.initialize(documentOf());
  return store;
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

describe('GraphWorkflowDocumentStore — canvas annotations (P4-13 / UI12)', () => {
  it('addAnnotation persists the note, bumps the version and marks dirty', () => {
    const store = seededStore();
    const versionBefore = store.version();

    store.addAnnotation(note());

    expect(graphWorkflowAnnotationsOf(store.document())).toEqual([note()]);
    expect(store.document()?.ui?.['annotations']).toEqual([note()]);
    expect(store.version()).toBe(versionBefore + 1);
    expect(store.isDirty()).toBe(true);
  });

  it('updateAnnotation persists the edited text', () => {
    const store = seededStore();
    store.addAnnotation(note());

    store.updateAnnotation('note-1', { text: 'edited text' });

    expect(graphWorkflowAnnotationsOf(store.document())[0].text).toBe('edited text');
  });

  it('moveAnnotation commits the drag-end position', () => {
    const store = seededStore();
    store.addAnnotation(note());

    store.moveAnnotation('note-1', { x: 400, y: 320 });

    expect(graphWorkflowAnnotationsOf(store.document())[0].position).toEqual({
      x: 400,
      y: 320,
    });
  });

  it('removeAnnotation deletes the note', () => {
    const store = seededStore();
    store.addAnnotation(note());

    store.removeAnnotation('note-1');

    expect(graphWorkflowAnnotationsOf(store.document())).toEqual([]);
    expect(store.document()?.ui && Object.hasOwn(store.document()!.ui!, 'annotations')).toBe(
      false
    );
  });

  it('snapshot keeps a deep clone of the annotations', () => {
    const store = seededStore();
    store.addAnnotation(note({ metadata: { author: 'tester' } }));

    const snapshot = store.snapshot();

    expect(snapshot.ui?.['annotations']).toEqual([note({ metadata: { author: 'tester' } })]);

    const snapshotNote = graphWorkflowAnnotationsOf(snapshot)[0];
    snapshotNote.position.x = 999;
    expect(graphWorkflowAnnotationsOf(store.document())[0].position.x).toBe(10);
  });

  it('excludes annotations from the UI-stripped document and semantic hash', () => {
    const store = seededStore();
    const withNoNote = store.document()!;
    const withoutUiBefore = graphWorkflowDocumentWithoutUi(withNoNote);
    const hashBefore = graphWorkflowDocumentSemanticHashOf(withNoNote);

    store.addAnnotation(note({ text: 'note that must not affect the engine' }));

    const withNote = store.document()!;
    expect(graphWorkflowAnnotationsOf(withNote)).toHaveLength(1);
    expect(graphWorkflowDocumentWithoutUi(withNote)).toEqual(withoutUiBefore);
    expect(graphWorkflowDocumentSemanticHashOf(withNote)).toBe(hashBefore);
  });

  it('rejects an update for an unknown note without mutating the store', () => {
    const store = seededStore();
    store.addAnnotation(note());
    const before = store.document();
    const versionBefore = store.version();

    expect(() => store.updateAnnotation('ghost', { text: 'x' })).toThrow(
      ValidationError
    );

    expect(store.document()).toBe(before);
    expect(store.version()).toBe(versionBefore);
  });

  it('round-trips a declarative note through the store pipeline', () => {
    const store = seededStore();
    const annotation = graphCanvasAnnotationOf({
      text: 'declarative note',
      x: 64,
      y: 48,
    });

    store.addAnnotation(annotation);

    expect(graphWorkflowAnnotationsOf(store.document())).toEqual([annotation]);
  });
});
