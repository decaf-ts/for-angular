import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DcfTranslatePipe } from '@decaf-ts/for-angular';
import { HarnessUiApi } from '../api/harness-api.service';
import { HarnessScopedCredentialsComponent } from '../projects/harness-scoped-credentials/harness-scoped-credentials.component';
import { HarnessScopedIntegrationsComponent } from '../projects/harness-scoped-integrations/harness-scoped-integrations.component';
import type { ProjectView, WorkspaceView } from '../api/types';

type ProviderKind = 'ticketing' | 'code' | 'notify';
type ConnectionState = 'connected' | 'notConnected';
type SyncDirection = 'twoWay' | 'pull' | 'push';

interface IntegrationProvider {
  readonly id: string;
  readonly nameKey: string;
  readonly kind: ProviderKind;
  readonly glyph: string;
  readonly state: ConnectionState;
  readonly detailKey: string;
}

interface StatusMappingRow {
  readonly id: string;
  readonly externalKey: string;
  readonly columnKey: string;
  readonly actionKey: string;
  readonly actionTone: 'none' | 'run' | 'pause' | 'archive' | 'stop';
}

interface FieldMappingRow {
  readonly id: string;
  readonly taskKey: string;
  readonly external: string;
}

interface SyncEventRow {
  readonly id: string;
  readonly directionKey: string;
  readonly tone: 'pull' | 'push' | 'skip';
  readonly messageKey: string;
  readonly whenKey: string;
}

const PROVIDERS: readonly IntegrationProvider[] = [
  {
    id: 'jira',
    nameKey: 'harness.integrations.provider.jira',
    kind: 'ticketing',
    glyph: 'J',
    state: 'connected',
    detailKey: 'harness.integrations.provider.jiraSite',
  },
  {
    id: 'linear',
    nameKey: 'harness.integrations.provider.linear',
    kind: 'ticketing',
    glyph: 'L',
    state: 'notConnected',
    detailKey: 'harness.integrations.provider.notConnected',
  },
  {
    id: 'zendesk',
    nameKey: 'harness.integrations.provider.zendesk',
    kind: 'ticketing',
    glyph: 'Z',
    state: 'notConnected',
    detailKey: 'harness.integrations.provider.notConnected',
  },
  {
    id: 'github',
    nameKey: 'harness.integrations.provider.github',
    kind: 'code',
    glyph: 'GH',
    state: 'connected',
    detailKey: 'harness.integrations.provider.githubRepo',
  },
  {
    id: 'gitlab',
    nameKey: 'harness.integrations.provider.gitlab',
    kind: 'code',
    glyph: 'GL',
    state: 'notConnected',
    detailKey: 'harness.integrations.provider.notConnected',
  },
  {
    id: 'slack',
    nameKey: 'harness.integrations.provider.slack',
    kind: 'notify',
    glyph: 'S',
    state: 'connected',
    detailKey: 'harness.integrations.provider.slackChannel',
  },
];

const STATUS_MAPPINGS: readonly StatusMappingRow[] = [
  {
    id: 'to-do',
    externalKey: 'harness.integrations.status.toDo',
    columnKey: 'harness.integrations.column.intake',
    actionKey: 'harness.integrations.action.none',
    actionTone: 'none',
  },
  {
    id: 'in-progress',
    externalKey: 'harness.integrations.status.inProgress',
    columnKey: 'harness.integrations.column.inProgress',
    actionKey: 'harness.integrations.action.run',
    actionTone: 'run',
  },
  {
    id: 'in-review',
    externalKey: 'harness.integrations.status.inReview',
    columnKey: 'harness.integrations.column.review',
    actionKey: 'harness.integrations.action.pause',
    actionTone: 'pause',
  },
  {
    id: 'done',
    externalKey: 'harness.integrations.status.done',
    columnKey: 'harness.integrations.column.done',
    actionKey: 'harness.integrations.action.archive',
    actionTone: 'archive',
  },
  {
    id: 'blocked',
    externalKey: 'harness.integrations.status.blocked',
    columnKey: 'harness.integrations.column.blocked',
    actionKey: 'harness.integrations.action.stop',
    actionTone: 'stop',
  },
];

const FIELD_MAPPINGS: readonly FieldMappingRow[] = [
  { id: 'title', taskKey: 'harness.integrations.field.title', external: 'fields.summary' },
  { id: 'description', taskKey: 'harness.integrations.field.description', external: 'fields.description' },
  { id: 'priority', taskKey: 'harness.integrations.field.priority', external: 'fields.priority.name' },
  { id: 'externalId', taskKey: 'harness.integrations.field.externalId', external: 'key' },
  { id: 'labels', taskKey: 'harness.integrations.field.labels', external: 'fields.labels[]' },
];

const RECENT_SYNC: readonly SyncEventRow[] = [
  {
    id: 'pull-1',
    directionKey: 'harness.integrations.sync.pull',
    tone: 'pull',
    messageKey: 'harness.integrations.sync.pullRow',
    whenKey: 'harness.integrations.sync.minutes2',
  },
  {
    id: 'push-1',
    directionKey: 'harness.integrations.sync.push',
    tone: 'push',
    messageKey: 'harness.integrations.sync.pushRow',
    whenKey: 'harness.integrations.sync.minutes6',
  },
  {
    id: 'skip-1',
    directionKey: 'harness.integrations.sync.skip',
    tone: 'skip',
    messageKey: 'harness.integrations.sync.skipRow',
    whenKey: 'harness.integrations.sync.minutes18',
  },
];

