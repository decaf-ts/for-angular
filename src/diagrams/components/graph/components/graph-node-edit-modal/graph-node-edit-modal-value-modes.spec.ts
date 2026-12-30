/**
 * @module for-angular/graph/components/graph-node-edit-modal/graph-node-edit-modal-value-modes.spec
 * @summary Editor-writable expression bindings, `GraphValueTemplate`
 * parameters, and if/while/until condition wiring (DECAF-50 §13 gaps 2 & 3).
 * @description Proves the node edit modal writes the full value-input-mode
 * contract on save (edge/literal/expression bindings plus persisted
 * `GraphValueTemplate` parameters), gates parameter rows through the declarative
 * visibility DSL, and persists a `CodeCondition` into `parameters.condition` for
 * condition nodes.
 */
import { vi } from 'vitest';
import type { Mock } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { ModalController } from '@ionic/angular';
import {
  PortDirection,
  type GraphParameterDefinition,
  type GraphInputBinding,
  type GraphJsonValue,
  type GraphWorkflowDocument,
} from '@decaf-ts/as-graph/shared';

import { GraphNodeEditModalComponent, type GraphNodeEditResult } from './graph-node-edit-modal.component';
import { applyGraphDocumentCommand } from '../../document/GraphDocumentCommands';
import type { GraphDemoNodeData } from '../../types';

/**
 * Builds a node-data fixture with the given kind and ports.
 * @param kind - The node kind/title.
 * @param ports - The port fixtures.
 * @return The node-data fixture.
 */
function nodeData(kind: string, ports: GraphDemoNodeData['ports']): GraphDemoNodeData {
  return {
    title: kind,
    description: kind,
    kind,
    labels: [],
    ports,
    sourceClass: kind,
  };
}

function codePort() {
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
  } as GraphDemoNodeData['ports'][number];
}

/** Mounts the modal with the given inputs and captures the dismiss payload. */
function render(overrides: {
  kind?: string;
  ports?: GraphDemoNodeData['ports'];
  parameterDefs?: GraphParameterDefinition[];
  parameters?: Record<string, unknown>;
  inputBindings?: Record<string, GraphInputBinding>;
  metadata?: Record<string, GraphJsonValue>;
}): {
  fixture: ComponentFixture<GraphNodeEditModalComponent>;
  dismiss: Mock;
} {
  const dismiss = vi.fn();
  TestBed.configureTestingModule({
    imports: [TranslateModule.forRoot()],
    providers: [{ provide: ModalController, useValue: { dismiss } }, provideRouter([])],
  });
  const fixture = TestBed.createComponent(GraphNodeEditModalComponent);
  const kind = overrides.kind ?? 'core.utility.code';
  fixture.componentRef.setInput('nodeId', 'node-1');
  fixture.componentRef.setInput('nodeData', nodeData(kind, overrides.ports ?? []));
  fixture.componentRef.setInput('nodeInstance', {
    id: 'node-1',
    kind,
    parameters: overrides.parameters ?? {},
    ...(overrides.inputBindings ? { inputBindings: overrides.inputBindings } : {}),
    ...(overrides.metadata ? { metadata: overrides.metadata } : {}),
  });
  fixture.componentRef.setInput('parameterDefs', overrides.parameterDefs ?? []);
  fixture.detectChanges();
  return { fixture, dismiss };
}

/** Returns the `GraphNodeEditResult` the modal dismissed with. */
function savedResult(dismiss: Mock): GraphNodeEditResult {
  expect(dismiss).toHaveBeenCalledTimes(1);
  return dismiss.mock.calls[0][0] as GraphNodeEditResult;
}

