/**
 * @module for-angular/stories/graph-node-configs
 * @summary Storybook stories that show every functional node kind's configuration screen (req 13).
 * @description Mounts {@link GraphNodeEditModalComponent} once per built-in
 * functional node kind. Each story's loader discovers the live manifest from the
 * backend `GET /graph/node-types` catalogue and falls back to the shipped offline
 * snapshot when the backend is down, so each node's declared configuration fields
 * (and its port defaults) are reviewable in isolation. Input/output boundary kinds
 * are excluded. Nodes whose execution depends on an external integration are
 * called out in the story description; their connection values are placeholders,
 * never live credentials.
 */
import type { Meta, StoryObj } from '@storybook/angular-vite';
import {
  PortDirection,
  type GraphNodeInstance,
  type GraphNodeManifest,
  type GraphParameterDefinition,
} from '@decaf-ts/as-graph/shared';
import { GraphNodeEditModalComponent } from '@decaf-ts/for-angular/diagrams';
import { findGraphNodeManifest, loadGraphNodeStoryCatalogue } from '@decaf-ts/for-angular/diagrams';
import { GRAPH_BUILT_IN_NODE_MANIFEST_SNAPSHOT } from '@decaf-ts/for-angular/diagrams';
import { graphEngineNodeKindWrapperFeatureOf } from '@decaf-ts/for-angular/diagrams';
import type { GraphDemoNodeData } from '@decaf-ts/for-angular/diagrams';
import { getStoryMeta } from 'src/stories/utils/story-meta';

/** Default backend origin used when the Storybook URL carries no `graphBackend` parameter. */
const DEFAULT_BACKEND_URL = 'http://localhost:3000';

/** Resolves the `?graphBackend=` Storybook parameter for the live catalogue fetch. */
function storyBackendUrl(): string {
  if (typeof location === 'undefined') return DEFAULT_BACKEND_URL;
  return new URLSearchParams(location.search).get('graphBackend') || DEFAULT_BACKEND_URL;
}

/** A single canonical port declaration from a node manifest. */
type ManifestPort = GraphNodeManifest['inputs'][number];

/** The node-face port shape rendered by {@link GraphNodeEditModalComponent}. */
type DemoPort = GraphDemoNodeData['ports'][number];

/** Manifest kinds that need a mocked external connection before they can be played. */
const EXTERNAL_INTEGRATION_KINDS: Record<string, string> = {
  'core.agent': 'Mastra model provider (LLM connection mocked; response time simulated).',
  'core.agent.workspace':
    'Host workspace filesystem/sandbox (paths and env references are placeholders; raw secrets are never authored here).',
  'core.agent.knowledge':
    'Host vector-store/embedding providers (the offline in-memory lifecycle runs without credentials).',
  'core.agent.a2a':
    'External A2A agent over JSON-RPC (the URL is a placeholder; the host owns network reachability and credentials).',
  'core.io.browser':
    'Host Playwright browser provider (the launch/session values are placeholders; the provider fails closed when unbound).',
  'core.agent.memory':
    'Host memory storage for non-native providers (in-memory/libsql/pg run natively; other providers fail closed when unbound).',
  'core.agent.memorySelector': 'Persisted memory configuration resolved through the host memory service.',
  // P3-02 Boundary/Data/IO family: external SaaS and host-filesystem kinds.
  'core.io.airtable': 'Airtable API (base/table ids and credential are host-owned placeholders).',
  'core.io.confluence': 'Confluence Cloud API (site/space ids and credential are host-owned placeholders).',
  'core.io.googleCalendar': 'Google Calendar API via OAuth (calendar id and credential are host-owned placeholders).',
  'core.io.googleDocs': 'Google Docs API via OAuth (document id and credential are host-owned placeholders).',
  'core.io.googleSheets': 'Google Sheets API via OAuth (spreadsheet id and credential are host-owned placeholders).',
  'core.io.graphql': 'GraphQL endpoint (URL is a placeholder; the host owns network reachability and auth).',
  'core.io.jira': 'Jira Cloud API (site/project ids and credential are host-owned placeholders).',
  'core.io.microsoftExcel':
    'Microsoft Excel/Graph API via OAuth (workbook ids and credential are host-owned placeholders).',
  'core.io.microsoftSharePoint':
    'Microsoft SharePoint/Graph API via OAuth (site/drive ids and credential are host-owned placeholders).',
  'core.io.readBinaryFile': 'Host filesystem read (path is a placeholder; the provider fails closed when unbound).',
  'core.io.readBinaryFiles': 'Host filesystem read (paths are placeholders; the provider fails closed when unbound).',
  'core.io.readPDF': 'Host filesystem PDF read (path is a placeholder; the provider fails closed when unbound).',
  'core.io.readWriteFile':
    'Host filesystem read/write (paths are placeholders; the provider fails closed when unbound).',
  'core.io.writeBinaryFile': 'Host filesystem write (path is a placeholder; the provider fails closed when unbound).',
  'core.io.httpRequest': 'Network HTTP request (use a loopback URL; external hosts need host network reachability).',
  // P3-08c Storage/Triggers/Comms/DevOps family: external services and host-owned commands.
  'core.storage.postgres':
    'PostgreSQL database (host/port/database/username and credential are host-owned placeholders).',
  'core.storage.mySql': 'MySQL database (host/port/database/username and credential are host-owned placeholders).',
  'core.storage.microsoftSql':
    'Microsoft SQL Server database (host/port/database/username and credential are host-owned placeholders).',
  'core.storage.redis': 'Redis service (host/port/username and credential are host-owned placeholders).',
  'core.storage.rabbitmq': 'RabbitMQ broker (host/port/username/vhost and credential are host-owned placeholders).',
  'core.storage.s3': 'S3-compatible object store (bucket/region/endpoint and credential are host-owned placeholders).',
  'core.storage.awsS3': 'AWS S3 bucket (bucket/region and credential are host-owned placeholders).',
  'core.storage.googleCloudStorage':
    'Google Cloud Storage bucket (project/bucket and credential are host-owned placeholders).',
  'core.storage.azureStorage':
    'Azure Storage container (account/container and credential are host-owned placeholders).',
  'core.comms.slack': 'Slack workspace/provider (bot credential and network reachability are host-owned placeholders).',
  'core.comms.telegram': 'Telegram Bot API (bot credential and network reachability are host-owned placeholders).',
  'core.comms.teams': 'Microsoft Teams provider (credential and network reachability are host-owned placeholders).',
  'core.comms.gmail': 'Gmail API via OAuth (user credential and network reachability are host-owned placeholders).',
  'core.comms.emailSend':
    'SMTP or Microsoft Graph provider (host/username and credential are host-owned placeholders).',
  'core.comms.discord': 'Discord Bot API (bot credential and network reachability are host-owned placeholders).',
  'core.comms.whatsApp': 'WhatsApp Business Cloud API (phone-number id and credential are host-owned placeholders).',
  'core.comms.microsoftOutlook':
    'Microsoft Graph (Outlook mail/calendar) via OAuth (credential and network reachability are host-owned placeholders).',
  'core.devops.executeCommand':
    'Host shell execution (command, working directory and shell are host-owned placeholders).',
  'core.devops.ftp': 'SFTP server (host/username and credential are host-owned placeholders).',
  'core.devops.github': 'GitHub API (credential and network reachability are host-owned placeholders).',
  'core.devops.gitlab': 'GitLab API (credential and network reachability are host-owned placeholders).',
  'core.trigger.rabbitmq': 'RabbitMQ event source (broker endpoint and credential are host-owned placeholders).',
  'core.trigger.redis': 'Redis Pub/Sub event source (host/username and credential are host-owned placeholders).',
  'core.trigger.sse': 'Server-Sent Events endpoint (URL and network reachability are host-owned placeholders).',
  'core.trigger.postgres':
    'Postgres LISTEN/NOTIFY channel (database/username and credential are host-owned placeholders).',
  // P4-03/P4-04 external and host-owned ports.
  'core.trigger.imap': 'IMAP mailbox (host/port/mailbox and credential are host-owned placeholders).',
  'core.trigger.rss': 'RSS/Atom feed URL (network reachability is host-owned; the URL is a placeholder).',
  'core.trigger.ical': 'iCalendar feed URL (network reachability is host-owned; the URL is a placeholder).',
  'core.trigger.file': 'Host filesystem watcher (paths and the filesystem binding are host-owned placeholders).',
  'core.devops.ssh': 'Remote SSH host (host/port/username and credential are host-owned placeholders).',
  'core.devops.git': 'Host git binary and local repository (directory and credential are host-owned placeholders).',
};

/**
 * Fallback integration note for the Mastra agent kinds: their model/host is a
 * deterministic mock or a configured provider, never a live credential.
 */
const AGENT_MODEL_INTEGRATION =
  'Mastra runtime and model provider (deterministic/mock or host-configured; no live credential is authored here).';

/** Compact port declaration of an offline wrapper fixture: `[id, schemaType, required]`. */
type WrapperPortSpec = readonly [id: string, type: string, required?: boolean];

/**
 * Human-readable display metadata for one offline wrapper manifest fixture. The
 * fallback is only consulted when the live `GET /graph/node-types` catalogue is
 * unreachable; a live backend always wins and publishes the canonical manifest.
 */
interface WrapperDisplaySpec {
  name: string;
  description: string;
  category: string;
  labels: string[];
}

/** Offline fallback definition for one P2 wrapper node kind. */
interface WrapperNodeManifestSpec {
  kind: string;
  display: WrapperDisplaySpec;
  inputs: readonly WrapperPortSpec[];
  outputs: readonly WrapperPortSpec[];
  options?: Readonly<Record<string, readonly string[]>>;
}

/**
 * Offline fallback manifests for the P2-01..P2-05 wrapper node kinds. The kinds
 * are live-catalogue only (the frozen `GraphNodeManifestSnapshot` stays
 * engine-neutral), so each story carries a faithful metadata-only fallback built
 * from the node's compiled runtime manifest. Values are never credentials.
 */
const WRAPPER_NODE_MANIFEST_SPECS: readonly WrapperNodeManifestSpec[] = [
  {
    kind: 'core.agent.workspace',
    display: {
      name: 'Agent Workspace',
      description: 'Binds a persisted workspace (contained filesystem or sandbox) to an agent.',
      category: 'Agent',
      labels: ['agent', 'workspace'],
    },
    inputs: [
      ['workspaceId', 'string'],
      ['name', 'string'],
      ['description', 'string'],
      ['basePath', 'string'],
      ['contained', 'boolean'],
      ['readOnly', 'boolean'],
      ['allowedPaths', 'object'],
      ['workingDirectory', 'string'],
      ['isolation', 'enum'],
      ['timeoutMs', 'number'],
      ['envRefs', 'object'],
      ['metadata', 'object'],
    ],
    outputs: [['resource', 'any']],
    options: { isolation: ['none', 'seatbelt', 'bwrap'] },
  },
  {
    kind: 'core.agent.knowledge',
    display: {
      name: 'Agent Knowledge Base',
      description: 'Ingests, embeds, stores and searches a knowledge base for an agent.',
      category: 'Agent',
      labels: ['agent', 'knowledge', 'rag'],
    },
    inputs: [
      ['knowledgeBaseId', 'string'],
      ['name', 'string'],
      ['description', 'string'],
      ['provider', 'enum'],
      ['indexName', 'string'],
      ['dimension', 'number'],
      ['metric', 'enum'],
      ['chunkSize', 'number'],
      ['chunkOverlap', 'number'],
      ['splitter', 'enum'],
      ['embeddingProvider', 'string'],
      ['embeddingModel', 'string'],
      ['topK', 'number'],
      ['metadata', 'object'],
      ['documents', 'any'],
      ['query', 'any'],
      ['filter', 'any'],
    ],
    outputs: [
      ['resource', 'any'],
      ['inserted', 'any'],
      ['documentIds', 'any'],
      ['chunks', 'any'],
      ['results', 'any'],
    ],
    options: {
      provider: [
        'memory',
        'pgvector',
        'redis',
        'upstash',
        'age',
        'graph',
        'qdrant',
        'pinecone',
        'supabase',
        'mongodb',
        'libsql',
        'chroma',
      ],
      metric: ['cosine', 'euclidean', 'dotproduct'],
      splitter: ['fixed', 'sentence', 'paragraph'],
    },
  },
  {
    kind: 'core.agent.a2a',
    display: {
      name: 'Agent A2A',
      description: 'Calls an external agent over the A2A (agent-to-agent) JSON-RPC protocol.',
      category: 'Agent',
      labels: ['agent', 'a2a'],
    },
    inputs: [
      ['a2aAgentId', 'string'],
      ['name', 'string'],
      ['description', 'string'],
      ['url', 'string'],
      ['protocolVersion', 'enum'],
      ['cardPath', 'string'],
      ['credentials', 'enum'],
      ['timeoutMs', 'number'],
      ['retries', 'number'],
      ['allowPrivateHosts', 'boolean'],
      ['metadata', 'object'],
      ['message', 'any'],
      ['taskId', 'any'],
      ['cancel', 'any'],
    ],
    outputs: [
      ['resource', 'any'],
      ['task', 'any'],
      ['message', 'any'],
      ['taskId', 'any'],
      ['state', 'any'],
    ],
    options: {
      protocolVersion: ['0.3', '1.0'],
      credentials: ['omit', 'same-origin', 'include'],
    },
  },
  {
    kind: 'core.io.browser',
    display: {
      name: 'Browser',
      description: 'Drives a browser session through the reusable browser service.',
      category: 'IO',
      labels: ['io', 'browser'],
    },
    inputs: [
      ['browserId', 'string'],
      ['name', 'string'],
      ['description', 'string'],
      ['provider', 'enum'],
      ['headless', 'boolean'],
      ['viewportWidth', 'number'],
      ['viewportHeight', 'number'],
      ['viewportWindow', 'boolean'],
      ['timeout', 'number'],
      ['scope', 'enum'],
      ['cdpUrl', 'string'],
      ['executablePath', 'string'],
      ['profilePath', 'string'],
      ['locale', 'string'],
      ['timezone', 'string'],
      ['userAgent', 'string'],
      ['allowPrivateHosts', 'boolean'],
      ['metadata', 'object'],
      ['action', 'enum'],
      ['includeText', 'boolean'],
      ['includeHtml', 'boolean'],
      ['fullPage', 'boolean'],
      ['waitState', 'enum'],
      ['keepAlive', 'boolean'],
      ['url', 'any'],
      ['selector', 'any'],
      ['value', 'any'],
      ['key', 'any'],
      ['values', 'any'],
      ['expression', 'any'],
      ['cookies', 'any'],
    ],
    outputs: [
      ['resource', 'any'],
      ['status', 'any'],
      ['url', 'any'],
      ['title', 'any'],
      ['tabs', 'any'],
      ['snapshot', 'any'],
      ['screenshot', 'any'],
      ['result', 'any'],
      ['cookies', 'any'],
    ],
    options: {
      provider: ['playwright'],
      scope: ['shared', 'thread'],
      action: [
        'launch',
        'close',
        'navigate',
        'snapshot',
        'screenshot',
        'click',
        'fill',
        'press',
        'select',
        'waitFor',
        'evaluate',
        'tabs',
        'cookies',
        'setCookies',
      ],
      waitState: ['attached', 'detached', 'visible', 'hidden'],
    },
  },
  {
    kind: 'core.agent.memory',
    display: {
      name: 'Agent Memory',
      description: 'Configures agent memory: provider, thread, working memory and semantic recall.',
      category: 'Agent',
      labels: ['agent', 'memory'],
    },
    inputs: [
      ['provider', 'enum', true],
      ['memoryId', 'string'],
      ['memoryConfigId', 'string'],
      ['threadId', 'string'],
      ['resourceId', 'string'],
      ['lastMessages', 'number'],
      ['semanticRecall', 'boolean'],
      ['workingMemoryTemplate', 'string'],
      ['workingMemoryEnabled', 'boolean'],
      ['generateTitle', 'boolean'],
      ['memoryOptions', 'object'],
      ['connection', 'object'],
      ['credentialKey', 'string'],
      ['credentialRef', 'object'],
    ],
    outputs: [['resource', 'any', true]],
    options: {
      provider: ['memory', 'libsql', 'pg', 'mongodb', 'upstash', 'cloud', 'd1', 'dynamodb', 'convex', 'astra', 'redis'],
    },
  },
  {
    kind: 'core.agent.memorySelector',
    display: {
      name: 'Memory Selector',
      description: 'Selects a persisted memory configuration for an agent.',
      category: 'Agent',
      labels: ['agent', 'memory'],
    },
    inputs: [
      ['decision', 'any'],
      ['memories', 'string'],
      ['memoryConfigId', 'string'],
    ],
    outputs: [
      ['selected', 'any'],
      ['resource', 'any', true],
    ],
  },
];

