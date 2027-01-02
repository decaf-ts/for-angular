import { Component, computed, inject, Input, OnInit, signal } from '@angular/core';
import type { SwitchNodeMetadata as BaseSwitchNodeMetadata, SwitchCase } from '@decaf-ts/as-graph/shared';
import { IonContent, IonHeader, ModalController } from '@ionic/angular';
import {
  DcfButtonComponent,
  DcfCheckboxComponent,
  DcfIconComponent,
  DcfInputFieldComponent,
} from '@decaf-ts/for-angular';
import {
  GraphConditionEditorComponent,
  type GraphConditionEditorChange,
} from '../graph-condition-editor/graph-condition-editor.component';
import { GraphTranslateService } from '../../i18n/graph-translate.service';
import type { IGraphSwitchEditModalTheme } from './theme';
import { graphSwitchEditModalTheme } from './theme';

/** English fallbacks for the switch-editor locale keys (§13 locale rule). */
const GRAPH_SWITCH_EDIT_LABELS: Record<string, string> = {
  cancel: 'Cancel',
  save: 'Save',
  conditions: 'Conditions',
  add: 'Add',
  drag_to_reorder: 'Drag to reorder',
  remove_condition: 'Remove condition',
  label_placeholder: 'Label',
  empty: 'No conditions. Click "Add" to create one.',
  default_port: 'Default port',
  default_fallback: 'fallback when no condition matches',
  no_default: 'no default — throws an error when no case matches',
  case_prefix: 'Case',
};

let caseIdCounter = 0;

function generateCaseId(): string {
  caseIdCounter += 1;
  return `case-${Date.now()}-${caseIdCounter}`;
}

function sanitizePortName(label: string): string {
  return (
    label
      .replace(/[^a-zA-Z0-9_]/g, '_')
      .replace(/_+/g, '_')
      .replace(/^_|_$/g, '')
      .toLowerCase() || 'case'
  );
}
/**
 * Outcome of editing a switch node: the canonical node-instance patches the
 * modal produced.
 *
 * @property nodeId - Id of the edited switch node.
 * @property values - Updated per-port values.
 * @property portModes - Per-port port/value mode flags.
 * @property outputSplits - Declared output split configuration.
 * @property switchMetadata - Canonical switch metadata (cases and conditions).
 * @property autoCreateDefaultNode - Whether the default case node should be created automatically.
 * @category Graph
 */
export interface GraphSwitchEditResult {
  nodeId: string;
  values: Record<string, unknown>;
  portModes: Record<string, 'port' | 'value'>;
  outputSplits: string[];
  switchMetadata: BaseSwitchNodeMetadata;
  autoCreateDefaultNode: boolean;
}

type SwitchNodeMetadata = BaseSwitchNodeMetadata & { hasDefault?: boolean };
/** Reads the value out of either a native event or a kit control emission. */
function controlValueOf(event: Event | { value?: unknown } | string | undefined): string {
  if (typeof event === 'string') return event;
  if (!event) return '';
  if ('value' in event && event.value !== undefined) return String(event.value);
  const target = (event as Event).target as { value?: unknown } | null;
  return target?.value === undefined || target?.value === null ? '' : String(target.value);
}

/**
 * Modal editor for switch nodes: per-case condition editing through
 * {@link GraphConditionEditorComponent} plus output split and default-case
 * controls, producing a {@link GraphSwitchEditResult} patch. Built on the kit
 * standard: kit buttons, icon, switch and input, Tailwind class map in
 * `theme.ts` and no component stylesheet.
 * @category Graph
 */
@Component({
  selector: 'ngx-decaf-graph-switch-edit-modal',
  standalone: true,
  imports: [
    IonContent,
    IonHeader,
    DcfButtonComponent,
    DcfCheckboxComponent,
    DcfIconComponent,
    DcfInputFieldComponent,
    GraphConditionEditorComponent,
  ],
  templateUrl: './graph-switch-edit-modal.component.html',
  host: { class: 'block h-full' },
})
export class GraphSwitchEditModalComponent implements OnInit {
  /** Tailwind class map of the component (`theme.ts`). */
  protected readonly theme: IGraphSwitchEditModalTheme = graphSwitchEditModalTheme;

  @Input() nodeTitle = '';
  @Input() nodeId = '';
  @Input() inputProperties: string[] = [];
  @Input() initialSwitchMetadata: SwitchNodeMetadata = { cases: [], defaultPort: 'default' };

  private readonly modalCtrl = inject(ModalController);
  private readonly i18n = inject(GraphTranslateService);

  /** Resolves one switch-editor locale key through `@ngx-translate` (§13 locale rule). */
  label(key: string): string {
    return this.i18n.key(`graph.editor.switch.${key}`, GRAPH_SWITCH_EDIT_LABELS[key] ?? key);
  }

  readonly _cases = signal<SwitchCase[]>([]);
  readonly _defaultPort = signal('default');
  readonly _hasDefault = signal(false);
  readonly _wasDefaultToggledOn = signal(false);
  readonly _draggedId = signal<string | null>(null);
  readonly _dragOverIndex = signal<number | null>(null);

