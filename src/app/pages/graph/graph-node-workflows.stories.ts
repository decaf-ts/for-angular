/**
 * @module for-angular/stories/graph-node-workflows
 * @summary Storybook stories for each functional graph node kind (req 13), with simulated playback where supported.
 * @description Mounts the canonical {@link GraphPage} with a fixed graph backend,
 * one story per built-in functional node kind. Play shows simulated results for runnable stories by
 * default. Pass `?graphBackend=<url>` to use the real backend.
 * Input/output boundary kinds (`value` / `result`) are deliberately excluded.
 *
 * The default is a fixed Storybook simulation. Add `?graphBackend=<url>` to use
 * a real backend, and `?engine=local|mastra|dagster` to select its engine
 * (default `local`). Stories without runnable playback explain the integration
 * they need. *
 * Catalogue: the mounted {@link GraphPage} resolves its palette through
 * {@link GraphNodeCatalogCompositeSource} (wired below), so the story discovers
 * the live `GET /graph/node-types` catalogue (every kind the selected engine
 * publishes) and falls back to the bundled offline snapshot when the backend is
 * down. `NODE_WORKFLOWS` only carries the per-kind play metadata; the coverage
 * spec keeps it in sync with the offline fallback and rejects stale kinds.
 */
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { GraphPage } from 'src/app/pages/graph/graph.page';
import type { GraphEdgeInstance, GraphWorkflowDocument, GraphWorkflowSnapshot } from '@decaf-ts/as-graph/shared';
import {
  GRAPH_BACKEND_URL,
  GRAPH_CODE_EDITOR_COMPONENT,
  GRAPH_MODEL_BUILDER_COMPONENT,
  GRAPH_NODE_CATALOG_SOURCE,
  GraphNodeCatalogCompositeSource,
  GraphSaveService,
} from '@decaf-ts/for-angular/diagrams';
import { DcfCodeEditorComponent } from '@decaf-ts/for-angular/code-editor';
import { DcfModelBuilderComponent } from '@decaf-ts/for-angular/builders';
import 'src/stories/setup';
import { getStoryMeta } from 'src/stories/utils/story-meta';
import { provideGraphBackendMock } from 'src/stories/utils/graph-backend-mock';
import {
  BOUNDARY_DATA_IO_KIND_SPECS,
  FLOW_LOOPS_UTILITY_LIVE_ONLY_KIND_SPECS,
  P4_LIVE_ONLY_KIND_SPECS,
  STORAGE_TRIGGER_COMMS_DEVOPS_LIVE_ONLY_KIND_SPECS,
} from 'src/diagrams/components/graph/components/graph-node-edit-modal/graph-node-configs.stories';

/** Default backend origin used when the Storybook URL carries no `graphBackend` parameter. */
const DEFAULT_BACKEND_URL = 'http://localhost:3000';

/**
 * Resolves the story-time backend origin and engine from the Storybook URL so a
 * reviewer can target any environment without rebuilding the bundle.
 */
function storyBackendUrl(): string {
  if (typeof location === 'undefined') return DEFAULT_BACKEND_URL;
  return new URLSearchParams(location.search).get('graphBackend') || DEFAULT_BACKEND_URL;
}

/** Resolves the `?engine=` Storybook parameter. */
function storyEngine(): string {
  if (typeof location === 'undefined') return 'local';
  return new URLSearchParams(location.search).get('engine') || 'local';
}

/**
 * P3-02 Boundary/Data/IO kinds whose execution needs an external SaaS API
 * (P3-06 `EXTERNAL_SERVICE_PATTERNS`). Their story opens the persisted coverage
 * fixture but keeps Run disabled and states the host-owned connection limit.
 */
const P3_EXTERNAL_SERVICE_KINDS = new Set([
  'core.io.airtable',
  'core.io.confluence',
  'core.io.googleCalendar',
  'core.io.googleDocs',
  'core.io.googleSheets',
  'core.io.graphql',
  'core.io.jira',
  'core.io.microsoftExcel',
  'core.io.microsoftSharePoint',
]);

/** P3-02 IO kinds that read/write the host filesystem (P3-06 `HOST_FILESYSTEM_KINDS`). */
const P3_HOST_FILESYSTEM_KINDS = new Set([
  'core.io.readPDF',
  'core.io.readBinaryFile',
  'core.io.readBinaryFiles',
  'core.io.readWriteFile',
  'core.io.writeBinaryFile',
]);

/** Stable `fixture-kind-<slug>` id matching P3-06's `buildBasicKindFixture` slug. */
function kindFixtureId(kind: string): string {
  const slug = kind.replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '');
  return `fixture-kind-${slug}`;
}

/** The documented limitation for a non-runnable Boundary/Data/IO kind, if any. */
function kindLimitation(kind: string): string | undefined {
  if (P3_EXTERNAL_SERVICE_KINDS.has(kind)) {
    return 'Calls an external SaaS API. The persisted coverage fixture opens read-only; Run stays disabled because the host owns the endpoint, credentials and network reachability.';
  }
  if (P3_HOST_FILESYSTEM_KINDS.has(kind)) {
    return 'Reads or writes the host filesystem. The persisted coverage fixture opens read-only; Run stays disabled because paths and the filesystem binding are host-owned placeholders.';
  }
  return undefined;
}

/**
 * Live-only kind contract seeds whose P3-06 coverage documents are served from
 * the bundle: the P3-08a Boundary/Data/IO family and the P3-08b
 * Flow/Loops/Utility live-only kind(s) absent from the frozen snapshot.
 */
const KIND_SPECS = [
  ...BOUNDARY_DATA_IO_KIND_SPECS,
  ...FLOW_LOOPS_UTILITY_LIVE_ONLY_KIND_SPECS,
  ...STORAGE_TRIGGER_COMMS_DEVOPS_LIVE_ONLY_KIND_SPECS,
  ...P4_LIVE_ONLY_KIND_SPECS,
];

/**
 * Builds the canonical coverage document P3-06 generates for a live-only kind
 * (workflow boundary ports + node + data edges mirroring the manifest ports).
 * This is served locally by {@link StoryGraphSaveService} so the story opens a
 * real document even when the demo backend only seeds its curated set.
 */
function kindDocumentOf(kind: string): GraphWorkflowDocument | undefined {
  const spec = KIND_SPECS.find((candidate) => candidate.kind === kind);
  if (!spec || !kind.includes('.')) return undefined;
  const toEdge = (
    id: string,
    source: GraphEdgeInstance['source'],
    target: GraphEdgeInstance['target']
  ): GraphEdgeInstance => ({ id, type: 'data', source, target });
  return {
    id: kindFixtureId(kind),
    name: kindFixtureId(kind),
    inputs: spec.dataIn.map((id) => ({ id: `in-${id}`, label: `${id} (${kind})` })),
    outputs: spec.outputs.map((id) => ({ id: `out-${id}`, label: `${id} (${kind})` })),
    nodes: [{ id: 'target', kind, parameters: {} }],
    edges: [
      ...spec.dataIn.map((id) =>
        toEdge(`e-in-${id}`, { scope: 'workflow', port: `in-${id}` }, { scope: 'node', nodeId: 'target', port: id })
      ),
      ...spec.outputs.map((id) =>
        toEdge(`e-out-${id}`, { scope: 'node', nodeId: 'target', port: id }, { scope: 'workflow', port: `out-${id}` })
      ),
    ],
  } as GraphWorkflowDocument;
}

