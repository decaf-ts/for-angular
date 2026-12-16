import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { DcfTranslatePipe } from '@decaf-ts/for-angular';
import { TranslateService } from '@ngx-translate/core';
import { of, switchMap } from 'rxjs';
import { HarnessUiApi } from '../api/harness-api.service';
import { harnessErrorMessage } from '../api/errors';
import type { HarnessCostRow } from '../ai/types';
import { HarnessWorkspacePickerComponent } from './harness-workspace-picker/harness-workspace-picker.component';
import type {
  CreateProjectRequest,
  ProjectView,
  ProjectVisibility,
  TaskView,
  UpdateProjectRequest,
  WorkspaceView,
} from '../api/types';

type EditorMode = 'idle' | 'create' | 'edit';

/**
 * @description Harness projects page (`ngx-decaf-harness-projects-page`).
 * @summary Shows a data-backed summary strip and a responsive project card
 * grid (three columns on wide screens, two around tablet, one on mobile), and
 * drives a single on-demand create/edit dialog for a project's name, key,
 * description, workspace, default branch, and visibility. Only metrics the API
 * exposes are shown: total projects plus open/blocked/done task counts derived
 * from the task list. Persistence goes through {@link HarnessUiApi}; the unique
 * project key is enforced server-side and surfaced as a form error.
 * @class HarnessProjectsPage
 * @category Harness UI
 */
