import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
} from "@angular/core";
import { DecafTranslatePipe } from "@decaf-ts/for-angular";
import type {
  HarnessAgentRunner,
  HarnessContributionCatalogLike,
  HarnessRunnerAssignmentIntent,
  HarnessRunnerAssignmentStatus,
  HarnessRunnerAuthState,
  HarnessRunnerAuthStatus,
  HarnessRunnerCatalogView,
  HarnessRunnerHealthState,
  HarnessRunnerHealthStatus,
  HarnessRunnerPending,
  HarnessRunnerPluginStatus,
  HarnessRunnerRegistrationStatus,
  HarnessRunnerView,
} from "../ai/types";
import { collectAgentRunners } from "../ai/types";

let nextRunnersId = 0;

interface HarnessRunnerCard {
  id: string;
  label: string;
  description: string | null;
  capabilities: readonly string[];
  order: number | null;
  pluginId: string | null;
  health: HarnessRunnerHealthStatus | null;
  auth: HarnessRunnerAuthStatus | null;
  registration: HarnessRunnerRegistrationStatus | null;
  assignment: HarnessRunnerAssignmentStatus | null;
  plugin: HarnessRunnerPluginStatus | null;
  interactive: boolean;
}

type HarnessRunnerReadinessState = "pass" | "warn" | "fail" | "pending";

interface HarnessRunnerSpecRow {
  key: string;
  labelKey: string;
  valueKey: string;
}

interface HarnessRunnerReadinessCheck {
  key: string;
  labelKey: string;
  valueKey: string;
  state: HarnessRunnerReadinessState;
}

interface HarnessRunnerReadinessRow {
  id: string;
  label: string;
  state: HarnessRunnerReadinessState;
  stateKey: string;
  checks: readonly HarnessRunnerReadinessCheck[];
}

function fromRunnerView(runner: HarnessRunnerView): HarnessRunnerCard {
  return {
    id: runner.id,
    label: runner.label || runner.id,
    description: runner.description,
    capabilities: runner.capabilities ?? [],
    order: runner.order,
    pluginId: runner.pluginId,
    health: runner.health,
    auth: runner.auth,
    registration: runner.registration,
    assignment: runner.assignment,
    plugin: runner.plugin ?? null,
    interactive: true,
  };
}

function fromContribution(runner: HarnessAgentRunner): HarnessRunnerCard {
  return {
    id: runner.id,
    label: runner.label || runner.id,
    description: runner.description ?? null,
    capabilities: runner.capabilities ?? [],
    order: runner.order ?? null,
    pluginId: runner.pluginId ?? null,
    health: null,
    auth: null,
    registration: null,
    assignment: null,
    plugin: null,
    interactive: false,
  };
}

/**
 * @description Harness agent-runners page (`ngx-decaf-harness-runners-page`).
 * @summary Lists the normalized agent runners collected from a contribution
 * catalog and/or a supplied runner list via {@link collectAgentRunners}, showing
 * each runner's description, advertised capabilities, and ordering/plugin
 * metadata. Renders an empty state when nothing is registered.
 *
 * When a `snapshot` from `GET /runners` is supplied, each runner additionally
 * shows its health, credential, registration, and assignment state and exposes
 * register/assign controls. The page stays provider-free: it only emits the
 * requested intents and the host performs the backend mutations.
 *
 * @example
 * ```html
 * <ngx-decaf-harness-runners-page
 *   [catalog]="catalog"
 *   [snapshot]="snapshot"
 *   [loading]="loading()"
 *   [error]="error()"
 *   [pending]="pending()"
 *   (refresh)="reload()"
 *   (registerRunner)="register($event)"
 *   (assignRunner)="assign($event)"
 * ></ngx-decaf-harness-runners-page>
 * ```
 *
 * @class HarnessRunnersPage
 * @category Harness UI
 */
