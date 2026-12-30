/**
 * @module for-angular/graph/document/GraphDocumentCommands.value-modes.spec
 * @summary Value-source reconciliation for `node.update` (SAA-2599 P1-10).
 * @description Proves the reducer keeps a port's value source unambiguous: a
 * persisted `GraphValueTemplate` never coexists with an edge/literal binding for
 * the same port, and an expression binding always keeps its template. The newest
 * mode written by the editor wins without leaking a stale sibling.
 */
import type {
  GraphInputBinding,
  GraphJsonValue,
  GraphNodeInstance,
  GraphValueTemplate,
  GraphWorkflowDocument,
} from '@decaf-ts/as-graph/shared';

import { applyGraphDocumentCommand } from './GraphDocumentCommands';

/** Builds a canonical single-node document around one node instance. */
function documentWith(node: GraphNodeInstance): GraphWorkflowDocument {
  return {
    id: 'wf-value-modes',
    name: 'Value modes',
    inputs: [],
    outputs: [],
    nodes: [node],
    edges: [],
  };
}

/** A code node with the given parameter/input-binding state. */
function codeNode(
  parameters: Record<string, GraphJsonValue> = {},
  inputBindings: Record<string, GraphInputBinding> = {}
): GraphNodeInstance {
  return { id: 'node-1', kind: 'core.utility.code', parameters, inputBindings };
}

/** The single node of a document produced by a `node.update` command. */
function updatedNode(
  node: GraphNodeInstance,
  patch: { parameters?: Record<string, GraphJsonValue>; inputBindings?: Record<string, GraphInputBinding> }
): GraphNodeInstance {
  const next = applyGraphDocumentCommand(documentWith(node), {
    type: 'node.update',
    nodeId: 'node-1',
    patch,
  });
  return next!.nodes[0];
}

const EXPRESSION_TEMPLATE: GraphValueTemplate = {
  mode: 'expression',
  expression: 'return $input.value;',
  language: 'javascript',
};

const TEXT_TEMPLATE: GraphValueTemplate = {
  mode: 'template',
  expression: 'Hello {{ $input.name }}',
  language: 'text',
};

describe('GraphDocumentCommands — node value-source reconciliation (SAA-2599 P1-10)', () => {
  it('removes the persisted template when switching expression -> literal', () => {
    const node = updatedNode(
      codeNode(
        { code: EXPRESSION_TEMPLATE as unknown as GraphJsonValue },
        { code: { mode: 'expression', expression: 'return $input.value;' } }
      ),
      { inputBindings: { code: { mode: 'literal', value: 'fixed' } } }
    );

    expect(node.inputBindings?.['code']).toEqual({ mode: 'literal', value: 'fixed' });
    expect(node.parameters['code']).toBeUndefined();
  });

  it('removes a stale literal binding when a template is written', () => {
    const node = updatedNode(codeNode({}, { code: { mode: 'literal', value: 'stale' } }), {
      parameters: { code: TEXT_TEMPLATE as unknown as GraphJsonValue },
    });

    expect(node.parameters['code']).toEqual(TEXT_TEMPLATE);
    expect(node.inputBindings?.['code']).toBeUndefined();
    expect(node.inputBindings).toBeUndefined();
  });

  it('removes a stale template when an edge binding is written', () => {
    const node = updatedNode(codeNode({ code: TEXT_TEMPLATE as unknown as GraphJsonValue }), {
      inputBindings: { code: { mode: 'edge' } },
    });

    expect(node.inputBindings?.['code']).toEqual({ mode: 'edge' });
    expect(node.parameters['code']).toBeUndefined();
  });

  it('removes a stale template when a literal binding is written', () => {
    const node = updatedNode(codeNode({ code: EXPRESSION_TEMPLATE as unknown as GraphJsonValue }), {
      inputBindings: { code: { mode: 'literal', value: 7 } },
    });

    expect(node.inputBindings?.['code']).toEqual({ mode: 'literal', value: 7 });
    expect(node.parameters['code']).toBeUndefined();
  });

  it('keeps both the expression binding and its persisted template', () => {
    const node = updatedNode(codeNode(), {
      inputBindings: {
        code: { mode: 'expression', expression: 'return $input.value * 2;' },
      },
      parameters: {
        code: {
          mode: 'expression',
          expression: 'return $input.value * 2;',
          language: 'javascript',
        } as unknown as GraphJsonValue,
      },
    });

    expect(node.inputBindings?.['code']).toEqual({
      mode: 'expression',
      expression: 'return $input.value * 2;',
    });
    expect(node.parameters['code']).toEqual({
      mode: 'expression',
      expression: 'return $input.value * 2;',
      language: 'javascript',
    });
  });

  it('deletes a parameter key patched as null and keeps its siblings', () => {
    const node = updatedNode(codeNode({ code: 'old code', language: 'javascript' }), {
      inputBindings: { code: { mode: 'literal', value: '' } },
      parameters: { code: null },
    });

    expect(node.inputBindings?.['code']).toEqual({ mode: 'literal', value: '' });
    expect(node.parameters).toEqual({ language: 'javascript' });
  });
});
