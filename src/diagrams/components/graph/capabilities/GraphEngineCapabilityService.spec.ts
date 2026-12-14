/**
 * @module for-angular/graph/capabilities/GraphEngineCapabilityService.spec
 * @summary SAA-219 — capability service load/query contract.
 * @description Proves the service projects the manifest source into the store and
 * the derived affordances the toolbar/picker consume:
 *
 * - `load` fetches once and caches, `refresh` always re-fetches;
 * - `canBrowseWorkflows`/`canLookupWorkflow` follow the selected engine's
 *   verdicts, and the labels/chips project the manifest;
 * - `listWorkflows` never throws: it returns `[]` on unsupported engines, on the
 *   `GraphEngineWorkflowCatalogUnsupportedError`, and on any other failure
 *   (landing `degraded`); `getWorkflow` returns `undefined` on failure;
 * - a backend outage surfaces `GraphEngineCapabilityUnavailableError` and lands the
 *   store `failed` with `backend-down`.
 */
import { TestBed } from '@angular/core/testing';
import { SerializationError } from '@decaf-ts/db-decorators';
import type { GraphWorkflowDocument } from '@decaf-ts/as-graph/shared';

import {
  GraphEngineCapabilityUnavailableError,
  GraphEngineWorkflowCatalogUnsupportedError,
  type GraphEngineCapabilitySource,
} from './GraphEngineCapabilityApi';
import {
  GraphEngineCapabilityService,
  GRAPH_ENGINE_CAPABILITY_SOURCE,
} from './GraphEngineCapabilityService';
import { GraphEngineCapabilityStore } from './GraphEngineCapabilityStore';
import type {
  GraphEngineCapabilityManifest,
  GraphEngineDescriptor,
  GraphEngineFeature,
  GraphEngineWorkflowSummary,
} from './GraphEngineCapability';
import type { GraphEngineWrapperFeature } from './GraphEngineCapabilityGates';

/** Builds an engine descriptor with the given capability rows. */
function engine(
  engineId: string,
  capabilities: GraphEngineFeature[],
): GraphEngineDescriptor {
  return {
    engineId,
    displayName: `Engine ${engineId}`,
    local: true,
    pinnedEngineVersion: '1.0.0',
    capabilities,
  };
}

/** A manifest whose default engine supports workflow listing and lookup. */
function manifest(): GraphEngineCapabilityManifest {
  return {
    engines: [
      engine('engine-a', [
        { feature: 'workflowList', verdict: 'SUPPORTED' },
        { feature: 'workflowLookup', verdict: 'SUPPORTED' },
      ]),
      engine('engine-b', [
        { feature: 'workflowList', verdict: 'NOT_SUPPORTED' },
      ]),
    ],
    defaultEngineId: 'engine-a',
  };
}

/** Builds a workflow summary. */
function workflow(workflowId: string): GraphEngineWorkflowSummary {
  return { workflowId, name: workflowId };
}

/** Builds a workflow document. */
function document(workflowId: string): GraphWorkflowDocument {
  return {
    id: workflowId,
    name: workflowId,
    inputs: [],
    outputs: [],
    nodes: [],
    edges: [],
  } as GraphWorkflowDocument;
}

/** Builds the service with an optional fake source. */
function buildService(source?: Partial<GraphEngineCapabilitySource>): {
  service: GraphEngineCapabilityService;
  store: GraphEngineCapabilityStore;
} {
  const providers: unknown[] = [
    GraphEngineCapabilityService,
    GraphEngineCapabilityStore,
  ];
  if (source) {
    providers.push({ provide: GRAPH_ENGINE_CAPABILITY_SOURCE, useValue: source });
  }
  TestBed.configureTestingModule({ providers });
  return {
    service: TestBed.inject(GraphEngineCapabilityService),
    store: TestBed.inject(GraphEngineCapabilityStore),
  };
}

/** A fake source with every method stubbed. */
function fakeSource(
  overrides: Partial<GraphEngineCapabilitySource> = {},
): GraphEngineCapabilitySource {
  return {
    fetchManifest: jest.fn(async () => manifest()),
    fetchEngine: jest.fn(async () => undefined),
    listWorkflows: jest.fn(async () => []),
    getWorkflow: jest.fn(async () => undefined),
    ...overrides,
  };
}