@Component({
  selector: "ngx-decaf-harness-runners-page",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DecafTranslatePipe],
  template: `
    <section class="harness-ai-page" [attr.aria-labelledby]="headingId">
      <header class="harness-ai-page__header">
        <div class="harness-ai-page__heading">
          <h2 class="harness-ai-page__title" [id]="headingId">
            {{ "harness.ai.runners.title" | translate }}
          </h2>
          <p class="harness-ai-page__subtitle">
            {{ "harness.ai.runners.subtitle" | translate }}
          </p>
        </div>
        <div class="harness-ai-page__actions">
          <span class="harness-ai-page__count">
            <span class="harness-ai-visually-hidden">
              {{ "harness.ai.runners.count" | translate }}
            </span>
            {{ cards().length }}
          </span>
          @if (showRefresh()) {
            <button
              type="button"
              class="harness-ai-button harness-ai-button--quiet"
              data-testid="runners-refresh"
              [disabled]="loading()"
              (click)="requestRefresh()"
            >
              {{
                (loading()
                  ? "harness.ai.runners.refreshing"
                  : "harness.ai.runners.refresh"
                ) | translate
              }}
            </button>
          }
        </div>
      </header>

      <section class="harness-ai-flow" data-testid="runners-routing-flow">
        <div class="harness-ai-flow__head">
          <h3 class="harness-ai-flow__title">
            {{ "harness.ai.runners.routingTitle" | translate }}
          </h3>
          <span class="harness-ai-flow__hint">
            {{ "harness.ai.runners.routingHint" | translate }}
          </span>
        </div>
        <ol class="harness-ai-flow__steps" role="list">
          @for (step of routingSteps; track step) {
            <li class="harness-ai-flow__step">
              {{ step | translate }}
            </li>
          }
        </ol>
      </section>

      @if (error()) {
        <div class="harness-ai-error" role="alert" data-testid="runners-error">
          <p class="harness-ai-error__message">
            {{ "harness.ai.runners.error" | translate }}
          </p>
          <p class="harness-ai-error__detail">{{ error() }}</p>
          <button
            type="button"
            class="harness-ai-button"
            data-testid="runners-error-retry"
            [disabled]="loading()"
            (click)="requestRefresh()"
          >
            {{ "harness.ai.runners.retry" | translate }}
          </button>
        </div>
      }

      @if (loading() && cards().length === 0) {
        <p class="harness-ai-empty" role="status" data-testid="runners-loading">
          {{ "harness.ai.runners.loading" | translate }}
        </p>
      } @else if (cards().length === 0) {
        @if (!error()) {
          <p class="harness-ai-empty" role="status" data-testid="runners-empty">
            {{ "harness.ai.runners.empty" | translate }}
          </p>
        }
      } @else {
        <ul
          class="harness-ai-cards"
          role="list"
          data-testid="runners-list"
          [attr.aria-busy]="loading()"
        >
          @for (card of cards(); track card.id; let index = $index) {
            <li
              class="harness-ai-card"
              [attr.data-testid]="'runner-' + card.id"
              [attr.aria-busy]="isPending(card.id)"
            >
              <article [attr.aria-labelledby]="runnerHeadingId(index)">
                <header class="harness-ai-card__header">
                  <h3
                    class="harness-ai-card__title"
                    [id]="runnerHeadingId(index)"
                  >
                    {{ card.label }}
                  </h3>
                  <div class="harness-ai-card__badges">
                    @if (card.health; as health) {
                      <span
                        class="harness-ai-badge"
                        [attr.data-state]="health.state"
                        [attr.data-testid]="
                          'runner-' + card.id + '-health-badge'
                        "
                      >
                        {{ healthStateLabel(health.state) | translate }}
                      </span>
                    }
                    @if (card.assignment; as assignment) {
                      @if (assignment.assigned) {
                        <span
                          class="harness-ai-badge harness-ai-badge--assigned"
                        >
                          {{ "harness.ai.runners.assigned" | translate }}
                        </span>
                      }
                    }
                    <code class="harness-ai-card__id">{{ card.id }}</code>
                  </div>
                </header>

                @if (card.description) {
                  <p class="harness-ai-card__description">
                    {{ card.description }}
                  </p>
                }

                <dl
                  class="harness-ai-spec"
                  [attr.data-testid]="'runner-' + card.id + '-spec'"
                >
                  @for (row of specRows(card); track row.key) {
                    <div class="harness-ai-spec__row">
                      <dt>{{ row.labelKey | translate }}</dt>
                      <dd>{{ row.valueKey | translate }}</dd>
                    </div>
                  }
                </dl>

                <div class="harness-ai-block">
                  <h4 class="harness-ai-block__title">
                    {{ "harness.ai.runners.capabilities" | translate }}
                  </h4>
                  @if (card.capabilities.length) {
                    <ul class="harness-ai-chips" role="list">
                      @for (capability of card.capabilities; track capability) {
                        <li class="harness-ai-chip">{{ capability }}</li>
                      }
                    </ul>
                  } @else {
                    <p class="harness-ai-muted">
                      {{ "harness.ai.runners.noCapabilities" | translate }}
                    </p>
                  }
                </div>

                @if (card.interactive) {
                  <dl class="harness-ai-status">
                    @if (card.health; as health) {
                      <div
                        class="harness-ai-status__row"
                        [attr.data-testid]="'runner-' + card.id + '-health'"
                        [attr.data-state]="health.state"
                      >
                        <dt>{{ "harness.ai.runners.health" | translate }}</dt>
                        <dd>
                          <span
                            class="harness-ai-state"
                            [attr.data-state]="health.state"
                          >
                            {{ healthStateLabel(health.state) | translate }}
                          </span>
                          @if (health.reasons.length) {
                            <ul class="harness-ai-reasons" role="list">
                              @for (reason of health.reasons; track reason) {
                                <li>{{ reason }}</li>
                              }
                            </ul>
                          }
                        </dd>
                      </div>
                    }

                    @if (card.auth; as auth) {
                      <div
                        class="harness-ai-status__row"
                        [attr.data-testid]="'runner-' + card.id + '-auth'"
                        [attr.data-state]="auth.state"
                      >
                        <dt>
                          {{ "harness.ai.runners.credentials" | translate }}
                        </dt>
                        <dd>
                          <span
                            class="harness-ai-state"
                            [attr.data-state]="auth.state"
                          >
                            {{ authStateLabel(auth.state) | translate }}
                          </span>
                          @if (auth.required.length) {
                            <ul class="harness-ai-chips" role="list">
                              @for (
                                requirement of auth.required;
                                track requirement.provider + ":" + requirement.key
                              ) {
                                <li
                                  class="harness-ai-chip"
                                  [class.harness-ai-chip--missing]="
                                    isMissingCredential(
                                      requirement.key,
                                      auth.missing
                                    )
                                  "
                                  [attr.title]="
                                    (isMissingCredential(
                                      requirement.key,
                                      auth.missing
                                    )
                                      ? 'harness.ai.runners.missingCredentials'
                                      : 'harness.ai.runners.presentCredentials'
                                    ) | translate
                                  "
                                >
                                  {{ requirement.key }}
                                </li>
                              }
                            </ul>
                          }
                        </dd>
                      </div>
                    }

                    @if (card.registration; as registration) {
                      <div
                        class="harness-ai-status__row"
                        [attr.data-testid]="
                          'runner-' + card.id + '-registration'
                        "
                        [attr.data-state]="
                          registration.registered ? 'registered' : 'not-registered'
                        "
                      >
                        <dt>
                          {{ "harness.ai.runners.registration" | translate }}
                        </dt>
                        <dd>
                          <span class="harness-ai-state">
                            {{
                              (registration.registered
                                ? "harness.ai.runners.registered"
                                : "harness.ai.runners.notRegistered"
                              ) | translate
                            }}
                          </span>
                          @if (registration.registeredAt) {
                            <time
                              class="harness-ai-timestamp"
                              [attr.datetime]="registration.registeredAt"
                            >
                              {{ registration.registeredAt }}
                            </time>
                          }
                        </dd>
                      </div>
                    }

                    @if (card.assignment; as assignment) {
                      <div
                        class="harness-ai-status__row"
                        [attr.data-testid]="'runner-' + card.id + '-assignment'"
                        [attr.data-state]="
                          assignment.assigned ? 'assigned' : 'not-assigned'
                        "
                      >
                        <dt>
                          {{ "harness.ai.runners.assignment" | translate }}
                        </dt>
                        <dd>
                          <span class="harness-ai-state">
                            {{
                              (assignment.assigned
                                ? "harness.ai.runners.assigned"
                                : "harness.ai.runners.notAssigned"
                              ) | translate
                            }}
                          </span>
                          @if (assignment.assignedAt) {
                            <time
                              class="harness-ai-timestamp"
                              [attr.datetime]="assignment.assignedAt"
                            >
                              {{ assignment.assignedAt }}
                            </time>
                          }
                        </dd>
                      </div>
                    }
                  </dl>
                }

                <dl class="harness-ai-meta">
                  @if (card.order !== null) {
                    <div class="harness-ai-meta__row">
                      <dt>{{ "harness.ai.runners.order" | translate }}</dt>
                      <dd>{{ card.order }}</dd>
                    </div>
                  }
                  @if (card.pluginId) {
                    <div class="harness-ai-meta__row">
                      <dt>{{ "harness.ai.runners.plugin" | translate }}</dt>
                      <dd>
                        <code class="harness-ai-code">{{ card.pluginId }}</code>
                      </dd>
                    </div>
                  }
                </dl>

                @if (card.interactive) {
                  <div class="harness-ai-controls">
                    <button
                      type="button"
                      class="harness-ai-button"
                      [attr.data-testid]="'runner-' + card.id + '-register'"
                      [disabled]="registerDisabled(card)"
                      (click)="requestRegister(card.id)"
                    >
                      {{ registerLabel(card) | translate }}
                    </button>
                    <button
                      type="button"
                      class="harness-ai-button"
                      [attr.data-testid]="'runner-' + card.id + '-assign'"
                      [attr.data-assigned]="
                        card.assignment?.assigned ? 'true' : 'false'
                      "
                      [disabled]="assignDisabled(card)"
                      (click)="requestAssign(card)"
                    >
                      {{ assignLabel(card) | translate }}
                    </button>
                  </div>
                }
              </article>
            </li>
          }
        </ul>
      }

      @if (readiness().length) {
        <section
          class="harness-ai-test"
          data-testid="runners-test"
          [attr.aria-labelledby]="testHeadingId"
        >
          <div class="harness-ai-test__head">
            <h3 class="harness-ai-test__title" [id]="testHeadingId">
              {{ "harness.ai.runners.test.title" | translate }}
            </h3>
            <span class="harness-ai-test__hint">
              {{ "harness.ai.runners.test.hint" | translate }}
            </span>
          </div>
          <ul class="harness-ai-test__rows" role="list">
            @for (row of readiness(); track row.id) {
              <li
                class="harness-ai-test__row"
                [attr.data-testid]="'runner-' + row.id + '-test'"
                [attr.data-state]="row.state"
              >
                <span class="harness-ai-test__name">{{ row.label }}</span>
                <span class="harness-ai-test__checks">
                  @for (check of row.checks; track check.key) {
                    <span
                      class="harness-ai-test__check"
                      [attr.data-state]="check.state"
                    >
                      <span class="harness-ai-test__check-label">
                        {{ check.labelKey | translate }}
                      </span>
                      <span class="harness-ai-test__check-value">
                        {{ check.valueKey | translate }}
                      </span>
                    </span>
                  }
                </span>
                <span
                  class="harness-ai-test__pill"
                  [attr.data-state]="row.state"
                >
                  {{ row.stateKey | translate }}
                </span>
              </li>
            }
          </ul>
        </section>
      }
    </section>
  `,
  styles: [
    `
      :host {
        display: block;
      }
      .harness-ai-page {
        display: flex;
        flex-direction: column;
        gap: var(--dcf-alias-space-4, 1rem);
        padding: var(--dcf-alias-space-4, 1rem);
        color: var(--dcf-alias-text-primary, CanvasText);
      }
      .harness-ai-page__header {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: var(--dcf-alias-space-3, 0.75rem);
        flex-wrap: wrap;
      }
      .harness-ai-page__heading {
        display: flex;
        flex-direction: column;
        gap: var(--dcf-alias-space-1, 0.25rem);
      }
      .harness-ai-page__title {
        margin: 0;
        font-size: 1.25rem;
        font-weight: 650;
        line-height: 1.25;
      }
      .harness-ai-page__subtitle {
        margin: 0;
        max-width: 60ch;
        color: var(--dcf-alias-text-secondary, color-mix(in srgb, CanvasText 78%, Canvas));
        font-size: 0.875rem;
      }
      .harness-ai-page__actions {
        display: inline-flex;
        align-items: center;
        gap: var(--dcf-alias-space-2, 0.5rem);
        flex-wrap: wrap;
      }
      .harness-ai-page__count {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-width: 2rem;
        height: 2rem;
        padding: 0 var(--dcf-alias-space-2, 0.5rem);
        border-radius: 999px;
        background: var(--dcf-alias-brand-soft, color-mix(in srgb, Highlight 16%, transparent));
        color: var(--dcf-alias-brand-primary, CanvasText);
        font-variant-numeric: tabular-nums;
        font-weight: 600;
      }
      .harness-ai-cards {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(min(100%, 20rem), 1fr));
        gap: var(--dcf-alias-space-3, 0.75rem);
        margin: 0;
        padding: 0;
        list-style: none;
      }
      .harness-ai-card {
        display: block;
      }
      .harness-ai-card > article {
        display: flex;
        flex-direction: column;
        gap: var(--dcf-alias-space-3, 0.75rem);
        height: 100%;
        padding: var(--dcf-alias-space-4, 1rem);
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 12%, transparent));
        border-radius: var(--dcf-alias-radius-lg, 0.875rem);
        background: var(--dcf-alias-surface-elevated, Canvas);
      }
      .harness-ai-card__header {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: var(--dcf-alias-space-2, 0.5rem);
        flex-wrap: wrap;
      }
      .harness-ai-card__badges {
        display: inline-flex;
        align-items: center;
        gap: var(--dcf-alias-space-2, 0.5rem);
        flex-wrap: wrap;
      }
      .harness-ai-card__title {
        margin: 0;
        font-size: 1rem;
        font-weight: 650;
      }
      .harness-ai-card__id {
        color: var(--dcf-alias-text-tertiary, color-mix(in srgb, CanvasText 55%, Canvas));
        font-family: var(--dcf-alias-font-mono, ui-monospace, monospace);
        font-size: 0.75rem;
      }
      .harness-ai-card__description {
        margin: 0;
        color: var(--dcf-alias-text-secondary, color-mix(in srgb, CanvasText 78%, Canvas));
        font-size: 0.875rem;
      }
      .harness-ai-badge {
        padding: 0.0625rem 0.5rem;
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 12%, transparent));
        border-radius: 999px;
        font-size: 0.6875rem;
        font-weight: 650;
        text-transform: uppercase;
        letter-spacing: 0.04em;
      }
      .harness-ai-badge[data-state="healthy"],
      .harness-ai-badge--assigned {
        border-color: var(--dcf-alias-success-border, color-mix(in srgb, Highlight 45%, transparent));
        background: var(--dcf-alias-success-soft, color-mix(in srgb, Highlight 14%, transparent));
      }
      .harness-ai-badge[data-state="degraded"] {
        border-color: var(--dcf-alias-warning-border, color-mix(in srgb, CanvasText 24%, transparent));
        background: var(--dcf-alias-warning-soft, color-mix(in srgb, CanvasText 8%, transparent));
      }
      .harness-ai-badge[data-state="unavailable"] {
        border-color: var(--dcf-alias-danger-border, color-mix(in srgb, CanvasText 32%, transparent));
        background: var(--dcf-alias-danger-soft, color-mix(in srgb, CanvasText 10%, transparent));
      }
      .harness-ai-block {
        display: flex;
        flex-direction: column;
        gap: var(--dcf-alias-space-2, 0.5rem);
      }
      .harness-ai-block__title {
        margin: 0;
        color: var(--dcf-alias-text-tertiary, color-mix(in srgb, CanvasText 55%, Canvas));
        font-size: 0.75rem;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.04em;
      }
      .harness-ai-meta,
      .harness-ai-status {
        display: flex;
        flex-direction: column;
        gap: var(--dcf-alias-space-2, 0.5rem);
        margin: 0;
      }
      .harness-ai-meta__row,
      .harness-ai-status__row {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: var(--dcf-alias-space-3, 0.75rem);
        flex-wrap: wrap;
      }
      .harness-ai-meta__row > dt,
      .harness-ai-status__row > dt {
        color: var(--dcf-alias-text-tertiary, color-mix(in srgb, CanvasText 55%, Canvas));
        font-size: 0.75rem;
        text-transform: uppercase;
        letter-spacing: 0.04em;
      }
      .harness-ai-meta__row > dd,
      .harness-ai-status__row > dd {
        margin: 0;
        min-width: 0;
        text-align: right;
      }
      .harness-ai-status__row > dd {
        display: flex;
        flex-direction: column;
        align-items: flex-end;
        gap: var(--dcf-alias-space-1, 0.25rem);
      }
      .harness-ai-state {
        font-weight: 600;
      }
      .harness-ai-state[data-state="unavailable"],
      .harness-ai-state[data-state="missing"],
      .harness-ai-state[data-state="unknown"] {
        color: var(--dcf-alias-danger-text, color-mix(in srgb, CanvasText 82%, Canvas));
      }
      .harness-ai-state[data-state="degraded"] {
        color: var(--dcf-alias-warning-text, color-mix(in srgb, CanvasText 72%, Canvas));
      }
      .harness-ai-timestamp {
        color: var(--dcf-alias-text-tertiary, color-mix(in srgb, CanvasText 55%, Canvas));
        font-family: var(--dcf-alias-font-mono, ui-monospace, monospace);
        font-size: 0.6875rem;
      }
      .harness-ai-reasons {
        margin: 0;
        padding: 0;
        list-style: none;
        color: var(--dcf-alias-text-secondary, color-mix(in srgb, CanvasText 78%, Canvas));
        font-size: 0.75rem;
      }
      .harness-ai-reasons > li + li {
        margin-top: 0.125rem;
      }
      .harness-ai-chips {
        display: flex;
        flex-wrap: wrap;
        gap: var(--dcf-alias-space-1, 0.25rem);
        margin: 0;
        padding: 0;
        list-style: none;
      }
      .harness-ai-chip {
        padding: 0.125rem 0.5rem;
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 12%, transparent));
        border-radius: 999px;
        background: var(--dcf-alias-surface-layer-2, Canvas);
        font-family: var(--dcf-alias-font-mono, ui-monospace, monospace);
        font-size: 0.75rem;
      }
      .harness-ai-chip--missing {
        border-color: var(--dcf-alias-danger-border, color-mix(in srgb, CanvasText 32%, transparent));
        border-style: dashed;
      }
      .harness-ai-code {
        font-family: var(--dcf-alias-font-mono, ui-monospace, monospace);
        font-size: 0.8125rem;
        word-break: break-word;
      }
      .harness-ai-muted {
        margin: 0;
        color: var(--dcf-alias-text-tertiary, color-mix(in srgb, CanvasText 55%, Canvas));
        font-size: 0.8125rem;
      }
      .harness-ai-controls {
        display: flex;
        align-items: center;
        gap: var(--dcf-alias-space-2, 0.5rem);
        flex-wrap: wrap;
        border-top: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 12%, transparent));
        padding-top: var(--dcf-alias-space-2, 0.5rem);
      }
      .harness-ai-button {
        min-height: 2.25rem;
        padding: 0 var(--dcf-alias-space-3, 0.75rem);
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 12%, transparent));
        border-radius: var(--dcf-alias-radius-md, 0.625rem);
        background: var(--dcf-alias-brand-soft, color-mix(in srgb, Highlight 16%, transparent));
        color: var(--dcf-alias-brand-primary, CanvasText);
        font: inherit;
        font-weight: 600;
        cursor: pointer;
      }
      .harness-ai-button--quiet {
        background: transparent;
        color: var(--dcf-alias-text-secondary, color-mix(in srgb, CanvasText 78%, Canvas));
      }
      .harness-ai-button:hover:not(:disabled) {
        background: var(--dcf-alias-surface-interactive-hover, color-mix(in srgb, CanvasText 8%, transparent));
      }
      .harness-ai-button:focus-visible {
        outline: 2px solid var(--dcf-alias-border-focus, Highlight);
        outline-offset: 2px;
      }
      .harness-ai-button:disabled {
        cursor: not-allowed;
        opacity: 0.55;
      }
      .harness-ai-error {
        display: flex;
        flex-direction: column;
        gap: var(--dcf-alias-space-2, 0.5rem);
        padding: var(--dcf-alias-space-3, 0.75rem);
        border: 1px solid var(--dcf-alias-danger-border, color-mix(in srgb, CanvasText 32%, transparent));
        border-radius: var(--dcf-alias-radius-lg, 0.875rem);
        background: var(--dcf-alias-danger-soft, color-mix(in srgb, CanvasText 6%, Canvas));
      }
      .harness-ai-error__message {
        margin: 0;
        font-weight: 650;
      }
      .harness-ai-error__detail {
        margin: 0;
        color: var(--dcf-alias-text-secondary, color-mix(in srgb, CanvasText 78%, Canvas));
        font-size: 0.8125rem;
        word-break: break-word;
      }
      .harness-ai-empty {
        margin: 0;
        padding: var(--dcf-alias-space-4, 1rem);
        border: 1px dashed var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 12%, transparent));
        border-radius: var(--dcf-alias-radius-lg, 0.875rem);
        color: var(--dcf-alias-text-secondary, color-mix(in srgb, CanvasText 78%, Canvas));
      }
      .harness-ai-visually-hidden {
        position: absolute;
        width: 1px;
        height: 1px;
        padding: 0;
        margin: -1px;
        overflow: hidden;
        clip: rect(0, 0, 0, 0);
        white-space: nowrap;
        border: 0;
      }
      .harness-ai-flow {
        display: flex;
        flex-direction: column;
        gap: var(--dcf-alias-space-2, 0.5rem);
        padding: var(--dcf-alias-space-3, 0.75rem);
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 12%, transparent));
        border-radius: var(--dcf-alias-radius-lg, 0.875rem);
        background: var(--dcf-alias-surface-elevated, Canvas);
      }
      .harness-ai-flow__head {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: var(--dcf-alias-space-2, 0.5rem);
        flex-wrap: wrap;
      }
      .harness-ai-flow__title {
        margin: 0;
        font-size: 0.8125rem;
        font-weight: 650;
      }
      .harness-ai-flow__hint {
        color: var(--dcf-alias-text-tertiary, color-mix(in srgb, CanvasText 60%, Canvas));
        font-size: 0.6875rem;
      }
      .harness-ai-flow__steps {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 6px;
        margin: 0;
        padding: 0;
        list-style: none;
      }
      .harness-ai-flow__step {
        padding: 3px 10px;
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 12%, transparent));
        border-radius: 999px;
        background: var(--dcf-alias-surface-layer-2, color-mix(in srgb, CanvasText 6%, Canvas));
        font-size: 0.75rem;
      }
      .harness-ai-flow__step:not(:last-child)::after {
        content: "→";
        margin-left: 8px;
        color: var(--dcf-alias-text-tertiary, color-mix(in srgb, CanvasText 60%, Canvas));
      }
      .harness-ai-spec {
        display: flex;
        flex-direction: column;
        gap: 0.25rem;
        margin: 0;
      }
      .harness-ai-spec__row {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: var(--dcf-alias-space-2, 0.5rem);
        font-size: 0.8125rem;
      }
      .harness-ai-spec__row dt {
        color: var(--dcf-alias-text-secondary, color-mix(in srgb, CanvasText 78%, Canvas));
      }
      .harness-ai-spec__row dd {
        margin: 0;
        font-weight: 600;
        text-align: right;
      }
      .harness-ai-test {
        display: flex;
        flex-direction: column;
        gap: var(--dcf-alias-space-2, 0.5rem);
        padding: var(--dcf-alias-space-3, 0.75rem);
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 12%, transparent));
        border-radius: var(--dcf-alias-radius-lg, 0.875rem);
        background: var(--dcf-alias-surface-elevated, Canvas);
      }
      .harness-ai-test__head {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: var(--dcf-alias-space-2, 0.5rem);
        flex-wrap: wrap;
      }
      .harness-ai-test__title {
        margin: 0;
        font-size: 0.875rem;
        font-weight: 650;
      }
      .harness-ai-test__hint {
        color: var(--dcf-alias-text-tertiary, color-mix(in srgb, CanvasText 60%, Canvas));
        font-size: 0.6875rem;
      }
      .harness-ai-test__rows {
        display: flex;
        flex-direction: column;
        gap: var(--dcf-alias-space-2, 0.5rem);
        margin: 0;
        padding: 0;
        list-style: none;
      }
      .harness-ai-test__row {
        display: flex;
        align-items: center;
        gap: var(--dcf-alias-space-3, 0.75rem);
        flex-wrap: wrap;
        padding-top: var(--dcf-alias-space-2, 0.5rem);
        border-top: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 12%, transparent));
      }
      .harness-ai-test__row:first-child {
        border-top: 0;
        padding-top: 0;
      }
      .harness-ai-test__name {
        min-width: 7rem;
        font-weight: 600;
      }
      .harness-ai-test__checks {
        display: inline-flex;
        align-items: center;
        gap: var(--dcf-alias-space-2, 0.5rem);
        flex-wrap: wrap;
        flex: 1;
      }
      .harness-ai-test__check {
        display: inline-flex;
        align-items: center;
        gap: 0.25rem;
        padding: 0.0625rem 0.5rem;
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 12%, transparent));
        border-radius: 999px;
        font-size: 0.6875rem;
      }
      .harness-ai-test__check-label {
        color: var(--dcf-alias-text-secondary, color-mix(in srgb, CanvasText 78%, Canvas));
      }
      .harness-ai-test__check[data-state="pass"] .harness-ai-test__check-value {
        color: var(--dcf-alias-state-success-strong, #15803d);
      }
      .harness-ai-test__check[data-state="warn"] .harness-ai-test__check-value {
        color: var(--dcf-alias-state-warning-strong, #92400e);
      }
      .harness-ai-test__check[data-state="fail"] .harness-ai-test__check-value {
        color: var(--dcf-alias-state-danger-strong, #b91c1c);
      }
      .harness-ai-test__pill {
        padding: 0.0625rem 0.5rem;
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 12%, transparent));
        border-radius: 999px;
        font-size: 0.6875rem;
        font-weight: 650;
      }
      .harness-ai-test__pill[data-state="pass"] {
        background: var(--dcf-alias-state-success-soft, color-mix(in srgb, #15803d 14%, transparent));
        color: var(--dcf-alias-state-success-strong, #15803d);
      }
      .harness-ai-test__pill[data-state="warn"] {
        background: var(--dcf-alias-state-warning-soft, color-mix(in srgb, #92400e 14%, transparent));
        color: var(--dcf-alias-state-warning-strong, #92400e);
      }
      .harness-ai-test__pill[data-state="fail"] {
        background: var(--dcf-alias-state-danger-strong, #b91c1c);
        color: var(--dcf-alias-text-inverse, #fff);
      }
      .harness-ai-test__pill[data-state="pending"] {
        background: var(--dcf-alias-surface-layer-2, color-mix(in srgb, CanvasText 6%, Canvas));
        color: var(--dcf-alias-text-secondary, color-mix(in srgb, CanvasText 78%, Canvas));
      }
      @media (prefers-reduced-motion: reduce) {
        .harness-ai-button {
          transition: none;
        }
      }
    `,
  ],
})
export class HarnessRunnersPage {
  private readonly uid = `harness-runners-${nextRunnersId++}`;
  readonly headingId = `${this.uid}-title`;
  readonly testHeadingId = `${this.uid}-test-title`;