/** Humanizes a camelCase port id into a readable fallback label. */
function wrapperPortLabel(id: string): string {
  const spaced = id
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .trim();
  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
}

/** Builds the manifest schema for a compact port type. */
function wrapperPortSchema(type: string, options?: readonly string[]): ManifestPort['schema'] {
  switch (type) {
    case 'enum':
      return { type: 'enum', values: [...(options ?? [])] } as ManifestPort['schema'];
    case 'object':
      return { type: 'object', properties: {} } as ManifestPort['schema'];
    case 'number':
      return { type: 'number' } as ManifestPort['schema'];
    case 'boolean':
      return { type: 'boolean' } as ManifestPort['schema'];
    case 'string':
      return { type: 'string' } as ManifestPort['schema'];
    default:
      return { type: 'any' } as ManifestPort['schema'];
  }
}

/** Projects a compact port spec into a canonical manifest port. */
function wrapperPortOf(
  spec: WrapperPortSpec,
  direction: 'input' | 'output',
  options?: readonly string[]
): ManifestPort {
  const [id, type, required] = spec;
  return {
    id,
    label: wrapperPortLabel(id),
    direction,
    schema: wrapperPortSchema(type, options),
    required: Boolean(required),
    handle: id,
  } as ManifestPort;
}

/** Builds a metadata-only offline fallback manifest for one wrapper kind. */
function wrapperManifest(spec: WrapperNodeManifestSpec): GraphNodeManifest {
  return {
    kind: spec.kind,
    display: spec.display,
    inputs: spec.inputs.map((port) => wrapperPortOf(port, 'input', spec.options?.[port[0]])),
    outputs: spec.outputs.map((port) => wrapperPortOf(port, 'output')),
    parameters: spec.inputs.map((port) => ({
      id: port[0],
      label: wrapperPortLabel(port[0]),
      type: spec.options?.[port[0]] ? 'options' : port[1],
      required: Boolean(port[2]),
      ...(spec.options?.[port[0]]
        ? {
            options: spec.options[port[0]].map((value) => ({
              value,
              label: value,
            })),
          }
        : {}),
    })) as GraphParameterDefinition[],
  } as GraphNodeManifest;
}

/** The offline wrapper fallback manifests, keyed by kind. */
const WRAPPER_MANIFEST_BY_KIND = new Map(WRAPPER_NODE_MANIFEST_SPECS.map((spec) => [spec.kind, wrapperManifest(spec)]));

/** One compact offline fallback descriptor for a Boundary/Data/IO kind (P3-02 contract shape). */
interface BoundaryDataIoKindSpec {
  kind: string;
  name: string;
  category: 'Boundary' | 'Data' | 'IO';
  dataIn: readonly string[];
  configurable: readonly string[];
  outputs: readonly string[];
  parameters: readonly string[];
}

/**
 * Offline fallback shape for the P3-02 Boundary/Data/IO family (39 kinds).
 *
 * Port/parameter ids mirror the P3-02 family audit and the per-kind contract
 * test (SAA-2806 / SAA-2829). The live `GET /graph/node-types` catalogue always
 * wins when reachable; this metadata-only seed keeps the configuration screen
 * reviewable when the backend is down. Labels are humanized ids; no live
 * connection value or credential is ever authored here.
 */
