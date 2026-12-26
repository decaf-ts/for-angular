import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  Injector,
  PLATFORM_ID,
  ViewEncapsulation,
  afterEveryRender,
  afterNextRender,
  computed,
  contentChild,
  effect,
  inject,
  input,
  untracked,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TranslateService } from '@ngx-translate/core';
import {
  GANTT_GLOBAL_CONFIG,
  GanttConfigService,
  GanttI18nLocale,
  NgxGanttComponent,
  NgxGanttModule,
  defaultConfig,
} from '@worktile/gantt';
import type { GanttI18nLocaleConfig } from '@worktile/gantt';
import type { GanttBarClickEvent, GanttDragEvent, GanttSelectedEvent, GanttViewType } from '@worktile/gantt';
import { OperationKeys } from '@decaf-ts/db-decorators';
import {
  AngularEngineKeys,
  DcfButtonComponent,
  DcfCrudFormComponent,
  DcfDatePickerComponent,
  DcfEmptyStateComponent,
  DcfInputFieldComponent,
  DcfLayoutComponent,
  DcfOffcanvasComponent,
  DcfRendererComponent,
  DcfSpinnerComponent,
  Dynamic,
  generateRandomValue,
  mergeTheme,
  NgxMediaService,
} from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import type { UIFunctionLike } from '@decaf-ts/ui-decorators';

import {
  GANTT_VIEW_SCALES,
  type GanttBarTemplateContext,
  type GanttConfig,
  type GanttDateChangeMode,
  type GanttDateChangeReason,
  type GanttDateChangeRejectionReason,
  type GanttDateInput,
  type GanttDependencyType,
  type GanttGroupTemplateContext,
  type GanttModelIssue,
  type GanttProgressChangeReason,
  type GanttProgressChangeRejectionReason,
  type GanttTaskDateChangeEvent,
  type GanttTaskDateChangeRejectedEvent,
  type GanttTaskDateRange,
  type GanttTaskDetailTemplateContext,
  type GanttTaskProgressChangeEvent,
  type GanttTaskProgressChangeRejectedEvent,
  type GanttTaskSelectionEvent,
  type GanttViewScale,
} from './theme';
import { ganttTheme } from './theme';
import type { IGanttTheme } from './theme';
import {
  addGanttDays,
  ganttBarTag,
  ganttBarTagSide,
  ganttDateOnly,
  ganttRangeLabel,
  normalizeGanttDate,
  sameGanttInstant,
  startOfGanttDay,
  toGanttDateRange,
  toGanttVendorDate,
  validateGanttModel,
} from './gantt.utils';
import {
  GANTT_UNGROUPED_GROUP_ID,
  buildGanttMapping,
  ganttViewScale,
  ganttViewType,
  type GanttMappedTask,
  type GanttTaskOrigin,
} from './gantt-mapping';
import {
  DcfGanttBarDirective,
  DcfGanttEmptyDirective,
  DcfGanttTaskDetailDirective,
} from '../../directives/gantt-template.directives';
import { resolveGanttLocale } from './gantt-locale';
import { GanttTaskDetailModel, ganttTaskDetailDefinition } from './gantt-task-detail.model';
import type { IGanttTaskDetailCommitResult, IGanttTaskDetailHost } from './gantt-task-detail.handler';

/** Vendor timeline metrics in pixels, shared by the style options and the `autoHeight` calculation. */
const GANTT_HEADER_HEIGHT = 36;
const GANTT_ROW_HEIGHT = 32;
/** Top and bottom borders of the canvas slot. */
const GANTT_CANVAS_BORDER = 2;

/** Shortcuts every bar accepts, and the ones that only an editable task accepts. */
const GANTT_READ_SHORTCUTS = 'Enter Space E';
const GANTT_EDIT_SHORTCUTS =
  'Enter Space E Alt+ArrowLeft Alt+ArrowRight Alt+Shift+ArrowLeft Alt+Shift+ArrowRight [ ]';

function ganttDayOrdinal(value: Date): number {
  return Math.floor(Date.UTC(value.getFullYear(), value.getMonth(), value.getDate()) / 86_400_000);
}

