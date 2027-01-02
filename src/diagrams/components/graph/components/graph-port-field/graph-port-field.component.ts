import { Component, Input, signal, computed, Output, EventEmitter, OnInit, inject } from '@angular/core';
import type { GraphPortDefinition, GraphValueTemplateLanguage } from '@decaf-ts/as-graph/shared';
import { PortDirection } from '@decaf-ts/as-graph/shared';
import { DcfButtonComponent, DcfInputFieldComponent, DcfTextAreaComponent } from '@decaf-ts/for-angular';
import { GraphCodeEditorHostComponent } from '../feature-host/graph-code-editor-host.component';
import { GraphTranslateService } from '../../i18n/graph-translate.service';
import { modelBuilderStructuredDefinitionOf } from '../../../../structured-output';
import { GraphModelBuilderHostComponent } from '../feature-host/graph-model-builder-host.component';
import { graphPortDefaultValueMode, graphPortValueModesOf, type GraphPortValueMode } from './graph-port-value';
import {
  graphExpressionPreviewOf,
  graphTemplatePreviewOf,
  type GraphPreviewContext,
  type GraphPreviewResult,
} from './graph-preview';
import type { IGraphPortFieldTheme } from './theme';
import { graphPortFieldTheme } from './theme';

type CodeEditorMode = 'formula' | 'code';

/** English fallbacks for the graph port-field locale keys (never hardcoded in the template). */
const GRAPH_PORT_FIELD_LABELS: Record<string, string> = {
  port_disabled: 'Value provided directly — clear it to connect from upstream',
  port_use_value: 'Port exposed — click to use a literal value',
  port_expose: 'Click to expose as port',
  wired_from_upstream: 'wired from upstream',
  exposed_for_downstream: 'exposed for downstream',
  value_mode_label: 'Value input mode',
  'value_mode.literal': 'Value',
  'value_mode.expression': 'Code',
  'value_mode.template': 'Template',
  'value_mode.formula': 'Formula',
  'value_mode.literal_short': 'Val',
  'value_mode.expression_short': '{ }',
  'value_mode.template_short': 'T',
  'value_mode.formula_short': 'ƒ',
  fx: 'fx',
  fx_hint: 'Switch between a literal value and an expression',
  convert_to_port: 'Convert to port',
  convert_to_port_hint: 'Use a value supplied by an upstream connection instead',
  preview: 'Preview',
  preview_run: 'Preview',
  preview_prompt: 'Run a preview against sample input data.',
  preview_error: 'Preview error',
  add_output_split: 'Add output split',
};

export type { GraphPortValueMode } from './graph-port-value';
/**
 * Declarative configuration for one port field rendered by
 * {@link GraphPortFieldComponent}.
 *
 * @property port - The canonical port definition being edited.
 * @property label - Display label for the field.
 * @property type - Resolved display type of the port value.
 * @property value - Current value of the port.
 * @property useAsPort - Whether the port stays a live connection port instead of becoming a value.
 * @property valueMode - Selected value-input mode, when the port's metadata gates it.
 * @category Graph
 */
export interface GraphPortFieldConfig {
  port: GraphPortDefinition;
  label: string;
  type: string;
  value: unknown;
  useAsPort: boolean;
  /** Currently selected value-input mode (gated by the port's metadata). */
  valueMode?: GraphPortValueMode;
  /** Persisted template/expression language for the current mode. */
  language?: GraphValueTemplateLanguage;
  /** Value modes the port's metadata allows; defaults to {@link graphPortValueModesOf}. */
  valueModes?: GraphPortValueMode[];
}

/** Value edit emitted on every content change; shape kept stable for callers. */
export interface GraphPortFieldChange {
  property: string;
  value: unknown;
  useAsPort: boolean;
}

/** Value-mode edit emitted when the user switches the input mode (§13). */
export interface GraphPortFieldModeChange {
  property: string;
  mode: GraphPortValueMode;
  language?: GraphValueTemplateLanguage;
}
/**
 * Editor for one node port: text/textarea/code editing, value-mode switching
 * (literal, template, expression, formula) and the structured-output
 * model-builder host, translating between the canonical port definition and the
 * node instance's stored value. Built on the kit standard: kit buttons and
 * form fields, with the Tailwind class map in `theme.ts` and no component
 * stylesheet.
 * @category Graph
 */
@Component({
  selector: 'ngx-decaf-graph-port-field',
  standalone: true,
  imports: [
    DcfButtonComponent,
    DcfInputFieldComponent,
    DcfTextAreaComponent,
    GraphCodeEditorHostComponent,
    GraphModelBuilderHostComponent,
  ],
  templateUrl: './graph-port-field.component.html',
})
export class GraphPortFieldComponent implements OnInit {
  /** Tailwind class map of the component (`theme.ts`). */
  protected readonly theme: IGraphPortFieldTheme = graphPortFieldTheme;