export const BOUNDARY_DATA_IO_KIND_SPECS: readonly BoundaryDataIoKindSpec[] = [
  {
    kind: 'result',
    name: 'Workflow Output',
    category: 'Boundary',
    dataIn: ['value'],
    configurable: [],
    outputs: [],
    parameters: ['value'],
  },
  {
    kind: 'value',
    name: 'Workflow Input',
    category: 'Boundary',
    dataIn: [],
    configurable: [],
    outputs: ['value'],
    parameters: [],
  },
  {
    kind: 'core.data.aggregate',
    name: 'Aggregate',
    category: 'Data',
    dataIn: ['value'],
    configurable: [
      'aggregate',
      'fieldsToAggregate',
      'destinationFieldName',
      'include',
      'fieldsToInclude',
      'fieldsToExclude',
      'mergeLists',
      'keepMissing',
      'disableDotNotation',
    ],
    outputs: ['result'],
    parameters: [
      'value',
      'aggregate',
      'fieldsToAggregate',
      'destinationFieldName',
      'include',
      'fieldsToInclude',
      'fieldsToExclude',
      'mergeLists',
      'keepMissing',
      'disableDotNotation',
    ],
  },
  {
    kind: 'core.data.compareDatasets',
    name: 'Compare Datasets',
    category: 'Data',
    dataIn: ['input', 'input2'],
    configurable: [
      'fieldsToMatch',
      'resolve',
      'multipleMatches',
      'fuzzyCompare',
      'preferWhenMix',
      'exceptWhenMix',
      'skipFields',
      'disableDotNotation',
    ],
    outputs: ['onlyInA', 'same', 'different', 'onlyInB'],
    parameters: [
      'input',
      'input2',
      'fieldsToMatch',
      'resolve',
      'multipleMatches',
      'fuzzyCompare',
      'preferWhenMix',
      'exceptWhenMix',
      'skipFields',
      'disableDotNotation',
    ],
  },
  {
    kind: 'core.data.dataTable',
    name: 'Data Table',
    category: 'Data',
    dataIn: ['value'],
    configurable: ['operation', 'tableName', 'rowId', 'rowIdField', 'row', 'limit'],
    outputs: ['result', 'count'],
    parameters: ['value', 'operation', 'tableName', 'rowId', 'rowIdField', 'row', 'limit'],
  },
  {
    kind: 'core.data.dateTime',
    name: 'Date & Time',
    category: 'Data',
    dataIn: ['value'],
    configurable: ['operation', 'format', 'amount', 'unit'],
    outputs: ['result', 'iso', 'timestamp'],
    parameters: ['value', 'operation', 'format', 'amount', 'unit'],
  },
  {
    kind: 'core.data.filter',
    name: 'Filter',
    category: 'Data',
    dataIn: ['value'],
    configurable: ['condition', 'negate'],
    outputs: ['result'],
    parameters: ['value', 'condition', 'negate'],
  },
  {
    kind: 'core.data.itemLists',
    name: 'Item Lists',
    category: 'Data',
    dataIn: ['value'],
    configurable: [
      'operation',
      'aggregate',
      'fieldsToAggregate',
      'destinationFieldName',
      'include',
      'fieldsToInclude',
      'fieldsToExclude',
      'mergeLists',
      'keepMissing',
      'maxItems',
      'keep',
      'compareMode',
      'fieldsToCompare',
      'removeOtherFields',
      'sortFields',
      'sortValueType',
      'field',
      'splitOutInclude',
      'destinationField',
      'fieldsToSummarize',
      'fieldsToSplitBy',
      'outputFormat',
      'skipEmptySplitFields',
      'continueIfFieldNotFound',
      'disableDotNotation',
    ],
    outputs: ['result', 'discarded'],
    parameters: [
      'value',
      'operation',
      'aggregate',
      'fieldsToAggregate',
      'destinationFieldName',
      'include',
      'fieldsToInclude',
      'fieldsToExclude',
      'mergeLists',
      'keepMissing',
      'maxItems',
      'keep',
      'compareMode',
      'fieldsToCompare',
      'removeOtherFields',
      'sortFields',
      'sortValueType',
      'field',
      'splitOutInclude',
      'destinationField',
      'fieldsToSummarize',
      'fieldsToSplitBy',
      'outputFormat',
      'skipEmptySplitFields',
      'continueIfFieldNotFound',
      'disableDotNotation',
    ],
  },
  {
    kind: 'core.data.limit',
    name: 'Limit',
    category: 'Data',
    dataIn: ['value'],
    configurable: ['maxItems', 'keep'],
    outputs: ['result'],
    parameters: ['value', 'maxItems', 'keep'],
  },
  {
    kind: 'core.data.merge',
    name: 'Merge',
    category: 'Data',
    dataIn: ['input', 'input2'],
    configurable: ['mode', 'combineBy', 'joinMode', 'joinField', 'clashHandling'],
    outputs: ['result'],
    parameters: ['input', 'input2', 'mode', 'combineBy', 'joinMode', 'joinField', 'clashHandling'],
  },
  {
    kind: 'core.data.removeDuplicates',
    name: 'Remove Duplicates',
    category: 'Data',
    dataIn: ['value'],
    configurable: ['compareMode', 'fieldsToCompare', 'fieldsToExclude', 'removeOtherFields', 'disableDotNotation'],
    outputs: ['result', 'discarded'],
    parameters: [
      'value',
      'compareMode',
      'fieldsToCompare',
      'fieldsToExclude',
      'removeOtherFields',
      'disableDotNotation',
    ],
  },
  {
    kind: 'core.data.renameKeys',
    name: 'Rename Keys',
    category: 'Data',
    dataIn: ['value'],
    configurable: ['renames', 'dotNotation'],
    outputs: ['result'],
    parameters: ['value', 'renames', 'dotNotation'],
  },
  {
    kind: 'core.data.set',
    name: 'Set',
    category: 'Data',
    dataIn: ['value'],
    configurable: ['assignments', 'includeOtherFields', 'dotNotation'],
    outputs: ['result'],
    parameters: ['value', 'assignments', 'includeOtherFields', 'dotNotation'],
  },
  {
    kind: 'core.data.sort',
    name: 'Sort',
    category: 'Data',
    dataIn: ['value'],
    configurable: ['sortFields', 'valueType', 'dotNotation'],
    outputs: ['result'],
    parameters: ['value', 'sortFields', 'valueType', 'dotNotation'],
  },
  {
    kind: 'core.data.splitOut',
    name: 'Split Out',
    category: 'Data',
    dataIn: ['value'],
    configurable: ['field', 'include', 'destinationField'],
    outputs: ['result'],
    parameters: ['value', 'field', 'include', 'destinationField'],
  },
  {
    kind: 'core.data.summarize',
    name: 'Summarize',
    category: 'Data',
    dataIn: ['value'],
    configurable: [
      'fieldsToSummarize',
      'fieldsToSplitBy',
      'outputFormat',
      'skipEmptySplitFields',
      'disableDotNotation',
      'continueIfFieldNotFound',
    ],
    outputs: ['result'],
    parameters: [
      'value',
      'fieldsToSummarize',
      'fieldsToSplitBy',
      'outputFormat',
      'skipEmptySplitFields',
      'disableDotNotation',
      'continueIfFieldNotFound',
    ],
  },
  {
    kind: 'core.io.airtable',
    name: 'Airtable',
    category: 'IO',
    dataIn: ['value'],
    configurable: [
      'operation',
      'baseId',
      'table',
      'recordId',
      'recordFields',
      'typecast',
      'view',
      'filterByFormula',
      'fields',
      'sortField',
      'sortDirection',
      'maxRecords',
      'pageSize',
      'offset',
      'baseUrl',
    ],
    outputs: ['result', 'records', 'offset'],
    parameters: [
      'value',
      'operation',
      'baseId',
      'table',
      'recordId',
      'recordFields',
      'typecast',
      'view',
      'filterByFormula',
      'fields',
      'sortField',
      'sortDirection',
      'maxRecords',
      'pageSize',
      'offset',
      'baseUrl',
      'credentialRef',
    ],
  },
  {
    kind: 'core.io.confluence',
    name: 'Confluence',
    category: 'IO',
    dataIn: ['value'],
    configurable: [
      'operation',
      'pageId',
      'spaceKey',
      'title',
      'body',
      'parentId',
      'version',
      'cql',
      'limit',
      'baseUrl',
    ],
    outputs: ['result'],
    parameters: [
      'value',
      'operation',
      'pageId',
      'spaceKey',
      'title',
      'body',
      'parentId',
      'version',
      'cql',
      'limit',
      'baseUrl',
      'credentialRef',
    ],
  },
  {
    kind: 'core.io.convertToFile',
    name: 'Convert to File',
    category: 'IO',
    dataIn: ['value'],
    configurable: [
      'operation',
      'sourceProperty',
      'mode',
      'sheetName',
      'fileName',
      'mimeType',
      'delimiter',
      'headerRow',
      'addBOM',
      'format',
      'dataIsBase64',
      'caption',
      'customStyling',
      'capitalize',
    ],
    outputs: ['result', 'bytes'],
    parameters: [
      'value',
      'operation',
      'sourceProperty',
      'mode',
      'sheetName',
      'fileName',
      'mimeType',
      'delimiter',
      'headerRow',
      'addBOM',
      'format',
      'dataIsBase64',
      'caption',
      'customStyling',
      'capitalize',
    ],
  },
  {
    kind: 'core.io.extractFromFile',
    name: 'Extract from File',
    category: 'IO',
    dataIn: ['value'],
    configurable: ['format', 'encoding', 'delimiter', 'headerRow'],
    outputs: ['result', 'rows'],
    parameters: ['value', 'format', 'encoding', 'delimiter', 'headerRow'],
  },
  {
    kind: 'core.io.googleCalendar',
    name: 'Google Calendar',
    category: 'IO',
    dataIn: ['value'],
    configurable: [
      'operation',
      'calendarId',
      'eventId',
      'summary',
      'description',
      'location',
      'start',
      'end',
      'timeZone',
      'attendees',
      'timeMin',
      'timeMax',
      'maxResults',
      'q',
      'singleEvents',
      'baseUrl',
    ],
    outputs: ['result', 'eventId'],
    parameters: [
      'value',
      'operation',
      'calendarId',
      'eventId',
      'summary',
      'description',
      'location',
      'start',
      'end',
      'timeZone',
      'attendees',
      'timeMin',
      'timeMax',
      'maxResults',
      'q',
      'singleEvents',
      'baseUrl',
      'credentialRef',
    ],
  },
  {
    kind: 'core.io.googleDocs',
    name: 'Google Docs',
    category: 'IO',
    dataIn: ['value'],
    configurable: [
      'operation',
      'documentId',
      'title',
      'text',
      'findText',
      'replaceText',
      'matchCase',
      'requests',
      'baseUrl',
    ],
    outputs: ['result', 'documentId'],
    parameters: [
      'value',
      'operation',
      'documentId',
      'title',
      'text',
      'findText',
      'replaceText',
      'matchCase',
      'requests',
      'baseUrl',
      'credentialRef',
    ],
  },
  {
    kind: 'core.io.googleSheets',
    name: 'Google Sheets',
    category: 'IO',
    dataIn: ['value'],
    configurable: ['operation', 'spreadsheetId', 'range', 'values', 'valueInputOption', 'title', 'baseUrl'],
    outputs: ['result', 'values', 'spreadsheetId', 'range'],
    parameters: [
      'value',
      'operation',
      'spreadsheetId',
      'range',
      'values',
      'valueInputOption',
      'title',
      'baseUrl',
      'credentialRef',
    ],
  },
  {
    kind: 'core.io.graphql',
    name: 'GraphQL',
    category: 'IO',
    dataIn: ['value'],
    configurable: ['operation', 'endpoint', 'query', 'variables', 'operationName'],
    outputs: ['result', 'errors'],
    parameters: ['value', 'operation', 'endpoint', 'query', 'variables', 'operationName', 'credentialRef'],
  },
  {
    kind: 'core.io.html',
    name: 'HTML',
    category: 'IO',
    dataIn: ['value'],
    configurable: [
      'operation',
      'html',
      'sourceData',
      'dataPropertyName',
      'extractionValues',
      'trimValues',
      'cleanUpText',
      'caption',
      'tableAttributes',
      'headerAttributes',
      'rowAttributes',
      'cellAttributes',
      'customStyling',
      'capitalize',
    ],
    outputs: ['result', 'table'],
    parameters: [
      'value',
      'operation',
      'html',
      'sourceData',
      'dataPropertyName',
      'extractionValues',
      'trimValues',
      'cleanUpText',
      'caption',
      'tableAttributes',
      'headerAttributes',
      'rowAttributes',
      'cellAttributes',
      'customStyling',
      'capitalize',
    ],
  },
  {
    kind: 'core.io.htmlExtract',
    name: 'HTML Extract',
    category: 'IO',
    dataIn: ['value'],
    configurable: ['sourceData', 'dataPropertyName', 'extractionValues', 'trimValues', 'cleanUpText'],
    outputs: ['result'],
    parameters: ['value', 'sourceData', 'dataPropertyName', 'extractionValues', 'trimValues', 'cleanUpText'],
  },
  {
    kind: 'core.io.httpRequest',
    name: 'HTTP Request',
    category: 'IO',
    dataIn: ['value'],
    configurable: [
      'url',
      'method',
      'headers',
      'query',
      'body',
      'responseFormat',
      'fileName',
      'timeoutMs',
      'failOnError',
    ],
    outputs: ['result', 'status', 'headers'],
    parameters: [
      'value',
      'url',
      'method',
      'headers',
      'query',
      'body',
      'responseFormat',
      'fileName',
      'timeoutMs',
      'failOnError',
    ],
  },
  {
    kind: 'core.io.jira',
    name: 'Jira',
    category: 'IO',
    dataIn: ['value'],
    configurable: [
      'operation',
      'projectKey',
      'issueType',
      'summary',
      'description',
      'issueKey',
      'fields',
      'comment',
      'transitionId',
      'jql',
      'maxResults',
      'baseUrl',
    ],
    outputs: ['result', 'issueKey'],
    parameters: [
      'value',
      'operation',
      'projectKey',
      'issueType',
      'summary',
      'description',
      'issueKey',
      'fields',
      'comment',
      'transitionId',
      'jql',
      'maxResults',
      'baseUrl',
      'credentialRef',
    ],
  },
  {
    kind: 'core.io.markdown',
    name: 'Markdown',
    category: 'IO',
    dataIn: ['value'],
    configurable: [
      'mode',
      'markdown',
      'html',
      'destinationKey',
      'headingStyle',
      'hr',
      'bulletMarker',
      'codeBlockFence',
      'emDelimiter',
      'strongDelimiter',
      'linkStyle',
      'ignore',
    ],
    outputs: ['result', 'content'],
    parameters: [
      'value',
      'mode',
      'markdown',
      'html',
      'destinationKey',
      'headingStyle',
      'hr',
      'bulletMarker',
      'codeBlockFence',
      'emDelimiter',
      'strongDelimiter',
      'linkStyle',
      'ignore',
    ],
  },
  {
    kind: 'core.io.microsoftExcel',
    name: 'Microsoft Excel',
    category: 'IO',
    dataIn: ['value'],
    configurable: ['operation', 'itemId', 'driveId', 'worksheet', 'range', 'values', 'tableId', 'baseUrl'],
    outputs: ['result'],
    parameters: [
      'value',
      'operation',
      'itemId',
      'driveId',
      'worksheet',
      'range',
      'values',
      'tableId',
      'baseUrl',
      'credentialRef',
    ],
  },
  {
    kind: 'core.io.microsoftSharePoint',
    name: 'Microsoft SharePoint',
    category: 'IO',
    dataIn: ['value'],
    configurable: ['operation', 'siteId', 'listId', 'itemId', 'search', 'top', 'filter', 'fields', 'baseUrl'],
    outputs: ['result'],
    parameters: [
      'value',
      'operation',
      'siteId',
      'listId',
      'itemId',
      'search',
      'top',
      'filter',
      'fields',
      'baseUrl',
      'credentialRef',
    ],
  },
  {
    kind: 'core.io.readBinaryFile',
    name: 'Read Binary File',
    category: 'IO',
    dataIn: ['value'],
    configurable: ['filePath', 'path'],
    outputs: ['result', 'fileName', 'mimeType', 'bytes'],
    parameters: ['value', 'filePath', 'path'],
  },
  {
    kind: 'core.io.readBinaryFiles',
    name: 'Read Binary Files',
    category: 'IO',
    dataIn: ['value'],
    configurable: ['fileSelector', 'pattern'],
    outputs: ['result', 'files', 'bytes'],
    parameters: ['value', 'fileSelector', 'pattern'],
  },
  {
    kind: 'core.io.readPDF',
    name: 'Read PDF',
    category: 'IO',
    dataIn: ['value'],
    configurable: ['encoding', 'password'],
    outputs: ['result', 'pages'],
    parameters: ['value', 'encoding', 'password'],
  },
  {
    kind: 'core.io.readWriteFile',
    name: 'Read/Write File',
    category: 'IO',
    dataIn: ['value'],
    configurable: ['operation', 'path', 'encoding', 'content', 'append', 'createDirectories'],
    outputs: ['result', 'bytes'],
    parameters: ['value', 'operation', 'path', 'encoding', 'content', 'append', 'createDirectories'],
  },
  {
    kind: 'core.io.respondToWebhook',
    name: 'Respond to Webhook',
    category: 'IO',
    dataIn: ['value'],
    configurable: ['respondWith', 'responseCode', 'responseHeaders', 'responseBody'],
    outputs: ['response', 'delivered'],
    parameters: ['value', 'respondWith', 'responseCode', 'responseHeaders', 'responseBody'],
  },
  {
    kind: 'core.io.spreadsheetFile',
    name: 'Spreadsheet File',
    category: 'IO',
    dataIn: ['value'],
    configurable: [
      'operation',
      'format',
      'delimiter',
      'content',
      'rows',
      'header',
      'sheetName',
      'fileName',
      'hasHeader',
    ],
    outputs: ['result', 'rows', 'header', 'bytes'],
    parameters: [
      'value',
      'operation',
      'format',
      'delimiter',
      'content',
      'rows',
      'header',
      'sheetName',
      'fileName',
      'hasHeader',
    ],
  },
  {
    kind: 'core.io.writeBinaryFile',
    name: 'Write Binary File',
    category: 'IO',
    dataIn: ['value'],
    configurable: ['fileName', 'path', 'dataPropertyName', 'encoding', 'append', 'createDirectories'],
    outputs: ['result', 'bytes'],
    parameters: ['value', 'fileName', 'path', 'dataPropertyName', 'encoding', 'append', 'createDirectories'],
  },
  {
    kind: 'core.io.xml',
    name: 'XML',
    category: 'IO',
    dataIn: ['value'],
    configurable: [
      'mode',
      'dataPropertyName',
      'destinationField',
      'attrkey',
      'charkey',
      'explicitArray',
      'explicitRoot',
      'ignoreAttrs',
      'mergeAttrs',
      'normalize',
      'normalizeTags',
      'trim',
      'cdata',
      'headless',
      'rootName',
      'allowSurrogateChars',
    ],
    outputs: ['result'],
    parameters: [
      'value',
      'mode',
      'dataPropertyName',
      'destinationField',
      'attrkey',
      'charkey',
      'explicitArray',
      'explicitRoot',
      'ignoreAttrs',
      'mergeAttrs',
      'normalize',
      'normalizeTags',
      'trim',
      'cdata',
      'headless',
      'rootName',
      'allowSurrogateChars',
    ],
  },
];

/** Builds the metadata-only offline fallback manifest for one Boundary/Data/IO kind. */
function boundaryDataIoManifest(spec: BoundaryDataIoKindSpec): GraphNodeManifest {
  const fallbackPort = (id: string, direction: 'input' | 'output', configurable = false): ManifestPort =>
    ({
      id,
      label: wrapperPortLabel(id),
      direction,
      schema: { type: 'any' },
      required: direction === 'input' && !configurable,
      handle: id,
      ...(configurable ? { configurable: true } : {}),
    }) as ManifestPort;
  return {
    kind: spec.kind,
    display: {
      name: spec.name,
      description: `${spec.name} node (${spec.category} family).`,
      category: spec.category,
      labels: [spec.category.toLowerCase()],
    },
    inputs: [
      ...spec.dataIn.map((id) => fallbackPort(id, 'input')),
      ...spec.configurable.map((id) => fallbackPort(id, 'input', true)),
    ],
    outputs: spec.outputs.map((id) => fallbackPort(id, 'output')),
    parameters: spec.parameters.map((id) => ({
      id,
      label: wrapperPortLabel(id),
      type: 'string',
      required: false,
    })) as GraphParameterDefinition[],
  } as GraphNodeManifest;
}

/** The offline Boundary/Data/IO fallback manifests, keyed by kind. */
const BOUNDARY_DATA_IO_MANIFEST_BY_KIND = new Map(
  BOUNDARY_DATA_IO_KIND_SPECS.map((spec) => [spec.kind, boundaryDataIoManifest(spec)])
);

/** One compact offline fallback descriptor for a Flow/Loops/Utility live-only kind (P3-08b contract shape). */
export interface FlowLoopsUtilityKindSpec {
  kind: string;
  name: string;
  category: 'Flow Control' | 'Loop' | 'Utility';
  dataIn: readonly string[];
  configurable: readonly string[];
  outputs: readonly string[];
  parameters: readonly string[];
  options?: Readonly<Record<string, readonly string[]>>;
}

/**
 * Offline fallback shape for the P3-08b Flow/Loops/Utility kinds the frozen
 * `GraphNodeManifestSnapshot` does not publish.
 *
 * The other 13 kinds in this family are covered by the engine-neutral snapshot;
 * `core.flow.executeSubWorkflow` is live-catalogue only (P3-03 audit / P3-06
 * central fixtures), so its configuration screen needs a metadata-only seed.
 * Port/parameter ids mirror the compiled runtime manifest. The live
 * `GET /graph/node-types` catalogue always wins when reachable; labels are
 * humanized ids and no live connection value is ever authored here.
 */
export const FLOW_LOOPS_UTILITY_LIVE_ONLY_KIND_SPECS: readonly FlowLoopsUtilityKindSpec[] = [
  {
    kind: 'core.flow.executeSubWorkflow',
    name: 'Execute Sub-workflow',
    category: 'Flow Control',
    dataIn: ['value'],
    configurable: ['workflowId', 'workflow', 'mode', 'inputPort'],
    outputs: ['result', 'outputs', 'childRunId'],
    parameters: ['value', 'workflowId', 'workflow', 'mode', 'inputPort'],
    options: { mode: ['once', 'perItem'] },
  },
];

/** Builds the metadata-only offline fallback manifest for one Flow/Loops/Utility live-only kind. */
function flowLoopsUtilityManifest(spec: FlowLoopsUtilityKindSpec): GraphNodeManifest {
  const fallbackPort = (
    id: string,
    direction: 'input' | 'output',
    configurable = false,
    options?: readonly string[]
  ): ManifestPort =>
    ({
      id,
      label: wrapperPortLabel(id),
      direction,
      schema: options ? { type: 'enum', values: [...options] } : { type: 'any' },
      required: direction === 'input' && !configurable,
      handle: id,
      ...(configurable ? { configurable: true } : {}),
    }) as ManifestPort;
  return {
    kind: spec.kind,
    display: {
      name: spec.name,
      description: `${spec.name} node (${spec.category} family).`,
      category: spec.category,
      labels: [spec.category.toLowerCase()],
    },
    inputs: [
      ...spec.dataIn.map((id) => fallbackPort(id, 'input')),
      ...spec.configurable.map((id) => fallbackPort(id, 'input', true, spec.options?.[id])),
    ],
    outputs: spec.outputs.map((id) => fallbackPort(id, 'output')),
    parameters: spec.parameters.map((id) => ({
      id,
      label: wrapperPortLabel(id),
      type: spec.options?.[id] ? 'options' : 'string',
      required: false,
      ...(spec.options?.[id]
        ? {
            options: spec.options[id].map((value) => ({
              value,
              label: value,
            })),
          }
        : {}),
    })) as GraphParameterDefinition[],
  } as GraphNodeManifest;
}