  /**
   * Ordered routing stages shown in the "How a run is routed" strip. Every
   * entry is a translation key resolved by the template.
   */
  protected readonly routingSteps = [
    "harness.ai.runners.routing.board",
    "harness.ai.runners.routing.agent",
    "harness.ai.runners.routing.runner",
    "harness.ai.runners.routing.model",
    "harness.ai.runners.routing.tools",
    "harness.ai.runners.routing.stream",
  ] as const;

  /** Contribution catalog whose agent-runner entries are rendered. */
  readonly catalog = input<HarnessContributionCatalogLike | null>(null);
  /** Additional raw agent-runner entries merged with the catalog. */
  readonly runners = input<readonly unknown[]>([]);
  /** Authoritative runner snapshot from `GET /runners`, including controls. */
  readonly snapshot = input<HarnessRunnerCatalogView | null>(null);
  /** True while the host is loading or refreshing the runner snapshot. */
  readonly loading = input<boolean>(false);
  /** Host-reported load/mutation failure to surface honestly. */
  readonly error = input<string | null>(null);
  /** The runner mutation currently in flight, if any. */
  readonly pending = input<HarnessRunnerPending | null>(null);

  /** Emits when the host should re-read the runner snapshot. */
  readonly refresh = output<void>();
  /** Emits the id of the runner the host should register. */
  readonly registerRunner = output<string>();
  /** Emits the requested assignment change for the host to persist. */
  readonly assignRunner = output<HarnessRunnerAssignmentIntent>();

