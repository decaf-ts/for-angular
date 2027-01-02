import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  inject,
} from '@angular/core';
import type { GraphJsonValue, GraphParameterDefinition } from '@decaf-ts/as-graph/shared';
import type {
  GraphParameterFormContext,
  GraphParameterRendererContract,
  GraphParameterValueIssue,
} from '../GraphParameterRendererContract';
import type { GraphParameterNoticeTone, IGraphParameterTheme } from './theme';
import { graphParameterTheme } from './theme';

/**
 * Schema-driven renderer for notice parameters: read-only display text with no value input.
 * Implements {@link GraphParameterRendererContract}.
 */
/**
 * Notice parameter renderer: renders a read-only tinted notice banner instead of
 * an input control. Built on the kit standard: Tailwind class map in `theme.ts`
 * and no component stylesheet.
 * @category Graph
 */
@Component({
  selector: 'ngx-decaf-graph-notice-parameter',
  standalone: true,
  imports: [],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './graph-notice-parameter.component.html',
})
export class GraphNoticeParameterComponent implements OnChanges, GraphParameterRendererContract {
  /** Tailwind class map of the parameter renderers (`theme.ts`). */
  protected readonly theme: IGraphParameterTheme = graphParameterTheme;

  @Input({ required: true }) parameter!: GraphParameterDefinition;
  @Input() value: GraphJsonValue | undefined;
  @Input() disabled = false;
  @Input() context: GraphParameterFormContext | undefined;

  @Output() valueChange = new EventEmitter<GraphJsonValue | undefined>();
  @Output() errorChangeEvent = new EventEmitter<GraphParameterValueIssue[]>();

  private readonly changeDetectorRef = inject(ChangeDetectorRef);

  get noticeContent(): string {
    return (this.parameter as { noticeContent?: string }).noticeContent ?? '';
  }

  get noticeVariant(): string {
    return (this.parameter as { noticeVariant?: string }).noticeVariant ?? 'info';
  }

  get noticeColor(): string {
    switch (this.noticeVariant) {
      case 'warning':
        return 'warning';
      case 'error':
        return 'danger';
      case 'success':
        return 'success';
      default:
        return 'medium';
    }
  }

  /** Notice tone keying the tinted banner palette of {@link graphParameterTheme.noticeTone}. */
  get noticeTone(): GraphParameterNoticeTone {
    switch (this.noticeVariant) {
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

  ngOnChanges(): void {
    this.changeDetectorRef.markForCheck();
  }
}