  @Input() field: GraphPortFieldConfig = {
    port: { property: '', name: '', direction: PortDirection.INPUT, label: '', required: false, hidden: false },
    label: '',
    type: 'text',
    value: '',
    useAsPort: false,
  };

  /** Sample data used by the expression/template preview. */
  @Input() previewContext: GraphPreviewContext | null = null;

  /**
   * Flat variant used by the node details dialog: borderless field rows (label above the control)
   * whose mode chips appear on hover or focus while staying keyboard reachable. The inspector dock
   * keeps the default field-card look.
   */
  @Input() flat = false;

  /** CSS height passed to the code editor when this port renders as code; empty keeps the default. */
  @Input() codeEditorHeight = '';
  /** CSS minimum height passed to the code editor; empty keeps the default. */
  @Input() codeEditorMinHeight = '';

  readonly _useAsPort = signal(false);
  readonly _value = signal('');
  readonly _valueMode = signal<GraphPortValueMode>('literal');
  /** Value mode before the last toggle, used to restore on cancel. */
  readonly _previousValueMode = signal<GraphPortValueMode>('literal');
  /** Backing signal for the evaluated preview. */
  readonly _preview = signal<GraphPreviewResult | null>(null);
  /** Parsed S1 structured-output definition for model-builder widget ports. */
  readonly _definition = signal<Record<string, unknown> | null>(null);

  readonly isInput = computed(() => this.field?.port?.direction === PortDirection.INPUT);
  readonly isOutput = computed(() => this.field?.port?.direction === PortDirection.OUTPUT);
  readonly useAsPort = computed(() => this._useAsPort());
  /**
   * R3 checkbox state: an input that already carries a user-provided value has
   * its checkbox disabled — the user introduced data directly, so the input cannot
   * be switched to a connection. An empty input (or an already-checked port) keeps
   * the checkbox enabled.
   */
  readonly ballDisabled = computed(() => this.isInput() && !this.useAsPort() && this._value().trim().length > 0);
  /**
   * R4-9 checkbox state: the input is always "bound" once it either carries a
   * user-provided value (value mode) or is exposed as a port (port mode), so the
   * checkbox renders selected in both cases. A value-provided input keeps the
   * checkbox selected but disabled — the port stays invisible/unusable, enforcing
   * the value-XOR-port exclusivity.
   */
  readonly ballSelected = computed(() => this.useAsPort() || this.ballDisabled());
  readonly portLabel = computed(() => this.field?.port?.name ?? '');
  readonly fieldLabel = computed(() => this.field?.label ?? '');
  readonly fieldType = computed(() => this.field?.type ?? 'text');
  readonly isTextarea = computed(() => this.fieldType() === 'textarea');

  readonly elementTag = computed(() => {
    const el = this.field?.port?.element as { tag?: string } | undefined;
    return el?.tag ?? '';
  });
  readonly useCodeEditor = computed(() => this.isInput() && this.elementTag() === 'code-editor');
  readonly codeEditorMode = computed<CodeEditorMode>(() => (this.elementTag() === 'code-editor' ? 'code' : 'formula'));

  /**
   * Model-builder widget ports (SAA-836 U1/S1): a manifest port decorated with
   * `@uielement("ngx-decaf-model-builder")` (the agent family's
   * `structuredOutput`) edits its literal value through the model-builder
   * component instead of a raw text field. The persisted value is the S1
   * structured-output definition object.
   */
  readonly useModelBuilder = computed(() => this.isInput() && this.elementTag() === 'ngx-decaf-model-builder');
  readonly showModelBuilder = computed(() => this.useModelBuilder() && this.isLiteralMode());
  readonly definitionValue = computed(() => this._definition());

