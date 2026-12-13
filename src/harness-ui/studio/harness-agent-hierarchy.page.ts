import { ChangeDetectionStrategy, Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DcfTranslatePipe } from '@decaf-ts/for-angular';
import { HarnessUiApi } from '../api/harness-api.service';
import { harnessErrorMessage } from '../api/errors';
import type {
  AddAgentHierarchyNodeRequest,
  AgentHierarchyValidationIssue,
  AgentHierarchyView,
  AgentProfileView,
  ResolvedAgentHierarchy,
  ResolvedAgentHierarchyNode,
  UpdateAgentHierarchyNodeRequest,
  UpdateAgentHierarchyRequest,
} from '../api/types';

interface ResolvedRow {
  node: ResolvedAgentHierarchyNode;
  depth: number;
}

function flattenResolved(node: ResolvedAgentHierarchyNode, depth = 0, rows: ResolvedRow[] = []): ResolvedRow[] {
  rows.push({ node, depth });
  for (const child of node.children ?? []) flattenResolved(child, depth + 1, rows);
  return rows;
}

function validationIssues(error: unknown): AgentHierarchyValidationIssue[] {
  const body = (error as { error?: unknown } | null)?.error;
  if (!body || typeof body !== 'object') return [];
  const issues = (body as { issues?: unknown }).issues;
  if (!Array.isArray(issues)) return [];
  return issues.filter(
    (issue): issue is AgentHierarchyValidationIssue =>
      !!issue &&
      typeof issue === 'object' &&
      typeof (issue as AgentHierarchyValidationIssue).code === 'string' &&
      typeof (issue as AgentHierarchyValidationIssue).message === 'string'
  );
}

/**
 * @description Studio agent hierarchy builder (`ngx-decaf-harness-agent-hierarchy`).
 * @summary Creates, edits, reorders, and deletes persisted agent hierarchies
 * against the P9-P `/hierarchies` API. The left pane lists hierarchies; the
 * right pane edits the selected one: metadata (name, description, orchestrator
 * root, depth and node limits), the nested node tree (add child agents from the
 * existing agent profiles, reorder siblings, per-node label/instruction
 * overrides, subtree removal), a resolved-tree preview, and a deep link to the
 * P9-C team-run surface that executes the tree with `hierarchyId`.
 *
 * Backend 422 validation payloads (`cycle`, `depth`, `duplicates`) are rendered
 * inline, and unsaved metadata plus hierarchy/node deletion are confirmed.
 * Stable `data-testid` selectors (`studio-hierarchy-page`, `hierarchy-empty`,
 * `hierarchy-new`, `hierarchy-create`, `hierarchy-list`, `hierarchy-item`,
 * `hierarchy-metadata`, `hierarchy-save`, `hierarchy-delete`,
 * `hierarchy-add-child`, `hierarchy-node`, `hierarchy-node-up`,
 * `hierarchy-node-down`, `hierarchy-node-instructions`,
 * `hierarchy-node-remove`, `hierarchy-issues`, `hierarchy-resolved`,
 * `hierarchy-run`) are the QA/e2e contract.
 *
 * @class HarnessAgentHierarchyPage
 * @category Harness UI
 */