  /** Normalized, deduplicated runners sorted for display. */
  readonly visibleRunners = computed<HarnessAgentRunner[]>(() =>
    collectAgentRunners(this.catalog(), this.runners()),
  );

  /** Rendered runner cards, preferring the authoritative snapshot. */
  readonly cards = computed<HarnessRunnerCard[]>(() => {
    const snapshot = this.snapshot();
    if (
      snapshot &&
      Array.isArray(snapshot.runners) &&
      snapshot.runners.length > 0
    ) {
      return snapshot.runners.map(fromRunnerView);
    }
    return this.visibleRunners().map(fromContribution);
  });

  /**
   * @description Readiness summary rows for the runner test card.
   * @summary Derives one row per interactive runner whose authoritative state is
   * available, combining the plugin, credential, registration, and health
   * signals already present in the snapshot. No latency or handshake result is
   * invented; only the durable status the backend exposes is reported.
   * @return {HarnessRunnerReadinessRow[]} the readiness rows, empty when no
   * interactive snapshot is available.
   */
  readonly readiness = computed<HarnessRunnerReadinessRow[]>(() => {
    const rows: HarnessRunnerReadinessRow[] = [];
    for (const card of this.cards()) {
      if (
        !card.interactive ||
        !card.health ||
        !card.auth ||
        !card.registration
      ) {
        continue;
      }
      const checks: HarnessRunnerReadinessCheck[] = [
        this.pluginCheck(card),
        this.authCheck(card),
        this.registrationCheck(card),
      ];
      const state = this.overallReadiness(card, checks);
      rows.push({
        id: card.id,
        label: card.label,
        state,
        stateKey: `harness.ai.runners.test.state.${state}`,
        checks,
      });
    }
    return rows;
  });