/** Locally-served P3-06 coverage documents, keyed by fixture id. */
const KIND_DOCUMENTS: ReadonlyMap<string, GraphWorkflowDocument> = new Map(
  KIND_SPECS.filter((spec) => spec.kind.includes('.'))
    .map((spec) => [kindFixtureId(spec.kind), kindDocumentOf(spec.kind)])
    .filter((entry): entry is [string, GraphWorkflowDocument] => entry[1] !== undefined)
);

/**
 * Story-only save service: serves the P3-06 coverage document for
 * `fixture-kind-*` ids from the bundle, and delegates every other id (the
 * seeded demo fixtures) to the real backend loader.
 */
class StoryGraphSaveService extends GraphSaveService {
  override async loadDocument(workflowId: string): Promise<GraphWorkflowSnapshot | null> {
    const local = KIND_DOCUMENTS.get(workflowId);
    if (local) return { document: local } as GraphWorkflowSnapshot;
    return super.loadDocument(workflowId);
  }
}

/** One per-kind story definition: the fixture that exercises the kind and how to play it. */
interface NodeWorkflowSpec {
  /** Canonical node kind discriminator. */
  kind: string;
  /** Palette category the node belongs to. */
  category: string;
  /** Demo fixture workflow that exercises the kind; omitted when no fixture exists yet. */
  fixture?: string;
  /** Sample value the reviewer types into the run form before pressing Play. */
  sampleInputs?: string;
  /** Whether Play is enabled for this story. */
  runnable: boolean;
  /** Engine override; defaults to the `?engine=` parameter. */
  engine?: string;
  /** Honest reason the story cannot play yet. */
  limitation?: string;
}

/**
 * Documented loopback/live-service limits for the P3-08c family. These kinds
 * open their persisted coverage fixture read-only because the demo backend does
 * not own the external endpoint, credential, or host shell they need; pressing
 * Play stays disabled until the host binds that service.
 */
const STORAGE_LIMITATION =
  'Needs a live external storage service (SQL database, Redis, RabbitMQ or object store). The persisted coverage fixture opens read-only; Run stays disabled because the host owns the connection endpoint, credentials and network reachability.';
const COMMS_LIMITATION =
  'Sends or reads through an external messaging provider. The persisted coverage fixture opens read-only; Run stays disabled because the host owns the provider credentials and network reachability.';
const DEVOPS_SERVICE_LIMITATION =
  'Calls an external DevOps service (SFTP/GitHub/GitLab). The persisted coverage fixture opens read-only; Run stays disabled because the host owns the endpoint, credentials and network reachability.';
const DEVOPS_HOST_SHELL_LIMITATION =
  'Runs a shell command on the backend host. The persisted coverage fixture opens read-only; Run stays disabled because the command, working directory and shell are host-owned.';
const TRIGGER_EVENT_SOURCE_LIMITATION =
  'Starts the workflow from an external event source (RabbitMQ, Redis Pub/Sub, Server-Sent Events or Postgres LISTEN/NOTIFY). The persisted coverage fixture opens read-only; Run stays disabled because the host owns the broker endpoint, credentials and the live event stream.';

/**
 * Documented limits for the P3-08d Agent family. The runnable agent kinds run on
 * the Mastra engine with the deterministic/mocked model host (or a host-configured
 * provider); these non-runnable kinds need a human resume, a live messaging
 * provider, an MCP client or a speech provider the demo host does not own.
 */
const AGENT_HITL_LIMITATION =
  'Suspends the run for human approval. The fixture opens and Play reaches the suspension boundary, but the run does not complete unattended: resuming requires a resume decision submitted through the human-in-the-loop resume API.';
const AGENT_CHANNEL_TRIGGER_LIMITATION =
  'Starts the workflow from a live messaging channel (Slack/Discord/Telegram/Teams). The fixture opens read-only; Run stays disabled because the host owns the channel adapter, bot credential and network reachability.';
const AGENT_CHANNEL_RESPONSE_LIMITATION =
  'Posts a response through a live messaging channel (Slack/Discord/Telegram/Teams). The fixture opens read-only; Run stays disabled because the host owns the channel adapter, bot credential and network reachability.';
const AGENT_MCP_LIMITATION =
  'Starts an MCP server and waits for a client tool call. The fixture opens read-only; Run stays disabled because the host owns the MCP server lifecycle, transport and auth.';
const AGENT_VOICE_LIMITATION =
  'Needs a host speech provider (speech-to-text / text-to-speech). The fixture opens read-only; Run stays disabled because the host owns the provider credential and network reachability.';

/**
 * Documented limits for the P4 port/connector kinds (P4-15). The P3-06 central
 * fixture generator emits one `fixture-kind-*` document per built-in kind with
 * `executable:false`; these kinds have no curated runnable demo fixture, and
 * several also need a host-owned external service or filesystem. Their story
 * opens the generated coverage document read-only with the exact dependency.
 */
const P4_LOCAL_COVERAGE_LIMITATION =
  'Coverage fixture only: the generated `fixture-kind-*` document opens read-only because no curated runnable demo fixture ships yet; executed evidence lives in the P4 node-family unit/integration suites.';
const P4_BATCHES_LIMITATION =
  'Splits the input into batches and runs a loop body once per batch, then emits the terminal `done` branch. The generated coverage fixture has no items input or loop body, so it opens read-only; Run stays disabled until a workflow binds the batch items and a body node.';
const P4_STOP_AND_ERROR_LIMITATION =
  'Intentionally terminates the run with a typed FAILED state. The generated coverage fixture opens read-only; Play is not offered because the run is expected to fail by design (evidence lives in the P4 failure-mapping suites).';
const P4_IMAP_LIMITATION =
  'Reads a live IMAP mailbox. The generated coverage fixture opens read-only; Run stays disabled because the host owns the mail server endpoint, credential and network reachability.';
const P4_RSS_LIMITATION =
  'Reads a live RSS/Atom feed over HTTP. The generated coverage fixture opens read-only; Run stays disabled because the host owns the feed URL and network reachability.';
const P4_ICAL_LIMITATION =
  'Reads a live iCalendar feed over HTTP. The generated coverage fixture opens read-only; Run stays disabled because the host owns the calendar URL and network reachability.';
const P4_FILE_TRIGGER_LIMITATION =
  'Watches the host filesystem for file events. The generated coverage fixture opens read-only; Run stays disabled because paths and the filesystem binding are host-owned.';
const P4_TOTP_LIMITATION =
  'Computes a TOTP token from a shared secret. The generated coverage fixture opens read-only because no curated runnable demo fixture ships yet; executed evidence lives in the P4 TOTP unit suites.';
const P4_SSH_LIMITATION =
  'Executes a command on a remote host over SSH. The generated coverage fixture opens read-only; Run stays disabled because the host owns the SSH endpoint, credential and host fingerprint.';
const P4_GIT_LIMITATION =
  'Runs local Git operations against a repository on the backend host. The generated coverage fixture opens read-only; Run stays disabled because the directory and git binary are host-owned.';
const P4_DEBUG_LIMITATION =
  'Emits an opt-in structured debug record and forwards its input. The generated coverage fixture opens read-only because no curated runnable demo fixture ships yet; executed evidence lives in the P4 debug unit suites.';