@Component({
  selector: 'ngx-decaf-harness-projects-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DcfTranslatePipe, ReactiveFormsModule, HarnessWorkspacePickerComponent],
  host: { class: 'harness-projects' },
  template: `
    <section class="harness-projects" [attr.aria-busy]="loading()">
      <header class="harness-projects__header">
        <h1 class="harness-projects__title">
          {{ 'harness.projects.title' | translate }}
        </h1>
        @if (!error() && !loading() && projects().length) {
          <button
            type="button"
            class="harness-projects__button"
            data-testid="projects-new"
            [disabled]="saving()"
            (click)="startCreate($event)"
          >
            {{ 'harness.projects.new' | translate }}
          </button>
        }
      </header>

      @if (error()) {
        <div class="harness-projects__state harness-projects__state--error" role="alert">
          <p>{{ error() }}</p>
          <button type="button" class="harness-projects__button" (click)="load()">
            {{ 'harness.common.retry' | translate }}
          </button>
        </div>
      } @else {
        @if (loading()) {
          <p class="harness-projects__state" role="status">
            {{ 'harness.projects.loading' | translate }}
          </p>
        } @else if (!projects().length && mode() === 'idle') {
          <div class="harness-projects__state" role="status">
            <p>{{ 'harness.projects.empty' | translate }}</p>
            <button type="button" class="harness-projects__button" (click)="startCreate($event)">
              {{ 'harness.projects.new' | translate }}
            </button>
          </div>
        } @else {
          <div class="harness-projects__layout">
            <aside class="harness-projects__sidebar" [attr.aria-label]="'harness.projects.sidebar.label' | translate">
              <div class="harness-projects__sidebar-head">
                <span class="harness-projects__sidebar-title">{{ 'harness.projects.title' | translate }}</span>
              </div>
              <input
                class="harness-projects__search"
                type="search"
                [attr.placeholder]="'harness.projects.search' | translate"
                [attr.aria-label]="'harness.projects.search' | translate"
                [value]="search()"
                (input)="onSearch($event)"
              />
              <div class="harness-projects__nav-section">{{ 'harness.projects.sidebar.all' | translate }}</div>
              <ul class="harness-projects__nav" role="list">
                @for (project of filteredProjects(); track project.id) {
                  <li>
                    <button
                      type="button"
                      class="harness-projects__nav-item"
                      [class.is-active]="project.id === selectedProjectId()"
                      [attr.data-testid]="'project-nav-' + project.id"
                      (click)="selectProject(project)"
                    >
                      <span
                        class="harness-projects__dot"
                        [style.background]="projectMarkStyle(project).background"
                      ></span>
                      <span class="harness-projects__nav-name">{{ project.name }}</span>
                      @if (project.id === selectedProjectId()) {
                        <span class="harness-projects__nav-trail">{{
                          'harness.projects.sidebar.active' | translate
                        }}</span>
                      }
                    </button>
                  </li>
                }
              </ul>
              <div class="harness-projects__nav-section">{{ 'harness.projects.sidebar.views' | translate }}</div>
              <ul class="harness-projects__nav" role="list">
                <li>
                  <span class="harness-projects__nav-item harness-projects__nav-item--static"
                    >◔ {{ 'harness.projects.sidebar.spend' | translate }}</span
                  >
                </li>
                <li>
                  <span class="harness-projects__nav-item harness-projects__nav-item--static"
                    >▦ {{ 'harness.projects.sidebar.openTasks' | translate }}</span
                  >
                </li>
                <li>
                  <span class="harness-projects__nav-item harness-projects__nav-item--static"
                    >⚑ {{ 'harness.projects.sidebar.attention' | translate }}</span
                  >
                </li>
              </ul>
              <div class="harness-projects__sidebar-foot">
                <span>{{ summary().total }} {{ 'harness.projects.summary.projects' | translate }}</span>
              </div>
            </aside>

            <div class="harness-projects__main">
              <section
                class="harness-projects__summary"
                data-testid="projects-summary"
                [attr.aria-label]="'harness.projects.summary.title' | translate"
              >
                <div class="harness-projects__metric">
                  <span class="harness-projects__metric-label">{{
                    'harness.projects.summary.projects' | translate
                  }}</span>
                  <span class="harness-projects__metric-value">{{ summary().total }}</span>
                  <span class="harness-projects__stat-sub"
                    >{{ summary().withWorkspace }} {{ 'harness.projects.stat.withWorkspace' | translate }}</span
                  >
                </div>
                <div class="harness-projects__metric">
                  <span class="harness-projects__metric-label">{{ 'harness.projects.summary.open' | translate }}</span>
                  <span class="harness-projects__metric-value">{{ summary().open }}</span>
                  <span class="harness-projects__stat-sub"
                    >{{ summary().running }} {{ 'harness.projects.stat.running' | translate }}</span
                  >
                </div>
                <div class="harness-projects__metric">
                  <span class="harness-projects__metric-label">{{
                    'harness.projects.summary.blocked' | translate
                  }}</span>
                  <span class="harness-projects__metric-value">{{ summary().blocked }}</span>
                  <span class="harness-projects__stat-sub"
                    >{{ totalSpend() }} {{ 'harness.projects.stat.monthToDate' | translate }}</span
                  >
                </div>
                <div class="harness-projects__metric">
                  <span class="harness-projects__metric-label">{{ 'harness.projects.summary.done' | translate }}</span>
                  <span class="harness-projects__metric-value">{{ summary().done }}</span>
                  <span class="harness-projects__stat-sub"
                    >{{ summary().withWorkspace }} {{ 'harness.projects.stat.budgeted' | translate }}</span
                  >
                </div>
              </section>

              <ul class="harness-projects__list" role="list">
                @for (project of filteredProjects(); track project.id) {
                  <li
                    class="harness-projects__item harness-projects__card"
                    [class.is-active]="project.id === selectedProjectId()"
                    [attr.data-testid]="'project-card-' + project.id"
                    [attr.data-project-key]="project.key"
                  >
                    <!-- eslint-disable-next-line @angular-eslint/template/elements-content -- contentless overlay hit-area; its accessible name comes from aria-labelledby. -->
                    <button
                      type="button"
                      class="harness-projects__card-hit"
                      [attr.aria-labelledby]="'project-card-name-' + project.id"
                      [attr.aria-current]="project.id === selectedProjectId() ? 'true' : null"
                      (click)="selectProject(project)"
                    ></button>
                    <div class="harness-projects__proj-head">
                      <span
                        class="harness-projects__mark"
                        [style.background]="projectMarkStyle(project).background"
                        aria-hidden="true"
                      >
                        {{ initials(project.name) }}
                      </span>
                      <div class="harness-projects__proj-identity">
                        <span class="harness-projects__item-name" [attr.id]="'project-card-name-' + project.id">{{
                          project.name
                        }}</span>
                        <span class="harness-projects__item-key">{{ project.key }}</span>
                        <span class="harness-projects__proj-repo">{{ workspaceLabel(project) }}</span>
                      </div>
                      @if (project.id === selectedProjectId()) {
                        <span class="harness-projects__pill harness-projects__pill--brand">{{
                          'harness.projects.card.current' | translate
                        }}</span>
                      }
                    </div>
                    @if (project.description) {
                      <p class="harness-projects__item-description">{{ project.description }}</p>
                    }
                    <dl class="harness-projects__card-facts">
                      <div class="harness-projects__fact">
                        <dt>{{ 'harness.projects.card.workspace' | translate }}</dt>
                        <dd>{{ project.workspaceId || ('harness.projects.card.noWorkspace' | translate) }}</dd>
                      </div>
                      <div class="harness-projects__fact">
                        <dt>{{ 'harness.projects.card.openTasks' | translate }}</dt>
                        <dd>{{ openByProject().get(project.id) ?? 0 }}</dd>
                      </div>
                    </dl>
                    <div class="harness-projects__kpis">
                      <div class="harness-projects__mini">
                        <span class="harness-projects__mini-value">{{ openByProject().get(project.id) ?? 0 }}</span>
                        <span class="harness-projects__mini-label">{{
                          'harness.projects.card.openTasks' | translate
                        }}</span>
                      </div>
                      <div class="harness-projects__mini">
                        <span class="harness-projects__mini-value">{{ runningByProject().get(project.id) ?? 0 }}</span>
                        <span class="harness-projects__mini-label">{{
                          'harness.projects.card.running' | translate
                        }}</span>
                      </div>
                      <div class="harness-projects__mini">
                        <span class="harness-projects__mini-value">{{ spendFor(project.id) }}</span>
                        <span class="harness-projects__mini-label">{{
                          'harness.projects.card.spend' | translate
                        }}</span>
                      </div>
                    </div>
                    <div class="harness-projects__health">
                      <span class="harness-projects__health-dot" [attr.data-tone]="healthTone(project)"></span>
                      {{ healthLabel(project) }}
                    </div>
                    <div class="harness-projects__proj-foot">
                      <span class="harness-projects__pill harness-projects__item-visibility">{{
                        'harness.projects.visibility.' + project.visibility | translate
                      }}</span>
                      <button
                        type="button"
                        class="harness-projects__link"
                        [attr.data-testid]="'project-edit-' + project.id"
                        [attr.aria-label]="'harness.projects.editNamed' | translate: { name: project.name }"
                        [disabled]="saving()"
                        (click)="startEdit(project, $event)"
                      >
                        {{ 'harness.common.edit' | translate }}
                      </button>
                    </div>
                  </li>
                } @empty {
                  <li class="harness-projects__state" role="status">
                    {{ 'harness.projects.emptyFiltered' | translate }}
                  </li>
                }
              </ul>

              <section
                class="harness-projects__activity"
                [attr.aria-label]="'harness.projects.activity.title' | translate"
              >
                <header class="harness-projects__activity-head">
                  <h2 class="harness-projects__card-title">{{ 'harness.projects.activity.title' | translate }}</h2>
                </header>
                <div
                  class="harness-projects__table-wrap"
                  role="group"
                  tabindex="0"
                  [attr.aria-label]="'harness.projects.activity.title' | translate"
                >
                  <table class="harness-projects__table">
                    <thead>
                      <tr>
                        <th scope="col">{{ 'harness.projects.table.project' | translate }}</th>
                        <th scope="col">{{ 'harness.projects.card.running' | translate }}</th>
                        <th scope="col">{{ 'harness.projects.summary.blocked' | translate }}</th>
                        <th scope="col">{{ 'harness.projects.table.spend' | translate }}</th>
                        <th scope="col">{{ 'harness.projects.table.topAgent' | translate }}</th>
                        <th scope="col">{{ 'harness.projects.table.health' | translate }}</th>
                      </tr>
                    </thead>
                    <tbody>
                      @for (project of filteredProjects(); track project.id) {
                        <tr [attr.data-testid]="'project-activity-' + project.id">
                          <td class="harness-projects__table-strong">
                            <span
                              class="harness-projects__dot"
                              [style.background]="projectMarkStyle(project).background"
                            ></span>
                            {{ project.name }}
                          </td>
                          <td>{{ runningByProject().get(project.id) ?? 0 }}</td>
                          <td>{{ blockedByProject().get(project.id) ?? 0 }}</td>
                          <td class="harness-projects__mono">{{ spendFor(project.id) }}</td>
                          <td>{{ topAgent(project.id) }}</td>
                          <td>
                            <span class="harness-projects__pill" [attr.data-tone]="healthTone(project)">{{
                              healthLabel(project)
                            }}</span>
                          </td>
                        </tr>
                      }
                    </tbody>
                  </table>
                </div>
              </section>
            </div>

            @if (selectedProject(); as project) {
              <aside
                class="harness-projects__inspector"
                [attr.aria-label]="'harness.projects.inspector.label' | translate"
                data-testid="projects-inspector"
              >
                <div class="harness-projects__inspector-head">
                  <h2 class="harness-projects__card-title">{{ project.name }}</h2>
                  <p class="harness-projects__inspector-sub">{{ 'harness.projects.inspector.subtitle' | translate }}</p>
                </div>
                <div class="harness-projects__inspector-body">
                  <div class="harness-projects__chip-row">
                    <span class="harness-projects__pill harness-projects__pill--brand"
                      >{{ openByProject().get(project.id) ?? 0 }}
                      {{ 'harness.projects.card.openTasks' | translate }}</span
                    >
                    <span class="harness-projects__pill"
                      >{{ runningByProject().get(project.id) ?? 0 }}
                      {{ 'harness.projects.card.running' | translate }}</span
                    >
                    <span class="harness-projects__pill"
                      >{{ agentsFor(project.id).length }} {{ 'harness.projects.inspector.agents' | translate }}</span
                    >
                  </div>

                  <div class="harness-projects__field-block">
                    <div class="harness-projects__field-label">
                      {{ 'harness.projects.inspector.members' | translate }}
                    </div>
                    @for (agent of agentsFor(project.id); track agent) {
                      <div class="harness-projects__member">
                        <span class="harness-projects__avatar" aria-hidden="true">{{ initials(agent) }}</span>
                        <span class="harness-projects__member-name">{{ agent }}</span>
                        <span class="harness-projects__member-role">{{
                          'harness.projects.inspector.agent' | translate
                        }}</span>
                      </div>
                    } @empty {
                      <p class="harness-projects__muted">{{ 'harness.projects.inspector.unassigned' | translate }}</p>
                    }
                  </div>

                  <div class="harness-projects__field-block">
                    <div class="harness-projects__field-label">
                      {{ 'harness.projects.inspector.credentials' | translate }}
                    </div>
                    <div
                      class="harness-projects__seg"
                      role="group"
                      [attr.aria-label]="'harness.projects.inspector.credentials' | translate"
                    >
                      <span class="harness-projects__seg-item">{{
                        'harness.projects.inspector.scopeUser' | translate
                      }}</span>
                      <span class="harness-projects__seg-item is-active">{{
                        'harness.projects.inspector.scopeProject' | translate
                      }}</span>
                    </div>
                    <p class="harness-projects__muted">
                      {{ 'harness.projects.inspector.credentialsHint' | translate }}
                    </p>
                  </div>

                  <div class="harness-projects__rowline">
                    <div>
                      <div class="harness-projects__rowline-label">
                        {{ 'harness.projects.inspector.workspace' | translate }}
                      </div>
                      <div class="harness-projects__rowline-desc">{{ workspaceLabel(project) }}</div>
                    </div>
                  </div>
                  <div class="harness-projects__rowline">
                    <div>
                      <div class="harness-projects__rowline-label">
                        {{ 'harness.projects.inspector.branch' | translate }}
                      </div>
                      <div class="harness-projects__rowline-desc">
                        {{ project.defaultBranch || ('harness.projects.card.noBranch' | translate) }}
                      </div>
                    </div>
                  </div>
                  <div class="harness-projects__rowline">
                    <div>
                      <div class="harness-projects__rowline-label">
                        {{ 'harness.projects.inspector.spend' | translate }}
                      </div>
                      <div class="harness-projects__rowline-desc">
                        {{ 'harness.projects.inspector.spendHint' | translate }}
                      </div>
                    </div>
                    <span class="harness-projects__mono">{{ spendFor(project.id) }}</span>
                  </div>
                  <button
                    type="button"
                    class="harness-projects__button harness-projects__button--ghost harness-projects__inspector-action"
                    (click)="startEdit(project, $event)"
                  >
                    {{ 'harness.projects.inspector.open' | translate }}
                  </button>
                </div>
              </aside>
            }
          </div>
        }
      }

      @if (mode() !== 'idle') {
        <div class="harness-projects__overlay" role="presentation" (click)="onOverlayClick($event)">
          <section
            #dialog
            class="harness-projects__dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-dialog-title"
            (keydown)="onDialogKey($event)"
          >
            <form
              class="harness-projects__form"
              data-testid="project-form"
              [formGroup]="form"
              (ngSubmit)="save()"
              [attr.aria-label]="
                (mode() === 'create' ? 'harness.projects.createTitle' : 'harness.projects.editTitle') | translate
              "
            >
              <h2 id="project-dialog-title" class="harness-projects__form-title">
                {{ (mode() === 'create' ? 'harness.projects.createTitle' : 'harness.projects.editTitle') | translate }}
              </h2>

              @if (formError()) {
                <p class="harness-projects__form-error" role="alert">{{ formError() }}</p>
              }

              <label class="harness-projects__field" for="project-name">
                <span>{{ 'harness.projects.field.name' | translate }}</span>
                <input
                  #projectNameInput
                  id="project-name"
                  type="text"
                  data-testid="project-form-name"
                  formControlName="name"
                  maxlength="160"
                  required
                />
              </label>

              <label class="harness-projects__field" for="project-key">
                <span>{{ 'harness.projects.field.key' | translate }}</span>
                <input
                  id="project-key"
                  type="text"
                  data-testid="project-form-key"
                  formControlName="key"
                  maxlength="40"
                  required
                />
              </label>

              <label class="harness-projects__field harness-projects__field--wide" for="project-description">
                <span>{{ 'harness.projects.field.description' | translate }}</span>
                <textarea
                  id="project-description"
                  data-testid="project-form-description"
                  formControlName="description"
                  rows="4"
                ></textarea>
              </label>

              <div class="harness-projects__field">
                <span>{{ 'harness.projects.field.workspace' | translate }}</span>
                <ngx-decaf-harness-workspace-picker
                  formControlName="workspaceId"
                  controlId="project-workspace"
                  testIdPrefix="project-workspace-picker"
                  [workspaces]="workspaces()"
                ></ngx-decaf-harness-workspace-picker>
              </div>

              <label class="harness-projects__field" for="project-branch">
                <span>{{ 'harness.projects.field.branch' | translate }}</span>
                <input
                  id="project-branch"
                  type="text"
                  data-testid="project-form-branch"
                  formControlName="defaultBranch"
                  maxlength="240"
                />
              </label>

              <label class="harness-projects__field" for="project-visibility">
                <span>{{ 'harness.projects.field.visibility' | translate }}</span>
                <select id="project-visibility" data-testid="project-form-visibility" formControlName="visibility">
                  <option value="private">{{ 'harness.projects.visibility.private' | translate }}</option>
                  <option value="team">{{ 'harness.projects.visibility.team' | translate }}</option>
                  <option value="public">{{ 'harness.projects.visibility.public' | translate }}</option>
                </select>
              </label>

              @if (pendingReassign(); as change) {
                <div
                  class="harness-projects__confirm"
                  role="alert"
                  aria-live="polite"
                  data-testid="project-workspace-confirm"
                >
                  <p class="harness-projects__confirm-text">
                    {{ 'harness.projects.workspace.reassignConfirm' | translate: { from: change.from, to: change.to } }}
                  </p>
                  <div class="harness-projects__form-actions">
                    <button
                      type="button"
                      class="harness-projects__button"
                      data-testid="project-workspace-confirm-button"
                      [disabled]="saving()"
                      (click)="confirmReassign()"
                    >
                      {{ 'harness.projects.workspace.confirm' | translate }}
                    </button>
                    <button
                      type="button"
                      class="harness-projects__button harness-projects__button--ghost"
                      data-testid="project-workspace-confirm-cancel"
                      [disabled]="saving()"
                      (click)="cancelReassign()"
                    >
                      {{ 'harness.common.cancel' | translate }}
                    </button>
                  </div>
                </div>
              }

              <div class="harness-projects__form-actions">
                <button
                  type="submit"
                  class="harness-projects__button"
                  data-testid="project-form-save"
                  [disabled]="form.invalid || saving()"
                >
                  {{ 'harness.common.save' | translate }}
                </button>
                <button
                  type="button"
                  class="harness-projects__button harness-projects__button--ghost"
                  data-testid="project-form-cancel"
                  [disabled]="saving()"
                  (click)="cancel()"
                >
                  {{ 'harness.common.cancel' | translate }}
                </button>
              </div>
            </form>
          </section>
        </div>
      }
    </section>
  `,
  styles: [
    `
      :host {
        display: block;
        height: 100%;
        min-height: 0;
        overflow-y: auto;
        overflow-x: hidden;
        color: var(--dcf-alias-text-primary, CanvasText);
      }
      .harness-projects {
        display: flex;
        flex-direction: column;
        gap: var(--dcf-alias-space-3, 0.75rem);
        padding: var(--dcf-alias-space-3, 0.75rem);
      }
      .harness-projects__header {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: var(--dcf-alias-space-2, 0.5rem);
      }
      .harness-projects__title {
        margin: 0;
        font-size: 1.25rem;
        font-weight: 600;
      }
      .harness-projects__button {
        min-height: 36px;
        padding: 0 var(--dcf-alias-space-3, 0.75rem);
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 16%, transparent));
        border-radius: var(--dcf-alias-radius-md, 0.625rem);
        background: var(--dcf-alias-brand-primary, Highlight);
        color: var(--dcf-alias-text-inverse, #ffffff);
        font: inherit;
        cursor: pointer;
        transition: background-color var(--dcf-alias-motion-fast, 120ms) var(--dcf-alias-easing-standard, ease);
      }
      .harness-projects__button--ghost {
        background: transparent;
        color: inherit;
      }
      .harness-projects__button:focus-visible,
      .harness-projects__link:focus-visible,
      .harness-projects__field input:focus-visible,
      .harness-projects__field textarea:focus-visible,
      .harness-projects__field select:focus-visible {
        outline: 2px solid var(--dcf-alias-border-focus, Highlight);
        outline-offset: 2px;
      }
      .harness-projects__button:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
      .harness-projects__state {
        padding: var(--dcf-alias-space-4, 1rem);
        border-radius: var(--dcf-alias-radius-md, 0.625rem);
        text-align: center;
      }
      .harness-projects__state--error {
        border: 1px solid var(--dcf-alias-state-danger, ActiveText);
      }
      .harness-projects__summary {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: var(--dcf-alias-space-2, 0.5rem);
        padding: var(--dcf-alias-space-3, 0.75rem);
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 14%, transparent));
        border-radius: var(--dcf-alias-radius-lg, 0.875rem);
        background: var(--dcf-alias-surface-layer-1, Canvas);
      }
      .harness-projects__metric {
        display: flex;
        flex-direction: column;
        gap: 0.15rem;
        min-width: 0;
        padding: 8px 10px;
        border-radius: var(--dcf-alias-radius-md, 0.5rem);
        background: var(--dcf-alias-surface-elevated, Canvas);
      }
      .harness-projects__metric-value {
        font-size: 1.2rem;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
      }
      .harness-projects__metric-label {
        font-size: 0.68rem;
        text-transform: uppercase;
        letter-spacing: 0.04em;
        color: var(--dcf-alias-text-tertiary, color-mix(in srgb, CanvasText 55%, Canvas));
      }
      .harness-projects__list {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: var(--dcf-alias-space-3, 0.75rem);
        margin: 0;
        padding: 0;
        list-style: none;
      }
      .harness-projects__item {
        position: relative;
        display: flex;
        flex-direction: column;
        gap: var(--dcf-alias-space-2, 0.5rem);
        padding: var(--dcf-alias-space-3, 0.75rem);
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 16%, transparent));
        border-radius: var(--dcf-alias-radius-lg, 0.875rem);
        background: var(--dcf-alias-surface-elevated, Canvas);
        min-width: 0;
      }
      /* Full-card select target: a sibling button instead of a role=button li,
         so the edit action is not an interactive descendant (WCAG 4.1.2). */
      .harness-projects__card-hit {
        position: absolute;
        inset: 0;
        padding: 0;
        border: 0;
        border-radius: inherit;
        background: transparent;
        cursor: pointer;
      }
      .harness-projects__card-hit:focus-visible {
        outline: 2px solid var(--dcf-alias-border-focus, Highlight);
        outline-offset: 2px;
      }
      .harness-projects__item-main {
        display: flex;
        flex-wrap: wrap;
        align-items: baseline;
        gap: var(--dcf-alias-space-2, 0.5rem);
      }
      .harness-projects__item-name {
        font-weight: 600;
      }
      .harness-projects__item-key {
        font-family: var(--dcf-alias-font-mono, ui-monospace, monospace);
        font-size: 0.8rem;
        padding: 0.05rem 0.4rem;
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 16%, transparent));
        border-radius: var(--dcf-alias-radius-sm, 0.375rem);
        color: var(--dcf-alias-text-secondary, color-mix(in srgb, CanvasText 78%, Canvas));
      }
      .harness-projects__item-description {
        margin: 0;
        font-size: 0.85rem;
        color: var(--dcf-alias-text-secondary, color-mix(in srgb, CanvasText 78%, Canvas));
      }
      .harness-projects__card-facts {
        display: flex;
        flex-wrap: wrap;
        gap: var(--dcf-alias-space-3, 0.75rem);
        margin: 0;
      }
      .harness-projects__fact {
        display: flex;
        flex-direction: column;
        gap: 0.1rem;
        min-width: 0;
      }
      .harness-projects__fact dt {
        font-size: 0.7rem;
        text-transform: uppercase;
        letter-spacing: 0.04em;
        color: var(--dcf-alias-text-tertiary, color-mix(in srgb, CanvasText 55%, Canvas));
      }
      .harness-projects__fact dd {
        margin: 0;
        font-size: 0.85rem;
      }
      .harness-projects__pill {
        display: inline-flex;
        align-items: center;
        padding: 0.05rem 0.5rem;
        border-radius: 999px;
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 16%, transparent));
        background: var(--dcf-alias-surface-layer-2, Canvas);
        font-size: 0.75rem;
      }
      .harness-projects__link {
        align-self: flex-start;
        margin-top: auto;
        min-height: 36px;
        padding: 0 var(--dcf-alias-space-3, 0.75rem);
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 16%, transparent));
        border-radius: var(--dcf-alias-radius-md, 0.625rem);
        background: transparent;
        color: var(--dcf-alias-brand-primary, Highlight);
        font: inherit;
        cursor: pointer;
      }
      .harness-projects__link:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
      .harness-projects__layout {
        display: grid;
        grid-template-columns: minmax(180px, 220px) minmax(0, 1fr) minmax(220px, 280px);
        gap: var(--dcf-alias-space-3, 0.75rem);
        align-items: start;
        min-height: 0;
      }
      .harness-projects__sidebar,
      .harness-projects__inspector {
        display: flex;
        flex-direction: column;
        gap: 4px;
        padding: var(--dcf-alias-space-2, 0.5rem);
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 14%, transparent));
        border-radius: var(--dcf-alias-radius-lg, 0.875rem);
        background: var(--dcf-alias-surface-elevated, Canvas);
      }
      .harness-projects__sidebar-head {
        padding: 4px 6px 6px;
      }
      .harness-projects__sidebar-title {
        font-size: 0.85rem;
        font-weight: 700;
      }
      .harness-projects__search {
        min-height: 30px;
        margin: 0 2px 6px;
        padding: 0 8px;
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 16%, transparent));
        border-radius: var(--dcf-alias-radius-md, 0.5rem);
        background: var(--dcf-alias-surface-canvas, Canvas);
        color: inherit;
        font: inherit;
        font-size: 12px;
      }
      .harness-projects__nav-section {
        padding: 8px 6px 2px;
        font-size: 10px;
        font-weight: 700;
        letter-spacing: 0.06em;
        text-transform: uppercase;
        color: var(--dcf-alias-text-tertiary, GrayText);
      }
      .harness-projects__nav {
        list-style: none;
        margin: 0;
        padding: 0;
        display: flex;
        flex-direction: column;
        gap: 1px;
      }
      .harness-projects__nav-item {
        display: flex;
        align-items: center;
        gap: 8px;
        width: 100%;
        padding: 6px 8px;
        border: none;
        border-radius: var(--dcf-alias-radius-sm, 0.375rem);
        background: transparent;
        color: inherit;
        font: inherit;
        font-size: 12px;
        text-align: start;
        cursor: pointer;
      }
      .harness-projects__nav-item--static {
        cursor: default;
        color: var(--dcf-alias-text-secondary, GrayText);
      }
      .harness-projects__nav-item.is-active {
        background: color-mix(
          in srgb,
          var(--dcf-alias-brand-primary, Highlight) 14%,
          var(--dcf-alias-surface-canvas, Canvas)
        );
        font-weight: 600;
      }
      .harness-projects__nav-name {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .harness-projects__nav-trail {
        margin-inline-start: auto;
        font-size: 9.5px;
        color: var(--dcf-alias-brand-primary, Highlight);
      }
      .harness-projects__dot {
        display: inline-block;
        width: 8px;
        height: 8px;
        border-radius: 999px;
        flex: none;
      }
      .harness-projects__sidebar-foot {
        margin-top: auto;
        padding: 8px 6px 2px;
        font-size: 11px;
        color: var(--dcf-alias-text-tertiary, GrayText);
      }
      .harness-projects__main {
        display: flex;
        flex-direction: column;
        gap: var(--dcf-alias-space-3, 0.75rem);
        min-width: 0;
      }
      .harness-projects__summary {
        gap: var(--dcf-alias-space-2, 0.5rem);
        padding: var(--dcf-alias-space-2, 0.5rem);
      }
      .harness-projects__stat {
        display: flex;
        flex-direction: column;
        gap: 2px;
        padding: 8px 10px;
        border-radius: var(--dcf-alias-radius-md, 0.5rem);
        background: var(--dcf-alias-surface-elevated, Canvas);
      }
      .harness-projects__stat-sub {
        font-size: 10.5px;
        color: var(--dcf-alias-text-tertiary, GrayText);
      }
      .harness-projects__list {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
      .harness-projects__card {
        cursor: pointer;
      }
      .harness-projects__card.is-active {
        border-color: var(--dcf-alias-brand-primary, Highlight);
        box-shadow: 0 0 0 2px color-mix(in srgb, var(--dcf-alias-brand-primary, Highlight) 24%, transparent);
      }
      .harness-projects__proj-head {
        display: flex;
        align-items: center;
        gap: 9px;
      }
      .harness-projects__mark {
        display: grid;
        place-items: center;
        width: 34px;
        height: 34px;
        border-radius: var(--dcf-alias-radius-md, 0.5rem);
        color: #fff;
        font-size: 12px;
        font-weight: 800;
        flex: none;
      }
      .harness-projects__proj-identity {
        display: flex;
        flex-direction: column;
        gap: 1px;
        min-width: 0;
      }
      .harness-projects__proj-repo {
        font-size: 10px;
        font-family: var(--dcf-alias-font-mono, monospace);
        color: var(--dcf-alias-text-tertiary, GrayText);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .harness-projects__kpis {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 6px;
      }
      .harness-projects__mini {
        display: flex;
        flex-direction: column;
        gap: 1px;
        padding: 6px 8px;
        border-radius: var(--dcf-alias-radius-sm, 0.375rem);
        background: var(--dcf-alias-surface-layer-2, Canvas);
      }
      .harness-projects__mini-value {
        font-size: 13px;
        font-weight: 750;
        font-variant-numeric: tabular-nums;
      }
      .harness-projects__mini-label {
        font-size: 9px;
        letter-spacing: 0.04em;
        text-transform: uppercase;
        color: var(--dcf-alias-text-tertiary, GrayText);
      }
      .harness-projects__health {
        display: flex;
        align-items: center;
        gap: 6px;
        font-size: 11px;
        color: var(--dcf-alias-text-secondary, GrayText);
      }
      .harness-projects__health-dot {
        width: 8px;
        height: 8px;
        border-radius: 999px;
        background: var(--dcf-alias-state-success, LinkText);
      }
      .harness-projects__health-dot[data-tone='warning'] {
        background: var(--dcf-alias-state-warning, Mark);
      }
      .harness-projects__health-dot[data-tone='danger'] {
        background: var(--dcf-alias-state-danger, ActiveText);
      }
      .harness-projects__proj-foot {
        display: flex;
        align-items: center;
        gap: 6px;
        padding-top: 8px;
        border-top: 1px solid var(--dcf-alias-border-default, transparent);
      }
      .harness-projects__proj-foot .harness-projects__link {
        position: relative;
        z-index: 1;
        margin-inline-start: auto;
        margin-top: 0;
        min-height: 28px;
      }
      .harness-projects__pill[data-tone='success'] {
        color: var(--dcf-alias-state-success-strong, var(--dcf-alias-text-primary, CanvasText));
        border-color: color-mix(in srgb, var(--dcf-alias-state-success, LinkText) 40%, transparent);
      }
      .harness-projects__pill[data-tone='warning'] {
        color: var(--dcf-alias-state-warning-strong, var(--dcf-alias-text-primary, CanvasText));
        border-color: color-mix(in srgb, var(--dcf-alias-state-warning, Mark) 40%, transparent);
      }
      .harness-projects__pill--brand {
        background: color-mix(
          in srgb,
          var(--dcf-alias-brand-primary, Highlight) 14%,
          var(--dcf-alias-surface-canvas, Canvas)
        );
        color: var(--dcf-alias-brand-primary, Highlight);
        border-color: transparent;
      }
      .harness-projects__activity {
        display: flex;
        flex-direction: column;
        gap: var(--dcf-alias-space-2, 0.5rem);
        padding: var(--dcf-alias-space-3, 0.75rem);
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 14%, transparent));
        border-radius: var(--dcf-alias-radius-lg, 0.875rem);
        background: var(--dcf-alias-surface-elevated, Canvas);
      }
      .harness-projects__activity-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
      }
      .harness-projects__card-title {
        margin: 0;
        font-size: 0.9rem;
        font-weight: 700;
      }
      .harness-projects__table-wrap {
        overflow-x: auto;
      }
      .harness-projects__table-wrap:focus-visible {
        outline: 2px solid var(--dcf-alias-border-focus, Highlight);
        outline-offset: 2px;
      }
      .harness-projects__table {
        width: 100%;
        border-collapse: collapse;
        font-size: 0.78rem;
      }
      .harness-projects__table th,
      .harness-projects__table td {
        padding: 7px 8px;
        text-align: start;
        border-bottom: 1px solid var(--dcf-alias-border-default, transparent);
        white-space: nowrap;
      }
      .harness-projects__table th {
        font-size: 0.68rem;
        text-transform: uppercase;
        letter-spacing: 0.05em;
        color: var(--dcf-alias-text-tertiary, GrayText);
      }
      .harness-projects__table-strong {
        font-weight: 600;
        display: flex;
        align-items: center;
        gap: 7px;
      }
      .harness-projects__mono {
        font-family: var(--dcf-alias-font-mono, ui-monospace, monospace);
      }
      .harness-projects__inspector-head {
        padding: 4px 4px 6px;
        display: flex;
        flex-direction: column;
        gap: 2px;
      }
      .harness-projects__inspector-sub {
        margin: 0;
        font-size: 11px;
        color: var(--dcf-alias-text-tertiary, GrayText);
      }
      .harness-projects__inspector-body {
        display: flex;
        flex-direction: column;
        gap: 10px;
        padding: 4px;
      }
      .harness-projects__chip-row {
        display: flex;
        flex-wrap: wrap;
        gap: 5px;
      }
      .harness-projects__field-block {
        display: flex;
        flex-direction: column;
        gap: 5px;
      }
      .harness-projects__field-label {
        font-size: 10px;
        font-weight: 700;
        letter-spacing: 0.06em;
        text-transform: uppercase;
        color: var(--dcf-alias-text-tertiary, GrayText);
      }
      .harness-projects__member {
        display: flex;
        align-items: center;
        gap: 7px;
        font-size: 12px;
      }
      .harness-projects__avatar {
        display: grid;
        place-items: center;
        width: 22px;
        height: 22px;
        border-radius: 999px;
        background: color-mix(in srgb, var(--dcf-alias-brand-primary, Highlight) 70%, black);
        color: #fff;
        font-size: 9px;
        font-weight: 700;
      }
      .harness-projects__member-name {
        font-weight: 500;
      }
      .harness-projects__member-role {
        margin-inline-start: auto;
        font-size: 10px;
        color: var(--dcf-alias-text-tertiary, GrayText);
      }
      .harness-projects__seg {
        display: flex;
        padding: 2px;
        border-radius: var(--dcf-alias-radius-md, 0.5rem);
        background: var(--dcf-alias-surface-layer-2, Canvas);
      }
      .harness-projects__seg-item {
        flex: 1;
        padding: 5px 6px;
        border-radius: var(--dcf-alias-radius-sm, 0.375rem);
        text-align: center;
        font-size: 11px;
        color: var(--dcf-alias-text-secondary, GrayText);
      }
      .harness-projects__seg-item.is-active {
        background: var(--dcf-alias-surface-elevated, Canvas);
        color: var(--dcf-alias-text-primary, CanvasText);
        font-weight: 600;
      }
      .harness-projects__muted {
        margin: 0;
        font-size: 10.5px;
        color: var(--dcf-alias-text-tertiary, GrayText);
        line-height: 1.4;
      }
      .harness-projects__rowline {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 7px 0;
        border-top: 1px solid var(--dcf-alias-border-default, transparent);
        font-size: 11.5px;
      }
      .harness-projects__rowline-label {
        font-weight: 600;
      }
      .harness-projects__rowline-desc {
        font-size: 10.5px;
        color: var(--dcf-alias-text-tertiary, GrayText);
      }
      .harness-projects__inspector-action {
        width: 100%;
        justify-content: center;
      }
      @media (max-width: 1280px) {
        .harness-projects__layout {
          grid-template-columns: minmax(160px, 200px) minmax(0, 1fr);
        }
        .harness-projects__inspector {
          grid-column: 1 / -1;
        }
      }
      @media (max-width: 1024px) {
        .harness-projects__layout {
          grid-template-columns: minmax(0, 1fr);
        }
        .harness-projects__sidebar {
          flex-direction: row;
          flex-wrap: wrap;
          align-items: center;
        }
      }
      .harness-projects__overlay {
        position: fixed;
        inset: 0;
        z-index: var(--dcf-z-overlay, 1000);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: var(--dcf-alias-space-4, 1rem);
        background: var(--dcf-alias-surface-scrim, color-mix(in srgb, CanvasText 40%, transparent));
      }
      .harness-projects__dialog {
        width: min(640px, 100%);
        max-height: min(90vh, 720px);
        overflow: auto;
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 16%, transparent));
        border-radius: var(--dcf-alias-radius-lg, 0.875rem);
        background: var(--dcf-alias-surface-elevated, Canvas);
        box-shadow: var(--dcf-alias-elevation-overlay, 0 24px 48px rgba(0, 0, 0, 0.24));
      }
      .harness-projects__form {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
        gap: var(--dcf-alias-space-3, 0.75rem);
        padding: var(--dcf-alias-space-4, 1rem);
      }
      .harness-projects__form-title,
      .harness-projects__form-error,
      .harness-projects__form-actions,
      .harness-projects__field--wide {
        grid-column: 1 / -1;
      }
      .harness-projects__form-title {
        margin: 0;
        font-size: 1rem;
      }
      .harness-projects__form-error {
        margin: 0;
        color: var(--dcf-alias-state-danger, ActiveText);
      }
      .harness-projects__confirm {
        grid-column: 1 / -1;
        display: flex;
        flex-direction: column;
        gap: var(--dcf-alias-space-2, 0.5rem);
        padding: var(--dcf-alias-space-2, 0.5rem);
        border: 1px solid var(--dcf-alias-state-warning, Mark);
        border-radius: var(--dcf-alias-radius-md, 0.625rem);
        background: var(--dcf-alias-state-warning-soft, transparent);
      }
      .harness-projects__confirm-text {
        margin: 0;
        font-size: 0.82rem;
      }
      .harness-projects__field {
        display: flex;
        flex-direction: column;
        gap: 0.25rem;
        font-size: 0.85rem;
      }
      .harness-projects__field input,
      .harness-projects__field textarea,
      .harness-projects__field select {
        min-height: 36px;
        padding: 0.4rem 0.55rem;
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 20%, transparent));
        border-radius: var(--dcf-alias-radius-md, 0.625rem);
        background: var(--dcf-alias-surface-canvas, Canvas);
        color: inherit;
        font: inherit;
      }
      .harness-projects__field textarea {
        min-height: 6rem;
        resize: vertical;
      }
      .harness-projects__form-actions {
        display: flex;
        gap: var(--dcf-alias-space-2, 0.5rem);
      }
      @media (max-width: 1024px) {
        .harness-projects__list {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
      }
      @media (max-width: 640px) {
        .harness-projects {
          padding: var(--dcf-alias-space-2, 0.5rem);
        }
        .harness-projects__summary {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
        .harness-projects__list {
          grid-template-columns: minmax(0, 1fr);
        }
        .harness-projects__form {
          grid-template-columns: minmax(0, 1fr);
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .harness-projects__button {
          transition: none;
        }
      }
    `,
  ],
})
export class HarnessProjectsPage {
  private readonly api = inject(HarnessUiApi);
  private readonly destroyRef = inject(DestroyRef);
  private readonly fb = inject(FormBuilder);
  private readonly translate = inject(TranslateService);
  private readonly nameInput = viewChild<ElementRef<HTMLInputElement>>('projectNameInput');
  private readonly dialogRef = viewChild<ElementRef<HTMLElement>>('dialog');