/**
 * @description Harness integrations page (`ngx-decaf-harness-integrations-page`).
 * @summary Provider list (ticketing, code, notify) plus a configuration pane
 * for the selected provider: connection, sync rules, status mapping, field
 * mapping, and recent sync. The surface is plugin-gated by the extensions
 * marketplace and the ticketing board-source plugins so it only appears while a
 * capability that can back it is enabled. Draft edits stay local to the pane;
 * secret values are never rendered.
 * @class HarnessIntegrationsPage
 * @category Harness UI
 */
@Component({
  selector: 'ngx-decaf-harness-integrations-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DcfTranslatePipe, HarnessScopedCredentialsComponent, HarnessScopedIntegrationsComponent],
  host: { class: 'harness-integrations' },
  template: `
    <section class="integrations" data-testid="integrations-page">
      <aside class="integrations__list" [attr.aria-label]="'harness.integrations.listLabel' | translate">
        <div class="integrations__list-head">
          <h1 class="integrations__list-title">{{ 'harness.integrations.title' | translate }}</h1>
          <input
            class="integrations__search"
            type="search"
            data-testid="integrations-search"
            [attr.placeholder]="'harness.integrations.search' | translate"
            [attr.aria-label]="'harness.integrations.search' | translate"
          />
        </div>
        @for (group of groups(); track group.kind) {
          <div class="integrations__group" data-testid="integrations-group" [attr.data-group]="group.kind">
            <div class="integrations__group-title">{{ group.labelKey | translate }}</div>
            @for (provider of group.providers; track provider.id) {
              <button
                type="button"
                class="integrations__item"
                [class.is-active]="provider.id === selectedId()"
                [attr.data-testid]="'integration-' + provider.id"
                [attr.aria-pressed]="provider.id === selectedId()"
                (click)="select(provider.id)"
              >
                <span class="integrations__logo" aria-hidden="true">{{ provider.glyph }}</span>
                <span class="integrations__item-text">
                  <span class="integrations__item-name">{{ provider.nameKey | translate }}</span>
                  <span class="integrations__item-meta">{{ provider.detailKey | translate }}</span>
                </span>
                <span
                  class="integrations__pill"
                  [class.is-on]="provider.state === 'connected'"
                  [attr.data-state]="provider.state"
                >
                  {{
                    (provider.state === 'connected'
                      ? 'harness.integrations.state.on'
                      : 'harness.integrations.state.off'
                    ) | translate
                  }}
                </span>
              </button>
            }
          </div>
        }
      </aside>

      <div class="integrations__main" data-testid="integration-detail" [attr.data-provider]="selected().id">
        <header class="integrations__topbar">
          <span class="integrations__logo integrations__logo--sm" aria-hidden="true">{{ selected().glyph }}</span>
          <h2 class="integrations__name">{{ selected().nameKey | translate }}</h2>
          <span
            class="integrations__pill"
            [class.is-on]="selected().state === 'connected'"
            [attr.data-state]="selected().state"
          >
            {{
              (selected().state === 'connected'
                ? 'harness.integrations.connected'
                : 'harness.integrations.notConnected'
              ) | translate
            }}
          </span>
          <div class="integrations__spacer"></div>
          <span class="integrations__chip">{{ 'harness.integrations.lastSync' | translate }}</span>
          <button type="button" class="integrations__btn" data-testid="integration-test-connection">
            {{ 'harness.integrations.testConnection' | translate }}
          </button>
          <button type="button" class="integrations__btn integrations__btn--primary" data-testid="integration-save">
            {{ 'harness.integrations.save' | translate }}
          </button>
        </header>

        <div class="integrations__content">
          <section class="integrations__bindings" data-testid="integration-bindings">
            <header class="integrations__bindings-head">
              <div>
                <h3 class="integrations__bindings-title">
                  {{ 'harness.integrations.bindings.title' | translate }}
                </h3>
                <p class="integrations__bindings-subtitle">
                  {{ 'harness.integrations.bindings.subtitle' | translate }}
                </p>
              </div>
              <div
                class="integrations__seg"
                role="group"
                [attr.aria-label]="'harness.integrations.bindings.scope' | translate"
              >
                <button
                  type="button"
                  class="integrations__seg-item"
                  data-testid="integration-bindings-scope-project"
                  [class.is-active]="bindingScope() === 'project'"
                  (click)="setBindingScope('project')"
                >
                  {{ 'harness.integrations.bindings.scopeProject' | translate }}
                </button>
                <button
                  type="button"
                  class="integrations__seg-item"
                  data-testid="integration-bindings-scope-workspace"
                  [class.is-active]="bindingScope() === 'workspace'"
                  (click)="setBindingScope('workspace')"
                >
                  {{ 'harness.integrations.bindings.scopeWorkspace' | translate }}
                </button>
              </div>
            </header>

            @if (bindingScope() === 'project') {
              <label class="integrations__field" for="integration-bindings-project">
                <span class="integrations__label">{{ 'harness.integrations.bindings.project' | translate }}</span>
                <select
                  id="integration-bindings-project"
                  class="integrations__input"
                  data-testid="integration-bindings-project-select"
                  [value]="selectedProjectId() ?? ''"
                  (change)="selectProject($event)"
                >
                  @for (project of projects(); track project.id) {
                    <option [value]="project.id" [selected]="project.id === selectedProjectId()">
                      {{ project.name }} ({{ project.key }})
                    </option>
                  }
                </select>
              </label>
              @if (selectedProjectId()) {
                <ngx-decaf-harness-scoped-credentials
                  scopeKind="project"
                  [scopeId]="selectedProjectId()"
                  [workspaceId]="selectedProjectWorkspaceId()"
                ></ngx-decaf-harness-scoped-credentials>
                <ngx-decaf-harness-scoped-integrations
                  scopeKind="project"
                  [scopeId]="selectedProjectId()"
                  [workspaceId]="selectedProjectWorkspaceId()"
                ></ngx-decaf-harness-scoped-integrations>
              }
            } @else {
              <label class="integrations__field" for="integration-bindings-workspace">
                <span class="integrations__label">{{ 'harness.integrations.bindings.workspace' | translate }}</span>
                <select
                  id="integration-bindings-workspace"
                  class="integrations__input"
                  data-testid="integration-bindings-workspace-select"
                  [value]="selectedWorkspaceId() ?? ''"
                  (change)="selectWorkspace($event)"
                >
                  @for (workspace of workspaces(); track workspace.workspaceId) {
                    <option
                      [value]="workspace.workspaceId"
                      [selected]="workspace.workspaceId === selectedWorkspaceId()"
                    >
                      {{ workspace.title }}
                    </option>
                  }
                </select>
              </label>
              @if (selectedWorkspaceId()) {
                <ngx-decaf-harness-scoped-credentials
                  scopeKind="workspace"
                  [scopeId]="selectedWorkspaceId()"
                ></ngx-decaf-harness-scoped-credentials>
                <ngx-decaf-harness-scoped-integrations
                  scopeKind="workspace"
                  [scopeId]="selectedWorkspaceId()"
                ></ngx-decaf-harness-scoped-integrations>
              }
            }
          </section>

          <div class="integrations__cols">
            <section class="integrations__card" data-testid="integration-connection">
              <header class="integrations__card-head">
                <h3 class="integrations__card-title">{{ 'harness.integrations.connection.title' | translate }}</h3>
                <span class="integrations__health"
                  ><span class="integrations__dot is-on"></span
                  >{{ 'harness.integrations.health.healthy' | translate }}</span
                >
              </header>
              <div class="integrations__card-body">
                <label class="integrations__field">
                  <span class="integrations__label">{{ 'harness.integrations.connection.siteUrl' | translate }}</span>
                  <input
                    class="integrations__input is-mono"
                    type="text"
                    data-testid="integration-site-url"
                    [value]="drafts().siteUrl"
                    (input)="onSiteUrl($event)"
                  />
                </label>
                <label class="integrations__field">
                  <span class="integrations__label">{{ 'harness.integrations.connection.account' | translate }}</span>
                  <input
                    class="integrations__input"
                    type="email"
                    data-testid="integration-account"
                    [value]="drafts().account"
                    (input)="onAccount($event)"
                  />
                </label>
                <div class="integrations__field">
                  <span class="integrations__label">{{ 'harness.integrations.connection.token' | translate }}</span>
                  <div class="integrations__token">
                    <span class="integrations__input is-mono" data-testid="integration-token-masked"
                      >••••••••••••9f2a</span
                    >
                    <button
                      type="button"
                      class="integrations__btn integrations__btn--sm"
                      data-testid="integration-token-replace"
                    >
                      {{ 'harness.integrations.connection.replace' | translate }}
                    </button>
                  </div>
                  <p class="integrations__help">{{ 'harness.integrations.connection.tokenHelp' | translate }}</p>
                </div>
                <div class="integrations__row">
                  <span class="integrations__label">{{ 'harness.integrations.connection.scope' | translate }}</span>
                  <div
                    class="integrations__seg"
                    role="group"
                    [attr.aria-label]="'harness.integrations.connection.scope' | translate"
                  >
                    <button
                      type="button"
                      class="integrations__seg-item"
                      [class.is-active]="drafts().scope === 'user'"
                      data-testid="integration-scope-user"
                      (click)="setScope('user')"
                    >
                      {{ 'harness.integrations.connection.scopeUser' | translate }}
                    </button>
                    <button
                      type="button"
                      class="integrations__seg-item"
                      [class.is-active]="drafts().scope === 'project'"
                      data-testid="integration-scope-project"
                      (click)="setScope('project')"
                    >
                      {{ 'harness.integrations.connection.scopeProject' | translate }}
                    </button>
                  </div>
                </div>
              </div>
            </section>

            <section class="integrations__card" data-testid="integration-sync">
              <header class="integrations__card-head">
                <h3 class="integrations__card-title">{{ 'harness.integrations.sync.title' | translate }}</h3>
              </header>
              <div class="integrations__card-body">
                <label class="integrations__field">
                  <span class="integrations__label">{{ 'harness.integrations.sync.projectKeys' | translate }}</span>
                  <input
                    class="integrations__input is-mono"
                    type="text"
                    data-testid="integration-project-keys"
                    [value]="drafts().projectKeys"
                    (input)="onProjectKeys($event)"
                  />
                </label>
                <label class="integrations__field">
                  <span class="integrations__label">{{ 'harness.integrations.sync.jql' | translate }}</span>
                  <input
                    class="integrations__input is-mono"
                    type="text"
                    data-testid="integration-jql"
                    [value]="drafts().jql"
                    (input)="onJql($event)"
                  />
                </label>
                <div class="integrations__field">
                  <span class="integrations__label">{{ 'harness.integrations.sync.direction' | translate }}</span>
                  <div
                    class="integrations__seg"
                    role="group"
                    [attr.aria-label]="'harness.integrations.sync.direction' | translate"
                  >
                    <button
                      type="button"
                      class="integrations__seg-item"
                      [class.is-active]="drafts().direction === 'twoWay'"
                      data-testid="integration-direction-two-way"
                      (click)="setDirection('twoWay')"
                    >
                      {{ 'harness.integrations.sync.twoWay' | translate }}
                    </button>
                    <button
                      type="button"
                      class="integrations__seg-item"
                      [class.is-active]="drafts().direction === 'pull'"
                      data-testid="integration-direction-pull"
                      (click)="setDirection('pull')"
                    >
                      {{ 'harness.integrations.sync.pullOnly' | translate }}
                    </button>
                    <button
                      type="button"
                      class="integrations__seg-item"
                      [class.is-active]="drafts().direction === 'push'"
                      data-testid="integration-direction-push"
                      (click)="setDirection('push')"
                    >
                      {{ 'harness.integrations.sync.pushOnly' | translate }}
                    </button>
                  </div>
                </div>
                @for (rule of syncRules; track rule.id) {
                  <div class="integrations__rowline">
                    <span class="integrations__rowline-text">
                      <span class="integrations__rowline-label">{{ rule.labelKey | translate }}</span>
                      <span class="integrations__rowline-desc">{{ rule.descKey | translate }}</span>
                    </span>
                    <button
                      type="button"
                      class="integrations__switch"
                      role="switch"
                      [attr.aria-checked]="isRuleOn(rule.id)"
                      [attr.aria-label]="rule.labelKey | translate"
                      [class.is-on]="isRuleOn(rule.id)"
                      [attr.data-testid]="'integration-rule-' + rule.id"
                      (click)="toggleRule(rule.id)"
                    >
                      <span class="integrations__switch-knob"></span>
                    </button>
                  </div>
                }
              </div>
            </section>
          </div>

          <div class="integrations__cols">
            <section class="integrations__card" data-testid="integration-status-mapping">
              <header class="integrations__card-head">
                <h3 class="integrations__card-title">{{ 'harness.integrations.statusMap.title' | translate }}</h3>
                <span class="integrations__muted">{{ 'harness.integrations.statusMap.subtitle' | translate }}</span>
              </header>
              <table class="integrations__table">
                <thead>
                  <tr>
                    <th scope="col">{{ 'harness.integrations.statusMap.external' | translate }}</th>
                    <th scope="col">{{ 'harness.integrations.statusMap.column' | translate }}</th>
                    <th scope="col">{{ 'harness.integrations.statusMap.action' | translate }}</th>
                  </tr>
                </thead>
                <tbody>
                  @for (row of statusMappings; track row.id) {
                    <tr [attr.data-testid]="'integration-status-row-' + row.id">
                      <td>{{ row.externalKey | translate }}</td>
                      <td>{{ row.columnKey | translate }}</td>
                      <td>
                        <span class="integrations__pill" [attr.data-tone]="row.actionTone">{{
                          row.actionKey | translate
                        }}</span>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </section>

            <section class="integrations__card" data-testid="integration-field-mapping">
              <header class="integrations__card-head">
                <h3 class="integrations__card-title">{{ 'harness.integrations.fieldMap.title' | translate }}</h3>
                <span class="integrations__muted">{{ 'harness.integrations.fieldMap.subtitle' | translate }}</span>
              </header>
              <table class="integrations__table">
                <thead>
                  <tr>
                    <th scope="col">{{ 'harness.integrations.fieldMap.taskField' | translate }}</th>
                    <th scope="col">{{ 'harness.integrations.fieldMap.externalField' | translate }}</th>
                  </tr>
                </thead>
                <tbody>
                  @for (row of fieldMappings; track row.id) {
                    <tr [attr.data-testid]="'integration-field-row-' + row.id">
                      <td>{{ row.taskKey | translate }}</td>
                      <td>
                        <span class="integrations__input integrations__input--inline is-mono">{{ row.external }}</span>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </section>
          </div>

          <section class="integrations__card" data-testid="integration-recent-sync">
            <header class="integrations__card-head">
              <h3 class="integrations__card-title">{{ 'harness.integrations.recent.title' | translate }}</h3>
              <div class="integrations__spacer"></div>
              <button type="button" class="integrations__btn integrations__btn--sm" data-testid="integration-open-log">
                {{ 'harness.integrations.recent.openLog' | translate }}
              </button>
            </header>
            <ul class="integrations__sync" role="list">
              @for (row of recentSync; track row.id) {
                <li class="integrations__sync-row" [attr.data-testid]="'integration-sync-' + row.id">
                  <span class="integrations__pill" [attr.data-tone]="row.tone">{{ row.directionKey | translate }}</span>
                  <span class="integrations__sync-message">{{ row.messageKey | translate }}</span>
                  <span class="integrations__sync-when">{{ row.whenKey | translate }}</span>
                </li>
              }
            </ul>
          </section>
        </div>
      </div>
    </section>
  `,
  styles: [
    `
      :host {
        display: block;
        height: 100%;
        min-height: 0;
        color: var(--dcf-alias-text-primary, CanvasText);
      }
      .integrations {
        display: flex;
        height: 100%;
        min-height: 0;
        background: var(--dcf-alias-surface-canvas, Canvas);
      }
      .integrations__list {
        width: 272px;
        flex: none;
        display: flex;
        flex-direction: column;
        overflow-y: auto;
        border-inline-end: 1px solid var(--dcf-alias-border-default, transparent);
        background: var(--dcf-alias-surface-canvas, Canvas);
      }
      .integrations__list-head {
        padding: 14px 14px 10px;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .integrations__list-title {
        margin: 0;
        font-size: 15px;
        font-weight: 700;
      }
      .integrations__search {
        height: 32px;
        padding: 0 10px;
        border: 1px solid var(--dcf-alias-border-default, transparent);
        border-radius: var(--dcf-alias-radius-md, 9px);
        background: var(--dcf-alias-surface-canvas, Canvas);
        color: inherit;
        font: inherit;
        font-size: 12px;
      }
      .integrations__search:focus {
        border-color: var(--dcf-color-primary);
        box-shadow: 0 0 0 3px color-mix(in srgb, var(--dcf-color-primary) 20%, transparent);
        outline: 2px solid transparent;
      }
      :host-context(.dcf-palette-dark) .integrations__search:focus {
        border-color: color-mix(in oklch, var(--dcf-color-primary) 50%, white);
      }
      .integrations__group {
        padding: 6px 8px;
      }
      .integrations__group-title {
        padding: 6px 6px 4px;
        font-size: 10.5px;
        font-weight: 700;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        color: var(--dcf-alias-text-tertiary, GrayText);
      }
      .integrations__item {
        width: 100%;
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 9px 10px;
        border: 1px solid transparent;
        border-radius: var(--dcf-alias-radius-md, 9px);
        background: transparent;
        color: inherit;
        font: inherit;
        text-align: start;
        cursor: pointer;
      }
      .integrations__item.is-active {
        background: var(--dcf-alias-brand-soft, Highlight);
      }
      .integrations__item:focus-visible,
      .integrations__btn:focus-visible,
      .integrations__seg-item:focus-visible,
      .integrations__switch:focus-visible {
        outline: 2px solid var(--dcf-alias-border-focus, Highlight);
        outline-offset: 2px;
      }
      .integrations__logo {
        width: 30px;
        height: 30px;
        border-radius: var(--dcf-alias-radius-sm, 8px);
        display: grid;
        place-items: center;
        font-size: 12px;
        font-weight: 800;
        color: var(--dcf-alias-text-on-brand, #fff);
        background: var(--dcf-alias-brand-accent, Highlight);
        flex: none;
      }
      .integrations__logo--sm {
        width: 24px;
        height: 24px;
        font-size: 11px;
      }
      .integrations__item-text {
        display: flex;
        flex-direction: column;
        gap: 1px;
        flex: 1;
        min-width: 0;
      }
      .integrations__item-name {
        font-size: 12.5px;
        font-weight: 650;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .integrations__item-meta {
        font-size: 10.5px;
        color: var(--dcf-alias-text-tertiary, GrayText);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .integrations__pill {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        height: 20px;
        padding: 0 8px;
        border-radius: 999px;
        background: var(--dcf-alias-surface-layer-2, GrayText);
        color: var(--dcf-alias-text-secondary, GrayText);
        font-size: 11px;
        font-weight: 600;
        white-space: nowrap;
      }
      .integrations__item .integrations__pill {
        margin-inline-start: auto;
      }
      .integrations__pill.is-on {
        background: var(--dcf-alias-state-success-soft, transparent);
        color: var(--dcf-alias-state-success, LinkText);
      }
      .integrations__pill[data-tone='run'] {
        background: var(--dcf-alias-brand-soft, transparent);
        color: var(--dcf-alias-brand-accent, Highlight);
      }
      .integrations__pill[data-tone='pause'] {
        background: var(--dcf-alias-state-warning-soft, transparent);
        color: var(--dcf-alias-state-warning, Mark);
      }
      .integrations__pill[data-tone='archive'] {
        background: var(--dcf-alias-state-success-soft, transparent);
        color: var(--dcf-alias-state-success, LinkText);
      }
      .integrations__pill[data-tone='stop'] {
        background: var(--dcf-alias-state-danger-soft, transparent);
        color: var(--dcf-alias-state-danger, ActiveText);
      }
      .integrations__main {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
        background: var(--dcf-alias-surface-layer-1, Canvas);
        overflow: hidden;
        overflow-x: auto;
      }
      .integrations__topbar {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 10px;
        padding: 10px 16px;
        border-block-end: 1px solid var(--dcf-alias-border-default, transparent);
        background: var(--dcf-alias-surface-canvas, Canvas);
        flex: none;
      }
      .integrations__name {
        margin: 0;
        font-size: 15px;
        font-weight: 700;
      }
      .integrations__spacer {
        flex: 1;
      }
      .integrations__chip {
        display: inline-flex;
        align-items: center;
        height: 26px;
        padding: 0 9px;
        border: 1px solid var(--dcf-alias-border-default, transparent);
        border-radius: var(--dcf-alias-radius-sm, 7px);
        font-size: 11.5px;
        color: var(--dcf-alias-text-secondary, GrayText);
      }
      .integrations__btn {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        height: 30px;
        padding: 0 12px;
        border: 1px solid var(--dcf-alias-border-default, transparent);
        border-radius: var(--dcf-alias-radius-sm, 8px);
        background: var(--dcf-alias-surface-canvas, Canvas);
        color: inherit;
        font: inherit;
        font-size: 12px;
        font-weight: 600;
        cursor: pointer;
      }
      .integrations__btn--primary {
        background: var(--dcf-alias-brand-accent, Highlight);
        border-color: var(--dcf-alias-brand-accent, Highlight);
        color: var(--dcf-alias-text-on-brand, #fff);
      }
      .integrations__btn--sm {
        height: 26px;
        padding: 0 9px;
        font-size: 11px;
      }
      .integrations__content {
        flex: 1;
        min-height: 0;
        overflow-y: auto;
        padding: 16px;
        display: flex;
        flex-direction: column;
        gap: 14px;
      }
      .integrations__bindings {
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      .integrations__bindings-head {
        display: flex;
        flex-wrap: wrap;
        align-items: flex-start;
        justify-content: space-between;
        gap: 10px;
      }
      .integrations__bindings-title {
        margin: 0;
        font-size: 13px;
        font-weight: 700;
      }
      .integrations__bindings-subtitle {
        margin: 2px 0 0;
        font-size: 11px;
        color: var(--dcf-alias-text-secondary, GrayText);
      }
      .integrations__cols {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 14px;
      }
      .integrations__card {
        background: var(--dcf-alias-surface-canvas, Canvas);
        border: 1px solid var(--dcf-alias-border-default, transparent);
        border-radius: var(--dcf-alias-radius-lg, 12px);
        overflow: hidden;
      }
      .integrations__card-head {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 10px 12px;
        border-block-end: 1px solid var(--dcf-alias-border-default, transparent);
      }
      .integrations__card-title {
        margin: 0;
        font-size: 12.5px;
        font-weight: 700;
      }
      .integrations__muted {
        margin-inline-start: auto;
        font-size: 11px;
        color: var(--dcf-alias-text-tertiary, GrayText);
      }
      .integrations__health {
        margin-inline-start: auto;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        font-size: 11.5px;
        color: var(--dcf-alias-state-success, LinkText);
      }
      .integrations__dot {
        width: 7px;
        height: 7px;
        border-radius: 50%;
        background: var(--dcf-alias-state-success, LinkText);
      }
      .integrations__card-body {
        padding: 12px;
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .integrations__field {
        display: flex;
        flex-direction: column;
        gap: 5px;
      }
      .integrations__label {
        font-size: 10.5px;
        font-weight: 700;
        letter-spacing: 0.06em;
        text-transform: uppercase;
        color: var(--dcf-alias-text-tertiary, GrayText);
      }
      .integrations__input {
        width: 100%;
        height: 30px;
        padding: 0 10px;
        border: 1px solid var(--dcf-alias-border-default, transparent);
        border-radius: var(--dcf-alias-radius-sm, 8px);
        background: var(--dcf-alias-surface-layer-1, Canvas);
        color: inherit;
        font: inherit;
        font-size: 12px;
      }
      .integrations__input:focus {
        border-color: var(--dcf-color-primary);
        box-shadow: 0 0 0 3px color-mix(in srgb, var(--dcf-color-primary) 20%, transparent);
        outline: 2px solid transparent;
      }
      :host-context(.dcf-palette-dark) .integrations__input:focus {
        border-color: color-mix(in oklch, var(--dcf-color-primary) 50%, white);
      }
      .integrations__input--inline {
        display: inline-flex;
        align-items: center;
        width: auto;
        height: 26px;
        font-size: 10.5px;
      }
      .is-mono {
        font-family: var(--dcf-alias-font-mono, monospace);
      }
      .integrations__token {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .integrations__token .integrations__input {
        flex: 1;
      }
      .integrations__help {
        margin: 0;
        font-size: 11px;
        color: var(--dcf-alias-text-tertiary, GrayText);
      }
      .integrations__row {
        display: flex;
        align-items: center;
        gap: 8px;
        flex-wrap: wrap;
      }
      .integrations__seg {
        display: inline-flex;
        padding: 2px;
        border-radius: var(--dcf-alias-radius-sm, 8px);
        background: var(--dcf-alias-surface-layer-2, GrayText);
        gap: 2px;
      }
      .integrations__seg-item {
        height: 26px;
        padding: 0 10px;
        border: none;
        border-radius: var(--dcf-alias-radius-sm, 6px);
        background: transparent;
        color: var(--dcf-alias-text-secondary, GrayText);
        font: inherit;
        font-size: 11.5px;
        font-weight: 600;
        cursor: pointer;
      }
      .integrations__seg-item.is-active {
        background: var(--dcf-alias-surface-canvas, Canvas);
        color: var(--dcf-alias-text-primary, CanvasText);
      }
      .integrations__rowline {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 6px 0;
      }
      .integrations__rowline-text {
        display: flex;
        flex-direction: column;
        gap: 1px;
        flex: 1;
        min-width: 0;
      }
      .integrations__rowline-label {
        font-size: 12px;
        font-weight: 600;
      }
      .integrations__rowline-desc {
        font-size: 10.5px;
        color: var(--dcf-alias-text-tertiary, GrayText);
      }
      .integrations__switch {
        position: relative;
        width: 36px;
        height: 20px;
        flex: none;
        border: none;
        border-radius: 999px;
        background: var(--dcf-alias-surface-layer-3, GrayText);
        cursor: pointer;
        padding: 0;
      }
      .integrations__switch.is-on {
        background: var(--dcf-alias-brand-accent, Highlight);
      }
      .integrations__switch-knob {
        position: absolute;
        top: 2px;
        inset-inline-start: 2px;
        width: 16px;
        height: 16px;
        border-radius: 50%;
        background: var(--dcf-alias-surface-canvas, Canvas);
        transition: inset-inline-start var(--dcf-alias-motion-fast, 120ms) var(--dcf-alias-easing-standard, ease);
      }
      .integrations__switch.is-on .integrations__switch-knob {
        inset-inline-start: 18px;
      }
      .integrations__table {
        width: 100%;
        border-collapse: collapse;
        font-size: 12px;
      }
      .integrations__table th {
        text-align: start;
        font-size: 10.5px;
        text-transform: uppercase;
        letter-spacing: 0.05em;
        color: var(--dcf-alias-text-tertiary, GrayText);
        padding: 8px 10px;
        border-block-end: 1px solid var(--dcf-alias-border-default, transparent);
      }
      .integrations__table td {
        padding: 7px 10px;
        border-block-end: 1px solid var(--dcf-alias-border-default, transparent);
        vertical-align: middle;
      }
      .integrations__table tr:last-child td {
        border-block-end: none;
      }
      .integrations__sync {
        list-style: none;
        margin: 0;
        padding: 10px 12px;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .integrations__sync-row {
        display: flex;
        align-items: center;
        gap: 10px;
        font-size: 12px;
      }
      .integrations__sync-message {
        flex: 1;
        min-width: 0;
      }
      .integrations__sync-when {
        font-family: var(--dcf-alias-font-mono, monospace);
        font-size: 11px;
        color: var(--dcf-alias-text-tertiary, GrayText);
      }
      @media (max-width: 900px) {
        .integrations__cols {
          grid-template-columns: minmax(0, 1fr);
        }
      }
      @media (max-width: 600px) {
        .integrations__spacer {
          display: none;
        }
      }
      @media (max-width: 768px) {
        .integrations {
          flex-direction: column;
        }
        .integrations__list {
          width: 100%;
          max-height: 220px;
          border-inline-end: none;
          border-block-end: 1px solid var(--dcf-alias-border-default, transparent);
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .integrations__switch-knob {
          transition: none;
        }
      }
    `,
  ],
})
/**
 * @description Harness integrations page (`ngx-decaf-harness-integrations-page`).
 * @summary Shows provider connections, status/field mappings, sync rules, and
 * recent sync activity. The bindings panel scopes to either the selected
 * project or workspace and mounts the scoped credentials and scoped
 * integrations components for that scope. Scope catalogs load from
 * {@link HarnessUiApi}; a failure leaves the selectors empty without blocking
 * the provider detail pane.
 * @class HarnessIntegrationsPage
 * @category Harness UI
 */