describe('GraphEngineCapabilityService — load/refresh', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('loads the manifest once and caches it', async () => {
    const source = fakeSource();
    const { service, store } = buildService(source);

    await service.load();
    await service.load();

    expect(source.fetchManifest).toHaveBeenCalledTimes(1);
    expect(store.signals.status()).toBe('ready');
    expect(service.engines().map((item) => item.engineId)).toEqual([
      'engine-a',
      'engine-b',
    ]);
  });

  it('re-fetches on refresh', async () => {
    const source = fakeSource();
    const { service, store } = buildService(source);

    await service.load();
    await service.refresh();

    expect(source.fetchManifest).toHaveBeenCalledTimes(2);
    expect(store.signals.status()).toBe('ready');
  });

  it('lands failed + backend-down and rejects when the source is offline', async () => {
    const source = fakeSource({
      fetchManifest: jest.fn(async () => {
        throw new GraphEngineCapabilityUnavailableError('graph/engines');
      }),
    });
    const { service, store } = buildService(source);

    await expect(service.load()).rejects.toBeInstanceOf(
      GraphEngineCapabilityUnavailableError,
    );

    expect(store.signals.status()).toBe('failed');
    expect(store.signals.failure()).toMatchObject({ kind: 'backend-down' });
  });

  it('lands failed + malformed-response when the manifest is out of contract', async () => {
    const source = fakeSource({
      fetchManifest: jest.fn(async () => {
        throw new SerializationError('manifest is out of contract');
      }),
    });
    const { service, store } = buildService(source);

    await expect(service.refresh()).rejects.toBeInstanceOf(SerializationError);

    expect(store.signals.status()).toBe('failed');
    expect(store.signals.failure()).toMatchObject({
      kind: 'malformed-response',
    });
  });

  it('lands failed + backend-down and rejects when no source is provided', async () => {
    const { service, store } = buildService();

    await expect(service.load()).rejects.toBeInstanceOf(
      GraphEngineCapabilityUnavailableError,
    );

    expect(store.signals.status()).toBe('failed');
    expect(store.signals.failure()).toMatchObject({ kind: 'backend-down' });
    expect(service.canBrowseWorkflows()).toBe(false);
  });
});

describe('GraphEngineCapabilityService — affordances', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('follows the selected engine workflowList verdict', async () => {
    const { service, store } = buildService(fakeSource());
    await service.load();

    expect(service.canBrowseWorkflows()).toBe(true);

    service.selectEngine('engine-b');

    expect(store.signals.selectedEngineId()).toBe('engine-b');
    expect(service.canBrowseWorkflows()).toBe(false);
  });

  it('follows the selected engine workflowLookup verdict', async () => {
    const { service } = buildService(fakeSource());
    await service.load();

    expect(service.canLookupWorkflow()).toBe(true);

    service.selectEngine('engine-b');

    expect(service.canLookupWorkflow()).toBe(false);
  });

  it('projects the engine label and only the SUPPORTED capability chips', async () => {
    const { service } = buildService(
      fakeSource({
        fetchManifest: jest.fn(async () => ({
          engines: [
            engine('engine-a', [
              { feature: 'workflowList', verdict: 'SUPPORTED' },
              { feature: 'workflowLookup', verdict: 'NOT_SUPPORTED' },
              { feature: 'experimental', verdict: 'EXTENSION_POINT' },
            ]),
          ],
          defaultEngineId: 'engine-a',
        })),
      }),
    );
    await service.load();

    expect(service.engineLabel()).toBe('Engine engine-a');
    expect(service.capabilityChips()).toEqual(['workflowList']);
    expect(service.supports('workflowList')).toBe(true);
    expect(service.supports('workflowLookup')).toBe(false);
  });

  it('reports an empty label before a manifest lands', () => {
    const { service } = buildService(fakeSource());

    expect(service.engineLabel()).toBe('');
    expect(service.canBrowseWorkflows()).toBe(false);
    expect(service.canSelectEngine()).toBe(false);
  });
});