  private lastTrigger: HTMLElement | null = null;

  readonly projects = signal<ProjectView[]>([]);
  readonly tasks = signal<TaskView[]>([]);
  readonly workspaces = signal<WorkspaceView[]>([]);
  readonly costRows = signal<readonly HarnessCostRow[]>([]);
  readonly search = signal('');
  readonly selectedProjectId = signal<string | null>(null);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly saving = signal(false);
  readonly formError = signal<string | null>(null);
  readonly mode = signal<EditorMode>('idle');
  readonly editingId = signal<string | null>(null);
  readonly pendingReassign = signal<{ from: string; to: string } | null>(null);

  readonly summary = computed(() => {
    const tasks = this.tasks();
    let open = 0;
    let blocked = 0;
    let done = 0;
    let running = 0;
    for (const task of tasks) {
      if (task.status === 'done') {
        done += 1;
      } else if (task.status === 'cancelled') {
        continue;
      } else {
        open += 1;
        if (task.status === 'blocked') blocked += 1;
        if (task.status === 'in_progress') running += 1;
      }
    }
    const withWorkspace = this.projects().filter((project) => Boolean(project.workspaceId)).length;
    return { total: this.projects().length, open, blocked, done, running, withWorkspace };
  });

  readonly filteredProjects = computed(() => {
    const query = this.search().trim().toLowerCase();
    if (!query) return this.projects();
    return this.projects().filter(
      (project) =>
        project.name.toLowerCase().includes(query) ||
        project.key.toLowerCase().includes(query) ||
        (project.description ?? '').toLowerCase().includes(query)
    );
  });

