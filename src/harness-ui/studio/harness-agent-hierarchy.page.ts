import { ChangeDetectionStrategy, Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DcfTranslatePipe } from '@decaf-ts/for-angular';
import { HarnessUiApi } from '../api/harness-api.service';
import { harnessErrorMessage } from '../api/errors';
import type {
  AddAgentHierarchyNodeRequest,
  AgentHierarchyNodeView,
  AgentHierarchyValidationIssue,
  AgentHierarchyView,
  AgentProfileView,
  ResolvedAgentHierarchy,
  ResolvedAgentHierarchyNode,
  UpdateAgentHierarchyNodeRequest,
  UpdateAgentHierarchyRequest,
} from '../api/types';
import {
  layoutAgentHierarchy,
  layoutAgentHierarchyNodes,
  type AgentHierarchyEditGraphLayout,
  type AgentHierarchyEditGraphNode,
  type AgentHierarchyGraphLayout,
  type AgentHierarchyGraphNode,
} from './agent-hierarchy-graph';

/**
 * @description Extract structured validation issues from an API error.
 * @summary Accepts the backend 422 body shape `{ issues: [{ code, message }] }`
 * and drops anything that does not carry string `code` and `message` fields.
 * @param {unknown} error - the thrown/emitted error value.
 * @return {AgentHierarchyValidationIssue[]} the usable issues, or an empty array.
 * @function validationIssues
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/studio
 */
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
 * overrides, subtree removal), a resolved-hierarchy graph, and a deep link to
 * the P9-C team-run surface that executes the tree with `hierarchyId`.
 *
 * The resolved preview is a layered node/edge graph: {@link layoutAgentHierarchy}
 * positions the nodes by depth and renders the parent-child wires as SVG paths,
 * each node exposes `aria-selected`, and clicking a node (or pressing Enter or
 * Space on it) selects it and fills the sibling detail panel with its agent,
 * model, provider, depth, tools, and instructions. Both the graph and the page
 * scroll so a wide tree stays reachable inside the studio layout.
 *
 * The editable hierarchy tree is rendered with the same node/edge graph layout
 * ({@link layoutAgentHierarchyNodes}); selecting a node (click, Enter, or
 * Space) opens its details in a side panel where sibling reorder, label and
 * instruction editing, and subtree removal are offered.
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
                      {{ hierarchy.nodeCount }}
                      {{ 'harness.studio.hierarchy.list.nodes' | translate }} ·
                      {{ 'harness.studio.hierarchy.list.depth' | translate }}
                      {{ hierarchy.maxDepth }}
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
                <h2 class="harness-hierarchy__panel-title">
                  {{ hierarchy.name }}
                </h2>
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
                      <option [value]="node.id">{{ nodeLabel(node) }}</option>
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
                    <option value="" disabled>
                      {{ 'harness.studio.hierarchy.add.agentPlaceholder' | translate }}
                    </option>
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
              } @else {
                <p class="harness-hierarchy__graph-hint" id="hierarchy-edit-graph-hint">
                  {{ 'harness.studio.hierarchy.resolved.hint' | translate }}
                </p>
                <div class="harness-hierarchy__graph-layout">
                  <div
                    class="harness-hierarchy__graphscroll"
                    tabindex="0"
                    role="region"
                    [attr.aria-label]="'harness.studio.hierarchy.tree.label' | translate"
                    [attr.aria-describedby]="'hierarchy-edit-graph-hint'"
                  >
                    <div
                      class="harness-hierarchy__graph"
                      data-testid="hierarchy-graph"
                      [style.width.px]="editGraph().width"
                      [style.height.px]="editGraph().height"
                    >
                      <svg
                        class="harness-hierarchy__graph-wires"
                        [attr.width]="editGraph().width"
                        [attr.height]="editGraph().height"
                        aria-hidden="true"
                        focusable="false"
                      >
                        @for (edge of editGraph().edges; track edge.id) {
                          <path
                            class="harness-hierarchy__graph-wire"
                            data-testid="hierarchy-edge"
                            [attr.data-from]="edge.from"
                            [attr.data-to]="edge.to"
                            [attr.d]="edge.path"
                          ></path>
                        }
                      </svg>
                      <ul
                        class="harness-hierarchy__graph-nodes"
                        role="tree"
                        [attr.aria-label]="'harness.studio.hierarchy.tree.label' | translate"
                      >
                        @for (item of editGraph().nodes; track item.node.id) {
                          <li
                            role="treeitem"
                            class="harness-hierarchy__graph-node"
                            [class.harness-hierarchy__graph-node--selected]="isEditSelected(item)"
                            [class.harness-hierarchy__graph-node--root]="!item.node.parentNodeId"
                            [attr.aria-level]="item.depth + 1"
                            [attr.aria-selected]="isEditSelected(item)"
                            [attr.data-testid]="'hierarchy-node'"
                            [attr.data-node-id]="item.node.id"
                            [attr.data-depth]="item.depth"
                            [attr.title]="nodeLabel(item.node)"
                            [style.left.px]="item.x"
                            [style.top.px]="item.y"
                            [style.width.px]="item.width"
                            [style.height.px]="item.height"
                            tabindex="0"
                            (click)="selectEditNode(item.node)"
                            (keydown.enter)="selectEditNode(item.node)"
                            (keydown.space)="selectEditNode(item.node); $event.preventDefault()"
                          >
                            <span class="harness-hierarchy__graph-node-head">
                              <span class="harness-hierarchy__graph-node-label">{{ nodeLabel(item.node) }}</span>
                              @if (!item.node.parentNodeId) {
                                <span class="harness-hierarchy__badge harness-hierarchy__badge--root">
                                  {{ 'harness.studio.hierarchy.tree.root' | translate }}
                                </span>
                              }
                              @if (item.node.instructions) {
                                <span
                                  class="harness-hierarchy__badge"
                                  [attr.data-testid]="'hierarchy-node-has-instructions'"
                                  [attr.data-node-id]="item.node.id"
                                >
                                  {{ 'harness.studio.hierarchy.tree.instructionsBadge' | translate }}
                                </span>
                              }
                            </span>
                            <span class="harness-hierarchy__graph-node-meta">
                              {{ agentName(item.node.agentProfileId) }}
                            </span>
                            <span class="harness-hierarchy__graph-node-instructions">
                              {{
                                item.node.instructions ||
                                  ('harness.studio.hierarchy.resolved.noInstructions' | translate)
                              }}
                            </span>
                          </li>
                        }
                      </ul>
                    </div>
                  </div>
                  <aside
                    class="harness-hierarchy__detail"
                    role="region"
                    data-testid="hierarchy-node-panel"
                    [attr.aria-label]="'harness.studio.hierarchy.resolved.detail.label' | translate"
                  >
                    @if (selectedEditNode(); as detail) {
                      <h3 class="harness-hierarchy__detail-title">
                        {{ nodeLabel(detail) }}
                      </h3>
                      <dl class="harness-hierarchy__detail-list">
                        <dt>
                          {{ 'harness.studio.hierarchy.resolved.detail.agent' | translate }}
                        </dt>
                        <dd>{{ agentName(detail.agentProfileId) }}</dd>
                        <dt>
                          {{ 'harness.studio.hierarchy.resolved.detail.depth' | translate }}
                        </dt>
                        <dd>{{ detail.depth }}</dd>
                        <dt>
                          {{ 'harness.studio.hierarchy.resolved.detail.instructions' | translate }}
                        </dt>
                        <dd>
                          {{ detail.instructions || ('harness.studio.hierarchy.resolved.noInstructions' | translate) }}
                        </dd>
                      </dl>
                      <div class="harness-hierarchy__detail-actions">
                        @if (detail.parentNodeId) {
                          <button
                            type="button"
                            class="harness-hierarchy__icon"
                            [attr.data-testid]="'hierarchy-node-up'"
                            [attr.data-node-id]="detail.id"
                            [disabled]="!canMove(detail, -1) || busy()"
                            (click)="move(detail, -1)"
                            [attr.aria-label]="'harness.studio.hierarchy.tree.moveUp' | translate"
                          >
                            ↑
                          </button>
                          <button
                            type="button"
                            class="harness-hierarchy__icon"
                            [attr.data-testid]="'hierarchy-node-down'"
                            [attr.data-node-id]="detail.id"
                            [disabled]="!canMove(detail, 1) || busy()"
                            (click)="move(detail, 1)"
                            [attr.aria-label]="'harness.studio.hierarchy.tree.moveDown' | translate"
                          >
                            ↓
                          </button>
                        }
                        <button
                          type="button"
                          class="harness-hierarchy__button harness-hierarchy__button--small"
                          [attr.data-testid]="'hierarchy-node-instructions'"
                          [attr.data-node-id]="detail.id"
                          (click)="toggleInstructions(detail)"
                        >
                          {{ 'harness.studio.hierarchy.tree.instructions' | translate }}
                        </button>
                        @if (detail.parentNodeId) {
                          <button
                            type="button"
                            class="harness-hierarchy__button harness-hierarchy__button--small harness-hierarchy__button--danger"
                            [attr.data-testid]="'hierarchy-node-remove'"
                            [attr.data-node-id]="detail.id"
                            [disabled]="busy()"
                            (click)="requestRemoveNode(detail.id)"
                          >
                            {{ 'harness.studio.hierarchy.tree.remove' | translate }}
                          </button>
                        }
                      </div>

                      @if (pendingRemoveNodeId() === detail.id) {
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
                              [attr.data-node-id]="detail.id"
                              [disabled]="busy()"
                              (click)="removeNode(detail.id)"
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

                      @if (editingNodeId() === detail.id) {
                        <form
                          class="harness-hierarchy__node-editor"
                          (submit)="$event.preventDefault(); saveNode(detail.id)"
                        >
                          <label class="harness-hierarchy__field">
                            <span>{{ 'harness.studio.hierarchy.field.label' | translate }}</span>
                            <input
                              class="harness-hierarchy__input"
                              type="text"
                              name="nodeLabel"
                              [attr.data-testid]="'hierarchy-node-label-input'"
                              [attr.data-node-id]="detail.id"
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
                              [attr.data-node-id]="detail.id"
                              [ngModel]="instructionsDraft()"
                              (ngModelChange)="instructionsDraft.set($event)"
                            ></textarea>
                          </label>
                          <div class="harness-hierarchy__form-actions">
                            <button
                              type="submit"
                              class="harness-hierarchy__button harness-hierarchy__button--primary"
                              [attr.data-testid]="'hierarchy-node-save'"
                              [attr.data-node-id]="detail.id"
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
                    } @else {
                      <p class="harness-hierarchy__empty-text">
                        {{ 'harness.studio.hierarchy.resolved.detail.empty' | translate }}
                      </p>
                    }
                  </aside>
                </div>
              }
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
                <p class="harness-hierarchy__alert" role="alert">
                  {{ resolvedError() }}
                </p>
              } @else if (resolving()) {
                <p class="harness-hierarchy__empty-text" role="status">
                  {{ 'harness.studio.hierarchy.resolved.loading' | translate }}
                </p>
              } @else if (resolvedGraph().nodes.length) {
                <p class="harness-hierarchy__graph-hint" id="hierarchy-graph-hint">
                  {{ 'harness.studio.hierarchy.resolved.hint' | translate }}
                </p>
                <div class="harness-hierarchy__graph-layout">
                  <div
                    class="harness-hierarchy__graphscroll"
                    tabindex="0"
                    role="region"
                    [attr.aria-label]="'harness.studio.hierarchy.resolved.label' | translate"
                    [attr.aria-describedby]="'hierarchy-graph-hint'"
                  >
                    <div
                      class="harness-hierarchy__graph"
                      data-testid="hierarchy-resolved-graph"
                      [style.width.px]="resolvedGraph().width"
                      [style.height.px]="resolvedGraph().height"
                    >
                      <svg
                        class="harness-hierarchy__graph-wires"
                        [attr.width]="resolvedGraph().width"
                        [attr.height]="resolvedGraph().height"
                        aria-hidden="true"
                        focusable="false"
                      >
                        @for (edge of resolvedGraph().edges; track edge.id) {
                          <path
                            class="harness-hierarchy__graph-wire"
                            data-testid="hierarchy-resolved-edge"
                            [attr.data-from]="edge.from"
                            [attr.data-to]="edge.to"
                            [attr.d]="edge.path"
                          ></path>
                        }
                      </svg>
                      <ul
                        class="harness-hierarchy__graph-nodes"
                        role="tree"
                        [attr.aria-label]="'harness.studio.hierarchy.resolved.label' | translate"
                      >
                        @for (item of resolvedGraph().nodes; track item.node.nodeId) {
                          <li
                            role="treeitem"
                            class="harness-hierarchy__graph-node"
                            [class.harness-hierarchy__graph-node--selected]="isResolvedSelected(item)"
                            [class.harness-hierarchy__graph-node--root]="item.depth === 0"
                            [attr.aria-level]="item.depth + 1"
                            [attr.aria-selected]="isResolvedSelected(item)"
                            [attr.data-testid]="'hierarchy-resolved-node'"
                            [attr.data-depth]="item.depth"
                            [attr.data-node-id]="item.node.nodeId"
                            [attr.title]="resolvedLabel(item.node)"
                            [style.left.px]="item.x"
                            [style.top.px]="item.y"
                            [style.width.px]="item.width"
                            [style.height.px]="item.height"
                            tabindex="0"
                            (click)="selectResolvedNode(item)"
                            (keydown.enter)="selectResolvedNode(item)"
                            (keydown.space)="selectResolvedNode(item); $event.preventDefault()"
                          >
                            <span class="harness-hierarchy__graph-node-head">
                              <span class="harness-hierarchy__graph-node-label">{{ resolvedLabel(item.node) }}</span>
                              @if (item.depth === 0) {
                                <span class="harness-hierarchy__badge harness-hierarchy__badge--root">
                                  {{ 'harness.studio.hierarchy.tree.root' | translate }}
                                </span>
                              }
                            </span>
                            <span class="harness-hierarchy__graph-node-meta">
                              {{ item.node.name }} · {{ item.node.model }}
                            </span>
                            <span class="harness-hierarchy__graph-node-instructions">
                              {{
                                item.node.instructions ||
                                  ('harness.studio.hierarchy.resolved.noInstructions' | translate)
                              }}
                            </span>
                          </li>
                        }
                      </ul>
                    </div>
                  </div>
                  <aside
                    class="harness-hierarchy__detail"
                    role="region"
                    data-testid="hierarchy-resolved-detail"
                    [attr.aria-label]="'harness.studio.hierarchy.resolved.detail.label' | translate"
                  >
                    @if (selectedResolvedNode(); as detail) {
                      <h3 class="harness-hierarchy__detail-title">
                        {{ resolvedLabel(detail) }}
                      </h3>
                      <dl class="harness-hierarchy__detail-list">
                        <dt>
                          {{ 'harness.studio.hierarchy.resolved.detail.agent' | translate }}
                        </dt>
                        <dd>{{ detail.name }}</dd>
                        <dt>
                          {{ 'harness.studio.hierarchy.resolved.detail.model' | translate }}
                        </dt>
                        <dd>{{ detail.model }}</dd>
                        @if (detail.provider) {
                          <dt>
                            {{ 'harness.studio.hierarchy.resolved.detail.provider' | translate }}
                          </dt>
                          <dd>{{ detail.provider }}</dd>
                        }
                        <dt>
                          {{ 'harness.studio.hierarchy.resolved.detail.depth' | translate }}
                        </dt>
                        <dd>{{ detail.depth }}</dd>
                        @if (detail.tools.length) {
                          <dt>
                            {{ 'harness.studio.hierarchy.resolved.detail.tools' | translate }}
                          </dt>
                          <dd>{{ detail.tools.join(', ') }}</dd>
                        }
                        <dt>
                          {{ 'harness.studio.hierarchy.resolved.detail.instructions' | translate }}
                        </dt>
                        <dd>
                          {{ detail.instructions || ('harness.studio.hierarchy.resolved.noInstructions' | translate) }}
                        </dd>
                      </dl>
                    } @else {
                      <p class="harness-hierarchy__empty-text">
                        {{ 'harness.studio.hierarchy.resolved.detail.empty' | translate }}
                      </p>
                    }
                  </aside>
                </div>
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
        height: 100%;
        min-height: 0;
        overflow-y: auto;
        overflow-x: hidden;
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
      .harness-hierarchy__input:focus {
        border-color: var(--dcf-color-primary);
        box-shadow: 0 0 0 3px color-mix(in srgb, var(--dcf-color-primary) 20%, transparent);
        outline: 2px solid transparent;
      }
      :host-context(.dcf-palette-dark) .harness-hierarchy__input:focus {
        border-color: color-mix(in oklch, var(--dcf-color-primary) 50%, white);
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
      .harness-hierarchy__tree {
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
      .harness-hierarchy__graph-hint {
        margin: 0;
        font-size: 0.75rem;
        color: var(--dcf-alias-text-secondary, #6b7280);
      }
      .harness-hierarchy__graph-layout {
        display: grid;
        grid-template-columns: minmax(0, 1fr) minmax(13rem, 17rem);
        gap: 0.75rem;
        align-items: start;
      }
      .harness-hierarchy__graphscroll {
        overflow: auto;
        max-height: 32rem;
        min-height: 12rem;
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 12%, transparent));
        border-radius: var(--dcf-alias-radius-md, 0.5rem);
        background: var(--dcf-alias-surface-layer-1, color-mix(in srgb, CanvasText 3%, Canvas));
        background-image: radial-gradient(
          circle at 1px 1px,
          var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 14%, transparent)) 1px,
          transparent 0
        );
        background-size: 22px 22px;
        scrollbar-gutter: stable;
      }
      .harness-hierarchy__graphscroll:focus-visible {
        outline: 2px solid var(--dcf-alias-border-focus, Highlight);
        outline-offset: -2px;
      }
      .harness-hierarchy__graph {
        position: relative;
      }
      .harness-hierarchy__graph-wires {
        position: absolute;
        inset: 0;
        pointer-events: none;
      }
      .harness-hierarchy__graph-wire {
        fill: none;
        stroke: var(--dcf-alias-border-strong, color-mix(in srgb, CanvasText 34%, transparent));
        stroke-width: 2;
      }
      .harness-hierarchy__graph-nodes {
        list-style: none;
        margin: 0;
        padding: 0;
        position: absolute;
        inset: 0;
      }
      .harness-hierarchy__graph-node {
        position: absolute;
        display: flex;
        flex-direction: column;
        gap: 0.1875rem;
        box-sizing: border-box;
        padding: 0.5rem 0.625rem;
        border-radius: var(--dcf-alias-radius-md, 0.625rem);
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 16%, transparent));
        background: var(--dcf-alias-surface-elevated, Canvas);
        box-shadow: var(--dcf-alias-shadow-1, 0 1px 2px color-mix(in srgb, CanvasText 10%, transparent));
        cursor: pointer;
      }
      .harness-hierarchy__graph-node:hover {
        border-color: var(--dcf-alias-border-strong, color-mix(in srgb, CanvasText 34%, transparent));
      }
      .harness-hierarchy__graph-node:focus-visible {
        outline: 2px solid var(--dcf-alias-border-focus, Highlight);
        outline-offset: 2px;
      }
      .harness-hierarchy__graph-node--root {
        border-color: var(--dcf-alias-brand-primary, #2563eb);
      }
      .harness-hierarchy__graph-node--selected {
        border-color: var(--dcf-alias-brand-primary, #2563eb);
        box-shadow:
          0 0 0 2px var(--dcf-alias-brand-soft, #dbeafe),
          var(--dcf-alias-shadow-1, 0 1px 2px);
      }
      .harness-hierarchy__graph-node-head {
        display: flex;
        align-items: center;
        gap: 0.375rem;
        min-width: 0;
      }
      .harness-hierarchy__graph-node-head .harness-hierarchy__badge {
        flex: none;
      }
      .harness-hierarchy__graph-node-label {
        font-weight: 650;
        font-size: 0.8125rem;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .harness-hierarchy__graph-node-meta {
        font-size: 0.6875rem;
        color: var(--dcf-alias-text-secondary, #6b7280);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .harness-hierarchy__graph-node-instructions {
        font-size: 0.6875rem;
        color: var(--dcf-alias-text-secondary, #6b7280);
        font-style: italic;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .harness-hierarchy__detail {
        display: flex;
        flex-direction: column;
        gap: 0.375rem;
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 14%, transparent));
        border-radius: var(--dcf-alias-radius-md, 0.5rem);
        padding: 0.625rem 0.75rem;
        background: var(--dcf-alias-surface-elevated, Canvas);
        min-width: 0;
      }
      .harness-hierarchy__detail-title {
        margin: 0;
        font-size: 0.875rem;
        font-weight: 650;
      }
      .harness-hierarchy__detail-list {
        display: grid;
        grid-template-columns: auto minmax(0, 1fr);
        gap: 0.25rem 0.625rem;
        margin: 0;
        font-size: 0.75rem;
      }
      .harness-hierarchy__detail-list dt {
        color: var(--dcf-alias-text-secondary, #6b7280);
      }
      .harness-hierarchy__detail-list dd {
        margin: 0;
        overflow-wrap: anywhere;
      }
      .harness-hierarchy__detail-actions {
        display: flex;
        align-items: center;
        gap: 0.25rem;
        flex-wrap: wrap;
      }
      @media (max-width: 1100px) {
        .harness-hierarchy__graph-layout {
          grid-template-columns: 1fr;
        }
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

  /** Agent profiles available as hierarchy roots or child nodes. */
  readonly agents = signal<AgentProfileView[]>([]);
  /** Persisted hierarchies shown in the left list. */
  readonly hierarchies = signal<AgentHierarchyView[]>([]);
  /** Currently selected hierarchy, when one is being edited. */
  readonly selected = signal<AgentHierarchyView | undefined>(undefined);
  /** Resolved tree backing the graph preview, as returned by the resolve API. */
  readonly resolved = signal<ResolvedAgentHierarchy | undefined>(undefined);

  /** Whether the editor is showing the create-hierarchy form. */
  readonly isNew = signal(false);
  /** Draft hierarchy name. */
  readonly name = signal('');
  /** Draft hierarchy description. */
  readonly description = signal('');
  /** Draft root agent profile id. */
  readonly rootAgentId = signal('');
  /** Draft maximum tree depth (minimum 1). */
  readonly maxDepth = signal(3);
  /** Draft maximum node count (minimum 1). */
  readonly maxNodes = signal(32);

  /** Parent node id chosen when adding a child; `undefined` targets the root. */
  readonly addParentId = signal<string | undefined>(undefined);
  /** Agent profile id chosen for the child being added. */
  readonly addAgentId = signal('');
  /** Id of the node whose label/instructions editor is open. */
  readonly editingNodeId = signal<string | undefined>(undefined);
  /** Draft instructions for the node editor. */
  readonly instructionsDraft = signal('');
  /** Draft label for the node editor. */
  readonly labelDraft = signal('');
  /** Node id awaiting subtree-removal confirmation. */
  readonly pendingRemoveNodeId = signal<string | undefined>(undefined);
  /** Whether the hierarchy-delete confirmation is showing. */
  readonly confirmDeleteHierarchy = signal(false);

  /** Whether hierarchies are being listed/loaded. */
  readonly loading = signal(false);
  /** Whether metadata is being saved. */
  readonly saving = signal(false);
  /** Whether a node or hierarchy mutation is in flight. */
  readonly mutating = signal(false);
  /** Whether the resolved tree is being fetched. */
  readonly resolving = signal(false);
  /** Latest load/mutation error message, when any. */
  readonly error = signal<string | undefined>(undefined);
  /** Backend 422 validation issues for the latest failed mutation. */
  readonly issues = signal<AgentHierarchyValidationIssue[]>([]);
  /** Latest success status message key, when any. */
  readonly message = signal<string | undefined>(undefined);
  /** Resolve-endpoint error message, when any. */
  readonly resolvedError = signal<string | undefined>(undefined);
  /** Id of the resolved graph node selected for the detail panel. */
  readonly selectedResolvedNodeId = signal<string | undefined>(undefined);
  /** Id of the editable hierarchy node selected in the tree graph. */
  readonly selectedEditNodeId = signal<string | undefined>(undefined);

  /** Whether the unsaved-changes discard confirmation is showing. */
  readonly confirmDiscard = signal(false);
  private pendingSelectId: string | undefined;
  private pendingNew = false;
  private requestedHierarchyId: string | undefined;

  /** True while any load, save, mutation, or resolve request is in flight. */
  readonly busy = computed(() => this.loading() || this.saving() || this.mutating() || this.resolving());
  /** Root node of the selected hierarchy (the node without a parent). */
  readonly rootNode = computed(() => this.selected()?.nodes.find((node) => !node.parentNodeId));
  /** Nodes that can act as a parent when adding a child. */
  readonly childParentOptions = computed(() => (this.selected()?.nodes ?? []).filter((node) => !!node.parentNodeId));
  /** Agent profiles not yet used by the selected hierarchy. */
  readonly addableAgents = computed(() => {
    const used = new Set((this.selected()?.nodes ?? []).map((node) => node.agentProfileId));
    return this.agents().filter((agent) => !used.has(agent.id));
  });
  /** Laid-out graph for the editable hierarchy tree. */
  readonly editGraph = computed<AgentHierarchyEditGraphLayout>(() =>
    layoutAgentHierarchyNodes(this.selected()?.nodes ?? [])
  );
  /** Editable node backing the side editing panel. */
  readonly selectedEditNode = computed<AgentHierarchyNodeView | undefined>(() => {
    const id = this.selectedEditNodeId();
    if (!id) return undefined;
    return this.selected()?.nodes.find((node) => node.id === id);
  });
  /** Laid-out graph for the resolved tree; empty until a tree resolves. */
  readonly resolvedGraph = computed<AgentHierarchyGraphLayout>(() => {
    const tree = this.resolved();
    return tree ? layoutAgentHierarchy(tree.root) : { width: 0, height: 0, nodes: [], edges: [] };
  });
  /** Resolved node backing the detail panel, matched by selected node id. */
  readonly selectedResolvedNode = computed<ResolvedAgentHierarchyNode | undefined>(() => {
    const id = this.selectedResolvedNodeId();
    if (!id) return undefined;
    return this.resolvedGraph().nodes.find((item) => item.node.nodeId === id)?.node;
  });
  /** Whether the create form has the minimum required fields. */
  readonly canCreate = computed(() => this.name().trim().length > 0 && this.rootAgentId().length > 0);
  /** Whether the metadata draft differs from the selected hierarchy. */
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

  /**
   * @description Initialize the page from the route.
   * @summary Reads the optional `hierarchyId` route param, tracks later param
   * changes so a deep link selects the requested hierarchy, then loads the
   * agent profiles and hierarchy list.
   * @return {void}
   * @method
   */
  ngOnInit(): void {
    this.requestedHierarchyId = this.route?.snapshot?.paramMap?.get('hierarchyId') ?? undefined;
    this.route?.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      this.requestedHierarchyId = params.get('hierarchyId') ?? undefined;
      this.selectRequestedHierarchy();
    });
    this.loadAgents();
    this.loadHierarchies();
  }

  /**
   * @description Resolve an agent profile id to its display name.
   * @param {string} id - the agent profile id.
   * @return {string} the profile name, or the id when it is not loaded.
   * @method
   */
  agentName(id: string): string {
    return this.agents().find((agent) => agent.id === id)?.name ?? id;
  }

  /**
   * @description Label for a resolved node in the graph and detail panel.
   * @summary Prefers the node label override, then the agent name, then the
   * profile name lookup.
   * @param {ResolvedAgentHierarchyNode} node - the resolved node.
   * @return {string} the display label.
   * @method
   */
  resolvedLabel(node: ResolvedAgentHierarchyNode): string {
    return node.label || node.name || this.agentName(node.agentProfileId);
  }

  /**
   * @description Label for an editable hierarchy node in the graph and panel.
   * @summary Prefers the node label override, then the agent profile name
   * lookup.
   * @param {AgentHierarchyNodeView} node - the editable hierarchy node.
   * @return {string} the display label.
   * @method
   */
  nodeLabel(node: AgentHierarchyNodeView): string {
    return node.label || this.agentName(node.agentProfileId);
  }

  /**
   * @description Whether a laid-out editable graph node is the selected one.
   * @param {AgentHierarchyEditGraphNode} item - the laid-out node to test.
   * @return {boolean} true when its node id matches {@link selectedEditNodeId}.
   * @method
   */
  isEditSelected(item: AgentHierarchyEditGraphNode): boolean {
    return item.node.id === this.selectedEditNodeId();
  }

  /**
   * @description Select an editable hierarchy node for the side panel.
   * @summary Stores the node id and closes the inline node editor when it was
   * open for a different node.
   * @param {AgentHierarchyNodeView} node - the clicked or keyboard-activated node.
   * @return {void}
   * @method
   */
  selectEditNode(node: AgentHierarchyNodeView): void {
    this.selectedEditNodeId.set(node.id);
    if (this.editingNodeId() && this.editingNodeId() !== node.id) {
      this.editingNodeId.set(undefined);
    }
  }

  /**
   * @description Keep the editable graph selection valid after a hierarchy
   * load or mutation.
   * @summary Keeps the current selection when that node still exists;
   * otherwise selects the root node, falling back to the first node when no
   * root is marked.
   * @param {AgentHierarchyView} hierarchy - the refreshed hierarchy.
   * @return {void}
   * @method
   */
  private ensureSelectedEditNode(hierarchy: AgentHierarchyView): void {
    const current = this.selectedEditNodeId();
    if (current && hierarchy.nodes.some((node) => node.id === current)) return;
    const root = hierarchy.nodes.find((node) => !node.parentNodeId) ?? hierarchy.nodes[0];
    this.selectedEditNodeId.set(root?.id);
  }

  /**
   * @description Whether a laid-out graph node is the selected one.
   * @param {AgentHierarchyGraphNode} item - the graph node to test.
   * @return {boolean} true when it matches {@link selectedResolvedNodeId}.
   * @method
   */
  isResolvedSelected(item: AgentHierarchyGraphNode): boolean {
    return item.node.nodeId === this.selectedResolvedNodeId();
  }

  /**
   * @description Select a graph node for the detail panel.
   * @param {AgentHierarchyGraphNode} item - the clicked or keyboard-activated node.
   * @return {void}
   * @method
   */
  selectResolvedNode(item: AgentHierarchyGraphNode): void {
    this.selectedResolvedNodeId.set(item.node.nodeId);
  }

  /**
   * @description Clear all transient feedback signals.
   * @return {void}
   * @method
   */
  private resetFeedback(): void {
    this.error.set(undefined);
    this.issues.set([]);
    this.message.set(undefined);
    this.resolvedError.set(undefined);
  }

  /**
   * @description Surface a failed API call as an error message plus any
   * structured 422 validation issues.
   * @param {unknown} error - the thrown/emitted error value.
   * @return {void}
   * @method
   */
  private fail(error: unknown): void {
    this.error.set(harnessErrorMessage(error));
    this.issues.set(validationIssues(error));
  }

  /**
   * @description Load the agent profiles and preselect the first root agent.
   * @return {void}
   * @method
   */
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

  /**
   * @description Load the hierarchy list, then select the route-requested
   * hierarchy or fall back to the first one.
   * @return {void}
   * @method
   */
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

  /**
   * @description Pick the initial hierarchy id from the loaded rows.
   * @param {AgentHierarchyView[]} rows - the loaded hierarchies.
   * @return {string} the requested hierarchy id when present, else the first id.
   * @method
   */
  private initialHierarchyId(rows: AgentHierarchyView[]): string {
    const requested = this.requestedHierarchyId;
    const match = requested ? rows.find((row) => row.id === requested) : undefined;
    return (match ?? rows[0]).id;
  }

  /**
   * @description Select the hierarchy named by the current route, if loaded.
   * @return {void}
   * @method
   */
  private selectRequestedHierarchy(): void {
    const requested = this.requestedHierarchyId;
    if (!requested) return;
    const match = this.hierarchies().find((row) => row.id === requested);
    if (!match) return;
    if (this.selected()?.id === match.id && !this.isNew()) return;
    this.requestSelect(match);
  }

  /**
   * @description Insert or replace a hierarchy in the left list.
   * @param {AgentHierarchyView} hierarchy - the fresh hierarchy row.
   * @return {void}
   * @method
   */
  private upsert(hierarchy: AgentHierarchyView): void {
    this.hierarchies.update((rows) => {
      const index = rows.findIndex((row) => row.id === hierarchy.id);
      if (index === -1) return [...rows, hierarchy];
      const next = rows.slice();
      next[index] = hierarchy;
      return next;
    });
  }

  /**
   * @description Request selection of another hierarchy, asking to discard
   * unsaved metadata first when the current draft is dirty.
   * @param {AgentHierarchyView} hierarchy - the hierarchy to select.
   * @return {void}
   * @method
   */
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

  /**
   * @description Load one hierarchy, fill the metadata form, and resolve its
   * tree for the graph preview.
   * @param {string} id - the hierarchy id to select.
   * @return {void}
   * @method
   */
  private doSelect(id: string): void {
    this.resetFeedback();
    this.isNew.set(false);
    this.selectedResolvedNodeId.set(undefined);
    this.selectedEditNodeId.set(undefined);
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
          this.ensureSelectedEditNode(hierarchy);
          this.resolveSelected();
        },
        error: (error: unknown) => {
          this.loading.set(false);
          this.fail(error);
        },
      });
  }

  /**
   * @description Copy a hierarchy's metadata into the editable draft signals.
   * @param {AgentHierarchyView} hierarchy - the selected hierarchy.
   * @return {void}
   * @method
   */
  private fillForm(hierarchy: AgentHierarchyView): void {
    this.name.set(hierarchy.name);
    this.description.set(hierarchy.description ?? '');
    this.rootAgentId.set(hierarchy.rootAgentId);
    this.maxDepth.set(hierarchy.maxDepth);
    this.maxNodes.set(hierarchy.maxNodes);
  }

  /**
   * @description Open the create form, asking to discard unsaved changes first
   * when needed.
   * @return {void}
   * @method
   */
  requestNew(): void {
    if (this.dirty()) {
      this.pendingNew = true;
      this.pendingSelectId = undefined;
      this.confirmDiscard.set(true);
      return;
    }
    this.doNew();
  }

  /**
   * @description Reset the editor to a blank create form with default limits.
   * @return {void}
   * @method
   */
  private doNew(): void {
    this.resetFeedback();
    this.isNew.set(true);
    this.selected.set(undefined);
    this.resolved.set(undefined);
    this.selectedResolvedNodeId.set(undefined);
    this.selectedEditNodeId.set(undefined);
    this.editingNodeId.set(undefined);
    this.pendingRemoveNodeId.set(undefined);
    this.confirmDeleteHierarchy.set(false);
    this.name.set('');
    this.description.set('');
    this.maxDepth.set(3);
    this.maxNodes.set(32);
    this.rootAgentId.set(this.agents()[0]?.id ?? '');
  }

  /**
   * @description Abandon the create form and reselect the first hierarchy.
   * @return {void}
   * @method
   */
  cancelNew(): void {
    this.isNew.set(false);
    this.resetFeedback();
    const first = this.hierarchies()[0];
    if (first) this.doSelect(first.id);
  }

  /**
   * @description Confirm discarding unsaved metadata and continue the pending
   * new/select action.
   * @return {void}
   * @method
   */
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

  /**
   * @description Cancel the discard confirmation and keep the current draft.
   * @return {void}
   * @method
   */
  cancelDiscard(): void {
    this.confirmDiscard.set(false);
    this.pendingNew = false;
    this.pendingSelectId = undefined;
  }

  /**
   * @description Create a hierarchy from the draft, then select and resolve it.
   * @summary No-op unless {@link canCreate} holds and no request is busy.
   * @return {void}
   * @method
   */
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
          this.ensureSelectedEditNode(hierarchy);
          this.message.set('harness.studio.hierarchy.status.created');
          this.resolveSelected();
        },
        error: (error: unknown) => {
          this.saving.set(false);
          this.fail(error);
        },
      });
  }

  /**
   * @description Persist the metadata draft and refresh the resolved graph.
   * @summary No-op when nothing is selected, the draft is clean, or a request
   * is already in flight; integer limits fall back to the selected values.
   * @return {void}
   * @method
   */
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
          this.ensureSelectedEditNode(hierarchy);
          this.message.set('harness.studio.hierarchy.status.saved');
          this.resolveSelected();
        },
        error: (error: unknown) => {
          this.saving.set(false);
          this.fail(error);
        },
      });
  }

  /**
   * @description Show the hierarchy-delete confirmation.
   * @return {void}
   * @method
   */
  requestDeleteHierarchy(): void {
    this.confirmDeleteHierarchy.set(true);
  }

  /**
   * @description Delete the selected hierarchy and select the next one.
   * @return {void}
   * @method
   */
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
          this.selectedResolvedNodeId.set(undefined);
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

  /**
   * @description Add the chosen agent as a child of the chosen parent, then
   * refresh the resolved graph.
   * @summary Targets the root node when no parent is chosen; no-op without a
   * selected hierarchy, a child agent, or while a request is in flight.
   * @return {void}
   * @method
   */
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
          this.ensureSelectedEditNode(hierarchy);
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

  /**
   * @description Whether a node can move one step among its ordered siblings.
   * @param {object} node - the sibling to test (`{ parentNodeId?, id }`).
   * @param {number} direction - `-1` for up, `1` for down.
   * @return {boolean} true when the target index stays within the sibling list.
   * @method
   */
  canMove(node: { parentNodeId?: string; id: string }, direction: -1 | 1): boolean {
    const siblings = this.siblingsOf(node.parentNodeId);
    const index = siblings.findIndex((entry) => entry.id === node.id);
    if (index === -1) return false;
    return index + direction >= 0 && index + direction < siblings.length;
  }

  /**
   * @description Ordered siblings of a node under the same parent.
   * @param {string | undefined} parentNodeId - the sibling parent id.
   * @return {AgentHierarchyNodeView[]} the siblings sorted by `order`.
   * @method
   */
  private siblingsOf(parentNodeId: string | undefined) {
    return (this.selected()?.nodes ?? [])
      .filter((node) => node.parentNodeId === parentNodeId)
      .slice()
      .sort((left, right) => left.order - right.order);
  }

  /**
   * @description Reorder a node one step among its siblings, then refresh the
   * resolved graph.
   * @summary No-op for the root, out-of-range moves, or while a request is busy.
   * @param {object} node - the sibling to move (`{ parentNodeId?, id }`).
   * @param {number} direction - `-1` for up, `1` for down.
   * @return {void}
   * @method
   */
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
          this.ensureSelectedEditNode(hierarchy);
          this.resolveSelected();
        },
        error: (error: unknown) => {
          this.mutating.set(false);
          this.fail(error);
        },
      });
  }

  /**
   * @description Open or close the inline label/instructions editor for a node.
   * @param {object} node - the node to edit (`{ id, instructions?, label? }`).
   * @return {void}
   * @method
   */
  toggleInstructions(node: { id: string; instructions?: string; label?: string }): void {
    if (this.editingNodeId() === node.id) {
      this.editingNodeId.set(undefined);
      return;
    }
    this.editingNodeId.set(node.id);
    this.instructionsDraft.set(node.instructions ?? '');
    this.labelDraft.set(node.label ?? '');
  }

  /**
   * @description Persist the node label/instructions draft and refresh the
   * resolved graph.
   * @summary Empty drafts are sent as `null` so the override is cleared.
   * @param {string} nodeId - the node being saved.
   * @return {void}
   * @method
   */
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
          this.ensureSelectedEditNode(hierarchy);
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

  /**
   * @description Show the inline subtree-removal confirmation for a node.
   * @param {string} nodeId - the node to remove.
   * @return {void}
   * @method
   */
  requestRemoveNode(nodeId: string): void {
    this.pendingRemoveNodeId.set(nodeId);
  }

  /**
   * @description Remove a node and its subtree, then refresh the resolved graph.
   * @param {string} nodeId - the node to remove.
   * @return {void}
   * @method
   */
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
          this.ensureSelectedEditNode(hierarchy);
          this.editingNodeId.set(undefined);
          this.message.set('harness.studio.hierarchy.status.nodeRemoved');
          this.resolveSelected();
        },
        error: (error: unknown) => {
          this.mutating.set(false);
          this.fail(error);
        },
      });
  }

  /**
   * @description Resolve the selected hierarchy into the graph preview.
   * @summary Keeps the current graph selection when it still exists, otherwise
   * selects the root; on failure clears the graph and stores the error.
   * @return {void}
   * @method
   */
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
          const current = this.selectedResolvedNodeId();
          const stillPresent = current && this.resolvedGraph().nodes.some((item) => item.node.nodeId === current);
          if (!stillPresent) {
            this.selectedResolvedNodeId.set(tree.root.nodeId);
          }
        },
        error: (error: unknown) => {
          this.resolving.set(false);
          this.resolved.set(undefined);
          this.selectedResolvedNodeId.set(undefined);
          this.resolvedError.set(harnessErrorMessage(error));
        },
      });
  }

  /**
   * @description Coerce a numeric input into a positive integer.
   * @param {number} value - the user-entered value.
   * @param {number} fallback - returned when the value is not finite or below 1.
   * @return {number} the truncated positive integer, or the fallback.
   * @method
   */
  private normalizeInt(value: number, fallback: number): number {
    const parsed = Number(value);
    return Number.isFinite(parsed) && parsed >= 1 ? Math.trunc(parsed) : fallback;
  }
}