@Component({
  selector: 'ngx-decaf-harness-agent-hierarchy',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, RouterLink, DcfTranslatePipe],
  host: { class: 'harness-hierarchy' },
  template: `
    <section class="harness-hierarchy" data-testid="studio-hierarchy-page" [attr.aria-busy]="busy()">
      <header class="harness-hierarchy__header">
        <div class="harness-hierarchy__heading">
          <h1 class="harness-hierarchy__title">
            {{ 'harness.studio.hierarchy.title' | translate }}
          </h1>
          <p class="harness-hierarchy__subtitle">
            {{ 'harness.studio.hierarchy.subtitle' | translate }}
          </p>
        </div>
        <nav class="harness-hierarchy__actions" [attr.aria-label]="'harness.studio.hierarchy.nav.label' | translate">
          <a
            class="harness-hierarchy__button harness-hierarchy__link"
            routerLink="/studio/agents"
            data-testid="hierarchy-back-to-agents"
          >
            {{ 'harness.studio.hierarchy.agents' | translate }}
          </a>
          <a
            class="harness-hierarchy__button harness-hierarchy__link"
            routerLink="/studio/team-run"
            data-testid="hierarchy-team-run-link"
          >
            {{ 'harness.studio.hierarchy.teamRun' | translate }}
          </a>
        </nav>
      </header>

      @if (error()) {
        <p class="harness-hierarchy__alert" role="alert" data-testid="hierarchy-error">
          {{ error() }}
        </p>
      }
      @if (issues().length) {
        <div class="harness-hierarchy__issues" role="alert" data-testid="hierarchy-issues">
          <p class="harness-hierarchy__issues-title" role="heading" aria-level="2">
            {{ 'harness.studio.hierarchy.issues.title' | translate }}
          </p>
          <ul role="list">
            @for (issue of issues(); track issue.code + issue.message) {
              <li class="harness-hierarchy__issue" [attr.data-issue-code]="issue.code">
                <span class="harness-hierarchy__issue-code">{{ issue.code }}</span>
                <span>{{ issue.message }}</span>
              </li>
            }
          </ul>
        </div>
      }
      @if (message()) {
        <p class="harness-hierarchy__status" role="status" data-testid="hierarchy-status">
          {{ message() | translate }}
        </p>
      }

      @if (confirmDiscard()) {
        <div
          class="harness-hierarchy__confirm"
          role="group"
          [attr.aria-label]="'harness.studio.hierarchy.discard.aria' | translate"
        >
          <p class="harness-hierarchy__confirm-text">
            {{ 'harness.studio.hierarchy.discard.prompt' | translate }}
          </p>
          <div class="harness-hierarchy__confirm-actions">
            <button
              type="button"
              class="harness-hierarchy__button harness-hierarchy__button--danger"
              data-testid="hierarchy-discard-confirm"
              (click)="confirmDiscardAction()"
            >
              {{ 'harness.studio.hierarchy.discard.confirm' | translate }}
            </button>
            <button
              type="button"
              class="harness-hierarchy__button"
              data-testid="hierarchy-discard-cancel"
              (click)="cancelDiscard()"
            >
              {{ 'harness.studio.hierarchy.discard.cancel' | translate }}
            </button>
          </div>
        </div>
      }

      <div class="harness-hierarchy__body">
        <aside class="harness-hierarchy__aside">
          <div class="harness-hierarchy__aside-head">
            <h2 class="harness-hierarchy__subtitle-strong">
              {{ 'harness.studio.hierarchy.list.title' | translate }}
            </h2>
            <button
              type="button"
              class="harness-hierarchy__button harness-hierarchy__button--primary"
              data-testid="hierarchy-new"
              [disabled]="busy()"
              (click)="requestNew()"
            >
              {{ 'harness.studio.hierarchy.action.new' | translate }}
            </button>
          </div>

          @if (!hierarchies().length) {
            <div class="harness-hierarchy__empty" role="status" data-testid="hierarchy-empty">
              <p class="harness-hierarchy__empty-title">
                {{ 'harness.studio.hierarchy.empty.title' | translate }}
              </p>
              <p class="harness-hierarchy__empty-text">
                {{ 'harness.studio.hierarchy.empty.text' | translate }}
              </p>
            </div>
          } @else {
            <ul class="harness-hierarchy__list" role="list" data-testid="hierarchy-list">
              @for (hierarchy of hierarchies(); track hierarchy.id) {
                <li>
                  <button
                    type="button"
                    class="harness-hierarchy__item"
                    [class.harness-hierarchy__item--active]="hierarchy.id === selected()?.id && !isNew()"
                    [attr.data-testid]="'hierarchy-item'"
                    [attr.data-hierarchy-id]="hierarchy.id"
                    [attr.aria-current]="hierarchy.id === selected()?.id && !isNew() ? 'true' : null"
                    (click)="requestSelect(hierarchy)"
                  >
                    <span class="harness-hierarchy__item-name">{{ hierarchy.name }}</span>
                    <span class="harness-hierarchy__item-meta">
                      {{ hierarchy.nodeCount }} {{ 'harness.studio.hierarchy.list.nodes' | translate }} ·
                      {{ 'harness.studio.hierarchy.list.depth' | translate }} {{ hierarchy.maxDepth }}
                    </span>
                  </button>
                </li>
              }
            </ul>
          }
        </aside>

        <div class="harness-hierarchy__editor">
          @if (!agents().length) {
            <p class="harness-hierarchy__empty" role="status">
              {{ 'harness.studio.hierarchy.noAgents' | translate }}
            </p>
          }

          @if (isNew()) {
            <section class="harness-hierarchy__panel" data-testid="hierarchy-create-panel">
              <h2 class="harness-hierarchy__panel-title">
                {{ 'harness.studio.hierarchy.new.title' | translate }}
              </h2>
              <form class="harness-hierarchy__form" (submit)="$event.preventDefault(); createHierarchy()">
                <label class="harness-hierarchy__field">
                  <span>{{ 'harness.studio.hierarchy.field.name' | translate }}</span>
                  <input
                    class="harness-hierarchy__input"
                    type="text"
                    name="name"
                    data-testid="hierarchy-name"
                    [ngModel]="name()"
                    (ngModelChange)="name.set($event)"
                  />
                </label>
                <label class="harness-hierarchy__field">
                  <span>{{ 'harness.studio.hierarchy.field.description' | translate }}</span>
                  <textarea
                    class="harness-hierarchy__input"
                    rows="2"
                    name="description"
                    data-testid="hierarchy-description"
                    [ngModel]="description()"
                    (ngModelChange)="description.set($event)"
                  ></textarea>
                </label>
                <div class="harness-hierarchy__row">
                  <label class="harness-hierarchy__field">
                    <span>{{ 'harness.studio.hierarchy.field.root' | translate }}</span>
                    <select
                      class="harness-hierarchy__input"
                      name="root"
                      data-testid="hierarchy-root"
                      [ngModel]="rootAgentId()"
                      (ngModelChange)="rootAgentId.set($event)"
                    >
                      <option value="" disabled>
                        {{ 'harness.studio.hierarchy.field.rootPlaceholder' | translate }}
                      </option>
                      @for (agent of agents(); track agent.id) {
                        <option [value]="agent.id">{{ agent.name }}</option>
                      }
                    </select>
                  </label>
                  <label class="harness-hierarchy__field">
                    <span>{{ 'harness.studio.hierarchy.field.maxDepth' | translate }}</span>
                    <input
                      class="harness-hierarchy__input"
                      type="number"
                      min="1"
                      name="maxDepth"
                      data-testid="hierarchy-max-depth"
                      [ngModel]="maxDepth()"
                      (ngModelChange)="maxDepth.set($event)"
                    />
                  </label>
                  <label class="harness-hierarchy__field">
                    <span>{{ 'harness.studio.hierarchy.field.maxNodes' | translate }}</span>
                    <input
                      class="harness-hierarchy__input"
                      type="number"
                      min="1"
                      name="maxNodes"
                      data-testid="hierarchy-max-nodes"
                      [ngModel]="maxNodes()"
                      (ngModelChange)="maxNodes.set($event)"
                    />
                  </label>
                </div>
                <div class="harness-hierarchy__form-actions">
                  <button
                    type="submit"
                    class="harness-hierarchy__button harness-hierarchy__button--primary"
                    data-testid="hierarchy-create"
                    [disabled]="!canCreate() || busy()"
                  >
                    {{ 'harness.studio.hierarchy.action.create' | translate }}
                  </button>
                  <button
                    type="button"
                    class="harness-hierarchy__button"
                    data-testid="hierarchy-create-cancel"
                    (click)="cancelNew()"
                  >
                    {{ 'harness.studio.hierarchy.action.cancel' | translate }}
                  </button>
                </div>
              </form>
            </section>
          } @else if (selected(); as hierarchy) {
            <section class="harness-hierarchy__panel" data-testid="hierarchy-metadata">
              <div class="harness-hierarchy__panel-head">
                <h2 class="harness-hierarchy__panel-title">{{ hierarchy.name }}</h2>
                @if (dirty()) {
                  <span class="harness-hierarchy__dirty" data-testid="hierarchy-dirty" role="status">
                    {{ 'harness.studio.hierarchy.metadata.unsaved' | translate }}
                  </span>
                }
              </div>
              <form class="harness-hierarchy__form" (submit)="$event.preventDefault(); saveMetadata()">
                <div class="harness-hierarchy__row">
                  <label class="harness-hierarchy__field">
                    <span>{{ 'harness.studio.hierarchy.field.name' | translate }}</span>
                    <input
                      class="harness-hierarchy__input"
                      type="text"
                      name="editName"
                      data-testid="hierarchy-name"
                      [ngModel]="name()"
                      (ngModelChange)="name.set($event)"
                    />
                  </label>
                  <label class="harness-hierarchy__field">
                    <span>{{ 'harness.studio.hierarchy.field.root' | translate }}</span>
                    <select
                      class="harness-hierarchy__input"
                      name="editRoot"
                      data-testid="hierarchy-root"
                      [ngModel]="rootAgentId()"
                      (ngModelChange)="rootAgentId.set($event)"
                    >
                      @for (agent of agents(); track agent.id) {
                        <option [value]="agent.id">{{ agent.name }}</option>
                      }
                    </select>
                  </label>
                </div>
                <label class="harness-hierarchy__field">
                  <span>{{ 'harness.studio.hierarchy.field.description' | translate }}</span>
                  <textarea
                    class="harness-hierarchy__input"
                    rows="2"
                    name="editDescription"
                    data-testid="hierarchy-description"
                    [ngModel]="description()"
                    (ngModelChange)="description.set($event)"
                  ></textarea>
                </label>
                <div class="harness-hierarchy__row">
                  <label class="harness-hierarchy__field">
                    <span>{{ 'harness.studio.hierarchy.field.maxDepth' | translate }}</span>
                    <input
                      class="harness-hierarchy__input"
                      type="number"
                      min="1"
                      name="editMaxDepth"
                      data-testid="hierarchy-max-depth"
                      [ngModel]="maxDepth()"
                      (ngModelChange)="maxDepth.set($event)"
                    />
                  </label>
                  <label class="harness-hierarchy__field">
                    <span>{{ 'harness.studio.hierarchy.field.maxNodes' | translate }}</span>
                    <input
                      class="harness-hierarchy__input"
                      type="number"
                      min="1"
                      name="editMaxNodes"
                      data-testid="hierarchy-max-nodes"
                      [ngModel]="maxNodes()"
                      (ngModelChange)="maxNodes.set($event)"
                    />
                  </label>
                </div>
                <div class="harness-hierarchy__form-actions">
                  <button
                    type="submit"
                    class="harness-hierarchy__button harness-hierarchy__button--primary"
                    data-testid="hierarchy-save"
                    [disabled]="!dirty() || busy()"
                  >
                    {{ 'harness.studio.hierarchy.action.save' | translate }}
                  </button>
                  <button
                    type="button"
                    class="harness-hierarchy__button harness-hierarchy__button--danger"
                    data-testid="hierarchy-delete"
                    [disabled]="busy()"
                    (click)="requestDeleteHierarchy()"
                  >
                    {{ 'harness.studio.hierarchy.action.delete' | translate }}
                  </button>
                </div>
              </form>

              @if (confirmDeleteHierarchy()) {
                <div
                  class="harness-hierarchy__confirm"
                  role="group"
                  [attr.aria-label]="'harness.studio.hierarchy.delete.aria' | translate"
                >
                  <p class="harness-hierarchy__confirm-text">
                    {{ 'harness.studio.hierarchy.delete.prompt' | translate: { name: hierarchy.name } }}
                  </p>
                  <div class="harness-hierarchy__confirm-actions">
                    <button
                      type="button"
                      class="harness-hierarchy__button harness-hierarchy__button--danger"
                      data-testid="hierarchy-delete-confirm"
                      [disabled]="busy()"
                      (click)="deleteHierarchy()"
                    >
                      {{ 'harness.studio.hierarchy.delete.confirm' | translate }}
                    </button>
                    <button
                      type="button"
                      class="harness-hierarchy__button"
                      data-testid="hierarchy-delete-cancel"
                      (click)="confirmDeleteHierarchy.set(false)"
                    >
                      {{ 'harness.studio.hierarchy.action.cancel' | translate }}
                    </button>
                  </div>
                </div>
              }
            </section>

            <section class="harness-hierarchy__panel" data-testid="hierarchy-tree">
              <div class="harness-hierarchy__panel-head">
                <h2 class="harness-hierarchy__panel-title">
                  {{ 'harness.studio.hierarchy.tree.title' | translate }}
                </h2>
                <span class="harness-hierarchy__meta"> {{ hierarchy.nodeCount }} / {{ hierarchy.maxNodes }} </span>
              </div>

              <div class="harness-hierarchy__add">
                <label class="harness-hierarchy__field">
                  <span>{{ 'harness.studio.hierarchy.add.parent' | translate }}</span>
                  <select
                    class="harness-hierarchy__input"
                    name="addParent"
                    data-testid="hierarchy-add-parent"
                    [ngModel]="addParentId() ?? ''"
                    (ngModelChange)="addParentId.set($event || undefined)"
                  >
                    <option value="">
                      {{
                        rootNode()?.label ||
                          (rootNode()?.agentProfileId
                            ? agentName(rootNode()!.agentProfileId!)
                            : ('harness.studio.hierarchy.add.root' | translate))
                      }}
                    </option>
                    @for (node of childParentOptions(); track node.id) {
                      <option [value]="node.id">{{ node.label || agentName(node.agentProfileId) }}</option>
                    }
                  </select>
                </label>
                <label class="harness-hierarchy__field">
                  <span>{{ 'harness.studio.hierarchy.add.agent' | translate }}</span>
                  <select
                    class="harness-hierarchy__input"
                    name="addAgent"
                    data-testid="hierarchy-add-agent"
                    [ngModel]="addAgentId()"
                    (ngModelChange)="addAgentId.set($event)"
                  >
                    <option value="" disabled>{{ 'harness.studio.hierarchy.add.agentPlaceholder' | translate }}</option>
                    @for (agent of addableAgents(); track agent.id) {
                      <option [value]="agent.id">{{ agent.name }}</option>
                    }
                  </select>
                </label>
                <button
                  type="button"
                  class="harness-hierarchy__button harness-hierarchy__button--primary"
                  data-testid="hierarchy-add-child"
                  [disabled]="!addAgentId() || busy()"
                  (click)="addChild()"
                >
                  {{ 'harness.studio.hierarchy.add.button' | translate }}
                </button>
              </div>

              @if (!hierarchy.nodes.length) {
                <p class="harness-hierarchy__empty-text" role="status">
                  {{ 'harness.studio.hierarchy.tree.empty' | translate }}
                </p>
              }
              <ul
                class="harness-hierarchy__tree"
                role="tree"
                [attr.aria-label]="'harness.studio.hierarchy.tree.label' | translate"
              >
                @for (node of hierarchy.nodes; track node.id) {
                  <li
                    class="harness-hierarchy__node"
                    role="treeitem"
                    aria-selected="false"
                    [attr.aria-level]="node.depth + 1"
                    [attr.aria-expanded]="null"
                    [attr.data-testid]="'hierarchy-node'"
                    [attr.data-node-id]="node.id"
                    [attr.data-depth]="node.depth"
                    [style.paddingInlineStart.px]="8 + node.depth * 18"
                  >
                    <div class="harness-hierarchy__node-head">
                      <span class="harness-hierarchy__node-name">
                        {{ node.label || agentName(node.agentProfileId) }}
                      </span>
                      @if (!node.parentNodeId) {
                        <span class="harness-hierarchy__badge harness-hierarchy__badge--root">
                          {{ 'harness.studio.hierarchy.tree.root' | translate }}
                        </span>
                      }
                      <span class="harness-hierarchy__node-agent">{{ agentName(node.agentProfileId) }}</span>
                      @if (node.instructions) {
                        <span
                          class="harness-hierarchy__badge"
                          [attr.data-testid]="'hierarchy-node-has-instructions'"
                          [attr.data-node-id]="node.id"
                        >
                          {{ 'harness.studio.hierarchy.tree.instructionsBadge' | translate }}
                        </span>
                      }
                      <span class="harness-hierarchy__node-actions">
                        @if (node.parentNodeId) {
                          <button
                            type="button"
                            class="harness-hierarchy__icon"
                            [attr.data-testid]="'hierarchy-node-up'"
                            [attr.data-node-id]="node.id"
                            [disabled]="!canMove(node, -1) || busy()"
                            (click)="move(node, -1)"
                            [attr.aria-label]="'harness.studio.hierarchy.tree.moveUp' | translate"
                          >
                            ↑
                          </button>
                          <button
                            type="button"
                            class="harness-hierarchy__icon"
                            [attr.data-testid]="'hierarchy-node-down'"
                            [attr.data-node-id]="node.id"
                            [disabled]="!canMove(node, 1) || busy()"
                            (click)="move(node, 1)"
                            [attr.aria-label]="'harness.studio.hierarchy.tree.moveDown' | translate"
                          >
                            ↓
                          </button>
                        }
                        <button
                          type="button"
                          class="harness-hierarchy__button harness-hierarchy__button--small"
                          [attr.data-testid]="'hierarchy-node-instructions'"
                          [attr.data-node-id]="node.id"
                          (click)="toggleInstructions(node)"
                        >
                          {{ 'harness.studio.hierarchy.tree.instructions' | translate }}
                        </button>
                        @if (node.parentNodeId) {
                          <button
                            type="button"
                            class="harness-hierarchy__button harness-hierarchy__button--small harness-hierarchy__button--danger"
                            [attr.data-testid]="'hierarchy-node-remove'"
                            [attr.data-node-id]="node.id"
                            [disabled]="busy()"
                            (click)="requestRemoveNode(node.id)"
                          >
                            {{ 'harness.studio.hierarchy.tree.remove' | translate }}
                          </button>
                        }
                      </span>
                    </div>

                    @if (pendingRemoveNodeId() === node.id) {
                      <div
                        class="harness-hierarchy__confirm harness-hierarchy__confirm--inline"
                        role="group"
                        [attr.aria-label]="'harness.studio.hierarchy.remove.aria' | translate"
                      >
                        <p class="harness-hierarchy__confirm-text">
                          {{ 'harness.studio.hierarchy.remove.prompt' | translate }}
                        </p>
                        <div class="harness-hierarchy__confirm-actions">
                          <button
                            type="button"
                            class="harness-hierarchy__button harness-hierarchy__button--danger"
                            [attr.data-testid]="'hierarchy-node-remove-confirm'"
                            [attr.data-node-id]="node.id"
                            [disabled]="busy()"
                            (click)="removeNode(node.id)"
                          >
                            {{ 'harness.studio.hierarchy.remove.confirm' | translate }}
                          </button>
                          <button
                            type="button"
                            class="harness-hierarchy__button"
                            [attr.data-testid]="'hierarchy-node-remove-cancel'"
                            (click)="pendingRemoveNodeId.set(undefined)"
                          >
                            {{ 'harness.studio.hierarchy.action.cancel' | translate }}
                          </button>
                        </div>
                      </div>
                    }

                    @if (editingNodeId() === node.id) {
                      <form
                        class="harness-hierarchy__node-editor"
                        (submit)="$event.preventDefault(); saveNode(node.id)"
                      >
                        <label class="harness-hierarchy__field">
                          <span>{{ 'harness.studio.hierarchy.field.label' | translate }}</span>
                          <input
                            class="harness-hierarchy__input"
                            type="text"
                            name="nodeLabel"
                            [attr.data-testid]="'hierarchy-node-label-input'"
                            [attr.data-node-id]="node.id"
                            [ngModel]="labelDraft()"
                            (ngModelChange)="labelDraft.set($event)"
                          />
                        </label>
                        <label class="harness-hierarchy__field">
                          <span>{{ 'harness.studio.hierarchy.field.instructions' | translate }}</span>
                          <textarea
                            class="harness-hierarchy__input"
                            rows="3"
                            name="nodeInstructions"
                            [attr.data-testid]="'hierarchy-node-instructions-input'"
                            [attr.data-node-id]="node.id"
                            [ngModel]="instructionsDraft()"
                            (ngModelChange)="instructionsDraft.set($event)"
                          ></textarea>
                        </label>
                        <div class="harness-hierarchy__form-actions">
                          <button
                            type="submit"
                            class="harness-hierarchy__button harness-hierarchy__button--primary"
                            [attr.data-testid]="'hierarchy-node-save'"
                            [attr.data-node-id]="node.id"
                            [disabled]="busy()"
                          >
                            {{ 'harness.studio.hierarchy.action.save' | translate }}
                          </button>
                          <button
                            type="button"
                            class="harness-hierarchy__button"
                            [attr.data-testid]="'hierarchy-node-editor-cancel'"
                            (click)="editingNodeId.set(undefined)"
                          >
                            {{ 'harness.studio.hierarchy.action.cancel' | translate }}
                          </button>
                        </div>
                      </form>
                    }
                  </li>
                }
              </ul>
            </section>

            <section class="harness-hierarchy__panel" data-testid="hierarchy-resolved">
              <div class="harness-hierarchy__panel-head">
                <h2 class="harness-hierarchy__panel-title">
                  {{ 'harness.studio.hierarchy.resolved.title' | translate }}
                </h2>
                <div class="harness-hierarchy__panel-actions">
                  <button
                    type="button"
                    class="harness-hierarchy__button harness-hierarchy__button--small"
                    data-testid="hierarchy-resolve"
                    [disabled]="resolving()"
                    (click)="resolveSelected()"
                  >
                    {{ 'harness.studio.hierarchy.resolved.refresh' | translate }}
                  </button>
                  <a
                    class="harness-hierarchy__button harness-hierarchy__button--primary harness-hierarchy__link"
                    [routerLink]="['/studio/team-run']"
                    [queryParams]="{ hierarchy: hierarchy.id }"
                    data-testid="hierarchy-run"
                  >
                    {{ 'harness.studio.hierarchy.resolved.run' | translate }}
                  </a>
                </div>
              </div>
              @if (resolvedError()) {
                <p class="harness-hierarchy__alert" role="alert">{{ resolvedError() }}</p>
              } @else if (resolving()) {
                <p class="harness-hierarchy__empty-text" role="status">
                  {{ 'harness.studio.hierarchy.resolved.loading' | translate }}
                </p>
              } @else if (resolvedRows().length) {
                <ul
                  class="harness-hierarchy__resolved"
                  role="tree"
                  [attr.aria-label]="'harness.studio.hierarchy.resolved.label' | translate"
                >
                  @for (row of resolvedRows(); track row.node.nodeId) {
                    <li
                      role="treeitem"
                      aria-selected="false"
                      class="harness-hierarchy__resolved-row"
                      [attr.aria-level]="row.depth + 1"
                      [attr.data-testid]="'hierarchy-resolved-node'"
                      [attr.data-depth]="row.depth"
                      [style.paddingInlineStart.px]="8 + row.depth * 18"
                    >
                      <span class="harness-hierarchy__node-name">{{ row.node.label || row.node.name }}</span>
                      <span class="harness-hierarchy__node-agent">{{ row.node.name }} · {{ row.node.model }}</span>
                      @if (row.node.instructions) {
                        <span class="harness-hierarchy__resolved-instructions">{{ row.node.instructions }}</span>
                      }
                    </li>
                  }
                </ul>
              } @else {
                <p class="harness-hierarchy__empty-text" role="status">
                  {{ 'harness.studio.hierarchy.resolved.empty' | translate }}
                </p>
              }
            </section>
          } @else if (!isNew()) {
            <div class="harness-hierarchy__empty" role="status" data-testid="hierarchy-no-selection">
              <p class="harness-hierarchy__empty-title">
                {{ 'harness.studio.hierarchy.select.title' | translate }}
              </p>
              <p class="harness-hierarchy__empty-text">
                {{ 'harness.studio.hierarchy.select.text' | translate }}
              </p>
            </div>
          }
        </div>
      </div>
    </section>
  `,
  styles: [
    `
      :host {
        display: block;
        --harness-hierarchy-primary-fill: var(--dsw-static-blue-600, #2563eb);
        --harness-hierarchy-primary-on: var(--dcf-alias-brand-on-accent, #ffffff);
        --harness-hierarchy-danger-fg: #b91c1c;
      }
      :host-context(body[data-ds-dark-theme]) {
        --harness-hierarchy-danger-fg: #ff8080;
      }
      .harness-hierarchy {
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
        padding: 1rem;
        color: var(--dcf-alias-text-primary, CanvasText);
      }
      .harness-hierarchy__header {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 0.5rem;
        flex-wrap: wrap;
      }
      .harness-hierarchy__heading {
        display: flex;
        flex-direction: column;
        gap: 0.125rem;
      }
      .harness-hierarchy__title {
        margin: 0;
        font-size: 1.25rem;
        font-weight: 650;
      }
      .harness-hierarchy__subtitle {
        margin: 0;
        font-size: 0.8125rem;
        color: var(--dcf-alias-text-secondary, #6b7280);
      }
      .harness-hierarchy__actions {
        display: flex;
        align-items: center;
        gap: 0.375rem;
        flex-wrap: wrap;
      }
      .harness-hierarchy__button {
        padding: 0.375rem 0.625rem;
        border-radius: var(--dcf-alias-radius-md, 0.5rem);
        cursor: pointer;
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 16%, transparent));
        background: var(--dcf-alias-surface-elevated, Canvas);
        color: inherit;
        font: inherit;
      }
      .harness-hierarchy__button:disabled {
        opacity: 0.55;
        cursor: not-allowed;
      }
      .harness-hierarchy__button--primary {
        background: var(--harness-hierarchy-primary-fill);
        border-color: transparent;
        color: var(--harness-hierarchy-primary-on);
      }
      .harness-hierarchy__button--danger {
        color: var(--harness-hierarchy-danger-fg);
        border-color: currentColor;
      }
      .harness-hierarchy__button--small {
        padding: 0.1875rem 0.4375rem;
        font-size: 0.6875rem;
      }
      .harness-hierarchy__link {
        text-decoration: none;
        color: inherit;
      }
      .harness-hierarchy__alert {
        margin: 0;
        color: var(--harness-hierarchy-danger-fg);
        font-size: 0.8125rem;
      }
      .harness-hierarchy__status {
        margin: 0;
        color: var(--dcf-alias-state-success, #15803d);
        font-size: 0.8125rem;
      }
      .harness-hierarchy__issues {
        border: 1px solid var(--harness-hierarchy-danger-fg);
        border-radius: var(--dcf-alias-radius-md, 0.5rem);
        padding: 0.5rem 0.625rem;
      }
      .harness-hierarchy__issues-title {
        margin: 0 0 0.25rem;
        font-size: 0.75rem;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.04em;
        color: var(--harness-hierarchy-danger-fg);
      }
      .harness-hierarchy__issues ul {
        list-style: none;
        margin: 0;
        padding: 0;
        display: flex;
        flex-direction: column;
        gap: 0.25rem;
      }
      .harness-hierarchy__issue {
        display: flex;
        gap: 0.375rem;
        font-size: 0.75rem;
      }
      .harness-hierarchy__issue-code {
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.03em;
        color: var(--harness-hierarchy-danger-fg);
      }
      .harness-hierarchy__body {
        display: grid;
        grid-template-columns: minmax(13rem, 17rem) minmax(0, 1fr);
        gap: 0.75rem;
        align-items: start;
      }
      .harness-hierarchy__aside {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
      }
      .harness-hierarchy__aside-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 0.375rem;
      }
      .harness-hierarchy__subtitle-strong {
        margin: 0;
        font-size: 0.875rem;
        font-weight: 650;
      }
      .harness-hierarchy__list {
        list-style: none;
        margin: 0;
        padding: 0;
        display: flex;
        flex-direction: column;
        gap: 0.375rem;
      }
      .harness-hierarchy__item {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        width: 100%;
        padding: 0.5rem 0.625rem;
        border-radius: var(--dcf-alias-radius-md, 0.5rem);
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 14%, transparent));
        background: var(--dcf-alias-surface-elevated, Canvas);
        color: inherit;
        cursor: pointer;
        text-align: left;
      }
      .harness-hierarchy__item--active {
        border-color: var(--dcf-alias-brand-primary, #2563eb);
      }
      .harness-hierarchy__item-name {
        font-weight: 600;
        font-size: 0.8125rem;
      }
      .harness-hierarchy__item-meta {
        font-size: 0.6875rem;
        color: var(--dcf-alias-text-secondary, #6b7280);
      }
      .harness-hierarchy__empty {
        display: flex;
        flex-direction: column;
        gap: 0.25rem;
        padding: 0.75rem;
        border: 1px dashed var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 22%, transparent));
        border-radius: var(--dcf-alias-radius-md, 0.5rem);
      }
      .harness-hierarchy__empty-title {
        margin: 0;
        font-size: 0.875rem;
        font-weight: 650;
      }
      .harness-hierarchy__empty-text {
        margin: 0;
        font-size: 0.8125rem;
        color: var(--dcf-alias-text-secondary, #6b7280);
      }
      .harness-hierarchy__editor {
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
        min-width: 0;
      }
      .harness-hierarchy__panel {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 14%, transparent));
        border-radius: var(--dcf-alias-radius-lg, 0.75rem);
        padding: 0.75rem;
        background: var(--dcf-alias-surface-elevated, Canvas);
      }
      .harness-hierarchy__panel-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 0.5rem;
        flex-wrap: wrap;
      }
      .harness-hierarchy__panel-title {
        margin: 0;
        font-size: 0.9375rem;
        font-weight: 650;
      }
      .harness-hierarchy__panel-actions {
        display: flex;
        gap: 0.375rem;
        flex-wrap: wrap;
      }
      .harness-hierarchy__meta {
        font-size: 0.75rem;
        color: var(--dcf-alias-text-secondary, #6b7280);
      }
      .harness-hierarchy__dirty {
        font-size: 0.6875rem;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.04em;
        color: var(--dcf-alias-state-warning, #b45309);
      }
      .harness-hierarchy__form {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
      }
      .harness-hierarchy__row {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(9rem, 1fr));
        gap: 0.5rem;
      }
      .harness-hierarchy__field {
        display: flex;
        flex-direction: column;
        gap: 0.25rem;
        font-size: 0.8125rem;
      }
      .harness-hierarchy__input {
        padding: 0.375rem 0.5rem;
        border-radius: var(--dcf-alias-radius-md, 0.5rem);
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 16%, transparent));
        background: var(--dcf-alias-surface-elevated, Canvas);
        color: inherit;
        font: inherit;
      }
      .harness-hierarchy__form-actions {
        display: flex;
        gap: 0.375rem;
        flex-wrap: wrap;
      }
      .harness-hierarchy__confirm {
        display: flex;
        flex-direction: column;
        gap: 0.375rem;
        padding: 0.5rem 0.625rem;
        border: 1px solid var(--dcf-alias-state-warning, #b45309);
        border-radius: var(--dcf-alias-radius-md, 0.5rem);
      }
      .harness-hierarchy__confirm--inline {
        margin-top: 0.375rem;
      }
      .harness-hierarchy__confirm-text {
        margin: 0;
        font-size: 0.8125rem;
      }
      .harness-hierarchy__confirm-actions {
        display: flex;
        gap: 0.375rem;
        flex-wrap: wrap;
      }
      .harness-hierarchy__add {
        display: grid;
        grid-template-columns: minmax(8rem, 1fr) minmax(8rem, 1fr) auto;
        gap: 0.5rem;
        align-items: end;
      }
      .harness-hierarchy__tree,
      .harness-hierarchy__resolved {
        list-style: none;
        margin: 0;
        padding: 0;
        display: flex;
        flex-direction: column;
        gap: 0.25rem;
      }
      .harness-hierarchy__node {
        display: flex;
        flex-direction: column;
        gap: 0.375rem;
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 10%, transparent));
        border-radius: var(--dcf-alias-radius-md, 0.5rem);
        padding: 0.375rem 0.5rem;
      }
      .harness-hierarchy__node-head {
        display: flex;
        align-items: center;
        gap: 0.375rem;
        flex-wrap: wrap;
      }
      .harness-hierarchy__node-name {
        font-weight: 600;
        font-size: 0.8125rem;
      }
      .harness-hierarchy__node-agent {
        font-size: 0.6875rem;
        color: var(--dcf-alias-text-secondary, #6b7280);
      }
      .harness-hierarchy__node-actions {
        display: flex;
        align-items: center;
        gap: 0.25rem;
        margin-inline-start: auto;
        flex-wrap: wrap;
      }
      .harness-hierarchy__icon {
        width: 1.75rem;
        height: 1.75rem;
        border-radius: var(--dcf-alias-radius-sm, 0.375rem);
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 16%, transparent));
        background: var(--dcf-alias-surface-elevated, Canvas);
        color: inherit;
        cursor: pointer;
      }
      .harness-hierarchy__icon:disabled {
        opacity: 0.45;
        cursor: not-allowed;
      }
      .harness-hierarchy__badge {
        font-size: 0.625rem;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.04em;
        padding: 0.0625rem 0.3125rem;
        border-radius: 999px;
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 20%, transparent));
      }
      .harness-hierarchy__badge--root {
        border-color: var(--dcf-alias-brand-primary, #2563eb);
        color: var(--dcf-alias-brand-primary, #2563eb);
      }
      .harness-hierarchy__node-editor {
        display: flex;
        flex-direction: column;
        gap: 0.375rem;
      }
      .harness-hierarchy__resolved-row {
        display: flex;
        align-items: baseline;
        gap: 0.5rem;
        flex-wrap: wrap;
        padding-block: 0.1875rem;
        border-bottom: 1px dashed var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 10%, transparent));
      }
      .harness-hierarchy__resolved-instructions {
        font-size: 0.6875rem;
        color: var(--dcf-alias-text-secondary, #6b7280);
        font-style: italic;
      }
      @media (max-width: 900px) {
        .harness-hierarchy__body {
          grid-template-columns: 1fr;
        }
        .harness-hierarchy__add {
          grid-template-columns: 1fr;
        }
      }
    `,
  ],
})
export class HarnessAgentHierarchyPage implements OnInit {
  private readonly api = inject(HarnessUiApi);
  private readonly destroyRef = inject(DestroyRef);
  private readonly route = inject(ActivatedRoute, { optional: true });