describe('GraphEngineCapabilityService — workflow catalog', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('lists the selected engine workflows and caches them', async () => {
    const source = fakeSource({
      listWorkflows: jest.fn(async () => [workflow('wf-1'), workflow('wf-2')]),
    });
    const { service, store } = buildService(source);
    await service.load();

    const workflows = await service.listWorkflows();

    expect(workflows.map((item) => item.workflowId)).toEqual(['wf-1', 'wf-2']);
    expect(store.signals.workflows().map((item) => item.workflowId)).toEqual([
      'wf-1',
      'wf-2',
    ]);
    expect(source.listWorkflows).toHaveBeenCalledWith('engine-a');
  });

  it('lists an explicit engine workflows', async () => {
    const source = fakeSource({
      listWorkflows: jest.fn(async () => [workflow('wf-b')]),
    });
    const { service } = buildService(source);
    await service.load();

    const workflows = await service.listWorkflows('engine-a');

    expect(workflows.map((item) => item.workflowId)).toEqual(['wf-b']);
    expect(source.listWorkflows).toHaveBeenCalledWith('engine-a');
  });

  it('returns [] without calling the source when the selected engine cannot browse', async () => {
    const source = fakeSource({
      listWorkflows: jest.fn(async () => [workflow('wf-1')]),
    });
    const { service, store } = buildService(source);
    await service.load();
    service.selectEngine('engine-b');

    const workflows = await service.listWorkflows();

    expect(workflows).toEqual([]);
    expect(source.listWorkflows).not.toHaveBeenCalled();
    expect(store.signals.workflows()).toEqual([]);
  });

  it('returns [] and never throws when the catalog is unsupported', async () => {
    const source = fakeSource({
      listWorkflows: jest.fn(async () => {
        throw new GraphEngineWorkflowCatalogUnsupportedError('engine-a', 'list');
      }),
    });
    const { service, store } = buildService(source);
    await service.load();

    await expect(service.listWorkflows()).resolves.toEqual([]);

    expect(store.signals.workflows()).toEqual([]);
    expect(store.signals.status()).toBe('ready');
  });

  it('returns [] and lands degraded on any other catalog failure', async () => {
    const source = fakeSource({
      listWorkflows: jest.fn(async () => {
        throw new SerializationError('workflow list is out of contract');
      }),
    });
    const { service, store } = buildService(source);
    await service.load();

    await expect(service.listWorkflows()).resolves.toEqual([]);

    expect(store.signals.workflows()).toEqual([]);
    expect(store.signals.status()).toBe('degraded');
    expect(store.signals.failure()).toMatchObject({
      kind: 'malformed-response',
    });
  });

  it('resolves a workflow document by id', async () => {
    const source = fakeSource({
      getWorkflow: jest.fn(async () => document('wf-1')),
    });
    const { service } = buildService(source);
    await service.load();

    const resolved = await service.getWorkflow('engine-a', 'wf-1');

    expect(resolved?.id).toBe('wf-1');
    expect(source.getWorkflow).toHaveBeenCalledWith('engine-a', 'wf-1');
  });

  it('returns undefined when the workflow cannot be found', async () => {
    const source = fakeSource({
      getWorkflow: jest.fn(async () => undefined),
    });
    const { service } = buildService(source);
    await service.load();

    await expect(service.getWorkflow('engine-a', 'missing')).resolves.toBeUndefined();
  });

  it('returns undefined without calling the source for a missing engine or workflow id', async () => {
    const source = fakeSource();
    const { service } = buildService(source);
    await service.load();

    await expect(service.getWorkflow('', 'wf-1')).resolves.toBeUndefined();
    await expect(service.getWorkflow('engine-a', '')).resolves.toBeUndefined();
    expect(source.getWorkflow).not.toHaveBeenCalled();
  });

  it('returns undefined and lands degraded when a lookup fails', async () => {
    const source = fakeSource({
      getWorkflow: jest.fn(async () => {
        throw new SerializationError('workflow is out of contract');
      }),
    });
    const { service, store } = buildService(source);
    await service.load();

    await expect(
      service.getWorkflow('engine-a', 'wf-1'),
    ).resolves.toBeUndefined();

    expect(store.signals.status()).toBe('degraded');
  });

  it('returns undefined without degrading when a lookup is unsupported', async () => {
    const source = fakeSource({
      getWorkflow: jest.fn(async () => {
        throw new GraphEngineWorkflowCatalogUnsupportedError('engine-a', 'lookup');
      }),
    });
    const { service, store } = buildService(source);
    await service.load();

    await expect(
      service.getWorkflow('engine-a', 'wf-1'),
    ).resolves.toBeUndefined();

    expect(store.signals.status()).toBe('ready');
    expect(store.signals.failure()).toBeNull();
  });
});

