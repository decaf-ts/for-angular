/** Public API for the `@decaf-ts/for-angular/gantt` secondary entry point. */
export { DcfGanttComponent } from './components/gantt/gantt.component';
export { ganttTheme } from './components/gantt/theme';
export type {
  GanttDateInput,
  GanttViewScale,
  GanttDependencyType,
  GanttDependency,
  GanttDependencyInput,
  GanttConfig,
  GanttFieldMap,
  GanttTaskDateRange,
  GanttDateChangeReason,
  GanttDateChangeMode,
  GanttDateChangeRejectionReason,
  GanttProgressChangeReason,
  GanttProgressChangeRejectionReason,
  GanttTaskSelectionEvent,
  GanttTaskDateChangeEvent,
  GanttTaskDateChangeRejectedEvent,
  GanttTaskProgressChangeEvent,
  GanttTaskProgressChangeRejectedEvent,
  GanttBarTemplateContext,
  GanttGroupTemplateContext,
  GanttTaskDetailTemplateContext,
  GanttModelIssueCode,
  GanttModelIssue,
  IGanttTheme,
} from './components/gantt/theme';
export { GANTT_VIEW_SCALES, GANTT_DEPENDENCY_TYPES } from './components/gantt/theme';
export {
  ganttConfigFromFields,
  normalizeGanttDate,
  ganttDateOnly,
  toGanttDateRange,
  addGanttDays,
  startOfGanttDay,
  sameGanttInstant,
  ganttDependencyType,
  validateGanttModel,
} from './components/gantt/gantt.utils';
export {
  DcfGanttBarDirective,
  DcfGanttTaskDetailDirective,
  DcfGanttEmptyDirective,
} from './directives/gantt-template.directives';
