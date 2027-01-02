/**
 * @module for-angular/graph/components/graph-node-inspection/graph-node-inline-editor
 * @summary Inline CRUD editor for the D3 split view's CENTER pane.
 * @description Document-native node editor rendered inside the split view
 * (DECAF-50 §4.22 D3/G3-10/G3-11): double-click ALWAYS opens the node's CRUD
 * form in the node details dialog, and that form is the CENTER pane of the
 * three-pane split view (run inputs LEFT / CRUD CENTER / run outputs RIGHT).
 * This component reuses the same document-native write path as the edit modal
 * ({@link GraphWorkflowDocumentStore.updateNode}) but renders inline, so the
 * canvas never has to leave the split view to edit a node.
 *
 * The port rows carry the full value-input-mode contract (§13 "Value input
 * modes"): `edge`/`literal` bindings plus `expression` bindings and persisted
 * `GraphValueTemplate` parameters. `if`/`while`/`until` nodes additionally
 * render the graphical|code condition editor, emitting a `CodeCondition` or
 * `ConditionExpression` into `parameters.condition`.
 */
import { Component, Input, computed, signal, output, OnChanges, inject } from '@angular/core';
import {
  DcfButtonComponent,
  DcfCheckboxComponent,
  DcfInputFieldComponent,
  DcfTextAreaComponent,
} from '@decaf-ts/for-angular';
import {
  PortDirection,
  type GraphInputBinding,
  type GraphJsonValue,
  type GraphOutputBinding,
  type GraphParameterDefinition,
  type GraphPortDefinition,
  type SwitchCaseCondition,
} from '@decaf-ts/as-graph/shared';
import type { GraphNodeInstance } from '@decaf-ts/as-graph/shared';
import {
  GraphPortFieldComponent,
  type GraphPortFieldChange,
  type GraphPortFieldConfig,
  type GraphPortFieldModeChange,
} from '../graph-port-field/graph-port-field.component';
import { modelBuilderStructuredDefinitionOf } from '../../../../structured-output';
import {
  graphPortDefaultValueMode,
  graphPortLiteralValueOf,
  graphPortValueBodyOf,
  graphPortValueModeOf,
  graphPortValueModesOf,
  graphPortValuePatchOf,
  isGraphValueTemplateValue,
  type GraphPortValueMode,
} from '../graph-port-field/graph-port-value';
import {
  GraphConditionEditorComponent,
  type GraphConditionEditorChange,
} from '../graph-condition-editor/graph-condition-editor.component';
import { graphParameterVisibilityOf } from '../../parameters/GraphParameterVisibilityEvaluator';
import { GraphTranslateService } from '../../i18n/graph-translate.service';
import type {
  GraphNodeEditResult,
  GraphParameterFieldConfig,
} from '../graph-node-edit-modal/graph-node-edit-modal.component';
import type { GraphDemoNodeData, GraphRendererNodeData } from '../../types';

/** Node kinds whose inline edit surface carries a graphical|code condition editor. */
const GRAPH_CONDITION_NODE_KINDS = new Set(['core.flow.if', 'core.loop.while', 'core.loop.until']);

/** English fallbacks for the inline-editor locale keys (§13 locale rule). */
const GRAPH_INLINE_EDIT_LABELS: Record<string, string> = {
  cancel: 'Cancel',
  save: 'Save',
  inputs: 'Inputs',
  parameters: 'Parameters',
  condition: 'Condition',
};

/**
 * Model-builder widget ports (SAA-836 U1/S1): manifest ports decorated with
 * `@uielement("ngx-decaf-model-builder")` (the agent family's
 * `structuredOutput`) persist their literal value as a structured-output
 * definition object on both `inputBindings` and `parameters`.
 */
function isModelBuilderPort(port: GraphPortDefinition): boolean {
  const tag = (port.element as { tag?: string } | undefined)?.tag;
  return tag === 'ngx-decaf-model-builder';
}

function graphParameterControlTypeOf(param: GraphParameterDefinition): GraphParameterFieldConfig['parameterType'] {
  if (param.type === 'boolean') return 'boolean';
  if (param.type === 'string' && (param as { multiline?: boolean }).multiline) return 'textbox';
  if (param.type === 'string' || param.type === 'number') return 'textinput';
  return 'valuetextarea';
}

function graphParameterValueControlOf(param: GraphParameterDefinition, value: unknown): string | boolean {
  if (param.type === 'boolean') return value === true || value === 'true';
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  if (value === undefined || value === null) {
    const { defaultValue } = param as { defaultValue?: unknown };
    return defaultValue === undefined || defaultValue === null ? '' : String(defaultValue);
  }
  return JSON.stringify(value) ?? '';
}