  /**
   * @description Spec rows rendered for a runner card.
   * @summary Maps the runner's declared capabilities onto an at-a-glance
   * specification (execution mode, streaming, resume, tools). Values are
   * derived from the contribution's own capability list, never fabricated.
   * @param {HarnessRunnerCard} card - the runner card to describe.
   * @return {HarnessRunnerSpecRow[]} the label/value translation-key pairs.
   */
  specRows(card: HarnessRunnerCard): HarnessRunnerSpecRow[] {
    const has = (capability: string): boolean =>
      card.capabilities.includes(capability);
    const yesNo = (value: boolean): string =>
      `harness.ai.runners.spec.${value ? "yes" : "no"}`;
    return [
      {
        key: "mode",
        labelKey: "harness.ai.runners.spec.mode",
        valueKey: `harness.ai.runners.spec.${
          has("cli") ? "modeCli" : "modeNative"
        }`,
      },
      {
        key: "streaming",
        labelKey: "harness.ai.runners.spec.streaming",
        valueKey: yesNo(has("streaming")),
      },
      {
        key: "resume",
        labelKey: "harness.ai.runners.spec.resume",
        valueKey: yesNo(has("resume")),
      },
      {
        key: "tools",
        labelKey: "harness.ai.runners.spec.tools",
        valueKey: yesNo(has("tools")),
      },
    ];
  }