  readonly agents = signal<AgentProfileView[]>([]);
  readonly hierarchies = signal<AgentHierarchyView[]>([]);
  readonly selected = signal<AgentHierarchyView | undefined>(undefined);
  readonly resolved = signal<ResolvedAgentHierarchy | undefined>(undefined);

  readonly isNew = signal(false);
  readonly name = signal('');
  readonly description = signal('');
  readonly rootAgentId = signal('');
  readonly maxDepth = signal(3);
  readonly maxNodes = signal(32);

  readonly addParentId = signal<string | undefined>(undefined);
  readonly addAgentId = signal('');
  readonly editingNodeId = signal<string | undefined>(undefined);
  readonly instructionsDraft = signal('');
  readonly labelDraft = signal('');
  readonly pendingRemoveNodeId = signal<string | undefined>(undefined);
  readonly confirmDeleteHierarchy = signal(false);

  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly mutating = signal(false);
  readonly resolving = signal(false);
  readonly error = signal<string | undefined>(undefined);
  readonly issues = signal<AgentHierarchyValidationIssue[]>([]);
  readonly message = signal<string | undefined>(undefined);
  readonly resolvedError = signal<string | undefined>(undefined);

  readonly confirmDiscard = signal(false);
  private pendingSelectId: string | undefined;
  private pendingNew = false;
  private requestedHierarchyId: string | undefined;