describe('GraphNodeEditModalComponent — value modes & condition wiring (DECAF-50 §13)', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('writes an expression binding and a persisted GraphValueTemplate on save', () => {
    const { fixture, dismiss } = render({ ports: [codePort()] });

    fixture.componentInstance.onFieldModeChange({ property: 'code', mode: 'expression' });
    fixture.componentInstance.onFieldChange({
      property: 'code',
      value: 'return $input.value * 2;',
      useAsPort: false,
    });
    fixture.componentInstance.save();

    const result = savedResult(dismiss);
    expect(result.inputBindings['code']).toEqual({
      mode: 'expression',
      expression: 'return $input.value * 2;',
    });
    expect(result.parameters['code']).toEqual({
      mode: 'expression',
      expression: 'return $input.value * 2;',
      language: 'javascript',
    });
  });

  it('writes a persisted template parameter in template mode', () => {
    const { fixture, dismiss } = render({ ports: [codePort()] });

    fixture.componentInstance.onFieldModeChange({ property: 'code', mode: 'template' });
    fixture.componentInstance.onFieldChange({
      property: 'code',
      value: 'Hello {{ $input.name }}',
      useAsPort: false,
    });
    fixture.componentInstance.save();

    const result = savedResult(dismiss);
    expect(result.inputBindings['code']).toBeUndefined();
    expect(result.parameters['code']).toEqual({
      mode: 'template',
      expression: 'Hello {{ $input.name }}',
      language: 'text',
    });
  });

  it('seeds the mode and body from an existing persisted template', () => {
    const { fixture } = render({
      ports: [codePort()],
      parameters: {
        code: { mode: 'template', expression: 'Hi {{ $input.x }}', language: 'text' },
      },
    });

    expect(fixture.componentInstance._portValueModes()['code']).toBe('template');
    expect(fixture.componentInstance._values()['code']).toBe('Hi {{ $input.x }}');
  });

  it('keeps a cleared code binding empty instead of prefilling the parameter copy or metadata defaultCode', () => {
    const { fixture } = render({
      ports: [codePort()],
      parameters: { code: 'stale copy' },
      inputBindings: { code: { mode: 'literal', value: '' } },
      metadata: { defaultCode: 'return 1;' },
    });

    expect(fixture.componentInstance.fieldConfigs()[0].value).toBe('');
    expect(fixture.componentInstance._values()['code']).toBeUndefined();
  });

  it('clears a literal port to an explicit empty binding and deletes its parameter copy through node.update', () => {
    const textPort = {
      property: 'value',
      name: 'value',
      label: 'Value',
      direction: PortDirection.INPUT,
      type: 'text',
      required: false,
      hidden: false,
    } as GraphDemoNodeData['ports'][number];
    const original = {
      id: 'node-1',
      kind: 'core.flow.log',
      parameters: { value: 'old value', other: 'kept' },
      inputBindings: { value: { mode: 'literal', value: 'old value' } },
    };
    const { fixture, dismiss } = render({
      kind: 'core.flow.log',
      ports: [textPort],
      parameters: { value: 'old value', other: 'kept' },
      inputBindings: { value: { mode: 'literal', value: 'old value' } },
    });

    fixture.componentInstance.onFieldModeChange({ property: 'value', mode: 'literal' });
    fixture.componentInstance.onFieldChange({ property: 'value', value: '', useAsPort: false });
    fixture.componentInstance.save();

    const result = savedResult(dismiss);
    expect(result.inputBindings['value']).toEqual({ mode: 'literal', value: '' });
    expect(result.parameters['value']).toBeNull();
    expect(result.parameters['other']).toBe('kept');

    const next = applyGraphDocumentCommand(
      {
        id: 'wf-clear',
        name: 'Clear',
        inputs: [],
        outputs: [],
        nodes: [original],
        edges: [],
      } as unknown as GraphWorkflowDocument,
      {
        type: 'node.update',
        nodeId: 'node-1',
        patch: { inputBindings: result.inputBindings, parameters: result.parameters },
      }
    );
    const stored = next!.nodes[0];
    expect(stored.inputBindings?.['value']).toEqual({ mode: 'literal', value: '' });
    expect(stored.parameters).toEqual({ other: 'kept' });
  });

  it('persists a CodeCondition into parameters.condition for a condition node', () => {
    const { fixture, dismiss } = render({ kind: 'core.flow.if', ports: [codePort()] });

    expect(fixture.componentInstance.isConditionNode()).toBe(true);
    fixture.componentInstance.onConditionChange({
      condition: { type: 'code', code: 'return $input.value > 0;', language: 'javascript' },
      valid: true,
    });
    fixture.componentInstance.save();

    const result = savedResult(dismiss);
    expect(result.parameters['condition']).toEqual({
      type: 'code',
      code: 'return $input.value > 0;',
      language: 'javascript',
    });
  });

  it('blocks save while a condition node has an invalid condition', () => {
    const { fixture, dismiss } = render({ kind: 'core.loop.while', ports: [codePort()] });

    fixture.componentInstance.onConditionChange({
      condition: { type: 'code', code: '', language: 'javascript' },
      valid: false,
    });
    fixture.componentInstance.save();

    expect(dismiss).not.toHaveBeenCalled();
  });

  it('gates parameter rows through the declarative visibility DSL', () => {
    const parameterDefs: GraphParameterDefinition[] = [
      { id: 'mode', label: 'Mode', type: 'string', defaultValue: 'a' },
      {
        id: 'detail',
        label: 'Detail',
        type: 'string',
        visibility: { op: 'eq', parameter: 'mode', value: 'b' },
      },
    ];

    const { fixture } = render({ parameterDefs, parameters: { mode: 'a' } });

    expect(fixture.componentInstance.parameterFields().map((field) => field.id)).toEqual(['mode']);
  });

  it('renders a hidden parameter when its visibility expression holds', () => {
    const parameterDefs: GraphParameterDefinition[] = [
      { id: 'mode', label: 'Mode', type: 'string', defaultValue: 'a' },
      {
        id: 'detail',
        label: 'Detail',
        type: 'string',
        visibility: { op: 'eq', parameter: 'mode', value: 'b' },
      },
    ];

    const { fixture } = render({ parameterDefs, parameters: { mode: 'b' } });

    expect(fixture.componentInstance.parameterFields().map((field) => field.id)).toEqual(['detail', 'mode']);
  });

  describe('core.loop.foreach condition wiring (SAA-2599 P1-10)', () => {
    function portDef(
      overrides: Partial<GraphDemoNodeData['ports'][number]> & {
        property: string;
        direction: GraphDemoNodeData['ports'][number]['direction'];
      }
    ): GraphDemoNodeData['ports'][number] {
      return {
        name: overrides.property,
        label: overrides.property,
        required: false,
        hidden: false,
        ...overrides,
      } as GraphDemoNodeData['ports'][number];
    }

    function foreachPorts(): GraphDemoNodeData['ports'] {
      return [
        portDef({
          property: 'condition',
          direction: PortDirection.INPUT,
          type: 'code',
          element: { tag: 'code-editor' },
          graph: { direction: PortDirection.INPUT, userControlled: true },
        }),
        portDef({ property: 'items', direction: PortDirection.INPUT, type: 'array' }),
        portDef({ property: 'completed', direction: PortDirection.OUTPUT, type: 'array' }),
      ];
    }

    function foreachParameterDefs(): GraphParameterDefinition[] {
      return [
        { id: 'condition', label: 'Condition', type: 'code', language: 'javascript' },
        { id: 'items', label: 'Items', type: 'collection' },
        { id: 'maxIterations', label: 'Max iterations', type: 'number' },
      ];
    }

    it('treats core.loop.foreach as a condition node with loop scopes', () => {
      const { fixture } = render({ kind: 'core.loop.foreach', ports: foreachPorts() });

      expect(fixture.componentInstance.isConditionNode()).toBe(true);
      const properties = fixture.componentInstance.conditionInputProperties();
      expect(properties).toEqual(expect.arrayContaining(['state', 'item', 'index', 'items']));
      expect(properties).not.toContain('condition');
    });

    it('does not duplicate the condition port or input ports in field/parameter rows', () => {
      const { fixture } = render({
        kind: 'core.loop.foreach',
        ports: foreachPorts(),
        parameterDefs: foreachParameterDefs(),
      });

      expect(fixture.componentInstance.inputPorts().map((port) => port.property)).toEqual(['items']);
      expect(fixture.componentInstance.fieldConfigs().map((field) => field.port.property)).not.toContain('condition');
      expect(fixture.componentInstance.configurableParameterDefs().map((param) => param.id)).toEqual(['maxIterations']);
      expect(fixture.componentInstance.parameterFields().map((field) => field.id)).toEqual(['maxIterations']);
    });

    it('delegates the condition to an upstream edge binding', () => {
      const { fixture, dismiss } = render({
        kind: 'core.loop.foreach',
        ports: foreachPorts(),
        parameterDefs: foreachParameterDefs(),
      });

      fixture.componentInstance.onConditionDelegatedChange(true);
      fixture.componentInstance.save();

      const result = savedResult(dismiss);
      expect(result.inputBindings['condition']).toEqual({ mode: 'edge' });
      expect(result.parameters['condition']).toBeUndefined();
      expect(result.inputBindings['items']).toBeUndefined();
    });

    it('writes a literal condition binding plus parameters.condition when not delegated', () => {
      const { fixture, dismiss } = render({
        kind: 'core.loop.foreach',
        ports: foreachPorts(),
        parameterDefs: foreachParameterDefs(),
      });
      const condition = {
        op: 'gt' as const,
        left: { path: 'item' },
        right: { const: 1 },
      };

      fixture.componentInstance.onConditionChange({ condition, valid: true });
      fixture.componentInstance.save();

      const result = savedResult(dismiss);
      expect(result.parameters['condition']).toEqual(condition);
      expect(result.inputBindings['condition']).toEqual({ mode: 'literal', value: condition });
    });
  });
});