  private pluginCheck(card: HarnessRunnerCard): HarnessRunnerReadinessCheck {
    const plugin = card.plugin;
    if (!plugin) {
      return {
        key: "plugin",
        labelKey: "harness.ai.runners.test.check.plugin",
        valueKey: "harness.ai.runners.test.value.pluginUnknown",
        state: "warn",
      };
    }
    if (!plugin.installed) {
      return {
        key: "plugin",
        labelKey: "harness.ai.runners.test.check.plugin",
        valueKey: "harness.ai.runners.test.value.pluginMissing",
        state: "fail",
      };
    }
    if (!plugin.enabled) {
      return {
        key: "plugin",
        labelKey: "harness.ai.runners.test.check.plugin",
        valueKey: "harness.ai.runners.test.value.pluginDisabled",
        state: "fail",
      };
    }
    return {
      key: "plugin",
      labelKey: "harness.ai.runners.test.check.plugin",
      valueKey: "harness.ai.runners.test.value.pluginEnabled",
      state: "pass",
    };
  }

  private authCheck(card: HarnessRunnerCard): HarnessRunnerReadinessCheck {
    const state = card.auth?.state ?? "unknown";
    const base = {
      key: "auth",
      labelKey: "harness.ai.runners.test.check.auth",
    } as const;
    if (state === "authenticated" || state === "not-required") {
      return {
        ...base,
        valueKey: "harness.ai.runners.test.value.authReady",
        state: "pass",
      };
    }
    if (state === "missing") {
      return {
        ...base,
        valueKey: "harness.ai.runners.test.value.authMissing",
        state: "fail",
      };
    }
    return {
      ...base,
      valueKey: "harness.ai.runners.test.value.authUnknown",
      state: "warn",
    };
  }