export class HarnessIntegrationsPage {
  private readonly api = inject(HarnessUiApi, { optional: true });
  private readonly destroyRef = inject(DestroyRef);

  readonly providers = PROVIDERS;
  readonly statusMappings = STATUS_MAPPINGS;
  readonly fieldMappings = FIELD_MAPPINGS;
  readonly recentSync = RECENT_SYNC;

  readonly projects = signal<ProjectView[]>([]);
  readonly workspaces = signal<WorkspaceView[]>([]);
  /** Which scope the bindings panel lists bindings for. */
  readonly bindingScope = signal<'project' | 'workspace'>('project');
  readonly selectedProjectId = signal<string | null>(null);
  readonly selectedWorkspaceId = signal<string | null>(null);

  readonly selectedProject = computed<ProjectView | null>(
    () => this.projects().find((project) => project.id === this.selectedProjectId()) ?? null
  );
  readonly selectedProjectWorkspaceId = computed<string | null>(() => this.selectedProject()?.workspaceId ?? null);

  readonly syncRules = [
    {
      id: 'createTasks',
      labelKey: 'harness.integrations.rule.createTasks',
      descKey: 'harness.integrations.rule.createTasksDesc',
    },
    {
      id: 'writeStatus',
      labelKey: 'harness.integrations.rule.writeStatus',
      descKey: 'harness.integrations.rule.writeStatusDesc',
    },
    {
      id: 'pushEvidence',
      labelKey: 'harness.integrations.rule.pushEvidence',
      descKey: 'harness.integrations.rule.pushEvidenceDesc',
    },
  ] as const;