  readonly selectedProject = computed<ProjectView | null>(() => {
    const id = this.selectedProjectId();
    return this.projects().find((project) => project.id === id) ?? this.projects()[0] ?? null;
  });

  readonly totalSpend = computed(() => this.money(this.costRows().reduce((sum, row) => sum + (row.totalCost ?? 0), 0)));

  readonly runningByProject = computed(() => this.countByProject('in_progress'));
  readonly blockedByProject = computed(() => this.countByProject('blocked'));

  readonly openByProject = computed(() => {
    const counts = new Map<string, number>();
    for (const task of this.tasks()) {
      if (task.status === 'done' || task.status === 'cancelled') continue;
      const projectId = task.projectId;
      if (!projectId) continue;
      counts.set(projectId, (counts.get(projectId) ?? 0) + 1);
    }
    return counts;
  });

  /** Counts tasks in one status per project id. */
  private countByProject(status: TaskView['status']): Map<string, number> {
    const counts = new Map<string, number>();
    for (const task of this.tasks()) {
      if (task.status !== status || !task.projectId) continue;
      counts.set(task.projectId, (counts.get(task.projectId) ?? 0) + 1);
    }
    return counts;
  }

  onSearch(event: Event): void {
    this.search.set((event.target as HTMLInputElement).value);
  }