  /**
   * Value modes the port's metadata allows (§13 "Gating"). The modal passes an
   * explicit `valueModes` list; otherwise the port's own metadata decides.
   */
  readonly valueModes = computed<GraphPortValueMode[]>(
    () => this.field?.valueModes ?? graphPortValueModesOf(this.field?.port)
  );
  readonly valueMode = computed(() => this._valueMode());
  /**
   * Value modes that render as selectable mode buttons (never `port`; the
   * expression mode has its own dedicated `fx` toggle).
   */
  readonly valueModeButtons = computed(() =>
    this.valueModes().filter((mode) => mode !== 'port' && mode !== 'expression')
  );
  /** Whether the `fx` expression toggle applies to this field. */
  readonly showFxToggle = computed(() => this.isInput() && this.valueModes().includes('expression'));
  /** Whether the `fx` expression mode is active. */
  readonly fxActive = computed(() => this._valueMode() === 'expression');
  /** Whether the input can be converted into an upstream-connected port. */
  readonly canConvertToPort = computed(
    () => this.isInput() && this.valueModes().includes('port') && !this._useAsPort() && this._valueMode() !== 'port'
  );
  /** Whether the current input can be previewed. */
  readonly canPreview = computed(
    () =>
      this.isInput() &&
      this._value().trim().length > 0 &&
      (this._valueMode() === 'expression' || this._valueMode() === 'formula' || this._valueMode() === 'template')
  );
  /** The evaluated preview, when available. */
  readonly preview = this._preview.asReadonly();
  /**
   * Whether the code editor renders for the current value mode: an input in
   * `expression`/`formula`/`template` mode always uses the IDE-like editor,
   * and a code-capable port keeps its manifest `code-editor` routing.
   */
  readonly showValueCodeEditor = computed(
    () =>
      this.isInput() &&
      (this._valueMode() === 'expression' ||
        this._valueMode() === 'formula' ||
        this._valueMode() === 'template' ||
        this.useCodeEditor())
  );
  readonly valueCodeEditorMode = computed<CodeEditorMode>(() =>
    this._valueMode() === 'expression' || this._valueMode() === 'template' ? 'code' : this.codeEditorMode()
  );
  readonly valueLanguage = computed<GraphValueTemplateLanguage | undefined>(() => this.field?.language);
  readonly isLiteralMode = computed(() => this._valueMode() === 'literal');
  readonly isExpressionMode = computed(() => this._valueMode() === 'expression');
  readonly isFormulaMode = computed(() => this._valueMode() === 'formula');
  readonly isTemplateMode = computed(() => this._valueMode() === 'template');

  @Output() fieldChange = new EventEmitter<GraphPortFieldChange>();
  @Output() fieldModeChangeEvent = new EventEmitter<GraphPortFieldModeChange>();

  /**
   * Root field classes: base card plus the port-mode and output-port accents, or the borderless
   * flat row when the flat variant is active.
   * @returns {string} The root class string.
   */
  protected rootClass(): string {
    return this.flat
      ? [
          this.theme.rootFlat,
          this.useAsPort() ? this.theme.rootPortFlat : '',
          this.isOutput() ? this.theme.rootOutput : '',
        ]
          .filter(Boolean)
          .join(' ')
      : [this.theme.root, this.useAsPort() ? this.theme.rootPort : '', this.isOutput() ? this.theme.rootOutput : '']
          .filter(Boolean)
          .join(' ');
  }

  /**
   * Label-row chip cluster classes: the flat variant hides the chips until hover or focus, while
   * keeping them focusable and keyboard reachable.
   * @returns {string} The controls class string.
   */
  protected controlsClass(): string {
    return this.flat ? `${this.theme.controls} ${this.theme.controlsFlat}` : this.theme.controls;
  }

  /** Port-toggle classes: base dot plus its selected/resting state. */
  protected readonly ballClass = computed(() =>
    [this.theme.ball, this.ballSelected() ? this.theme.ballActive : this.theme.ballIdle].filter(Boolean).join(' ')
  );

  /** Accessible name and tooltip of the port toggle, translated per toggle state. */
  protected readonly ballLabel = computed(() =>
    this.ballDisabled()
      ? this.modeLabel('port_disabled')
      : this.useAsPort()
        ? this.modeLabel('port_use_value')
        : this.modeLabel('port_expose')
  );

  /** Preview value classes: monospace base plus the ok/error tone of the current result. */
  protected readonly previewValueClass = computed(() => {
    const result = this.preview();
    const tone = result && !result.ok ? this.theme.previewValueError : this.theme.previewValueOk;
    return `${this.theme.previewValue} ${tone}`;
  });

  private readonly i18n = inject(GraphTranslateService);

  /** Resolves one port-field locale key through `@ngx-translate` (§13 locale rule). */
  modeLabel(key: string): string {
    return this.i18n.key(`graph.editor.port.${key}`, GRAPH_PORT_FIELD_LABELS[key] ?? key);
  }