/** A manifest whose default engine explicitly refuses every authoring/run action. */
function gatedManifest(): GraphEngineCapabilityManifest {
  return {
    engines: [
      engine('gate-engine', [
        { feature: 'workflowList', verdict: 'SUPPORTED' },
        { feature: 'workflowLookup', verdict: 'NOT_SUPPORTED' },
        { feature: 'workflowCreate', verdict: 'NOT_SUPPORTED' },
        { feature: 'workflowUpdate', verdict: 'NOT_SUPPORTED' },
        { feature: 'workflowDelete', verdict: 'NOT_SUPPORTED' },
        { feature: 'workflowRun', verdict: 'NOT_SUPPORTED' },
        { feature: 'runEventStream', verdict: 'NOT_SUPPORTED' },
        { feature: 'workflowResume', verdict: 'NOT_SUPPORTED' },
      ]),
      engine('bare-engine', []),
    ],
    defaultEngineId: 'gate-engine',
  };
}

/** Builds the service against the all-refusing manifest. */
function buildGatedService(): GraphEngineCapabilityService {
  return buildService(
    fakeSource({ fetchManifest: jest.fn(async () => gatedManifest()) }),
  ).service;
}

describe('GraphEngineCapabilityService — SAA-707 action gates', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('blocks every can*Workflow gate the selected engine explicitly refuses', async () => {
    const service = buildGatedService();
    await service.load();

    expect(service.canBrowseWorkflows()).toBe(true);
    expect(service.canLookupWorkflow()).toBe(false);
    expect(service.canCreateWorkflow()).toBe(false);
    expect(service.canUpdateWorkflow()).toBe(false);
    expect(service.canDeleteWorkflow()).toBe(false);
    expect(service.canRunWorkflow()).toBe(false);
    expect(service.canStreamRunEvents()).toBe(false);
    expect(service.canResumeWorkflow()).toBe(false);
  });

  it('default-allows an undeclared action so an unlisted feature never disables a control', async () => {
    const service = buildGatedService();
    await service.load();
    service.selectEngine('bare-engine');

    expect(service.canCreateWorkflow()).toBe(true);
    expect(service.canUpdateWorkflow()).toBe(true);
    expect(service.canDeleteWorkflow()).toBe(true);
    expect(service.canRunWorkflow()).toBe(true);
    expect(service.canStreamRunEvents()).toBe(true);
    expect(service.canResumeWorkflow()).toBe(true);
    expect(service.supports('workflowRun')).toBe(true);
  });

  it('projects actionGates consistently with the individual gates', async () => {
    const service = buildGatedService();
    await service.load();

    const gates = service.actionGates();
    expect(gates).toEqual({
      browseWorkflows: service.canBrowseWorkflows(),
      lookupWorkflow: service.canLookupWorkflow(),
      createWorkflow: service.canCreateWorkflow(),
      updateWorkflow: service.canUpdateWorkflow(),
      deleteWorkflow: service.canDeleteWorkflow(),
      runWorkflow: service.canRunWorkflow(),
      streamRunEvents: service.canStreamRunEvents(),
      resumeWorkflow: service.canResumeWorkflow(),
      pinNodes: service.canPinNodes(),
      testStep: service.canTestStep(),
      useCredentialProviders: service.canUseCredentialProviders(),
      persistWorkflow: service.canPersistWorkflow(),
    });
    expect(gates.runWorkflow).toBe(false);
    expect(gates.browseWorkflows).toBe(true);
  });

  it('resolves featureVerdict without collapsing it to a boolean', async () => {
    const service = buildGatedService();
    await service.load();

    expect(service.featureVerdict('workflowRun')).toBe('NOT_SUPPORTED');
    expect(service.featureVerdict('workflowList')).toBe('SUPPORTED');
    expect(service.featureVerdict('notDeclared')).toBeUndefined();
  });

  it('keeps supports false for an explicit NOT_SUPPORTED row', async () => {
    const service = buildGatedService();
    await service.load();

    expect(service.supports('workflowLookup')).toBe(false);
    expect(service.supports('workflowCreate')).toBe(false);
    expect(service.supports('workflowRun')).toBe(false);
  });

  it('reports manifestReady from the ready status', async () => {
    const service = buildGatedService();

    expect(service.manifestReady()).toBe(false);

    await service.load();

    expect(service.manifestReady()).toBe(true);
  });

  it('reports degraded when a catalogue interaction fails', async () => {
    const { service } = buildService(
      fakeSource({
        fetchManifest: jest.fn(async () => gatedManifest()),
        listWorkflows: jest.fn(async () => {
          throw new SerializationError('workflow list is out of contract');
        }),
      }),
    );

    expect(service.degraded()).toBe(false);
    await service.load();
    expect(service.degraded()).toBe(false);

    await service.listWorkflows();

    expect(service.degraded()).toBe(true);
  });
});

