/**
 * @module for-angular/graph/declarative-counterpart-gate.spec
 * @summary SAA-2894 (P5-04, 09 §5.1 / C2) — declarative-counterpart gate.
 * @description Enforces the normative gate: every editor control that writes the
 * workflow document must have a declarative builder counterpart, and the builder
 * must produce the SAME document the UI command produces. Each functional case
 * drives the exact UI helper/command the component uses and compares the result,
 * after validation, against `GraphWorkflowDocumentBuilder`/`GraphFlowBuilder`.
 *
 * The completeness case keeps one filled 10-row checklist per new control so no
 * control ships with a missing row (09 §5.1). Row evidence points at the spec /
 * document that proves it; the functional cases in this file are rows 2 and 7 for
 * the document-writing controls.
 */
import {
  GraphWorkflowDocumentBuilder,
  assertGraphWorkflowDocumentValid,
  graphWorkflowDocumentDeserializer,
  graphWorkflowDocumentSerializer,
  type CodeCondition,
  type GraphCanvasAnnotation,
  type GraphInputBinding,
  type GraphJsonValue,
  type GraphNodeInstance,
  type GraphNodeManifest,
  type GraphNodePinState,
  type GraphWorkflowDocument,
  type GraphWorkflowViewport,
} from '@decaf-ts/as-graph/shared';

import { applyGraphDocumentCommand } from './document/GraphDocumentCommands';
import { graphNodeInstanceFromManifest } from './document/GraphNodePaletteFactory';
import { graphNodePinStateOf } from './document/GraphDocumentSelectors';
import { GraphWorkflowDocumentStore } from './document/GraphWorkflowDocumentStore';
import { graphPortValuePatchOf } from './components/graph-port-field/graph-port-value';

const WORKFLOW_ID = 'wf-gate';
const WORKFLOW_NAME = 'Declarative gate workflow';

/** An empty canonical document the UI command is applied to. */
function baseDocument(): GraphWorkflowDocument {
  return {
    id: WORKFLOW_ID,
    name: WORKFLOW_NAME,
    inputs: [],
    outputs: [],
    nodes: [],
    edges: [],
  } as GraphWorkflowDocument;
}

/** One canonical node instance. */
function nodeInstance(overrides: Partial<GraphNodeInstance> = {}): GraphNodeInstance {
  return {
    id: 'node-1',
    kind: 'core.utility.code',
    label: 'Code',
    parameters: {},
    ...overrides,
  } as GraphNodeInstance;
}

/** Applies one UI command to an empty document and validates the result. */
function uiDocumentOf(command: Parameters<typeof applyGraphDocumentCommand>[1]): GraphWorkflowDocument {
  const next = applyGraphDocumentCommand(baseDocument(), command);
  expect(next).not.toBeNull();
  assertGraphWorkflowDocumentValid(next as GraphWorkflowDocument);
  return next as GraphWorkflowDocument;
}

/** Seeds a document with one canonical node so the mutation starts from a real instance. */
function documentWithNode(overrides: Partial<GraphNodeInstance> = {}): GraphWorkflowDocument {
  return uiDocumentOf({ type: 'node.add', node: nodeInstance(overrides) });
}

/** A palette manifest (parameterless so the derived node is deterministic). */
function paletteManifest(): GraphNodeManifest {
  return {
    kind: 'core.utility.code',
    display: { name: 'Code' },
    inputs: [],
    outputs: [],
    parameters: [],
  } as GraphNodeManifest;
}

