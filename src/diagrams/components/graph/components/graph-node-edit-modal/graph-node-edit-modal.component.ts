import { Component, signal, computed, inject, Input, OnInit } from '@angular/core';
import { IonContent, IonHeader, ModalController } from '@ionic/angular';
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
import {
  graphPortDefaultValueMode,
  graphPortLiteralValueOf,
  graphPortValueBodyOf,
  isGraphPlainParameterValue,
  graphPortValueModeOf,
  graphPortValueModesOf,
  graphPortValuePatchOf,
  isGraphValueTemplateValue,
  type GraphPortValueMode,
} from '../graph-port-field/graph-port-value';
import { modelBuilderStructuredDefinitionOf } from '../../../../structured-output';
import {
  GraphConditionEditorComponent,
  type GraphConditionEditorChange,
} from '../graph-condition-editor/graph-condition-editor.component';
import { graphPreviewSampleValueOf, type GraphPreviewContext } from '../graph-port-field/graph-preview';
import { graphParameterVisibilityOf } from '../../parameters/GraphParameterVisibilityEvaluator';
import { GraphTranslateService } from '../../i18n/graph-translate.service';
import type { IGraphNodeEditModalTheme } from './theme';
import { graphNodeEditModalTheme } from './theme';
import type { GraphDemoNodeData, GraphRendererNodeData } from '../../types';

/** Node kinds whose edit surface carries a graphical|code condition editor. */
const GRAPH_CONDITION_NODE_KINDS = new Set(['core.flow.if', 'core.loop.foreach', 'core.loop.while', 'core.loop.until']);

/** Node kinds whose condition editor is combined with loop item/index/state scopes. */
const GRAPH_LOOP_NODE_KINDS = new Set(['core.loop.foreach', 'core.loop.while', 'core.loop.until']);

/** English fallbacks for the node-edit-modal locale keys (§13 locale rule). */
const GRAPH_NODE_EDIT_LABELS: Record<string, string> = {
  cancel: 'Cancel',
  save: 'Save',
  code: 'Code',
  inputs: 'Inputs',
  outputs: 'Outputs',
  parameters: 'Parameters',
  settings: 'Settings',
  disable: 'Disable node',
  disable_hint: 'A disabled node is skipped at execution time; its wiring is kept.',
  condition: 'Condition',
  code_hint:
    'JavaScript only. Access the input as $input, variables as $vars, loop item as $item/$index, and upstream outputs as $node["Name"].output. Return a value with return or write a bare expression.',
  inputs_hint:
    'Toggle "Use as port" to wire this input from an upstream output. Leave unchecked to set a literal value.',
  parameters_hint: 'Non-port parameters of the node definition, edited on the instance.',
  outputs_hint:
    'Toggle "Use as port" to expose this output for downstream connection. Use "Split output" to connect a single output to multiple inputs.',
  timeout: 'Timeout (ms)',
  catalogue_degraded: 'Catalogue degraded',
  catalogue_degraded_fallback:
    'The node catalogue backend is unavailable; some dynamic parameter options may be missing.',
};

/**
 * Document-native edit result (§4.4.4/§4.4.5): port bindings, non-port
 * parameters and instance metadata are the node instance's own state; the
 * modal returns the exact patch the caller dispatches to
 * `GraphWorkflowDocumentStore.updateNode` — no config store leg remains.
 * A `null` value in `parameters` is the `node.update` delete sentinel for a
 * cleared port parameter copy.
 */
export interface GraphNodeEditResult {
  nodeId: string;
  inputBindings: Record<string, GraphInputBinding>;
  outputBindings: Record<string, GraphOutputBinding>;
  parameters: Record<string, GraphJsonValue>;
  /** Document-carried node-disable state (UI2/P1-11); omitted when not edited. */
  disabled?: boolean;
  metadata?: Record<string, GraphJsonValue>;
}