  selectProject(project: ProjectView): void {
    this.selectedProjectId.set(project.id);
  }

  workspaceLabel(project: ProjectView): string {
    if (!project.workspaceId) return this.translate.instant('harness.projects.card.noWorkspace');
    const workspace = this.workspaces().find((row) => row.workspaceId === project.workspaceId);
    if (!workspace) return project.key;
    const path = workspace.path ?? workspace.title;
    const tail = path.split(/[/\\]/).filter(Boolean).pop();
    return tail ?? workspace.title ?? project.key;
  }

  private money(value: number): string {
    try {
      return new Intl.NumberFormat([], { style: 'currency', currency: 'USD' }).format(value);
    } catch {
      return `$${value.toFixed(2)}`;
    }
  }

  private projectCost(projectId: string): number {
    return this.costRows().reduce((sum, row) => (row.projectId === projectId ? sum + (row.totalCost ?? 0) : sum), 0);
  }

  spendFor(projectId: string): string {
    return this.money(this.projectCost(projectId));
  }

  agentsFor(projectId: string): readonly string[] {
    const names = new Set<string>();
    for (const task of this.tasks()) {
      if (task.projectId !== projectId) continue;
      if (task.assignee) names.add(task.assignee);
    }
    return [...names].slice(0, 5);
  }

