import { CommonModule } from '@angular/common';
import {
  Component,
  EnvironmentInjector,
  inject,
  input,
  computed,
  ElementRef,
  AfterViewInit,
  OnDestroy,
  NgZone,
  signal,
} from '@angular/core';
import { ModalController } from '@ionic/angular';
import { DcfButtonComponent, DcfContextMenuComponent, DcfIconComponent } from '@decaf-ts/for-angular';
import type { IContextMenuItem } from '@decaf-ts/for-angular';
import {
  NgDiagramBaseNodeTemplateComponent,
  NgDiagramNodeTemplate,
  NgDiagramModelService,
  NgDiagramPortComponent,
  NgDiagramService,
  type Node,
  type Edge,
} from 'ng-diagram';
import { PortDirection } from '@decaf-ts/as-graph/shared';
import { GRAPH_DEFAULT_NODE_CORNER_RADIUS, GRAPH_DEFAULT_NODE_SIZE, graphNodeSizeOf } from '@decaf-ts/as-graph/shared';
import type {
  GraphIconReference,
  GraphInputBinding,
  GraphJsonValue,
  GraphNodeDisplayManifest,
  GraphNodeInstance,
  GraphNodeManifest,
  GraphOutputBinding,
  GraphPortDefinition,
  GraphPortManifest,
} from '@decaf-ts/as-graph/shared';
import type { SwitchNodeMetadata, SwitchCase, NodeMetadataChange } from '@decaf-ts/as-graph/shared';
import { GraphDemoNodeData, type GraphCanvasPortDefinition } from '../../types';
import { graphConnectionPortSideOf, graphPortZoneOf, type GraphPortZone } from '../../port-zones';
import { graphExecutionState } from '../../execution/GraphExecutionStateService';
import { graphInspection } from '../../execution/GraphInspectionStore';
import { GraphWorkflowDocumentStore } from '../../document/GraphWorkflowDocumentStore';
import type { GraphDocumentCommand } from '../../document/GraphDocumentCommands';
import { graphNodeAddCommandOf } from '../../document/GraphDiagramMutationTranslator';
import { GraphNodeCatalogService } from '../../catalog/GraphNodeCatalogService';
import type { GraphNodeCatalogFailure } from '../../catalog/GraphNodeCatalogStore';
import { GRAPH_DYNAMIC_GHOST_HANDLE, graphRepeatGhostPortOf } from '../../catalog/GraphNodeResolution';
import { graphSelection } from '../../execution/GraphSelectionStore';
import { graphValidity } from '../../validation/GraphWorkflowValidityStore';
import {
  GraphNodeEditModalComponent,
  type GraphNodeEditResult,
} from '../graph-node-edit-modal/graph-node-edit-modal.component';
import {
  GraphSwitchEditModalComponent,
  type GraphSwitchEditResult,
} from '../graph-switch-edit-modal/graph-switch-edit-modal.component';
import { GraphTranslateService } from '../../i18n/graph-translate.service';
import { isTriggerPaletteEntry } from '../graph-renderer/graph-node-picker';
import { graphNodeStatusPillOf, type GraphNodeStatusPillState } from './graph-node-status';
import type {
  GraphNodeConnectionZoneKey,
  GraphNodePortSide,
  GraphNodeVisualState,
  IGraphNodeTemplateTheme,
} from './theme';
import { GRAPH_ENTRY_NODE_LEFT_RADIUS_RATIO, graphNodeTemplateTheme } from './theme';
import { graphIconImageSrcOf, graphIconNameOf } from './graph-icon';
import { GraphNodeMenuService } from './graph-node-menu.service';

export { graphIconImageSrcOf, graphIconNameOf, graphIconSpriteHrefOf } from './graph-icon';

/**
 * Brand logo key of the brand icons shipped under `src/diagrams/assets/brands/`.
 * Each key matches a `data-brand` asset rule in the component stylesheet.
 */
export type GraphNodeBrandIcon =
  | 'slack'
  | 'gmail'
  | 'google-docs'
  | 'google-sheets'
  | 'google-cloud-storage'
  | 'discord'
  | 'telegram'
  | 'teams'
  | 'whatsapp'
  | 'outlook'
  | 'sharepoint'
  | 'github'
  | 'gitlab'
  | 'jira'
  | 'azure-storage'
  | 's3'
  | 'redis';

/**
 * Brand logo per catalogue node kind. Kinds whose manifest shares a generic brand icon name
 * (`ti-brand-google`, `ti-brand-office`) or has no brand icon overlay (`core.agent.*` channel
 * kinds) resolve through their kind; every other brand node also matches through its icon name.
 */
const GRAPH_NODE_BRAND_BY_KIND: Record<string, GraphNodeBrandIcon> = {
  'core.comms.slack': 'slack',
  'core.agent.trigger.slack': 'slack',
  'core.agent.response.slack': 'slack',
  'core.comms.gmail': 'gmail',
  'core.io.googleDocs': 'google-docs',
  'core.io.googleSheets': 'google-sheets',
  'core.storage.googleCloudStorage': 'google-cloud-storage',
  'core.comms.discord': 'discord',
  'core.agent.trigger.discord': 'discord',
  'core.agent.response.discord': 'discord',
  'core.comms.telegram': 'telegram',
  'core.agent.trigger.telegram': 'telegram',
  'core.agent.response.telegram': 'telegram',
  'core.comms.teams': 'teams',
  'core.agent.trigger.teams': 'teams',
  'core.agent.response.teams': 'teams',
  'core.comms.whatsApp': 'whatsapp',
  'core.comms.microsoftOutlook': 'outlook',
  'core.io.microsoftSharePoint': 'sharepoint',
  'core.devops.github': 'github',
  'core.devops.gitlab': 'gitlab',
  'core.io.jira': 'jira',
  'core.storage.azureStorage': 'azure-storage',
  'core.storage.s3': 's3',
  'core.storage.redis': 'redis',
  'core.trigger.redis': 'redis',
};

/** Brand logo per generic `ti-brand-*` catalogue icon name (kind-ambiguous brands are kind-mapped). */
const GRAPH_NODE_BRAND_BY_ICON: Record<string, GraphNodeBrandIcon> = {
  'ti-brand-slack': 'slack',
  'ti-brand-discord': 'discord',
  'ti-brand-telegram': 'telegram',
  'ti-brand-teams': 'teams',
  'ti-brand-whatsapp': 'whatsapp',
  'ti-brand-jira': 'jira',
  'ti-brand-gitlab': 'gitlab',
  'ti-brand-github': 'github',
  'ti-brand-azure': 'azure-storage',
  'ti-brand-google-cloud': 'google-cloud-storage',
  'ti-brand-redis': 'redis',
  'ti-brand-aws': 's3',
};

/**
 * Resolves the brand logo rendered instead of the kit icon (owner request): a catalogue node
 * whose kind or `ti-brand-*` icon name matches a shipped brand asset shows that logo; every other
 * node keeps the kit icon path (`catalogue` sprite, `url`/`data:` image or letter silhouette).
 *
 * @param kind - Catalogue node kind (`node().data.kind`).
 * @param icon - Manifest icon reference (`node().data.iconReference`).
 * @param legacyIcon - Legacy icon name string (`node().data.icon`), used when no reference exists.
 * @returns {GraphNodeBrandIcon | undefined} the brand logo key, or `undefined` for kit icons.
 */