/** Control configuration for one modal parameter row: id, label, control type, and current control value. */
export interface GraphParameterFieldConfig {
  id: string;
  label: string;
  /** 'boolean' → checkbox; 'textinput' → kit input; 'textbox'/'valuetextarea' → kit text area. */
  parameterType: 'boolean' | 'textinput' | 'textbox' | 'valuetextarea';
  value: string | boolean;
}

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
  if (param.type === 'string' && (param.type === 'string' ? (param as { multiline?: boolean }).multiline : false)) {
    return 'textbox';
  }
  if (param.type === 'string' || param.type === 'number') return 'textinput';
  return 'valuetextarea';
}

/**
 * Renders one parameter into the row control value: strings pass through,
 * numbers/booleans stringify, non-JSON-safe values serialize as JSON and
 * missing values fall back to the manifest's `defaultValue`.
 */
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

/**
 * Parses one row into the canonical parameter value: numbers parse numerically,
 * booleans are booleans, JSON-shaped values parse as JSON (falling back to the
 * raw string when the row is not valid JSON), and everything else keeps the
 * string the row carried.
 */
function graphParameterValueOf(
  param: GraphParameterDefinition | undefined,
  parameterId: string,
  raw: string
): GraphJsonValue {
  void parameterId;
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
 * Node edit modal: edits a node instance's parameters and ports against its
 * manifest — legacy node data and canonical instances are both accepted —
 * and returns the edited instance to the caller on save.
 *
 * The port rows write the full value-input-mode contract (§13 "Value input
 * modes"): `edge`/`literal` bindings plus `expression` bindings and persisted
 * `GraphValueTemplate` parameters. `if`/`while`/`until` nodes additionally
 * render the graphical|code condition editor, emitting a `CodeCondition` or
 * `ConditionExpression` into `parameters.condition`.
 */
/**
 * Modal editor for a canvas node instance: title/description fields, per-port
 * value editing through {@link GraphPortFieldComponent} and switch-condition
 * editing through {@link GraphConditionEditorComponent}, writing changes back
 * into the node instance's canonical port blocks. Built on the kit standard:
 * kit buttons, switch, inputs and text areas, Tailwind class map in `theme.ts`
 * and no component stylesheet.
 * @category Graph
 */
@Component({
  selector: 'ngx-decaf-graph-node-edit-modal',
  standalone: true,
  imports: [
    IonContent,
    IonHeader,
    DcfButtonComponent,
    DcfCheckboxComponent,
    DcfInputFieldComponent,
    DcfTextAreaComponent,
    GraphPortFieldComponent,
    GraphConditionEditorComponent,
  ],
  templateUrl: './graph-node-edit-modal.component.html',
  host: { class: 'block h-full' },
})
export class GraphNodeEditModalComponent implements OnInit {
  /** Tailwind class map of the component (`theme.ts`). */
  protected readonly theme: IGraphNodeEditModalTheme = graphNodeEditModalTheme;

  @Input() nodeTitle = '';
  @Input() nodeId = '';
  @Input() nodeData: (GraphDemoNodeData | GraphRendererNodeData) | null = null;
  @Input() nodeInstance: GraphNodeInstance | null = null;
  /** Manifest-level node parameter definitions (non-port parameter rows). */
  @Input() parameterDefs: GraphParameterDefinition[] = [];
  /**
   * Whether the node catalogue is degraded (G3-28): backend-down silently drops
   * dynamic parameter options, so the modal shows an explicit degraded notice
   * instead of an empty parameter section.
   */
  @Input() degraded = false;
  /** Human-readable degraded-mode reason rendered in the modal notice (G3-28). */
  @Input() degradedReason = '';

  private readonly modalCtrl = inject(ModalController);
  private readonly i18n = inject(GraphTranslateService);

  readonly _ports = signal<GraphPortDefinition[]>([]);
  readonly _values = signal<Record<string, unknown>>({});
  readonly _portModes = signal<Record<string, 'port' | 'value'>>({});
  readonly _portValueModes = signal<Record<string, GraphPortValueMode>>({});
  readonly _parameters = signal<Record<string, unknown>>({});
  readonly _metadata = signal<Record<string, unknown>>({});
  readonly _condition = signal<SwitchCaseCondition | null>(null);
  readonly _conditionValid = signal(true);
  /** Backing signal for condition-port delegation. */
  readonly _conditionDelegated = signal(false);
  /** Backing signal for the disabled/read-only edit mode. */
  readonly _disabled = signal(false);
  /** Whether the editor is disabled/read-only. */
  readonly disabled = this._disabled.asReadonly();

  readonly portsLive = this._ports.asReadonly();
  /** Input ports that are not owned by a dedicated editor (the condition editor owns `condition`). */
  readonly inputPorts = computed(() =>
    this._ports().filter(
      (p) =>
        p.direction === PortDirection.INPUT &&
        !p.hidden &&
        !(this.isConditionNode() && (p.path || p.property) === 'condition')
    )
  );
  readonly outputPorts = computed(() => this._ports().filter((p) => p.direction === PortDirection.OUTPUT && !p.hidden));
  /** Ids of every input port, used to keep parameter rows from duplicating port fields. */
  readonly inputPortIds = computed(
    () =>
      new Set(
        this._ports()
          .filter((p) => p.direction === PortDirection.INPUT)
          .map((p) => p.path || p.property)
      )
  );
  /** Manifest parameters that are not backed by a canvas input port. */
  readonly configurableParameterDefs = computed(() =>
    this.parameterDefs.filter((param) => !this.inputPortIds().has(param.id))
  );

  readonly fieldConfigs = computed<GraphPortFieldConfig[]>(() => {
    const values = this._values();
    const modes = this._portModes();
    const valueModes = this._portValueModes();
    return this._ports()
      .filter(
        (p) =>
          !p.hidden &&
          !(p.direction === PortDirection.INPUT && this.isConditionNode() && (p.path || p.property) === 'condition')
      )
      .map((port) => {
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

  readonly editableParameterIds = computed<Set<string>>(
    () => new Set(this.configurableParameterDefs().map((param) => param.id))
  );

  /**
   * Parameter rows the model's metadata currently makes visible (§13 "Gating"):
   * the declarative visibility DSL (`GraphParameterVisibilityEvaluator`) is applied
   * against the current parameter values, so a hidden parameter is never rendered.
   */
  readonly visibleParameterDefs = computed<GraphParameterDefinition[]>(() => {
    const values = this._parameters();
    return this.configurableParameterDefs().filter((param) =>
      graphParameterVisibilityOf(param.visibility, values as never)
    );
  });

  /** Manifest-level editable row model for one parameter (§4.4.4). */
  readonly parameterFields = computed<GraphParameterFieldConfig[]>(() => {
    const parameters = this._parameters();
    return this.visibleParameterDefs()
      .filter((param) => param.type !== 'hidden')
      .map((param) => ({
        id: param.id,
        label: param.label,
        parameterType: graphParameterControlTypeOf(param),
        value: graphParameterValueControlOf(param, parameters[param.id]),
      }))
      .sort((left, right) => left.id.localeCompare(right.id));
  });

  readonly hasEditableParameters = computed(() => this.parameterFields().length > 0);

  isEditableParameter(property: string): boolean {
    return this.editableParameterIds().has(property);
  }

  parameterById(parameterId: string): GraphParameterDefinition | undefined {
    return this.parameterDefs.find((param) => param.id === parameterId);
  }

  onParameterChange(parameterId: string, parameter: GraphParameterDefinition | undefined, raw: string): void {
    const value = graphParameterValueOf(parameter, parameterId, raw);
    this._parameters.update((parameters) => ({ ...parameters, [parameterId]: value }));
  }

  /**
   * Applies a parameter row edit emitted by a kit input or text area, normalizing
   * the emitted value into the raw string `onParameterChange` parses.
   *
   * @param parameterId - Manifest parameter id being edited.
   * @param value - Raw value emitted by the kit control.
   */
  onParameterValueChange(parameterId: string, value: unknown): void {
    const raw = value === undefined || value === null ? '' : String(value);
    this.onParameterChange(parameterId, this.parameterById(parameterId), raw);
  }

  /** Resolves one node-edit-modal locale key through `@ngx-translate` (§13 locale rule). */
  label(key: string): string {
    return this.i18n.key(`graph.editor.node.${key}`, GRAPH_NODE_EDIT_LABELS[key] ?? key);
  }

  readonly isCodeNode = computed(() => this.nodeData?.kind === 'core.utility.code');

  /** Whether this node kind's edit surface carries a graphical|code condition editor. */
  readonly isConditionNode = computed(() => GRAPH_CONDITION_NODE_KINDS.has(this.nodeData?.kind ?? ''));

  readonly condition = this._condition.asReadonly();
  readonly conditionValid = this._conditionValid.asReadonly();
  /** Whether the condition is delegated to a port. */
  readonly conditionDelegated = this._conditionDelegated.asReadonly();

  /** Properties offered by the graphical condition editor. */
  readonly conditionInputProperties = computed<string[]>(() => {
    const kind = this.nodeData?.kind ?? '';
    const properties = new Set<string>();
    if (GRAPH_LOOP_NODE_KINDS.has(kind)) {
      properties.add('state');
      properties.add('item');
      properties.add('index');
    }
    for (const port of this._ports()) {
      if (port.direction !== PortDirection.INPUT || port.hidden) continue;
      const id = port.path || port.property;
      if (!id || id === 'condition') continue;
      properties.add(id);
    }
    return [...properties];
  });

  /** Sample input data used by the expression/template previews. */
  readonly previewContext = computed<GraphPreviewContext>(() => {
    const input: Record<string, unknown> = {};
    for (const port of this.inputPorts()) {
      const id = port.path || port.property;
      const current = this._values()[id];
      input[id] =
        current === undefined || current === null || String(current).trim() === ''
          ? graphPreviewSampleValueOf(port.type)
          : current;
    }
    const loop = GRAPH_LOOP_NODE_KINDS.has(this.nodeData?.kind ?? '');
    return {
      input,
      vars: {},
      ...(loop ? { item: graphPreviewSampleValueOf('object'), index: 0 } : {}),
      nodes: {},
    };
  });

  readonly codeTimeoutMs = computed(() => Number(this._metadata()['timeoutMs'] ?? 1000));

  readonly editableOutputPorts = computed(() => {
    return this.outputPorts().filter((p) => p.property !== 'result');
  });

  readonly hasEditableOutputs = computed(() => this.editableOutputPorts().length > 0);

  readonly codeValidationErrors = signal<string[]>([]);
  readonly codeValidationWarnings = signal<string[]>([]);

  ngOnInit() {
    this._ports.set([...(this.nodeData?.ports ?? [])]);
    this._parameters.set({ ...(this.nodeInstance?.parameters ?? {}) });
    this._metadata.set({ ...(this.nodeInstance?.metadata ?? {}) });
    this._disabled.set(this.nodeInstance?.disabled === true);
    const conditionValue = (this.nodeInstance?.parameters ?? {})['condition'];
    if (conditionValue && typeof conditionValue === 'object') {
      this._condition.set(conditionValue as unknown as SwitchCaseCondition);
    }
    this._conditionDelegated.set((this.nodeInstance?.inputBindings ?? {})['condition']?.mode === 'edge');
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
    if (this.isCodeNode()) {
      const nodeParameters = (this.nodeInstance?.parameters ?? {}) as Record<string, unknown>;
      const codeBinding = (this.nodeInstance?.inputBindings ?? {})['code'];
      const codeValue = nodeParameters['code'];
      if (!codeBinding && typeof codeValue === 'string' && codeValue.trim()) {
        this._values.update((values) => ({ ...values, code: codeValue }));
      }
      const nodeMetadata = (this.nodeInstance?.metadata ?? {}) as Record<string, unknown>;
      if (nodeMetadata['timeoutMs'] !== undefined) {
        this._metadata.update((metadata) => ({ ...metadata, timeoutMs: nodeMetadata['timeoutMs'] }));
      }
      // R1: the code node comes pre-filled with the code to perform its task.
      // The binding wins over the instance's `parameters.code`; otherwise the
      // manifest's `metadata.defaultCode` pre-fills the editor, but not when
      // the instance already carries a binding (an emptied field stays empty).
      const defaultValue = nodeMetadata['defaultCode'];
      if (
        !codeBinding &&
        codeValue === undefined &&
        !this._values()['code'] &&
        typeof defaultValue === 'string' &&
        defaultValue.trim()
      ) {
        this._values.update((values) => ({ ...values, code: defaultValue }));
      }
    }
  }

  onFieldChange(change: GraphPortFieldChange) {
    this._values.update((v) => ({ ...v, [change.property]: change.value }));
    this._portModes.update((m) => ({
      ...m,
      [change.property]: change.useAsPort ? 'port' : 'value',
    }));
  }

  onFieldModeChange(change: GraphPortFieldModeChange) {
    this._portValueModes.update((modes) => ({ ...modes, [change.property]: change.mode }));
    this._portModes.update((modes) => ({
      ...modes,
      [change.property]: change.mode === 'port' ? 'port' : 'value',
    }));
  }

  onConditionChange(change: GraphConditionEditorChange) {
    this._condition.set(change.condition);
    this._conditionValid.set(change.valid);
  }

  /** Applies a condition-port delegation change to the port modes. */
  onConditionDelegatedChange(delegated: boolean) {
    this._conditionDelegated.set(delegated);
    this._portModes.update((modes) => ({ ...modes, condition: delegated ? 'port' : 'value' }));
    this._portValueModes.update((modes) => ({
      ...modes,
      condition: delegated ? 'port' : 'literal',
    }));
  }

  /**
   * Applies the code timeout edit emitted by the kit number input.
   *
   * @param value - Raw number or numeric string; empty/invalid falls back to 1000 ms.
   */
  onTimeoutChange(value: string | number | null | undefined) {
    const timeoutMs = Number(value) || 1000;
    this._metadata.update((m) => ({ ...m, timeoutMs }));
  }

  /** UI2/P1-11: tracks the document-carried node-disable toggle. */
  onDisabledChange(disabled: boolean) {
    this._disabled.set(disabled === true);
  }

  validateCode(): boolean {
    this.codeValidationErrors.set([]);
    this.codeValidationWarnings.set([]);

    if (!this.isCodeNode()) return true;

    // Templated strings are not raw JS, so only literal/expression modes are
    // syntax-checked as a function body (§13 "Value input modes").
    if (this._portValueModes()['code'] === 'template') return true;

    const code = String(this._values()['code'] ?? '').trim();
    const codeWired = this._portModes()['code'] === 'port';

    if (codeWired) return true;

    if (!code) {
      this.codeValidationErrors.set(['Code is empty. Type code or wire from upstream.']);
      return false;
    }

    const errors: string[] = [];
    const warnings: string[] = [];

    try {
      const hasReturn = /\breturn\b[\s;]/.test(code);
      const body = hasReturn ? code : `return (${code});`;
      new Function(body);
    } catch (err) {
      errors.push(`Syntax error: ${(err as Error).message}`);
    }

    if (!/\breturn\b[\s;]/.test(code)) {
      warnings.push('No return statement — code will be treated as a single expression.');
    }

    this.codeValidationErrors.set(errors);
    this.codeValidationWarnings.set(warnings);

    return errors.length === 0;
  }

  /**
   * Validates and dismisses with the canonical node patch. A literal port whose
   * field is empty writes an explicit empty literal binding and marks
   * `parameters[portId]` with the `null` delete sentinel, so `node.update` keeps
   * the cleared value cleared.
   */
  save() {
    if (this.isCodeNode() && !this.validateCode()) {
      return;
    }
    if (this.isConditionNode() && this._condition() && !this._conditionValid()) {
      return;
    }
    const inputBindings: Record<string, GraphInputBinding> = {};
    const parameters: Record<string, GraphJsonValue> = { ...this._parameters() } as never;
    for (const port of this.inputPorts()) {
      const portId = port.path || port.property;
      if (!portId) continue;
      const mode = this._portValueModes()[portId] ?? graphPortDefaultValueMode(port);
      const raw = this._values()[portId];
      const body = raw === undefined || raw === null ? '' : String(raw);
      if (mode === 'port') {
        inputBindings[portId] = { mode: 'edge' };
        continue;
      }
      if (mode === 'literal') {
        if (body === '') {
          // Cleared port: explicit empty literal binding plus the `null` delete
          // sentinel for the stale `parameters[portId]` copy. A port with no
          // stored source is left unset, as before.
          if (parameters[portId] !== undefined || this.nodeInstance?.inputBindings?.[portId] !== undefined) {
            inputBindings[portId] = { mode: 'literal', value: '' };
            parameters[portId] = null;
          }
          continue;
        }
        // Model-builder widget ports (SAA-836 U1/S1): the structured-output
        // definition persists as a JSON object on BOTH surfaces — the literal
        // binding (executor parity) and `parameters` (the mastra lane reads
        // `parameters.structuredOutput` through resolveMastraStructuredOutput).
        if (isModelBuilderPort(port)) {
          const definition = modelBuilderStructuredDefinitionOf(raw);
          if (definition) {
            inputBindings[portId] = { mode: 'literal', value: definition as GraphJsonValue };
            parameters[portId] = definition as GraphJsonValue;
            continue;
          }
        }
        // A plain configured value (a code-authored or demo workflow's
        // `parameters[portId]`) is kept in step with the edit, in its own JSON
        // type, so the document never carries a stale copy.
        const previous = parameters[portId];
        if (isGraphPlainParameterValue(previous)) {
          const value = graphPortLiteralValueOf(body, previous);
          inputBindings[portId] = { mode: 'literal', value };
          parameters[portId] = value;
          continue;
        }
        inputBindings[portId] = { mode: 'literal', value: body as GraphJsonValue };
        continue;
      }
      const patch = graphPortValuePatchOf(port, mode, body);
      if (patch.binding) inputBindings[portId] = patch.binding;
      if (patch.template) parameters[portId] = patch.template as unknown as GraphJsonValue;
    }
    // Non-port parameter rows commit their edited literals onto the node's
    // `inputBindings` map as literal bindings (mode:'literal', value) so the
    // canonical document carries them on the binding surface; the value also
    // stays in `parameters` for the executor's own configuration read. A value
    // already persisted as a `GraphValueTemplate` is never overwritten by a
    // literal binding.
    for (const parameter of this.visibleParameterDefs()) {
      if (parameter.type === 'hidden') continue;
      if (isGraphValueTemplateValue(parameters[parameter.id])) continue;
      const edited = this._parameters()[parameter.id];
      if (edited === undefined) continue;
      inputBindings[parameter.id] = { mode: 'literal', value: edited as GraphJsonValue };
    }
    if (this.isConditionNode()) {
      const condition = this._condition();
      if (this._conditionDelegated()) {
        inputBindings['condition'] = { mode: 'edge' };
      } else if (condition) {
        parameters['condition'] = condition as unknown as GraphJsonValue;
        inputBindings['condition'] = {
          mode: 'literal',
          value: condition as unknown as GraphJsonValue,
        };
      }
    }
    const outputBindings: Record<string, GraphOutputBinding> = {};
    // The code node's `code` parameter is the executor's fallback read when the
    // port is not wired; it is only the raw literal. Expression/template modes
    // already persisted their `GraphValueTemplate` above and must not be clobbered.
    const codeValue = this._values()['code'];
    const codeMode = this._portValueModes()['code'];
    if (this.isCodeNode() && codeMode === 'literal' && typeof codeValue === 'string' && codeValue.trim()) {
      parameters['code'] = codeValue;
    }
    const metadata = { ...this._metadata() };
    const result: GraphNodeEditResult = {
      nodeId: this.nodeId,
      inputBindings,
      outputBindings,
      parameters,
      disabled: this._disabled(),
      ...(Object.keys(metadata).length ? { metadata: metadata as Record<string, GraphJsonValue> } : {}),
    };
    this.modalCtrl.dismiss(result, 'confirm');
  }

  cancel() {
    this.modalCtrl.dismiss(null, 'cancel');
  }
}
