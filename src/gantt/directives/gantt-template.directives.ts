import { Directive, TemplateRef, inject } from '@angular/core';

import type {
  GanttBarTemplateContext,
  GanttTaskDetailTemplateContext,
} from '../components/gantt/theme';

/**
 * Marks an `ng-template` as the bar renderer for a Gantt timeline.
 *
 * The template receives a {@link GanttBarTemplateContext} (`let-task` gives the
 * task). A `@worktile/gantt` {@link GanttBarClickEvent}-compatible context is
 * not required; the directive wraps it for the component's template outlet.
 *
 * @category Gantt
 */
@Directive({
  // eslint-disable-next-line @angular-eslint/directive-selector -- selector is part of the public API contract
  selector: '[ngx-decaf-gantt-bar]',
  standalone: true,
})
export class DcfGanttBarDirective {
  readonly templateRef = inject(
    TemplateRef<GanttBarTemplateContext<unknown>>,
  );
}

/**
 * Marks an `ng-template` as the side-list row renderer for a Gantt timeline.
 *
 * The template receives a {@link GanttTaskDetailTemplateContext} (`let-task`
 * gives the task).
 *
 * @category Gantt
 */
@Directive({
  // eslint-disable-next-line @angular-eslint/directive-selector -- selector is part of the public API contract
  selector: '[ngx-decaf-gantt-task-detail]',
  standalone: true,
})
export class DcfGanttTaskDetailDirective {
  readonly templateRef = inject(
    TemplateRef<GanttTaskDetailTemplateContext<unknown>>,
  );
}

/**
 * Marks an `ng-template` as the empty-state renderer for a Gantt timeline,
 * shown when no tasks are mapped.
 *
 * @category Gantt
 */
@Directive({
  // eslint-disable-next-line @angular-eslint/directive-selector -- selector is part of the public API contract
  selector: '[ngx-decaf-gantt-empty]',
  standalone: true,
})
export class DcfGanttEmptyDirective {
  readonly templateRef = inject(TemplateRef<unknown>);
}
