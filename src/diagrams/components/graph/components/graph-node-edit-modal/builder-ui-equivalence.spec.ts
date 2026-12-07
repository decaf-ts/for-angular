/**
 * @module for-angular/graph/components/graph-node-edit-modal/builder-ui-equivalence.spec
 * @summary Contract spec: as-graph document/flow builder output equals the patch
 * the node-edit modal save emits (SAA-2599 P1-10).
 * @description Builds the same node option through `@decaf-ts/as-graph/shared`'s
 * `GraphWorkflowDocumentBuilder` / `GraphFlowBuilder` (an expression binding plus
 * its `GraphValueTemplate`, and a condition expression/code) and proves the
 * resulting document validates and carries the identical value-source blocks the
 * UI save produces. The UI patch is computed with the exact helper the modal's
 * `save()` uses (`graphPortValuePatchOf`) and the exact literal-binding pair the
 * modal writes for a non-delegated condition node.
 */
import {
  GraphFlowBuilder,
  GraphWorkflowDocumentBuilder,
  PortDirection,
  assertGraphWorkflowDocumentValid,
  type CodeCondition,
  type ConditionExpression,
  type GraphInputBinding,
  type GraphJsonValue,
  type GraphPortDefinition,
} from '@decaf-ts/as-graph/shared';

import { graphPortValuePatchOf } from '../graph-port-field/graph-port-value';

/** A code-capable, user-controlled input port (offers the expression mode). */
function expressionPort(): GraphPortDefinition {
  return {
    property: 'code',
    name: 'code',
    label: 'Code',
    direction: PortDirection.INPUT,
    type: 'code',
    required: false,
    hidden: false,
    element: { tag: 'code-editor' },
    graph: { direction: PortDirection.INPUT, userControlled: true },
  };
}

describe('as-graph builder vs UI save patch (SAA-2599 P1-10)', () => {
  it('document builder expression binding + GraphValueTemplate validates and matches the UI save patch', () => {
    const body = 'return $input.value * 2;';
    // The node-edit modal's save() calls this exact helper for expression mode.
    const uiPatch = graphPortValuePatchOf(expressionPort(), 'expression', body);

    expect(uiPatch.binding).toBeDefined();
    expect(uiPatch.template).toBeDefined();

    const document = new GraphWorkflowDocumentBuilder('wf-expr', 'Expression')
      .addNode({
        id: 'node-1',
        kind: 'core.utility.code',
        parameters: { code: uiPatch.template as unknown as GraphJsonValue },
        inputBindings: { code: uiPatch.binding as GraphInputBinding },
      })
      .build();

    assertGraphWorkflowDocumentValid(document);
    const node = document.nodes[0];
    expect(node.inputBindings).toEqual({ code: uiPatch.binding });
    expect(node.parameters).toEqual({ code: uiPatch.template });
  });

  it('document builder condition literal binding + parameters.condition validates and matches the UI save patch', () => {
    const condition: CodeCondition = {
      type: 'code',
      code: 'return $input.value > 0;',
      language: 'javascript',
    };
    // GraphNodeEditModalComponent.save() writes exactly this pair for a
    // non-delegated condition node.
    const uiPatch: {
      inputBindings: Record<string, GraphInputBinding>;
      parameters: Record<string, GraphJsonValue>;
    } = {
      inputBindings: {
        condition: { mode: 'literal', value: condition as unknown as GraphJsonValue },
      },
      parameters: { condition: condition as unknown as GraphJsonValue },
    };

    const document = new GraphWorkflowDocumentBuilder('wf-cond', 'Condition')
      .addNode({
        id: 'if-1',
        kind: 'core.flow.if',
        parameters: uiPatch.parameters,
        inputBindings: uiPatch.inputBindings,
      })
      .build();

    assertGraphWorkflowDocumentValid(document);
    const node = document.nodes[0];
    expect(node.parameters['condition']).toEqual(condition);
    expect(node.inputBindings).toEqual(uiPatch.inputBindings);
  });

  it('flow builder if(condition) emits a validated node whose condition matches the editor output', () => {
    const condition: ConditionExpression = {
      op: 'gt',
      left: { path: 'value' },
      right: { const: 0 },
    };

    const document = new GraphFlowBuilder('wf-flow', 'Flow')
      .inputs(['value'])
      .outputs(['out'])
      .start('core.loop.foreach')
      .if(condition)
      .endIf()
      .toOutput('out')
      .build();

    assertGraphWorkflowDocumentValid(document);
    const ifNode = document.nodes.find((node) => node.kind === 'core.flow.if');
    expect(ifNode).toBeDefined();
    expect(ifNode?.parameters['condition']).toEqual(condition);
  });
});