  private registrationCheck(
    card: HarnessRunnerCard
  ): HarnessRunnerReadinessCheck {
    const registered = card.registration?.registered ?? false;
    return {
      key: "registration",
      labelKey: "harness.ai.runners.test.check.registration",
      valueKey: registered
        ? "harness.ai.runners.test.value.registered"
        : "harness.ai.runners.test.value.notRegistered",
      state: registered ? "pass" : "pending",
    };
  }

  private overallReadiness(
    card: HarnessRunnerCard,
    checks: readonly HarnessRunnerReadinessCheck[]
  ): HarnessRunnerReadinessState {
    if (card.health?.state === "unavailable") return "fail";
    if (checks.some((check) => check.state === "fail")) return "fail";
    if (card.health?.state === "degraded") return "warn";
    if (checks.some((check) => check.state === "warn")) return "warn";
    if (checks.some((check) => check.state === "pending")) return "pending";
    return "pass";
  }

  /**
   * @description Build a stable DOM id for a runner card heading.
   * @param {number} index - the runner's index in the rendered list.
   * @returns {string} the heading element id.
   */
  runnerHeadingId(index: number): string {
    return `${this.uid}-runner-${index}`;
  }

  showRefresh(): boolean {
    return this.snapshot() !== null || this.error() !== null || this.loading();
  }