function graphParameterValueOf(param: GraphParameterDefinition | undefined, raw: string): GraphJsonValue {
  switch (param?.type) {
    case 'boolean':
      return raw === 'true';
    case 'number': {
      const numeric = Number(raw);
      return Number.isFinite(numeric) ? numeric : raw;
    }
    case 'collection':
    case 'object': {
      if (!raw.trim()) return param.defaultValue ?? '';
      try {
        return JSON.parse(raw) as GraphJsonValue;
      } catch {
        return raw;
      }
    }
    default:
      return raw;
  }
}

/**
 * Inline node CRUD form (D3/G3-10, DECAF-50 §4.22): renders the node's
 * editable inputs and manifest parameters in the CENTER pane of the split view and
 * emits the canonical {@link GraphNodeEditResult} patch on save. It is the same
 * document-native surface the edit modal exposes, so the canvas CRUD is never
 * removed by a run.
 */
@Component({
  selector: 'ngx-decaf-graph-node-inline-editor',
  standalone: true,
  imports: [
    DcfButtonComponent,
    DcfCheckboxComponent,
    DcfInputFieldComponent,
    DcfTextAreaComponent,
    GraphPortFieldComponent,
    GraphConditionEditorComponent,
  ],
  templateUrl: './graph-node-inline-editor.component.html',
})
export class GraphNodeInlineEditorComponent implements OnChanges {
  /** Canvas node id the form edits. */
  @Input() nodeId = '';
  /** Canvas node data (ports / kind) the form renders. */
  @Input() nodeData: GraphDemoNodeData | GraphRendererNodeData | null = null;
  /** Canonical node instance whose bindings/parameters are edited. */
  @Input() nodeInstance: GraphNodeInstance | null = null;
  /** Manifest-level node parameter definitions (non-port parameter rows). */
  @Input() parameterDefs: GraphParameterDefinition[] = [];
  /**
   * Flat variant used by the node details dialog: no repeated node title, a compact Save/Cancel
   * row and borderless port fields whose actions show on hover or focus. The inspector dock keeps
   * the default look.
   */
  @Input() flat = false;

  /** CSS height passed to the port field's code editors; empty keeps the editor default. */
  @Input() codeEditorHeight = '';
  /** CSS minimum height passed to the port field's code editors; empty keeps the editor default. */
  @Input() codeEditorMinHeight = '';

  /** Canonical node patch emitted when the user saves the inline form. */
  readonly savedEvent = output<GraphNodeEditResult>();
  /** Emitted when the user cancels the inline edit. */
  readonly cancelledEvent = output<void>();

  private readonly i18n = inject(GraphTranslateService);

  private readonly _ports = signal<GraphPortDefinition[]>([]);
  private readonly _values = signal<Record<string, unknown>>({});
  private readonly _portModes = signal<Record<string, 'port' | 'value'>>({});
  private readonly _portValueModes = signal<Record<string, GraphPortValueMode>>({});
  private readonly _parameters = signal<Record<string, unknown>>({});
  private readonly _condition = signal<SwitchCaseCondition | null>(null);
  private readonly _conditionValid = signal(true);
  private readonly _isConditionNode = signal(false);
  private readonly _parameterDefs = signal<GraphParameterDefinition[]>([]);

  /** Resolves one inline-editor locale key through `@ngx-translate` (§13 locale rule). */
  label(key: string): string {
    return this.i18n.key(`graph.editor.node.${key}`, GRAPH_INLINE_EDIT_LABELS[key] ?? key);
  }

  /** Whether the open node's kind carries a condition editor; set again on every change of node. */
  readonly isConditionNode = this._isConditionNode.asReadonly();

  readonly condition = this._condition.asReadonly();
  readonly conditionValid = this._conditionValid.asReadonly();

  readonly inputPorts = computed(() =>
    this._ports().filter((port) => port.direction === PortDirection.INPUT && !port.hidden)
  );

  readonly inputFieldConfigs = computed<GraphPortFieldConfig[]>(() => {
    const values = this._values();
    const modes = this._portModes();
    const valueModes = this._portValueModes();
    return this.inputPorts().map((port) => {
      const portId = port.path || port.property;
      return {
        port,
        label: port.label || port.name,
        type: port.type || 'text',
        value: values[port.property] ?? '',
        useAsPort: modes[port.property] === 'port',
        valueMode: valueModes[portId] ?? graphPortDefaultValueMode(port),
        valueModes: graphPortValueModesOf(port),
      };
    });
  });

  readonly visibleParameterDefs = computed<GraphParameterDefinition[]>(() => {
    const values = this._parameters();
    return this._parameterDefs().filter((param) => graphParameterVisibilityOf(param.visibility, values as never));
  });