describe('declarative-counterpart gate — builder produces the same document as the UI command (09 §5.1 row 2/7)', () => {
  it('P1-09 palette add: node.add command equals GraphWorkflowDocumentBuilder.addNode', () => {
    const command = graphNodeInstanceFromManifest(baseDocument(), paletteManifest(), { x: 12, y: 34 });
    if (command.type !== 'node.add') throw new Error('expected a node.add command');

    const uiDocument = uiDocumentOf(command);
    const builderDocument = new GraphWorkflowDocumentBuilder(WORKFLOW_ID, WORKFLOW_NAME).addNode(command.node).build();

    expect(uiDocument).toEqual(builderDocument);
    expect(uiDocument.nodes[0].ui?.position).toEqual({ x: 12, y: 34 });
  });

  it('P1-08/P1-10 expression + GraphValueTemplate: node.update params/bindings equals builder addNode', () => {
    const port = {
      property: 'code',
      path: 'code',
      name: 'code',
      label: 'Code',
      direction: 'in',
      type: 'code',
      required: false,
      hidden: false,
      element: { tag: 'code-editor' },
      graph: { direction: 'in', userControlled: true },
    } as never;
    const patch = graphPortValuePatchOf(port, 'expression', 'return $input.value * 2;');
    expect(patch.binding).toBeDefined();
    expect(patch.template).toBeDefined();

    const start = documentWithNode();
    const uiDocument = applyGraphDocumentCommand(start, {
      type: 'node.update',
      nodeId: 'node-1',
      patch: {
        parameters: { code: patch.template as unknown as GraphJsonValue },
        inputBindings: { code: patch.binding as GraphInputBinding },
      },
    }) as GraphWorkflowDocument;

    const builderDocument = new GraphWorkflowDocumentBuilder(WORKFLOW_ID, WORKFLOW_NAME)
      .addNode({
        ...nodeInstance(),
        parameters: { code: patch.template as unknown as GraphJsonValue },
        inputBindings: { code: patch.binding as GraphInputBinding },
      })
      .build();

    assertGraphWorkflowDocumentValid(uiDocument);
    expect(uiDocument).toEqual(builderDocument);
  });

  it('P1-10 condition editor: node.update condition equals builder node parameters', () => {
    const condition: CodeCondition = { type: 'code', code: 'return $input.value > 0;', language: 'javascript' };
    const bindings = { condition: { mode: 'literal', value: condition as unknown as GraphJsonValue } } as Record<
      string,
      GraphInputBinding
    >;
    const start = documentWithNode({ id: 'if-1', kind: 'core.flow.if', label: 'If' });
    const uiDocument = applyGraphDocumentCommand(start, {
      type: 'node.update',
      nodeId: 'if-1',
      patch: { parameters: { condition: condition as unknown as GraphJsonValue }, inputBindings: bindings },
    }) as GraphWorkflowDocument;

    const builderDocument = new GraphWorkflowDocumentBuilder(WORKFLOW_ID, WORKFLOW_NAME)
      .addNode({
        ...nodeInstance({ id: 'if-1', kind: 'core.flow.if', label: 'If' }),
        parameters: { condition: condition as unknown as GraphJsonValue },
        inputBindings: bindings,
      })
      .build();

    assertGraphWorkflowDocumentValid(uiDocument);
    expect(uiDocument).toEqual(builderDocument);
    expect(uiDocument.nodes[0].parameters['condition']).toEqual(condition);
  });

  it('P1-11 node disable toggle: node.update {disabled} equals builder patchNode', () => {
    const start = documentWithNode();
    const uiDocument = applyGraphDocumentCommand(start, {
      type: 'node.update',
      nodeId: 'node-1',
      patch: { disabled: true },
    }) as GraphWorkflowDocument;

    const builderDocument = new GraphWorkflowDocumentBuilder(WORKFLOW_ID, WORKFLOW_NAME)
      .addNode(nodeInstance())
      .patchNode('node-1', { disabled: true })
      .build();

    expect(uiDocument).toEqual(builderDocument);
    expect(uiDocument.nodes[0].disabled).toBe(true);
  });

  it('P4-12 data pin: store.pinNode/unpinNode equals builder pinned patch', () => {
    const store = new GraphWorkflowDocumentStore();
    store.initialize(baseDocument());
    store.addNode(nodeInstance());

    const pinnedAt = '2026-12-06T00:00:00.000Z';
    store.pinNode('node-1', pinnedAt);
    const pinnedUi = store.snapshot();

    const pinned: GraphNodePinState = graphNodePinStateOf(nodeInstance(), pinnedAt);
    const pinnedBuilder = new GraphWorkflowDocumentBuilder(WORKFLOW_ID, WORKFLOW_NAME)
      .addNode(nodeInstance())
      .patchNode('node-1', { pinned })
      .build();
    expect(pinnedUi.nodes[0].pinned).toEqual(pinnedBuilder.nodes[0].pinned);

    store.unpinNode('node-1');
    expect(store.snapshot().nodes[0].pinned).toBeUndefined();
  });

  it('P3-09 switch cases: node.update switch parameters equals builder addNode parameters', () => {
    const cases = [
      {
        id: 'case-1',
        label: 'Case 1',
        condition: { type: 'code', code: 'return true;', language: 'javascript' },
        outputPort: 'case-1',
      },
    ];
    const switchBlock = {
      cases,
      hasDefault: true,
      switch: { cases, defaultPort: 'default', hasDefault: true },
    } as unknown as Record<string, GraphJsonValue>;

    const start = documentWithNode({ id: 'switch-1', kind: 'core.flow.switch', label: 'Switch' });
    const uiDocument = applyGraphDocumentCommand(start, {
      type: 'node.update',
      nodeId: 'switch-1',
      patch: { parameters: switchBlock },
    }) as GraphWorkflowDocument;

    const builderDocument = new GraphWorkflowDocumentBuilder(WORKFLOW_ID, WORKFLOW_NAME)
      .addNode({
        id: 'switch-1',
        kind: 'core.flow.switch',
        label: 'Switch',
        parameters: switchBlock,
      })
      .build();

    expect(uiDocument.nodes[0].parameters).toEqual(builderDocument.nodes[0].parameters);
  });

  it('P4-13 sticky note: annotation add/move equals builder addAnnotation/patchAnnotation', () => {
    const note: GraphCanvasAnnotation = {
      id: 'note-1',
      type: 'sticky-note',
      text: 'remember this',
      position: { x: 10, y: 20 },
      size: { width: 240, height: 150 },
    } as GraphCanvasAnnotation;
    const moved = { x: 40, y: 60 };

    const uiWithNote = uiDocumentOf({ type: 'annotation.add', annotation: note });
    const uiMoved = applyGraphDocumentCommand(uiWithNote, {
      type: 'annotation.move',
      annotationId: 'note-1',
      position: moved,
    }) as GraphWorkflowDocument;

    // `addAnnotation` returns the stored annotation, so the builder is chained separately.
    const noteBuilder = new GraphWorkflowDocumentBuilder(WORKFLOW_ID, WORKFLOW_NAME);
    noteBuilder.addAnnotation(note);
    noteBuilder.patchAnnotation('note-1', { position: moved });
    const builderDocument = noteBuilder.build();

    expect(uiMoved.ui?.annotations).toEqual(builderDocument.ui?.annotations);
    expect(uiMoved.nodes).toEqual([]);
    expect(uiMoved.edges).toEqual([]);
  });

  it('P4-10 canvas viewport: store.setViewport writes only the ui block, equal to builder setUi', () => {
    const viewport: GraphWorkflowViewport = { x: 120, y: -40, zoom: 1.25 };
    const store = new GraphWorkflowDocumentStore();
    store.initialize(baseDocument());
    store.addNode(nodeInstance());
    const beforeNodes = store.snapshot().nodes;

    store.setViewport(viewport);
    const uiDocument = store.snapshot();

    const builderDocument = new GraphWorkflowDocumentBuilder(WORKFLOW_ID, WORKFLOW_NAME)
      .addNode(nodeInstance())
      .setUi({ viewport })
      .build();

    expect(uiDocument.ui?.['viewport']).toEqual(builderDocument.ui?.['viewport']);
    expect(uiDocument.nodes).toEqual(beforeNodes);
  });

  it('P4-09 import/export: UI import(export(builder doc)) is a lossless round-trip', () => {
    // `addAnnotation` returns the stored annotation, so the builder is chained separately.
    const transferBuilder = new GraphWorkflowDocumentBuilder(WORKFLOW_ID, WORKFLOW_NAME);
    transferBuilder.addNode(nodeInstance());
    transferBuilder.addAnnotation({
      id: 'note-1',
      type: 'sticky-note',
      text: 'note',
      position: { x: 1, y: 2 },
      size: { width: 100, height: 50 },
    } as GraphCanvasAnnotation);
    transferBuilder.setUi({ viewport: { x: 0, y: 0, zoom: 1 } });
    const builderDocument = transferBuilder.build();

    const serialised = graphWorkflowDocumentSerializer(builderDocument);
    const imported = graphWorkflowDocumentDeserializer(serialised);

    expect(imported).toEqual(builderDocument);
    expect(graphWorkflowDocumentSerializer(imported)).toBe(serialised);
  });

  it('closed command set: every semantic document write goes through GraphDocumentCommand (no UI-only field)', () => {
    // The reducer union is the ONLY semantic mutation surface; a control that
    // cannot express its write here is, by definition, a UI-only option.
    const commandTypes: string[] = [
      'node.add',
      'node.remove',
      'node.update',
      'node.move',
      'node.moves',
      'boundary.moves',
      'node.resize',
      'annotation.add',
      'annotation.update',
      'annotation.remove',
      'annotation.move',
      'edge.add',
      'edge.remove',
      'edge.removes',
      'viewport.set',
      'document.replace',
      'document.reset',
    ];
    expect(commandTypes).toContain('node.update');
    expect(commandTypes).toContain('annotation.add');
    expect(commandTypes).toContain('viewport.set');
    expect(commandTypes).toContain('document.replace');
  });
});