  readonly busy = computed(() => this.loading() || this.saving() || this.mutating() || this.resolving());
  readonly rootNode = computed(() => this.selected()?.nodes.find((node) => !node.parentNodeId));
  readonly childParentOptions = computed(() => (this.selected()?.nodes ?? []).filter((node) => !!node.parentNodeId));
  readonly addableAgents = computed(() => {
    const used = new Set((this.selected()?.nodes ?? []).map((node) => node.agentProfileId));
    return this.agents().filter((agent) => !used.has(agent.id));
  });
  readonly resolvedRows = computed<ResolvedRow[]>(() => {
    const tree = this.resolved();
    return tree ? flattenResolved(tree.root) : [];
  });
  readonly canCreate = computed(() => this.name().trim().length > 0 && this.rootAgentId().length > 0);
  readonly dirty = computed(() => {
    if (this.isNew()) {
      return (
        this.name().trim().length > 0 ||
        this.description().trim().length > 0 ||
        this.maxDepth() !== 3 ||
        this.maxNodes() !== 32
      );
    }
    const current = this.selected();
    if (!current) return false;
    return (
      this.name() !== current.name ||
      (this.description() ?? '') !== (current.description ?? '') ||
      this.rootAgentId() !== current.rootAgentId ||
      this.maxDepth() !== current.maxDepth ||
      this.maxNodes() !== current.maxNodes
    );
  });