/** A manifest whose default engine allows running, with a run-blocked engine. */
function runnableManifest(): GraphEngineCapabilityManifest {
  return {
    engines: [
      engine('engine-a', [
        { feature: 'workflowList', verdict: 'SUPPORTED' },
        { feature: 'workflowLookup', verdict: 'SUPPORTED' },
        { feature: 'workflowRun', verdict: 'SUPPORTED' },
      ]),
      engine('engine-b', [
        { feature: 'workflowList', verdict: 'SUPPORTED' },
        { feature: 'workflowLookup', verdict: 'SUPPORTED' },
        { feature: 'workflowRun', verdict: 'NOT_SUPPORTED' },
      ]),
    ],
    defaultEngineId: 'engine-a',
  };
}

/** Builds the service against the run-capable manifest. */
function buildRunnableService(
  overrides: Partial<GraphEngineCapabilitySource> = {},
): GraphEngineCapabilityService {
  return buildService(
    fakeSource({
      fetchManifest: jest.fn(async () => runnableManifest()),
      ...overrides,
    }),
  ).service;
}

describe('GraphEngineCapabilityService — per-workflow runnable gate (SAA-1359 D5)', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('blocks an explicit runnable:false row and allows true/undefined when the engine allows', async () => {
    const service = buildRunnableService();
    await service.load();

    expect(
      service.canRunListedWorkflow({ runnable: false }),
    ).toBe(false);
    expect(
      service.canRunListedWorkflow({ runnable: true }),
    ).toBe(true);
    expect(service.canRunListedWorkflow({})).toBe(true);
    expect(service.canRunListedWorkflow()).toBe(true);
  });

  it('blocks every row when the engine declares workflowRun NOT_SUPPORTED', async () => {
    const service = buildRunnableService();
    await service.load();
    service.selectEngine('engine-b');

    expect(
      service.canRunListedWorkflow({ runnable: true }),
    ).toBe(false);
    expect(service.canRunListedWorkflow({})).toBe(false);
  });

  it('resolves the run gate for a non-selected engine id', async () => {
    const service = buildRunnableService();
    await service.load();

    expect(service.canRunWorkflowOn()).toBe(true);
    expect(service.canRunWorkflowOn('engine-a')).toBe(true);
    expect(service.canRunWorkflowOn('engine-b')).toBe(false);
  });

  it('prefers the already-listed row for workflowSummary and does not re-list', async () => {
    const listWorkflows = jest.fn(async () => []);
    const service = buildRunnableService({ listWorkflows });
    await service.load();
    const listed = {
      workflowId: 'seeded-doc',
      name: 'Seeded doc',
      runnable: false,
    };
    TestBed.inject(GraphEngineCapabilityStore).setWorkflows([listed]);

    await expect(
      service.workflowSummary('engine-a', 'seeded-doc'),
    ).resolves.toEqual(listed);
    expect(listWorkflows).not.toHaveBeenCalled();
  });

  it('falls back to a fresh listing when workflowSummary has no cached row', async () => {
    const listed = {
      workflowId: 'deployed-job',
      name: 'Deployed job',
      runnable: true,
    };
    const listWorkflows = jest.fn(async () => [listed]);
    const service = buildRunnableService({ listWorkflows });
    await service.load();
    TestBed.inject(GraphEngineCapabilityStore).setWorkflows([]);

    await expect(
      service.workflowSummary('engine-a', 'deployed-job'),
    ).resolves.toEqual(listed);
    expect(listWorkflows).toHaveBeenCalledWith('engine-a');
  });

  it('returns undefined for a missing engine or workflow id without calling the source', async () => {
    const listWorkflows = jest.fn(async () => []);
    const service = buildRunnableService({ listWorkflows });
    await service.load();

    await expect(service.workflowSummary('', 'wf-1')).resolves.toBeUndefined();
    await expect(service.workflowSummary('engine-a', '')).resolves.toBeUndefined();
    expect(listWorkflows).not.toHaveBeenCalled();
  });
});