/** The offline Flow/Loops/Utility live-only fallback manifests, keyed by kind. */
const FLOW_LOOPS_UTILITY_LIVE_ONLY_MANIFEST_BY_KIND = new Map(
  FLOW_LOOPS_UTILITY_LIVE_ONLY_KIND_SPECS.map((spec) => [spec.kind, flowLoopsUtilityManifest(spec)])
);

/** Reads an offline Flow/Loops/Utility live-only fallback by kind; a missing entry fails loudly. */
function flowLoopsUtilityManifestOf(kind: string): GraphNodeManifest {
  const manifest = FLOW_LOOPS_UTILITY_LIVE_ONLY_MANIFEST_BY_KIND.get(kind);
  if (!manifest) {
    throw new Error(`Storybook Flow/Loops/Utility configuration story references unknown kind '${kind}'.`);
  }
  return manifest;
}

/** One compact offline fallback descriptor for a Storage/Triggers/Comms/DevOps kind (P3-08c contract shape). */
export interface StorageTriggerCommsDevopsKindSpec {
  kind: string;
  name: string;
  category: 'Storage' | 'Trigger' | 'Comms' | 'DevOps';
  dataIn: readonly string[];
  configurable: readonly string[];
  outputs: readonly string[];
  parameters: readonly string[];
}

/**
 * Offline fallback shape for the P3-08c Storage/Triggers/Comms/DevOps family
 * (36 kinds).
 *
 * Six trigger kinds are already published by the frozen
 * `GraphNodeManifestSnapshot`; the other 30 are live-catalogue only and need a
 * metadata-only seed so their configuration screen is reviewable when the
 * backend is down. Port/parameter ids mirror the compiled runtime manifest. The
 * live `GET /graph/node-types` catalogue always wins when reachable; labels are
 * humanized ids and no live connection value or credential is ever authored
 * here.
 */
export const STORAGE_TRIGGER_COMMS_DEVOPS_LIVE_ONLY_KIND_SPECS: readonly StorageTriggerCommsDevopsKindSpec[] = [
  {
    kind: 'core.storage.postgres',
    name: 'PostgreSQL',
    category: 'Storage',
    dataIn: ['value'],
    configurable: ['host', 'port', 'database', 'username', 'ssl', 'acceptSelfSigned', 'sql', 'parameters'],
    outputs: ['result', 'rows', 'rowCount'],
    parameters: [
      'host',
      'port',
      'database',
      'username',
      'ssl',
      'acceptSelfSigned',
      'sql',
      'parameters',
      'value',
      'credentialRef',
    ],
  },
  {
    kind: 'core.storage.mySql',
    name: 'MySQL',
    category: 'Storage',
    dataIn: ['value'],
    configurable: ['host', 'port', 'database', 'username', 'ssl', 'acceptSelfSigned', 'sql', 'parameters'],
    outputs: ['result', 'rows', 'rowCount'],
    parameters: [
      'host',
      'port',
      'database',
      'username',
      'ssl',
      'acceptSelfSigned',
      'sql',
      'parameters',
      'value',
      'credentialRef',
    ],
  },
  {
    kind: 'core.storage.microsoftSql',
    name: 'Microsoft SQL Server',
    category: 'Storage',
    dataIn: ['value'],
    configurable: ['host', 'port', 'database', 'username', 'ssl', 'acceptSelfSigned', 'sql', 'parameters'],
    outputs: ['result', 'rows', 'rowCount'],
    parameters: [
      'host',
      'port',
      'database',
      'username',
      'ssl',
      'acceptSelfSigned',
      'sql',
      'parameters',
      'value',
      'credentialRef',
    ],
  },
  {
    kind: 'core.storage.redis',
    name: 'Redis',
    category: 'Storage',
    dataIn: [],
    configurable: [
      'operation',
      'host',
      'port',
      'username',
      'database',
      'tls',
      'prefix',
      'key',
      'value',
      'ttlSeconds',
      'pattern',
      'channel',
      'section',
    ],
    outputs: ['result', 'value', 'count'],
    parameters: [
      'operation',
      'host',
      'port',
      'username',
      'database',
      'tls',
      'prefix',
      'key',
      'value',
      'ttlSeconds',
      'pattern',
      'channel',
      'section',
      'credentialRef',
    ],
  },
  {
    kind: 'core.storage.rabbitmq',
    name: 'RabbitMQ',
    category: 'Storage',
    dataIn: [],
    configurable: [
      'mode',
      'queue',
      'exchange',
      'exchangeType',
      'routingKey',
      'host',
      'port',
      'username',
      'vhost',
      'ssl',
      'value',
    ],
    outputs: ['result', 'target'],
    parameters: [
      'mode',
      'queue',
      'exchange',
      'exchangeType',
      'routingKey',
      'host',
      'port',
      'username',
      'vhost',
      'ssl',
      'value',
      'credentialRef',
    ],
  },
  {
    kind: 'core.storage.s3',
    name: 'S3',
    category: 'Storage',
    dataIn: ['value'],
    configurable: [
      'operation',
      'key',
      'targetKey',
      'content',
      'contentType',
      'encoding',
      'metadataValues',
      'prefix',
      'cursor',
      'limit',
      'urlOperation',
      'expiresInSeconds',
      'bucket',
      'sourceId',
      'region',
      'endpoint',
      'forcePathStyle',
    ],
    outputs: ['result', 'value', 'contentLength', 'contentType'],
    parameters: [
      'operation',
      'key',
      'targetKey',
      'content',
      'contentType',
      'encoding',
      'metadataValues',
      'prefix',
      'cursor',
      'limit',
      'urlOperation',
      'expiresInSeconds',
      'value',
      'bucket',
      'sourceId',
      'region',
      'endpoint',
      'forcePathStyle',
      'credentialRef',
    ],
  },
  {
    kind: 'core.storage.awsS3',
    name: 'AWS S3',
    category: 'Storage',
    dataIn: ['value'],
    configurable: [
      'operation',
      'key',
      'targetKey',
      'content',
      'contentType',
      'encoding',
      'metadataValues',
      'prefix',
      'cursor',
      'limit',
      'urlOperation',
      'expiresInSeconds',
      'bucket',
      'sourceId',
      'region',
      'endpoint',
      'forcePathStyle',
    ],
    outputs: ['result', 'value', 'contentLength', 'contentType'],
    parameters: [
      'operation',
      'key',
      'targetKey',
      'content',
      'contentType',
      'encoding',
      'metadataValues',
      'prefix',
      'cursor',
      'limit',
      'urlOperation',
      'expiresInSeconds',
      'value',
      'bucket',
      'sourceId',
      'region',
      'endpoint',
      'forcePathStyle',
      'credentialRef',
    ],
  },
  {
    kind: 'core.storage.googleCloudStorage',
    name: 'Google Cloud Storage',
    category: 'Storage',
    dataIn: ['value'],
    configurable: [
      'operation',
      'key',
      'targetKey',
      'content',
      'contentType',
      'encoding',
      'metadataValues',
      'prefix',
      'cursor',
      'limit',
      'urlOperation',
      'expiresInSeconds',
      'bucket',
      'sourceId',
      'projectId',
      'apiEndpoint',
    ],
    outputs: ['result', 'value', 'contentLength', 'contentType'],
    parameters: [
      'operation',
      'key',
      'targetKey',
      'content',
      'contentType',
      'encoding',
      'metadataValues',
      'prefix',
      'cursor',
      'limit',
      'urlOperation',
      'expiresInSeconds',
      'value',
      'bucket',
      'sourceId',
      'projectId',
      'apiEndpoint',
      'credentialRef',
    ],
  },
  {
    kind: 'core.storage.azureStorage',
    name: 'Azure Storage',
    category: 'Storage',
    dataIn: ['value'],
    configurable: [
      'operation',
      'key',
      'targetKey',
      'content',
      'contentType',
      'encoding',
      'metadataValues',
      'prefix',
      'cursor',
      'limit',
      'urlOperation',
      'expiresInSeconds',
      'container',
      'sourceId',
      'accountName',
      'endpoint',
    ],
    outputs: ['result', 'value', 'contentLength', 'contentType'],
    parameters: [
      'operation',
      'key',
      'targetKey',
      'content',
      'contentType',
      'encoding',
      'metadataValues',
      'prefix',
      'cursor',
      'limit',
      'urlOperation',
      'expiresInSeconds',
      'value',
      'container',
      'sourceId',
      'accountName',
      'endpoint',
      'credentialRef',
    ],
  },
  {
    kind: 'core.trigger.executeWorkflow',
    name: 'Execute Workflow Trigger',
    category: 'Trigger',
    dataIn: ['payload'],
    configurable: ['schema'],
    outputs: ['result'],
    parameters: ['payload', 'schema'],
  },
  {
    kind: 'core.trigger.error',
    name: 'Error trigger',
    category: 'Trigger',
    dataIn: ['payload'],
    configurable: [],
    outputs: ['payload', 'execution', 'workflow', 'error'],
    parameters: ['payload'],
  },
  {
    kind: 'core.trigger.workflow',
    name: 'Workflow trigger',
    category: 'Trigger',
    dataIn: ['event', 'payload', 'timestamp', 'workflowId'],
    configurable: ['events'],
    outputs: ['payload', 'event', 'timestamp', 'workflowId'],
    parameters: ['events', 'event', 'payload', 'timestamp', 'workflowId'],
  },
  {
    kind: 'core.trigger.rabbitmq',
    name: 'RabbitMQ trigger',
    category: 'Trigger',
    dataIn: ['queue'],
    configurable: [
      'exchange',
      'exchangeType',
      'routingKey',
      'host',
      'port',
      'username',
      'vhost',
      'ssl',
      'jsonParseBody',
      'timeoutMs',
    ],
    outputs: ['payload', 'message', 'queue', 'properties'],
    parameters: [
      'queue',
      'exchange',
      'exchangeType',
      'routingKey',
      'host',
      'port',
      'username',
      'vhost',
      'ssl',
      'jsonParseBody',
      'timeoutMs',
      'credentialRef',
    ],
  },
  {
    kind: 'core.trigger.redis',
    name: 'Redis trigger',
    category: 'Trigger',
    dataIn: ['channels'],
    configurable: ['host', 'port', 'username', 'database', 'tls', 'prefix', 'jsonParseBody', 'timeoutMs'],
    outputs: ['payload', 'message', 'channel'],
    parameters: [
      'channels',
      'host',
      'port',
      'username',
      'database',
      'tls',
      'prefix',
      'jsonParseBody',
      'timeoutMs',
      'credentialRef',
    ],
  },
  {
    kind: 'core.trigger.sse',
    name: 'SSE trigger',
    category: 'Trigger',
    dataIn: ['url'],
    configurable: ['jsonParseBody', 'timeoutMs'],
    outputs: ['payload', 'message', 'event', 'id'],
    parameters: ['url', 'jsonParseBody', 'timeoutMs', 'credentialRef'],
  },
  {
    kind: 'core.trigger.postgres',
    name: 'Postgres trigger',
    category: 'Trigger',
    dataIn: ['channel'],
    configurable: ['host', 'port', 'database', 'username', 'ssl', 'acceptSelfSigned', 'jsonParseBody', 'timeoutMs'],
    outputs: ['payload', 'message', 'channel'],
    parameters: [
      'host',
      'port',
      'database',
      'username',
      'channel',
      'ssl',
      'acceptSelfSigned',
      'jsonParseBody',
      'timeoutMs',
      'credentialRef',
    ],
  },
  {
    kind: 'core.comms.slack',
    name: 'Slack',
    category: 'Comms',
    dataIn: ['value'],
    configurable: [
      'operation',
      'channel',
      'text',
      'blocks',
      'threadTs',
      'limit',
      'cursor',
      'types',
      'userId',
      'baseUrl',
      'excludeArchived',
      'replyBroadcast',
      'unfurlLinks',
      'unfurlMedia',
    ],
    outputs: ['result', 'channel', 'ts'],
    parameters: [
      'value',
      'operation',
      'channel',
      'text',
      'blocks',
      'threadTs',
      'limit',
      'cursor',
      'types',
      'userId',
      'baseUrl',
      'excludeArchived',
      'replyBroadcast',
      'unfurlLinks',
      'unfurlMedia',
      'credentialRef',
    ],
  },
  {
    kind: 'core.comms.telegram',
    name: 'Telegram',
    category: 'Comms',
    dataIn: ['value'],
    configurable: [
      'operation',
      'chatId',
      'text',
      'parseMode',
      'disableNotification',
      'disablePreview',
      'replyToMessageId',
      'messageThreadId',
      'offset',
      'limit',
      'timeoutSeconds',
      'action',
      'baseUrl',
    ],
    outputs: ['result', 'messageId'],
    parameters: [
      'value',
      'operation',
      'chatId',
      'text',
      'parseMode',
      'disableNotification',
      'disablePreview',
      'replyToMessageId',
      'messageThreadId',
      'offset',
      'limit',
      'timeoutSeconds',
      'action',
      'baseUrl',
      'credentialRef',
    ],
  },
  {
    kind: 'core.comms.teams',
    name: 'Microsoft Teams',
    category: 'Comms',
    dataIn: ['value'],
    configurable: [
      'operation',
      'text',
      'title',
      'markdown',
      'teamId',
      'channelId',
      'content',
      'contentType',
      'limit',
      'baseUrl',
    ],
    outputs: ['result'],
    parameters: [
      'value',
      'operation',
      'text',
      'title',
      'markdown',
      'teamId',
      'channelId',
      'content',
      'contentType',
      'limit',
      'baseUrl',
      'credentialRef',
    ],
  },
  {
    kind: 'core.comms.gmail',
    name: 'Gmail',
    category: 'Comms',
    dataIn: ['value'],
    configurable: [
      'operation',
      'userId',
      'from',
      'to',
      'cc',
      'bcc',
      'subject',
      'text',
      'html',
      'replyTo',
      'query',
      'maxResults',
      'pageToken',
      'labelIds',
      'messageId',
      'format',
      'baseUrl',
    ],
    outputs: ['result', 'id'],
    parameters: [
      'value',
      'operation',
      'userId',
      'from',
      'to',
      'cc',
      'bcc',
      'subject',
      'text',
      'html',
      'replyTo',
      'query',
      'maxResults',
      'pageToken',
      'labelIds',
      'messageId',
      'format',
      'baseUrl',
      'credentialRef',
    ],
  },
  {
    kind: 'core.comms.emailSend',
    name: 'Email Send',
    category: 'Comms',
    dataIn: ['value'],
    configurable: [
      'operation',
      'provider',
      'host',
      'port',
      'secure',
      'username',
      'from',
      'to',
      'cc',
      'bcc',
      'subject',
      'text',
      'html',
      'replyTo',
      'mailbox',
      'limit',
      'since',
      'subjectFilter',
      'graphBaseUrl',
      'baseUrl',
    ],
    outputs: ['result', 'messageId'],
    parameters: [
      'value',
      'operation',
      'provider',
      'host',
      'port',
      'secure',
      'username',
      'from',
      'to',
      'cc',
      'bcc',
      'subject',
      'text',
      'html',
      'replyTo',
      'mailbox',
      'limit',
      'since',
      'subjectFilter',
      'graphBaseUrl',
      'baseUrl',
      'credentialRef',
    ],
  },
  {
    kind: 'core.comms.discord',
    name: 'Discord',
    category: 'Comms',
    dataIn: ['value'],
    configurable: [
      'operation',
      'channelId',
      'guildId',
      'messageId',
      'content',
      'embeds',
      'tts',
      'name',
      'channelType',
      'topic',
      'parentId',
      'emoji',
      'limit',
      'before',
      'baseUrl',
    ],
    outputs: ['result', 'channelId', 'messageId'],
    parameters: [
      'value',
      'operation',
      'channelId',
      'guildId',
      'messageId',
      'content',
      'embeds',
      'tts',
      'name',
      'channelType',
      'topic',
      'parentId',
      'emoji',
      'limit',
      'before',
      'baseUrl',
      'credentialRef',
    ],
  },
  {
    kind: 'core.comms.whatsApp',
    name: 'WhatsApp',
    category: 'Comms',
    dataIn: ['value'],
    configurable: [
      'operation',
      'phoneNumberId',
      'to',
      'text',
      'previewUrl',
      'templateName',
      'languageCode',
      'components',
      'mediaType',
      'mediaId',
      'mediaUrl',
      'caption',
      'filename',
      'messageId',
      'baseUrl',
    ],
    outputs: ['result', 'messageId'],
    parameters: [
      'value',
      'operation',
      'phoneNumberId',
      'to',
      'text',
      'previewUrl',
      'templateName',
      'languageCode',
      'components',
      'mediaType',
      'mediaId',
      'mediaUrl',
      'caption',
      'filename',
      'messageId',
      'baseUrl',
      'credentialRef',
    ],
  },
  {
    kind: 'core.comms.microsoftOutlook',
    name: 'Microsoft Outlook',
    category: 'Comms',
    dataIn: ['value'],
    configurable: [
      'operation',
      'to',
      'cc',
      'bcc',
      'subject',
      'body',
      'contentType',
      'saveToSentItems',
      'folderId',
      'messageId',
      'eventId',
      'start',
      'end',
      'timeZone',
      'location',
      'attendees',
      'top',
      'filter',
      'search',
      'baseUrl',
    ],
    outputs: ['result', 'messageId', 'eventId'],
    parameters: [
      'value',
      'operation',
      'to',
      'cc',
      'bcc',
      'subject',
      'body',
      'contentType',
      'saveToSentItems',
      'folderId',
      'messageId',
      'eventId',
      'start',
      'end',
      'timeZone',
      'location',
      'attendees',
      'top',
      'filter',
      'search',
      'baseUrl',
      'credentialRef',
    ],
  },
  {
    kind: 'core.devops.crypto',
    name: 'Crypto',
    category: 'DevOps',
    dataIn: ['value'],
    configurable: [
      'operation',
      'algorithm',
      'encoding',
      'payload',
      'encryptedData',
      'salt',
      'publicKey',
      'signature',
      'keyType',
      'modulusLength',
      'namedCurve',
    ],
    outputs: ['result', 'encodings'],
    parameters: [
      'operation',
      'algorithm',
      'encoding',
      'value',
      'payload',
      'encryptedData',
      'salt',
      'publicKey',
      'signature',
      'keyType',
      'modulusLength',
      'namedCurve',
      'credentialRef',
    ],
  },
  {
    kind: 'core.devops.jwt',
    name: 'JWT',
    category: 'DevOps',
    dataIn: ['value'],
    configurable: ['operation', 'token', 'claims', 'expiry', 'verifyUrl', 'clockToleranceSeconds'],
    outputs: ['result', 'token', 'payload'],
    parameters: [
      'operation',
      'value',
      'token',
      'claims',
      'expiry',
      'verifyUrl',
      'clockToleranceSeconds',
      'credentialRef',
    ],
  },
  {
    kind: 'core.devops.executeCommand',
    name: 'Execute Command',
    category: 'DevOps',
    dataIn: ['value'],
    configurable: ['command', 'cwd', 'shell', 'timeoutMs', 'failOnError'],
    outputs: ['result', 'stdout', 'stderr', 'exitCode'],
    parameters: ['value', 'command', 'cwd', 'shell', 'timeoutMs', 'failOnError'],
  },
  {
    kind: 'core.devops.ftp',
    name: 'FTP',
    category: 'DevOps',
    dataIn: ['value'],
    configurable: ['operation', 'host', 'port', 'username', 'sourceId', 'remotePath', 'path', 'encoding'],
    outputs: ['result', 'content', 'size'],
    parameters: [
      'value',
      'operation',
      'host',
      'port',
      'username',
      'sourceId',
      'remotePath',
      'path',
      'encoding',
      'credentialRef',
    ],
  },
  {
    kind: 'core.devops.github',
    name: 'GitHub',
    category: 'DevOps',
    dataIn: ['value'],
    configurable: [
      'operation',
      'owner',
      'repo',
      'number',
      'title',
      'body',
      'labels',
      'assignees',
      'state',
      'limit',
      'page',
      'baseUrl',
    ],
    outputs: ['result', 'number', 'url'],
    parameters: [
      'value',
      'operation',
      'owner',
      'repo',
      'number',
      'title',
      'body',
      'labels',
      'assignees',
      'state',
      'limit',
      'page',
      'baseUrl',
      'credentialRef',
    ],
  },
  {
    kind: 'core.devops.gitlab',
    name: 'GitLab',
    category: 'DevOps',
    dataIn: ['value'],
    configurable: [
      'operation',
      'projectId',
      'iid',
      'title',
      'body',
      'labels',
      'assigneeIds',
      'state',
      'search',
      'limit',
      'page',
      'baseUrl',
    ],
    outputs: ['result', 'iid', 'url'],
    parameters: [
      'value',
      'operation',
      'projectId',
      'iid',
      'title',
      'body',
      'labels',
      'assigneeIds',
      'state',
      'search',
      'limit',
      'page',
      'baseUrl',
      'credentialRef',
    ],
  },
];