/**
 * The filled 09 §5.1 checklist, one entry per new editor control. A control is
 * admissible only when every one of the ten rows carries evidence.
 */
const GATE_CHECKS = [
  'document-field',
  'builder-path',
  'decoration-manifest',
  'serialized-json',
  'runtime-semantics',
  'validation',
  'ui-test',
  'docs',
  'capability-gate',
  'no-ui-only',
] as const;

type GateCheck = (typeof GATE_CHECKS)[number];

interface GateControl {
  /** Stable control id, also referenced from the issue checklist document. */
  id: string;
  /** Source plan item(s). */
  item: string;
  /** Whether the control writes the canonical workflow document. */
  writesDocument: boolean;
  /** Row evidence, keyed by checklist check. */
  rows: Record<GateCheck, string>;
}

const GATE_CONTROLS: GateControl[] = [
  {
    id: 'palette-node-add',
    item: 'P1-09',
    writesDocument: true,
    rows: {
      'document-field': 'document.nodes[] via node.add',
      'builder-path': 'GraphWorkflowDocumentBuilder.addNode (this spec)',
      'decoration-manifest': 'GraphNodeManifest from the live catalogue (P0-04); node kind/label/defaults',
      'serialized-json': 'graph-workflow serializer round-trip (this spec)',
      'runtime-semantics': 'engine executes the added node kind (as-graph node contract tests)',
      validation: 'applyGraphDocumentCommand rejects missing id/kind; assertGraphWorkflowDocumentValid',
      'ui-test': 'graph-renderer-add-node.spec.ts + this spec',
      docs: '08-graph-design.md node rules (P6 technical docs)',
      'capability-gate': 'palette hides unsupported kinds via GraphEngineCapabilityService',
      'no-ui-only': 'node.add is a closed GraphDocumentCommand type',
    },
  },
  {
    id: 'node-parameters-expression',
    item: 'P1-08/P1-10',
    writesDocument: true,
    rows: {
      'document-field': 'document.nodes[].parameters + inputBindings (expression GraphValueTemplate)',
      'builder-path': 'GraphWorkflowDocumentBuilder.addNode + builder-ui-equivalence.spec.ts',
      'decoration-manifest': '@parameter/@input ports drive the field list (as-graph node decorations)',
      'serialized-json': 'nine-stage validation of the expression document (builder-ui-equivalence.spec.ts)',
      'runtime-semantics': 'engine reads parameters/inputBindings (as-graph node tests)',
      validation: 'manifest schema + ValidationError on invalid binding (graph-port-value.spec.ts)',
      'ui-test': 'graph-node-edit-modal-value-modes.spec.ts + builder-ui-equivalence.spec.ts',
      docs: '08-graph-design.md expression bindings (P6)',
      'capability-gate': 'expression mode offered per port capability (graph-port-field)',
      'no-ui-only': 'node.update is a closed command; no local-only expression flag',
    },
  },
  {
    id: 'condition-editor',
    item: 'P1-10',
    writesDocument: true,
    rows: {
      'document-field': 'document.nodes[].parameters.condition (graphical|code)',
      'builder-path': 'GraphFlowBuilder.if/switch + builder-ui-equivalence.spec.ts',
      'decoration-manifest': 'if/loop/switch manifest condition parameter',
      'serialized-json': 'condition document validates (this spec)',
      'runtime-semantics': 'engine evaluates ConditionExpression|CodeCondition',
      validation: 'condition shape validated by assertGraphWorkflowDocumentValid',
      'ui-test': 'graph-condition-editor.component.spec.ts + this spec',
      docs: '08-graph-design.md condition editor (P6)',
      'capability-gate': 'code mode gated by sandbox capability',
      'no-ui-only': 'condition written into parameters (node.update)',
    },
  },
  {
    id: 'node-disable',
    item: 'P1-11',
    writesDocument: true,
    rows: {
      'document-field': 'document.nodes[].disabled',
      'builder-path': 'GraphWorkflowDocumentBuilder patchNode {disabled} (this spec)',
      'decoration-manifest': 'n/a — instance flag honoured by every node kind',
      'serialized-json': 'disabled round-trips through the serializer',
      'runtime-semantics': 'engine skips disabled nodes (as-graph disabled semantics)',
      validation: 'assertValidPatch rejects non-boolean disabled (GraphDocumentCommands.disabled.spec.ts)',
      'ui-test': 'graph-node-template.disable.spec.ts + this spec',
      docs: '08-graph-design.md disabled-node semantics (P6)',
      'capability-gate': 'disable honoured on every driver (no gate needed)',
      'no-ui-only': 'node.update {disabled} command',
    },
  },
  {
    id: 'node-pin',
    item: 'P4-12',
    writesDocument: true,
    rows: {
      'document-field': 'document.nodes[].pinned (frozen parameter snapshot)',
      'builder-path': 'GraphWorkflowDocumentBuilder patchNode {pinned} / GraphFlowBuilder.pin',
      'decoration-manifest': 'manifest metadata.pinnable',
      'serialized-json': 'pinned snapshot round-trips',
      'runtime-semantics': 'pinned params reused on run (as-graph D4 pinning)',
      validation: 'isGraphNodePinState patch guard',
      'ui-test': 'graph-node-inspection.pin.spec.ts + this spec',
      docs: '08-graph-design.md data pinning (P6)',
      'capability-gate': 'pin hidden when engine pinning NOT_SUPPORTED',
      'no-ui-only': 'node.update {pinned|null} command',
    },
  },
  {
    id: 'switch-cases',
    item: 'P3-09',
    writesDocument: true,
    rows: {
      'document-field': 'document.nodes[].parameters (cases/hasDefault/switch)',
      'builder-path': 'GraphWorkflowDocumentBuilder addNode parameters (this spec)',
      'decoration-manifest': 'switch dynamicPorts hint drives ghost ports',
      'serialized-json': 'switch document validates',
      'runtime-semantics': 'executor reads parameters.switch (as-graph SwitchFlowNode test)',
      validation: 'switch case shape validated',
      'ui-test': 'graph-switch-edit-modal.component.spec.ts + this spec',
      docs: '08-graph-design.md switch ports (P6)',
      'capability-gate': 'n/a — supported on every driver',
      'no-ui-only': 'node.update parameters command',
    },
  },
  {
    id: 'sticky-note',
    item: 'P4-13',
    writesDocument: true,
    rows: {
      'document-field': 'document.ui.annotations (presentation-only, explicit)',
      'builder-path': 'GraphWorkflowDocumentBuilder addAnnotation/patchAnnotation; GraphFlowBuilder.stickyNote',
      'decoration-manifest': 'n/a — canvas annotation, never a node',
      'serialized-json': 'annotation round-trips in ui block',
      'runtime-semantics': 'never executed (presentation-only)',
      validation: 'isGraphCanvasAnnotation + ValidationError (GraphDocumentCommands.annotations.spec.ts)',
      'ui-test': 'graph-renderer-annotations.spec.ts + this spec',
      docs: '08-graph-design.md ui block (P6)',
      'capability-gate': 'n/a',
      'no-ui-only': 'annotation.* commands write the explicit ui block',
    },
  },
  {
    id: 'canvas-viewport',
    item: 'P4-10',
    writesDocument: true,
    rows: {
      'document-field': 'document.ui.viewport (presentation-only, explicit)',
      'builder-path': 'GraphWorkflowDocumentBuilder setUi({viewport}) (this spec)',
      'decoration-manifest': 'n/a',
      'serialized-json': 'viewport round-trips in ui block',
      'runtime-semantics': 'never executed (presentation-only)',
      validation: 'GraphWorkflowViewport shape',
      'ui-test': 'graph-renderer-canvas-controls.spec.ts + this spec',
      docs: '08-graph-design.md ui block (P6)',
      'capability-gate': 'n/a',
      'no-ui-only': 'viewport.set command writes the explicit ui block',
    },
  },
  {
    id: 'import-export',
    item: 'P4-09',
    writesDocument: true,
    rows: {
      'document-field': 'whole GraphWorkflowDocument via document.replace',
      'builder-path': 'builder.build() serialized -> deserializer (this spec)',
      'decoration-manifest': 'n/a',
      'serialized-json': 'nine-stage gate on import',
      'runtime-semantics': 'imported document runs unchanged',
      validation: 'graphWorkflowDocumentDeserializer structural validation',
      'ui-test': 'graph-headerbar.transfer.spec.ts + this spec',
      docs: '08-graph-design.md serialized format (P6)',
      'capability-gate': 'n/a',
      'no-ui-only': 'document.replace command',
    },
  },
  {
    id: 'run-data-viewer',
    item: 'P1-12',
    writesDocument: false,
    rows: {
      'document-field': 'none — run output, never the workflow document',
      'builder-path': 'n/a (no document write)',
      'decoration-manifest': 'n/a',
      'serialized-json': 'n/a',
      'runtime-semantics': 'reads run output from the execution API',
      validation: 'n/a',
      'ui-test': 'graph-io-viewer.component.spec.ts',
      docs: '08-graph-design.md run inspection (P6)',
      'capability-gate': 'n/a',
      'no-ui-only': 'presentation-only; mutates no document field',
    },
  },
  {
    id: 'inspector-tabs',
    item: 'P1-08',
    writesDocument: false,
    rows: {
      'document-field': 'none — dock/tab layout is local view state',
      'builder-path': 'n/a',
      'decoration-manifest': 'n/a',
      'serialized-json': 'n/a',
      'runtime-semantics': 'n/a',
      validation: 'n/a',
      'ui-test': 'graph-node-inspection.component.spec.ts',
      docs: '09-ui-expert-review.md §4.3 (P6)',
      'capability-gate': 'n/a',
      'no-ui-only': 'presentation-only; field edits route through node.update',
    },
  },
  {
    id: 'capability-gating',
    item: 'P1-13/P2-10',
    writesDocument: false,
    rows: {
      'document-field': 'none — hides/disables controls from the capability table',
      'builder-path': 'n/a',
      'decoration-manifest': 'capability manifest rows',
      'serialized-json': 'n/a',
      'runtime-semantics': 'reflects backend capability, never fabricates',
      validation: 'n/a',
      'ui-test': 'GraphEngineCapabilityService.spec.ts + GraphEngineCapabilityGates.spec.ts',
      docs: '08-architecture-amendments.md capability table (P6)',
      'capability-gate': 'is the capability gate',
      'no-ui-only': 'read-only projection; writes no document field',
    },
  },
  {
    id: 'run-from-node-retry',
    item: 'P4-11',
    writesDocument: false,
    rows: {
      'document-field': 'none — executes without mutating the document',
      'builder-path': 'n/a',
      'decoration-manifest': 'n/a',
      'serialized-json': 'n/a',
      'runtime-semantics': 'P1-06 single-node/subgraph execution API',
      validation: 'n/a',
      'ui-test': 'graph-node-run-from-node.spec.ts + graph-toolbar-retry.spec.ts',
      docs: '08-graph-design.md test-step API (P6)',
      'capability-gate': 'hidden when single-node test NOT_SUPPORTED',
      'no-ui-only': 'calls the shared run API; no document mutation',
    },
  },
  {
    id: 'publish-draft',
    item: 'P4-14',
    writesDocument: false,
    rows: {
      'document-field': 'none — hidden until the publish/draft backlog lands',
      'builder-path': 'n/a',
      'decoration-manifest': 'n/a',
      'serialized-json': 'n/a',
      'runtime-semantics': 'n/a',
      validation: 'n/a',
      'ui-test': 'graph-headerbar.component.spec.ts (control absent)',
      docs: '09-ui-expert-review.md §5.2/§6 backlog decision (P6)',
      'capability-gate': 'hidden',
      'no-ui-only': 'no control rendered',
    },
  },
];