export function graphNodeBrandIconOf(
  kind: string,
  icon: GraphIconReference | undefined,
  legacyIcon?: string
): GraphNodeBrandIcon | undefined {
  const byKind = GRAPH_NODE_BRAND_BY_KIND[kind];
  if (byKind) return byKind;
  const name = icon?.type === 'catalogue' ? icon.name : legacyIcon;
  return name ? GRAPH_NODE_BRAND_BY_ICON[name] : undefined;
}

/**
 * Degraded-mode feedback for the node CRUD modal (G3-28): backend-down silently
 * drops dynamic parameter options, so the modal is told the catalogue is degraded
 * and why. Only a `degraded`/`failed` catalogue produces a notice.
 */
export function graphNodeCatalogDegradedNoticeOf(
  status: string,
  failure: GraphNodeCatalogFailure | null
): { degraded: boolean; reason: string } {
  const degraded = status === 'degraded' || status === 'failed';
  if (!degraded) return { degraded: false, reason: '' };
  return {
    degraded: true,
    reason:
      failure?.kind === 'malformed-response'
        ? 'The node catalogue backend returned an unexpected response; dynamic parameter options may be incomplete.'
        : 'The node catalogue backend is unavailable; dynamic parameter options may be incomplete.',
  };
}

const GRAPH_CANVAS_BOUNDARY_NODE_PREFIX = 'input-';
const GRAPH_CANVAS_GHOST_PREFIX = 'ghost-';

/**
 * Vocabulary used to split a single-token node name into readable words for the
 * category letter silhouette (D7/G3-24). Longest first so `foreach` -> `for`+`each`.
 */
const GRAPH_SILHOUETTE_WORDS = [
  'parallel',
  'schedule',
  'boundary',
  'approval',
  'webhook',
  'trigger',
  'manual',
  'switch',
  'return',
  'delay',
  'merge',
  'until',
  'while',
  'break',
  'agent',
  'error',
  'human',
  'event',
  'form',
  'code',
  'chat',
  'each',
  'text',
  'for',
  'log',
  'map',
  'if',
];

/**
 * D2 default-port predicate (DECAF-50 §4.22): the manifest's default port is the
 * complete-input `value` port (or a `default` output branch). Default ports are
 * always visible.
 *
 * Exported for the gate-2 P0 port-visibility unit tests.
 */
export function isGraphDefaultPort(port: { property: string; path?: string }): boolean {
  const id = port.path || port.property;
  return id === 'value' || id === 'default';
}

/**
 * D2 dynamic-port predicate (G3-08): ports the manifest generates from its
 * declarative dynamic rules (e.g. Switch case ports) carry no static `@uielement`
 * and are covered by the same visibility rule as every other visible port.
 *
 * Exported for the gate-2 P0 port-visibility unit tests.
 */
export function isGraphDynamicPort(port: { element?: unknown }): boolean {
  return !port.element;
}

/**
 * P3-01 ghost-port predicate: a dynamic repeat/orphan port the catalogue
 * resolves as a read-only placeholder. Its `graph.handle` carries the sentinel
 * because the canvas projection forwards `handle` and drops arbitrary port
 * metadata. Ghost ports are visible but never connectable.
 */
export function isGraphGhostPort(port: { graph?: { handle?: string } }): boolean {
  return port.graph?.handle === GRAPH_DYNAMIC_GHOST_HANDLE;
}

/** Maps a ghost manifest port onto the canvas port shape the template renders read-only. */
export function graphGhostCanvasPortOf(port: GraphPortManifest): GraphPortDefinition {
  const direction =
    port.direction === 'input'
      ? PortDirection.INPUT
      : port.direction === 'connection'
        ? PortDirection.CONNECTION
        : PortDirection.OUTPUT;
  return {
    property: port.id,
    path: port.id,
    direction,
    name: port.id,
    label: port.label || port.id,
    required: false,
    hidden: false,
    graph: { direction, handle: GRAPH_DYNAMIC_GHOST_HANDLE },
  };
}

/** A directly-provided value is anything but `undefined`, `null` or a blank string. */
function isGraphProvidedValue(value: unknown): boolean {
  if (value === undefined || value === null) return false;
  return typeof value !== 'string' || value.trim().length > 0;
}

/**
 * One zoned cluster of connection ports on a node edge (SAA-836 M1/U1).
 * `zoned: false` marks the legacy full-width bottom strip shared by every
 * port that declares no manifest zone.
 */
export interface GraphConnectionZoneGroup {
  key: string;
  side: 'top' | 'bottom' | 'left' | 'right';
  align: 'start' | 'center' | 'end';
  zoned: boolean;
  ports: GraphPortDefinition[];
}

/**
 * Groups visible connection ports into manifest-declared render zones
 * (SAA-836 M1/U1): zoned ports cluster by side+align with zone `order` inside
 * the group; unzoned ports share the legacy full-width bottom strip. The
 * legacy strip renders after the zoned clusters.
 *
 * Exported for the port-zone rendering unit tests.
 */
export function graphConnectionZoneGroupsOf(ports: GraphPortDefinition[]): GraphConnectionZoneGroup[] {
  const groups = new Map<string, GraphConnectionZoneGroup>();
  for (const port of ports) {
    const zone = graphPortZoneOf(port);
    const side = zone?.side ?? 'bottom';
    const align = zone?.align ?? 'center';
    const key = zone ? `${side}:${align}` : 'legacy';
    let group = groups.get(key);
    if (!group) {
      group = { key, side, align, zoned: !!zone, ports: [] };
      groups.set(key, group);
    }
    group.ports.push(port);
  }
  const ordered = [...groups.values()];
  for (const group of ordered) {
    group.ports.sort((left, right) => (graphPortZoneOf(left)?.order ?? 0) - (graphPortZoneOf(right)?.order ?? 0));
  }
  return ordered.sort((left, right) => (left.zoned === right.zoned ? 0 : left.zoned ? -1 : 1));
}

/**
 * Directly-provided input ports on a node instance (G4-R1/G4-R3): mirrors the
 * edit modal's prefill so the canvas and the modal agree on the checked/value
 * state. A port is value-provided when the manifest ships a prefilled
 * `default<PortId>` metadata value (the code node's `defaultCode`).
 *
 * Node `parameters` are **configuration**, not user-provided port values: the
 * decorated-class compiler folds port defaults and the legacy `metadata.loop`
 * configuration keys (`slice`, `condition`, `statePort`, …) into `parameters`, so
 * treating them as a directly-provided value would wrongly hide a required input
 * such as the for-each `slice` port. The serialized checked/value state that
 * G4-R3 mandates lives in the instance `inputBindings` (handled by the caller),
 * never in `parameters`.
 *
 * Exported for the port-visibility unit tests.
 */
export function directlyProvidedPortIds(
  node: Pick<GraphNodeInstance, 'metadata'> | undefined,
  // eslint-disable-next-line @typescript-eslint/array-type -- JSDoc cannot parse readonly array syntax.
  portIds: ReadonlyArray<string>
): Set<string> {
  const provided = new Set<string>();
  if (!node) return provided;
  const metadata = (node.metadata ?? {}) as Record<string, unknown>;
  for (const portId of portIds) {
    const prefilled = metadata[`default${portId.charAt(0).toUpperCase()}${portId.slice(1)}`];
    if (isGraphProvidedValue(prefilled)) provided.add(portId);
  }
  return provided;
}

