import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  signal,
} from "@angular/core";
import { AgentTranslateFallbackPipe } from "@decaf-ts/for-angular/agent";
import type { SessionActivityItem, SessionActivityItemStatus } from "@decaf-ts/ui-decorators/plugin";
import {
  sessionActivityViews,
  type HarnessSessionActivitySection,
  type HarnessSessionActivityView,
} from "./session-activities-model";

/**
 * @description One collapsible Activities group for the Session panel.
 * @summary Renders the accepted D6/P3-3 anatomy: one collapsible **Activities**
 * group with a labelled section per contributor, each carrying a live count and
 * its items. Sections arrive already projected from `session-activity`
 * contributions. The group renders nothing when there is no non-empty section,
 * and a contributor with no items (or a disabled contributor) produces no
 * header and no empty card. Read-only: the host owns the data.
 *
 * Data-testids (`session-activities`, `session-activities-toggle`,
 * `session-activity-<key>`, `session-activity-count-<key>`,
 * `session-activity-item-<key>-<id>`) are the verification contract.
 * @class HarnessSessionActivitiesComponent
 * @category HarnessChat
 */
@Component({
  selector: "ngx-decaf-harness-session-activities",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AgentTranslateFallbackPipe],
  template: `
    @let list = views();
    @if (list.length > 0) {
      <section
        class="hsa"
        data-testid="session-activities"
        [attr.aria-label]="
          'harness.sessionPanel.activities' | translateFallback: 'Activities'
        "
      >
        <header class="hsa__head">
          <button
            type="button"
            class="hsa__toggle"
            data-testid="session-activities-toggle"
            [attr.aria-expanded]="open()"
            (click)="toggle()"
          >
            <span class="hsa__chevron" aria-hidden="true">{{ open() ? "▾" : "▸" }}</span>
            <span class="hsa__title">
              {{ "harness.sessionPanel.activities" | translateFallback: "Activities" }}
            </span>
            @if (hasCount()) {
              <span
                class="hsa__total"
                data-testid="session-activities-count"
                role="status"
              >
                {{ totalCount() }}
              </span>
            }
          </button>
        </header>

        @if (open()) {
          <div class="hsa__sections">
            @for (section of list; track section.key) {
              <section
                class="hsa__section"
                [attr.data-testid]="'session-activity-' + section.key"
                [attr.data-section-id]="section.id"
              >
                <header class="hsa__section-head">
                  <h3 class="hsa__section-title">
                    {{ section.label | translateFallback: section.label }}
                  </h3>
                  @if (!section.uncounted) {
                    <span
                      class="hsa__count"
                      [attr.data-testid]="'session-activity-count-' + section.key"
                      aria-live="polite"
                    >
                      {{ section.count }}
                    </span>
                  }
                </header>
                <ul class="hsa__items" role="list">
                  @for (item of section.items; track item.id) {
                    <li
                      class="hsa__item"
                      [attr.data-testid]="
                        'session-activity-item-' + section.key + '-' + item.id
                      "
                      [attr.data-status]="item.status"
                      [attr.title]="item.detail ?? item.text"
                    >
                      <span
                        class="hsa__dot"
                        [attr.data-status]="item.status"
                        aria-hidden="true"
                      ></span>
                      <span class="hsa__text">
                        <span class="hsa__item-text">{{ item.text }}</span>
                        @if (item.detail) {
                          <span class="hsa__item-detail">{{ item.detail }}</span>
                        }
                      </span>
                      @if (timeLabel(item); as label) {
                        <span class="hsa__time">{{ label }}</span>
                      }
                      <span class="hsa__status" [attr.data-status]="item.status">
                        {{
                          statusLabelKey(item.status)
                            | translateFallback: statusLabelFallback(item.status)
                        }}
                      </span>
                    </li>
                  }
                </ul>
              </section>
            }
          </div>
        }
      </section>
    }
  `,
  styles: [
    `
      :host {
        display: block;
      }

      .hsa {
        display: flex;
        flex-direction: column;
        gap: 6px;
        padding: 6px 8px 8px;
        border: 1px solid var(--dcf-alias-border-default, #d0d7de);
        border-radius: 10px;
        background: var(--dcf-alias-surface-elevated, #fff);
      }

      .hsa__head {
        display: flex;
        align-items: center;
      }

      .hsa__toggle {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        width: 100%;
        padding: 2px 0;
        border: 0;
        background: transparent;
        color: var(--dcf-alias-text-secondary, #57606a);
        font: inherit;
        font-size: 11px;
        font-weight: 700;
        letter-spacing: 0.03em;
        text-transform: uppercase;
        cursor: pointer;
      }

      .hsa__toggle:focus-visible {
        outline: 2px solid var(--dcf-alias-brand-primary, #0969da);
        outline-offset: 2px;
        border-radius: 4px;
      }

      .hsa__chevron {
        width: 10px;
        font-size: 9px;
        line-height: 1;
      }

      .hsa__total {
        margin-left: auto;
        padding: 0 7px;
        border-radius: 999px;
        background: var(--dcf-alias-surface-layer-2, #eaeef2);
        color: var(--dcf-alias-text-secondary, #57606a);
        font-size: 10px;
      }

      .hsa__sections {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }

      .hsa__section {
        display: flex;
        flex-direction: column;
        gap: 4px;
      }

      .hsa__section-head {
        display: flex;
        align-items: center;
        gap: 6px;
      }

      .hsa__section-title {
        margin: 0;
        color: var(--dcf-alias-text-primary, #24292f);
        font-size: 11px;
        font-weight: 650;
      }

      .hsa__count {
        padding: 0 6px;
        border-radius: 999px;
        background: var(--dcf-alias-surface-layer-2, #eaeef2);
        color: var(--dcf-alias-text-secondary, #57606a);
        font-size: 9.5px;
        font-variant-numeric: tabular-nums;
      }

      .hsa__items {
        display: flex;
        flex-direction: column;
        gap: 2px;
        margin: 0;
        padding: 0;
        list-style: none;
      }

      .hsa__item {
        display: flex;
        align-items: baseline;
        gap: 6px;
        padding: 2px 0;
        font-size: 11px;
        color: var(--dcf-alias-text-primary, #24292f);
      }

      .hsa__dot {
        flex: none;
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: var(--dcf-alias-state-neutral, #8c959f);
      }

      .hsa__dot[data-status="running"] {
        background: var(--dcf-alias-brand-primary, #0969da);
      }

      .hsa__dot[data-status="attention"] {
        background: var(--dcf-alias-state-warning, #bf8700);
      }

      .hsa__dot[data-status="waiting"] {
        background: var(--dcf-alias-state-neutral, #8c959f);
      }

      .hsa__dot[data-status="done"] {
        background: var(--dcf-alias-state-success, #1a7f37);
      }

      .hsa__dot[data-status="failed"] {
        background: var(--dcf-alias-state-danger, #cf222e);
      }

      .hsa__dot[data-status="canceled"],
      .hsa__dot[data-status="inactive"] {
        background: var(--dcf-alias-border-default, #d0d7de);
      }

      .hsa__text {
        display: flex;
        flex-direction: column;
        min-width: 0;
        gap: 0;
      }

      .hsa__item-text {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .hsa__item-detail {
        overflow: hidden;
        color: var(--dcf-alias-text-secondary, #57606a);
        font-size: 9.5px;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .hsa__time {
        color: var(--dcf-alias-text-secondary, #57606a);
        font-size: 9.5px;
        font-variant-numeric: tabular-nums;
      }

      .hsa__status {
        margin-left: auto;
        color: var(--dcf-alias-text-secondary, #57606a);
        font-size: 9.5px;
        white-space: nowrap;
      }
    `,
  ],
})
export class HarnessSessionActivitiesComponent {
  /** Projected activity sections; empty input renders nothing. */
  readonly sections = input<readonly HarnessSessionActivitySection[]>([]);

  /** Whether the Activities group is expanded. */
  readonly open = signal(true);

  /** Non-empty, enabled section views in render order. */
  readonly views = computed<HarnessSessionActivityView[]>(() =>
    sessionActivityViews(this.sections()),
  );

  /** Total visible items across counted sections. */
  readonly totalCount = computed(() =>
    this.views().reduce(
      (total, view) => total + (view.uncounted ? 0 : view.count),
      0,
    ),
  );

  /** Whether at least one visible section reports a count. */
  readonly hasCount = computed(() =>
    this.views().some((view) => !view.uncounted),
  );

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
      case "attention":
        return "Action required";
      case "running":
        return "Running";
      case "waiting":
        return "Waiting";
      case "done":
        return "Done";
      case "failed":
        return "Failed";
      case "canceled":
        return "Canceled";
      default:
        return "Inactive";
    }
  }

  /** Literal trailing label for an item time, when it is a string. */
  timeLabel(item: SessionActivityItem): string | undefined {
    return typeof item.time === "string" && item.time.length ? item.time : undefined;
  }
}