/**
 * Every built-in functional node kind (input/output boundary kinds excluded),
 * mapped to the fixture that exercises it. Kept as explicit story metadata so
 * the catalogue and the fixtures can be reviewed together.
 */
export const NODE_WORKFLOWS: NodeWorkflowSpec[] = [
  {
    kind: 'core.agent',
    category: 'Agent',
    fixture: 'fixture-chat-agent',
    engine: 'mastra',
    runnable: false,
    limitation: 'The simulated run does not call an AI model; configure a real Mastra provider to execute the agent.',
  },
  {
    kind: 'core.flow.break',
    category: 'Flow Control',
    fixture: 'fixture-foreach-break',
    sampleInputs: 'items = [1, 2, 3]',
    runnable: true,
  },
  { kind: 'core.flow.delay', category: 'Flow Control', fixture: 'fixture-webhook-form', runnable: true },
  {
    kind: 'core.flow.errorBoundary',
    category: 'Flow Control',
    fixture: 'fixture-error-boundary',
    sampleInputs: 'n = boom',
    runnable: true,
  },
  {
    kind: 'core.flow.executeSubWorkflow',
    category: 'Flow Control',
    fixture: 'fixture-kind-core-flow-executeSubWorkflow',
    runnable: false,
    limitation:
      'Runs another workflow document as a child. The P3-06 coverage fixture opens read-only; Run stays disabled because the node needs a target child workflow (inline `workflow` or `workflowId`) and engine access before it can execute.',
  },
  {
    kind: 'core.flow.humanApproval',
    category: 'Flow Control',
    fixture: 'fixture-human-approval',
    sampleInputs: 'n = ticket-42',
    runnable: true,
  },
  {
    kind: 'core.flow.if',
    category: 'Flow Control',
    fixture: 'fixture-if-switch',
    sampleInputs: 'n = 7',
    runnable: true,
  },
  { kind: 'core.flow.log', category: 'Flow Control', fixture: 'fixture-manual-log', runnable: true },
  {
    kind: 'core.flow.switch',
    category: 'Flow Control',
    fixture: 'fixture-if-switch',
    sampleInputs: 'n = 7',
    runnable: true,
  },
  {
    kind: 'core.loop.foreach',
    category: 'Loop',
    fixture: 'fixture-foreach-break',
    sampleInputs: 'items = [1, 2, 3]',
    runnable: true,
  },
  {
    kind: 'core.loop.until',
    category: 'Loop',
    fixture: 'fixture-loops-while-until',
    sampleInputs: 'state = {"n": 0}',
    runnable: true,
  },
  {
    kind: 'core.loop.while',
    category: 'Loop',
    fixture: 'fixture-loops-while-until',
    sampleInputs: 'state = {"n": 0}',
    runnable: true,
  },
  {
    kind: 'core.trigger.chat',
    category: 'Trigger',
    fixture: 'fixture-chat-agent',
    engine: 'mastra',
    runnable: false,
    limitation: 'The simulated run does not call an AI model; configure a real Mastra provider to execute the agent.',
  },
  { kind: 'core.trigger.event', category: 'Trigger', fixture: 'fixture-event-map', runnable: true },
  { kind: 'core.trigger.form', category: 'Trigger', fixture: 'fixture-webhook-form', runnable: true },
  { kind: 'core.trigger.manual', category: 'Trigger', fixture: 'fixture-manual-log', runnable: true },
  { kind: 'core.trigger.schedule', category: 'Trigger', fixture: 'fixture-schedule-code', runnable: true },
  { kind: 'core.trigger.webhook', category: 'Trigger', fixture: 'fixture-webhook-form', runnable: true },
  { kind: 'core.utility.code', category: 'Utility', fixture: 'fixture-schedule-code', runnable: true },
  { kind: 'core.utility.log', category: 'Utility', fixture: 'fixture-manual-log', runnable: true },
  { kind: 'core.utility.map', category: 'Utility', fixture: 'fixture-event-map', runnable: true },
  // P3-08a Boundary/Data/IO family (P3-02 audit / P3-06 central fixtures).
  { kind: 'result', category: 'Boundary', fixture: 'fixture-boundary-value', runnable: true },
  { kind: 'value', category: 'Boundary', fixture: 'fixture-boundary-value', runnable: true },
  { kind: 'core.data.aggregate', category: 'Data', fixture: 'fixture-kind-core-data-aggregate', runnable: true },
  {
    kind: 'core.data.compareDatasets',
    category: 'Data',
    fixture: 'fixture-kind-core-data-compareDatasets',
    runnable: true,
  },
  { kind: 'core.data.dataTable', category: 'Data', fixture: 'fixture-kind-core-data-dataTable', runnable: true },
  { kind: 'core.data.dateTime', category: 'Data', fixture: 'fixture-kind-core-data-dateTime', runnable: true },
  { kind: 'core.data.filter', category: 'Data', fixture: 'fixture-kind-core-data-filter', runnable: true },
  { kind: 'core.data.itemLists', category: 'Data', fixture: 'fixture-kind-core-data-itemLists', runnable: true },
  { kind: 'core.data.limit', category: 'Data', fixture: 'fixture-kind-core-data-limit', runnable: true },
  { kind: 'core.data.merge', category: 'Data', fixture: 'fixture-kind-core-data-merge', runnable: true },
  {
    kind: 'core.data.removeDuplicates',
    category: 'Data',
    fixture: 'fixture-kind-core-data-removeDuplicates',
    runnable: true,
  },
  { kind: 'core.data.renameKeys', category: 'Data', fixture: 'fixture-kind-core-data-renameKeys', runnable: true },
  { kind: 'core.data.set', category: 'Data', fixture: 'fixture-kind-core-data-set', runnable: true },
  { kind: 'core.data.sort', category: 'Data', fixture: 'fixture-kind-core-data-sort', runnable: true },
  { kind: 'core.data.splitOut', category: 'Data', fixture: 'fixture-kind-core-data-splitOut', runnable: true },
  { kind: 'core.data.summarize', category: 'Data', fixture: 'fixture-kind-core-data-summarize', runnable: true },
  {
    kind: 'core.io.airtable',
    category: 'IO',
    fixture: 'fixture-kind-core-io-airtable',
    runnable: false,
    limitation:
      'Calls an external SaaS API: the persisted coverage fixture opens read-only; Run stays disabled because the host owns the endpoint, credentials and network reachability.',
  },
  {
    kind: 'core.io.confluence',
    category: 'IO',
    fixture: 'fixture-kind-core-io-confluence',
    runnable: false,
    limitation:
      'Calls an external SaaS API: the persisted coverage fixture opens read-only; Run stays disabled because the host owns the endpoint, credentials and network reachability.',
  },
  { kind: 'core.io.convertToFile', category: 'IO', fixture: 'fixture-kind-core-io-convertToFile', runnable: true },
  { kind: 'core.io.extractFromFile', category: 'IO', fixture: 'fixture-kind-core-io-extractFromFile', runnable: true },
  {
    kind: 'core.io.googleCalendar',
    category: 'IO',
    fixture: 'fixture-kind-core-io-googleCalendar',
    runnable: false,
    limitation:
      'Calls an external SaaS API: the persisted coverage fixture opens read-only; Run stays disabled because the host owns the endpoint, credentials and network reachability.',
  },
  {
    kind: 'core.io.googleDocs',
    category: 'IO',
    fixture: 'fixture-kind-core-io-googleDocs',
    runnable: false,
    limitation:
      'Calls an external SaaS API: the persisted coverage fixture opens read-only; Run stays disabled because the host owns the endpoint, credentials and network reachability.',
  },
  {
    kind: 'core.io.googleSheets',
    category: 'IO',
    fixture: 'fixture-kind-core-io-googleSheets',
    runnable: false,
    limitation:
      'Calls an external SaaS API: the persisted coverage fixture opens read-only; Run stays disabled because the host owns the endpoint, credentials and network reachability.',
  },
  {
    kind: 'core.io.graphql',
    category: 'IO',
    fixture: 'fixture-kind-core-io-graphql',
    runnable: false,
    limitation:
      'Calls an external SaaS API: the persisted coverage fixture opens read-only; Run stays disabled because the host owns the endpoint, credentials and network reachability.',
  },
  { kind: 'core.io.html', category: 'IO', fixture: 'fixture-kind-core-io-html', runnable: true },
  { kind: 'core.io.htmlExtract', category: 'IO', fixture: 'fixture-kind-core-io-htmlExtract', runnable: true },
  { kind: 'core.io.httpRequest', category: 'IO', fixture: 'fixture-kind-core-io-httpRequest', runnable: true },
  {
    kind: 'core.io.jira',
    category: 'IO',
    fixture: 'fixture-kind-core-io-jira',
    runnable: false,
    limitation:
      'Calls an external SaaS API: the persisted coverage fixture opens read-only; Run stays disabled because the host owns the endpoint, credentials and network reachability.',
  },
  { kind: 'core.io.markdown', category: 'IO', fixture: 'fixture-kind-core-io-markdown', runnable: true },
  {
    kind: 'core.io.microsoftExcel',
    category: 'IO',
    fixture: 'fixture-kind-core-io-microsoftExcel',
    runnable: false,
    limitation:
      'Calls an external SaaS API: the persisted coverage fixture opens read-only; Run stays disabled because the host owns the endpoint, credentials and network reachability.',
  },
  {
    kind: 'core.io.microsoftSharePoint',
    category: 'IO',
    fixture: 'fixture-kind-core-io-microsoftSharePoint',
    runnable: false,
    limitation:
      'Calls an external SaaS API: the persisted coverage fixture opens read-only; Run stays disabled because the host owns the endpoint, credentials and network reachability.',
  },
  {
    kind: 'core.io.readBinaryFile',
    category: 'IO',
    fixture: 'fixture-kind-core-io-readBinaryFile',
    runnable: false,
    limitation:
      'Reads or writes the host filesystem: the persisted coverage fixture opens read-only; Run stays disabled because paths and the filesystem binding are host-owned placeholders.',
  },
  {
    kind: 'core.io.readBinaryFiles',
    category: 'IO',
    fixture: 'fixture-kind-core-io-readBinaryFiles',
    runnable: false,
    limitation:
      'Reads or writes the host filesystem: the persisted coverage fixture opens read-only; Run stays disabled because paths and the filesystem binding are host-owned placeholders.',
  },
  {
    kind: 'core.io.readPDF',
    category: 'IO',
    fixture: 'fixture-kind-core-io-readPDF',
    runnable: false,
    limitation:
      'Reads or writes the host filesystem: the persisted coverage fixture opens read-only; Run stays disabled because paths and the filesystem binding are host-owned placeholders.',
  },
  {
    kind: 'core.io.readWriteFile',
    category: 'IO',
    fixture: 'fixture-kind-core-io-readWriteFile',
    runnable: false,
    limitation:
      'Reads or writes the host filesystem: the persisted coverage fixture opens read-only; Run stays disabled because paths and the filesystem binding are host-owned placeholders.',
  },
  {
    kind: 'core.io.respondToWebhook',
    category: 'IO',
    fixture: 'fixture-kind-core-io-respondToWebhook',
    runnable: true,
  },
  { kind: 'core.io.spreadsheetFile', category: 'IO', fixture: 'fixture-kind-core-io-spreadsheetFile', runnable: true },
  {
    kind: 'core.io.writeBinaryFile',
    category: 'IO',
    fixture: 'fixture-kind-core-io-writeBinaryFile',
    runnable: false,
    limitation:
      'Reads or writes the host filesystem: the persisted coverage fixture opens read-only; Run stays disabled because paths and the filesystem binding are host-owned placeholders.',
  },
  { kind: 'core.io.xml', category: 'IO', fixture: 'fixture-kind-core-io-xml', runnable: true },
  // P3-08c Storage/Triggers/Comms/DevOps family (live-only; coverage docs served from the bundle).
  {
    kind: 'core.storage.postgres',
    category: 'Storage',
    fixture: 'fixture-kind-core-storage-postgres',
    runnable: false,
    limitation: STORAGE_LIMITATION,
  },
  {
    kind: 'core.storage.mySql',
    category: 'Storage',
    fixture: 'fixture-kind-core-storage-mySql',
    runnable: false,
    limitation: STORAGE_LIMITATION,
  },
  {
    kind: 'core.storage.microsoftSql',
    category: 'Storage',
    fixture: 'fixture-kind-core-storage-microsoftSql',
    runnable: false,
    limitation: STORAGE_LIMITATION,
  },
  {
    kind: 'core.storage.redis',
    category: 'Storage',
    fixture: 'fixture-kind-core-storage-redis',
    runnable: false,
    limitation: STORAGE_LIMITATION,
  },
  {
    kind: 'core.storage.rabbitmq',
    category: 'Storage',
    fixture: 'fixture-kind-core-storage-rabbitmq',
    runnable: false,
    limitation: STORAGE_LIMITATION,
  },
  {
    kind: 'core.storage.s3',
    category: 'Storage',
    fixture: 'fixture-kind-core-storage-s3',
    runnable: false,
    limitation: STORAGE_LIMITATION,
  },
  {
    kind: 'core.storage.awsS3',
    category: 'Storage',
    fixture: 'fixture-kind-core-storage-awsS3',
    runnable: false,
    limitation: STORAGE_LIMITATION,
  },
  {
    kind: 'core.storage.googleCloudStorage',
    category: 'Storage',
    fixture: 'fixture-kind-core-storage-googleCloudStorage',
    runnable: false,
    limitation: STORAGE_LIMITATION,
  },
  {
    kind: 'core.storage.azureStorage',
    category: 'Storage',
    fixture: 'fixture-kind-core-storage-azureStorage',
    runnable: false,
    limitation: STORAGE_LIMITATION,
  },
  {
    kind: 'core.trigger.executeWorkflow',
    category: 'Trigger',
    fixture: 'fixture-kind-core-trigger-executeWorkflow',
    runnable: true,
  },
  { kind: 'core.trigger.error', category: 'Trigger', fixture: 'fixture-kind-core-trigger-error', runnable: true },
  { kind: 'core.trigger.workflow', category: 'Trigger', fixture: 'fixture-kind-core-trigger-workflow', runnable: true },
  {
    kind: 'core.trigger.rabbitmq',
    category: 'Trigger',
    fixture: 'fixture-kind-core-trigger-rabbitmq',
    runnable: false,
    limitation: TRIGGER_EVENT_SOURCE_LIMITATION,
  },
  {
    kind: 'core.trigger.redis',
    category: 'Trigger',
    fixture: 'fixture-kind-core-trigger-redis',
    runnable: false,
    limitation: TRIGGER_EVENT_SOURCE_LIMITATION,
  },
  {
    kind: 'core.trigger.sse',
    category: 'Trigger',
    fixture: 'fixture-kind-core-trigger-sse',
    runnable: false,
    limitation: TRIGGER_EVENT_SOURCE_LIMITATION,
  },
  {
    kind: 'core.trigger.postgres',
    category: 'Trigger',
    fixture: 'fixture-kind-core-trigger-postgres',
    runnable: false,
    limitation: TRIGGER_EVENT_SOURCE_LIMITATION,
  },
  {
    kind: 'core.comms.slack',
    category: 'Comms',
    fixture: 'fixture-kind-core-comms-slack',
    runnable: false,
    limitation: COMMS_LIMITATION,
  },
  {
    kind: 'core.comms.telegram',
    category: 'Comms',
    fixture: 'fixture-kind-core-comms-telegram',
    runnable: false,
    limitation: COMMS_LIMITATION,
  },
  {
    kind: 'core.comms.teams',
    category: 'Comms',
    fixture: 'fixture-kind-core-comms-teams',
    runnable: false,
    limitation: COMMS_LIMITATION,
  },
  {
    kind: 'core.comms.gmail',
    category: 'Comms',
    fixture: 'fixture-kind-core-comms-gmail',
    runnable: false,
    limitation: COMMS_LIMITATION,
  },
  {
    kind: 'core.comms.emailSend',
    category: 'Comms',
    fixture: 'fixture-kind-core-comms-emailSend',
    runnable: false,
    limitation: COMMS_LIMITATION,
  },
  {
    kind: 'core.comms.discord',
    category: 'Comms',
    fixture: 'fixture-kind-core-comms-discord',
    runnable: false,
    limitation: COMMS_LIMITATION,
  },
  {
    kind: 'core.comms.whatsApp',
    category: 'Comms',
    fixture: 'fixture-kind-core-comms-whatsApp',
    runnable: false,
    limitation: COMMS_LIMITATION,
  },
  {
    kind: 'core.comms.microsoftOutlook',
    category: 'Comms',
    fixture: 'fixture-kind-core-comms-microsoftOutlook',
    runnable: false,
    limitation: COMMS_LIMITATION,
  },
  { kind: 'core.devops.crypto', category: 'DevOps', fixture: 'fixture-kind-core-devops-crypto', runnable: true },
  { kind: 'core.devops.jwt', category: 'DevOps', fixture: 'fixture-kind-core-devops-jwt', runnable: true },
  {
    kind: 'core.devops.executeCommand',
    category: 'DevOps',
    fixture: 'fixture-kind-core-devops-executeCommand',
    runnable: false,
    limitation: DEVOPS_HOST_SHELL_LIMITATION,
  },
  {
    kind: 'core.devops.ftp',
    category: 'DevOps',
    fixture: 'fixture-kind-core-devops-ftp',
    runnable: false,
    limitation: DEVOPS_SERVICE_LIMITATION,
  },
  {
    kind: 'core.devops.github',
    category: 'DevOps',
    fixture: 'fixture-kind-core-devops-github',
    runnable: false,
    limitation: DEVOPS_SERVICE_LIMITATION,
  },
  {
    kind: 'core.devops.gitlab',
    category: 'DevOps',
    fixture: 'fixture-kind-core-devops-gitlab',
    runnable: false,
    limitation: DEVOPS_SERVICE_LIMITATION,
  },
  // P3-08d Agent family (Mastra-owned; real `fixture-mastra-*` fixtures run on the
  // Mastra engine with the deterministic/mock or host-configured model).
  {
    kind: 'core.agent.subAgent',
    category: 'Agent',
    engine: 'mastra',
    fixture: 'fixture-mastra-subAgent',
    runnable: true,
  },
  { kind: 'core.agent.tool', category: 'Agent', engine: 'mastra', fixture: 'fixture-mastra-tool', runnable: true },
  {
    kind: 'core.agent.toolSelector',
    category: 'Agent',
    engine: 'mastra',
    fixture: 'fixture-mastra-toolSelector',
    runnable: true,
  },
  { kind: 'core.agent.hook', category: 'Agent', engine: 'mastra', fixture: 'fixture-mastra-hook', runnable: true },
  {
    kind: 'core.agent.toolDeny',
    category: 'Agent',
    engine: 'mastra',
    fixture: 'fixture-mastra-toolDeny',
    runnable: true,
  },
  {
    kind: 'core.agent.delegationHook',
    category: 'Agent',
    engine: 'mastra',
    fixture: 'fixture-mastra-delegationHook',
    runnable: true,
  },
  { kind: 'core.agent.skill', category: 'Agent', engine: 'mastra', fixture: 'fixture-mastra-skill', runnable: true },
  {
    kind: 'core.agent.skillSelector',
    category: 'Agent',
    engine: 'mastra',
    fixture: 'fixture-mastra-skillSelector',
    runnable: true,
  },
  {
    kind: 'core.agent.sandbox',
    category: 'Agent',
    engine: 'mastra',
    fixture: 'fixture-mastra-sandbox',
    runnable: true,
  },
  { kind: 'core.agent.scorer', category: 'Agent', engine: 'mastra', fixture: 'fixture-mastra-scorer', runnable: true },
  {
    kind: 'core.agent.scorerSelector',
    category: 'Agent',
    engine: 'mastra',
    fixture: 'fixture-mastra-scorerSelector',
    runnable: true,
  },
  {
    kind: 'core.agent.embedding',
    category: 'Agent',
    engine: 'mastra',
    fixture: 'fixture-mastra-embedding',
    runnable: true,
  },
  {
    kind: 'core.agent.vectorStore',
    category: 'Agent',
    engine: 'mastra',
    fixture: 'fixture-mastra-vectorStore',
    runnable: true,
  },
  {
    kind: 'core.agent.retriever',
    category: 'Agent',
    engine: 'mastra',
    fixture: 'fixture-mastra-retriever',
    runnable: true,
  },
  {
    kind: 'core.agent.chunking',
    category: 'Agent',
    engine: 'mastra',
    fixture: 'fixture-mastra-chunking',
    runnable: true,
  },
  { kind: 'core.agent.rerank', category: 'Agent', engine: 'mastra', fixture: 'fixture-mastra-rerank', runnable: true },
  {
    kind: 'core.agent.workspace',
    category: 'Agent',
    engine: 'mastra',
    fixture: 'fixture-mastra-workspace',
    runnable: true,
  },
  { kind: 'core.agent.memory', category: 'Agent', engine: 'mastra', fixture: 'fixture-mastra-memory', runnable: true },
  {
    kind: 'core.agent.memorySelector',
    category: 'Agent',
    engine: 'mastra',
    fixture: 'fixture-mastra-memorySelector',
    runnable: true,
  },
  {
    kind: 'core.agent.knowledge',
    category: 'Agent',
    engine: 'mastra',
    fixture: 'fixture-mastra-knowledge',
    runnable: true,
  },
  {
    kind: 'core.agent.a2a',
    category: 'Agent',
    engine: 'mastra',
    runnable: false,
    limitation:
      'A2A calls an external agent over JSON-RPC; no loopback fixture ships yet, so the story opens the authoring canvas and documents the host-owned server requirement.',
  },
  {
    kind: 'core.io.browser',
    category: 'IO',
    engine: 'mastra',
    runnable: false,
    limitation:
      'The browser node needs a bound host Playwright provider and a target site; no loopback fixture ships yet, so the story opens the authoring canvas and documents the external dependency.',
  },
  {
    kind: 'core.agent.chain.qa',
    category: 'Agent',
    engine: 'mastra',
    fixture: 'fixture-mastra-chain-qa',
    runnable: true,
  },
  {
    kind: 'core.agent.chain.basic',
    category: 'Agent',
    engine: 'mastra',
    fixture: 'fixture-mastra-chain-basic',
    runnable: true,
  },
  {
    kind: 'core.agent.chain.summarization',
    category: 'Agent',
    engine: 'mastra',
    fixture: 'fixture-mastra-chain-summarization',
    runnable: true,
  },
  {
    kind: 'core.agent.structuredOutputParser',
    category: 'Agent',
    engine: 'mastra',
    fixture: 'fixture-mastra-structuredOutputParser',
    runnable: true,
  },
  {
    kind: 'core.agent.informationExtractor',
    category: 'Agent',
    engine: 'mastra',
    fixture: 'fixture-mastra-informationExtractor',
    runnable: true,
  },
  {
    kind: 'core.agent.langchainCode',
    category: 'Agent',
    engine: 'mastra',
    fixture: 'fixture-mastra-langchainCode',
    runnable: true,
  },
  {
    kind: 'core.agent.inputProcessor',
    category: 'Agent',
    engine: 'mastra',
    fixture: 'fixture-mastra-inputProcessor',
    runnable: true,
  },
  {
    kind: 'core.agent.outputProcessor',
    category: 'Agent',
    engine: 'mastra',
    fixture: 'fixture-mastra-outputProcessor',
    runnable: true,
  },
  {
    kind: 'core.agent.guardrail',
    category: 'Agent',
    engine: 'mastra',
    fixture: 'fixture-mastra-guardrail',
    runnable: true,
  },
  {
    kind: 'core.agent.hitl',
    category: 'Agent',
    engine: 'mastra',
    fixture: 'fixture-mastra-hitl',
    runnable: false,
    limitation: AGENT_HITL_LIMITATION,
  },
  {
    kind: 'core.agent.trigger.mcp',
    category: 'Agent',
    engine: 'mastra',
    fixture: 'fixture-mastra-trigger-mcp',
    runnable: false,
    limitation: AGENT_MCP_LIMITATION,
  },
  {
    kind: 'core.agent.trigger.slack',
    category: 'Agent',
    engine: 'mastra',
    fixture: 'fixture-mastra-trigger-slack',
    runnable: false,
    limitation: AGENT_CHANNEL_TRIGGER_LIMITATION,
  },
  {
    kind: 'core.agent.trigger.discord',
    category: 'Agent',
    engine: 'mastra',
    fixture: 'fixture-mastra-trigger-discord',
    runnable: false,
    limitation: AGENT_CHANNEL_TRIGGER_LIMITATION,
  },
  {
    kind: 'core.agent.trigger.telegram',
    category: 'Agent',
    engine: 'mastra',
    fixture: 'fixture-mastra-trigger-telegram',
    runnable: false,
    limitation: AGENT_CHANNEL_TRIGGER_LIMITATION,
  },
  {
    kind: 'core.agent.trigger.teams',
    category: 'Agent',
    engine: 'mastra',
    fixture: 'fixture-mastra-trigger-teams',
    runnable: false,
    limitation: AGENT_CHANNEL_TRIGGER_LIMITATION,
  },
  {
    kind: 'core.agent.response.slack',
    category: 'Agent',
    engine: 'mastra',
    fixture: 'fixture-mastra-response-slack',
    runnable: false,
    limitation: AGENT_CHANNEL_RESPONSE_LIMITATION,
  },
  {
    kind: 'core.agent.response.discord',
    category: 'Agent',
    engine: 'mastra',
    fixture: 'fixture-mastra-response-discord',
    runnable: false,
    limitation: AGENT_CHANNEL_RESPONSE_LIMITATION,
  },
  {
    kind: 'core.agent.response.telegram',
    category: 'Agent',
    engine: 'mastra',
    fixture: 'fixture-mastra-response-telegram',
    runnable: false,
    limitation: AGENT_CHANNEL_RESPONSE_LIMITATION,
  },
  {
    kind: 'core.agent.response.teams',
    category: 'Agent',
    engine: 'mastra',
    fixture: 'fixture-mastra-response-teams',
    runnable: false,
    limitation: AGENT_CHANNEL_RESPONSE_LIMITATION,
  },
  {
    kind: 'core.agent.voice',
    category: 'Agent',
    engine: 'mastra',
    fixture: 'fixture-mastra-voice',
    runnable: false,
    limitation: AGENT_VOICE_LIMITATION,
  },
  // P4-15 port/connector kinds (P4-01..P4-05; generated `fixture-kind-*` docs).
  {
    kind: 'core.loop.batches',
    category: 'Loop',
    fixture: 'fixture-kind-core-loop-batches',
    runnable: false,
    limitation: P4_BATCHES_LIMITATION,
  },
  {
    kind: 'core.flow.stopAndError',
    category: 'Flow Control',
    fixture: 'fixture-kind-core-flow-stopAndError',
    runnable: false,
    limitation: P4_STOP_AND_ERROR_LIMITATION,
  },
  {
    kind: 'core.io.compression',
    category: 'IO',
    fixture: 'fixture-kind-core-io-compression',
    runnable: false,
    limitation: P4_LOCAL_COVERAGE_LIMITATION,
  },
  {
    kind: 'core.trigger.imap',
    category: 'Trigger',
    fixture: 'fixture-kind-core-trigger-imap',
    runnable: false,
    limitation: P4_IMAP_LIMITATION,
  },
  {
    kind: 'core.trigger.rss',
    category: 'Trigger',
    fixture: 'fixture-kind-core-trigger-rss',
    runnable: false,
    limitation: P4_RSS_LIMITATION,
  },
  {
    kind: 'core.trigger.ical',
    category: 'Trigger',
    fixture: 'fixture-kind-core-trigger-ical',
    runnable: false,
    limitation: P4_ICAL_LIMITATION,
  },
  {
    kind: 'core.trigger.file',
    category: 'Trigger',
    fixture: 'fixture-kind-core-trigger-file',
    runnable: false,
    limitation: P4_FILE_TRIGGER_LIMITATION,
  },
  {
    kind: 'core.devops.totp',
    category: 'DevOps',
    fixture: 'fixture-kind-core-devops-totp',
    runnable: false,
    limitation: P4_TOTP_LIMITATION,
  },
  {
    kind: 'core.devops.ssh',
    category: 'DevOps',
    fixture: 'fixture-kind-core-devops-ssh',
    runnable: false,
    limitation: P4_SSH_LIMITATION,
  },
  {
    kind: 'core.devops.git',
    category: 'DevOps',
    fixture: 'fixture-kind-core-devops-git',
    runnable: false,
    limitation: P4_GIT_LIMITATION,
  },
  {
    kind: 'core.utility.debug',
    category: 'Utility',
    fixture: 'fixture-kind-core-utility-debug',
    runnable: false,
    limitation: P4_DEBUG_LIMITATION,
  },
];