  readonly selectedId = signal<string>(PROVIDERS[0].id);
  readonly selected = computed<IntegrationProvider>(
    () => this.providers.find((provider) => provider.id === this.selectedId()) ?? PROVIDERS[0]
  );

  readonly groups = computed(() => {
    const kinds: { kind: ProviderKind; labelKey: string }[] = [
      { kind: 'ticketing', labelKey: 'harness.integrations.group.ticketing' },
      { kind: 'code', labelKey: 'harness.integrations.group.code' },
      { kind: 'notify', labelKey: 'harness.integrations.group.notify' },
    ];
    return kinds.map((entry) => ({
      kind: entry.kind,
      labelKey: entry.labelKey,
      providers: this.providers.filter((provider) => provider.kind === entry.kind),
    }));
  });

  readonly drafts = signal({
    siteUrl: 'https://orbit.atlassian.net',
    account: 'mara@orbit.dev',
    projectKeys: 'SAA, OPS',
    jql: 'project in (SAA, OPS) AND status != Done',
    scope: 'project' as 'user' | 'project',
    direction: 'twoWay' as SyncDirection,
  });

  private readonly enabledRules = signal<Record<string, boolean>>({
    createTasks: true,
    writeStatus: true,
    pushEvidence: true,
  });

  constructor() {
    this.loadScopes();
  }

