/**
 * @module for-angular/graph/document/GraphDocumentCommands.disabled.spec
 * @summary SAA-2600 (UI2/P1-11) canonical document write contract for `disabled`.
 * @description Proves the `node.update` command sets and clears the
 * document-carried `disabled` flag on `document.nodes[]`, rejects a non-boolean
 * `disabled` patch value with a Decaf `ValidationError`, and round-trips through
 * `GraphWorkflowDocumentStore.updateNode` so the editor toggle and the engine
 * read the same canonical state (never a component-local flag).
 */
import { ValidationError } from '@decaf-ts/db-decorators';
import type {
  GraphNodeInstance,
  GraphWorkflowDocument,
} from '@decaf-ts/as-graph/shared';
import { applyGraphDocumentCommand } from './GraphDocumentCommands';
import { GraphWorkflowDocumentStore } from './GraphWorkflowDocumentStore';

/** One canonical node instance under test. */
function nodeOf(overrides: Partial<GraphNodeInstance> = {}): GraphNodeInstance {
  return {
    id: 'node-1',
    kind: 'core.utility.code',
    label: 'Code',
    parameters: {},
    ...overrides,
  } as GraphNodeInstance;
}

/** Minimal canonical workflow document carrying the nodes under test. */
function documentOf(nodes: GraphNodeInstance[] = [nodeOf()]): GraphWorkflowDocument {
  return {
    id: 'wf-disabled',
    name: 'Disabled workflow',
    inputs: [],
    outputs: [],
    nodes,
    edges: [],
  } as GraphWorkflowDocument;
}

/** Returns the single node of a document by id (fails loudly when absent). */
function nodeById(document: GraphWorkflowDocument, nodeId: string): GraphNodeInstance {
  const node = document.nodes.find((candidate) => candidate.id === nodeId);
  expect(node).toBeDefined();
  return node as GraphNodeInstance;
}

describe('applyGraphDocumentCommand — node.update {disabled} (UI2/P1-11)', () => {
  it('sets document.nodes[].disabled when the patch carries {disabled:true}', () => {
    const original = documentOf();

    const next = applyGraphDocumentCommand(original, {
      type: 'node.update',
      nodeId: 'node-1',
      patch: { disabled: true },
    }) as GraphWorkflowDocument;

    expect(nodeById(next, 'node-1').disabled).toBe(true);
    // The command is immutable: the input document is not mutated.
    expect(nodeById(original, 'node-1').disabled).toBeUndefined();
  });

  it('clears the flag with a subsequent {disabled:false} patch', () => {
    const enabled = applyGraphDocumentCommand(documentOf([nodeOf({ disabled: true })]), {
      type: 'node.update',
      nodeId: 'node-1',
      patch: { disabled: false },
    }) as GraphWorkflowDocument;

    expect(nodeById(enabled, 'node-1').disabled).toBe(false);
  });

  it('preserves the rest of the node when only the disable flag changes', () => {
    const next = applyGraphDocumentCommand(documentOf(), {
      type: 'node.update',
      nodeId: 'node-1',
      patch: { disabled: true },
    }) as GraphWorkflowDocument;

    const node = nodeById(next, 'node-1');
    expect(node.id).toBe('node-1');
    expect(node.kind).toBe('core.utility.code');
    expect(node.label).toBe('Code');
    expect(node.parameters).toEqual({});
  });

  it.each([
    ['a string', 'yes'],
    ['a number', 1],
    ['null', null],
  ])('throws ValidationError for a non-boolean disabled value (%s)', (_label, value) => {
    expect(() =>
      applyGraphDocumentCommand(documentOf(), {
        type: 'node.update',
        nodeId: 'node-1',
        patch: { disabled: value as never },
      })
    ).toThrow(ValidationError);
  });

  it('throws ValidationError when the target node does not exist', () => {
    expect(() =>
      applyGraphDocumentCommand(documentOf(), {
        type: 'node.update',
        nodeId: 'missing',
        patch: { disabled: true },
      })
    ).toThrow(ValidationError);
  });
});

describe('GraphWorkflowDocumentStore.updateNode — disabled round-trip (UI2/P1-11)', () => {
  function seededStore(): GraphWorkflowDocumentStore {
    const store = new GraphWorkflowDocumentStore();
    store.initialize(documentOf());
    return store;
  }

  it('writes {disabled:true} then {disabled:false} and reads the value back', () => {
    const store = seededStore();

    expect(nodeById(store.document() as GraphWorkflowDocument, 'node-1').disabled).toBeUndefined();
    expect(store.isDirty()).toBe(false);

    store.updateNode('node-1', { disabled: true });
    expect(nodeById(store.document() as GraphWorkflowDocument, 'node-1').disabled).toBe(true);
    expect(store.isDirty()).toBe(true);
    // Snapshot (the save/autosave read path) sees the same canonical state.
    expect(nodeById(store.snapshot(), 'node-1').disabled).toBe(true);

    store.updateNode('node-1', { disabled: false });
    expect(nodeById(store.document() as GraphWorkflowDocument, 'node-1').disabled).toBe(false);
    expect(nodeById(store.snapshot(), 'node-1').disabled).toBe(false);
  });

  it('bumps the document version on each disabled write', () => {
    const store = seededStore();
    const initialVersion = store.version();

    store.updateNode('node-1', { disabled: true });
    expect(store.version()).toBe(initialVersion + 1);

    store.updateNode('node-1', { disabled: false });
    expect(store.version()).toBe(initialVersion + 2);
  });

  it('rejects a non-boolean disabled via the store without changing the document', () => {
    const store = seededStore();
    const before = store.snapshot();

    expect(() => store.updateNode('node-1', { disabled: 'yes' as never })).toThrow(
      ValidationError
    );
    expect(store.document()).toEqual(before);
  });
});
