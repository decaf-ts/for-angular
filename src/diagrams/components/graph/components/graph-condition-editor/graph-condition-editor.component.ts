import { Component, computed, ElementRef, EventEmitter, inject, Input, OnInit, Output, signal, viewChild } from '@angular/core';
import type { CodeCondition, ConditionExpression, ExprValue, SwitchCaseCondition } from '@decaf-ts/as-graph/shared';
import { DcfButtonComponent, DcfInputFieldComponent, DcfSelectComponent } from '@decaf-ts/for-angular';
import type { SelectOption } from '@decaf-ts/for-angular';
import { GraphCodeEditorHostComponent } from '../feature-host/graph-code-editor-host.component';
import { GraphTranslateService } from '../../i18n/graph-translate.service';
import {
  graphConditionSummaryOf,
  graphExpressionPreviewOf,
  type GraphPreviewContext,
  type GraphPreviewResult,
} from '../graph-port-field/graph-preview';
import type { IGraphConditionEditorTheme } from './theme';
import { graphConditionEditorTheme } from './theme';
/**
 * Editing surface of the switch-case condition editor: `graphical` for the
 * property/operator/value form and `code` for the raw condition expression.
 * @category Graph
 */
export type ConditionMode = 'graphical' | 'code';
/**
 * Emitted whenever the condition editor produces a value.
 *
 * @property condition - The edited {@link SwitchCaseCondition}.
 * @property valid - Whether the condition passes structural validation.
 * @category Graph
 */
export interface GraphConditionEditorChange {
  condition: SwitchCaseCondition;
  valid: boolean;
}

const OPERATORS = [
  { op: 'eq', label: 'equals (==)' },
  { op: 'neq', label: 'not equals (!=)' },
  { op: 'gt', label: 'greater than (>)' },
  { op: 'gte', label: 'greater or equal (>=)' },
  { op: 'lt', label: 'less than (<)' },
  { op: 'lte', label: 'less or equal (<=)' },
  { op: 'exists', label: 'exists (not null/undefined)' },
] as const;

const CONDITION_OPERATORS: Record<string, string> = {
  eq: '==',
  neq: '!=',
  gt: '>',
  gte: '>=',
  lt: '<',
  lte: '<=',
};

/** English fallbacks for the condition-editor locale keys (§13 locale rule). */
const GRAPH_CONDITION_EDIT_LABELS: Record<string, string> = {
  property: 'property',
  value: 'value',
  operator: 'operator',
  code: 'condition code',
  graphical_mode: 'Switch to graphical mode',
  code_mode: 'Switch to code mode',
  mode_graphical: 'Graphical',
  mode_code: 'Code',
  placeholder_help:
    'Supports placeholders like {{ $input.foo }}, {{ $node["Name"].output }}, {{ $vars.bar }}. Must return a boolean. Same restrictions as the Code Node apply.',
  composite_condition: 'Composite condition',
  composite_hint: 'This condition uses and/or/not. Switch to code mode to edit it.',
  convert_to_code: 'Convert to code',
  parse_failed: 'This code cannot be represented graphically; keep editing it as code.',
  use_from_port: 'Use from upstream port',
  use_configured: 'Use configured condition',
  port_delegated: 'Condition supplied by an upstream connection.',
  preview: 'Preview',
  preview_run: 'Preview',
  preview_prompt: 'Run a preview against sample input data.',
};

let conditionEditorCounter = 0;

function isCompositeCondition(condition: ConditionExpression): boolean {
  return condition.op === 'and' || condition.op === 'or' || condition.op === 'not';
}

function exprPath(value: ExprValue | undefined): string {
  if (!value || typeof value !== 'object') return '';
  if ('path' in value && typeof value.path === 'string') return value.path;
  return '';
}

function exprConst(value: ExprValue | undefined): unknown {
  if (!value || typeof value !== 'object' || !('const' in value)) return undefined;
  return value.const;
}

function pathAccessor(path: string): string {
  const segments = path.split('.').filter(Boolean);
  if (!segments.length) return '$input';
  return ['$input', ...segments.map((segment) => `[${JSON.stringify(segment)}]`)].join('');
}

function literalCodeOf(value: unknown): string {
  if (typeof value === 'string') return JSON.stringify(value);
  if (value === undefined) return 'undefined';
  return JSON.stringify(value);
}