/**
 * Port-visibility rule — D2 (G3-05..G3-08) refined by R3 (G4-R3).
 *
 * D2 remains in force: a port handle is visible when it is the manifest default
 * port, is connected, is a required input, is a dynamic (declarative) port, or when
 * the node is selected/connecting (`showAll`). The manifest `hidden` flag is a
 * CRUD-form flag, never a canvas-hiding authority.
 *
 * G4-R1/G4-R3 refine the input rules with the checkbox/port coupling: a directly
 * user-provided value (`mode: 'value'`, the unchecked checkbox) renders the value
 * indication with **no** connectable port — this takes precedence over the D2
 * required-input exception, so a prefilled required input (`code`) never renders a
 * handle; a checked input (`mode: 'port'`) reveals the port and expects a
 * connection. The "vanish" prohibition is satisfied by the visible checkbox/value
 * indication, not by a port handle.
 *
 * Exported for the port-visibility unit tests.
 */
export function graphPortVisible(
  port: {
    property: string;
    path?: string;
    required?: boolean;
    element?: unknown;
    graph?: { handle?: string };
    direction: PortDirection;
  },
  connected: ReadonlySet<string>,
  modes: Record<string, 'port' | 'value'>,
  showAll: boolean
): boolean {
  const portId = port.path || port.property;
  if (isGraphGhostPort(port)) return true;
  if (isGraphDefaultPort(port)) return true;
  if (connected.has(portId)) return true;
  // G4-R1/G4-R3 take precedence over the D2 required-input exception: a
  // directly-provided input value (`value` binding, the unchecked checkbox) shows
  // its value indication and must never render a connectable port, even when the
  // input is required and unconnected (the prefilled `code` port).
  if (port.direction === PortDirection.INPUT && modes[portId] === 'value') return false;
  if (port.direction === PortDirection.INPUT && port.required === true) return true;
  if (isGraphDynamicPort(port)) return true;
  // G4-R3: a checked input (`port` binding) reveals the port even when
  // unconnected. Both modes are pre-filled from the backend.
  if (port.direction === PortDirection.INPUT && modes[portId] === 'port') return true;
  return showAll;
}

/**
 * Readable category letter silhouette (D7/G3-24): the fallback when the manifest
 * provides no icon. Derived from the node's human name by splitting camelCase and
 * word boundaries and taking the first letter of up to two tokens — never just the
 * title's first character. `"Foreach"` -> `"FE"`, `"Split text"` -> `"ST"`.
 *
 * Exported for the gate-2 P0 node-face unit tests.
 */
export function graphNodeLetterSilhouetteOf(name: string): string {
  if (!name) return '?';
  const spaced = name
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[^a-zA-Z0-9]+/g, ' ')
    .trim();
  let tokens = spaced.split(/\s+/).filter(Boolean);
  if (tokens.length === 1) {
    const lower = tokens[0].toLowerCase();
    for (const word of GRAPH_SILHOUETTE_WORDS) {
      if (lower === word) break;
      if (lower.startsWith(word) && lower.length > word.length) {
        tokens = [word, lower.slice(word.length)];
        break;
      }
    }
  }
  const initials = tokens.map((token) => token.charAt(0).toUpperCase()).filter(Boolean);
  return initials.slice(0, 2).join('') || '?';
}

/**
 * Document-native switch write path (§4.4.4/§4.18): the canonical switch
 * instance carries its configuration in TWO shapes.
 * - `parameters["switch"]` block — backend executor parity
 *   (`SwitchGraphNodeExecutor.readSwitchMetadata` reads that block).
 * - top-level `parameters["cases"]`/`parameters["hasDefault"]` — the shared
 *   dynamic-port rules (`repeatFromParameter` on `cases`, `togglePort` on
 *   `hasDefault`) and both catalogue resolvers read that surface; the adapter's
 *   projection sizes the switch from `parameters["cases"]` as well.
 */
function switchParameterBlockOf(meta: SwitchNodeMetadata): Record<string, GraphJsonValue> {
  const cases = (meta.cases ?? []).map((entry) => ({
    id: entry.id,
    label: entry.label,
    condition: entry.condition,
    outputPort: entry.outputPort,
  })) as unknown as GraphJsonValue;
  const hasDefault = meta.hasDefault === true;
  return {
    cases,
    hasDefault,
    switch: {
      cases,
      defaultPort: meta.defaultPort ?? 'default',
      hasDefault,
    } as unknown as GraphJsonValue,
  } as Record<string, GraphJsonValue>;
}

function graphSwitchManifestPortOf(port: GraphPortManifest): GraphPortDefinition {
  return {
    property: port.id,
    path: port.id,
    direction: PortDirection.OUTPUT,
    name: port.id,
    label: port.label || port.id,
    required: false,
    hidden: false,
  };
}

function computeSwitchMetadataChange(
  currentData: GraphDemoNodeData,
  meta: SwitchNodeMetadata,
  display?: GraphNodeDisplayManifest,
  manifest?: GraphNodeManifest
): NodeMetadataChange {
  const defaultPortName = meta.defaultPort ?? 'default';
  const hasDefault = meta.hasDefault === true;
  const casePortNames = new Set((meta.cases || []).map((c: SwitchCase) => c.outputPort));

  const basePorts: GraphPortDefinition[] = currentData.ports ?? [];
  const nonDefaultNonCasePorts = basePorts.filter(
    (p) => p.property !== defaultPortName && !casePortNames.has(p.property)
  );
  const dynamicPorts = manifest?.dynamicPorts ?? [];
  const defaultRule = dynamicPorts.find(
    (rule): rule is Extract<typeof rule, { type: 'togglePort' }> =>
      rule.type === 'togglePort' && rule.port.id === defaultPortName
  );
  const repeatRule = dynamicPorts.find(
    (rule): rule is Extract<typeof rule, { type: 'repeatFromParameter' }> =>
      rule.type === 'repeatFromParameter' && rule.parameter === 'cases'
  );
  const defaultPort =
    basePorts.find((p) => p.property === defaultPortName) ??
    (defaultRule ? graphSwitchManifestPortOf(defaultRule.port) : undefined);

  const casePorts: GraphPortDefinition[] = (meta.cases || []).map((c: SwitchCase) => ({
    property: c.outputPort,
    name: c.label,
    direction: PortDirection.OUTPUT,
    label: c.label,
    required: false,
    hidden: false,
    path: c.outputPort,
  }));

  const ports = [...nonDefaultNonCasePorts, ...casePorts];
  if (hasDefault && defaultPort) {
    ports.push(defaultPort);
  }
  if (!casePorts.length) {
    const ghost = repeatRule ? graphRepeatGhostPortOf(repeatRule) : undefined;
    if (ghost) ports.push(graphGhostCanvasPortOf(ghost));
  }

  const caseCount = (meta.cases || []).length;
  // Value-driven growth (D1/G3-03): the size comes from the manifest's
  // declared display rules — never a hardcoded per-node formula.
  const size = graphNodeSizeOf(
    {
      width: display?.width,
      height: display?.height,
      sizeRules: display?.sizeRules,
    },
    { cases: caseCount }
  );
  return {
    ports,
    size,
    dataPatch: { switchMetadata: meta },
  };
}

