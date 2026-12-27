/**
 * @module for-angular/graph/components/graph-renderer/graph-renderer-workflow-inputs
 * @summary Workflow run-form state and output presentation logic.
 * @description Projects declared-port or decorated-root workflow inputs into reactive form fields, rebuilds the form, validates input values and formats run outputs.
 */
import { computed, signal, untracked, type WritableSignal } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators, type AbstractControl } from '@angular/forms';
import type {
  GraphPortDefinition,
  GraphWorkflowDefinition,
  GraphWorkflowPortInstance,
} from '@decaf-ts/as-graph/shared';
import { PortDirection } from '@decaf-ts/as-graph/shared';
import type { GraphRunValidationIssue } from '../graph-node-inspection/graph-node-inspection.component';
import {
  graphIoBinariesOf,
  graphIoBinaryUrl,
  graphIoWithoutBinaries,
  type GraphIoBinaryEntry,
} from '../graph-io-viewer/graph-io-viewer.component';
import type { GraphWorkflowDocumentStore } from '../../document/GraphWorkflowDocumentStore';
import { graphRunState } from '../../runs/GraphRunStateStore';
import {
  buildWorkflowInputFields,
  buildWorkflowInputFieldsFromPorts,
  normalizeWorkflowInputValues,
  type WorkflowInputFieldDefinition,
} from '../../workflow-inputs';

/**
 * Trigger kinds whose run payload is supplied through the run request's
 * `payload` input (`triggerRunPayload`). A workflow that declares no boundary
 * input but is started by one of these still needs that payload at run time
 * (D3/SAA-2988, the SAA-720 input-form gap), so the run form exposes it.
 */
const GRAPH_RUN_PAYLOAD_TRIGGER_KINDS: ReadonlySet<string> = new Set([
  'core.trigger.event',
  'core.trigger.manual',
  'core.trigger.schedule',
  'core.trigger.webhook',
  'core.trigger.form',
]);

/**
 * @description Dependencies injected into {@link GraphRendererWorkflowInputs}.
 * @summary Supplies the document store, form builder, workflow definition accessor, run outputs accessor and backend URL.
 * @interface GraphRendererWorkflowInputsDeps
 */
export interface GraphRendererWorkflowInputsDeps {
  /** @description Document store owning the canonical workflow, when present. */
  documentStore: GraphWorkflowDocumentStore | null;
  /** @description Form builder used to create the run form. */
  formBuilder: FormBuilder;
  /** @description Resolves the current workflow definition. */
  workflowDefinition: () => GraphWorkflowDefinition;
  /** @description Resolves the last run's outputs, or `null` when no run result is available. */
  outputs: () => Record<string, unknown> | null;
  /** @description Backend base URL used to build run-binary links. */
  backendUrl: string;
}

/**
 * @description Workflow run-form state and output presentation logic for the graph renderer.
 * @summary Handles declared-port projection, reactive form rebuilding, validation messages and output value formatting.
 * @class GraphRendererWorkflowInputs
 */
export class GraphRendererWorkflowInputs {
  /** @description Current normalized run-form input values. */
  readonly values: WritableSignal<Record<string, unknown>> = signal<Record<string, unknown>>({});

  /**
   * The run form's fields and `FormGroup` published together (G1/SAA-783): the
   * template renders `workflowInputFields()` and binds `workflowInputForm()`
   * from this single source, so the controls and the form's controls can never
   * momentarily disagree (a field whose control name is absent from the form
   * throws Angular's `_rawValidators` read on the null control).
   */
  private readonly binding: WritableSignal<{
    form: FormGroup;
    fields: WorkflowInputFieldDefinition[];
  }> = signal({ form: this.deps.formBuilder.group({}), fields: [] });

  /** @description Reactive form bound to the served workflow inputs. */
  readonly form = computed(() => this.binding().form);
  /** @description Run-form field definitions, published together with {@link form}. */
  readonly fields = computed<WorkflowInputFieldDefinition[]>(() => this.binding().fields);

  /**
   * Declared input ports of the loaded canonical document (G1/SAA-783). When a
   * document owns the canvas — every fixture catalog load — its own declared
   * inputs drive the run form; with no document (a bare decorated demo root)
   * the fallback is the decorated root's compiled ports.
   */
  private readonly declaredWorkflowInputPorts = computed<readonly GraphWorkflowPortInstance[] | null>(() => {
    const document = this.deps.documentStore?.document();
    // A loaded document is authoritative even when it declares zero inputs:
    // never fall back to the decorated demo root's fields for a fixture that
    // takes no input.
    if (!document) return null;
    return document.inputs ?? [];
  });

  /**
   * Declared output ports of the loaded canonical document. The right-hand
   * "Run result" panel reads its labels from here so a fixture's outputs
   * (`collected`, …) match the keys the engine returns, instead of the
   * decorated demo root's ports.
   */
  readonly declaredWorkflowOutputPorts = computed<readonly GraphPortDefinition[] | null>(() => {
    const outputs = this.deps.documentStore?.document()?.outputs;
    if (!outputs || outputs.length === 0) return null;
    return outputs.map((port) => ({
      property: port.id,
      path: port.id,
      direction: PortDirection.OUTPUT,
      name: port.id,
      label: port.label ?? port.id,
      type: port.schema?.type,
      required: Boolean(port.required),
      hidden: false,
    }));
  });

