import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  computed,
  inject,
  signal,
} from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { FormsModule } from "@angular/forms";
import { DcfTranslatePipe } from "@decaf-ts/for-angular";
import { HarnessUiApi, type WorkflowValidationResponse } from "../api/harness-api.service";
import { harnessErrorMessage } from "../api/errors";
import {
  type AgentProfileView,
  type BlockKind,
  type WorkflowBlock,
  type WorkflowDocument,
  type WorkflowRunView,
  type WorkflowView,
} from "../api/types";
import { HarnessBlockPalette } from "./harness-block-palette.component";
import { HarnessBlockInspector } from "./harness-block-inspector.component";
import { defaultDocument, deriveBlockMix, newBlock } from "./block-mix";

/**
 * @description Workflow editor canvas (`ngx-decaf-harness-workflow-canvas`).
 * @summary Loads workflows and agent profiles, edits a {@link WorkflowDocument} through the palette, inspector, and edge controls, and drives validate/save/publish/run/resume against the workflow API. Derives the live {@link BlockMix} for the header badge.
 *
 * @class HarnessWorkflowCanvas
 * @category Harness UI
 */
@Component({
  selector: "ngx-decaf-harness-workflow-canvas",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    FormsModule,
    DcfTranslatePipe,
    HarnessBlockPalette,
    HarnessBlockInspector,
  ],
  host: { class: "harness-workflow" },
  template: `
    <section class="harness-workflow" [attr.aria-busy]="loading()">
      <header class="harness-workflow__header">
        <div class="harness-workflow__heading">
          <h1 class="harness-workflow__title">
            {{ "harness.workflow.title" | translate }}
          </h1>
          <div class="harness-workflow__mix" [attr.data-mix]="mix().badge">
            <span class="harness-workflow__badge">
              {{ "harness.workflow.badge." + mix().badge | translate }}
            </span>
            <span class="harness-workflow__counts">
              {{ mix().deterministic }} / {{ mix().llm }} / {{ mix().total }}
            </span>
          </div>
        </div>
        <div class="harness-workflow__actions">
          <button type="button" class="harness-workflow__button" (click)="newWorkflow()">
            {{ "harness.workflow.action.new" | translate }}
          </button>
          <button type="button" class="harness-workflow__button" [disabled]="loading()" (click)="save()">
            {{ "harness.workflow.action.save" | translate }}
          </button>
          <button type="button" class="harness-workflow__button" [disabled]="!selected()" (click)="validate()">
            {{ "harness.workflow.action.validate" | translate }}
          </button>
          <button type="button" class="harness-workflow__button harness-workflow__button--primary" [disabled]="!selected()" (click)="publish()">
            {{ "harness.workflow.action.publish" | translate }}
          </button>
        </div>
      </header>

      @if (error()) {
        <p class="harness-workflow__alert" role="alert">{{ error() }}</p>
      }
      @if (message()) {
        <p class="harness-workflow__status" role="status">{{ message() }}</p>
      }

      <div class="harness-workflow__list">
        @for (workflow of workflows(); track workflow.id) {
          <button
            type="button"
            class="harness-workflow__chip"
            [class.harness-workflow__chip--active]="workflow.id === selected()?.id"
            (click)="select(workflow)"
          >
            {{ workflow.name }}
            <span class="harness-workflow__chip-meta">
              v{{ workflow.publishedRevision ?? 0 }} · {{ workflow.badge }}
            </span>
          </button>
        }
      </div>

      <div class="harness-workflow__body">
        <ngx-decaf-harness-block-palette (add)="addBlock($event)" />

        <div class="harness-workflow__canvas">
          <label class="harness-workflow__field">
            <span>{{ "harness.workflow.field.name" | translate }}</span>
            <input
              class="harness-workflow__input"
              type="text"
              [ngModel]="name()"
              (ngModelChange)="name.set($event)"
            />
          </label>

          <ol class="harness-workflow__nodes" role="list">
            @for (node of doc().nodes; track node.id) {
              <li
                class="harness-workflow__node"
                [attr.data-block-kind]="node.kind"
                [class.harness-workflow__node--active]="node.id === selectedNodeId()"
                tabindex="0"
                (click)="selectedNodeId.set(node.id)"
                (keydown.enter)="selectedNodeId.set(node.id)"
                (keydown.space)="selectedNodeId.set(node.id); $event.preventDefault()"
              >
                <span class="harness-workflow__node-kind">{{ node.kind }}</span>
                <span class="harness-workflow__node-label">{{ node.label || node.id }}</span>
              </li>
            }
          </ol>

          <div class="harness-workflow__edges">
            <h3 class="harness-workflow__subtitle">
              {{ "harness.workflow.edges.title" | translate }}
            </h3>
            <div class="harness-workflow__edge-form">
              <select class="harness-workflow__input" [attr.aria-label]="'harness.workflow.edges.from' | translate" [ngModel]="edgeFrom()" (ngModelChange)="edgeFrom.set($event)">
                <option value="">{{ "harness.workflow.edges.from" | translate }}</option>
                @for (node of doc().nodes; track node.id) {
                  <option [value]="node.id">{{ node.id }}</option>
                }
              </select>
              <select class="harness-workflow__input" [attr.aria-label]="'harness.workflow.edges.to' | translate" [ngModel]="edgeTo()" (ngModelChange)="edgeTo.set($event)">
                <option value="">{{ "harness.workflow.edges.to" | translate }}</option>
                @for (node of doc().nodes; track node.id) {
                  <option [value]="node.id">{{ node.id }}</option>
                }
              </select>
              <select class="harness-workflow__input" [attr.aria-label]="'harness.workflow.edges.always' | translate" [ngModel]="edgeBranch()" (ngModelChange)="edgeBranch.set($event)">
                <option value="">{{ "harness.workflow.edges.always" | translate }}</option>
                <option value="true">true</option>
                <option value="false">false</option>
              </select>
              <button type="button" class="harness-workflow__button" (click)="addEdge()">
                {{ "harness.workflow.edges.add" | translate }}
              </button>
            </div>
            <ul class="harness-workflow__edge-list" role="list">
              @for (edge of doc().edges; track $index) {
                <li class="harness-workflow__edge">
                  <code>{{ edge.from }} → {{ edge.to }}{{ edge.branch ? " [" + edge.branch + "]" : "" }}</code>
                  <button type="button" class="harness-workflow__link" (click)="removeEdge($index)">
                    {{ "harness.workflow.edges.remove" | translate }}
                  </button>
                </li>
              }
            </ul>
          </div>

          @if (validation(); as result) {
            <div class="harness-workflow__validation" [attr.data-valid]="result.valid">
              <strong>
                {{ (result.valid ? "harness.workflow.validation.valid" : "harness.workflow.validation.invalid") | translate }}
              </strong>
              @if (result.issues.length) {
                <ul role="list">
                  @for (issue of result.issues; track issue.code + issue.message) {
                    <li>{{ issue.message }}</li>
                  }
                </ul>
              }
            </div>
          }

          <div class="harness-workflow__run">
            <h3 class="harness-workflow__subtitle">
              {{ "harness.workflow.run.title" | translate }}
            </h3>
            <input
              class="harness-workflow__input"
              type="text"
              [ngModel]="runInput()"
              (ngModelChange)="runInput.set($event)"
              [placeholder]="'harness.workflow.run.input' | translate"
            />
            <button
              type="button"
              class="harness-workflow__button harness-workflow__button--primary"
              [disabled]="!selected()"
              (click)="runWorkflow()"
            >
              {{ "harness.workflow.run.start" | translate }}
            </button>

            @if (run(); as run) {
              <div class="harness-workflow__run-result" [attr.data-status]="run.status">
                <p>
                  {{ "harness.workflow.run.status" | translate }}:
                  <strong>{{ run.status }}</strong>
                  · {{ run.totalCost }} {{ run.currency }}
                </p>
                @if (run.pendingNodeId) {
                  <div class="harness-workflow__gate" role="group">
                    <span>{{ "harness.workflow.run.gate" | translate }}: {{ run.pendingNodeId }}</span>
                    @for (option of run.pendingOptions ?? []; track option) {
                      <button type="button" class="harness-workflow__button" (click)="resume(option)">
                        {{ option }}
                      </button>
                    }
                  </div>
                }
                <table class="harness-workflow__costs">
                  <thead>
                    <tr>
                      <th>{{ "harness.workflow.run.block" | translate }}</th>
                      <th>{{ "harness.workflow.run.status" | translate }}</th>
                      <th>{{ "harness.workflow.run.cost" | translate }}</th>
                    </tr>
                  </thead>
                  <tbody>
                    @for (result of run.results; track result.nodeId) {
                      <tr>
                        <td>{{ result.nodeId }}</td>
                        <td>{{ result.status }}</td>
                        <td>
                          {{ (result.cost?.totalCost ?? 0) }}
                          {{ result.cost?.currency ?? run.currency }}
                        </td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            }
          </div>
        </div>

        <ngx-decaf-harness-block-inspector
          [block]="selectedNode()"
          [agents]="agents()"
          (change)="patchBlock($event)"
          (remove)="removeBlock($event)"
        />
      </div>
    </section>
  `,
  styles: [
    `
      :host { display: block; }
      .harness-workflow { display: flex; flex-direction: column; gap: 0.75rem; padding: 1rem; color: var(--dcf-alias-text-primary, CanvasText); }
      .harness-workflow__header { display: flex; align-items: flex-start; justify-content: space-between; gap: 0.75rem; flex-wrap: wrap; }
      .harness-workflow__heading { display: flex; align-items: center; gap: 0.75rem; flex-wrap: wrap; }
      .harness-workflow__title { margin: 0; font-size: 1.25rem; font-weight: 650; }
      .harness-workflow__mix { display: flex; align-items: center; gap: 0.5rem; font-size: 0.75rem; }
      .harness-workflow__badge { padding: 0.125rem 0.5rem; border-radius: 999px; font-weight: 600; background: var(--dcf-alias-brand-soft, color-mix(in srgb, Highlight 16%, transparent)); }
      .harness-workflow__mix[data-mix="mixed"] .harness-workflow__badge { background: var(--dcf-alias-state-warning-soft, #fef3c7); color: #92400e; }
      .harness-workflow__mix[data-mix="llm"] .harness-workflow__badge { background: var(--dcf-alias-brand-soft, #dbeafe); color: #1d4ed8; }
      .harness-workflow__counts { font-variant-numeric: tabular-nums; color: var(--dcf-alias-text-secondary, #6b7280); }
      .harness-workflow__actions { display: flex; gap: 0.375rem; flex-wrap: wrap; }
      .harness-workflow__button { padding: 0.375rem 0.625rem; border-radius: var(--dcf-alias-radius-md, 0.5rem); cursor: pointer; border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 16%, transparent)); background: var(--dcf-alias-surface-elevated, Canvas); color: inherit; font: inherit; }
      .harness-workflow__button--primary { background: var(--dcf-alias-brand-primary, #2563eb); border-color: transparent; color: #fff; }
      .harness-workflow__alert { margin: 0; color: var(--dcf-alias-state-danger, #b91c1c); }
      .harness-workflow__status { margin: 0; color: var(--dcf-alias-text-secondary, #6b7280); }
      .harness-workflow__list { display: flex; gap: 0.375rem; flex-wrap: wrap; }
      .harness-workflow__chip { display: flex; flex-direction: column; align-items: flex-start; padding: 0.375rem 0.625rem; border-radius: var(--dcf-alias-radius-md, 0.5rem); border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 14%, transparent)); background: var(--dcf-alias-surface-elevated, Canvas); color: inherit; cursor: pointer; }
      .harness-workflow__chip--active { border-color: var(--dcf-alias-brand-primary, #2563eb); }
      .harness-workflow__chip-meta { font-size: 0.6875rem; color: var(--dcf-alias-text-secondary, #6b7280); }
      .harness-workflow__body { display: grid; grid-template-columns: minmax(10rem, 12rem) minmax(0, 1fr) minmax(12rem, 16rem); gap: 0.75rem; align-items: start; }
      .harness-workflow__canvas { display: flex; flex-direction: column; gap: 0.75rem; min-width: 0; }
      .harness-workflow__field { display: flex; flex-direction: column; gap: 0.25rem; font-size: 0.8125rem; }
      .harness-workflow__input { padding: 0.375rem 0.5rem; border-radius: var(--dcf-alias-radius-md, 0.5rem); border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 16%, transparent)); background: var(--dcf-alias-surface-elevated, Canvas); color: inherit; font: inherit; }
      .harness-workflow__nodes { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 0.375rem; }
      .harness-workflow__node { display: flex; align-items: center; gap: 0.5rem; padding: 0.5rem 0.625rem; border-radius: var(--dcf-alias-radius-md, 0.5rem); border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 14%, transparent)); cursor: pointer; }
      .harness-workflow__node--active { border-color: var(--dcf-alias-brand-primary, #2563eb); background: var(--dcf-alias-brand-soft, #eff6ff); }
      .harness-workflow__node-kind { font-size: 0.6875rem; text-transform: uppercase; letter-spacing: 0.04em; color: var(--dcf-alias-text-secondary, #6b7280); min-width: 5rem; }
      .harness-workflow__node-label { font-weight: 600; font-size: 0.8125rem; }
      .harness-workflow__subtitle { margin: 0; font-size: 0.875rem; font-weight: 650; }
      .harness-workflow__edge-form { display: flex; gap: 0.375rem; flex-wrap: wrap; }
      .harness-workflow__edge-list { list-style: none; margin: 0.375rem 0 0; padding: 0; display: flex; flex-direction: column; gap: 0.25rem; }
      .harness-workflow__edge { display: flex; align-items: center; justify-content: space-between; gap: 0.5rem; font-size: 0.75rem; }
      .harness-workflow__link { background: transparent; border: none; color: var(--dcf-alias-state-danger, #b91c1c); cursor: pointer; font: inherit; }
      .harness-workflow__validation { border-radius: var(--dcf-alias-radius-md, 0.5rem); padding: 0.5rem 0.625rem; font-size: 0.8125rem; }
      .harness-workflow__validation[data-valid="true"] { background: var(--dcf-alias-state-success-soft, #dcfce7); }
      .harness-workflow__validation[data-valid="false"] { background: var(--dcf-alias-state-danger-soft, #fee2e2); }
      .harness-workflow__validation ul { margin: 0.375rem 0 0; padding-left: 1rem; }
      .harness-workflow__run { display: flex; flex-direction: column; gap: 0.5rem; }
      .harness-workflow__run-result { display: flex; flex-direction: column; gap: 0.5rem; font-size: 0.8125rem; }
      .harness-workflow__gate { display: flex; align-items: center; gap: 0.375rem; flex-wrap: wrap; }
      .harness-workflow__costs { width: 100%; border-collapse: collapse; font-size: 0.75rem; }
      .harness-workflow__costs th, .harness-workflow__costs td { text-align: left; padding: 0.25rem 0.375rem; border-bottom: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 12%, transparent)); }
      @media (max-width: 768px) {
        .harness-workflow__body { grid-template-columns: 1fr; }
      }
    `,
  ],
})
// eslint-disable-next-line @angular-eslint/component-class-suffix -- catalog-registered component id is HarnessWorkflowCanvas
export class HarnessWorkflowCanvas implements OnInit {
  private readonly api = inject(HarnessUiApi);
  private readonly destroyRef = inject(DestroyRef);