  isPending(runnerId: string): boolean {
    return this.pending()?.runnerId === runnerId;
  }

  isMissingCredential(key: string, missing: readonly string[]): boolean {
    return missing.includes(key);
  }

  healthStateLabel(state: HarnessRunnerHealthState): string {
    return `harness.ai.runners.healthState.${state}`;
  }

  authStateLabel(state: HarnessRunnerAuthState): string {
    const key = state === "not-required" ? "notRequired" : state;
    return `harness.ai.runners.authState.${key}`;
  }

  registerDisabled(card: HarnessRunnerCard): boolean {
    const registration = card.registration;
    const health = card.health;
    const auth = card.auth;
    if (!card.interactive || !registration || !health || !auth) return true;
    if (this.pending() !== null) return true;
    if (registration.registered) return true;
    if (health.state === "unavailable") return true;
    return auth.state === "missing" || auth.state === "unknown";
  }

  assignDisabled(card: HarnessRunnerCard): boolean {
    const assignment = card.assignment;
    const registration = card.registration;
    const health = card.health;
    if (!card.interactive || !assignment || !registration || !health) {
      return true;
    }
    if (this.pending() !== null) return true;
    if (assignment.assigned) return false;
    return !registration.registered || health.state === "unavailable";
  }

  registerLabel(card: HarnessRunnerCard): string {
    if (this.isPendingAction(card.id, "register")) {
      return "harness.ai.runners.registering";
    }
    return card.registration?.registered
      ? "harness.ai.runners.registered"
      : "harness.ai.runners.register";
  }

  assignLabel(card: HarnessRunnerCard): string {
    if (card.assignment?.assigned) {
      return this.isPendingAction(card.id, "unassign")
        ? "harness.ai.runners.unassigning"
        : "harness.ai.runners.unassign";
    }
    return this.isPendingAction(card.id, "assign")
      ? "harness.ai.runners.assigning"
      : "harness.ai.runners.assign";
  }

  requestRefresh(): void {
    this.refresh.emit();
  }

  requestRegister(runnerId: string): void {
    if (this.pending() !== null) return;
    this.registerRunner.emit(runnerId);
  }

  requestAssign(card: HarnessRunnerCard): void {
    if (this.pending() !== null) return;
    const assignment = card.assignment;
    if (!assignment) return;
    this.assignRunner.emit({ id: card.id, assigned: !assignment.assigned });
  }

  private isPendingAction(
    runnerId: string,
    action: HarnessRunnerPending["action"],
  ): boolean {
    const pending = this.pending();
    return pending?.runnerId === runnerId && pending.action === action;
  }
}

export { HarnessRunnersPage as HarnessRunnersComponent };
