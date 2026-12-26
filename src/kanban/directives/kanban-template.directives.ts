import { Directive, inject, input, TemplateRef } from '@angular/core';
import type {
  KanbanCardTemplateContext,
  KanbanColumnHeaderTemplateContext,
  KanbanEmptyTemplateContext,
} from '../interfaces';

/**
 * Marks an `ng-template` as the Kanban card renderer. Binding the task list to the attribute
 * (`[ngx-decaf-kanban-card]="tasks"`) is optional and only types `let-task` under strict templates.
 * @typeParam T - Host task type rendered by the board.
 * @class DcfKanbanCardDirective
 * @memberOf module:kanban/directives/kanban-template
 */
@Directive({ selector: '[ngx-decaf-kanban-card]', standalone: true })
export class DcfKanbanCardDirective<T = unknown> {
  readonly templateRef = inject<TemplateRef<KanbanCardTemplateContext<T>>>(TemplateRef);
  /** Never read: its only purpose is to let the template compiler infer `T`; `''` is the bare attribute. */
  readonly items = input<readonly T[] | ''>('', { alias: 'ngx-decaf-kanban-card' });

  static ngTemplateContextGuard<T>(
    _directive: DcfKanbanCardDirective<T>,
    _context: unknown
  ): _context is KanbanCardTemplateContext<T> {
    return true;
  }
}

/** Marks an `ng-template` as the Kanban column header renderer. */
@Directive({ selector: '[ngx-decaf-kanban-column-header]', standalone: true })
export class DcfKanbanColumnHeaderDirective {
  readonly templateRef = inject<TemplateRef<KanbanColumnHeaderTemplateContext>>(TemplateRef);
}

/** Marks an `ng-template` as the Kanban empty-state renderer. */
@Directive({ selector: '[ngx-decaf-kanban-empty]', standalone: true })
export class DcfKanbanEmptyDirective {
  readonly templateRef = inject<TemplateRef<KanbanEmptyTemplateContext>>(TemplateRef);
}