  /**
   * @description Load the projects and workspaces that the bindings panel can
   * scope to.
   * @summary A failure leaves the selectors empty rather than blocking the
   * provider detail pane.
   * @returns {void}
   */
  loadScopes(): void {
    const api = this.api;
    if (!api) return;
    api
      .projects()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (projects) => {
          this.projects.set(projects);
          const first = projects[0];
          if (first && !this.selectedProjectId()) this.selectedProjectId.set(first.id);
        },
        error: () => this.projects.set([]),
      });
    api
      .workspaces()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (workspaces) => {
          this.workspaces.set(workspaces);
          const first = workspaces[0];
          if (first && !this.selectedWorkspaceId()) {
            this.selectedWorkspaceId.set(first.workspaceId);
          }
        },
        error: () => this.workspaces.set([]),
      });
  }

  /**
   * @description Switch the bindings panel between project and workspace scope.
   * @param {"project" | "workspace"} scope - the scope to display.
   * @returns {void}
   */
  setBindingScope(scope: 'project' | 'workspace'): void {
    this.bindingScope.set(scope);
  }

  /**
   * @description Select the project whose bindings are shown.
   * @param {Event} event - the change event from the project selector.
   * @returns {void}
   */
  selectProject(event: Event): void {
    const value = (event.target as HTMLSelectElement | null)?.value ?? '';
    this.selectedProjectId.set(value || null);
  }

  /**
   * @description Select the workspace whose bindings are shown.
   * @param {Event} event - the change event from the workspace selector.
   * @returns {void}
   */
  selectWorkspace(event: Event): void {
    const value = (event.target as HTMLSelectElement | null)?.value ?? '';
    this.selectedWorkspaceId.set(value || null);
  }

  select(id: string): void {
    this.selectedId.set(id);
  }

  onSiteUrl(event: Event): void {
    this.patchDraft('siteUrl', readInput(event));
  }

  onAccount(event: Event): void {
    this.patchDraft('account', readInput(event));
  }

  onProjectKeys(event: Event): void {
    this.patchDraft('projectKeys', readInput(event));
  }

  onJql(event: Event): void {
    this.patchDraft('jql', readInput(event));
  }

  setScope(scope: 'user' | 'project'): void {
    this.patchDraft('scope', scope);
  }

  setDirection(direction: SyncDirection): void {
    this.patchDraft('direction', direction);
  }

  isRuleOn(id: string): boolean {
    return this.enabledRules()[id] ?? false;
  }

  toggleRule(id: string): void {
    this.enabledRules.update((current) => ({ ...current, [id]: !current[id] }));
  }

  private patchDraft<K extends keyof ReturnType<typeof this.drafts>>(
    key: K,
    value: ReturnType<typeof this.drafts>[K]
  ): void {
    this.drafts.update((current) => ({ ...current, [key]: value }));
  }
}

function readInput(event: Event): string {
  return (event.target as HTMLInputElement | null)?.value ?? '';
}