  readonly cases = this._cases.asReadonly();
  readonly defaultPort = this._defaultPort.asReadonly();
  readonly hasDefault = this._hasDefault.asReadonly();
  readonly draggedId = this._draggedId.asReadonly();
  readonly dragOverIndex = this._dragOverIndex.asReadonly();
  readonly outputPorts = computed(() => {
    const ports = this._cases().map((c) => c.outputPort);
    if (this._hasDefault()) {
      ports.push(this._defaultPort());
    }
    return ports;
  });

  ngOnInit() {
    this._cases.set(this.initialSwitchMetadata.cases.map((c) => ({ ...c })));
    this._defaultPort.set(this.initialSwitchMetadata.defaultPort ?? 'default');
    this._hasDefault.set(this.initialSwitchMetadata.hasDefault === true);
  }

  addCase() {
    const id = generateCaseId();
    const label = `${this.label('case_prefix')} ${this._cases().length + 1}`;
    const outputPort = `case_${this._cases().length + 1}`;
    const newCase: SwitchCase = {
      id,
      label,
      condition: { op: 'eq', left: { path: '' }, right: { const: '' } },
      outputPort,
    };
    this._cases.update((cases) => [...cases, newCase]);
  }

  removeCase(id: string) {
    this._cases.update((cases) => cases.filter((c) => c.id !== id));
  }

  /**
   * Keyboard reorder for a switch case (OD11 keyboard reachability): the drag
   * handle is focusable and ArrowUp/ArrowDown move the case without a pointer.
   */
  onCaseKeydown(index: number, event: KeyboardEvent) {
    if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
    event.preventDefault();
    const target = event.key === 'ArrowUp' ? index - 1 : index + 1;
    if (target < 0 || target >= this._cases().length) return;
    this._cases.update((cases) => {
      const updated = [...cases];
      const [moved] = updated.splice(index, 1);
      updated.splice(target, 0, moved);
      return updated;
    });
  }

  onDragStart(id: string, event: DragEvent) {
    this._draggedId.set(id);
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('text/plain', id);
    }
  }

  onDragEnd() {
    this._draggedId.set(null);
    this._dragOverIndex.set(null);
  }

  onDragOver(index: number, event: DragEvent) {
    event.preventDefault();
    if (event.dataTransfer) event.dataTransfer.dropEffect = 'move';
    if (this._dragOverIndex() !== index) {
      this._dragOverIndex.set(index);
    }
  }

  onDragLeave() {
    this._dragOverIndex.set(null);
  }

  onDrop(index: number, event: DragEvent) {
    event.preventDefault();
    const draggedId = this._draggedId() ?? event.dataTransfer?.getData('text/plain');
    this._draggedId.set(null);
    this._dragOverIndex.set(null);
    if (!draggedId) return;

    this._cases.update((cases) => {
      const fromIndex = cases.findIndex((c) => c.id === draggedId);
      if (fromIndex === -1 || fromIndex === index) return cases;
      const updated = [...cases];
      const [moved] = updated.splice(fromIndex, 1);
      updated.splice(index, 0, moved);
      return updated;
    });
  }

  /**
   * Applies the default-port switch state from either a native event or the
   * kit checkbox `changeEvent` detail (`{ value: 'true' | 'false' }`).
   *
   * @param event - Native change event or kit checkbox detail.
   */
  onHasDefaultChange(event: Event | { value?: unknown }) {
    const detail = event as { value?: unknown; target?: { checked?: boolean } };
    const next = detail.value !== undefined ? detail.value === 'true' : !!detail.target?.checked;
    if (next && !this._hasDefault()) {
      this._wasDefaultToggledOn.set(true);
    }
    this._hasDefault.set(next);
  }

  /**
   * Applies a case label change from either a native event or the kit input
   * `valueChange` string, re-deriving the output port name.
   *
   * @param id - Case id being renamed.
   * @param event - Native event or raw label string.
   */
  onCaseLabelChange(id: string, event: Event | string | undefined) {
    const label = controlValueOf(event);
    const outputPort = sanitizePortName(label);
    this._cases.update((cases) => cases.map((c) => (c.id === id ? { ...c, label, outputPort } : c)));
  }

  onConditionChange(id: string, change: GraphConditionEditorChange) {
    this._cases.update((cases) => cases.map((c) => (c.id === id ? { ...c, condition: change.condition } : c)));
  }

  trackCase(index: number, item: SwitchCase): string {
    return item.id;
  }

  save() {
    const result: GraphSwitchEditResult = {
      nodeId: this.nodeId,
      values: {},
      portModes: {},
      outputSplits: [],
      switchMetadata: {
        cases: this._cases(),
        defaultPort: this._defaultPort(),
        hasDefault: this._hasDefault(),
      },
      autoCreateDefaultNode: this._wasDefaultToggledOn(),
    };
    this.modalCtrl.dismiss(result, 'confirm');
  }

  cancel() {
    this.modalCtrl.dismiss(null, 'cancel');
  }
}