/**
 * Builds the Storybook story for one node kind: opens its fixture on the
 * canonical editor/runner page and documents how to play it.
 */
function nodeWorkflowStory(spec: NodeWorkflowSpec): StoryObj<GraphPage> {
  const fixture = spec.fixture;
  const engine = spec.engine ?? storyEngine();
  const sample = spec.runnable
    ? spec.sampleInputs
      ? `Enter \`${spec.sampleInputs}\` in the workflow inputs, then press **Play**.`
      : 'Press **Play** — the fixture needs no manual inputs.'
    : 'Playback is disabled for this story.';
  const limitation = spec.limitation ? `\n\n**Limit:** ${spec.limitation}` : '';
  const nestedNote =
    spec.kind === 'core.flow.break'
      ? " The break node runs inside the loop body. With `?graphBackend=`, open the loop node and expand its body nodes to review the break node's own run inputs and outputs."
      : '';
  return {
    name: spec.kind,
    args: {
      ...(fixture ? { operation: 'read', workflowId: fixture, engine } : { operation: 'create', engine }),
      runAllowed: spec.runnable,
    },
    parameters: {
      docs: {
        description: {
          story: fixture
            ? `${spec.runnable ? 'Runs' : 'Opens'} the simulated \`${fixture}\` workflow, which exercises \`${spec.kind}\`. ${sample} ` +
              (spec.runnable
                ? `The mock returns per-node run inputs, configured parameters, and fixture outputs where declared. With the default simulation, the run status shows \`unknown\`, the inspection panes stay empty and node logic is not executed.` +
                  ` Play shows simulated results by default. Pass \`?graphBackend=<url>\` for the real backend; engine \`${engine}\`.`
                : 'Playback is disabled for this story.') +
              nestedNote +
              limitation
            : `Opens the authoring canvas so \`${spec.kind}\` can be added from the node palette.` + limitation,
        },
      },
    },
  };
}