  topAgent(projectId: string): string {
    const counts = new Map<string, number>();
    for (const task of this.tasks()) {
      if (task.projectId !== projectId || !task.assignee) continue;
      counts.set(task.assignee, (counts.get(task.assignee) ?? 0) + 1);
    }
    let best = '';
    let bestCount = 0;
    for (const [name, count] of counts) {
      if (count > bestCount) {
        best = name;
        bestCount = count;
      }
    }
    return best || this.translate.instant('harness.projects.table.none');
  }

  healthTone(project: ProjectView): 'success' | 'warning' | 'danger' {
    if (!project.workspaceId) return 'warning';
    if ((this.blockedByProject().get(project.id) ?? 0) > 0) return 'warning';
    return 'success';
  }

  healthLabel(project: ProjectView): string {
    const tone = this.healthTone(project);
    return this.translate.instant(
      tone === 'success'
        ? 'harness.projects.health.healthy'
        : tone === 'warning'
          ? 'harness.projects.health.attention'
          : 'harness.projects.health.blocked'
    );
  }

  initials(label: string): string {
    const words = label
      .replace(/[^\p{L}\p{N}\s]/gu, ' ')
      .split(/\s+/)
      .filter(Boolean);
    if (!words.length) return '–';
    if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
    return (words[0][0] + words[1][0]).toUpperCase();
  }