  /**
   * Manifest parameter rows without a rendered port field: a manifest parameter whose id also matches
   * an input port is shown only once, through the richer port field (code editor, port conversion and
   * value/expression modes). Governs both rendering and `save()`: the hidden parameter copy of a shared
   * id never overwrites the port edit, which commits to `inputBindings[id]` and `parameters[id]` itself.
   */
  readonly configurableParameterDefs = computed<GraphParameterDefinition[]>(() => {
    const portIds = new Set(this.inputFieldConfigs().map((config) => config.port.path || config.port.property));
    return this.visibleParameterDefs().filter((param) => !portIds.has(param.id));
  });

  readonly parameterFields = computed<GraphParameterFieldConfig[]>(() => {
    const parameters = this._parameters();
    return this.configurableParameterDefs()
      .filter((param) => param.type !== 'hidden')
      .map((param) => ({
        id: param.id,
        label: param.label,
        parameterType: graphParameterControlTypeOf(param),
        value: graphParameterValueControlOf(param, parameters[param.id]),
      }))
      .sort((left, right) => left.id.localeCompare(right.id));
  });

  /**
   * Re-seeds the inline form whenever the edited node changes. The split view
   * keeps this component mounted while the user opens another node, so binding
   * changes must rebuild the form state (node kind / ports / bindings /
   * parameters); a `computed()` over a plain `@Input()` would not run again. The
   * port fields and the condition editor are tracked by node id in the template,
   * so each node gets its own editor instances and never shows the previous
   * node's seeded state.
   */
  ngOnChanges(): void {
    this.seed();
  }

  /** Rebuilds the inline form state from the current node inputs. */
  private seed(): void {
    this._isConditionNode.set(GRAPH_CONDITION_NODE_KINDS.has(this.nodeData?.kind ?? ''));
    this._parameterDefs.set(this.parameterDefs);
    this._ports.set([...(this.nodeData?.ports ?? [])]);
    this._values.set({});
    this._portModes.set({});
    this._portValueModes.set({});
    this._parameters.set({ ...(this.nodeInstance?.parameters ?? {}) });
    this._conditionValid.set(true);
    const conditionValue = (this.nodeInstance?.parameters ?? {})['condition'];
    this._condition.set(
      conditionValue && typeof conditionValue === 'object' ? (conditionValue as unknown as SwitchCaseCondition) : null
    );
    for (const port of this.inputPorts()) {
      const portId = port.path || port.property;
      const binding = (this.nodeInstance?.inputBindings ?? {})[portId];
      const parameterValue = (this.nodeInstance?.parameters ?? {})[portId];
      const mode = graphPortValueModeOf(port, binding, parameterValue);
      this._portValueModes.update((modes) => ({ ...modes, [portId]: mode }));
      this._portModes.update((modes) => ({
        ...modes,
        [portId]: mode === 'port' ? 'port' : 'value',
      }));
      const body = graphPortValueBodyOf(binding, parameterValue);
      if (body !== '' || mode === 'expression' || mode === 'template' || mode === 'formula') {
        this._values.update((values) => ({ ...values, [portId]: body as never }));
      }
    }
    // R1: the code node comes pre-filled with the manifest's `defaultCode`
    // when the instance carries no `code` value source at all — neither a
    // binding nor a parameter copy (so explicitly cleared code stays empty).
    const codeSource =
      (this.nodeInstance?.inputBindings ?? {})['code'] !== undefined ||
      (this.nodeInstance?.parameters ?? {})['code'] !== undefined;
    if (this.nodeData?.kind === 'core.utility.code' && !codeSource && !this._values()['code']) {
      const defaultValue = (this.nodeInstance?.metadata as Record<string, unknown> | undefined)?.['defaultCode'];
      if (typeof defaultValue === 'string' && defaultValue.trim()) {
        this._values.update((values) => ({ ...values, code: defaultValue }));
      }
    }
  }

  parameterById(parameterId: string): GraphParameterDefinition | undefined {
    return this.parameterDefs.find((param) => param.id === parameterId);
  }

  onFieldChange(change: GraphPortFieldChange): void {
    this._values.update((values) => ({ ...values, [change.property]: change.value }));
    this._portModes.update((modes) => ({
      ...modes,
      [change.property]: change.useAsPort ? 'port' : 'value',
    }));
  }

  onFieldModeChange(change: GraphPortFieldModeChange): void {
    this._portValueModes.update((modes) => ({ ...modes, [change.property]: change.mode }));
    this._portModes.update((modes) => ({
      ...modes,
      [change.property]: change.mode === 'port' ? 'port' : 'value',
    }));
  }

  onConditionChange(change: GraphConditionEditorChange): void {
    this._condition.set(change.condition);
    this._conditionValid.set(change.valid);
  }