const meta: Meta<GraphPage> = {
  title: 'Libraries/Diagrams/Graph Node Workflows',
  component: GraphPage,
  ...getStoryMeta(
    [],
    [
      { provide: GRAPH_BACKEND_URL, useFactory: storyBackendUrl },
      provideGraphBackendMock(),
      // The page's palette resolves the live backend catalogue and falls back to
      // the bundled offline snapshot, instead of a partial static list.
      { provide: GRAPH_NODE_CATALOG_SOURCE, useExisting: GraphNodeCatalogCompositeSource },
      // Serve the P3-06 per-kind coverage documents from the bundle so every
      // Boundary/Data/IO story opens its own document even when the demo backend
      // only seeds its curated fixture set. Non-`fixture-kind-*` ids still load
      // from the real backend.
      { provide: GraphSaveService, useClass: StoryGraphSaveService },
      // Same registration the demo app boots (`app.config.ts`): the workflow editor's
      // model-builder and code-editor ports render the real components instead of the fallbacks.
      { provide: GRAPH_CODE_EDITOR_COMPONENT, useValue: DcfCodeEditorComponent },
      { provide: GRAPH_MODEL_BUILDER_COMPONENT, useValue: DcfModelBuilderComponent },
    ],
    {
      argTypes: {
        operation: { control: 'select', options: ['demo', 'create', 'read', 'update'] },
        engine: { control: 'select', options: ['local', 'mastra', 'dagster'] },
      },
      parameters: {
        docs: {
          description: {
            component:
              'One story per functional built-in node kind (input/output boundary kinds excluded). ' +
              'Each fixture story opens its demo fixture; runnable stories show simulated results by default. Pass ' +
              '`?graphBackend=<url>&engine=local` to use the real backend.',
          },
        },
      },
    },
    'page'
  ),
};
export default meta;