/** A manifest that exercises the SAA-2602 pinning/testStep/credentials/persist rows. */
function extendedGatesManifest(): GraphEngineCapabilityManifest {
  return {
    engines: [
      engine('extended-engine', [
        { feature: 'workflowList', verdict: 'SUPPORTED' },
        { feature: 'pinning', verdict: 'SUPPORTED' },
        { feature: 'testStep', verdict: 'SUPPORTED' },
        { feature: 'credentialProviders', verdict: 'SUPPORTED' },
        { feature: 'workflowPersist', verdict: 'NOT_SUPPORTED' },
      ]),
      engine('blocked-engine', [
        { feature: 'pinning', verdict: 'NOT_SUPPORTED' },
        { feature: 'testStep', verdict: 'NOT_SUPPORTED' },
        { feature: 'credentialProviders', verdict: 'NOT_SUPPORTED' },
      ]),
      engine('bare-engine', []),
    ],
    defaultEngineId: 'extended-engine',
  };
}

describe('GraphEngineCapabilityService — pinning/testStep/credentials/persist gates (SAA-2602 P1-13)', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('resolves the four new computed gates from the selected engine manifest rows', async () => {
    const { service } = buildService(
      fakeSource({ fetchManifest: jest.fn(async () => extendedGatesManifest()) }),
    );
    await service.load();

    expect(service.canPinNodes()).toBe(true);
    expect(service.canTestStep()).toBe(true);
    expect(service.canUseCredentialProviders()).toBe(true);
    expect(service.canPersistWorkflow()).toBe(false);
  });

  it('blocks the refused new gates and leaves persist undeclared-allow on another engine', async () => {
    const { service } = buildService(
      fakeSource({ fetchManifest: jest.fn(async () => extendedGatesManifest()) }),
    );
    await service.load();
    service.selectEngine('blocked-engine');

    expect(service.canPinNodes()).toBe(false);
    expect(service.canTestStep()).toBe(false);
    expect(service.canUseCredentialProviders()).toBe(false);
    expect(service.canPersistWorkflow()).toBe(true);
  });

  it('default-allows every new gate on an engine that declares none of them', async () => {
    const { service } = buildService(
      fakeSource({ fetchManifest: jest.fn(async () => extendedGatesManifest()) }),
    );
    await service.load();
    service.selectEngine('bare-engine');

    expect(service.canPinNodes()).toBe(true);
    expect(service.canTestStep()).toBe(true);
    expect(service.canUseCredentialProviders()).toBe(true);
    expect(service.canPersistWorkflow()).toBe(true);
  });

  it('projects the four new gates through actionGates consistently', async () => {
    const { service } = buildService(
      fakeSource({ fetchManifest: jest.fn(async () => extendedGatesManifest()) }),
    );
    await service.load();

    const gates = service.actionGates();

    expect(gates.pinNodes).toBe(service.canPinNodes());
    expect(gates.testStep).toBe(service.canTestStep());
    expect(gates.useCredentialProviders).toBe(service.canUseCredentialProviders());
    expect(gates.persistWorkflow).toBe(service.canPersistWorkflow());
    expect(gates.persistWorkflow).toBe(false);
  });
});