/**
 * Standalone Gantt timeline over `@worktile/gantt`, driven by a typed
 * {@link GanttConfig} projection of host tasks.
 *
 * The component is fully controlled: it never mutates host data. Date and
 * progress changes are emitted as accepted events
 * ({@link GanttTaskDateChangeEvent}, {@link GanttTaskProgressChangeEvent}) or
 * rejections ({@link GanttTaskDateChangeRejectedEvent},
 * {@link GanttTaskProgressChangeRejectedEvent}) with machine-readable reasons;
 * dependency violations detected during drags are reported the same way. Model
 * problems found while mapping are emitted through `modelIssuesChangeEvent`.
 *
 * Rendering can be customized through the `[ngx-decaf-gantt-bar]`,
 * `[ngx-decaf-gantt-task-detail]` and `[ngx-decaf-gantt-empty]` template directives; the
 * toolbar exposes the timeline scale ({@link GanttViewScale}) as a two-way
 * bound model.
 *
 * @example
 * ```html
 * <ngx-decaf-gantt
 *   [items]="tasks"
 *   [config]="ganttConfig"
 *   [(viewType)]="scale"
 *   (taskDateChangedEvent)="reschedule($event)"
 *   (taskDateChangeRejectedEvent)="announce($event.reason)"
 *   (taskSelectedEvent)="select($event.task)">
 *   <ng-template ngx-decaf-gantt-task-detail let-task>{{ task.title }}</ng-template>
 * </ngx-decaf-gantt>
 * ```
 *
 * @mermaid
 * sequenceDiagram
 *   participant Host as Host application
 *   participant Gantt as DcfGanttComponent
 *   participant Ngx as @worktile/gantt
 *   Host->>Gantt: items / config inputs
 *   Gantt->>Gantt: validateGanttModel + buildGanttMapping
 *   Gantt->>Ngx: mapped tasks + view scale
 *   Gantt->>Host: modelIssuesChangeEvent (if any)
 *   Host->>Ngx: drags/resizes bar
 *   Ngx->>Gantt: drag event
 *   alt change accepted
 *     Gantt->>Host: taskDateChangedEvent / taskProgressChangedEvent
 *   else change refused
 *     Gantt->>Host: ...Rejected (reason)
 *   end
 *
 * @template T - Host task type rendered on the timeline.
 * @category Gantt
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-gantt',
  standalone: true,
  imports: [
    CommonModule,
    DcfButtonComponent,
    DcfEmptyStateComponent,
    DcfOffcanvasComponent,
    DcfRendererComponent,
    DcfSpinnerComponent,
    NgxGanttModule,
  ],
  providers: [
    // Every tag the detail form can materialize through ngx-decaf-renderer (direct tags and the
    // crud-form chain); listing them keeps the @Dynamic selector registration evaluated.
    DcfCrudFormComponent,
    DcfLayoutComponent,
    DcfDatePickerComponent,
    DcfInputFieldComponent,
    GanttConfigService,
    {
      provide: GANTT_GLOBAL_CONFIG,
      useFactory: () => {
        const inherited = inject(GANTT_GLOBAL_CONFIG, { optional: true, skipSelf: true }) ?? defaultConfig;
        const styleOptions = inherited.styleOptions ?? defaultConfig.styleOptions ?? {};
        const themeName = styleOptions.defaultTheme ?? 'default';
        const theme = styleOptions.themes?.[themeName] ?? defaultConfig.styleOptions?.themes?.['default'] ?? {};
        return {
          ...inherited,
          styleOptions: {
            ...styleOptions,
            // The vendor positions bars with these metrics (`(rowHeight - barHeight) / 2`), and
            // `gantt-theme.scss` declares the same values as `--gantt-*` variables.
            headerHeight: GANTT_HEADER_HEIGHT,
            rowHeight: GANTT_ROW_HEIGHT,
            barHeight: 22,
            primaryColor: 'var(--dcf-gantt-primary)',
            themes: {
              ...styleOptions.themes,
              [themeName]: {
                ...theme,
                primary: 'var(--dcf-gantt-primary)',
                danger: 'var(--dcf-gantt-danger)',
                highlight: 'var(--dcf-gantt-highlight)',
                background: 'var(--dcf-gantt-background)',
                text: {
                  ...theme.text,
                  main: 'var(--dcf-gantt-text-main)',
                  muted: 'var(--dcf-gantt-text-muted)',
                  light: 'var(--dcf-gantt-text-light)',
                  inverse: 'var(--dcf-gantt-text-inverse)',
                },
                gray: {
                  ...theme.gray,
                  100: 'var(--dcf-gantt-gray-100)',
                  200: 'var(--dcf-gantt-gray-200)',
                  300: 'var(--dcf-gantt-gray-300)',
                  400: 'var(--dcf-gantt-gray-400)',
                  500: 'var(--dcf-gantt-gray-500)',
                  600: 'var(--dcf-gantt-gray-600)',
                },
              },
            },
          },
        };
      },
    },
  ],
  templateUrl: './gantt.component.html',
  styleUrl: './gantt.component.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfGanttComponent<T = unknown> implements IDecafComponent {
  /**
   * @description Accessors and date rules for mapping host tasks to timeline rows.
   * @summary Required configuration supplies the task fields, date constraints and ordering
   * behavior used by the Gantt component.
   */
  readonly config = input.required<GanttConfig<T>>();
  /** Writable `model()` signals: a host or an event handler holding the instance can replace them. */
  readonly items = model<readonly T[]>([]);
  /**
   * @description Identifier of the task selected in the timeline.
   * @summary A writable model that supports two-way binding; null means no task is selected.
   */
  readonly selectedId = model<string | null>(null);
  /**
   * @description Prevents task changes while preserving selection and detail viewing.
   * @summary Exposed to templates as `readonly`; unlike `disabled`, it keeps selection and task
   * details available while disallowing edits.
   */
  // eslint-disable-next-line @angular-eslint/no-input-rename -- `readonly` is the documented template binding
  readonly readOnly = input(false, { alias: 'readonly' });
  /**
   * @description Disables task interaction.
   * @summary When true, task selection and edit actions are suppressed.
   */
  readonly disabled = input(false);
  /**
   * @description Indicates that timeline data is loading.
   * @summary When true, the loading status is shown in place of the timeline.
   */
  readonly loading = input(false);
  /**
   * @description Error message associated with the timeline.
   * @summary When non-null, the component replaces the timeline with an alert and retry action.
   */
  readonly error = input<string | null>(null);
  /**
   * @description Active time scale used to render the timeline.
   * @summary A writable model for day, week, month, quarter or year views; defaults to week and
   * supports two-way binding through `viewTypeChange`.
   */
  readonly viewType = model<GanttViewScale>('week');
  /**
   * @description Optional start date for the visible timeline range.
   * @summary When supplied, this date overrides the range inferred from the task data.
   */
  readonly start = input<GanttDateInput | null>(null);
  /**
   * @description Optional end date for the visible timeline range.
   * @summary When supplied, this date overrides the range inferred from the task data.
   */
  readonly end = input<GanttDateInput | null>(null);
  /**
   * @description Controls visibility of the time-scale toolbar.
   * @summary Defaults to true; the toolbar is shown only while the component is interactive.
   */
  readonly showToolbar = input(true);
  /**
   * @description Enables pointer dragging for tasks.
   * @summary Defaults to true, but dragging only applies when the task is editable.
   */
  readonly draggable = input(true);
  /**
   * @description Controls whether tasks can be selected.
   * @summary Defaults to true; selection is also subject to the component's disabled state.
   */
  readonly selectable = input(true);
  /**
   * @description Controls visibility of the current-date marker.
   * @summary Defaults to true and shows the today line on the timeline.
   */
  readonly showTodayLine = input(true);
  /**
   * @description Controls visibility of the today marker on the axis.
   * @summary Defaults to true; when false the root carries `dcf-gantt-today-marker-off`, the
   * marker is hidden and the today tick date stays readable.
   */
  readonly showTodayMarker = input(true);
  /**
   * @description Width reserved for the task-name side panel.
   * @summary Expressed in pixels; defaults to 280. At or below the 640 px (`sm`) breakpoint the
   * side table is hidden and the timeline spans the full canvas width.
   */
  readonly sideWidth = input(280);
  /**
   * @description Accessible name for the timeline region.
   * @summary An empty value uses the translated default label.
   */
  readonly label = input('');
  /**
   * @description Message shown when there are no timeline tasks.
   * @summary An empty value uses the translated default empty-state text.
   */
  readonly emptyLabel = input('');
  /**
   * @description Status text shown while timeline data is loading.
   * @summary An empty value uses the translated default loading text.
   */
  readonly loadingLabel = input('');
  /**
   * @description Text for the retry action.
   * @summary An empty value uses the translated default retry label.
   */
  readonly retryLabel = input('');
  /**
   * @description Accessible label for the task-name column.
   * @summary An empty value uses the translated default column label.
   */
  readonly taskColumnLabel = input('');
  /**
   * @description Accessible label for the progress column.
   * @summary An empty value uses the translated default column label.
   */
  readonly progressColumnLabel = input('');
  /**
   * @description Accessible name for the time-scale toolbar.
   * @summary An empty value uses the translated default toolbar label.
   */
  readonly toolbarLabel = input('');
  /**
   * @description Keyboard instructions associated with the timeline region.
   * @summary The text is connected to the region as its keyboard-help description.
   */
  readonly keyboardHelp = input('');
  /**
   * @description Shows the keyboard help on screen.
   * @summary Defaults to true. When false the text stays in the DOM for assistive technology only and
   * remains the target of the region's `aria-describedby`.
   */
  readonly showHelp = input(true);
  /**
   * @description Makes the canvas as tall as its visible rows.
   * @summary Defaults to false, which keeps the fixed canvas height. When true the height is the header
   * plus one row per visible task and group plus the horizontal scrollbar, up to 32rem (24rem at or
   * below 640 px); taller content scrolls inside the canvas.
   */
  readonly autoHeight = input(false);
  /**
   * @description Partial override of the theme slots.
   * @summary Merged one level over `ganttTheme`; an absent slot keeps its default classes.
   */
  readonly theme = input<Partial<IGanttTheme>>();
  /**
   * @description Optional prefix for generated element identifiers.
   * @summary Applied to task, column and help element ids; an empty value falls back to `uid`.
   */
  readonly instanceId = input<string | null>(null);
  /**
   * @description Optional labels for individual time scales.
   * @summary Supplied entries override the translated defaults for their matching scale.
   */
  readonly viewTypeLabels = input<Partial<Record<GanttViewScale, string>>>({});
  /**
   * @description Additional classes for the component root.
   * @summary Appended to the root classes supplied by the component theme.
   */
  readonly className = input('');
  /**
   * @description Stable component id used as the fallback identifier.
   * @summary Generated when the component is created and used when `instanceId` is empty.
   */
  readonly uid = input(`dcf-gantt-${generateRandomValue()}`);
  /**
   * @description Locale model for vendor labels and date formatting.
   * @summary An empty value follows the application language; a supplied value is used as the
   * explicit locale for this component.
   */
  readonly locale = model('');
  /**
   * @description Refresh-state model shared with other Decaf components.
   * @summary Allows the host to bind loading/refresh state to this instance in both directions.
   */
  readonly refreshing = model(false);
  /**
   * @description Controls automatic dark-palette handling.
   * @summary Defaults to true; when enabled, the component follows the operating-system dark
   * preference through the media service.
   */
  readonly enableDarkMode = input(true);

  /**
   * @description Emits when a task is selected.
   * @summary Carries the selected task and its timeline selection details to the host.
   */
  readonly taskSelectedEvent = output<GanttTaskSelectionEvent<T>>();
  /**
   * @description Emits when editing is requested for a task.
   * @summary Carries the task selection details so the host can open or handle an edit flow.
   */
  readonly taskEditRequestedEvent = output<GanttTaskSelectionEvent<T>>();
  /**
   * @description Emits a requested task date change.
   * @summary Reports the proposed date update to the host, which owns persistence.
   */
  readonly taskDateChangedEvent = output<GanttTaskDateChangeEvent<T>>();
  /**
   * @description Emits when a requested task date change is rejected.
   * @summary Carries the rejected change and its validation reason to the host.
   */
  readonly taskDateChangeRejectedEvent = output<GanttTaskDateChangeRejectedEvent<T>>();
  /**
   * @description Emits a requested task progress change.
   * @summary Reports the proposed progress update to the host, which owns persistence.
   */
  readonly taskProgressChangedEvent = output<GanttTaskProgressChangeEvent<T>>();
  /**
   * @description Emits when a requested task progress change is rejected.
   * @summary Carries the rejected change and its validation reason to the host.
   */
  readonly taskProgressChangeRejectedEvent = output<GanttTaskProgressChangeRejectedEvent<T>>();
  /**
   * @description Emits issues found while mapping the host task model.
   * @summary Reports validation findings associated with the current model mapping.
   */
  readonly modelIssuesChangeEvent = output<readonly GanttModelIssue[]>();
  /**
   * @description Emits when the user activates the retry action.
   * @summary Lets the host reload or otherwise retry the failed timeline operation.
   */
  readonly retryRequestedEvent = output<void>();
  /** Handler registry written by the rendering engine; a component outside `DcfBaseDirective` needs it for `render` hooks to fire. */
  readonly handlers = model<Record<string, UIFunctionLike>>({});
  /** Event registry written by the rendering engine (see {@link handlers}). */
  readonly events = model<Record<string, UIFunctionLike>>({});

  readonly barTemplate = contentChild(DcfGanttBarDirective);
  readonly detailTemplate = contentChild(DcfGanttTaskDetailDirective);
  readonly emptyTemplate = contentChild(DcfGanttEmptyDirective);

  private readonly ganttView = viewChild(NgxGanttComponent);
  private readonly configService = inject(GanttConfigService);
  private readonly host = inject(ElementRef) as ElementRef<HTMLElement>;
  private readonly injector = inject(Injector);
  private readonly mediaService = inject(NgxMediaService);
  private readonly translateService = inject(TranslateService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly appLanguage = signal(this.translateService.currentLang || 'en');
  private readonly revision = signal(0);
  private readonly toolbarFocusScale = signal<GanttViewScale | null>(null);
  private dragState: {
    taskId: string;
    previous: GanttTaskDateRange;
  } | null = null;

  readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  protected get viewScales(): typeof GANTT_VIEW_SCALES {
    return GANTT_VIEW_SCALES;
  }
  /** Effective slots: the defaults with the `theme` input merged over them. */
  protected readonly resolvedTheme = computed<IGanttTheme>(() => mergeTheme<IGanttTheme>(ganttTheme, this.theme()));
  /** Rows the vendor currently shows, collapsed branches excluded; null until its first render. */
  private readonly visibleRows = signal<number | null>(null);
  /** Height taken by the vendor's horizontal scrollbar; zero with overlay scrollbars. */
  private readonly scrollbarHeight = signal(0);
  protected readonly announcement = signal('');
  private readonly editingTaskId = signal<string | null>(null);
  protected readonly editing = computed(() => {
    const taskId = this.editingTaskId();
    return taskId ? (this.mapping().byId.get(taskId) ?? null) : null;
  });
  private readonly selectedTaskId = signal<string | null>(null);
  protected readonly selectedTask = computed(() => {
    const taskId = this.selectedTaskId();
    return taskId ? (this.mapping().byId.get(taskId) ?? null) : null;
  });
  private readonly lastDateRejection = signal<{ taskId: string; reason: GanttDateChangeRejectionReason } | null>(null);
  private readonly lastProgressRejection = signal<{
    taskId: string;
    reason: GanttProgressChangeRejectionReason;
  } | null>(null);
  private readonly detailHost: IGanttTaskDetailHost = {
    commitDetailDate: (field, value): IGanttTaskDetailCommitResult => {
      const task = this.editing();
      if (!task) return { accepted: false };
      this.lastDateRejection.set(null);
      const current = this.mapping().byId.get(task.taskId);
      if (!current) return this.detailRejection('unknown-task');
      const start = field === 'start' ? value : this.detailDateValue(current.start);
      const end = field === 'end' ? value : this.detailDateValue(current.end);
      const mode = task.milestone ? 'move' : 'resize';
      if (this.applyDateChange(task.taskId, start, end, mode)) return { accepted: true };
      return this.detailRejection(this.lastDateRejection()?.reason ?? 'invalid-date');
    },
    commitDetailProgress: (value): IGanttTaskDetailCommitResult => {
      const task = this.editing();
      if (!task) return { accepted: false };
      this.lastProgressRejection.set(null);
      const percentage =
        typeof value === 'number' ? value : typeof value === 'string' && value !== '' ? Number(value) : Number.NaN;
      if (this.setProgress(task.taskId, percentage / 100)) return { accepted: true };
      return this.detailRejection(this.lastProgressRejection()?.reason ?? 'invalid-progress');
    },
  };
  protected readonly detailModel = computed<GanttTaskDetailModel | undefined>(() => {
    const task = this.editing();
    if (!task) return undefined;
    return new GanttTaskDetailModel(
      {
        start: this.detailDateValue(task.start),
        end: this.detailDateValue(task.end),
        progress: this.detailProgressValue(task.progress),
      },
      this.detailHost
    );
  });
  protected readonly detailDefinition = computed(() => {
    const model = this.detailModel();
    const task = this.editing();
    return model && task ? ganttTaskDetailDefinition(model, task.milestone) : undefined;
  });
  protected readonly detailOperation = computed(() => {
    const task = this.editing();
    return task && this.detailReadOnly(task) ? OperationKeys.READ : OperationKeys.CREATE;
  });

  protected readonly mapping = computed(() =>
    buildGanttMapping(this.items(), this.config(), {
      draggable: this.draggable() && this.isEditable(),
      revision: this.revision(),
    })
  );
  protected readonly issues = computed(() => validateGanttModel(this.items(), this.config()));
  protected readonly mappedItems = computed(() => this.mapping().items);
  protected readonly groupRows = computed(() => [...this.mapping().groups]);
  protected readonly hasTasks = computed(() => this.mapping().taskCount > 0);
  protected readonly isEditable = computed(() => !this.readOnly() && !this.disabled() && !this.loading());
  protected readonly isBusy = computed(() => this.loading() || this.disabled());
  protected readonly vendorViewType = computed(() => ganttViewType(this.viewType()));
  protected readonly resolvedInstanceId = computed(() => this.instanceId()?.trim() || this.uid());
  /** Content height of the canvas for `autoHeight`; null keeps the fixed height of the theme. */
  protected readonly canvasHeight = computed<string | null>(() => {
    if (!this.autoHeight()) return null;
    const rows = this.visibleRows() ?? this.groupRows().length + this.mapping().taskCount;
    return `${GANTT_HEADER_HEIGHT + rows * GANTT_ROW_HEIGHT + this.scrollbarHeight() + GANTT_CANVAS_BORDER}px`;
  });
  /** Catalog key of the default help: it only names the actions the current state accepts. */
  protected readonly helpKey = computed(() => {
    if (this.disabled()) return 'keyboard_help_disabled';
    if (this.readOnly() || !this.draggable()) return 'keyboard_help_readonly';
    const tasks = [...this.mapping().byId.values()];
    // loading makes every task non-editable for a moment, which is not a state to describe
    const locked = !this.loading() && tasks.length > 0 && tasks.every((task) => !task.editable);
    return locked ? 'keyboard_help_readonly' : 'keyboard_help';
  });
  readonly elementClass = computed(() => [this.resolvedTheme().root, this.className().trim()].filter(Boolean).join(' '));
  readonly effectiveLocale = computed(() => this.locale() || this.appLanguage() || 'en');
  private readonly spokenDateFormatter = computed(
    () =>
      new Intl.DateTimeFormat(resolveGanttLocale(this.effectiveLocale()).id, {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
  );
  protected readonly helpId = computed(() => `${this.resolvedInstanceId()}-help`);
  protected readonly timelineStart = computed<Date>(() => {
    const requested = normalizeGanttDate(this.start());
    if (requested) return requested;
    const automatic = this.mapping().timelineStart;
    if (automatic) return automatic;
    return addGanttDays(startOfGanttDay(new Date()), -7);
  });
  protected readonly timelineEnd = computed<Date>(() => {
    const requested = normalizeGanttDate(this.end());
    if (requested) return requested;
    const automatic = this.mapping().timelineEnd;
    if (automatic) return automatic;
    return addGanttDays(startOfGanttDay(new Date()), 14);
  });
  protected readonly taskColumnWidth = computed(() => Math.max(120, this.sideWidth() - 96));
  /**
   * Timeline start handed to `ngx-gantt` as an ISO string the vendor reads as an absolute instant.
   * The vendor declares the input as `number` although its `GanttDate` also reads strings, hence the cast.
   */
  protected readonly timelineStartInstant = computed(
    () => toGanttVendorDate(this.timelineStart()) as unknown as number
  );
  /**
   * Timeline end handed to `ngx-gantt` as an ISO string the vendor reads as an absolute instant.
   * The vendor declares the input as `number` although its `GanttDate` also reads strings, hence the cast.
   */
  protected readonly timelineEndInstant = computed(
    () => toGanttVendorDate(this.timelineEnd()) as unknown as number
  );

  constructor() {
    this.translateService.onLangChange
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(({ lang }) => this.appLanguage.set(lang || 'en'));
    const locales = this.configService as unknown as {
      i18nLocales: Record<string, GanttI18nLocaleConfig>;
    };
    effect(() => {
      const locale = resolveGanttLocale(this.effectiveLocale());
      untracked(() => {
        locales.i18nLocales = { ...locales.i18nLocales, [locale.id]: locale };
        this.configService.setLocale(locale.id as GanttI18nLocale);
      });
    });
    effect(() => {
      const enabled = this.enableDarkMode();
      const isDark = enabled && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, isDark));
    });

    afterEveryRender(() => {
      if (!this.isBrowser) return;
      this.decorateBars();
      this.syncCanvasMetrics();
    });

    effect(() => {
      if (!this.canvasHeight() || !this.isBrowser) return;
      // the vendor measures its viewport on window resize only, so a height change is announced here
      afterNextRender(
        () => {
          const gantt = this.ganttView();
          gantt?.virtualScroll()?.checkViewportSize();
          gantt?.ganttRoot()?.computeScrollBarOffset();
          this.syncCanvasMetrics();
        },
        { injector: this.injector }
      );
    });

    effect(() => {
      const selectedId = this.selectedId();
      this.selectedTaskId.set(selectedId);
      const gantt = this.ganttView();
      if (!this.isBrowser || !gantt) return;
      if (selectedId && this.mapping().byId.has(selectedId)) {
        if (!gantt.selectionModel.isSelected(selectedId)) {
          gantt.selectionModel.clear();
          gantt.selectionModel.select(selectedId);
        }
      } else if (gantt.selectionModel.hasValue()) {
        gantt.selectionModel.clear();
      }
    });

    effect(() => {
      this.modelIssuesChangeEvent.emit(this.issues());
    });

    effect(() => {
      const editing = this.editing();
      if (this.editingTaskId() && !editing) {
        const taskId = this.editingTaskId() as string;
        this.editingTaskId.set(null);
        afterNextRender(() => this.focusBar(taskId), { injector: this.injector });
      }
    });
  }

  protected viewLabel(scale: GanttViewScale): string {
    return this.viewTypeLabels()[scale] ?? this.text(`view_${scale}`);
  }

  protected text(key: string, params?: Record<string, unknown>): string {
    return this.translateService.instant(`component.gantt.${key}`, params);
  }

  protected labelText(value: string, key: string): string {
    return value || this.text(key);
  }

  protected viewClass(scale: GanttViewScale): string {
    return this.viewType() === scale
      ? `${this.resolvedTheme().view} ${this.resolvedTheme().viewActive}`
      : `${this.resolvedTheme().view} ${this.resolvedTheme().viewInactive}`;
  }

  protected setViewType(scale: GanttViewScale): void {
    if (this.isBusy() || this.viewType() === scale) return;
    this.viewType.set(scale);
    this.announce(this.text('announcement_scale', { scale: this.viewLabel(scale) }));
  }

  protected toolbarTabIndex(scale: GanttViewScale): number {
    return (this.toolbarFocusScale() ?? this.viewType()) === scale ? 0 : -1;
  }

  protected handleToolbarFocus(scale: GanttViewScale): void {
    this.toolbarFocusScale.set(scale);
  }

  protected handleToolbarKeydown(event: KeyboardEvent): void {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    const button = (event.target as HTMLElement | null)?.closest<HTMLElement>('[data-gantt-view]');
    const scale = button?.dataset['ganttView'] as GanttViewScale | undefined;
    const index = scale ? this.viewScales.indexOf(scale) : -1;
    if (index < 0) return;

    event.preventDefault();
    const offset = event.key === 'ArrowRight' ? 1 : -1;
    const next = this.viewScales[(index + offset + this.viewScales.length) % this.viewScales.length];
    this.toolbarFocusScale.set(next);
    (event.currentTarget as HTMLElement)
      .querySelector<HTMLButtonElement>(`[data-gantt-view="${next}"]`)
      ?.querySelector('button')
      ?.focus();
  }

  protected handleVendorViewTypeChange(type: GanttViewType): void {
    const scale = ganttViewScale(type);
    if (scale && this.viewType() !== scale) {
      this.viewType.set(scale);
      this.announce(this.text('announcement_scale', { scale: this.viewLabel(scale) }));
    }
  }

  protected editTaskLabel(): string {
    const task = this.selectedTask();
    return task ? this.text('edit_task', { title: task.title }) : this.text('edit_task_unselected');
  }

  protected handleEditSelectedTask(): void {
    const task = this.selectedTask();
    if (task && this.isEditable() && task.editable) this.requestEdit(task);
  }

  protected handleSelectionChange(event: GanttSelectedEvent<GanttTaskOrigin<T>>): void {
    const value = Array.isArray(event.selectedValue) ? event.selectedValue[0] : event.selectedValue;
    const origin = value?.origin as GanttTaskOrigin<T> | undefined;
    const mapped = origin ? this.mapping().byId.get(origin.taskId) : undefined;
    this.selectedTaskId.set(mapped?.taskId ?? null);
    if (mapped) this.emitSelection(mapped);
  }

  protected handleBarClick(event: GanttBarClickEvent<GanttTaskOrigin<T>>): void {
    const mouse = event.event as MouseEvent | undefined;
    if (!mouse || mouse.detail < 2) return;
    const origin = event.item.origin as GanttTaskOrigin<T> | undefined;
    if (!origin) return;
    const mapped = this.mapping().byId.get(origin.taskId);
    if (mapped) this.requestEdit(mapped);
  }

  protected handleDragStarted(event: GanttDragEvent<GanttTaskOrigin<T>>): void {
    const origin = event.item.origin as GanttTaskOrigin<T> | undefined;
    if (!origin) return;
    const mapped = this.mapping().byId.get(origin.taskId);
    if (!mapped) return;
    this.dragState = {
      taskId: mapped.taskId,
      previous: toGanttDateRange(mapped.start, mapped.end),
    };
    this.announce(this.text('announcement_moving', { title: mapped.title }));
  }

  protected handleDragEnded(event: GanttDragEvent<GanttTaskOrigin<T>>): void {
    const state = this.dragState;
    this.dragState = null;
    const origin = event.item.origin as GanttTaskOrigin<T> | undefined;
    if (!origin) return;
    const mapped = this.mapping().byId.get(origin.taskId);
    if (!mapped) {
      this.taskDateChangeRejectedEvent.emit({
        task: null,
        taskId: origin.taskId,
        previous: state?.previous ?? null,
        requested: null,
        reason: 'unknown-task',
        mode: 'move',
      });
      this.revision.update((value) => value + 1);
      return;
    }

    const nextStart = normalizeGanttDate(event.item.start);
    const nextEnd = normalizeGanttDate(event.item.end);
    const previous =
      state && state.taskId === mapped.taskId ? state.previous : toGanttDateRange(mapped.start, mapped.end);
    const mode: GanttDateChangeMode =
      previous.start &&
      previous.end &&
      nextStart &&
      nextEnd &&
      ganttDayOrdinal(nextStart) - ganttDayOrdinal(previous.start) ===
        ganttDayOrdinal(nextEnd) - ganttDayOrdinal(previous.end)
        ? 'move'
        : 'resize';

    this.applyDateChangeInternal(mapped, nextStart, nextEnd, 'drag', mode, previous);
    this.revision.update((value) => value + 1);
  }

  protected handleKeydown(event: KeyboardEvent): void {
    if (event.defaultPrevented) return;
    if (event.key === 'Escape' && this.editing()) {
      event.preventDefault();
      this.closeDetail();
      return;
    }
    const target = event.target as HTMLElement | null;
    const bar = target?.closest<HTMLElement>('.gantt-bar-content');
    if (!bar) return;
    const taskId =
      bar.getAttribute('data-gantt-task-id') ??
      bar.querySelector<HTMLElement>('[data-gantt-task-id]')?.getAttribute('data-gantt-task-id');
    if (!taskId) return;

    const mapped = this.mapping().byId.get(taskId);
    if (!mapped) {
      this.taskDateChangeRejectedEvent.emit({
        task: null,
        taskId,
        previous: null,
        requested: null,
        reason: 'unknown-task',
        mode: 'move',
      });
      return;
    }

    switch (event.key) {
      case 'Enter':
      case ' ':
      case 'Spacebar':
        event.preventDefault();
        this.selectFromKeyboard(mapped);
        break;
      case 'e':
      case 'E':
        event.preventDefault();
        this.requestEdit(mapped);
        break;
      case 'Escape':
        if (this.editing()) {
          event.preventDefault();
          this.closeDetail();
        }
        break;
      case '[':
      case ']':
        event.preventDefault();
        this.stepProgress(mapped, event.key === ']' ? 0.1 : -0.1);
        break;
      case 'ArrowLeft':
      case 'ArrowRight':
        if (event.altKey) {
          event.preventDefault();
          this.stepDate(mapped, event.key === 'ArrowRight' ? 1 : -1, event.shiftKey);
        }
        break;
      default:
        break;
    }
  }

  protected closeDetail(): void {
    const taskId = this.editingTaskId();
    this.editingTaskId.set(null);
    if (taskId) {
      afterNextRender(() => this.focusBar(taskId), {
        injector: this.injector,
      });
    }
  }

  protected detailDateValue(value: Date | null): string {
    if (!value) return '';
    const year = value.getFullYear();
    const month = String(value.getMonth() + 1).padStart(2, '0');
    const day = String(value.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  protected detailProgressValue(value: number | null): string | number {
    return value === null ? '' : Math.round(value * 100);
  }

  private detailRejection(
    reason: GanttDateChangeRejectionReason | GanttProgressChangeRejectionReason
  ): IGanttTaskDetailCommitResult {
    return {
      accepted: false,
      message: this.text('detail_rejected', { reason: this.text(`reason_${reason}`) }),
    };
  }

  protected detailReadOnly(task: GanttMappedTask<T>): boolean {
    return !this.isEditable() || !task.editable;
  }

  protected retry(): void {
    this.retryRequestedEvent.emit();
    this.announce(this.text('announcement_retry'));
  }

  protected barContext(item: {
    origin?: GanttTaskOrigin<T>;
    id: string;
    title: string;
    start?: Date | number;
    end?: Date | number;
    progress?: number;
  }): GanttBarTemplateContext<T> {
    const origin = item.origin as GanttTaskOrigin<T> | undefined;
    const mapped = origin ? this.mapping().byId.get(origin.taskId) : undefined;
    const task = (mapped?.task ?? origin?.task) as T;
    const progress = mapped?.progress ?? 0;
    return {
      $implicit: task,
      task,
      taskId: mapped?.taskId ?? origin?.taskId ?? item.id,
      title: mapped?.title ?? item.title,
      start: mapped?.start ?? normalizeGanttDate(item.start),
      end: mapped?.end ?? normalizeGanttDate(item.end),
      progress,
      progressPercent: Math.round(progress * 100),
      milestone: mapped?.milestone ?? origin?.milestone ?? false,
      selected: this.selectedId() === (mapped?.taskId ?? item.id),
      readOnly: !this.isEditable(),
      tooltip: mapped?.tooltip ?? null,
    };
  }

  /**
   * Duration tag rendered beside the default bar: `<duration> · <progress>%`, the duration alone
   * when the task tracks no progress, and `null` for a milestone or an unreadable range.
   */
  protected barTag(context: GanttBarTemplateContext<T>): string | null {
    if (context.milestone) return null;
    const progress = this.mapping().byId.get(context.taskId)?.progress ?? null;
    return ganttBarTag(
      context.start,
      context.end,
      this.viewType(),
      progress === null ? null : Math.round(progress * 100),
      {
        days: (value) => this.text('duration_days', { value }),
        hours: (hours, minutes) => this.text('duration_hours', { hours, minutes }),
        percent: (value) => this.text('progress_value', { value }),
      }
    );
  }

  /** Side of the bar the duration tag renders on, from the vendor bar geometry. */
  protected barTagSide(refs: { x: number; width: number } | null | undefined): 'left' | 'right' {
    return ganttBarTagSide(refs, this.ganttView()?.view?.width ?? 0);
  }

  /** Milestone date rendered beside the diamond, in the active locale. */
  protected milestoneLabel(context: GanttBarTemplateContext<T>): string {
    return ganttRangeLabel(
      context.start,
      context.end,
      resolveGanttLocale(this.effectiveLocale()).id,
      true
    );
  }

  /**
   * Builds the group template context from either vendor group shape (the side table passes the
   * public `GanttGroup`, the timeline passes the internal group carrying it as `origin`).
   */
  protected groupContext(source: unknown): GanttGroupTemplateContext<T> {
    const candidate = (source ?? {}) as {
      id?: string;
      title?: string;
      expanded?: boolean;
      origin?: { id?: string; title?: string; expanded?: boolean };
    };
    const group = (candidate.origin ?? candidate) as GanttGroupTemplateContext<T>['group'];
    const id = String(group.id ?? '');
    return {
      $implicit: group,
      group,
      title:
        id === GANTT_UNGROUPED_GROUP_ID ? this.text('group_ungrouped') : String(group.title ?? id),
      count: this.mapping().groupCounts.get(id) ?? 0,
      expanded: group.expanded !== false,
    };
  }

  protected detailContext(mapped: GanttMappedTask<T>): GanttTaskDetailTemplateContext<T> {
    return {
      $implicit: mapped.task,
      task: mapped.task,
      taskId: mapped.taskId,
      title: mapped.title,
    };
  }

  protected taskTitle(item: { origin?: GanttTaskOrigin<T>; title: string }): string {
    const origin = item.origin as GanttTaskOrigin<T> | undefined;
    return origin ? String(this.config().title(origin.task) ?? item.title) : item.title;
  }

  protected taskTooltip(item: { origin?: GanttTaskOrigin<T> }): string | null {
    const origin = item.origin as GanttTaskOrigin<T> | undefined;
    if (!origin) return null;
    const value = this.config().tooltip?.(origin.task);
    return value === null || value === undefined ? null : String(value);
  }

  protected isMilestone(item: { origin?: GanttTaskOrigin<T> }): boolean {
    const origin = item.origin as GanttTaskOrigin<T> | undefined;
    return origin ? Boolean(this.config().milestone?.(origin.task)) : false;
  }

  /** Side-row dot colour: the task colour when configured, the primary token otherwise. */
  protected rowColor(item: { origin?: GanttTaskOrigin<T> }): string {
    const origin = item.origin as GanttTaskOrigin<T> | undefined;
    const color = origin ? this.config().color?.(origin.task) : null;
    return color ? String(color) : 'var(--gantt-color-primary)';
  }

  /** Side-row date range: the locale `start – end` pair, or the single date of a milestone. */
  protected rowRange(item: { origin?: GanttTaskOrigin<T> }): string {
    const origin = item.origin as GanttTaskOrigin<T> | undefined;
    const mapped = origin ? this.mapping().byId.get(origin.taskId) : undefined;
    if (!mapped) return '';
    return ganttRangeLabel(
      mapped.start,
      mapped.end,
      resolveGanttLocale(this.effectiveLocale()).id,
      mapped.milestone
    );
  }

  protected progressLabel(item: { origin?: GanttTaskOrigin<T> }): string {
    const origin = item.origin as GanttTaskOrigin<T> | undefined;
    if (!origin) return '';
    const value = this.config().progress?.(origin.task);
    return typeof value === 'number' && Number.isFinite(value)
      ? this.text('progress_value', { value: Math.round(value * 100) })
      : this.text('progress_unknown');
  }

  applyDateChange(
    taskId: string,
    start: GanttDateInput | null | undefined,
    end: GanttDateInput | null | undefined,
    mode: GanttDateChangeMode = 'move'
  ): boolean {
    const mapped = this.mapping().byId.get(taskId);
    if (!mapped) {
      this.taskDateChangeRejectedEvent.emit({
        task: null,
        taskId,
        previous: null,
        requested: toGanttDateRange(start, end),
        reason: 'unknown-task',
        mode,
      });
      return false;
    }
    return this.applyDateChangeInternal(mapped, normalizeGanttDate(start), normalizeGanttDate(end), 'control', mode);
  }

  setProgress(taskId: string, progress: number): boolean {
    const mapped = this.mapping().byId.get(taskId);
    if (!mapped) {
      this.taskProgressChangeRejectedEvent.emit({
        task: null,
        taskId,
        previous: null,
        requested: progress,
        reason: 'unknown-task',
      });
      return false;
    }
    return this.applyProgressInternal(mapped, progress, 'control');
  }

  requestTaskEdit(taskId: string): void {
    const mapped = this.mapping().byId.get(taskId);
    if (mapped) this.requestEdit(mapped);
  }

  private applyDateChangeInternal(
    mapped: GanttMappedTask<T>,
    nextStart: Date | null,
    nextEnd: Date | null,
    reason: GanttDateChangeReason,
    mode: GanttDateChangeMode,
    previousOverride?: GanttTaskDateRange
  ): boolean {
    const previous = previousOverride ?? toGanttDateRange(mapped.start, mapped.end);
    const requested = toGanttDateRange(nextStart, nextEnd);
    const announceRejection = reason !== 'control';

    if (!this.isEditable()) {
      this.rejectDate(
        mapped,
        previous,
        requested,
        this.readOnly() ? 'readonly' : 'disabled',
        mode,
        undefined,
        announceRejection
      );
      return false;
    }
    if (!mapped.editable) {
      this.rejectDate(mapped, previous, requested, 'disabled', mode, undefined, announceRejection);
      return false;
    }
    if (mapped.milestone && mode === 'resize') {
      this.rejectDate(mapped, previous, requested, 'milestone', mode, undefined, announceRejection);
      return false;
    }
    if (!nextStart || !nextEnd || nextEnd.getTime() < nextStart.getTime()) {
      this.rejectDate(mapped, previous, requested, 'invalid-date', mode, undefined, announceRejection);
      return false;
    }

    const requestedEnd = mapped.milestone ? nextStart : nextEnd;
    const current = toGanttDateRange(nextStart, requestedEnd);

    if (sameGanttInstant(previous.start, current.start) && sameGanttInstant(previous.end, current.end)) {
      this.rejectDate(mapped, previous, current, 'unchanged', mode, undefined, announceRejection);
      return false;
    }

    const violation = this.findDependencyViolation(mapped.taskId, nextStart, requestedEnd);
    if (violation) {
      this.rejectDate(mapped, previous, current, 'dependency-violation', mode, violation, announceRejection);
      return false;
    }

    this.taskDateChangedEvent.emit({
      task: mapped.task,
      taskId: mapped.taskId,
      previous,
      current,
      reason,
      mode,
    });
    this.announce(
      this.text('announcement_date_changed', {
        title: mapped.title,
        action: this.text(mode === 'move' ? 'move' : 'resize'),
        start: this.formatSpokenDate(current.start),
        end: this.formatSpokenDate(current.end),
      })
    );
    return true;
  }

  private applyProgressInternal(
    mapped: GanttMappedTask<T>,
    requested: number,
    reason: GanttProgressChangeReason
  ): boolean {
    const announceRejection = reason !== 'control';
    if (!this.isEditable()) {
      this.rejectProgress(mapped, requested, this.readOnly() ? 'readonly' : 'disabled', announceRejection);
      return false;
    }
    if (!mapped.editable) {
      this.rejectProgress(mapped, requested, 'disabled', announceRejection);
      return false;
    }
    if (!Number.isFinite(requested) || requested < 0 || requested > 1) {
      this.rejectProgress(mapped, requested, 'invalid-progress', announceRejection);
      return false;
    }

    const previous = mapped.progress ?? 0;
    if (Math.abs(previous - requested) < 0.0001) {
      this.rejectProgress(mapped, requested, 'unchanged', announceRejection);
      return false;
    }

    this.taskProgressChangedEvent.emit({
      task: mapped.task,
      taskId: mapped.taskId,
      previous,
      current: requested,
      reason,
    });
    this.announce(
      this.text('announcement_progress_changed', {
        title: mapped.title,
        value: Math.round(requested * 100),
      })
    );
    return true;
  }

  private rejectDate(
    mapped: GanttMappedTask<T>,
    previous: GanttTaskDateRange,
    requested: GanttTaskDateRange,
    reason: GanttDateChangeRejectionReason,
    mode: GanttDateChangeMode,
    dependencyId?: string,
    announce = true
  ): void {
    this.lastDateRejection.set({ taskId: mapped.taskId, reason });
    this.taskDateChangeRejectedEvent.emit({
      task: mapped.task,
      taskId: mapped.taskId,
      previous,
      requested,
      reason,
      mode,
      ...(dependencyId ? { dependencyId } : {}),
    });
    if (announce) {
      this.announce(
        this.text('announcement_date_rejected', {
          title: mapped.title,
          reason: this.text(`reason_${reason}`),
        })
      );
    }
  }

  private rejectProgress(
    mapped: GanttMappedTask<T>,
    requested: number,
    reason: GanttProgressChangeRejectionReason,
    announce = true
  ): void {
    this.lastProgressRejection.set({ taskId: mapped.taskId, reason });
    this.taskProgressChangeRejectedEvent.emit({
      task: mapped.task,
      taskId: mapped.taskId,
      previous: mapped.progress,
      requested,
      reason,
    });
    if (announce) {
      this.announce(
        this.text('announcement_progress_rejected', {
          title: mapped.title,
          reason: this.text(`reason_${reason}`),
        })
      );
    }
  }

  private findDependencyViolation(taskId: string, start: Date, end: Date): string | null {
    const mapping = this.mapping();
    const position = mapping.byId.get(taskId);
    if (!position) return null;

    for (const dependency of mapping.dependencies.get(taskId) ?? []) {
      const predecessor = mapping.byId.get(dependency.id);
      if (!predecessor?.start || !predecessor.end) continue;
      if (this.violates(dependency.type, predecessor.start, predecessor.end, start, end)) {
        return dependency.id;
      }
    }

    for (const [successorId, successor] of mapping.byId) {
      if (successorId === taskId) continue;
      if (!successor.start || !successor.end) continue;
      for (const dependency of mapping.dependencies.get(successorId) ?? []) {
        if (dependency.id !== taskId) continue;
        if (this.violates(dependency.type, start, end, successor.start, successor.end)) {
          return successorId;
        }
      }
    }

    return null;
  }

  private violates(
    type: GanttDependencyType,
    predecessorStart: Date,
    predecessorEnd: Date,
    successorStart: Date,
    successorEnd: Date
  ): boolean {
    switch (type) {
      case 'fs':
        return predecessorEnd.getTime() > successorStart.getTime();
      case 'ff':
        return predecessorEnd.getTime() > successorEnd.getTime();
      case 'ss':
        return predecessorStart.getTime() > successorStart.getTime();
      case 'sf':
        return predecessorStart.getTime() > successorEnd.getTime();
      default:
        return false;
    }
  }

  private stepDate(mapped: GanttMappedTask<T>, days: number, resize: boolean): void {
    if (!mapped.start || !mapped.end) {
      this.rejectDate(
        mapped,
        toGanttDateRange(mapped.start, mapped.end),
        toGanttDateRange(null, null),
        'invalid-date',
        resize ? 'resize' : 'move'
      );
      return;
    }
    if (mapped.milestone) {
      if (resize) {
        this.rejectDate(
          mapped,
          toGanttDateRange(mapped.start, mapped.end),
          toGanttDateRange(mapped.start, mapped.end),
          'milestone',
          'resize'
        );
        return;
      }
      const nextStart = addGanttDays(mapped.start, days);
      this.applyDateChangeInternal(mapped, nextStart, nextStart, 'keyboard', 'move');
      return;
    }

    const nextStart = resize ? mapped.start : addGanttDays(mapped.start, days);
    const nextEnd = addGanttDays(mapped.end, days);
    this.applyDateChangeInternal(mapped, nextStart, nextEnd, 'keyboard', resize ? 'resize' : 'move');
  }

  private stepProgress(mapped: GanttMappedTask<T>, delta: number): void {
    const previous = mapped.progress ?? 0;
    const next = Math.min(1, Math.max(0, Math.round((previous + delta) * 10) / 10));
    this.applyProgressInternal(mapped, next, 'keyboard');
  }

  private selectFromKeyboard(mapped: GanttMappedTask<T>): void {
    const gantt = this.ganttView();
    if (gantt) {
      gantt.selectionModel.clear();
      gantt.selectionModel.select(mapped.taskId);
    }
    this.emitSelection(mapped);
  }

  private emitSelection(mapped: GanttMappedTask<T>): void {
    this.taskSelectedEvent.emit({ task: mapped.task, taskId: mapped.taskId });
    this.announce(this.text('announcement_selected', { title: mapped.title }));
  }

  private requestEdit(mapped: GanttMappedTask<T>): void {
    this.taskEditRequestedEvent.emit({
      task: mapped.task,
      taskId: mapped.taskId,
    });
    this.editingTaskId.set(mapped.taskId);
    this.announce(this.text('announcement_editing', { title: mapped.title }));
    // focus on open belongs to the offcanvas: it captures the opener and moves focus to the
    // first focusable element of the panel once the closed-panel `inert` is lifted
  }

  private announce(message: string): void {
    if (!this.isBrowser) return;
    this.announcement.set('');
    queueMicrotask(() => this.announcement.set(message));
  }

  private focusBar(taskId: string): void {
    const escaped = taskId.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
    const target = this.host.nativeElement.querySelector<HTMLElement>(
      `.gantt-bar-content[data-gantt-task-id="${escaped}"]`
    );
    (target ?? this.host.nativeElement.querySelector<HTMLElement>('[role="region"]'))?.focus();
  }

  /** Copies the visible row count and the scrollbar height of the vendor view, only for `autoHeight`. */
  protected syncCanvasMetrics(): void {
    const gantt = this.ganttView();
    if (!this.autoHeight() || !gantt) return;
    this.visibleRows.set(gantt.flatItems.length);
    this.scrollbarHeight.set(gantt.ganttRoot()?.horizontalScrollbarHeight || 0);
  }

  private decorateBars(): void {
    const selectedId = this.selectedId();
    const busy = this.isBusy();
    const bars = this.host.nativeElement.querySelectorAll<HTMLElement>('.gantt-bar-content');

    bars.forEach((bar) => {
      const taskId =
        bar.getAttribute('data-gantt-task-id') ??
        bar.querySelector<HTMLElement>('[data-gantt-task-id]')?.getAttribute('data-gantt-task-id');
      if (!taskId) return;
      const mapped = this.mapping().byId.get(taskId);
      if (!mapped) return;

      bar.setAttribute('tabindex', '0');
      bar.setAttribute('role', 'button');
      bar.setAttribute('aria-label', this.barAriaLabel(mapped));
      bar.setAttribute('aria-pressed', String(selectedId === taskId));
      bar.setAttribute('aria-disabled', String(busy));
      bar.setAttribute('aria-keyshortcuts', mapped.editable ? GANTT_EDIT_SHORTCUTS : GANTT_READ_SHORTCUTS);
      bar.setAttribute('data-gantt-task-id', taskId);
      bar.classList.toggle('dcf-gantt-bar-selected', selectedId === taskId);
      bar.classList.toggle('dcf-gantt-bar-milestone', mapped.milestone);
      bar.classList.toggle('dcf-gantt-bar-readonly', !mapped.editable);
      const container = bar.closest<HTMLElement>('.gantt-bar');
      container?.classList.toggle('dcf-gantt-bar-selected', selectedId === taskId);
      container?.classList.toggle('dcf-gantt-bar-milestone', mapped.milestone);
      container?.classList.toggle('dcf-gantt-bar-readonly', !mapped.editable);
    });
  }

  private barAriaLabel(mapped: GanttMappedTask<T>): string {
    const start = this.formatSpokenDate(mapped.start);
    const end = this.formatSpokenDate(mapped.end);
    const progress =
      mapped.progress === null
        ? this.text('progress_unknown')
        : this.text('bar_progress', { value: Math.round(mapped.progress * 100) });
    return this.text('bar_label', {
      title: mapped.title,
      start,
      end,
      progress,
      milestone: mapped.milestone ? `, ${this.text('bar_milestone')}` : '',
      tooltip: mapped.tooltip ? `, ${mapped.tooltip}` : '',
    });
  }

  private formatSpokenDate(value: Date | null): string {
    return value ? this.spokenDateFormatter().format(value) : this.text('date_unknown');
  }
}