  ngOnInit(): void {
    this.requestedHierarchyId = this.route?.snapshot?.paramMap?.get('hierarchyId') ?? undefined;
    this.route?.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      this.requestedHierarchyId = params.get('hierarchyId') ?? undefined;
      this.selectRequestedHierarchy();
    });
    this.loadAgents();
    this.loadHierarchies();
  }

  agentName(id: string): string {
    return this.agents().find((agent) => agent.id === id)?.name ?? id;
  }

  private resetFeedback(): void {
    this.error.set(undefined);
    this.issues.set([]);
    this.message.set(undefined);
    this.resolvedError.set(undefined);
  }

  private fail(error: unknown): void {
    this.error.set(harnessErrorMessage(error));
    this.issues.set(validationIssues(error));
  }

  private loadAgents(): void {
    this.api
      .agents()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (agents) => {
          this.agents.set(agents);
          if (!this.rootAgentId() && agents.length) {
            this.rootAgentId.set(agents[0].id);
          }
        },
        error: (error: unknown) => this.fail(error),
      });
  }

  private loadHierarchies(): void {
    this.loading.set(true);
    this.api
      .hierarchies()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (rows) => {
          this.hierarchies.set(rows);
          this.loading.set(false);
          if (!this.selected() && !this.isNew() && rows.length) {
            this.doSelect(this.initialHierarchyId(rows));
          } else {
            this.selectRequestedHierarchy();
          }
        },
        error: (error: unknown) => {
          this.loading.set(false);
          this.fail(error);
        },
      });
  }

  private initialHierarchyId(rows: AgentHierarchyView[]): string {
    const requested = this.requestedHierarchyId;
    const match = requested ? rows.find((row) => row.id === requested) : undefined;
    return (match ?? rows[0]).id;
  }

  private selectRequestedHierarchy(): void {
    const requested = this.requestedHierarchyId;
    if (!requested) return;
    const match = this.hierarchies().find((row) => row.id === requested);
    if (!match) return;
    if (this.selected()?.id === match.id && !this.isNew()) return;
    this.requestSelect(match);
  }

  private upsert(hierarchy: AgentHierarchyView): void {
    this.hierarchies.update((rows) => {
      const index = rows.findIndex((row) => row.id === hierarchy.id);
      if (index === -1) return [...rows, hierarchy];
      const next = rows.slice();
      next[index] = hierarchy;
      return next;
    });
  }

  requestSelect(hierarchy: AgentHierarchyView): void {
    if (hierarchy.id === this.selected()?.id && !this.isNew()) return;
    if (this.dirty()) {
      this.pendingSelectId = hierarchy.id;
      this.pendingNew = false;
      this.confirmDiscard.set(true);
      return;
    }
    this.doSelect(hierarchy.id);
  }

  private doSelect(id: string): void {
    this.resetFeedback();
    this.isNew.set(false);
    this.confirmDeleteHierarchy.set(false);
    this.pendingRemoveNodeId.set(undefined);
    this.editingNodeId.set(undefined);
    this.addParentId.set(undefined);
    this.addAgentId.set('');
    this.loading.set(true);
    this.api
      .hierarchy(id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (hierarchy) => {
          this.loading.set(false);
          this.selected.set(hierarchy);
          this.upsert(hierarchy);
          this.fillForm(hierarchy);
          this.resolveSelected();
        },
        error: (error: unknown) => {
          this.loading.set(false);
          this.fail(error);
        },
      });
  }

  private fillForm(hierarchy: AgentHierarchyView): void {
    this.name.set(hierarchy.name);
    this.description.set(hierarchy.description ?? '');
    this.rootAgentId.set(hierarchy.rootAgentId);
    this.maxDepth.set(hierarchy.maxDepth);
    this.maxNodes.set(hierarchy.maxNodes);
  }

  requestNew(): void {
    if (this.dirty()) {
      this.pendingNew = true;
      this.pendingSelectId = undefined;
      this.confirmDiscard.set(true);
      return;
    }
    this.doNew();
  }

  private doNew(): void {
    this.resetFeedback();
    this.isNew.set(true);
    this.selected.set(undefined);
    this.resolved.set(undefined);
    this.confirmDeleteHierarchy.set(false);
    this.name.set('');
    this.description.set('');
    this.maxDepth.set(3);
    this.maxNodes.set(32);
    this.rootAgentId.set(this.agents()[0]?.id ?? '');
  }

  cancelNew(): void {
    this.isNew.set(false);
    this.resetFeedback();
    const first = this.hierarchies()[0];
    if (first) this.doSelect(first.id);
  }

  confirmDiscardAction(): void {
    this.confirmDiscard.set(false);
    if (this.pendingNew) {
      this.pendingNew = false;
      this.pendingSelectId = undefined;
      this.doNew();
      return;
    }
    const id = this.pendingSelectId;
    this.pendingSelectId = undefined;
    if (id) this.doSelect(id);
  }

  cancelDiscard(): void {
    this.confirmDiscard.set(false);
    this.pendingNew = false;
    this.pendingSelectId = undefined;
  }

  createHierarchy(): void {
    if (!this.canCreate() || this.busy()) return;
    this.resetFeedback();
    this.saving.set(true);
    this.api
      .createHierarchy({
        name: this.name().trim(),
        description: this.description().trim() || undefined,
        rootAgentId: this.rootAgentId(),
        maxDepth: this.normalizeInt(this.maxDepth(), 3),
        maxNodes: this.normalizeInt(this.maxNodes(), 32),
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (hierarchy) => {
          this.saving.set(false);
          this.isNew.set(false);
          this.selected.set(hierarchy);
          this.upsert(hierarchy);
          this.fillForm(hierarchy);
          this.message.set('harness.studio.hierarchy.status.created');
          this.resolveSelected();
        },
        error: (error: unknown) => {
          this.saving.set(false);
          this.fail(error);
        },
      });
  }

  saveMetadata(): void {
    const current = this.selected();
    if (!current || !this.dirty() || this.busy()) return;
    this.resetFeedback();
    this.saving.set(true);
    const body: UpdateAgentHierarchyRequest = {
      name: this.name().trim(),
      description: this.description().trim() || undefined,
      rootAgentId: this.rootAgentId(),
      maxDepth: this.normalizeInt(this.maxDepth(), current.maxDepth),
      maxNodes: this.normalizeInt(this.maxNodes(), current.maxNodes),
    };
    this.api
      .updateHierarchy(current.id, body)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (hierarchy) => {
          this.saving.set(false);
          this.selected.set(hierarchy);
          this.upsert(hierarchy);
          this.fillForm(hierarchy);
          this.message.set('harness.studio.hierarchy.status.saved');
          this.resolveSelected();
        },
        error: (error: unknown) => {
          this.saving.set(false);
          this.fail(error);
        },
      });
  }

  requestDeleteHierarchy(): void {
    this.confirmDeleteHierarchy.set(true);
  }

  deleteHierarchy(): void {
    const current = this.selected();
    if (!current || this.busy()) return;
    this.resetFeedback();
    this.mutating.set(true);
    this.api
      .deleteHierarchy(current.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.mutating.set(false);
          this.confirmDeleteHierarchy.set(false);
          this.hierarchies.update((rows) => rows.filter((row) => row.id !== current.id));
          this.selected.set(undefined);
          this.resolved.set(undefined);
          this.message.set('harness.studio.hierarchy.status.deleted');
          const next = this.hierarchies()[0];
          if (next) this.doSelect(next.id);
        },
        error: (error: unknown) => {
          this.mutating.set(false);
          this.fail(error);
        },
      });
  }

  addChild(): void {
    const current = this.selected();
    const agentId = this.addAgentId();
    if (!current || !agentId || this.busy()) return;
    const parentNode = this.addParentId()
      ? current.nodes.find((node) => node.id === this.addParentId())
      : this.rootNode();
    const body: AddAgentHierarchyNodeRequest = {
      agentProfileId: agentId,
      parentAgentProfileId: parentNode?.agentProfileId,
    };
    this.resetFeedback();
    this.mutating.set(true);
    this.api
      .addHierarchyNode(current.id, body)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (hierarchy) => {
          this.mutating.set(false);
          this.selected.set(hierarchy);
          this.upsert(hierarchy);
          this.addAgentId.set('');
          this.message.set('harness.studio.hierarchy.status.nodeAdded');
          this.resolveSelected();
        },
        error: (error: unknown) => {
          this.mutating.set(false);
          this.fail(error);
        },
      });
  }

  canMove(node: { parentNodeId?: string; id: string }, direction: -1 | 1): boolean {
    const siblings = this.siblingsOf(node.parentNodeId);
    const index = siblings.findIndex((entry) => entry.id === node.id);
    if (index === -1) return false;
    return index + direction >= 0 && index + direction < siblings.length;
  }

  private siblingsOf(parentNodeId: string | undefined) {
    return (this.selected()?.nodes ?? [])
      .filter((node) => node.parentNodeId === parentNodeId)
      .slice()
      .sort((left, right) => left.order - right.order);
  }

  move(node: { parentNodeId?: string; id: string }, direction: -1 | 1): void {
    const current = this.selected();
    if (!current || !node.parentNodeId || this.busy()) return;
    const siblings = this.siblingsOf(node.parentNodeId);
    const index = siblings.findIndex((entry) => entry.id === node.id);
    const target = index + direction;
    if (index === -1 || target < 0 || target >= siblings.length) return;
    const reordered = siblings.slice();
    const [moved] = reordered.splice(index, 1);
    reordered.splice(target, 0, moved);
    this.resetFeedback();
    this.mutating.set(true);
    this.api
      .reorderHierarchyNodes(current.id, {
        parentNodeId: node.parentNodeId,
        nodeIds: reordered.map((entry) => entry.id),
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (hierarchy) => {
          this.mutating.set(false);
          this.selected.set(hierarchy);
          this.upsert(hierarchy);
          this.resolveSelected();
        },
        error: (error: unknown) => {
          this.mutating.set(false);
          this.fail(error);
        },
      });
  }

  toggleInstructions(node: { id: string; instructions?: string; label?: string }): void {
    if (this.editingNodeId() === node.id) {
      this.editingNodeId.set(undefined);
      return;
    }
    this.editingNodeId.set(node.id);
    this.instructionsDraft.set(node.instructions ?? '');
    this.labelDraft.set(node.label ?? '');
  }

  saveNode(nodeId: string): void {
    const current = this.selected();
    if (!current || this.busy()) return;
    const body: UpdateAgentHierarchyNodeRequest = {
      instructions: this.instructionsDraft().trim() || null,
      label: this.labelDraft().trim() || null,
    };
    this.resetFeedback();
    this.mutating.set(true);
    this.api
      .updateHierarchyNode(current.id, nodeId, body)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (hierarchy) => {
          this.mutating.set(false);
          this.selected.set(hierarchy);
          this.upsert(hierarchy);
          this.editingNodeId.set(undefined);
          this.message.set('harness.studio.hierarchy.status.nodeSaved');
          this.resolveSelected();
        },
        error: (error: unknown) => {
          this.mutating.set(false);
          this.fail(error);
        },
      });
  }

  requestRemoveNode(nodeId: string): void {
    this.pendingRemoveNodeId.set(nodeId);
  }

  removeNode(nodeId: string): void {
    const current = this.selected();
    if (!current || this.busy()) return;
    this.resetFeedback();
    this.mutating.set(true);
    this.api
      .removeHierarchyNode(current.id, nodeId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (hierarchy) => {
          this.mutating.set(false);
          this.pendingRemoveNodeId.set(undefined);
          this.selected.set(hierarchy);
          this.upsert(hierarchy);
          this.message.set('harness.studio.hierarchy.status.nodeRemoved');
          this.resolveSelected();
        },
        error: (error: unknown) => {
          this.mutating.set(false);
          this.fail(error);
        },
      });
  }

  resolveSelected(): void {
    const current = this.selected();
    if (!current) return;
    this.resolving.set(true);
    this.resolvedError.set(undefined);
    this.api
      .resolveHierarchy(current.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (tree) => {
          this.resolving.set(false);
          this.resolved.set(tree);
        },
        error: (error: unknown) => {
          this.resolving.set(false);
          this.resolved.set(undefined);
          this.resolvedError.set(harnessErrorMessage(error));
        },
      });
  }

  private normalizeInt(value: number, fallback: number): number {
    const parsed = Number(value);
    return Number.isFinite(parsed) && parsed >= 1 ? Math.trunc(parsed) : fallback;
  }
}