type Story = StoryObj<GraphPage>;

/** Looks up the play metadata for a kind; a missing entry fails loudly instead of exporting a broken story. */
function workflowStory(kind: string): Story {
  const spec = NODE_WORKFLOWS.find((candidate) => candidate.kind === kind);
  if (!spec) {
    throw new Error(`Storybook node workflow story references unknown kind '${kind}'.`);
  }
  return nodeWorkflowStory(spec);
}

export const agent: Story = workflowStory('core.agent');
export const flowBreak: Story = workflowStory('core.flow.break');
export const flowDelay: Story = workflowStory('core.flow.delay');
export const flowErrorBoundary: Story = workflowStory('core.flow.errorBoundary');
export const flowExecuteSubWorkflow: Story = workflowStory('core.flow.executeSubWorkflow');
export const flowHumanApproval: Story = workflowStory('core.flow.humanApproval');
export const flowIf: Story = workflowStory('core.flow.if');
export const flowLog: Story = workflowStory('core.flow.log');
export const flowSwitch: Story = workflowStory('core.flow.switch');
export const loopForeach: Story = workflowStory('core.loop.foreach');
export const loopUntil: Story = workflowStory('core.loop.until');
export const loopWhile: Story = workflowStory('core.loop.while');
export const triggerChat: Story = workflowStory('core.trigger.chat');
export const triggerEvent: Story = workflowStory('core.trigger.event');
export const triggerForm: Story = workflowStory('core.trigger.form');
export const triggerManual: Story = workflowStory('core.trigger.manual');
export const triggerSchedule: Story = workflowStory('core.trigger.schedule');
export const triggerWebhook: Story = workflowStory('core.trigger.webhook');
export const utilityCode: Story = workflowStory('core.utility.code');
export const utilityLog: Story = workflowStory('core.utility.log');
export const utilityMap: Story = workflowStory('core.utility.map');