/** Builds the metadata-only offline fallback manifest for one Storage/Triggers/Comms/DevOps kind. */
function storageTriggerCommsDevopsManifest(spec: StorageTriggerCommsDevopsKindSpec): GraphNodeManifest {
  const fallbackPort = (id: string, direction: 'input' | 'output', configurable = false): ManifestPort =>
    ({
      id,
      label: wrapperPortLabel(id),
      direction,
      schema: { type: 'any' },
      required: direction === 'input' && !configurable,
      handle: id,
      ...(configurable ? { configurable: true } : {}),
    }) as ManifestPort;
  return {
    kind: spec.kind,
    display: {
      name: spec.name,
      description: `${spec.name} node (${spec.category} family).`,
      category: spec.category,
      labels: [spec.category.toLowerCase()],
    },
    inputs: [
      ...spec.dataIn.map((id) => fallbackPort(id, 'input')),
      ...spec.configurable.map((id) => fallbackPort(id, 'input', true)),
    ],
    outputs: spec.outputs.map((id) => fallbackPort(id, 'output')),
    parameters: spec.parameters.map((id) => ({
      id,
      label: wrapperPortLabel(id),
      type: 'string',
      required: false,
    })) as GraphParameterDefinition[],
  } as GraphNodeManifest;
}

/** The offline Storage/Triggers/Comms/DevOps fallback manifests, keyed by kind. */
const STORAGE_TRIGGER_COMMS_DEVOPS_MANIFEST_BY_KIND = new Map(
  STORAGE_TRIGGER_COMMS_DEVOPS_LIVE_ONLY_KIND_SPECS.map((spec) => [spec.kind, storageTriggerCommsDevopsManifest(spec)])
);

/** Reads an offline Storage/Triggers/Comms/DevOps fallback by kind; a missing entry fails loudly. */
function storageTriggerCommsDevopsManifestOf(kind: string): GraphNodeManifest {
  const manifest = STORAGE_TRIGGER_COMMS_DEVOPS_MANIFEST_BY_KIND.get(kind);
  if (!manifest) {
    throw new Error(`Storybook Storage/Triggers/Comms/DevOps configuration story references unknown kind '${kind}'.`);
  }
  return manifest;
}

/** One compact offline fallback descriptor for an Agent kind (P3-08d contract shape). */
export interface AgentKindSpec {
  kind: string;
  name: string;
  category: 'Agent';
  dataIn: readonly string[];
  configurable: readonly string[];
  outputs: readonly string[];
  parameters: readonly string[];
  options?: Readonly<Record<string, readonly string[]>>;
}

/**
 * Offline fallback shape for the P3-08d Agent family (39 kinds).
 *
 * `core.agent` is published by the frozen `GraphNodeManifestSnapshot`; the P2
 * wrapper kinds `core.agent.memory`/`core.agent.memorySelector` already ship
 * with their own wrapper fallback (`WRAPPER_NODE_MANIFEST_SPECS`). The remaining
 * 36 kinds are live-catalogue only and need a metadata-only seed so their
 * configuration screen is reviewable when the backend is down. Port/parameter
 * ids mirror the compiled runtime manifests (`02-nodes-mastra-agent.md`). The
 * live `GET /graph/node-types` catalogue always wins when reachable; labels are
 * humanized ids and no live model credential is ever authored here.
 */
