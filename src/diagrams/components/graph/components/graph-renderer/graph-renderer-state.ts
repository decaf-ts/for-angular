/**
 * @module for-angular/graph/components/graph-renderer/graph-renderer-state
 * @summary Graph renderer model and view-model state.
 * @description Resolves the decorated workflow root, projects the graph renderer view model, exposes workflow metadata and builds serializable snapshots.
 */
import { computed, signal, type Injector, type WritableSignal } from '@angular/core';
import { Model, ModelBuilder } from '@decaf-ts/decorator-validation';
import { Constructor } from '@decaf-ts/decoration';
import type { GraphNodeManifest, GraphWorkflowSnapshot } from '@decaf-ts/as-graph/shared';
import { graphWorkflowDefinitionOf } from '@decaf-ts/as-graph/shared';
import type { GraphNodeCatalogService } from '../../catalog/GraphNodeCatalogService';
import type { GraphWorkflowDocumentStore } from '../../document/GraphWorkflowDocumentStore';
import { graphExecutionState } from '../../execution/GraphExecutionStateService';
import { graphRunLog } from '../../execution/GraphRunLogStore';
import type { GraphInspectionRunState } from '../graph-node-inspection/graph-node-inspection.component';
import { GraphRendererViewModel } from '../../types';
import {
  buildGraphRendererModel,
  buildGraphRendererSnapshot,
  buildGraphRendererViewModel,
  graphWorkflowUnresolvedNodeKinds,
  stringifyGraphRendererSnapshot,
} from '../../utils';
import { graphWorkflowDefinitionWithUiMetadata } from '../../workflow-inputs';
import type { GraphRendererWorkflowInputs } from './graph-renderer-workflow-inputs';

/**
 * @description Dependencies injected into {@link GraphRendererState}.
 * @summary Supplies the injector, document store, live catalogue accessor, workflow inputs controller and the workflow root/run accessors.
 * @interface GraphRendererStateDeps
 */
export interface GraphRendererStateDeps {
  /** @description Angular injector used when projecting the model. */
  injector: Injector;
  /** @description Document store owning the canonical workflow, when present. */
  documentStore: GraphWorkflowDocumentStore | null;
  /** @description Live accessor for the node catalogue service; read inside computed projections so late catalogue loads re-evaluate them. */
  catalogService: () => GraphNodeCatalogService | null;
  /** @description Run-form controller providing workflow input values and declared output ports. */
  workflowInputs: GraphRendererWorkflowInputs;
  /** @description Resolves the current workflow root (decorated class or model instance). */
  graphRoot: () => unknown;
  /** @description Available node manifests used when snapshotting the canvas. */
  availableNodes: () => GraphNodeManifest[];
  /** @description Current run-result lifecycle state. */
  runResultState: () => GraphInspectionRunState;
}

/**
 * @description Graph renderer model and view-model state.
 * @summary Resolves the decorated workflow root, projects the graph renderer view model, exposes workflow metadata and builds serializable snapshots.
 * @class GraphRendererState
 */
export class GraphRendererState {
  /** @description Per-node duplicate id counts carried in the editor snapshot metadata. */
  readonly duplicateCounts: WritableSignal<Record<string, number>> = signal<Record<string, number>>({});
  /** @description Raw serialized snapshot JSON shown in the developer preview. */
  readonly snapshotJson: WritableSignal<string> = signal('');
  /** @description Current diagram model, or `null` before it is built. */
  readonly model: WritableSignal<ReturnType<typeof buildGraphRendererModel> | null> = signal<ReturnType<
    typeof buildGraphRendererModel
  > | null>(null);

  /** @description Resolved decorated workflow root class, falling back to a generated model when none is provided. */
  readonly workflowRootClass = computed(() => this.resolveGraphRoot(this.deps.graphRoot()));

  /** @description Workflow definition merged with its UI metadata. */
  readonly workflowDefinition = computed(() => {
    const root = this.workflowRootClass();
    return graphWorkflowDefinitionWithUiMetadata(root, graphWorkflowDefinitionOf(root as never));
  });