describe('GraphEngineCapabilityService — Mastra no-local-control contract (report 06 §4.2 / 09 §5 gate 9)', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  /**
   * The served Mastra manifest shape (as-graph `GraphEngineCapabilityManifest`
   * normalized from `MASTRA_FEATURE_CAPABILITIES`): pin/test supported,
   * credentials only through an extension point, native persist refused.
   */
  function mastraManifest(): GraphEngineCapabilityManifest {
    return {
      engines: [
        engine('mastra', [
          { feature: 'workflowList', verdict: 'SUPPORTED' },
          { feature: 'workflowLookup', verdict: 'SUPPORTED' },
          { feature: 'workflowCreate', verdict: 'SUPPORTED' },
          { feature: 'workflowUpdate', verdict: 'SUPPORTED' },
          { feature: 'workflowDelete', verdict: 'SUPPORTED' },
          { feature: 'workflowRun', verdict: 'SUPPORTED' },
          { feature: 'pinning', verdict: 'SUPPORTED' },
          { feature: 'testStep', verdict: 'SUPPORTED' },
          { feature: 'credentialProviders', verdict: 'EXTENSION_POINT' },
          { feature: 'workflowPersist', verdict: 'NOT_SUPPORTED' },
        ]),
      ],
      defaultEngineId: 'mastra',
    };
  }

  it('allows pin/test but blocks persistence, so no local-only control is enabled', async () => {
    const { service } = buildService(
      fakeSource({ fetchManifest: jest.fn(async () => mastraManifest()) }),
    );
    await service.load();

    expect(service.canPinNodes()).toBe(true);
    expect(service.canTestStep()).toBe(true);
    expect(service.canUseCredentialProviders()).toBe(true);
    expect(service.canPersistWorkflow()).toBe(false);
  });

  it('drives every NOT_SUPPORTED manifest row to a disabled gate (no local-only control leaks through)', async () => {
    const { service } = buildService(
      fakeSource({ fetchManifest: jest.fn(async () => mastraManifest()) }),
    );
    await service.load();

    const gates = service.actionGates();
    const blocked = {
      persistWorkflow: gates.persistWorkflow,
    };

    expect(blocked.persistWorkflow).toBe(false);
    expect(gates.pinNodes).toBe(true);
    expect(gates.testStep).toBe(true);
    expect(service.featureVerdict('workflowPersist')).toBe('NOT_SUPPORTED');
    expect(service.supports('workflowPersist')).toBe(false);
  });
});

/**
 * The served Mastra wrapper shape: workspace/memory/knowledge/browser/cache/
 * background tasks supported; a2a/datasets/eval runs refused; classifier and
 * relevance exposed only through extension points.
 */
function mastraWrapperManifest(): GraphEngineCapabilityManifest {
  return {
    engines: [
      engine('mastra', [
        { feature: 'workspace', verdict: 'SUPPORTED' },
        { feature: 'memorySemantics', verdict: 'SUPPORTED' },
        { feature: 'knowledgeBases', verdict: 'SUPPORTED' },
        { feature: 'browser', verdict: 'SUPPORTED' },
        { feature: 'cache', verdict: 'SUPPORTED' },
        { feature: 'backgroundTasks', verdict: 'SUPPORTED' },
        { feature: 'a2a', verdict: 'NOT_SUPPORTED' },
        { feature: 'datasets', verdict: 'NOT_SUPPORTED' },
        { feature: 'evalRuns', verdict: 'NOT_SUPPORTED' },
        { feature: 'classifier', verdict: 'EXTENSION_POINT' },
        { feature: 'relevance', verdict: 'EXTENSION_POINT' },
      ]),
    ],
    defaultEngineId: 'mastra',
  };
}