// P2 wrapper kinds (Mastra-only; fixtures where the backend ships one).
export const agentWorkspace: Story = workflowStory('core.agent.workspace');
export const agentMemory: Story = workflowStory('core.agent.memory');
export const agentMemorySelector: Story = workflowStory('core.agent.memorySelector');
export const agentKnowledge: Story = workflowStory('core.agent.knowledge');
export const agentA2a: Story = workflowStory('core.agent.a2a');
export const ioBrowser: Story = workflowStory('core.io.browser');

// P3-08a Boundary/Data/IO workflow stories.
export const boundaryResult: Story = workflowStory('result');
export const boundaryValue: Story = workflowStory('value');
export const dataAggregate: Story = workflowStory('core.data.aggregate');
export const dataCompareDatasets: Story = workflowStory('core.data.compareDatasets');
export const dataDataTable: Story = workflowStory('core.data.dataTable');
export const dataDateTime: Story = workflowStory('core.data.dateTime');
export const dataFilter: Story = workflowStory('core.data.filter');
export const dataItemLists: Story = workflowStory('core.data.itemLists');
export const dataLimit: Story = workflowStory('core.data.limit');
export const dataMerge: Story = workflowStory('core.data.merge');
export const dataRemoveDuplicates: Story = workflowStory('core.data.removeDuplicates');
export const dataRenameKeys: Story = workflowStory('core.data.renameKeys');
export const dataSet: Story = workflowStory('core.data.set');
export const dataSort: Story = workflowStory('core.data.sort');
export const dataSplitOut: Story = workflowStory('core.data.splitOut');
export const dataSummarize: Story = workflowStory('core.data.summarize');
export const ioAirtable: Story = workflowStory('core.io.airtable');
export const ioConfluence: Story = workflowStory('core.io.confluence');
export const ioConvertToFile: Story = workflowStory('core.io.convertToFile');
export const ioExtractFromFile: Story = workflowStory('core.io.extractFromFile');
export const ioGoogleCalendar: Story = workflowStory('core.io.googleCalendar');
export const ioGoogleDocs: Story = workflowStory('core.io.googleDocs');
export const ioGoogleSheets: Story = workflowStory('core.io.googleSheets');
export const ioGraphql: Story = workflowStory('core.io.graphql');
export const ioHtml: Story = workflowStory('core.io.html');
export const ioHtmlExtract: Story = workflowStory('core.io.htmlExtract');
export const ioHttpRequest: Story = workflowStory('core.io.httpRequest');
export const ioJira: Story = workflowStory('core.io.jira');
export const ioMarkdown: Story = workflowStory('core.io.markdown');
export const ioMicrosoftExcel: Story = workflowStory('core.io.microsoftExcel');
export const ioMicrosoftSharePoint: Story = workflowStory('core.io.microsoftSharePoint');
export const ioReadBinaryFile: Story = workflowStory('core.io.readBinaryFile');
export const ioReadBinaryFiles: Story = workflowStory('core.io.readBinaryFiles');
export const ioReadPDF: Story = workflowStory('core.io.readPDF');
export const ioReadWriteFile: Story = workflowStory('core.io.readWriteFile');
export const ioRespondToWebhook: Story = workflowStory('core.io.respondToWebhook');
export const ioSpreadsheetFile: Story = workflowStory('core.io.spreadsheetFile');
export const ioWriteBinaryFile: Story = workflowStory('core.io.writeBinaryFile');
export const ioXml: Story = workflowStory('core.io.xml');

