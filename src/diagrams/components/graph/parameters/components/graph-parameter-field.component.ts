import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ComponentRef,
  effect,
  EventEmitter,
  Input,
  OnChanges,
  OnDestroy,
  Output,
  SimpleChanges,
  ViewContainerRef,
  inject,
  untracked,
  viewChild,
} from '@angular/core';
import { DcfFieldErrorComponent, DcfLabelComponent } from '@decaf-ts/for-angular';
import type { GraphJsonValue, GraphParameterDefinition } from '@decaf-ts/as-graph/shared';
import { GraphParameterRendererRegistry, graphRegisterParameterRenderers } from '../GraphParameterRendererRegistry';
import type {
  GraphParameterFormContext,
  GraphParameterRendererContract,
  GraphParameterValueIssue,
} from '../GraphParameterRendererContract';
import type { GraphParameterNoticeTone, IGraphParameterTheme } from './theme';
import { graphParameterTheme } from './theme';

/**
 * Host field for schema-driven parameter rendering: picks the renderer component for a parameter type and wires value/error emitters.
 * Implements {@link GraphParameterRendererContract}.
 */
/**
 * Parameter field dispatcher: resolves the registered renderer for a
 * parameter's schema type and delegates value editing to it, normalizing the
 * emitted value back into the form. Built on the kit standard: kit label and
 * field-error around the mounted renderer, Tailwind class map in `theme.ts`
 * and no component stylesheet.
 * @category Graph
 */
@Component({
  selector: 'ngx-decaf-graph-parameter-field',
  standalone: true,
  imports: [DcfLabelComponent, DcfFieldErrorComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './graph-parameter-field.component.html',
})
export class GraphParameterFieldComponent implements OnChanges, OnDestroy {
  /** Tailwind class map of the parameter renderers (`theme.ts`). */
  protected readonly theme: IGraphParameterTheme = graphParameterTheme;

  @Input({ required: true }) parameter!: GraphParameterDefinition;
  @Input() value: GraphJsonValue | undefined;
  @Input() disabled = false;
  @Input() context: GraphParameterFormContext | undefined;

  @Output() valueChange = new EventEmitter<GraphJsonValue | undefined>();
  @Output() errorChangeEvent = new EventEmitter<GraphParameterValueIssue[]>();

  private readonly anchor = viewChild('anchor', { read: ViewContainerRef });

  private readonly registry = inject(GraphParameterRendererRegistry);
  private readonly changeDetectorRef = inject(ChangeDetectorRef);

  private ref: ComponentRef<GraphParameterRendererContract> | null = null;
  private readonly _errors: GraphParameterValueIssue[] = [];
  private renderersRegistered = false;
  private readonly anchorEffect = effect(() => {
    const anchor = this.anchor();
    if (!anchor) {
      this.ref = null;
      return;
    }
    untracked(() => {
      this.mountRenderer(anchor);
      this.syncToRenderer();
    });
  });

  get label(): string {
    return this.parameter?.label ?? this.parameter?.id ?? '';
  }

  get description(): string {
    return this.parameter?.description ?? '';
  }

  get errors(): GraphParameterValueIssue[] {
    return this._errors;
  }

  get firstError(): string {
    return this._errors[0]?.message ?? '';
  }

  isNotice(): boolean {
    return this.parameter?.type === 'notice';
  }

  /** Notice tone keying the tinted banner palette for a notice-only parameter. */
  get noticeTone(): GraphParameterNoticeTone {
    const variant = (this.parameter as { noticeVariant?: string } | undefined)?.noticeVariant;
    switch (variant) {
      case 'warning':
        return 'warning';
      case 'error':
        return 'error';
      case 'success':
        return 'success';
      default:
        return 'info';
    }
  }

  isHidden(): boolean {
    return this.parameter?.type === 'hidden';
  }

  ngOnChanges(changes: SimpleChanges): void {
    const anchor = this.anchor();
    if (anchor && (changes['parameter'] || !this.ref)) {
      this.mountRenderer(anchor);
    }
    this.syncToRenderer();
  }

  ngOnDestroy(): void {
    this.ref?.destroy();
    this.ref = null;
  }

  private mountRenderer(anchor: ViewContainerRef): void {
    if (!this.renderersRegistered) {
      graphRegisterParameterRenderers(this.registry);
      this.renderersRegistered = true;
    }
    const type = this.registry.resolve(this.parameter);
    if (this.ref && this.ref.componentType === type) return;

    this.ref?.destroy();
    this.ref = anchor.createComponent(type);

    const instance = this.ref.instance as Partial<GraphParameterRendererContract>;
    instance.valueChange?.subscribe?.((next: GraphJsonValue | undefined) => {
      this.changeDetectorRef.markForCheck();
      this.valueChange.emit(next);
    });
    instance.errorChangeEvent?.subscribe?.((next: GraphParameterValueIssue[]) => {
      this._errors.length = 0;
      this._errors.push(...next);
      this.changeDetectorRef.markForCheck();
      this.errorChangeEvent.emit(next);
    });
  }

  private syncToRenderer(): void {
    this.ref?.setInput('parameter', this.parameter);
    this.ref?.setInput('value', this.value);
    this.ref?.setInput('disabled', this.disabled);
    this.ref?.setInput('context', this.context);
  }
}