  /**
   * @description Creates the workflow-inputs controller.
   * @param deps - Dependencies for document access, form creation, workflow definition and run outputs.
   */
  constructor(private readonly deps: GraphRendererWorkflowInputsDeps) {}

  /**
   * @description Builds the run form's editable fields from whichever input source is authoritative: the loaded document's declared ports when present, else the decorated root's compiled ports. Trigger-started documents also receive an optional JSON `payload` field.
   * @param values - Current input values used as field defaults.
   * @returns The ordered run-form field definitions.
   */
  fieldsFor(values?: Record<string, unknown>): WorkflowInputFieldDefinition[] {
    const ports = this.declaredWorkflowInputPorts();
    if (!ports) return buildWorkflowInputFields(this.deps.workflowDefinition(), values);
    const modelFields = buildWorkflowInputFields(this.deps.workflowDefinition(), values);
    const modelFieldsByPath = new Map(modelFields.map((field) => [field.path, field]));
    const fields = buildWorkflowInputFieldsFromPorts(ports, values).map((docField) => {
      const modelField = modelFieldsByPath.get(docField.path) ?? modelFieldsByPath.get(docField.property);
      if (!modelField) return docField;
      const validators = [...modelField.validators];
      if (docField.required && !modelField.required) validators.push(Validators.required);
      return {
        ...modelField,
        property: docField.property,
        path: docField.path,
        controlName: docField.controlName,
        label: modelField.label || docField.label,
        placeholder: docField.placeholder ?? modelField.placeholder,
        value: docField.value !== undefined ? docField.value : modelField.value,
        required: docField.required || modelField.required,
        validators,
      };
    });
    this.appendTriggerRunPayloadField(fields);
    return fields;
  }

  /**
   * D3/SAA-2988 (the SAA-720 run-form gap): a workflow started by an entry
   * trigger consumes the event payload from the run request's `payload` input,
   * but such fixtures declare no boundary input, so the run form had nowhere to
   * supply it. Append an optional JSON `payload` field for trigger-started
   * documents unless an input already owns that name.
   *
   * @param fields - The run form's declared fields, mutated in place.
   */
  private appendTriggerRunPayloadField(fields: WorkflowInputFieldDefinition[]): void {
    const document = this.deps.documentStore?.document();
    if (!document) return;
    if (!document.nodes.some((node) => GRAPH_RUN_PAYLOAD_TRIGGER_KINDS.has(node.kind))) return;
    if (fields.some((field) => field.path === 'payload' || field.property === 'payload')) return;
    fields.push({
      property: 'payload',
      path: 'payload',
      controlName: 'payload',
      label: 'Payload',
      placeholder: 'JSON payload delivered to the trigger',
      controlType: 'textarea',
      value: undefined,
      validators: [],
      required: false,
      valueType: 'json',
    });
  }

  /**
   * Builds the reactive form backing the served workflow inputs.
   *
   * @param fields - The workflow input field definitions to bind.
   * @returns A form group keyed by each field's control name.
   */
  formForFields(fields: WorkflowInputFieldDefinition[]): FormGroup {
    return new FormGroup(
      Object.fromEntries(
        fields.map((field) => [
          field.controlName,
          new FormControl(field.value, {
            validators: field.validators,
            nonNullable: false,
          }),
        ])
      )
    );
  }

  /**
   * Rebuilds the run form from the authoritative input source, seeding controls
   * with the current values so a rebuild never clobbers restored inputs.
   *
   * @returns Cleanup callback unsubscribing the form's valueChanges listener.
   */
  rebuildBinding(): () => void {
    // Reading the values untracked keeps the owning effect from re-firing on
    // every keystroke (the form's own `valueChanges` publishes them).
    const currentValues = untracked(() => this.values());
    const fields = this.fieldsFor(currentValues);
    const form = this.formForFields(fields);
    this.binding.set({ form, fields });
    this.values.set(normalizeWorkflowInputValues(fields, form.getRawValue() as Record<string, unknown>));

    const subscription = form.valueChanges.subscribe((value) => {
      const nextValues = (value ?? {}) as Record<string, unknown>;
      this.values.set(normalizeWorkflowInputValues(fields, nextValues));
    });

    return () => subscription.unsubscribe();
  }