/**
 * Canvas node template for the graph editor: renders node chrome, ports, and
 * badges from the node's manifest-derived data, including loop and switch
 * indicator overlays (DECAF-50 §4.4). The face follows the n8n node look on the
 * kit standard: a flat 96px-class tile (thin translucent border, manifest corner
 * radius) with the brand/kit icon centred, the name below the tile, small status
 * marks and port dots with chip labels. Visual classes live in `theme.ts`; the
 * stylesheet keeps only the ng-diagram wrapper neutralisation, the brand-icon
 * asset references and the touch reveal rules.
 */
@Component({
  selector: 'app-graph-node-template',
  standalone: true,
  imports: [
    CommonModule,
    DcfButtonComponent,
    DcfContextMenuComponent,
    DcfIconComponent,
    NgDiagramBaseNodeTemplateComponent,
    NgDiagramPortComponent,
  ],
  templateUrl: './graph-node-template.component.html',
  styleUrl: './graph-node-template.component.scss',
})
export class GraphNodeTemplateComponent implements NgDiagramNodeTemplate<GraphDemoNodeData>, AfterViewInit, OnDestroy {
  /** Tailwind class map of the component (`theme.ts`). */
  protected readonly theme: IGraphNodeTemplateTheme = graphNodeTemplateTheme;

  node = input.required<Node<GraphDemoNodeData>>();
  private readonly modelService = inject(NgDiagramModelService);
  private readonly diagramService = inject(NgDiagramService);
  private readonly injector = inject(EnvironmentInjector);
  private readonly modalCtrl = inject(ModalController);
  private readonly hostRef = inject(ElementRef<HTMLElement>);
  private readonly zone = inject(NgZone);
  private readonly documentStore = inject(GraphWorkflowDocumentStore, { optional: true });
  private readonly catalog = inject(GraphNodeCatalogService);
  private readonly i18n = inject(GraphTranslateService);
  private readonly nodeMenu = inject(GraphNodeMenuService);
  private portObserver: MutationObserver | null = null;
  private pendingRaf: number | null = null;

  ngAfterViewInit() {
    const host = this.hostRef.nativeElement;
    const nodeEl = host.closest('.ng-diagram-node') as HTMLElement | null;
    if (!nodeEl) return;

    this.zone.runOutsideAngular(() => {
      this.portObserver = new MutationObserver(() => {
        if (this.pendingRaf !== null) return;
        this.pendingRaf = requestAnimationFrame(() => {
          this.pendingRaf = null;
          this.remeasurePorts(nodeEl);
        });
      });
      this.portObserver.observe(nodeEl, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['data-port-id', 'style', 'class'],
      });
    });