  /**
   * Coerces a kit control value into the raw string the parameter handler expects.
   * @param value - Value emitted by the kit input, textarea or checkbox.
   * @return {string} The string form, or an empty string for nullish values.
   */
  parameterText(value: unknown): string {
    return value === undefined || value === null ? '' : String(value);
  }

  /**
   * Stores an edited manifest parameter, coerced to the parameter's declared type.
   * @param parameterId - Id of the edited parameter.
   * @param parameter - Manifest definition of the parameter, when known.
   * @param raw - Value emitted by the kit control; `undefined` emissions are ignored.
   */
  onParameterChange(parameterId: string, parameter: GraphParameterDefinition | undefined, raw: unknown): void {
    // Kit fields emit `valueChange(undefined)` during ngOnDestroy; ignore it so
    // tearing down a node's fields never rewrites the newly opened node.
    if (raw === undefined) return;
    const value = graphParameterValueOf(parameter, this.parameterText(raw));
    this._parameters.update((parameters) => ({ ...parameters, [parameterId]: value }));
  }

  /**
   * Emits the canonical node patch. A literal port whose field is empty writes
   * an explicit empty literal binding and marks `parameters[portId]` with the
   * `null` delete sentinel, so `node.update` keeps the cleared value cleared.
   */
  save(): void {
    const inputBindings: Record<string, GraphInputBinding> = {};
    const parameters: Record<string, GraphJsonValue> = { ...this._parameters() } as never;
    const parameterIds = new Set(this._parameterDefs().map((parameter) => parameter.id));
    for (const config of this.inputFieldConfigs()) {
      const portId = config.port.path || config.port.property;
      if (!portId) continue;
      const mode = this._portValueModes()[portId] ?? graphPortDefaultValueMode(config.port);
      const raw = this._values()[portId];
      const body = raw === undefined || raw === null ? '' : String(raw);
      if (mode === 'port') {
        inputBindings[portId] = { mode: 'edge' };
        continue;
      }
      if (mode === 'literal') {
        const previous = parameters[portId];
        if (body === '') {
          // An explicit empty literal binding keeps a cleared port "bound"
          // (the executor reads '' instead of a port default and required-input
          // validation still sees a binding); the `null` sentinel asks
          // `node.update` to delete the stale `parameters[portId]` copy. A port
          // with no stored source is left unset, as before.
          if (previous !== undefined || this.nodeInstance?.inputBindings?.[portId] !== undefined) {
            inputBindings[portId] = { mode: 'literal', value: '' };
            parameters[portId] = null;
          }
          continue;
        }
        // Model-builder widget ports (SAA-836 U1/S1): the structured-output
        // definition persists as a JSON object on BOTH surfaces — the literal
        // binding (executor parity) and `parameters` (the mastra lane reads
        // `parameters.structuredOutput` through resolveMastraStructuredOutput).
        if (isModelBuilderPort(config.port)) {
          const definition = modelBuilderStructuredDefinitionOf(raw);
          if (definition) {
            inputBindings[portId] = { mode: 'literal', value: definition as GraphJsonValue };
            parameters[portId] = definition as GraphJsonValue;
            continue;
          }
        }
        // The port edit commits to both surfaces the executor reads (the literal
        // binding and `parameters[portId]`), overwriting a stale copy — a plain
        // configured value keeps its JSON type, a persisted template is replaced.
        if (previous !== undefined || parameterIds.has(portId)) {
          const hint = isGraphValueTemplateValue(previous) || previous === null ? undefined : previous;
          const value = graphPortLiteralValueOf(body, hint);
          inputBindings[portId] = { mode: 'literal', value };
          parameters[portId] = value;
          continue;
        }
        inputBindings[portId] = { mode: 'literal', value: body as GraphJsonValue };
        continue;
      }
      const patch = graphPortValuePatchOf(config.port, mode, body);
      if (patch.binding) inputBindings[portId] = patch.binding;
      if (patch.template) parameters[portId] = patch.template as unknown as GraphJsonValue;
    }
    for (const parameter of this.configurableParameterDefs()) {
      if (parameter.type === 'hidden') continue;
      if (isGraphValueTemplateValue(parameters[parameter.id])) continue;
      const edited = this._parameters()[parameter.id];
      if (edited === undefined) continue;
      inputBindings[parameter.id] = { mode: 'literal', value: edited as GraphJsonValue };
    }
    if (this.isConditionNode() && this._condition()) {
      parameters['condition'] = this._condition() as unknown as GraphJsonValue;
    }
    const outputBindings: Record<string, GraphOutputBinding> = {};
    const result: GraphNodeEditResult = {
      nodeId: this.nodeId,
      inputBindings,
      outputBindings,
      parameters,
    };
    this.savedEvent.emit(result);
  }

  cancel(): void {
    this.cancelledEvent.emit();
  }
}
