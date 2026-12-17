/**
 * @module harness-ui/chat/session-activities/harness-session-activities.component
 * @description One collapsible Activities group for the Session panel.
 * @summary Renders the accepted D6/P3-3 anatomy through an external template and the
 * `harnessSessionActivitiesTheme` slots: one collapsible **Activities** group with a
 * labelled section per contributor, each carrying a live count and its items.
 */
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  model,
  signal,
  untracked,
} from '@angular/core';
import { AgentTranslateFallbackPipe } from '@decaf-ts/for-angular/agent';
import { AngularEngineKeys, Dynamic, NgxMediaService, generateRandomValue } from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import type { SessionActivityItem, SessionActivityItemStatus } from '@decaf-ts/ui-decorators/plugin';
import type { IHarnessSessionActivitiesTheme } from './theme';
import { harnessSessionActivitiesTheme } from './theme';
import {
  sessionActivityViews,
  type HarnessSessionActivitySection,
  type HarnessSessionActivityView,
} from './session-activities-model';

/**
 * @description One collapsible Activities group for the Session panel.
 * @summary Renders the accepted D6/P3-3 anatomy: one collapsible **Activities**
 * group with a labelled section per contributor, each carrying a live count and
 * its items. Sections arrive already projected from `session-activity`
 * contributions. The group renders nothing when there is no non-empty section,
 * and a contributor with no items (or a disabled contributor) produces no
 * header and no empty card. Read-only: the host owns the data. Every visual class
 * comes from {@link harnessSessionActivitiesTheme}, and the host palette follows
 * {@link NgxMediaService}.
 *
 * Data-testids (`session-activities`, `session-activities-toggle`,
 * `session-activity-<key>`, `session-activity-count-<key>`,
 * `session-activity-item-<key>-<id>`) are the verification contract.
 * @class HarnessSessionActivitiesComponent
 * @category HarnessChat
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-harness-session-activities',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AgentTranslateFallbackPipe],
  templateUrl: './harness-session-activities.component.html',
  styleUrl: './harness-session-activities.component.scss',
})
export class HarnessSessionActivitiesComponent implements IDecafComponent {
  /** Theme slots of the session activities group. */
  protected readonly theme: IHarnessSessionActivitiesTheme = harnessSessionActivitiesTheme;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);

  /** Caller-provided classes joined to the root slot. */
  readonly className = input('');
  /** Unique component instance id. */
  readonly uid = input(`dcf-harness-session-activities-${generateRandomValue()}`);
  /** Application locale. */
  readonly locale = model('');
  /** Whether the component is refreshing. */
  readonly refreshing = model(false);
  /** Whether the component follows the media service's dark palette. */
  readonly enableDarkMode = input(true);

  /** Projected activity sections; empty input renders nothing. */
  readonly sections = input<readonly HarnessSessionActivitySection[]>([]);

  /** Whether the Activities group is expanded. */
  readonly open = signal(true);

  /** Non-empty, enabled section views in render order. */
  readonly views = computed<HarnessSessionActivityView[]>(() => sessionActivityViews(this.sections()));

  /** Total visible items across counted sections. */
  readonly totalCount = computed(() =>
    this.views().reduce((total, view) => total + (view.uncounted ? 0 : view.count), 0)
  );

  /** Whether at least one visible section reports a count. */
  readonly hasCount = computed(() => this.views().some((view) => !view.uncounted));

  /** Root theme classes joined with caller classes. */
  readonly elementClass = computed(() => `${this.theme.root} ${this.className()}`.trim());

  constructor() {
    effect(() => {
      const enabled = this.enableDarkMode();
      const isDark = enabled && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, isDark));
    });
  }

  /** Opens or closes the Activities group. */
  toggle(): void {
    this.open.update((value) => !value);
  }

  /** Translation key for an item status. */
  statusLabelKey(status: SessionActivityItemStatus): string {
    return `harness.sessionPanel.activityStatus.${status}`;
  }

  /** Fallback label for an item status. */
  statusLabelFallback(status: SessionActivityItemStatus): string {
    switch (status) {
      case 'attention':
        return 'Action required';
      case 'running':
        return 'Running';
      case 'waiting':
        return 'Waiting';
      case 'done':
        return 'Done';
      case 'failed':
        return 'Failed';
      case 'canceled':
        return 'Canceled';
      default:
        return 'Inactive';
    }
  }

  /** Literal trailing label for an item time, when it is a string. */
  timeLabel(item: SessionActivityItem): string | undefined {
    return typeof item.time === 'string' && item.time.length ? item.time : undefined;
  }
}