  projectMarkStyle(project: ProjectView): { background: string } {
    let hash = 0;
    for (const char of project.name) hash = (hash * 31 + char.charCodeAt(0)) % 360;
    return {
      background: `linear-gradient(135deg, hsl(${hash} 70% 56%), hsl(${(hash + 40) % 360} 64% 62%))`,
    };
  }

  readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(160)]],
    key: ['', [Validators.required, Validators.maxLength(40)]],
    description: [''],
    workspaceId: [''],
    defaultBranch: [''],
    visibility: ['team'],
  });

  constructor() {
    this.load();
    this.loadWorkspaces();
    this.loadCosts();
  }

  private loadCosts(): void {
    if (typeof this.api.aiCostRows !== 'function') {
      this.costRows.set([]);
      return;
    }
    this.api
      .aiCostRows()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (rows) => this.costRows.set(rows ?? []),
        error: () => this.costRows.set([]),
      });
  }

  /**
   * @description Load the registered workspace catalog backing the picker.
   * @returns {void}
   */
  loadWorkspaces(): void {
    this.api
      .workspaces()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (workspaces) => this.workspaces.set(workspaces),
        error: () => this.workspaces.set([]),
      });
  }

  load(): void {
    this.loading.set(true);
    this.error.set(null);
    this.api
      .projects()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (projects) => {
          this.projects.set(projects);
          if (!this.selectedProjectId() && projects.length) {
            this.selectedProjectId.set(projects[0].id);
          }
          this.loading.set(false);
          this.loadTasks();
        },
        error: (error: unknown) => {
          this.error.set(harnessErrorMessage(error));
          this.loading.set(false);
        },
      });
  }

  /**
   * @description Load the task list used to derive per-project metrics.
   * @summary Populates {@link HarnessProjectsPage.tasks}; a failed request
   * falls back to an empty list so the cards still render.
   * @returns {void}
   */
  loadTasks(): void {
    this.api
      .tasks()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (tasks) => this.tasks.set(tasks),
        error: () => this.tasks.set([]),
      });
  }

  /**
   * @description Open the dialog in create mode with a blank form.
   * @param {Event} [trigger] - the event that opened the dialog, remembered so
   * focus can be restored on close.
   * @returns {void}
   */
  startCreate(trigger?: Event): void {
    this.rememberTrigger(trigger);
    this.mode.set('create');
    this.editingId.set(null);
    this.formError.set(null);
    this.pendingReassign.set(null);
    this.form.reset({
      name: '',
      key: '',
      description: '',
      workspaceId: '',
      defaultBranch: '',
      visibility: 'team',
    });
    this.focusName();
  }

  /**
   * @description Open the dialog in edit mode pre-filled from a project.
   * @param {ProjectView} project - the project to edit.
   * @param {Event} [trigger] - the event that opened the dialog, remembered for
   * focus restoration.
   * @returns {void}
   */
  startEdit(project: ProjectView, trigger?: Event): void {
    this.rememberTrigger(trigger);
    this.mode.set('edit');
    this.editingId.set(project.id);
    this.formError.set(null);
    this.pendingReassign.set(null);
    this.form.reset({
      name: project.name,
      key: project.key,
      description: project.description ?? '',
      workspaceId: project.workspaceId ?? '',
      defaultBranch: project.defaultBranch ?? '',
      visibility: project.visibility,
    });
    this.focusName();
  }

  cancel(): void {
    this.mode.set('idle');
    this.editingId.set(null);
    this.formError.set(null);
    this.pendingReassign.set(null);
    this.restoreTrigger();
  }

  /**
   * @description Apply the pending reassign after the inline confirmation.
   * @returns {void}
   */
  confirmReassign(): void {
    this.save(true);
  }

  /**
   * @description Discard the pending reassign confirmation.
   * @returns {void}
   */
  cancelReassign(): void {
    this.pendingReassign.set(null);
  }

  /**
   * @description Create or update the project.
   * @summary A create carries the workspace in the create body. An edit saves
   * the non-workspace fields through `updateProject`, then reconciles a changed
   * assignment through the P9-N assign/clear endpoints. Moving a project from
   * one workspace to another asks for inline confirmation first.
   * @param {boolean} [reassignConfirmed] - whether the user confirmed a move.
   * @returns {void}
   */
  save(reassignConfirmed = false): void {
    if (this.form.invalid || this.saving()) return;
    const value = this.form.getRawValue();
    const id = this.editingId();
    const editing = this.mode() === 'edit' && Boolean(id);
    const current = editing ? (this.projects().find((project) => project.id === id)?.workspaceId ?? '') : '';
    const next = value.workspaceId.trim();
    if (editing && next !== current && current && !reassignConfirmed) {
      this.pendingReassign.set({ from: current, to: next });
      return;
    }
    this.pendingReassign.set(null);
    const base = {
      name: value.name.trim(),
      key: value.key.trim(),
      description: value.description.trim() || undefined,
      defaultBranch: value.defaultBranch.trim() || undefined,
      visibility: value.visibility as ProjectVisibility,
    };
    this.saving.set(true);
    this.formError.set(null);
    if (!editing) {
      const body: CreateProjectRequest = { ...base, workspaceId: next || undefined };
      this.api
        .createProject(body)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: () => {
            this.saving.set(false);
            this.cancel();
            this.load();
          },
          error: (error: unknown) => {
            this.saving.set(false);
            this.formError.set(harnessErrorMessage(error));
          },
        });
      return;
    }
    this.api
      .updateProject(id as string, base as UpdateProjectRequest)
      .pipe(
        switchMap((updated) => {
          if (next === current) return of(updated);
          const workspace$ = next
            ? this.api.assignProjectWorkspace(id as string, next, reassignConfirmed)
            : this.api.clearProjectWorkspace(id as string);
          return workspace$.pipe(switchMap((assigned) => of({ ...updated, workspaceId: assigned.workspaceId })));
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: () => {
          this.saving.set(false);
          this.cancel();
          this.load();
        },
        error: (error: unknown) => {
          this.saving.set(false);
          this.formError.set(harnessErrorMessage(error));
        },
      });
  }

  /**
   * @description Close the dialog when the backdrop itself is clicked.
   * @param {MouseEvent} event - the backdrop click event.
   * @returns {void}
   */
  onOverlayClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) this.cancel();
  }

  /**
   * @description Handle dialog keyboard behavior.
   * @summary Closes on Escape and traps Tab focus within the dialog.
   * @param {KeyboardEvent} event - the keydown event inside the dialog.
   * @returns {void}
   */
  onDialogKey(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      event.preventDefault();
      this.cancel();
      return;
    }
    if (event.key !== 'Tab') return;
    const dialog = this.dialogRef()?.nativeElement;
    if (!dialog) return;
    const focusable = Array.from(
      dialog.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
    );
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  private rememberTrigger(trigger?: Event): void {
    const target = trigger?.currentTarget;
    if (target instanceof HTMLElement) {
      this.lastTrigger = target;
      return;
    }
    if (typeof document !== 'undefined' && document.activeElement instanceof HTMLElement) {
      this.lastTrigger = document.activeElement;
    }
  }

  private restoreTrigger(): void {
    const trigger = this.lastTrigger;
    this.lastTrigger = null;
    if (trigger) {
      setTimeout(() => trigger.focus(), 0);
    }
  }

  private focusName(): void {
    setTimeout(() => this.nameInput()?.nativeElement?.focus(), 0);
  }
}