  /** @description Projected renderer view model; empty while kind-only workflow entries await their catalogue manifests. */
  readonly viewModel = computed<GraphRendererViewModel>(() => {
    // R2-1: the frontend knows no node classes; kind-only workflow entries
    // resolve their display from the metadata catalogue manifests. The catalogue
    // load is asynchronous, so while a kind-only entry's manifest has not landed
    // the projection stays empty and re-evaluates once the manifest signal
    // resolves — never throwing from inside the computed, which would abort the
    // page's change detection before the seed effect can run.
    const manifests = this.deps.catalogService()?.manifests?.() ?? [];
    if (graphWorkflowUnresolvedNodeKinds(this.workflowRootClass() as never, manifests).length) {
      const workflow = this.workflowDefinition();
      return { workflow, inputs: [], outputs: [], nodes: [], edges: [], workflowOutputs: workflow.outputs };
    }
    const viewModel = buildGraphRendererViewModel(
      this.workflowRootClass() as never,
      this.deps.workflowInputs.values(),
      this.duplicateCounts(),
      manifests,
      this.workflowDefinition()
    );
    const declaredOutputs = this.deps.workflowInputs.declaredWorkflowOutputPorts();
    if (!declaredOutputs) return viewModel;
    const modelOutputs = new Map(this.workflowDefinition().outputs.map((port) => [port.property, port]));
    return {
      ...viewModel,
      workflowOutputs: declaredOutputs.map((port) => {
        const modelPort = modelOutputs.get(port.property);
        return modelPort ? { ...port, label: modelPort.label } : port;
      }) as GraphRendererViewModel['workflowOutputs'],
    };
  });

  /** @description Workflow title from graph metadata, falling back to the workflow tag. */
  readonly rootTitle = computed(() =>
    String(this.workflowDefinition().graph?.metadata?.['title'] ?? this.workflowDefinition().tag)
  );

  /** @description Workflow description surfaced in the dock's Docs tab, when authored. */
  readonly workflowDescription = computed(() => {
    const description = this.workflowDefinition().graph?.metadata?.['description'];
    return typeof description === 'string' && description ? description : '';
  });

  /**
   * Fit padding for the canvas. The inspector is a flex sibling of the canvas,
   * so it no longer overlays the diagram; only the docked run console reaches
   * into the canvas and needs bottom clearance.
   */
  readonly canvasFitPadding = computed<[number, number, number, number]>(() => {
    const bottom = graphRunLog.open() && !graphRunLog.collapsed() ? 380 : 64;
    return [24, 24, bottom + 24, 24];
  });

  /** @description Initial diagram configuration, including the initial fit-to-viewport padding. */
  readonly diagramConfig = computed(() => ({
    zoom: { zoomToFit: { onInit: true, padding: this.canvasFitPadding() } },
  }));

  /**
   * Whether the canvas is showing a run (execution) rather than edit mode.
   * Loop add-node ghosts are editor affordances and must not be projected while
   * run state is on the canvas: they are not really part of the workflow.
   */
  readonly executionActive = computed(
    () => this.deps.runResultState() !== 'idle' || Object.keys(graphExecutionState.nodeStates()).length > 0
  );

  /** @description Snapshot JSON exposed to the developer snapshot preview. */
  readonly snapshotPreview = computed(() => this.snapshotJson());

  /**
   * @description Creates the graph renderer state controller.
   * @param deps - Dependencies for the workflow root, catalogue, inputs and run state.
   */
  constructor(private readonly deps: GraphRendererStateDeps) {}

  /** @description Saves the current canvas as a serialized snapshot for the dev preview. */
  saveSnapshot(): void {
    const snapshot = this.buildSnapshot();
    if (snapshot) {
      this.snapshotJson.set(stringifyGraphRendererSnapshot(snapshot));
    }
  }

  /**
   * @description Builds the serializable snapshot of the current workflow canvas.
   * @returns The canonical snapshot, or `null` before the diagram model exists.
   */
  buildSnapshot(): GraphWorkflowSnapshot | null {
    const diagram = this.model();
    if (!diagram) return null;
    return buildGraphRendererSnapshot(
      this.workflowRootClass() as never,
      diagram,
      this.deps.workflowInputs.values(),
      this.duplicateCounts(),
      {},
      this.deps.availableNodes()
    );
  }

  /**
   * @description Current raw snapshot JSON value.
   * @returns The serialized snapshot JSON, or an empty string when none has been built.
   */
  snapshotValue(): string {
    return this.snapshotJson();
  }

  /**
   * @description Updates the raw snapshot JSON value.
   * @param value - The snapshot JSON text to store.
   */
  updateSnapshotValue(value: string): void {
    this.snapshotJson.set(value);
  }

  /**
   * @description Resolves a workflow root into a model constructor.
   * @param root - A model constructor, model instance, or missing root.
   * @returns The resolved constructor, or a generated model class when none was supplied.
   */
  private resolveGraphRoot(root: unknown): Constructor<Model> {
    if (typeof root === 'function') {
      return root as Constructor<Model>;
    }

    if (root instanceof Model) {
      return root.constructor as Constructor<Model>;
    }

    return ModelBuilder.builder<Model & Record<string, unknown>>().setName('GeneratedGraphRoot').build();
  }
}