  readonly loading = signal(false);
  readonly error = signal<string | undefined>(undefined);
  readonly message = signal<string | undefined>(undefined);
  readonly workflows = signal<WorkflowView[]>([]);
  readonly agents = signal<AgentProfileView[]>([]);
  readonly selected = signal<WorkflowView | undefined>(undefined);
  readonly doc = signal<WorkflowDocument>(defaultDocument());
  readonly name = signal("Untitled workflow");
  readonly selectedNodeId = signal<string | undefined>(undefined);
  readonly validation = signal<WorkflowValidationResponse | undefined>(undefined);
  readonly run = signal<WorkflowRunView | undefined>(undefined);
  readonly runInput = signal("");
  readonly edgeFrom = signal("");
  readonly edgeTo = signal("");
  readonly edgeBranch = signal<"" | "true" | "false">("");

  readonly mix = computed(() => deriveBlockMix(this.doc()));
  readonly selectedNode = computed(() =>
    this.doc().nodes.find((node) => node.id === this.selectedNodeId())
  );

  ngOnInit(): void {
    this.loadWorkflows();
    this.loadAgents();
  }

  private loadWorkflows(): void {
    this.loading.set(true);
    this.api
      .workflows()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (rows) => {
          this.workflows.set(rows);
          this.loading.set(false);
        },
        error: (error: unknown) => {
          this.error.set(harnessErrorMessage(error));
          this.loading.set(false);
        },
      });
  }

  private loadAgents(): void {
    this.api
      .agents()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (rows) => this.agents.set(rows),
        error: () => this.agents.set([]),
      });
  }

  select(workflow: WorkflowView): void {
    this.selected.set(workflow);
    this.doc.set(clone(workflow.document));
    this.name.set(workflow.name);
    this.selectedNodeId.set(undefined);
    this.validation.set(undefined);
    this.run.set(undefined);
    this.error.set(undefined);
    this.message.set(undefined);
  }

  newWorkflow(): void {
    this.selected.set(undefined);
    this.doc.set(defaultDocument());
    this.name.set("Untitled workflow");
    this.selectedNodeId.set(undefined);
    this.validation.set(undefined);
    this.run.set(undefined);
    this.error.set(undefined);
  }

  addBlock(kind: BlockKind): void {
    const block = newBlock(kind);
    this.doc.update((document) => ({
      ...document,
      nodes: [...document.nodes, block],
      ...(kind === "trigger" && !document.entry ? { entry: block.id } : {}),
    }));
    this.selectedNodeId.set(block.id);
  }

  patchBlock(event: { id: string; patch: Partial<WorkflowBlock> }): void {
    this.doc.update((document) => ({
      ...document,
      nodes: document.nodes.map((node) =>
        node.id === event.id ? { ...node, ...event.patch } : node
      ),
    }));
  }

  removeBlock(id: string): void {
    this.doc.update((document) => ({
      ...document,
      nodes: document.nodes.filter((node) => node.id !== id),
      edges: document.edges.filter((edge) => edge.from !== id && edge.to !== id),
    }));
    if (this.selectedNodeId() === id) this.selectedNodeId.set(undefined);
  }

  addEdge(): void {
    const from = this.edgeFrom();
    const to = this.edgeTo();
    if (!from || !to) return;
    const branch = this.edgeBranch();
    this.doc.update((document) => ({
      ...document,
      edges: [
        ...document.edges,
        { from, to, ...(branch ? { branch } : {}) },
      ],
    }));
    this.edgeFrom.set("");
    this.edgeTo.set("");
    this.edgeBranch.set("");
  }

  removeEdge(index: number): void {
    this.doc.update((document) => ({
      ...document,
      edges: document.edges.filter((_edge, position) => position !== index),
    }));
  }

  save(): void {
    this.error.set(undefined);
    this.message.set(undefined);
    const body = { name: this.name(), document: this.doc() };
    const request = this.selected()
      ? this.api.updateWorkflow(this.selected()!.id, body)
      : this.api.createWorkflow(body);
    this.loading.set(true);
    request.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (workflow) => {
        this.loading.set(false);
        this.select(workflow);
        this.message.set("Saved");
        this.loadWorkflows();
      },
      error: (error: unknown) => {
        this.loading.set(false);
        this.error.set(harnessErrorMessage(error));
      },
    });
  }

  validate(): void {
    this.error.set(undefined);
    this.api
      .validateWorkflowDocument(this.doc())
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (result) => this.validation.set(result),
        error: (error: unknown) => this.error.set(harnessErrorMessage(error)),
      });
  }

  publish(): void {
    const workflow = this.selected();
    if (!workflow) return;
    this.error.set(undefined);
    this.api
      .publishWorkflow(workflow.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (version) => {
          this.loadWorkflows();
          this.api
            .workflow(workflow.id)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
              next: (fresh) => {
                this.select(fresh);
                this.message.set(`Published v${version.revision} (${version.contentHash.slice(0, 8)})`);
              },
            });
        },
        error: (error: unknown) => this.error.set(harnessErrorMessage(error)),
      });
  }

  runWorkflow(): void {
    const workflow = this.selected();
    if (!workflow) return;
    this.error.set(undefined);
    this.api
      .runWorkflow(workflow.id, { input: this.runInput() })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (run) => this.run.set(run),
        error: (error: unknown) => this.error.set(harnessErrorMessage(error)),
      });
  }

  resume(decision: string): void {
    const run = this.run();
    if (!run) return;
    this.api
      .resumeWorkflowRun(run.id, decision)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (next) => this.run.set(next),
        error: (error: unknown) => this.error.set(harnessErrorMessage(error)),
      });
  }
}

function clone(document: WorkflowDocument): WorkflowDocument {
  return JSON.parse(JSON.stringify(document)) as WorkflowDocument;
}
