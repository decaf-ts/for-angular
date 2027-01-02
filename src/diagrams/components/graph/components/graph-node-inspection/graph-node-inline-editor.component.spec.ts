/**
 * @module for-angular/graph/components/graph-node-inspection/graph-node-inline-editor.component.spec
 * @summary Inline node editor — per-node editor state.
 * @description Proves that switching the open node in the split view never keeps the
 * previous node's editor state: each port field (model-builder widget and plain text),
 * and the condition editor, belongs to one node (A -> B with values, A -> B empty, back to A).
 * The condition editor also follows the kind of the open node, on screen and in what is saved.
 */
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import {
  PortDirection,
  type GraphNodeInstance,
  type GraphParameterDefinition,
  type GraphWorkflowDocument,
  type SwitchCaseCondition,
} from '@decaf-ts/as-graph/shared';
import { DcfModelBuilderComponent } from '@decaf-ts/for-angular/builders';

import { GraphNodeInlineEditorComponent } from './graph-node-inline-editor.component';
import { GraphPortFieldComponent } from '../graph-port-field/graph-port-field.component';
import { GraphConditionEditorComponent } from '../graph-condition-editor/graph-condition-editor.component';
import type { GraphNodeEditResult } from '../graph-node-edit-modal/graph-node-edit-modal.component';
import { graphNodeInlineSavePatchOf } from '../graph-node-shared/graph-node-inspection-state';
import { applyGraphDocumentCommand } from '../../document/GraphDocumentCommands';
import { GRAPH_MODEL_BUILDER_COMPONENT } from '../feature-host/graph-feature-components';
import { provideTestEngine } from '../../../../../tests/TestEngine';
import type { GraphDemoNodeData } from '../../types';

const MODEL_BUILDER_PORT = {
  property: 'structuredOutput',
  name: 'structuredOutput',
  label: 'Structured output',
  direction: PortDirection.INPUT,
  type: 'string',
  required: false,
  hidden: false,
  element: { tag: 'ngx-decaf-model-builder' },
};

const TEXT_PORT = {
  property: 'value',
  name: 'value',
  label: 'Value',
  direction: PortDirection.INPUT,
  type: 'text',
  required: false,
  hidden: false,
};

function nodeData(kind: string, title: string, ports: unknown[]): GraphDemoNodeData {
  return {
    title,
    description: title,
    kind,
    labels: [],
    ports: ports as GraphDemoNodeData['ports'],
    sourceClass: kind,
  };
}

function nodeInstance(id: string, kind: string, instance: Record<string, unknown> = {}): GraphNodeInstance {
  return { id, kind, parameters: {}, inputBindings: {}, ...instance } as unknown as GraphNodeInstance;
}

function mount(withModelBuilder: boolean): ComponentFixture<GraphNodeInlineEditorComponent> {
  TestBed.configureTestingModule({
    imports: [TranslateModule.forRoot()],
    providers: [
      provideRouter([]),
      ...(withModelBuilder
        ? [provideTestEngine(), { provide: GRAPH_MODEL_BUILDER_COMPONENT, useValue: DcfModelBuilderComponent }]
        : []),
    ],
  });
  return TestBed.createComponent(GraphNodeInlineEditorComponent);
}

async function openNode(
  fixture: ComponentFixture<GraphNodeInlineEditorComponent>,
  nodeId: string,
  data: GraphDemoNodeData,
  instance: GraphNodeInstance
): Promise<void> {
  fixture.componentRef.setInput('nodeId', nodeId);
  fixture.componentRef.setInput('nodeData', data);
  fixture.componentRef.setInput('nodeInstance', instance);
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
}

function portFieldOf(fixture: ComponentFixture<GraphNodeInlineEditorComponent>): GraphPortFieldComponent {
  return fixture.debugElement.query(By.directive(GraphPortFieldComponent)).componentInstance as GraphPortFieldComponent;
}