export const AGENT_LIVE_ONLY_KIND_SPECS: readonly AgentKindSpec[] = [
  {
    kind: 'core.agent.subAgent',
    name: 'Sub-agent',
    category: 'Agent',
    dataIn: [],
    configurable: [
      'name',
      'description',
      'instructions',
      'skillsFormat',
      'maxRetries',
      'modelAdapter',
      'structuredOutput',
      'agentOptions',
    ],
    outputs: ['resource'],
    parameters: [
      'name',
      'description',
      'instructions',
      'skillsFormat',
      'maxRetries',
      'modelAdapter',
      'structuredOutput',
      'agentOptions',
    ],
    options: { skillsFormat: ['markdown', 'xml'] },
  },
  {
    kind: 'core.agent.tool',
    name: 'Tool',
    category: 'Agent',
    dataIn: [],
    configurable: ['toolId', 'description'],
    outputs: ['resource'],
    parameters: ['toolId', 'description'],
  },
  {
    kind: 'core.agent.toolSelector',
    name: 'Tool selector',
    category: 'Agent',
    dataIn: ['decision'],
    configurable: ['tools'],
    outputs: ['selected', 'resource'],
    parameters: ['decision', 'tools'],
  },
  {
    kind: 'core.agent.hook',
    name: 'Tool hook',
    category: 'Agent',
    dataIn: ['value'],
    configurable: ['phase', 'toolName'],
    outputs: ['toolName', 'input', 'output', 'error', 'value'],
    parameters: ['phase', 'toolName', 'value'],
    options: { phase: ['before', 'after'] },
  },
  {
    kind: 'core.agent.toolDeny',
    name: 'Tool deny',
    category: 'Agent',
    dataIn: ['value'],
    configurable: ['replacement', 'reason'],
    outputs: ['proceed', 'value', 'denied', 'reason'],
    parameters: ['replacement', 'reason', 'value'],
  },
  {
    kind: 'core.agent.delegationHook',
    name: 'Delegation hook',
    category: 'Agent',
    dataIn: ['value'],
    configurable: ['phase', 'prompt', 'instructions', 'feedback', 'maxSteps'],
    outputs: ['fromAgentId', 'toAgentId', 'input', 'output', 'error', 'value'],
    parameters: ['phase', 'prompt', 'instructions', 'maxSteps', 'feedback', 'value'],
    options: { phase: ['start', 'complete'] },
  },
  {
    kind: 'core.agent.skill',
    name: 'Skill',
    category: 'Agent',
    dataIn: [],
    configurable: ['name', 'description', 'instructions'],
    outputs: ['resource'],
    parameters: ['name', 'description', 'instructions'],
  },
  {
    kind: 'core.agent.skillSelector',
    name: 'Skill selector',
    category: 'Agent',
    dataIn: ['decision'],
    configurable: ['skills'],
    outputs: ['selected', 'resource'],
    parameters: ['decision', 'skills'],
  },
  {
    kind: 'core.agent.sandbox',
    name: 'Sandbox',
    category: 'Agent',
    dataIn: [],
    configurable: ['workingDirectory', 'isolation', 'timeoutMs'],
    outputs: ['resource'],
    parameters: ['workingDirectory', 'isolation', 'timeoutMs'],
    options: { isolation: ['none', 'seatbelt', 'bwrap'] },
  },
  {
    kind: 'core.agent.scorer',
    name: 'Scorer',
    category: 'Agent',
    dataIn: [],
    configurable: ['scorerId', 'description', 'scorerType'],
    outputs: ['resource'],
    parameters: ['scorerId', 'description', 'scorerType'],
  },
  {
    kind: 'core.agent.scorerSelector',
    name: 'Scorer selector',
    category: 'Agent',
    dataIn: ['decision'],
    configurable: ['scorers'],
    outputs: ['selected', 'resource'],
    parameters: ['decision', 'scorers'],
  },
  {
    kind: 'core.agent.embedding',
    name: 'Embedding',
    category: 'Agent',
    dataIn: ['text'],
    configurable: ['modelAdapter', 'dimension', 'batchSize'],
    outputs: ['resource', 'vectors'],
    parameters: ['modelAdapter', 'dimension', 'batchSize', 'text'],
  },
  {
    kind: 'core.agent.vectorStore',
    name: 'Vector store',
    category: 'Agent',
    dataIn: ['documents'],
    configurable: [
      'provider',
      'storeId',
      'indexName',
      'credentialKey',
      'dimension',
      'topK',
      'metric',
      'embedding',
      'connection',
      'credentialRef',
    ],
    outputs: ['resource', 'inserted', 'documents'],
    parameters: [
      'provider',
      'storeId',
      'indexName',
      'dimension',
      'metric',
      'embedding',
      'connection',
      'credentialKey',
      'credentialRef',
      'documents',
      'ids',
      'query',
      'queryVector',
      'filter',
      'topK',
    ],
    options: {
      provider: [
        'graph',
        'memory',
        'libsql',
        'mongodb',
        'upstash',
        'redis',
        'pgvector',
        'age',
        'qdrant',
        'pinecone',
        'supabase',
        'chroma',
      ],
      metric: ['cosine', 'euclidean', 'dotproduct'],
    },
  },
  {
    kind: 'core.agent.retriever',
    name: 'Retriever',
    category: 'Agent',
    dataIn: ['store'],
    configurable: ['topK', 'indexName'],
    outputs: ['documents', 'resource'],
    parameters: ['store', 'query', 'queryVector', 'filter', 'topK', 'indexName'],
  },
  {
    kind: 'core.agent.chunking',
    name: 'Chunking',
    category: 'Agent',
    dataIn: ['text'],
    configurable: ['strategy', 'chunkSize', 'chunkOverlap', 'separator'],
    outputs: ['chunks', 'count'],
    parameters: ['text', 'documents', 'strategy', 'chunkSize', 'chunkOverlap', 'separator'],
    options: { strategy: ['markdown', 'recursive', 'character', 'token'] },
  },
  {
    kind: 'core.agent.rerank',
    name: 'Rerank',
    category: 'Agent',
    dataIn: ['documents'],
    configurable: ['modelAdapter', 'topN'],
    outputs: ['documents', 'resource'],
    parameters: ['documents', 'query', 'modelAdapter', 'topN'],
  },
  {
    kind: 'core.agent.chain.qa',
    name: 'Q&A chain',
    category: 'Agent',
    dataIn: ['query'],
    configurable: ['modelAdapter', 'promptTemplate', 'returnSourceDocuments'],
    outputs: ['text', 'sourceDocuments', 'resource'],
    parameters: ['query', 'context', 'modelAdapter', 'promptTemplate', 'returnSourceDocuments'],
  },
  {
    kind: 'core.agent.chain.basic',
    name: 'Basic LLM chain',
    category: 'Agent',
    dataIn: ['input'],
    configurable: ['modelAdapter', 'promptTemplate'],
    outputs: ['text', 'resource'],
    parameters: ['input', 'modelAdapter', 'promptTemplate'],
  },
  {
    kind: 'core.agent.chain.summarization',
    name: 'Summarization chain',
    category: 'Agent',
    dataIn: ['documents'],
    configurable: ['modelAdapter', 'strategy', 'instructions'],
    outputs: ['text', 'resource'],
    parameters: ['documents', 'modelAdapter', 'strategy', 'instructions'],
    options: { strategy: ['stuff', 'map_reduce', 'refine'] },
  },
  {
    kind: 'core.agent.structuredOutputParser',
    name: 'Structured output parser',
    category: 'Agent',
    dataIn: ['text'],
    configurable: ['structuredOutput', 'strict'],
    outputs: ['object', 'resource'],
    parameters: ['text', 'structuredOutput', 'strict'],
  },
  {
    kind: 'core.agent.informationExtractor',
    name: 'Information extractor',
    category: 'Agent',
    dataIn: ['text'],
    configurable: ['modelAdapter', 'structuredOutput', 'instructions'],
    outputs: ['data', 'resource'],
    parameters: ['text', 'modelAdapter', 'structuredOutput', 'instructions'],
  },
  {
    kind: 'core.agent.langchainCode',
    name: 'LangChain code',
    category: 'Agent',
    dataIn: ['input'],
    configurable: ['code', 'language', 'mode'],
    outputs: ['output', 'resource'],
    parameters: ['input', 'code', 'language', 'mode'],
    options: { language: ['javascript', 'typescript'], mode: ['runOnce', 'runAll'] },
  },
  {
    kind: 'core.agent.inputProcessor',
    name: 'Input processor',
    category: 'Agent',
    dataIn: [],
    configurable: ['processorType', 'options', 'modelAdapter'],
    outputs: ['resource'],
    parameters: ['processorType', 'options', 'modelAdapter'],
    options: {
      processorType: [
        'piiDetector',
        'promptInjectionDetector',
        'unicodeNormalizer',
        'languageDetector',
        'systemPromptScrubber',
        'tokenCostControl',
        'modelSelection',
      ],
    },
  },
  {
    kind: 'core.agent.outputProcessor',
    name: 'Output processor',
    category: 'Agent',
    dataIn: [],
    configurable: ['processorType', 'options'],
    outputs: ['resource'],
    parameters: ['processorType', 'options'],
    options: {
      processorType: [
        'regexFilter',
        'tokenLimiter',
        'toolCallFilter',
        'responseCache',
        'batchParts',
        'providerHistoryCompat',
        'cyberRefusalHandler',
        'prefillErrorHandler',
        'streamErrorRetry',
        'unsupportedFileHandler',
      ],
    },
  },
  {
    kind: 'core.agent.guardrail',
    name: 'Guardrail',
    category: 'Agent',
    dataIn: [],
    configurable: ['guardrailType', 'strategy', 'options', 'modelAdapter'],
    outputs: ['resource'],
    parameters: ['guardrailType', 'strategy', 'options', 'modelAdapter'],
    options: {
      guardrailType: ['moderation', 'piiDetector', 'promptInjectionDetector', 'regexFilter'],
      strategy: ['block', 'warn', 'filter', 'redact', 'rewrite'],
    },
  },
  {
    kind: 'core.agent.hitl',
    name: 'Human in the loop',
    category: 'Agent',
    dataIn: ['value'],
    configurable: ['message', 'prompt'],
    outputs: ['approved', 'rejected'],
    parameters: ['value', 'message', 'prompt', 'resumeSchema'],
  },
  {
    kind: 'core.agent.trigger.mcp',
    name: 'MCP Server Trigger',
    category: 'Agent',
    dataIn: [],
    configurable: [
      'serverId',
      'title',
      'instructions',
      'transport',
      'authMode',
      'authCredentialRef',
      'pendingCap',
      'pendingTimeoutMs',
    ],
    outputs: ['resource'],
    parameters: [
      'serverId',
      'title',
      'instructions',
      'transport',
      'authMode',
      'authCredentialRef',
      'pendingCap',
      'pendingTimeoutMs',
    ],
    options: { transport: ['http', 'stdio'], authMode: ['hmac', 'token'] },
  },
  {
    kind: 'core.agent.trigger.slack',
    name: 'Slack trigger',
    category: 'Agent',
    dataIn: [],
    configurable: [],
    outputs: ['message', 'sessionId', 'userId', 'threadId', 'resource'],
    parameters: [],
  },
  {
    kind: 'core.agent.trigger.discord',
    name: 'Discord trigger',
    category: 'Agent',
    dataIn: [],
    configurable: [],
    outputs: ['message', 'sessionId', 'userId', 'threadId', 'resource'],
    parameters: [],
  },
  {
    kind: 'core.agent.trigger.telegram',
    name: 'Telegram trigger',
    category: 'Agent',
    dataIn: [],
    configurable: [],
    outputs: ['message', 'sessionId', 'userId', 'threadId', 'resource'],
    parameters: [],
  },
  {
    kind: 'core.agent.trigger.teams',
    name: 'Teams trigger',
    category: 'Agent',
    dataIn: [],
    configurable: [],
    outputs: ['message', 'sessionId', 'userId', 'threadId', 'resource'],
    parameters: [],
  },
  {
    kind: 'core.agent.response.slack',
    name: 'Slack response',
    category: 'Agent',
    dataIn: ['response'],
    configurable: ['threadId'],
    outputs: ['resource'],
    parameters: ['response', 'threadId'],
  },
  {
    kind: 'core.agent.response.discord',
    name: 'Discord response',
    category: 'Agent',
    dataIn: ['response'],
    configurable: ['threadId'],
    outputs: ['resource'],
    parameters: ['response', 'threadId'],
  },
  {
    kind: 'core.agent.response.telegram',
    name: 'Telegram response',
    category: 'Agent',
    dataIn: ['response'],
    configurable: ['threadId'],
    outputs: ['resource'],
    parameters: ['response', 'threadId'],
  },
  {
    kind: 'core.agent.response.teams',
    name: 'Teams response',
    category: 'Agent',
    dataIn: ['response'],
    configurable: ['threadId'],
    outputs: ['resource'],
    parameters: ['response', 'threadId'],
  },
  {
    kind: 'core.agent.voice',
    name: 'Voice',
    category: 'Agent',
    dataIn: ['text'],
    configurable: ['speaker', 'speechModel', 'listeningModel'],
    outputs: ['resource', 'audio', 'transcript'],
    parameters: ['speaker', 'speechModel', 'listeningModel', 'text', 'audio'],
  },
];

/** Builds the metadata-only offline fallback manifest for one Agent live-only kind. */
function agentManifest(spec: AgentKindSpec): GraphNodeManifest {
  const fallbackPort = (
    id: string,
    direction: 'input' | 'output',
    configurable = false,
    options?: readonly string[]
  ): ManifestPort =>
    ({
      id,
      label: wrapperPortLabel(id),
      direction,
      schema: options ? { type: 'enum', values: [...options] } : { type: 'any' },
      required: direction === 'input' && !configurable,
      handle: id,
      ...(configurable ? { configurable: true } : {}),
    }) as ManifestPort;
  return {
    kind: spec.kind,
    display: {
      name: spec.name,
      description: `${spec.name} node (${spec.category} family).`,
      category: spec.category,
      labels: [spec.category.toLowerCase()],
    },
    inputs: [
      ...spec.dataIn.map((id) => fallbackPort(id, 'input')),
      ...spec.configurable.map((id) => fallbackPort(id, 'input', true, spec.options?.[id])),
    ],
    outputs: spec.outputs.map((id) => fallbackPort(id, 'output')),
    parameters: spec.parameters.map((id) => ({
      id,
      label: wrapperPortLabel(id),
      type: spec.options?.[id] ? 'options' : 'string',
      required: false,
      ...(spec.options?.[id]
        ? {
            options: spec.options[id].map((value) => ({
              value,
              label: value,
            })),
          }
        : {}),
    })) as GraphParameterDefinition[],
  } as GraphNodeManifest;
}

/** The offline Agent live-only fallback manifests, keyed by kind. */
const AGENT_LIVE_ONLY_MANIFEST_BY_KIND = new Map(
  AGENT_LIVE_ONLY_KIND_SPECS.map((spec) => [spec.kind, agentManifest(spec)])
);

/** Reads an offline Agent live-only fallback by kind; a missing entry fails loudly. */
function agentManifestOf(kind: string): GraphNodeManifest {
  const manifest = AGENT_LIVE_ONLY_MANIFEST_BY_KIND.get(kind);
  if (!manifest) {
    throw new Error(`Storybook Agent configuration story references unknown kind '${kind}'.`);
  }
  return manifest;
}

/** One compact offline fallback descriptor for a P4 port/connector kind (P4-15). */
export interface P4KindSpec {
  kind: string;
  name: string;
  category: 'Loop' | 'Flow Control' | 'IO' | 'Data' | 'Trigger' | 'DevOps' | 'Utility';
  dataIn: readonly string[];
  configurable: readonly string[];
  outputs: readonly string[];
  parameters: readonly string[];
  options?: Readonly<Record<string, readonly string[]>>;
}

/**
 * Offline fallback shape for the P4 port/connector kinds (P4-01..P4-05).
 *
 * These kinds are live-catalogue only: the frozen engine-neutral
 * `GraphNodeManifestSnapshot` predates P4, so each new kind needs a
 * metadata-only seed so its configuration screen and workflow story are
 * reviewable when the backend is down. Port/parameter ids and enum options
 * mirror the runtime manifests published by `GET /graph/node-types`; a live
 * catalogue always wins when reachable. Labels are humanized ids and no live
 * connection value or credential is ever authored here.
 *
 * P4-01 batches + stop-and-error, P4-03 compression + IMAP/RSS/iCal/file
 * triggers, P4-04 TOTP/SSH/local-Git, P4-05 structured debug. The P4-01 Wait
 * modes and P4-02 merge modes are enhancements to existing kinds and live in
 * {@link P4_ENHANCED_KIND_SPECS}.
 */
export const P4_LIVE_ONLY_KIND_SPECS: readonly P4KindSpec[] = [
  {
    kind: 'core.loop.batches',
    name: 'Split in Batches',
    category: 'Loop',
    dataIn: ['items', 'state'],
    configurable: ['batchSize'],
    outputs: ['done', 'results', 'completed', 'iterations', 'broken', 'state', 'batch'],
    parameters: ['maxIterations', 'condition', 'itemPort', 'resultPort', 'statePort', 'batchSize'],
  },
  {
    kind: 'core.flow.stopAndError',
    name: 'Stop and Error',
    category: 'Flow Control',
    dataIn: ['value'],
    configurable: ['message', 'errorType'],
    outputs: [],
    parameters: ['value', 'message', 'errorType'],
  },
  {
    kind: 'core.io.compression',
    name: 'Compression',
    category: 'IO',
    dataIn: ['value', 'files'],
    configurable: ['operation', 'format', 'fileName', 'entry', 'level', 'encoding'],
    outputs: ['result', 'fileName', 'mimeType', 'bytes', 'entries'],
    parameters: ['value', 'files', 'operation', 'format', 'fileName', 'entry', 'level', 'encoding'],
    options: {
      operation: ['compress', 'decompress', 'list'],
      format: ['auto', 'gzip', 'zip', 'tar', 'tgz'],
      encoding: ['auto', 'base64', 'utf8'],
    },
  },
  {
    kind: 'core.trigger.imap',
    name: 'IMAP trigger',
    category: 'Trigger',
    dataIn: ['value'],
    configurable: [
      'host',
      'port',
      'secure',
      'mailbox',
      'unseen',
      'since',
      'limit',
      'waitForNew',
      'timeoutMs',
      'pollIntervalMs',
    ],
    outputs: ['payload', 'message', 'uid', 'subject', 'from', 'date', 'text'],
    parameters: [
      'value',
      'host',
      'port',
      'secure',
      'mailbox',
      'unseen',
      'since',
      'limit',
      'waitForNew',
      'timeoutMs',
      'pollIntervalMs',
      'credentialRef',
    ],
  },
  {
    kind: 'core.trigger.rss',
    name: 'RSS trigger',
    category: 'Trigger',
    dataIn: ['value'],
    configurable: ['url', 'limit', 'since', 'timeoutMs'],
    outputs: ['payload', 'item', 'title', 'link', 'publishedAt', 'items', 'feed'],
    parameters: ['value', 'url', 'limit', 'since', 'timeoutMs'],
  },
  {
    kind: 'core.trigger.ical',
    name: 'iCalendar trigger',
    category: 'Trigger',
    dataIn: ['value'],
    configurable: ['url', 'since', 'lookaheadDays', 'limit', 'timeoutMs'],
    outputs: ['payload', 'event', 'summary', 'start', 'end', 'events', 'calendar'],
    parameters: ['value', 'url', 'since', 'lookaheadDays', 'limit', 'timeoutMs'],
  },
  {
    kind: 'core.trigger.file',
    name: 'File trigger',
    category: 'Trigger',
    dataIn: ['value'],
    configurable: ['paths', 'recursive', 'match', 'debounceMs', 'timeoutMs'],
    outputs: ['payload', 'event', 'path', 'absolutePath', 'size', 'modifiedAt'],
    parameters: ['value', 'paths', 'recursive', 'match', 'debounceMs', 'timeoutMs'],
  },
  {
    kind: 'core.devops.totp',
    name: 'TOTP',
    category: 'DevOps',
    dataIn: ['value'],
    configurable: [
      'operation',
      'digits',
      'period',
      'algorithm',
      'token',
      'window',
      'issuer',
      'account',
      'secretLength',
    ],
    outputs: ['result', 'token', 'valid', 'secret', 'otpauthUrl', 'period', 'remaining'],
    parameters: [
      'value',
      'operation',
      'digits',
      'period',
      'algorithm',
      'token',
      'window',
      'issuer',
      'account',
      'secretLength',
      'credentialRef',
    ],
    options: {
      operation: ['generate', 'verify', 'secret'],
      digits: ['6', '8'],
      algorithm: ['SHA1', 'SHA256', 'SHA512'],
    },
  },
  {
    kind: 'core.devops.ssh',
    name: 'SSH',
    category: 'DevOps',
    dataIn: ['value'],
    configurable: [
      'operation',
      'host',
      'port',
      'username',
      'command',
      'cwd',
      'timeoutMs',
      'maxOutputBytes',
      'env',
      'hostFingerprint',
    ],
    outputs: ['result', 'stdout', 'stderr', 'exitCode'],
    parameters: [
      'value',
      'operation',
      'host',
      'port',
      'username',
      'command',
      'cwd',
      'timeoutMs',
      'maxOutputBytes',
      'env',
      'hostFingerprint',
      'credentialRef',
    ],
    options: { operation: ['exec'] },
  },
  {
    kind: 'core.devops.git',
    name: 'Git',
    category: 'DevOps',
    dataIn: ['value'],
    configurable: [
      'operation',
      'directory',
      'url',
      'remote',
      'branch',
      'ref',
      'files',
      'message',
      'author',
      'allowEmpty',
      'setUpstream',
      'rebase',
      'create',
      'all',
      'limit',
      'initialBranch',
      'depth',
      'env',
    ],
    outputs: ['result', 'stdout', 'stderr', 'branch', 'changes', 'commits', 'commit'],
    parameters: [
      'value',
      'operation',
      'directory',
      'url',
      'remote',
      'branch',
      'ref',
      'files',
      'message',
      'author',
      'allowEmpty',
      'setUpstream',
      'rebase',
      'create',
      'all',
      'limit',
      'initialBranch',
      'depth',
      'env',
      'credentialRef',
    ],
    options: {
      operation: [
        'clone',
        'init',
        'status',
        'add',
        'commit',
        'pull',
        'push',
        'checkout',
        'branch',
        'log',
        'currentBranch',
        'remote',
      ],
    },
  },
  {
    kind: 'core.utility.debug',
    name: 'Debug',
    category: 'Utility',
    dataIn: ['value'],
    configurable: ['enabled', 'label', 'level', 'includeValue'],
    outputs: ['value', 'debug'],
    parameters: ['value', 'enabled', 'label', 'level', 'includeValue'],
    options: { level: ['debug', 'info', 'warn', 'error'] },
  },
];