/** Builds the service against a wrapper manifest (Mastra by default). */
function buildWrapperService(
  manifestFn: () => GraphEngineCapabilityManifest = mastraWrapperManifest,
): GraphEngineCapabilityService {
  return buildService(
    fakeSource({ fetchManifest: jest.fn(async () => manifestFn()) }),
  ).service;
}

describe('GraphEngineCapabilityService — P2 wrapper gates (SAA-2669 P2-10)', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('allows the Mastra-supported wrappers and blocks the refused ones', async () => {
    const service = buildWrapperService();
    await service.load();

    expect(service.canUseWorkspace()).toBe(true);
    expect(service.canUseMemorySemantics()).toBe(true);
    expect(service.canUseKnowledgeBases()).toBe(true);
    expect(service.canUseBrowser()).toBe(true);
    expect(service.canUseCache()).toBe(true);
    expect(service.canUseBackgroundTasks()).toBe(true);

    expect(service.canUseA2a()).toBe(false);
    expect(service.canUseDatasets()).toBe(false);
    expect(service.canUseEvalRuns()).toBe(false);
  });

  it('gates wrapper node kinds through nodeKindGate/canUseNodeKind', async () => {
    const service = buildWrapperService();
    await service.load();

    expect(service.nodeKindGate('core.agent.a2a')).toBe('blocked');
    expect(service.canUseNodeKind('core.agent.a2a')).toBe(false);

    expect(service.nodeKindGate('core.agent.knowledge')).toBe('allowed');
    expect(service.canUseNodeKind('core.agent.knowledge')).toBe(true);

    expect(service.nodeKindGate('core.flow.if')).toBe('ungated');
    expect(service.canUseNodeKind('core.flow.if')).toBe(true);
  });

  it('projects wrapperGates consistently with the individual computeds', async () => {
    const service = buildWrapperService();
    await service.load();

    const gates = service.wrapperGates();
    expect(gates).toEqual({
      workspace: 'allowed',
      memorySemantics: 'allowed',
      knowledgeBases: 'allowed',
      a2a: 'blocked',
      browser: 'allowed',
      datasets: 'blocked',
      evalRuns: 'blocked',
      cache: 'allowed',
      backgroundTasks: 'allowed',
    });

    const projected = Object.fromEntries(
      Object.entries(gates).map(([wrapper, gate]) => [wrapper, gate === 'allowed']),
    ) as Record<GraphEngineWrapperFeature, boolean>;

    expect(projected).toEqual({
      workspace: service.canUseWorkspace(),
      memorySemantics: service.canUseMemorySemantics(),
      knowledgeBases: service.canUseKnowledgeBases(),
      a2a: service.canUseA2a(),
      browser: service.canUseBrowser(),
      datasets: service.canUseDatasets(),
      evalRuns: service.canUseEvalRuns(),
      cache: service.canUseCache(),
      backgroundTasks: service.canUseBackgroundTasks(),
    });
  });

  it('default-allows every wrapper computed when the engine declares none', async () => {
    const service = buildWrapperService(() => ({
      engines: [engine('bare', [])],
      defaultEngineId: 'bare',
    }));
    await service.load();

    expect(service.canUseWorkspace()).toBe(true);
    expect(service.canUseMemorySemantics()).toBe(true);
    expect(service.canUseKnowledgeBases()).toBe(true);
    expect(service.canUseA2a()).toBe(true);
    expect(service.canUseBrowser()).toBe(true);
    expect(service.canUseDatasets()).toBe(true);
    expect(service.canUseEvalRuns()).toBe(true);
    expect(service.canUseCache()).toBe(true);
    expect(service.canUseBackgroundTasks()).toBe(true);
    expect(service.canUseNodeKind('core.agent.a2a')).toBe(true);
  });
});