function codeOfCondition(condition: ConditionExpression): string {
  if (condition.op === 'and' || condition.op === 'or') {
    const joiner = condition.op === 'and' ? ' && ' : ' || ';
    return `return (${condition.conditions
      .map((entry) =>
        codeOfCondition(entry)
          .replace(/^return\s+/, '')
          .replace(/;\s*$/, '')
      )
      .join(joiner)});`;
  }
  if (condition.op === 'not') {
    return `return !(${codeOfCondition(condition.condition)
      .replace(/^return\s+/, '')
      .replace(/;\s*$/, '')});`;
  }
  if (condition.op === 'exists') {
    return `return (${pathAccessor(exprPath(condition.value))} != null);`;
  }
  const operator = CONDITION_OPERATORS[condition.op] ?? '==';
  return `return (${pathAccessor(exprPath(condition.left))} ${operator} ${literalCodeOf(exprConst(condition.right))});`;
}

function stripAccessor(source: string): string {
  return source
    .replace(/^\s*\$input/, '')
    .replace(/\?\.\s*/g, '.')
    .replace(/\[\s*(['"])([^'"]+)\1\s*\]/g, '.$2')
    .replace(/^\./, '')
    .replace(/\.$/, '');
}

function parsedConst(source: string): unknown {
  const trimmed = source.trim();
  if (!trimmed) return '';
  try {
    return JSON.parse(trimmed);
  } catch {
    return trimmed.replace(/^(['"])(.*)\1$/, '$2');
  }
}

function parseConditionCode(code: string): { left: string; op: ConditionExpression['op']; right: string } | null {
  const body = code
    .replace(/^\s*return\s+/, '')
    .replace(/;\s*$/, '')
    .replace(/^\(([\s\S]*)\)$/, '$1')
    .trim();
  const exists = body.match(/^(.+?)\s*!=\s*null$/);
  if (exists) {
    return { left: stripAccessor(exists[1]), op: 'exists', right: '' };
  }
  const comparison = body.match(/^(.+?)\s*(===|!==|==|!=|>=|<=|>|<)\s*(.+)$/);
  if (!comparison) return null;
  const op = (Object.entries(CONDITION_OPERATORS).find(([, symbol]) => symbol === comparison[2])?.[0] ??
    'eq') as ConditionExpression['op'];
  const right = parsedConst(comparison[3]);
  return {
    left: stripAccessor(comparison[1]),
    op,
    right: typeof right === 'string' ? right : String(right),
  };
}

/** Reads the value out of either a native event or a raw value emitted by a kit control. */
function controlValueOf(event: Event | string | undefined): string {
  if (typeof event === 'string') return event;
  if (!event) return '';
  const target = (event as Event).target as { value?: unknown } | null;
  return target?.value === undefined || target?.value === null ? '' : String(target.value);
}

/**
 * Editor for one switch-case condition: graphical property/operator/value
 * editing or raw code editing of the condition expression, with structural
 * validation of the produced {@link SwitchCaseCondition}. Built on the kit
 * standard: kit inputs, select and buttons, Tailwind class map in `theme.ts`
 * and no component stylesheet.
 * @category Graph
 */
@Component({
  selector: 'ngx-decaf-graph-condition-editor',
  standalone: true,
  imports: [DcfButtonComponent, DcfInputFieldComponent, DcfSelectComponent, GraphCodeEditorHostComponent],
  templateUrl: './graph-condition-editor.component.html',
})
export class GraphConditionEditorComponent implements OnInit {
  /** Tailwind class map of the component (`theme.ts`). */
  protected readonly theme: IGraphConditionEditorTheme = graphConditionEditorTheme;

  /** Per-instance id prefix for the mode tab and panel ids. */
  protected readonly editorId = `graph-condition-${(conditionEditorCounter += 1)}`;

  @Input() inputProperties: string[] = [];
  @Input() condition: SwitchCaseCondition | null = null;
  /** Preview context used to evaluate the code preview. */
  @Input() previewContext: GraphPreviewContext | null = null;
  /** Whether the parent exposes a delegated port for this condition. */
  @Input() portAvailable = false;
  /** Sets whether the condition is delegated to a port with a boolean. */
  @Input() set portDelegated(value: boolean) {
    this._portDelegated.set(value === true);
  }
  /** Whether the condition is delegated to a port. */
  get portDelegated(): boolean {
    return this._portDelegated();
  }

  /** Backing signal for {@link portDelegated}. */
  readonly _portDelegated = signal(false);
  readonly _mode = signal<ConditionMode>('graphical');
  readonly _leftPath = signal('');
  readonly _op = signal<ConditionExpression['op']>('eq');
  readonly _rightValue = signal('');
  readonly _code = signal('');
  /** Backing signal for the parsed composite condition. */
  readonly _composite = signal<ConditionExpression | null>(null);
  /** Backing signal for the evaluated code preview. */
  readonly _preview = signal<GraphPreviewResult | null>(null);
  /** Backing signal for a mode-switch validation error. */
  readonly _modeError = signal('');

  readonly mode = this._mode.asReadonly();
  readonly leftPath = this._leftPath.asReadonly();
  readonly op = this._op.asReadonly();
  readonly rightValue = this._rightValue.asReadonly();
  readonly code = this._code.asReadonly();
  /** Parsed composite condition, when the condition is composite. */
  readonly composite = this._composite.asReadonly();
  /** Evaluated code preview, when available. */
  readonly preview = this._preview.asReadonly();
  /** Mode-switch validation error, when present. */
  readonly modeError = this._modeError.asReadonly();

  private readonly graphicalTab = viewChild<ElementRef<HTMLButtonElement>>('graphicalTab');
  private readonly codeTab = viewChild<ElementRef<HTMLButtonElement>>('codeTab');

  private readonly i18n = inject(GraphTranslateService);

  /** Resolves one condition-editor locale key through `@ngx-translate` (§13 locale rule). */
  label(key: string): string {
    return this.i18n.key(`graph.editor.condition.${key}`, GRAPH_CONDITION_EDIT_LABELS[key] ?? key);
  }

  readonly operators = OPERATORS.map((operator) => ({
    op: operator.op,
    label: this.i18n.key(`graph.editor.condition.op.${operator.op}`, operator.label),
  }));
  /** Operator options shaped for `ngx-decaf-select`. */
  readonly operatorSelectOptions: SelectOption[] = this.operators.map((operator) => ({
    value: operator.op,
    text: operator.label,
  }));
  readonly placeholderHelp = this.label('placeholder_help');
  readonly isExists = computed(() => this._op() === 'exists');
  /** Whether the current condition is a parsed composite expression. */
  readonly isComposite = computed(() => this._composite() !== null);
  /** Whether input properties are available as property choices. */
  readonly hasPropertyChoices = computed(() => this.inputProperties.length > 0);
  /** Property choices shaped for `ngx-decaf-select`. */
  get propertySelectOptions(): SelectOption[] {
    return this.inputProperties.map((property) => ({ value: property, text: property }));
  }
  /** Pretty-printed JSON of the composite condition. */
  readonly compositeJson = computed(() => (this._composite() ? JSON.stringify(this._composite(), null, 2) : ''));
  /** JavaScript preview of the graphical condition. */
  readonly graphicalPreview = computed(() => {
    const summary = graphConditionSummaryOf(
      this._leftPath(),
      CONDITION_OPERATORS[this._op()] ?? this._op(),
      this._rightValue(),
      this.isExists()
    );
    return summary ? `return ${summary};` : '';
  });
  readonly isValid = computed(() => {
    if (this._portDelegated()) return true;
    if (this.isComposite()) return true;
    if (this._mode() === 'code') {
      return this._code().trim().length > 0;
    }
    if (this.isExists()) {
      return this._leftPath().length > 0;
    }
    return this._leftPath().length > 0 && this._rightValue().length > 0;
  });

  @Output() conditionChange = new EventEmitter<GraphConditionEditorChange>();
  /** Emits when the delegated-port flag toggles. */
  @Output() portDelegatedChange = new EventEmitter<boolean>();

  ngOnInit() {
    if (this.condition) {
      this.loadCondition(this.condition);
    }
  }

  /**
   * Moves focus and selection between the two mode tabs with the arrow keys
   * (WAI-ARIA tabs keyboard contract).
   *
   * @param event - Keyboard event from either mode tab.
   */
  onModeKeydown(event: KeyboardEvent): void {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight' && event.key !== 'Home' && event.key !== 'End') {
      return;
    }
    event.preventDefault();
    const next: ConditionMode =
      event.key === 'Home'
        ? 'graphical'
        : event.key === 'End'
          ? 'code'
          : this._mode() === 'graphical'
            ? 'code'
            : 'graphical';
    this.setMode(next);
    const target = next === 'graphical' ? this.graphicalTab()?.nativeElement : this.codeTab()?.nativeElement;
    target?.focus();
  }

  setMode(mode: ConditionMode) {
    if (mode === this._mode()) return;
    this._modeError.set('');
    if (mode === 'graphical' && !this._composite()) {
      if (!this._leftPath() && !this._rightValue()) {
        const parsed = parseConditionCode(this._code());
        if (!parsed) {
          this._modeError.set(this.label('parse_failed'));
          return;
        }
        this._leftPath.set(parsed.left);
        this._op.set(parsed.op);
        this._rightValue.set(parsed.right);
      }
    }
    if (mode === 'code' && !this._code().trim()) {
      this._code.set(this._composite() ? codeOfCondition(this._composite()!) : this.graphicalCode());
    }
    this._mode.set(mode);
    this._preview.set(null);
    this.emit();
  }

  /** Toggles the delegated-port flag and emits the change. */
  togglePortDelegated() {
    this.portDelegatedChange.emit(!this.portDelegated);
  }

  /**
   * Applies a property change from either a native event or a kit control value.
   *
   * @param event - Native event or raw path string emitted by the kit input/select; an undefined
   * kit teardown emission is ignored.
   */
  onLeftPathChange(event: Event | string | undefined) {
    if (event === undefined) return;
    this._composite.set(null);
    this._leftPath.set(controlValueOf(event));
    this.emit();
  }

  /**
   * Applies an operator change from either a native event or a kit select value.
   *
   * @param event - Native event or raw operator emitted by the kit select; an undefined kit
   * teardown emission is ignored.
   */
  onOpChange(event: Event | string | undefined) {
    if (event === undefined) return;
    this._composite.set(null);
    this._op.set(controlValueOf(event) as ConditionExpression['op']);
    this.emit();
  }

  /**
   * Applies a right-operand change from either a native event or a kit control value.
   *
   * @param event - Native event or raw value emitted by the kit input; an undefined kit
   * teardown emission is ignored.
   */
  onRightValueChange(event: Event | string | undefined) {
    if (event === undefined) return;
    this._composite.set(null);
    this._rightValue.set(controlValueOf(event));
    this.emit();
  }

  onCodeChange(value: string) {
    this._composite.set(null);
    this._code.set(value);
    this._preview.set(null);
    this.emit();
  }

  /** Re-evaluates the code preview against the current preview context. */
  refreshPreview() {
    const code = this._code().trim();
    this._preview.set(code ? graphExpressionPreviewOf(code, 'javascript', this.previewContext) : null);
  }

  /** Converts a composite condition into its code representation. */
  convertCompositeToCode() {
    const composite = this._composite();
    if (!composite) return;
    this._code.set(codeOfCondition(composite));
    this._composite.set(null);
    this._mode.set('code');
    this._preview.set(null);
    this.emit();
  }

  private graphicalCode(): string {
    const op = this._op();
    const left = pathAccessor(this._leftPath());
    if (op === 'exists') return left ? `return (${left} != null);` : '';
    if (!left) return '';
    const right = literalCodeOf(parsedConst(this._rightValue()));
    return `return (${left} ${CONDITION_OPERATORS[op] ?? '=='} ${right});`;
  }

  private loadCondition(cond: SwitchCaseCondition) {
    this._composite.set(null);
    if ('type' in cond && cond.type === 'code') {
      this._mode.set('code');
      this._code.set((cond as CodeCondition).code);
      return;
    }
    if ('op' in cond) {
      this._mode.set('graphical');
      const expr = cond as ConditionExpression;
      if (isCompositeCondition(expr)) {
        this._composite.set(expr);
        return;
      }
      this._op.set(expr.op);
      if (expr.op === 'exists') {
        this._leftPath.set(exprPath(expr.value));
        return;
      }
      if (!('left' in expr) || !('right' in expr)) return;
      this._leftPath.set(exprPath(expr.left));
      const right = exprConst(expr.right);
      this._rightValue.set(right === undefined ? '' : String(right));
    }
  }

  private emit() {
    const condition = this.buildCondition();
    this.conditionChange.emit({ condition, valid: this.isValid() });
  }

  private buildCondition(): SwitchCaseCondition {
    const composite = this._composite();
    if (composite) return composite;
    if (this._mode() === 'code') {
      const codeCond: CodeCondition = {
        type: 'code',
        code: this._code(),
        language: 'javascript',
      };
      return codeCond;
    }

    const op = this._op();
    const leftPath = this._leftPath();

    if (op === 'exists') {
      const expr = {
        op: 'exists' as const,
        value: { path: leftPath },
      };
      return expr;
    }

    let rightConst: unknown = this._rightValue();
    const numVal = Number(rightConst);
    if (!isNaN(numVal) && String(rightConst).trim() !== '') {
      rightConst = numVal;
    }

    const expr = {
      op,
      left: { path: leftPath },
      right: { const: rightConst },
    } as ConditionExpression;
    return expr;
  }
}