/**
 * P4 configuration-surface enhancements to two existing kinds: the P4-01 Wait
 * `resumeOn` modes (`duration`/`date`/`webhook`) on `core.flow.delay` and the six
 * P4-02 merge modes on `core.data.merge` (OD9). The frozen offline snapshot
 * predates these options, so their configuration stories seed the P4 shape here
 * while the live catalogue still wins when reachable. These kinds remain in the
 * snapshot for the family-coverage gate; only their config story uses this seed.
 */
export const P4_ENHANCED_KIND_SPECS: readonly P4KindSpec[] = [
  {
    kind: 'core.data.merge',
    name: 'Merge',
    category: 'Data',
    dataIn: ['input', 'input2'],
    configurable: ['mode', 'combineBy', 'joinMode', 'joinField', 'clashHandling'],
    outputs: ['result'],
    parameters: ['input', 'input2', 'mode', 'combineBy', 'joinMode', 'joinField', 'clashHandling'],
    options: {
      mode: ['append', 'combine', 'mergeByKey', 'mergeByIndex', 'chooseBranch', 'multiplex'],
      combineBy: ['position', 'fields', 'all'],
      joinMode: ['inner', 'left', 'right', 'outer'],
      clashHandling: ['keepFirst', 'keepLast'],
    },
  },
  {
    kind: 'core.flow.delay',
    name: 'Wait',
    category: 'Utility',
    dataIn: ['value'],
    configurable: ['timeoutMs', 'resumeOn', 'resumeAt'],
    outputs: ['value'],
    parameters: ['value', 'timeoutMs', 'resumeOn', 'resumeAt'],
    options: { resumeOn: ['duration', 'date', 'webhook'] },
  },
];

/** Builds the metadata-only offline fallback manifest for one P4 port/connector kind. */
function p4Manifest(spec: P4KindSpec): GraphNodeManifest {
  const fallbackPort = (
    id: string,
    direction: 'input' | 'output',
    configurable = false,
    options?: readonly string[]
  ): ManifestPort =>
    ({
      id,
      label: wrapperPortLabel(id),
      direction,
      schema: options ? { type: 'enum', values: [...options] } : { type: 'any' },
      required: direction === 'input' && !configurable,
      handle: id,
      ...(configurable ? { configurable: true } : {}),
    }) as ManifestPort;
  return {
    kind: spec.kind,
    display: {
      name: spec.name,
      description: `${spec.name} node (${spec.category} family).`,
      category: spec.category,
      labels: [spec.category.toLowerCase()],
    },
    inputs: [
      ...spec.dataIn.map((id) => fallbackPort(id, 'input')),
      ...spec.configurable.map((id) => fallbackPort(id, 'input', true, spec.options?.[id])),
    ],
    outputs: spec.outputs.map((id) => fallbackPort(id, 'output')),
    parameters: spec.parameters.map((id) => ({
      id,
      label: wrapperPortLabel(id),
      type: spec.options?.[id] ? 'options' : 'string',
      required: false,
      ...(spec.options?.[id]
        ? {
            options: spec.options[id].map((value) => ({
              value,
              label: value,
            })),
          }
        : {}),
    })) as GraphParameterDefinition[],
  } as GraphNodeManifest;
}

/** The offline P4 live-only fallback manifests, keyed by kind. */
const P4_LIVE_ONLY_MANIFEST_BY_KIND = new Map(P4_LIVE_ONLY_KIND_SPECS.map((spec) => [spec.kind, p4Manifest(spec)]));

/** The offline P4 enhancement manifests for existing kinds, keyed by kind. */
const P4_ENHANCED_MANIFEST_BY_KIND = new Map(P4_ENHANCED_KIND_SPECS.map((spec) => [spec.kind, p4Manifest(spec)]));

/** Reads an offline P4 live-only fallback by kind; a missing entry fails loudly. */
function p4LiveOnlyManifestOf(kind: string): GraphNodeManifest {
  const manifest = P4_LIVE_ONLY_MANIFEST_BY_KIND.get(kind);
  if (!manifest) {
    throw new Error(`Storybook P4 configuration story references unknown kind '${kind}'.`);
  }
  return manifest;
}

/** Reads an offline P4 enhancement fallback by kind; a missing entry fails loudly. */
function p4EnhancedManifestOf(kind: string): GraphNodeManifest {
  const manifest = P4_ENHANCED_MANIFEST_BY_KIND.get(kind);
  if (!manifest) {
    throw new Error(`Storybook P4 config enhancement references unknown kind '${kind}'.`);
  }
  return manifest;
}

/** Reads an offline Boundary/Data/IO fallback by kind; a missing entry fails loudly. */
function boundaryDataIoManifestOf(kind: string): GraphNodeManifest {
  const manifest = BOUNDARY_DATA_IO_MANIFEST_BY_KIND.get(kind);
  if (!manifest) {
    throw new Error(`Storybook Boundary/Data/IO configuration story references unknown kind '${kind}'.`);
  }
  return manifest;
}

/**
 * Projects a canonical manifest port into the diagram node-face port shape the
 * edit modal renders.
 */
function portOf(port: ManifestPort): DemoPort {
  const schema = port.schema as { type?: string; name?: string } | undefined;
  return {
    property: port.id,
    name: port.id,
    label: port.label ?? port.id,
    direction: port.direction === 'output' ? PortDirection.OUTPUT : PortDirection.INPUT,
    type: (schema?.type ?? schema?.name ?? 'text') as DemoPort['type'],
    required: Boolean(port.required),
    hidden: Boolean((port as { hidden?: boolean }).hidden),
  } as DemoPort;
}

/** Builds the node-face data the edit modal expects from a manifest. */
function nodeDataOf(manifest: GraphNodeManifest): GraphDemoNodeData {
  return {
    title: manifest.display.name,
    description: manifest.display.description ?? '',
    kind: manifest.kind,
    category: manifest.display.category,
    labels: manifest.display.labels ?? [],
    ports: [...manifest.inputs, ...manifest.outputs].map(portOf),
    sourceClass: manifest.kind,
  };
}

/**
 * Keeps only the parameters that are not port-backed: port defaults are edited
 * through the port fields, not duplicated as configuration rows.
 */
function configParametersOf(manifest: GraphNodeManifest): GraphParameterDefinition[] {
  const portIds = new Set([...manifest.inputs, ...manifest.outputs].map((port) => port.id));
  return (manifest.parameters ?? []).filter((parameter) => !portIds.has(parameter.id));
}

/** The props the edit modal renders for a manifest. */
type ConfigArgs = {
  nodeTitle: string;
  nodeId: string;
  nodeData: GraphDemoNodeData;
  nodeInstance: GraphNodeInstance;
  parameterDefs: GraphParameterDefinition[];
};

/** Builds the edit-modal props for one manifest. */
function configArgs(manifest: GraphNodeManifest): ConfigArgs {
  const nodeInstance: GraphNodeInstance = {
    id: `${manifest.kind}-1`,
    kind: manifest.kind,
    parameters: {},
    inputBindings: {},
  } as GraphNodeInstance;
  return {
    nodeTitle: manifest.display.name,
    nodeId: nodeInstance.id,
    nodeData: nodeDataOf(manifest),
    nodeInstance,
    parameterDefs: configParametersOf(manifest),
  };
}

/**
 * Storybook loader: discovers the live kind manifest from the backend catalogue
 * and falls back to the bundled offline manifest when the backend is down or does
 * not publish the kind. This is what makes the configuration stories reflect the
 * live catalogue instead of a partial static snapshot.
 */
function liveManifestLoader(offline: GraphNodeManifest) {
  return async (): Promise<{ manifest: GraphNodeManifest }> => {
    const catalogue = await loadGraphNodeStoryCatalogue(storyBackendUrl());
    return {
      manifest: findGraphNodeManifest(catalogue.manifests, offline.kind) ?? offline,
    };
  };
}

/** Builds the story for one node kind, seeded offline and upgraded live via its loader. */
function configStory(offline: GraphNodeManifest): StoryObj<GraphNodeEditModalComponent> {
  const integration =
    EXTERNAL_INTEGRATION_KINDS[offline.kind] ??
    (offline.kind.startsWith('core.agent.') ? AGENT_MODEL_INTEGRATION : undefined);
  const wrapper = graphEngineNodeKindWrapperFeatureOf(offline.kind);
  return {
    name: offline.kind,
    args: configArgs(offline),
    loaders: [liveManifestLoader(offline)],
    render: (args, context) => {
      const loaded = (context.loaded as { manifest?: GraphNodeManifest } | undefined)?.manifest;
      return {
        component: GraphNodeEditModalComponent,
        props: { ...args, ...configArgs(loaded ?? offline) },
      };
    },
    parameters: {
      docs: {
        description: {
          story:
            `Configuration screen for \`${offline.kind}\` (${offline.display.name}). ` +
            `Editable configuration: ${
              configParametersOf(offline)
                .map((p) => `\`${p.id}\``)
                .join(', ') || 'declared input ports (literal/expression modes)'
            }.` +
            ` The manifest is read from the live backend catalogue when reachable ( \`?graphBackend=\`, default \`${DEFAULT_BACKEND_URL}\`), otherwise from the offline snapshot.` +
            (integration ? ` External integration: ${integration}` : ' Self-contained: no external service required.') +
            (wrapper
              ? ` Capability gate: \`${wrapper}\` — the editor hides/blocks this kind when the selected engine declares the wrapper NOT_SUPPORTED (fail-closed); an extension point or undeclared wrapper stays available. Declarative-first: every field is manifest-declared and settable through the document/builder APIs, with no story-only option.`
              : ''),
        },
      },
      ...(wrapper ? { wrapperCapability: wrapper } : {}),
    },
  };
}

const MANIFEST_BY_KIND = new Map(GRAPH_BUILT_IN_NODE_MANIFEST_SNAPSHOT.map((manifest) => [manifest.kind, manifest]));

/**
 * Reads a manifest by kind. The exports below cover every kind in the snapshot;
 * the lookup keeps the story declarations explicit and ordered by category.
 */
function manifestOf(kind: string): GraphNodeManifest {
  const manifest = MANIFEST_BY_KIND.get(kind);
  if (!manifest) {
    throw new Error(`Storybook node configuration story references unknown kind '${kind}'.`);
  }
  return manifest;
}

/** Reads an offline wrapper fallback by kind; a missing entry fails loudly. */
function wrapperManifestOf(kind: string): GraphNodeManifest {
  const manifest = WRAPPER_MANIFEST_BY_KIND.get(kind);
  if (!manifest) {
    throw new Error(`Storybook wrapper configuration story references unknown kind '${kind}'.`);
  }
  return manifest;
}

const component = getStoryMeta([GraphNodeEditModalComponent]);
const meta: Meta<GraphNodeEditModalComponent> = {
  title: 'Libraries/Diagrams/Node Configurations',
  component: GraphNodeEditModalComponent,
  ...component,
  // The P3-08a/P3-08b/P3-08c type/contract seeds are imported by the workflow
  // stories and the coverage test; they are data, not story exports.
  excludeStories: [
    'BOUNDARY_DATA_IO_KIND_SPECS',
    'FLOW_LOOPS_UTILITY_LIVE_ONLY_KIND_SPECS',
    'STORAGE_TRIGGER_COMMS_DEVOPS_LIVE_ONLY_KIND_SPECS',
    'AGENT_LIVE_ONLY_KIND_SPECS',
    'P4_LIVE_ONLY_KIND_SPECS',
    'P4_ENHANCED_KIND_SPECS',
  ],
  argTypes: {
    ...component.argTypes,
    nodeData: { control: false, table: { disable: true } },
    nodeInstance: { control: false, table: { disable: true } },
    parameterDefs: { control: false, table: { disable: true } },
  },
  parameters: {
    ...component.parameters,
    docs: {
      description: {
        component:
          'One story per functional built-in node kind (input/output boundary kinds excluded), ' +
          "showing the node edit modal with the kind's declared configuration fields. " +
          'External-integration nodes use placeholder connection values with simulated latency; ' +
          'no live credentials are used.',
      },
    },
  },
};
export default meta;

type Story = StoryObj<GraphNodeEditModalComponent>;