function builderOf(fixture: ComponentFixture<GraphNodeInlineEditorComponent>): DcfModelBuilderComponent {
  return fixture.debugElement.query(By.directive(DcfModelBuilderComponent))
    .componentInstance as DcfModelBuilderComponent;
}

describe('GraphNodeInlineEditorComponent — per-node editor state', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  describe('model-builder port', () => {
    const kind = 'core.agent.agent';
    const data = nodeData(kind, 'Agent', [MODEL_BUILDER_PORT]);
    const definitionOf = (model: string): Record<string, unknown> => ({
      model,
      modelConfig: {
        name: model,
        description: '',
        renderTag: 'ngx-decaf-crud-form',
        renderProps: {},
        layoutTag: '',
        layoutCols: 1,
        layoutRows: 1,
        listModelTag: '',
        hasUilayout: false,
      },
      properties: [],
    });

    it('shows node B definition after switching from node A and never saves A into B', async () => {
      const fixture = mount(true);
      const definitionA = definitionOf('NodeA');
      const definitionB = definitionOf('NodeB');
      const instanceA = nodeInstance('agent-a', kind, {
        parameters: { structuredOutput: definitionA },
        inputBindings: { structuredOutput: { mode: 'literal', value: definitionA } },
      });
      const instanceB = nodeInstance('agent-b', kind, {
        parameters: { structuredOutput: definitionB },
        inputBindings: { structuredOutput: { mode: 'literal', value: definitionB } },
      });

      await openNode(fixture, 'agent-a', data, instanceA);
      expect(builderOf(fixture).modelConfig().name).toBe('NodeA');

      await openNode(fixture, 'agent-b', data, instanceB);
      expect(builderOf(fixture).modelConfig().name).toBe('NodeB');
      expect(portFieldOf(fixture).definitionValue()).toEqual(definitionB);

      const builderB = builderOf(fixture);
      builderB.addProperty();
      builderB.handlePropertyName(0, 'id');
      builderB.handlePrimaryKeyChange(0, true);
      builderB.buildModel();
      fixture.detectChanges();

      const saved: GraphNodeEditResult[] = [];
      fixture.componentInstance.savedEvent.subscribe((result) => saved.push(result));
      fixture.componentInstance.save();
      expect(saved).toHaveLength(1);
      const binding = saved[0].inputBindings['structuredOutput'];
      const definition = ('value' in binding ? binding.value : undefined) as Record<string, unknown>;
      expect(definition['model']).toBe('NodeB');
      expect((definition['properties'] as Array<{ name: string }>).map((prop) => prop.name)).toEqual(['id']);
      fixture.destroy();
    });

    it('shows an empty builder when switching from a node with a definition to one without', async () => {
      const fixture = mount(true);
      const definitionA = definitionOf('NodeA');
      const instanceA = nodeInstance('agent-a', kind, {
        parameters: { structuredOutput: definitionA },
        inputBindings: { structuredOutput: { mode: 'literal', value: definitionA } },
      });
      const instanceB = nodeInstance('agent-b', kind);

      await openNode(fixture, 'agent-a', data, instanceA);
      expect(builderOf(fixture).modelConfig().name).toBe('NodeA');

      await openNode(fixture, 'agent-b', data, instanceB);
      expect(builderOf(fixture).modelConfig().name).toBe('');
      expect(portFieldOf(fixture).definitionValue()).toBeNull();
      expect(portFieldOf(fixture)._value()).toBe('');
      fixture.destroy();
    });

    it('shows node A definition again when switching back from a node without definition', async () => {
      const fixture = mount(true);
      const definitionA = definitionOf('NodeA');
      const instanceA = nodeInstance('agent-a', kind, {
        parameters: { structuredOutput: definitionA },
        inputBindings: { structuredOutput: { mode: 'literal', value: definitionA } },
      });
      const instanceB = nodeInstance('agent-b', kind);

      await openNode(fixture, 'agent-a', data, instanceA);
      await openNode(fixture, 'agent-b', data, instanceB);
      await openNode(fixture, 'agent-a', data, instanceA);

      expect(builderOf(fixture).modelConfig().name).toBe('NodeA');
      expect(portFieldOf(fixture).definitionValue()).toEqual(definitionA);
      fixture.destroy();
    });
  });

  describe('plain text port', () => {
    const kind = 'core.flow.log';
    const data = nodeData(kind, 'Log', [TEXT_PORT]);
    const literalOf = (value: string): GraphNodeInstance =>
      nodeInstance('log-a', kind, { inputBindings: { value: { mode: 'literal', value } } });

    it('shows node B value after switching from node A', async () => {
      const fixture = mount(false);
      await openNode(fixture, 'log-a', data, literalOf('alpha'));
      expect(portFieldOf(fixture)._value()).toBe('alpha');

      await openNode(fixture, 'log-b', data, { ...literalOf('beta'), id: 'log-b' });
      expect(portFieldOf(fixture)._value()).toBe('beta');
      fixture.destroy();
    });

    it('shows an empty field when switching to a node without a value', async () => {
      const fixture = mount(false);
      await openNode(fixture, 'log-a', data, literalOf('alpha'));

      await openNode(fixture, 'log-b', data, nodeInstance('log-b', kind));
      expect(portFieldOf(fixture)._value()).toBe('');
      fixture.destroy();
    });

    it('shows node A value again when switching back', async () => {
      const fixture = mount(false);
      await openNode(fixture, 'log-a', data, literalOf('alpha'));
      await openNode(fixture, 'log-b', data, nodeInstance('log-b', kind));
      await openNode(fixture, 'log-a', data, literalOf('alpha'));

      expect(portFieldOf(fixture)._value()).toBe('alpha');
      fixture.destroy();
    });
    it('flat variant drops the repeated node title and passes the flat look to the port fields', async () => {
      const fixture = mount(false);
      fixture.componentInstance.flat = true;
      await openNode(fixture, 'log-a', nodeData(kind, 'Repeated Title', [TEXT_PORT]), literalOf('alpha'));

      expect(fixture.nativeElement.querySelector('header')).toBeNull();
      expect(fixture.nativeElement.textContent).not.toContain('Repeated Title');
      expect(portFieldOf(fixture).flat).toBe(true);
      fixture.destroy();
    });
  });

  describe('shared port and parameter ids', () => {
    const kind = 'core.utility.code';
    const CODE_PORT = {
      property: 'code',
      name: 'code',
      label: 'Code',
      direction: PortDirection.INPUT,
      type: 'code',
      required: true,
      hidden: false,
      element: { tag: 'code-editor' },
      graph: { direction: PortDirection.INPUT, userControlled: true },
    };
    const TIMEOUT_PORT = {
      property: 'timeoutMs',
      name: 'timeoutMs',
      label: 'Timeout',
      direction: PortDirection.INPUT,
      type: 'number',
      required: false,
      hidden: false,
    };
    const PARAMETER_DEFS = [
      { type: 'code', id: 'code', label: 'Code', required: true, language: 'javascript' },
      { type: 'number', id: 'timeoutMs', label: 'Timeout', required: false },
      { type: 'options', id: 'language', label: 'Language', required: true, defaultValue: 'javascript' },
    ] as GraphParameterDefinition[];
    const data = nodeData(kind, 'Split', [CODE_PORT, TIMEOUT_PORT]);
    const HOSTS = [
      { host: 'dialog', flat: true },
      { host: 'sidebar', flat: false },
    ];

    function openWithParameters(
      fixture: ComponentFixture<GraphNodeInlineEditorComponent>,
      instance: GraphNodeInstance,
      flat = false
    ): void {
      fixture.componentRef.setInput('flat', flat);
      fixture.componentRef.setInput('parameterDefs', PARAMETER_DEFS);
      fixture.componentRef.setInput('nodeId', instance.id);
      fixture.componentRef.setInput('nodeData', data);
      fixture.componentRef.setInput('nodeInstance', instance);
      fixture.detectChanges();
    }

    function savedOf(fixture: ComponentFixture<GraphNodeInlineEditorComponent>): GraphNodeEditResult {
      const saved: GraphNodeEditResult[] = [];
      fixture.componentInstance.savedEvent.subscribe((result) => saved.push(result));
      fixture.componentInstance.save();
      expect(saved).toHaveLength(1);
      return saved[0];
    }

    function codeFieldOf(fixture: ComponentFixture<GraphNodeInlineEditorComponent>): GraphPortFieldComponent {
      return fixture.debugElement.queryAll(By.directive(GraphPortFieldComponent))[0]
        .componentInstance as GraphPortFieldComponent;
    }

    /** Applies one saved inline patch through the document reducer and returns the stored node. */
    function storedNodeOf(instance: GraphNodeInstance, result: GraphNodeEditResult): GraphNodeInstance {
      const document = {
        id: 'wf-clear-field',
        name: 'Clear field',
        inputs: [],
        outputs: [],
        nodes: [instance],
        edges: [],
      } as unknown as GraphWorkflowDocument;
      const next = applyGraphDocumentCommand(document, {
        type: 'node.update',
        nodeId: instance.id,
        patch: graphNodeInlineSavePatchOf(result),
      });
      return next!.nodes[0];
    }

    it('renders a manifest parameter id that matches a port only once, as the port field', () => {
      const fixture = mount(false);
      openWithParameters(fixture, nodeInstance('code-a', kind));

      expect(fixture.componentInstance.parameterFields().map((field) => field.id)).toEqual(['language']);
      expect(fixture.nativeElement.querySelectorAll('ngx-decaf-graph-port-field')).toHaveLength(2);
      const parameterLabels = [...fixture.nativeElement.querySelectorAll('label')].map((label) =>
        String(label.textContent).trim()
      );
      expect(parameterLabels).not.toContain('Code');
      expect(parameterLabels).not.toContain('Timeout');
      expect(parameterLabels).toContain('Language');
      fixture.destroy();
    });

    it.each(HOSTS)(
      'saves the edited literal port value to both surfaces in the $host host',
      async ({ flat }) => {
        const fixture = mount(false);
        openWithParameters(
          fixture,
          nodeInstance('code-a', kind, {
            inputBindings: { code: { mode: 'literal', value: 'port copy' } },
            parameters: { code: 'parameter copy', language: 'javascript' },
          }),
          flat
        );
        await fixture.whenStable();
        fixture.detectChanges();

        const field = codeFieldOf(fixture);
        expect(field._value()).toBe('port copy');
        field.setValueMode('literal');
        field.onValueChange('edited code');
        fixture.detectChanges();

        const result = savedOf(fixture);
        expect(result.inputBindings['code']).toEqual({ mode: 'literal', value: 'edited code' });
        expect(result.parameters['code']).toBe('edited code');
        expect(result.parameters['language']).toBe('javascript');
        fixture.destroy();
      }
    );

    it.each(HOSTS)(
      'saves the edited expression port value to both surfaces in the $host host',
      async ({ flat }) => {
        const fixture = mount(false);
        openWithParameters(
          fixture,
          nodeInstance('code-a', kind, {
            inputBindings: { code: { mode: 'literal', value: 'port copy' } },
            parameters: { code: 'parameter copy', language: 'javascript' },
          }),
          flat
        );
        await fixture.whenStable();
        fixture.detectChanges();

        const field = codeFieldOf(fixture);
        field.setValueMode('expression');
        field.onCodeChange('return $input.x * 2;');
        fixture.detectChanges();

        const result = savedOf(fixture);
        expect(result.inputBindings['code']).toEqual({ mode: 'expression', expression: 'return $input.x * 2;' });
        expect(result.parameters['code']).toEqual({
          mode: 'expression',
          expression: 'return $input.x * 2;',
          language: 'javascript',
        });
        expect(result.parameters['language']).toBe('javascript');
        fixture.destroy();
      }
    );

    it.each(HOSTS)(
      'saves the edited template port value to both surfaces in the $host host',
      async ({ flat }) => {
        const fixture = mount(false);
        openWithParameters(
          fixture,
          nodeInstance('code-a', kind, {
            inputBindings: { code: { mode: 'literal', value: 'port copy' } },
            parameters: { code: 'parameter copy', language: 'javascript' },
          }),
          flat
        );
        await fixture.whenStable();
        fixture.detectChanges();

        const field = codeFieldOf(fixture);
        field.setValueMode('template');
        field.onCodeChange('Hi {{ $input.name }}');
        fixture.detectChanges();

        const result = savedOf(fixture);
        expect(result.inputBindings['code']).toBeUndefined();
        expect(result.parameters['code']).toEqual({
          mode: 'template',
          expression: 'Hi {{ $input.name }}',
          language: 'text',
        });
        expect(result.parameters['language']).toBe('javascript');
        fixture.destroy();
      }
    );

    it.each(HOSTS)(
      'initialises from the only stored copy and keeps it on save in the $host host',
      async ({ flat }) => {
        const parameterOnly = mount(false);
        openWithParameters(parameterOnly, nodeInstance('code-a', kind, { parameters: { code: 'only parameter' } }), flat);
        await parameterOnly.whenStable();
        expect(codeFieldOf(parameterOnly)._value()).toBe('only parameter');
        const fromParameter = savedOf(parameterOnly);
        expect(fromParameter.inputBindings['code']).toEqual({ mode: 'literal', value: 'only parameter' });
        expect(fromParameter.parameters['code']).toBe('only parameter');
        parameterOnly.destroy();
        TestBed.resetTestingModule();

        const bindingOnly = mount(false);
        openWithParameters(
          bindingOnly,
          nodeInstance('code-b', kind, { inputBindings: { code: { mode: 'literal', value: 'only binding' } } }),
          flat
        );
        await bindingOnly.whenStable();
        expect(codeFieldOf(bindingOnly)._value()).toBe('only binding');
        const fromBinding = savedOf(bindingOnly);
        expect(fromBinding.inputBindings['code']).toEqual({ mode: 'literal', value: 'only binding' });
        expect(fromBinding.parameters['code']).toBe('only binding');
        bindingOnly.destroy();
        TestBed.resetTestingModule();

        const templateOnly = mount(false);
        const template = { mode: 'template', expression: 'Hi {{ $input.x }}', language: 'text' };
        openWithParameters(
          templateOnly,
          nodeInstance('code-c', kind, { parameters: { code: template } }),
          flat
        );
        await templateOnly.whenStable();
        expect(codeFieldOf(templateOnly)._value()).toBe('Hi {{ $input.x }}');
        expect(codeFieldOf(templateOnly).valueMode()).toBe('template');
        const fromTemplate = savedOf(templateOnly);
        expect(fromTemplate.inputBindings['code']).toBeUndefined();
        expect(fromTemplate.parameters['code']).toEqual(template);
        templateOnly.destroy();
      }
    );

    it.each(HOSTS)(
      'shows and saves the binding value when a template copy differs in the $host host',
      async ({ flat }) => {
        const fixture = mount(false);
        const staleTemplate = { mode: 'template', expression: 'stale {{ $input.x }}', language: 'text' };
        openWithParameters(
          fixture,
          nodeInstance('code-a', kind, {
            inputBindings: { code: { mode: 'literal', value: 'bound value' } },
            parameters: { code: staleTemplate },
          }),
          flat
        );
        await fixture.whenStable();
        fixture.detectChanges();

        const field = codeFieldOf(fixture);
        expect(field._value()).toBe('bound value');
        expect(field.valueMode()).toBe('literal');
        const result = savedOf(fixture);
        expect(result.inputBindings['code']).toEqual({ mode: 'literal', value: 'bound value' });
        expect(result.parameters['code']).toBe('bound value');
        fixture.destroy();
      }
    );

    it.each(HOSTS)(
      'clears a literal port to an explicit empty binding and deletes its parameter copy through node.update in the $host host',
      async ({ flat }) => {
        const fixture = mount(false);
        const original = nodeInstance('code-a', kind, {
          inputBindings: { code: { mode: 'literal', value: 'old code' } },
          parameters: { code: 'old code', language: 'javascript' },
          metadata: { defaultCode: 'return 1;' },
        });
        openWithParameters(fixture, original, flat);
        await fixture.whenStable();
        fixture.detectChanges();

        const field = codeFieldOf(fixture);
        expect(field._value()).toBe('old code');
        field.setValueMode('literal');
        field.onValueChange('');
        fixture.detectChanges();

        const stored = storedNodeOf(original, savedOf(fixture));
        expect(stored.inputBindings?.['code']).toEqual({ mode: 'literal', value: '' });
        expect(stored.parameters).toEqual({ language: 'javascript' });

        TestBed.resetTestingModule();
        const reopened = mount(false);
        openWithParameters(reopened, stored, flat);
        await reopened.whenStable();
        expect(codeFieldOf(reopened)._value()).toBe('');
        expect(codeFieldOf(reopened).valueMode()).toBe('literal');
        reopened.destroy();
        fixture.destroy();
      }
    );

    it.each(HOSTS)(
      'clears a parameter-only port copy through node.update and reopens empty in the $host host',
      async ({ flat }) => {
        const fixture = mount(false);
        const original = nodeInstance('code-a', kind, {
          parameters: { code: 'only copy', language: 'javascript' },
        });
        openWithParameters(fixture, original, flat);
        await fixture.whenStable();
        fixture.detectChanges();

        const field = codeFieldOf(fixture);
        expect(field._value()).toBe('only copy');
        field.setValueMode('literal');
        field.onValueChange('');
        fixture.detectChanges();

        const stored = storedNodeOf(original, savedOf(fixture));
        expect(stored.inputBindings?.['code']).toEqual({ mode: 'literal', value: '' });
        expect(stored.parameters).toEqual({ language: 'javascript' });

        TestBed.resetTestingModule();
        const reopened = mount(false);
        openWithParameters(reopened, stored, flat);
        await reopened.whenStable();
        expect(codeFieldOf(reopened)._value()).toBe('');
        reopened.destroy();
        fixture.destroy();
      }
    );
  });

  describe('condition editor', () => {
    const kind = 'core.flow.if';
    const data = nodeData(kind, 'If', []);

    it('shows node B condition after switching from node A', async () => {
      const fixture = mount(false);
      const conditionA = { op: 'eq', left: { path: 'email' }, right: { const: 'a' } };
      const conditionB = { op: 'eq', left: { path: 'name' }, right: { const: 'b' } };
      const conditionEditorOf = (): GraphConditionEditorComponent =>
        fixture.debugElement.query(By.directive(GraphConditionEditorComponent))
          .componentInstance as GraphConditionEditorComponent;

      await openNode(fixture, 'if-a', data, nodeInstance('if-a', kind, { parameters: { condition: conditionA } }));
      expect(conditionEditorOf().leftPath()).toBe('email');

      await openNode(fixture, 'if-b', data, nodeInstance('if-b', kind, { parameters: { condition: conditionB } }));
      expect(conditionEditorOf().leftPath()).toBe('name');

      await openNode(fixture, 'if-a', data, nodeInstance('if-a', kind, { parameters: { condition: conditionA } }));
      expect(conditionEditorOf().leftPath()).toBe('email');
      fixture.destroy();
    });

    describe('follows the kind of the open node', () => {
      const commonKind = 'core.flow.log';
      const commonData = nodeData(commonKind, 'Log', [TEXT_PORT]);
      const conditionA = { op: 'eq', left: { path: 'email' }, right: { const: 'a' } };
      const conditionB = { op: 'eq', left: { path: 'name' }, right: { const: 'b' } };
      const edited = { op: 'eq', left: { path: 'edited' }, right: { const: 'x' } };
      const nodeA = nodeInstance('if-a', kind, { parameters: { condition: conditionA } });
      const nodeB = nodeInstance('if-b', kind, { parameters: { condition: conditionB } });
      const common = nodeInstance('log-a', commonKind);

      const editorOf = (
        fixture: ComponentFixture<GraphNodeInlineEditorComponent>
      ): GraphConditionEditorComponent | undefined =>
        fixture.debugElement.query(By.directive(GraphConditionEditorComponent))?.componentInstance;

      const editCondition = (fixture: ComponentFixture<GraphNodeInlineEditorComponent>): void =>
        fixture.componentInstance.onConditionChange({ condition: edited as SwitchCaseCondition, valid: true });

      const saveOf = (fixture: ComponentFixture<GraphNodeInlineEditorComponent>): GraphNodeEditResult => {
        const saved: GraphNodeEditResult[] = [];
        const subscription = fixture.componentInstance.savedEvent.subscribe((result) => saved.push(result));
        (fixture.nativeElement.querySelector('header ngx-decaf-button:last-of-type button') as HTMLButtonElement).click();
        subscription.unsubscribe();
        expect(saved).toHaveLength(1);
        return saved[0];
      };

      it('removes the editor when going from a condition node to a common node', async () => {
        const fixture = mount(false);
        await openNode(fixture, 'if-a', data, nodeA);
        expect(editorOf(fixture)).toBeDefined();

        await openNode(fixture, 'log-a', commonData, common);
        expect(editorOf(fixture)).toBeUndefined();
        fixture.destroy();
      });

      it('never saves a condition into a common node opened after a condition node', async () => {
        const fixture = mount(false);
        await openNode(fixture, 'if-a', data, nodeA);
        editCondition(fixture);

        await openNode(fixture, 'log-a', commonData, common);
        expect(saveOf(fixture).parameters).not.toHaveProperty('condition');

        editCondition(fixture);
        const result = saveOf(fixture);
        expect(result.nodeId).toBe('log-a');
        expect(result.parameters).not.toHaveProperty('condition');
        fixture.destroy();
      });

      it.each(['core.flow.if', 'core.loop.while', 'core.loop.until'])(
        'shows and saves the condition of a %s node opened after a common node',
        async (conditionKind) => {
          const fixture = mount(false);
          await openNode(fixture, 'log-a', commonData, common);
          expect(editorOf(fixture)).toBeUndefined();

          await openNode(fixture, 'if-b', nodeData(conditionKind, 'Condition', []), { ...nodeB, kind: conditionKind });
          expect(editorOf(fixture)?.leftPath()).toBe('name');
          expect(saveOf(fixture).parameters?.['condition']).toEqual(conditionB);

          editCondition(fixture);
          const result = saveOf(fixture);
          expect(result.nodeId).toBe('if-b');
          expect(result.parameters?.['condition']).toEqual(edited);
          fixture.destroy();
        }
      );

      it('never saves the condition edited in node A into another condition node', async () => {
        const fixture = mount(false);
        await openNode(fixture, 'if-a', data, nodeA);
        editCondition(fixture);

        await openNode(fixture, 'if-b', data, nodeB);
        expect(editorOf(fixture)?.leftPath()).toBe('name');
        const result = saveOf(fixture);
        expect(result.nodeId).toBe('if-b');
        expect(result.parameters?.['condition']).toEqual(conditionB);

        editCondition(fixture);
        await openNode(fixture, 'if-c', data, nodeInstance('if-c', kind));
        expect(editorOf(fixture)?.leftPath()).toBe('');
        expect(saveOf(fixture).parameters).not.toHaveProperty('condition');
        fixture.destroy();
      });
    });
  });
});