  ngOnInit() {
    const f = this.field;
    this._useAsPort.set(f?.useAsPort ?? false);
    this._value.set(
      f?.value === undefined || f?.value === null
        ? ''
        : typeof f.value === 'object'
          ? JSON.stringify(f.value)
          : String(f.value)
    );
    if (this.useModelBuilder()) {
      this._definition.set(modelBuilderStructuredDefinitionOf(f?.value));
    }
    const modes = this.valueModes();
    const fallback = graphPortDefaultValueMode(f?.port);
    const seeded = f?.valueMode && modes.includes(f.valueMode) ? f.valueMode : fallback;
    this._valueMode.set(seeded);
    if (seeded !== 'expression' && seeded !== 'formula') {
      this._previousValueMode.set(seeded === 'port' ? 'literal' : seeded);
    }
    if (seeded === 'template') {
      this.refreshPreview();
    }
  }

  setValueMode(mode: GraphPortValueMode) {
    if (!this.valueModes().includes(mode)) return;
    const current = this._valueMode();
    if (current !== 'expression' && current !== 'formula' && current !== mode) {
      this._previousValueMode.set(current);
    }
    this._valueMode.set(mode);
    this._useAsPort.set(mode === 'port');
    this._preview.set(null);
    this.fieldModeChangeEvent.emit({
      property: this.field.port.property,
      mode,
      language: this.valueLanguage(),
    });
    if (mode === 'template') {
      this.refreshPreview();
    }
    this.emitChange();
  }

  /** Toggles the `fx` expression mode on/off. */
  toggleFx() {
    const current = this._valueMode();
    if (current === 'expression') {
      const restore = this._previousValueMode();
      this.setValueMode(restore === 'expression' ? 'literal' : restore);
      return;
    }
    this.setValueMode('expression');
  }

  /** Converts this input value into an upstream-connected port. */
  convertToPort() {
    if (!this.canConvertToPort()) return;
    this.setValueMode('port');
  }

  /** Evaluates the current expression/template against the sample context. */
  refreshPreview() {
    const body = this._value();
    const mode = this._valueMode();
    if (!body.trim() || (mode !== 'expression' && mode !== 'formula' && mode !== 'template')) {
      this._preview.set(null);
      return;
    }
    this._preview.set(
      mode === 'template'
        ? graphTemplatePreviewOf(body, this.previewContext)
        : graphExpressionPreviewOf(body, this.valueLanguage(), this.previewContext)
    );
  }

  togglePort(event: Event) {
    const checked = (event.target as HTMLInputElement).checked;
    this._useAsPort.set(checked);
    if (checked) {
      this._valueMode.set('port');
      this.fieldModeChangeEvent.emit({
        property: this.field.port.property,
        mode: 'port',
        language: this.valueLanguage(),
      });
    } else if (this._valueMode() === 'port') {
      const fallback = this._previousValueMode();
      this._valueMode.set(fallback);
      this.fieldModeChangeEvent.emit({
        property: this.field.port.property,
        mode: fallback,
        language: this.valueLanguage(),
      });
    }
    this.emitChange();
  }

  toggleBall() {
    if (this.isInput()) {
      this.setValueMode(this._useAsPort() ? this._previousValueMode() : 'port');
      return;
    }
    this._useAsPort.update((v) => !v);
    this.emitChange();
  }

  /**
   * Stores an edited text/textarea value and emits the change. Accepts the
   * kit form fields' `(valueChange)` payload (or a native input event).
   * @param value - Edited value from the kit field, or a native input event. `undefined` emissions are ignored.
   */
  onValueChange(value: unknown): void {
    // Kit form fields clear their `value` model in ngOnDestroy, which emits
    // `valueChange(undefined)` while the row is being torn down (node switch,
    // mode switch). Ignore that teardown emission so it never resets the form.
    if (value === undefined) return;
    const raw = value instanceof Event ? (value.target as HTMLInputElement | HTMLTextAreaElement).value : value;
    this._value.set(raw === null ? '' : String(raw));
    if (this._valueMode() === 'template') {
      this.refreshPreview();
    } else {
      this._preview.set(null);
    }
    this.emitChange();
  }

  onCodeChange(code: string) {
    this._value.set(code);
    this._preview.set(null);
    this.emitChange();
  }

  /** Model-builder widget edit (SAA-836 U1/S1): stores the emitted S1 definition object. */
  onDefinitionChange(definition: Record<string, unknown>) {
    this._definition.set(definition);
    this._value.set(JSON.stringify(definition));
    this.emitChange();
  }

  addOutputSplit() {
    this.fieldChange.emit({
      property: this.field.port.property,
      value: this._value(),
      useAsPort: true,
    });
  }

  private emitChange() {
    this.fieldChange.emit({
      property: this.field.port.property,
      value: this.useModelBuilder() ? this._definition() : this._value(),
      useAsPort: this._useAsPort(),
    });
  }
}