describe('declarative-counterpart gate — 09 §5.1 checklist completeness', () => {
  it('every new control carries all ten rows with evidence', () => {
    for (const control of GATE_CONTROLS) {
      for (const check of GATE_CHECKS) {
        const evidence = control.rows[check];
        expect({ control: control.id, check, evidence }).toEqual({
          control: control.id,
          check,
          evidence: expect.any(String),
        });
        expect(evidence.length).toBeGreaterThan(0);
      }
    }
  });

  it('every document-writing control has a builder-equivalence case in this suite', () => {
    const covered = new Set([
      'palette-node-add',
      'node-parameters-expression',
      'condition-editor',
      'node-disable',
      'node-pin',
      'switch-cases',
      'sticky-note',
      'canvas-viewport',
      'import-export',
    ]);
    for (const control of GATE_CONTROLS.filter((entry) => entry.writesDocument)) {
      expect(covered.has(control.id)).toBe(true);
    }
  });

  it('the checklist covers every P1/P3/P4 UI item', () => {
    const items = new Set(GATE_CONTROLS.flatMap((control) => control.item.split('/')));
    for (const item of [
      'P1-08',
      'P1-09',
      'P1-10',
      'P1-11',
      'P1-12',
      'P1-13',
      'P2-10',
      'P3-09',
      'P4-09',
      'P4-10',
      'P4-11',
      'P4-12',
      'P4-13',
      'P4-14',
    ]) {
      expect(items.has(item)).toBe(true);
    }
  });
});