// P3-08c Storage/Triggers/Comms/DevOps workflow stories.
export const storagePostgres: Story = workflowStory('core.storage.postgres');
export const storageMySql: Story = workflowStory('core.storage.mySql');
export const storageMicrosoftSql: Story = workflowStory('core.storage.microsoftSql');
export const storageRedis: Story = workflowStory('core.storage.redis');
export const storageRabbitmq: Story = workflowStory('core.storage.rabbitmq');
export const storageS3: Story = workflowStory('core.storage.s3');
export const storageAwsS3: Story = workflowStory('core.storage.awsS3');
export const storageGoogleCloudStorage: Story = workflowStory('core.storage.googleCloudStorage');
export const storageAzureStorage: Story = workflowStory('core.storage.azureStorage');
export const triggerExecuteWorkflow: Story = workflowStory('core.trigger.executeWorkflow');
export const triggerError: Story = workflowStory('core.trigger.error');
export const triggerWorkflow: Story = workflowStory('core.trigger.workflow');
export const triggerRabbitmq: Story = workflowStory('core.trigger.rabbitmq');
export const triggerRedis: Story = workflowStory('core.trigger.redis');
export const triggerSse: Story = workflowStory('core.trigger.sse');
export const triggerPostgres: Story = workflowStory('core.trigger.postgres');
export const commsSlack: Story = workflowStory('core.comms.slack');
export const commsTelegram: Story = workflowStory('core.comms.telegram');
export const commsTeams: Story = workflowStory('core.comms.teams');
export const commsGmail: Story = workflowStory('core.comms.gmail');
export const commsEmailSend: Story = workflowStory('core.comms.emailSend');
export const commsDiscord: Story = workflowStory('core.comms.discord');
export const commsWhatsApp: Story = workflowStory('core.comms.whatsApp');
export const commsMicrosoftOutlook: Story = workflowStory('core.comms.microsoftOutlook');
export const devopsCrypto: Story = workflowStory('core.devops.crypto');
export const devopsJwt: Story = workflowStory('core.devops.jwt');
export const devopsExecuteCommand: Story = workflowStory('core.devops.executeCommand');
export const devopsFtp: Story = workflowStory('core.devops.ftp');
export const devopsGithub: Story = workflowStory('core.devops.github');
export const devopsGitlab: Story = workflowStory('core.devops.gitlab');

// P3-08d Agent family workflow stories (Mastra engine; fixtures from the mastra host).
export const agentSubAgent: Story = workflowStory('core.agent.subAgent');
export const agentTool: Story = workflowStory('core.agent.tool');
export const agentToolSelector: Story = workflowStory('core.agent.toolSelector');
export const agentHook: Story = workflowStory('core.agent.hook');
export const agentToolDeny: Story = workflowStory('core.agent.toolDeny');
export const agentDelegationHook: Story = workflowStory('core.agent.delegationHook');
export const agentSkill: Story = workflowStory('core.agent.skill');
export const agentSkillSelector: Story = workflowStory('core.agent.skillSelector');
export const agentSandbox: Story = workflowStory('core.agent.sandbox');
export const agentScorer: Story = workflowStory('core.agent.scorer');
export const agentScorerSelector: Story = workflowStory('core.agent.scorerSelector');
export const agentEmbedding: Story = workflowStory('core.agent.embedding');
export const agentVectorStore: Story = workflowStory('core.agent.vectorStore');
export const agentRetriever: Story = workflowStory('core.agent.retriever');
export const agentChunking: Story = workflowStory('core.agent.chunking');
export const agentRerank: Story = workflowStory('core.agent.rerank');
export const agentChainQa: Story = workflowStory('core.agent.chain.qa');
export const agentChainBasic: Story = workflowStory('core.agent.chain.basic');
export const agentChainSummarization: Story = workflowStory('core.agent.chain.summarization');
export const agentStructuredOutputParser: Story = workflowStory('core.agent.structuredOutputParser');
export const agentInformationExtractor: Story = workflowStory('core.agent.informationExtractor');
export const agentLangchainCode: Story = workflowStory('core.agent.langchainCode');
export const agentInputProcessor: Story = workflowStory('core.agent.inputProcessor');
export const agentOutputProcessor: Story = workflowStory('core.agent.outputProcessor');
export const agentGuardrail: Story = workflowStory('core.agent.guardrail');
export const agentHitl: Story = workflowStory('core.agent.hitl');
export const agentTriggerMcp: Story = workflowStory('core.agent.trigger.mcp');
export const agentTriggerSlack: Story = workflowStory('core.agent.trigger.slack');
export const agentTriggerDiscord: Story = workflowStory('core.agent.trigger.discord');
export const agentTriggerTelegram: Story = workflowStory('core.agent.trigger.telegram');
export const agentTriggerTeams: Story = workflowStory('core.agent.trigger.teams');
export const agentResponseSlack: Story = workflowStory('core.agent.response.slack');
export const agentResponseDiscord: Story = workflowStory('core.agent.response.discord');
export const agentResponseTelegram: Story = workflowStory('core.agent.response.telegram');
export const agentResponseTeams: Story = workflowStory('core.agent.response.teams');
export const agentVoice: Story = workflowStory('core.agent.voice');

// P4-15 port/connector workflow stories (opened from the generated coverage docs).
export const loopBatches: Story = workflowStory('core.loop.batches');
export const flowStopAndError: Story = workflowStory('core.flow.stopAndError');
export const ioCompression: Story = workflowStory('core.io.compression');
export const triggerImap: Story = workflowStory('core.trigger.imap');
export const triggerRss: Story = workflowStory('core.trigger.rss');
export const triggerIcal: Story = workflowStory('core.trigger.ical');
export const triggerFile: Story = workflowStory('core.trigger.file');
export const devopsTotp: Story = workflowStory('core.devops.totp');
export const devopsSsh: Story = workflowStory('core.devops.ssh');
export const devopsGit: Story = workflowStory('core.devops.git');
export const utilityDebug: Story = workflowStory('core.utility.debug');