  /**
   * Snapshot of the workflow-input form for a run (G3-13): the same form the
   * renderer builds and validates drives the run inputs, so a boundary edit and a
   * Run share one input source. Returns the normalized values, whether the form is
   * valid, and the structured validation messages when it is not.
   */
  workflowInputPayload(): {
    valid: boolean;
    inputs: Record<string, unknown>;
    errors: GraphRunValidationIssue[];
  } {
    const form = this.form();
    const values = normalizeWorkflowInputValues(this.fields(), form.getRawValue() as Record<string, unknown>);
    const errors: GraphRunValidationIssue[] = [];
    for (const field of this.fields()) {
      const control = form.get(field.controlName);
      if (!control || !control.errors) continue;
      for (const message of this.controlErrorMessages(field)) {
        errors.push({ path: field.path, message, code: 'workflow-input' });
      }
    }
    return { valid: form.valid, inputs: values, errors };
  }

  /**
   * @description Resolves the form control for a run-form field.
   * @param controlName - The field's form control name.
   * @returns The matching control, or `null` when absent.
   */
  controlFor(controlName: string): AbstractControl | null {
    return this.form().get(controlName);
  }

  /**
   * @description Validation messages for a field, shown once its control is dirty or touched.
   * @param field - The field whose errors are requested.
   * @returns The validation messages, or an empty array when the field is valid or untouched.
   */
  fieldErrors(field: WorkflowInputFieldDefinition): string[] {
    const control = this.controlFor(field.controlName);
    if (!control || !control.errors || (!control.dirty && !control.touched)) return [];
    return this.controlErrorMessages(field);
  }

  /**
   * @description Validation messages for a field's control regardless of dirty/touched state (used by the run gate so a pristine invalid form still reports why, G3-33).
   * @param field - The field whose control errors are formatted.
   * @returns One message per active validator error.
   */
  controlErrorMessages(field: WorkflowInputFieldDefinition): string[] {
    const control = this.controlFor(field.controlName);
    if (!control || !control.errors) return [];

    return Object.entries(control.errors).map(([key, value]) => {
      switch (key) {
        case 'required':
          return `${field.label} is required`;
        case 'minlength':
          return `${field.label} must be at least ${(value as { requiredLength?: number })?.requiredLength ?? 0} characters`;
        case 'maxlength':
          return `${field.label} must be at most ${(value as { requiredLength?: number })?.requiredLength ?? 0} characters`;
        case 'min':
          return `${field.label} must be greater than or equal to ${(value as { min?: unknown })?.min ?? 'the minimum value'}`;
        case 'max':
          return `${field.label} must be less than or equal to ${(value as { max?: unknown })?.max ?? 'the maximum value'}`;
        case 'pattern':
          return `${field.label} does not match the expected format`;
        case 'email':
          return `${field.label} must be a valid email address`;
        case 'enum':
          return `${field.label} must be one of the allowed values`;
        case 'step':
          return `${field.label} must use the configured step`;
        default:
          return `${field.label} is invalid`;
      }
    });
  }

  /**
   * @description Resolves the display label of a workflow input field.
   * @param property - The field path or property name.
   * @returns The field's label, falling back to the property name.
   */
  inputLabel(property: string): string {
    return this.fields().find((field) => field.path === property)?.label || property;
  }

  /**
   * @description Formats an arbitrary value for display in output and input readouts.
   * @param value - The value to format.
   * @returns A readable string; empty values become `empty`, dates use ISO-8601 and objects are JSON-serialized.
   */
  displayValue(value: unknown): string {
    if (value === undefined || value === null || value === '') return 'empty';
    if (typeof value === 'string') return value;
    if (typeof value === 'number' || typeof value === 'boolean') return String(value);
    if (value instanceof Date) return value.toISOString();
    try {
      return JSON.stringify(value);
    } catch {
      return String(value);
    }
  }

  /**
   * @description Formats a workspace output port value from the last run.
   * @param portProperty - The output port property name.
   * @returns The binary-stripped value, `pending run result` when no run outputs exist, or `empty` for an empty value.
   */
  workflowOutputValue(portProperty: string): string {
    const outs = this.deps.outputs();
    if (!outs) return 'pending run result';
    const value = outs[portProperty];
    return this.displayValue(graphIoWithoutBinaries(value));
  }

  /**
   * Whether a workflow output holds a real value (not a status label such as
   * "empty" or "pending run result"). Data renders as-is — status labels are
   * uppercased pills, which would misrepresent data.
   */
  workflowOutputHasValue(portProperty: string): boolean {
    const outs = this.deps.outputs();
    if (!outs) return false;
    const value = outs[portProperty];
    return value !== undefined && value !== null && value !== '';
  }

  /**
   * Files a workflow output carries. A run never sends bytes to the editor;
   * each binary is a store reference, listed with links to the run binary
   * endpoint (same as the node I/O panels' binary tab).
   */
  workflowOutputBinaries(portProperty: string): GraphIoBinaryEntry[] {
    const outs = this.deps.outputs();
    return outs ? graphIoBinariesOf(outs[portProperty]) : [];
  }

  /** Link to a workflow output binary on the last run, or `null`. */
  workflowOutputBinaryUrl(entry: GraphIoBinaryEntry, action: 'view' | 'download'): string | null {
    return graphIoBinaryUrl(this.deps.backendUrl, graphRunState.runId(), entry, action);
  }
}