    this.pendingRaf = requestAnimationFrame(() => {
      this.pendingRaf = null;
      this.remeasurePorts(nodeEl);
    });
  }

  ngOnDestroy() {
    this.closeNodeMenu();
    if (this.portObserver) {
      this.portObserver.disconnect();
      this.portObserver = null;
    }
    if (this.pendingRaf !== null) {
      cancelAnimationFrame(this.pendingRaf);
      this.pendingRaf = null;
    }
  }

  private remeasurePorts(nodeEl: HTMLElement) {
    const id = this.node().id;
    const nodeRect = nodeEl.getBoundingClientRect();
    if (nodeRect.width === 0 && nodeRect.height === 0) return;

    let scale = 1;
    try {
      scale = this.modelService.metadata()?.viewport?.scale ?? 1;
    } catch {
      scale = 1;
    }

    const portEls = nodeEl.querySelectorAll('[data-port-id]');
    const portUpdates: {
      portId: string;
      portChanges: { position: { x: number; y: number }; size: { width: number; height: number } };
    }[] = [];
    portEls.forEach((el) => {
      const portId = el.getAttribute('data-port-id');
      if (!portId) return;
      const r = el.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) return;
      portUpdates.push({
        portId,
        portChanges: {
          position: { x: (r.left - nodeRect.left) / scale, y: (r.top - nodeRect.top) / scale },
          size: { width: r.width / scale, height: r.height / scale },
        },
      });
    });
    if (portUpdates.length === 0) return;

    const ds = this.diagramService as unknown as {
      flowCoreProvider?: {
        provide: () => { updater: { applyPortChanges: (nodeId: string, updates: typeof portUpdates) => void } };
      };
    };
    const flowCore = ds.flowCoreProvider?.provide();
    if (!flowCore) return;
    flowCore.updater.applyPortChanges(id, portUpdates);
  }

  readonly nodeExecutionState = computed(() => {
    const id = this.node().id;
    return graphExecutionState.nodeStates()[id];
  });

  /**
   * Document-carried node instance (D4): the pin state is read from and written
   * to the canonical document, never a component-local flag.
   */
  private readonly documentNode = computed(() => {
    const nodeId = this.node().id;
    return this.documentStore?.signals.document()?.nodes.find((candidate) => candidate.id === nodeId);
  });

  /**
   * UI data-pin state (D4, DECAF-50 §4.22): pinned iff the canonical document
   * carries the node's pin state. The CSS class is incidental; the document is
   * the authority.
   */
  readonly isPinned = computed(() => this.documentNode()?.pinned !== undefined);

  /**
   * Document-carried node-disable state (UI2/P1-11): the canvas toggle writes
   * `disabled` on the canonical instance and the engine honours it at execution
   * time (DECAF-50 §4.9). Never a component-local flag.
   */
  readonly isDisabled = computed(() => this.documentNode()?.disabled === true);

  /**
   * Whether the node is pinnable (D4/G3-14): the pin affordance renders only
   * when the manifest declares the node pinnable. Non-member canvases (ghosts,
   * consumed widgets without a manifest) default to pinnable.
   */
  readonly isPinnable = computed(() => this.node().data.pinnable !== false);

  /**
   * Whether the node carries at least one graph validation issue (D5/G3-16):
   * the canvas highlights it so the invalid state is visible per node.
   */
  readonly isInvalid = computed(() => graphValidity.invalidNodeIds().has(this.node().id));

  readonly statusLabel = computed(() => {
    const state = this.nodeExecutionState();
    if (!state) return '';
    return state['status'] as string;
  });

  /**
   * Status pill (UI2/P1-11): the run state folded onto
   * `idle | running | success | error | skipped | pinned`, with the pin state
   * from the canonical document filling in when the node has not run. Label is
   * resolved through the graph locale service (English fallback).
   */
  readonly statusPill = computed(() => {
    const pill = graphNodeStatusPillOf(this.statusLabel() || undefined, this.isPinned());
    return {
      state: pill.state,
      label: this.i18n.key(`graph.editor.node.status.${pill.state}`, pill.label),
    };
  });

  /**
   * Tabler glyph of the small status mark (OD11: status is never colour-only; the
   * mark pairs its tone with this icon and the visually hidden pill label).
   */
  private static readonly STATUS_ICONS: Record<GraphNodeStatusPillState, string> = {
    idle: 'circle',
    running: 'loader-2',
    success: 'check',
    error: 'x',
    skipped: 'player-skip-forward',
    pinned: 'pin',
  };

  /** Tabler icon name of the rendered status mark. */
  readonly statusIcon = computed<string>(() => GraphNodeTemplateComponent.STATUS_ICONS[this.statusPill().state]);

  /**
   * Single exclusive visual state of the node face (border, ring, shadow, opacity and
   * animation). Resolved with the stylesheet precedence of the former SCSS:
   * disabled > pinned > cached > invalid > run states > connecting > selected > idle.
   */
  readonly visualState = computed<GraphNodeVisualState>(() => {
    if (this.isDisabled()) return 'disabled';
    if (this.isPinned()) return 'pinned';
    const status = this.statusLabel();
    if (status === 'cached') return status;
    if (this.isInvalid()) return 'invalid';
    if (status === 'skipped' || status === 'failed' || status === 'succeeded' || status === 'blocked' || status === 'running')
      return status;
    if (this.isConnecting()) return 'connecting';
    if (this.isSelected()) return 'selected';
    return 'idle';
  });

  /** Whether the action cluster stays revealed without hovering (pinned and disabled nodes). */
  readonly actionsRevealed = computed<boolean>(() => this.isPinned() || this.isDisabled());

  /**
   * State decoration classes of the node face. Pinned and disabled nodes own no
   * ring, so a selected pinned/disabled node keeps the translucent selection halo.
   */
  readonly nodeStateClasses = computed<string>(() => {
    const state = this.visualState();
    const base = this.theme.nodeState[state];
    if (this.isSelected() && (state === 'pinned' || state === 'disabled')) {
      return `${base} ${this.theme.selectedRing}`;
    }
    return base;
  });

  /** Brand logo key rendered in place of the kit icon, or `undefined` for kit icons. */
  readonly brandIcon = computed<GraphNodeBrandIcon | undefined>(() =>
    graphNodeBrandIconOf(this.node().data.kind, this.iconReference(), this.node().data.icon)
  );

  /**
   * Placement classes of one connection-port zone group (`legacy` strip or a
   * manifest side/align anchor).
   *
   * @param group - The connection zone group to place.
   * @returns The Tailwind placement classes for the group container.
   */
  connectionZoneClass(group: GraphConnectionZoneGroup): string {
    const key: GraphNodeConnectionZoneKey = group.zoned
      ? (`${group.side}-${group.align}` as GraphNodeConnectionZoneKey)
      : 'legacy';
    return this.theme.connectionZone[key];
  }

  /**
   * Placement classes of a connection-port label, offset around its handle per
   * the parent zone edge.
   *
   * @param side - The zone edge the connection port sits on.
   * @returns The Tailwind offset classes for the label.
   */
  connectionLabelClass(side: GraphNodePortSide): string {
    return this.theme.portLabelSide[side];
  }

  /**
   * Tone classes of a port label: required input wins over value-bound, which wins
   * over the ghost placeholder tone; every other label keeps the default tone.
   *
   * @param port - The canvas port whose label is rendered.
   * @param valueBound - Whether the port carries a value binding (`port` vs `value`).
   * @returns The Tailwind tone classes for the label.
   */
  portLabelTone(port: { required?: boolean; graph?: { handle?: string } }, valueBound: boolean): string {
    if (port.required === true) return this.theme.portLabelTone.required;
    if (valueBound) return this.theme.portLabelTone.valueBound;
    if (this.isGhostPort(port)) return this.theme.portLabelTone.ghost;
    return this.theme.portLabelTone.default;
  }

  /** Localized node-disable toggle label for the canvas action (`Disable`/`Enable`). */
  readonly disableLabel = computed(() =>
    this.isDisabled()
      ? this.i18n.key('graph.editor.node.enable', 'Enable node')
      : this.i18n.key('graph.editor.node.disable', 'Disable node')
  );

  /** Localized accessible name for the pin action (icon-only control, OD11). */
  readonly pinLabel = computed(() =>
    this.isPinned()
      ? this.i18n.key('graph.editor.node.unpin', 'Unpin node')
      : this.i18n.key('graph.editor.node.pin', 'Pin node')
  );

  /** Localized accessible name for the delete action (icon-only control, OD11). */
  readonly deleteLabel = computed(() => this.i18n.key('graph.editor.node.delete', 'Delete node'));

  /** Localized accessible name and menu label of the node actions context menu. */
  readonly nodeMenuLabel = computed(() => this.i18n.key('graph.editor.node.menu', 'Node actions'));

  /** DOM id of the node actions menu panel, referenced by the "..." trigger `aria-controls`. */
  readonly nodeMenuUid = computed<string>(() => `graph-node-menu-${this.node().id}`);

  /** Whether the button-triggered node actions context menu is open (one node menu open at a time). */
  readonly nodeMenuOpen = computed<boolean>(() => this.nodeMenu.isOpen(this.node().id));
  /** Trigger element the button-triggered node actions context menu anchors to. */
  readonly nodeMenuAnchor = signal<HTMLElement | null>(null);

  /**
   * Rows of the node actions context menu (right click on the node and the "..."
   * button): the same actions the flat action row already offers — disable/enable,
   * pin/unpin when the node is pinnable, and delete (danger).
   */
  readonly nodeMenuItems = computed<readonly IContextMenuItem[]>(() => {
    const items: IContextMenuItem[] = [
      {
        id: 'disable',
        label: this.disableLabel(),
        literal: true,
        icon: this.isDisabled() ? 'player-play' : 'player-pause',
      },
    ];
    if (this.isPinnable()) {
      items.push({ id: 'pin', label: this.pinLabel(), literal: true, icon: 'pin' });
    }
    items.push({
      id: 'delete',
      label: this.deleteLabel(),
      literal: true,
      icon: 'trash',
      danger: true,
      separatorBefore: true,
    });
    return items;
  });

  /** Opens or closes the button-triggered node actions menu at its trigger. */
  toggleNodeMenu(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    if (this.nodeMenuOpen()) {
      this.closeNodeMenu();
      return;
    }
    this.nodeMenuAnchor.set((event.currentTarget ?? event.target) as HTMLElement);
    this.nodeMenu.open(this.node().id);
  }

  /** Closes the button-triggered node actions menu. */
  closeNodeMenu(): void {
    this.nodeMenu.close(this.node().id);
  }

  /** Runs the chosen node actions menu row through the existing action methods. */
  onNodeMenuSelect(item: IContextMenuItem): void {
    this.closeNodeMenu();
    switch (item.id) {
      case 'disable':
        this.toggleDisabled();
        break;
      case 'pin':
        this.pinNode();
        break;
      case 'delete':
        void this.deleteNode();
        break;
    }
  }

  /**
   * Accessible name for the focusable node surface (OD11 keyboard reachability).
   * The node article is in the tab order so keyboard users can open it without a
   * pointer double-click; its child action buttons keep their own names.
   */
  readonly nodeAccessibleLabel = computed(() => {
    const title = this.node().data.title;
    return this.i18n.key('graph.editor.node.open', `${title}: open node (press Enter)`);
  });

  /**
   * Keyboard activation for the node surface (OD11). Only fires when the article
   * itself is focused — keystrokes on the nested action buttons bubble but are
   * ignored so Enter on "delete" never also opens the node.
   */
  onNodeKeydown(event: KeyboardEvent): void {
    if (event.target !== event.currentTarget) return;
    if (event.key !== 'Enter' && event.key !== ' ') return;
    void this.openEditor(event);
  }

  /**
   * Whether this node has already executed. It never removes the CRUD form:
   * double-clicking always opens CRUD, and a ran node routes to the D3
   * three-pane split view whose CENTER pane is that same CRUD form
   * (DECAF-50 §4.22 D3/G3-10).
   *
   * R2-3(10): `skipped` is the faded run state and counts as executed for the
   * split-view route — a faded node must still open its inputs/outputs.
   */
  readonly hasRan = computed(() => {
    if (graphInspection.has(this.node().id)) return true;
    const state = this.nodeExecutionState();
    if (!state) return false;
    const status = state.status as string;
    return status === 'succeeded' || status === 'failed' || status === 'cached' || status === 'skipped';
  });

  readonly isSelected = computed(() => {
    const nodeId = this.node().id;
    return graphSelection.selectedNodeIds().has(nodeId);
  });

  readonly isConnecting = computed(() => {
    const linking = this.diagramService.actionState().linking;
    return !!linking && linking.sourceNodeId === this.node().id;
  });

  readonly connectedPortIds = computed(() => {
    const nodeId = this.node().id;
    const edges = this.modelService.edges();
    const ids = new Set<string>();
    for (const edge of edges) {
      if (edge.source === nodeId && edge.sourcePort) ids.add(edge.sourcePort);
      if (edge.target === nodeId && edge.targetPort) ids.add(edge.targetPort);
    }
    return ids;
  });

  /**
   * Document-active port modes (canonical-only): the mode map derives from
   * the node instance's input bindings in the document store (§4.4.5) —
   * 'edge' reads as the legacy `port` mode, literal/expression as `value`.
   *
   * G4-R1/G4-R3: the canvas must agree with the edit modal's prefill. A node
   * that ships a directly-provided value for an input — an instance parameter,
   * or the manifest's `default<Port>` metadata (the code node's `defaultCode`) —
   * is value-provided even without an explicit binding, so its required port
   * renders no connectable handle.
   */
  readonly portModes = computed(() => {
    const node = this.documentNode();
    const modes: Record<string, 'port' | 'value'> = {};
    for (const [portId, binding] of Object.entries(node?.inputBindings ?? {})) {
      if (binding?.mode !== 'edge') {
        modes[portId] = 'value';
        continue;
      }
      modes[portId] = 'port';
    }
    const inputPortIds = this.node()
      .data.ports.filter((port) => port.direction === PortDirection.INPUT)
      .map((port) => port.path || port.property);
    for (const portId of directlyProvidedPortIds(node, inputPortIds)) {
      if (modes[portId] === undefined) modes[portId] = 'value';
    }
    return modes;
  });

  readonly iconFallback = computed(() => graphNodeLetterSilhouetteOf(this.node().data.title || this.node().data.kind));

  /** Manifest icon reference (D7/G3-25) rendered per reference type. */
  readonly iconReference = computed<GraphIconReference | undefined>(() => this.node().data.iconReference);

  /** Manifest-authoritative corner radius (D1/G3-04). */
  readonly cornerRadiusPx = computed<number>(() => this.node().data.cornerRadius ?? GRAPH_DEFAULT_NODE_CORNER_RADIUS);

  /**
   * Whether the node is an entry node (trigger): the entry-node silhouette (R2) rounds its left
   * corners large like n8n's trigger card. Uses the picker's trigger predicate so the canvas and
   * the creation palette agree on which nodes are triggers.
   */
  readonly isEntryNode = computed<boolean>(() => isTriggerPaletteEntry(this.node().data));

  /**
   * CSS `border-radius` of the node face. Regular nodes keep the manifest corner radius; entry
   * nodes take an n8n-style D silhouette: the left corners round by half the tile height (a full
   * semicircle) and the right corners keep the smaller manifest radius.
   */
  readonly nodeBorderRadius = computed<string>(() => {
    const radius = this.cornerRadiusPx();
    if (!this.isEntryNode()) return `${radius}px`;
    const height = this.node().size?.height ?? GRAPH_DEFAULT_NODE_SIZE;
    const left = Math.max(radius, Math.round(height * GRAPH_ENTRY_NODE_LEFT_RADIUS_RATIO));
    return `${left}px ${radius}px ${radius}px ${left}px`;
  });

  /** Manifest-authoritative face silhouette (D1/G3-04). */
  readonly nodeShape = computed<string>(() => this.node().data.shape ?? 'rounded');

  /** Tabler symbol name of the `catalogue` icon rendered by the kit icon component. */
  readonly iconName = computed<string | null>(() => graphIconNameOf(this.iconReference()));

  /** `url` / `data:` icons resolve to an image source. */
  readonly iconImageSrc = computed<string | null>(() => graphIconImageSrcOf(this.iconReference()));

  inputPorts() {
    return this.visiblePorts(PortDirection.INPUT);
  }

  outputPorts() {
    // Sort output ports so that 'completed' renders first (topmost on the right edge)
    return this.visiblePorts(PortDirection.OUTPUT).sort((a, b) => {
      const aCompleted = a.property === 'completed' ? 0 : 1;
      const bCompleted = b.property === 'completed' ? 0 : 1;
      return aCompleted - bCompleted;
    });
  }

  connectionPorts() {
    return this.visiblePorts(PortDirection.CONNECTION);
  }

  /**
   * Zoned connection port groups (SAA-836 M1/U1): manifest-declared zones group
   * the mastra agent family's connection handles into per-edge clusters
   * (memory bottom-left, scorers top-right, sub-agents top-left,
   * hooks/sandbox top-middle, tools/skill bottom-middle; the memory node's
   * embedding zone bottom-centre). Ports without a zone
   * keep the legacy full-width bottom strip.
   */
  connectionZoneGroups() {
    return graphConnectionZoneGroupsOf(this.connectionPorts());
  }

  /** ng-diagram edge side for one connection port handle. */
  connectionPortSide(port: GraphPortDefinition): GraphPortZone['side'] {
    return graphConnectionPortSideOf(port);
  }

  /**
   * Resolves the canvas port id ng-diagram uses for a projected port.
   *
   * Prefers the canvas-only `canvasId` (set for a colliding output handle) and
   * falls back to the document `path`/`property`, so ordinary ports keep their
   * original handle.
   *
   * @param port - The projected port carrying its optional `canvasId`, document `path`, and `property`.
   * @returns The canvas port id used for handles, selection, and connection lookups.
   */
  canvasPortId(port: { canvasId?: string; property: string; path?: string }): string {
    return port.canvasId || port.path || port.property;
  }

  private connectedDocumentPortIds(connectedCanvas: ReadonlySet<string>): Set<string> {
    const canvasToHandle = new Map<string, string>();
    for (const port of this.node().data.ports as GraphCanvasPortDefinition[]) {
      const handle = port.path || port.property;
      canvasToHandle.set(port.canvasId || handle, handle);
    }
    const ids = new Set<string>();
    for (const canvasId of connectedCanvas) ids.add(canvasToHandle.get(canvasId) ?? canvasId);
    return ids;
  }

  connectionColor(category?: string): string {
    if (!category) return '#64748b';
    const colors: Record<string, string> = {
      model: '#3b82f6',
      memory: '#10b981',
      workspace: '#f59e0b',
      // Mastra agent family zone categories (SAA-836 M1): the palette mirrors
      // the as-graph `registerBuiltinCategoryStyles` connection styles so both
      // surfaces read as one editor.
      tools: '#0ea5e9',
      hooks: '#f97316',
      skill: '#8b5cf6',
      sandbox: '#14b8a6',
      scorers: '#ec4899',
      embedding: '#6366f1',
      subagents: '#84cc16',
    };
    return colors[category] ?? '#64748b';
  }

  async deleteNode(event?: Event) {
    event?.preventDefault();
    event?.stopPropagation();
    const nodeId = this.node().id;
    if (nodeId.startsWith(GRAPH_CANVAS_GHOST_PREFIX) || nodeId.startsWith(GRAPH_CANVAS_BOUNDARY_NODE_PREFIX)) {
      // Legacy-viewport placeholders are canvas-only; remove them directly.
      this.modelService.deleteNodes([nodeId]);
      return;
    }
    if (!this.documentStore) {
      this.modelService.deleteNodes([nodeId]);
      return;
    }
    try {
      this.documentStore.removeNode(nodeId);
    } catch (error) {
      console.warn('[GraphNodeTemplateComponent] node removal skipped', error);
    }
  }

  async openEditor(event: Event) {
    event.preventDefault();
    event.stopPropagation();

    // D3 (DECAF-50 §4.22): double-click ALWAYS opens the CRUD form. A node
    // that has run opens the three-pane split view whose CENTER pane is the
    // CRUD form (run inputs LEFT / CRUD CENTER / run outputs RIGHT) — the
    // `hasRan` state is kept but never removes CRUD (G3-10, supersedes
    // DECAF-48 §4.6 / DECAF-32 §21.11).
    if (this.hasRan()) {
      graphInspection.open(this.node().id);
      return;
    }

    // R4-8: an un-ran node opens the SAME unified split view, whose CRUD center
    // (`app-graph-node-inline-editor`) edits the document in place. The switch
    // node keeps its dedicated cases editor (condition/case CRUD lives there,
    // not in the generic inline form), so only it still opens the modal.
    if (this.node().data.kind !== 'core.flow.switch') {
      graphInspection.open(this.node().id);
      return;
    }

    await this.openCrudModal();
  }

  /**
   * Opens the node's CRUD form as a modal (pre-run path, D3). The modal is the
   * same document-native editor the split view renders inline once the node has
   * run, so both paths share one CRUD surface.
   */
  private async openCrudModal(): Promise<void> {
    const nodeId = this.node().id;
    const data = this.node().data;
    const isSwitch = data.kind === 'core.flow.switch';
    const nodeInstance = this.documentStore?.document()?.nodes.find((candidate) => candidate.id === nodeId) ?? null;

    if (isSwitch) {
      const inputProps = data.ports.filter((p) => p.direction === PortDirection.INPUT).map((p) => p.property);
      const initialSwitchMeta: SwitchNodeMetadata = data.switchMetadata ?? { cases: [], defaultPort: 'default' };

      const modal = await this.modalCtrl.create({
        component: GraphSwitchEditModalComponent,
        componentProps: {
          nodeTitle: data.title,
          nodeId,
          inputProperties: inputProps,
          initialSwitchMetadata: initialSwitchMeta,
        },
        presentingElement: undefined,
        // gx-editor: dark-theme ion-token scope for editor modals (see
        // src/diagrams/assets/theme/graph-theme.scss)
        cssClass: ['gx-editor'],
      });

      await modal.present();

      const { role, data: result } = await modal.onWillDismiss<GraphSwitchEditResult | null>();
      if (role === 'confirm' && result) {
        this.applySwitchEditResult(result, nodeInstance);
        if (result.autoCreateDefaultNode) {
          this.autoCreateExceptionNode(result.switchMetadata.defaultPort ?? 'default');
        }
      }
      return;
    }

    const catalogStatus = this.catalog.status();
    const catalogFailure = this.catalog.failure();
    const { degraded, reason: degradedReason } = graphNodeCatalogDegradedNoticeOf(catalogStatus, catalogFailure);

    const modal = await this.modalCtrl.create({
      component: GraphNodeEditModalComponent,
      componentProps: {
        nodeTitle: this.node().data.title,
        nodeId,
        nodeData: data,
        nodeInstance,
        parameterDefs: this.catalog.get(data.kind)?.parameters ?? [],
        degraded,
        degradedReason,
      },
      presentingElement: undefined,
      cssClass: ['gx-editor'],
    });

    await modal.present();

    const { role, data: result } = await modal.onWillDismiss<GraphNodeEditResult | null>();
    if (role === 'confirm' && result) {
      this.dispatchNodeUpdate(result.nodeId, result);
    }
  }

  /**
   * Writes one node instance patch into the canonical document store. The edit
   * result carries the document-native fields (input bindings, parameters,
   * metadata) directly.
   */
  private dispatchNodeUpdate(nodeId: string, result: GraphNodeEditResult): void {
    if (!this.documentStore) return;
    try {
      this.documentStore.updateNode(nodeId, {
        inputBindings: result.inputBindings,
        parameters: result.parameters,
        ...(result.disabled !== undefined ? { disabled: result.disabled } : {}),
        ...(result.metadata && Object.keys(result.metadata).length ? { metadata: result.metadata } : {}),
      });
    } catch (error) {
      // The document store can be uninitialized in consumed-widget contexts;
      // editor-only writes degrade gracefully there.
      console.warn('[GraphNodeTemplateComponent] document write skipped', error);
    }
  }

  /**
   * Writes the canonical switch-cases patch for the switch's own edit modal.
   * The doc's write targets the dual switch shape (`switchParameterBlockOf` —
   * the `parameters["switch"]` executor block plus the top-level
   * `parameters["cases"]`/`parameters["hasDefault"]` resolver surface), while
   * the size/ports deltas replay through the node metadata change so the
   * canvas renders the case ports.
   */
  private applySwitchEditResult(result: GraphSwitchEditResult, nodeInstance: GraphNodeInstance | null): void {
    const data = this.node().data;
    const manifest = this.catalog.get(data.kind);
    const change = computeSwitchMetadataChange(
      data as GraphDemoNodeData,
      result.switchMetadata,
      manifest?.display,
      manifest
    );
    this.applyNodeMetadata(change);
    if (!this.documentStore) return;
    try {
      this.documentStore.updateNode(result.nodeId, {
        parameters: switchParameterBlockOf(result.switchMetadata),
        ...(Object.keys(result.portModes).length
          ? { inputBindings: this.inputBindingsFromPortModes(nodeInstance, result.portModes) }
          : {}),
      });
    } catch (error) {
      console.warn('[GraphNodeTemplateComponent] switch document write skipped', error);
    }
  }

  /**
   * The switch modal's legacy result still carries per-input port modes; map
   * them back into canonical bindings when the node exists in the document.
   */
  private inputBindingsFromPortModes(
    nodeInstance: GraphNodeInstance | null,
    portModes: Record<string, 'port' | 'value'>
  ): Record<string, GraphInputBinding> {
    const bindings: Record<string, GraphInputBinding> = { ...(nodeInstance?.inputBindings ?? {}) };
    for (const [portId, mode] of Object.entries(portModes)) {
      if (mode === 'port') {
        bindings[portId] = { mode: 'edge' };
        continue;
      }
      // 'value' keeps an existing literal/expression binding as-is; without one
      // the upstream manifest `defaultValue` fallback stays in force.
      const current = bindings[portId];
      if (current?.mode === 'literal' || current?.mode === 'expression') continue;
      delete bindings[portId];
    }
    return bindings;
  }

  /**
   * Relays a {@link NodeMetadataChange} produced by the node class's own
   * `applyMetadata()` into the ng-diagram model. The node class owns its
   * ports, size, and data patches — this method just pushes them onto the
   * diagram so they render on canvas.
   */
  private applyNodeMetadata(change: NodeMetadataChange) {
    const id = this.node().id;
    const data = this.node().data;
    const updatedData = { ...data, ...change.dataPatch, ports: change.ports } as GraphDemoNodeData;
    const diagram = this.modelService;
    const currentNodes = diagram.nodes();
    const updatedNodes = currentNodes.map((n) => {
      if (n.id !== id) return n;
      const prevSize = n.size ?? { width: 0, height: 0 };
      return {
        ...n,
        data: updatedData,
        size: {
          width: change.size.width ?? prevSize.width,
          height: change.size.height ?? prevSize.height,
        },
      } as never;
    }) as never[];
    diagram.updateNodes(updatedNodes);
  }

  /**
   * Auto-creates a Log node (as a simple exception/default handler) to the
   * right of the switch node and connects the switch's `default` output port
   * to the Log node's `value` input port. Dispatches `node.add` + `edge.add`
   * into the canonical document store and lets the reconcile projection
   * materialize them on canvas (§4.4.4). The user can delete the auto-created
   * node and connect the default port to something else.
   */
  private autoCreateExceptionNode(defaultPort: string) {
    const switchNode = this.node();
    const documentStore = this.documentStore;
    if (!documentStore) return;
    const document = documentStore.document();
    if (!document) return;

    const switchPos = switchNode.position ?? { x: 0, y: 0 };
    const switchSize = switchNode.size ?? { width: 120, height: 140 };
    const reader = this.catalog.reader();

    const nodeCommand = graphNodeAddCommandOf(
      document,
      {
        id: `default-handler-${Date.now()}`,
        kind: 'core.flow.log',
        label: 'No match (default)',
        position: { x: switchPos.x + switchSize.width + 150, y: switchPos.y },
      },
      reader
    );

    if (nodeCommand.type !== 'node.add') return;

    const exceptionNodeId = nodeCommand.node.id;
    const edgeId = `${switchNode.id}:${defaultPort}->${exceptionNodeId}:value`;
    const edgeCommand: GraphDocumentCommand = {
      type: 'edge.add',
      edge: {
        id: edgeId,
        type: 'data',
        source: { scope: 'node', nodeId: switchNode.id, port: defaultPort },
        target: { scope: 'node', nodeId: exceptionNodeId, port: 'value' },
        label: 'default',
      },
    };

    try {
      documentStore.dispatchCommand(nodeCommand);
      documentStore.dispatchCommand(edgeCommand);
    } catch (error) {
      console.warn('[GraphNodeTemplateComponent] default-handler dispatch skipped', error);
    }
  }

  /**
   * D4 data pinning (DECAF-50 §4.22, fixes G3-14): toggles the node's pin
   * state by writing the canonical document — pinning freezes the current
   * parameter values, unpinning releases them. Never a local CSS-only toggle,
   * and never wired to the engine's cache pinning (`GraphPinning`).
   */
  pinNode(event?: Event) {
    event?.preventDefault();
    event?.stopPropagation();
    const nodeId = this.node().id;
    if (!this.documentStore) return;
    try {
      if (this.isPinned()) {
        this.documentStore.unpinNode(nodeId);
      } else {
        this.documentStore.pinNode(nodeId);
      }
    } catch (error) {
      console.warn('[GraphNodeTemplateComponent] document pin write skipped', error);
    }
  }

  /**
   * UI2/P1-11 node-disable toggle: writes `disabled` through the canonical
   * document command path (`node.update` patch), so save/autosave and the engine
   * both see the same state. A consumed-widget canvas without a document store
   * degrades to a no-op.
   */
  toggleDisabled(event?: Event): void {
    event?.preventDefault();
    event?.stopPropagation();
    const nodeId = this.node().id;
    if (!this.documentStore) return;
    try {
      this.documentStore.updateNode(nodeId, { disabled: !this.isDisabled() });
    } catch (error) {
      console.warn('[GraphNodeTemplateComponent] document disable write skipped', error);
    }
  }

  /** D2 default-port predicate (`value`/`default`), always visible. */
  isDefaultPort(port: { property: string; path?: string }): boolean {
    return isGraphDefaultPort(port);
  }

  /** P3-01 ghost port predicate: renders a read-only placeholder (no handle). */
  isGhostPort(port: { graph?: { handle?: string } }): boolean {
    return isGraphGhostPort(port);
  }

  /**
   * Binding mode for a port (`port` when edge-bound, `value` for literal /
   * expression bindings). Value-bound input ports render with a value badge
   * (D2/G3-07) instead of vanishing.
   */
  portBindingMode(port: { property: string; path?: string }): 'port' | 'value' | undefined {
    const portId = port.path || port.property;
    return this.portModes()[portId];
  }

  /**
   * Value indication for a value-bound (literal/expression) input port
   * (D2/G3-07): the bound literal is shown (truncated) and an expression
   * binding shows `ƒx`. Returns `null` for edge-bound ports.
   */
  portValueBadge(port: { property: string; path?: string }): string | null {
    const portId = port.path || port.property;
    if (this.portBindingMode(port) !== 'value') return null;
    const nodeId = this.node().id;
    const node = this.documentStore?.document()?.nodes.find((candidate) => candidate.id === nodeId);
    const binding = node?.inputBindings?.[portId];
    if (!binding || binding.mode === 'edge') return null;
    if (binding.mode === 'expression') return 'ƒx';
    const value = (binding as { value?: unknown }).value;
    if (value === undefined || value === null) return '=';
    const text = typeof value === 'string' ? value : JSON.stringify(value);
    return text.length > 12 ? `${text.slice(0, 11)}…` : text;
  }

  /**
   * D2 visible ports (DECAF-50 §4.22, G3-05..G3-08): the single principled
   * visibility rule. Port handles are visible by default on the node edges; the
   * named guarantees are the manifest default port, any connected port, and any
   * required input port (visible even unconnected). Value-bound input ports do
   * not vanish — they render with a value badge. Dynamic ports (Switch cases)
   * are covered by the same rule.
   */
  visiblePorts(direction: PortDirection) {
    const showAll = this.isSelected() || this.isConnecting();
    const connected = this.connectedDocumentPortIds(this.connectedPortIds());
    const modes = this.portModes();
    return this.node()
      .data.ports.filter((port) => port.direction === direction)
      .filter((port) => graphPortVisible(port, connected, modes, showAll))
      .sort((a, b) => {
        const aDefault = isGraphDefaultPort(a) ? 1 : 0;
        const bDefault = isGraphDefaultPort(b) ? 1 : 0;
        return aDefault - bDefault;
      });
  }
}