export const agent: Story = configStory(manifestOf('core.agent'));
export const flowBreak: Story = configStory(manifestOf('core.flow.break'));
export const flowDelay: Story = configStory(p4EnhancedManifestOf('core.flow.delay'));
export const flowErrorBoundary: Story = configStory(manifestOf('core.flow.errorBoundary'));
export const flowExecuteSubWorkflow: Story = configStory(flowLoopsUtilityManifestOf('core.flow.executeSubWorkflow'));
export const flowHumanApproval: Story = configStory(manifestOf('core.flow.humanApproval'));
export const flowIf: Story = configStory(manifestOf('core.flow.if'));
export const flowLog: Story = configStory(manifestOf('core.flow.log'));
export const flowSwitch: Story = configStory(manifestOf('core.flow.switch'));
export const loopForeach: Story = configStory(manifestOf('core.loop.foreach'));
export const loopUntil: Story = configStory(manifestOf('core.loop.until'));
export const loopWhile: Story = configStory(manifestOf('core.loop.while'));
export const triggerChat: Story = configStory(manifestOf('core.trigger.chat'));
export const triggerEvent: Story = configStory(manifestOf('core.trigger.event'));
export const triggerForm: Story = configStory(manifestOf('core.trigger.form'));
export const triggerManual: Story = configStory(manifestOf('core.trigger.manual'));
export const triggerSchedule: Story = configStory(manifestOf('core.trigger.schedule'));
export const triggerWebhook: Story = configStory(manifestOf('core.trigger.webhook'));
export const utilityCode: Story = configStory(manifestOf('core.utility.code'));
export const utilityLog: Story = configStory(manifestOf('core.utility.log'));
export const utilityMap: Story = configStory(manifestOf('core.utility.map'));

// P2 wrapper kinds (live-catalogue only; offline fallback defined above).
export const agentWorkspace: Story = configStory(wrapperManifestOf('core.agent.workspace'));
export const agentMemory: Story = configStory(wrapperManifestOf('core.agent.memory'));
export const agentMemorySelector: Story = configStory(wrapperManifestOf('core.agent.memorySelector'));
export const agentKnowledge: Story = configStory(wrapperManifestOf('core.agent.knowledge'));
export const agentA2a: Story = configStory(wrapperManifestOf('core.agent.a2a'));
export const ioBrowser: Story = configStory(wrapperManifestOf('core.io.browser'));

// P3-08a Boundary/Data/IO family (P3-02 contract shape; live catalogue wins offline).
export const boundaryOutput: Story = configStory(boundaryDataIoManifestOf('result'));
export const boundaryInput: Story = configStory(boundaryDataIoManifestOf('value'));
export const dataAggregate: Story = configStory(boundaryDataIoManifestOf('core.data.aggregate'));
export const dataCompareDatasets: Story = configStory(boundaryDataIoManifestOf('core.data.compareDatasets'));
export const dataDataTable: Story = configStory(boundaryDataIoManifestOf('core.data.dataTable'));
export const dataDateTime: Story = configStory(boundaryDataIoManifestOf('core.data.dateTime'));
export const dataFilter: Story = configStory(boundaryDataIoManifestOf('core.data.filter'));
export const dataItemLists: Story = configStory(boundaryDataIoManifestOf('core.data.itemLists'));
export const dataLimit: Story = configStory(boundaryDataIoManifestOf('core.data.limit'));
export const dataMerge: Story = configStory(p4EnhancedManifestOf('core.data.merge'));
export const dataRemoveDuplicates: Story = configStory(boundaryDataIoManifestOf('core.data.removeDuplicates'));
export const dataRenameKeys: Story = configStory(boundaryDataIoManifestOf('core.data.renameKeys'));
export const dataSet: Story = configStory(boundaryDataIoManifestOf('core.data.set'));
export const dataSort: Story = configStory(boundaryDataIoManifestOf('core.data.sort'));
export const dataSplitOut: Story = configStory(boundaryDataIoManifestOf('core.data.splitOut'));
export const dataSummarize: Story = configStory(boundaryDataIoManifestOf('core.data.summarize'));
export const ioAirtable: Story = configStory(boundaryDataIoManifestOf('core.io.airtable'));
export const ioConfluence: Story = configStory(boundaryDataIoManifestOf('core.io.confluence'));
export const ioConvertToFile: Story = configStory(boundaryDataIoManifestOf('core.io.convertToFile'));
export const ioExtractFromFile: Story = configStory(boundaryDataIoManifestOf('core.io.extractFromFile'));
export const ioGoogleCalendar: Story = configStory(boundaryDataIoManifestOf('core.io.googleCalendar'));
export const ioGoogleDocs: Story = configStory(boundaryDataIoManifestOf('core.io.googleDocs'));
export const ioGoogleSheets: Story = configStory(boundaryDataIoManifestOf('core.io.googleSheets'));
export const ioGraphql: Story = configStory(boundaryDataIoManifestOf('core.io.graphql'));
export const ioHtml: Story = configStory(boundaryDataIoManifestOf('core.io.html'));
export const ioHtmlExtract: Story = configStory(boundaryDataIoManifestOf('core.io.htmlExtract'));
export const ioHttpRequest: Story = configStory(boundaryDataIoManifestOf('core.io.httpRequest'));
export const ioJira: Story = configStory(boundaryDataIoManifestOf('core.io.jira'));
export const ioMarkdown: Story = configStory(boundaryDataIoManifestOf('core.io.markdown'));
export const ioMicrosoftExcel: Story = configStory(boundaryDataIoManifestOf('core.io.microsoftExcel'));
export const ioMicrosoftSharePoint: Story = configStory(boundaryDataIoManifestOf('core.io.microsoftSharePoint'));
export const ioReadBinaryFile: Story = configStory(boundaryDataIoManifestOf('core.io.readBinaryFile'));
export const ioReadBinaryFiles: Story = configStory(boundaryDataIoManifestOf('core.io.readBinaryFiles'));
export const ioReadPDF: Story = configStory(boundaryDataIoManifestOf('core.io.readPDF'));
export const ioReadWriteFile: Story = configStory(boundaryDataIoManifestOf('core.io.readWriteFile'));
export const ioRespondToWebhook: Story = configStory(boundaryDataIoManifestOf('core.io.respondToWebhook'));
export const ioSpreadsheetFile: Story = configStory(boundaryDataIoManifestOf('core.io.spreadsheetFile'));
export const ioWriteBinaryFile: Story = configStory(boundaryDataIoManifestOf('core.io.writeBinaryFile'));
export const ioXml: Story = configStory(boundaryDataIoManifestOf('core.io.xml'));

// P3-08c Storage/Triggers/Comms/DevOps family (live catalogue wins offline).
export const storagePostgres: Story = configStory(storageTriggerCommsDevopsManifestOf('core.storage.postgres'));
export const storageMySql: Story = configStory(storageTriggerCommsDevopsManifestOf('core.storage.mySql'));
export const storageMicrosoftSql: Story = configStory(storageTriggerCommsDevopsManifestOf('core.storage.microsoftSql'));
export const storageRedis: Story = configStory(storageTriggerCommsDevopsManifestOf('core.storage.redis'));
export const storageRabbitmq: Story = configStory(storageTriggerCommsDevopsManifestOf('core.storage.rabbitmq'));
export const storageS3: Story = configStory(storageTriggerCommsDevopsManifestOf('core.storage.s3'));
export const storageAwsS3: Story = configStory(storageTriggerCommsDevopsManifestOf('core.storage.awsS3'));
export const storageGoogleCloudStorage: Story = configStory(
  storageTriggerCommsDevopsManifestOf('core.storage.googleCloudStorage')
);
export const storageAzureStorage: Story = configStory(storageTriggerCommsDevopsManifestOf('core.storage.azureStorage'));
export const triggerExecuteWorkflow: Story = configStory(
  storageTriggerCommsDevopsManifestOf('core.trigger.executeWorkflow')
);
export const triggerError: Story = configStory(storageTriggerCommsDevopsManifestOf('core.trigger.error'));
export const triggerWorkflow: Story = configStory(storageTriggerCommsDevopsManifestOf('core.trigger.workflow'));
export const triggerRabbitmq: Story = configStory(storageTriggerCommsDevopsManifestOf('core.trigger.rabbitmq'));
export const triggerRedis: Story = configStory(storageTriggerCommsDevopsManifestOf('core.trigger.redis'));
export const triggerSse: Story = configStory(storageTriggerCommsDevopsManifestOf('core.trigger.sse'));
export const triggerPostgres: Story = configStory(storageTriggerCommsDevopsManifestOf('core.trigger.postgres'));
export const commsSlack: Story = configStory(storageTriggerCommsDevopsManifestOf('core.comms.slack'));
export const commsTelegram: Story = configStory(storageTriggerCommsDevopsManifestOf('core.comms.telegram'));
export const commsTeams: Story = configStory(storageTriggerCommsDevopsManifestOf('core.comms.teams'));
export const commsGmail: Story = configStory(storageTriggerCommsDevopsManifestOf('core.comms.gmail'));
export const commsEmailSend: Story = configStory(storageTriggerCommsDevopsManifestOf('core.comms.emailSend'));
export const commsDiscord: Story = configStory(storageTriggerCommsDevopsManifestOf('core.comms.discord'));
export const commsWhatsApp: Story = configStory(storageTriggerCommsDevopsManifestOf('core.comms.whatsApp'));
export const commsMicrosoftOutlook: Story = configStory(
  storageTriggerCommsDevopsManifestOf('core.comms.microsoftOutlook')
);
export const devopsCrypto: Story = configStory(storageTriggerCommsDevopsManifestOf('core.devops.crypto'));
export const devopsJwt: Story = configStory(storageTriggerCommsDevopsManifestOf('core.devops.jwt'));
export const devopsExecuteCommand: Story = configStory(
  storageTriggerCommsDevopsManifestOf('core.devops.executeCommand')
);
export const devopsFtp: Story = configStory(storageTriggerCommsDevopsManifestOf('core.devops.ftp'));
export const devopsGithub: Story = configStory(storageTriggerCommsDevopsManifestOf('core.devops.github'));
export const devopsGitlab: Story = configStory(storageTriggerCommsDevopsManifestOf('core.devops.gitlab'));

// P3-08d Agent family (live catalogue wins offline; core.agent is in the snapshot,
// memory/memorySelector ship as P2 wrapper fallbacks).
export const agentSubAgent: Story = configStory(agentManifestOf('core.agent.subAgent'));
export const agentTool: Story = configStory(agentManifestOf('core.agent.tool'));
export const agentToolSelector: Story = configStory(agentManifestOf('core.agent.toolSelector'));
export const agentHook: Story = configStory(agentManifestOf('core.agent.hook'));
export const agentToolDeny: Story = configStory(agentManifestOf('core.agent.toolDeny'));
export const agentDelegationHook: Story = configStory(agentManifestOf('core.agent.delegationHook'));
export const agentSkill: Story = configStory(agentManifestOf('core.agent.skill'));
export const agentSkillSelector: Story = configStory(agentManifestOf('core.agent.skillSelector'));
export const agentSandbox: Story = configStory(agentManifestOf('core.agent.sandbox'));
export const agentScorer: Story = configStory(agentManifestOf('core.agent.scorer'));
export const agentScorerSelector: Story = configStory(agentManifestOf('core.agent.scorerSelector'));
export const agentEmbedding: Story = configStory(agentManifestOf('core.agent.embedding'));
export const agentVectorStore: Story = configStory(agentManifestOf('core.agent.vectorStore'));
export const agentRetriever: Story = configStory(agentManifestOf('core.agent.retriever'));
export const agentChunking: Story = configStory(agentManifestOf('core.agent.chunking'));
export const agentRerank: Story = configStory(agentManifestOf('core.agent.rerank'));
export const agentChainQa: Story = configStory(agentManifestOf('core.agent.chain.qa'));
export const agentChainBasic: Story = configStory(agentManifestOf('core.agent.chain.basic'));
export const agentChainSummarization: Story = configStory(agentManifestOf('core.agent.chain.summarization'));
export const agentStructuredOutputParser: Story = configStory(agentManifestOf('core.agent.structuredOutputParser'));
export const agentInformationExtractor: Story = configStory(agentManifestOf('core.agent.informationExtractor'));
export const agentLangchainCode: Story = configStory(agentManifestOf('core.agent.langchainCode'));
export const agentInputProcessor: Story = configStory(agentManifestOf('core.agent.inputProcessor'));
export const agentOutputProcessor: Story = configStory(agentManifestOf('core.agent.outputProcessor'));
export const agentGuardrail: Story = configStory(agentManifestOf('core.agent.guardrail'));
export const agentHitl: Story = configStory(agentManifestOf('core.agent.hitl'));
export const agentTriggerMcp: Story = configStory(agentManifestOf('core.agent.trigger.mcp'));
export const agentTriggerSlack: Story = configStory(agentManifestOf('core.agent.trigger.slack'));
export const agentTriggerDiscord: Story = configStory(agentManifestOf('core.agent.trigger.discord'));
export const agentTriggerTelegram: Story = configStory(agentManifestOf('core.agent.trigger.telegram'));
export const agentTriggerTeams: Story = configStory(agentManifestOf('core.agent.trigger.teams'));
export const agentResponseSlack: Story = configStory(agentManifestOf('core.agent.response.slack'));
export const agentResponseDiscord: Story = configStory(agentManifestOf('core.agent.response.discord'));
export const agentResponseTelegram: Story = configStory(agentManifestOf('core.agent.response.telegram'));
export const agentResponseTeams: Story = configStory(agentManifestOf('core.agent.response.teams'));
export const agentVoice: Story = configStory(agentManifestOf('core.agent.voice'));

// P4-15 port/connector kinds (P4-01..P4-05; live catalogue wins offline).
export const loopBatches: Story = configStory(p4LiveOnlyManifestOf('core.loop.batches'));
export const flowStopAndError: Story = configStory(p4LiveOnlyManifestOf('core.flow.stopAndError'));
export const ioCompression: Story = configStory(p4LiveOnlyManifestOf('core.io.compression'));
export const triggerImap: Story = configStory(p4LiveOnlyManifestOf('core.trigger.imap'));
export const triggerRss: Story = configStory(p4LiveOnlyManifestOf('core.trigger.rss'));
export const triggerIcal: Story = configStory(p4LiveOnlyManifestOf('core.trigger.ical'));
export const triggerFile: Story = configStory(p4LiveOnlyManifestOf('core.trigger.file'));
export const devopsTotp: Story = configStory(p4LiveOnlyManifestOf('core.devops.totp'));
export const devopsSsh: Story = configStory(p4LiveOnlyManifestOf('core.devops.ssh'));
export const devopsGit: Story = configStory(p4LiveOnlyManifestOf('core.devops.git'));
export const utilityDebug: Story = configStory(p4LiveOnlyManifestOf('core.utility.debug'));
