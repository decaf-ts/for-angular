/**
 * @module for-angular/graph/capabilities/GraphEngineCapabilityGates.spec
 * @summary SAA-707 — pure action-gate resolution contract.
 * @description Proves the capability-driven action gates the graph UI derives
 * from a selected engine's manifest rows:
 *
 * - verdict policy: only an explicit `NOT_SUPPORTED` blocks an affordance;
 *   `SUPPORTED`, `EXTENSION_POINT`, and an undeclared feature all allow it, so a
 *   backend that simply does not mention an action never disables a working
 *   control;
 * - alias matching is backend-agnostic: the generic English aliases resolve
 *   camelCase keys, single words, and human phrases (`list` matches
 *   `"list / inspect existing workflows"`);
 * - {@link graphEngineActionGatesOf} projects every per-action gate, and the
 *   decision never depends on the engine id — three served manifest shapes
 *   (local codeMode, mastra camelCase, dagster human phrases) yield the same UI
 *   decisions through the same pure function.
 */
import type {
  GraphEngineDescriptor,
  GraphEngineFeature,
} from './GraphEngineCapability';
import {
  GRAPH_ENGINE_CREDENTIAL_PROVIDERS_FEATURE,
  GRAPH_ENGINE_FEATURE_ALIASES,
  GRAPH_ENGINE_NODE_KIND_WRAPPER_FEATURES,
  GRAPH_ENGINE_PINNING_FEATURE,
  GRAPH_ENGINE_TEST_STEP_FEATURE,
  GRAPH_ENGINE_WORKFLOW_PERSIST_FEATURE,
  GRAPH_ENGINE_WRAPPER_FEATURE_ALIASES,
  GRAPH_ENGINE_WRAPPER_FEATURES,
  graphEngineActionGatesOf,
  graphEngineFeatureAllowed,
  graphEngineFeatureGateOf,
  graphEngineNodeKindGateOf,
  graphEngineNodeKindWrapperFeatureOf,
  graphEngineVersioningSupported,
  graphEngineWrapperGateOf,
  graphEngineWrapperGatesOf,
  type GraphEngineActionGates,
  type GraphEngineWrapperFeature,
} from './GraphEngineCapabilityGates';

/** A capability-bearing engine slice (the gate functions ignore everything else). */
function engineWith(
  capabilities: GraphEngineFeature[],
): Pick<GraphEngineDescriptor, 'capabilities'> {
  return { capabilities };
}

/** Builds a full descriptor (engineId is irrelevant to gate resolution). */
function descriptor(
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

describe('GraphEngineCapabilityGates — verdict policy', () => {
  it('blocks an affordance only on an explicit NOT_SUPPORTED verdict', () => {
    const engine = engineWith([
      { feature: 'workflowRun', verdict: 'NOT_SUPPORTED' },
    ]);

    expect(
      graphEngineFeatureGateOf(engine, GRAPH_ENGINE_FEATURE_ALIASES.workflowRun),
    ).toBe('blocked');
    expect(
      graphEngineFeatureAllowed(
        engine,
        GRAPH_ENGINE_FEATURE_ALIASES.workflowRun,
      ),
    ).toBe(false);
  });

  it('allows an affordance declared SUPPORTED', () => {
    const engine = engineWith([
      { feature: 'workflowRun', verdict: 'SUPPORTED' },
    ]);

    expect(
      graphEngineFeatureGateOf(engine, GRAPH_ENGINE_FEATURE_ALIASES.workflowRun),
    ).toBe('allowed');
    expect(
      graphEngineFeatureAllowed(
        engine,
        GRAPH_ENGINE_FEATURE_ALIASES.workflowRun,
      ),
    ).toBe(true);
  });

  it('allows an affordance reachable only through an EXTENSION_POINT', () => {
    const engine = engineWith([
      { feature: 'workflowCreate', verdict: 'EXTENSION_POINT' },
    ]);

    expect(
      graphEngineFeatureGateOf(
        engine,
        GRAPH_ENGINE_FEATURE_ALIASES.workflowCreate,
      ),
    ).toBe('allowed');
  });

  it('allows an undeclared affordance (fail open, not closed)', () => {
    expect(
      graphEngineFeatureAllowed(
        engineWith([]),
        GRAPH_ENGINE_FEATURE_ALIASES.workflowDelete,
      ),
    ).toBe(true);
    expect(
      graphEngineFeatureAllowed(
        engineWith([{ feature: 'unrelated', verdict: 'NOT_SUPPORTED' }]),
        GRAPH_ENGINE_FEATURE_ALIASES.workflowDelete,
      ),
    ).toBe(true);
  });

  it('allows when no engine is selected', () => {
    expect(
      graphEngineFeatureGateOf(undefined, GRAPH_ENGINE_FEATURE_ALIASES.workflowRun),
    ).toBe('allowed');
  });

  it('lets a SUPPORTED row win over an earlier NOT_SUPPORTED fallback', () => {
    const engine = engineWith([
      { feature: 'workflowRun', verdict: 'NOT_SUPPORTED' },
      { feature: 'runWorkflow', verdict: 'SUPPORTED' },
    ]);

    expect(
      graphEngineFeatureAllowed(
        engine,
        GRAPH_ENGINE_FEATURE_ALIASES.workflowRun,
      ),
    ).toBe(true);
  });
});

describe('GraphEngineCapabilityGates — alias matching', () => {
  it('matches a single-word alias against a human phrase', () => {
    const engine = engineWith([
      { feature: 'list / inspect existing workflows', verdict: 'NOT_SUPPORTED' },
    ]);

    expect(
      graphEngineFeatureAllowed(engine, GRAPH_ENGINE_FEATURE_ALIASES.workflowList),
    ).toBe(false);
  });

  it('matches the "execute" alias against a launch-run phrase', () => {
    const engine = engineWith([
      {
        feature: 'execute existing workflow (launch run)',
        verdict: 'NOT_SUPPORTED',
      },
    ]);

    expect(
      graphEngineFeatureAllowed(engine, GRAPH_ENGINE_FEATURE_ALIASES.workflowRun),
    ).toBe(false);
  });

  it('matches "suspend / resume" and the camelCase "suspendResume" alias', () => {
    const phrase = engineWith([
      { feature: 'suspend / resume', verdict: 'NOT_SUPPORTED' },
    ]);
    const camel = engineWith([
      { feature: 'suspendResume', verdict: 'NOT_SUPPORTED' },
    ]);

    expect(
      graphEngineFeatureAllowed(
        phrase,
        GRAPH_ENGINE_FEATURE_ALIASES.workflowResume,
      ),
    ).toBe(false);
    expect(
      graphEngineFeatureAllowed(
        camel,
        GRAPH_ENGINE_FEATURE_ALIASES.workflowResume,
      ),
    ).toBe(false);
  });

  it('does not match an unrelated feature name', () => {
    const engine = engineWith([
      { feature: 'totallyDifferentThing', verdict: 'NOT_SUPPORTED' },
    ]);

    expect(
      graphEngineFeatureAllowed(engine, GRAPH_ENGINE_FEATURE_ALIASES.workflowRun),
    ).toBe(true);
  });

  it('pins the generic alias sets to the canonical feature keys', () => {
    expect(GRAPH_ENGINE_FEATURE_ALIASES.workflowList).toContain('workflowList');
    expect(GRAPH_ENGINE_FEATURE_ALIASES.workflowCreate).toContain(
      'workflowCreate',
    );
    expect(GRAPH_ENGINE_FEATURE_ALIASES.workflowUpdate).toContain('saveWorkflow');
    expect(GRAPH_ENGINE_FEATURE_ALIASES.workflowDelete).toContain('delete');
    expect(GRAPH_ENGINE_FEATURE_ALIASES.workflowRun).toContain('execute');
    expect(GRAPH_ENGINE_FEATURE_ALIASES.runEventStream).toContain('events');
    expect(GRAPH_ENGINE_FEATURE_ALIASES.workflowResume).toContain(
      'suspendResume',
    );
  });
});

describe('GraphEngineCapabilityGates — action-gate projection', () => {
  it('projects every gate as allowed when nothing is declared', () => {
    const expected: GraphEngineActionGates = {
      browseWorkflows: true,
      lookupWorkflow: true,
      createWorkflow: true,
      updateWorkflow: true,
      deleteWorkflow: true,
      runWorkflow: true,
      streamRunEvents: true,
      resumeWorkflow: true,
      pinNodes: true,
      testStep: true,
      useCredentialProviders: true,
      persistWorkflow: true,
    };

    expect(graphEngineActionGatesOf(undefined)).toEqual(expected);
    expect(graphEngineActionGatesOf(engineWith([]))).toEqual(expected);
  });

  it('blocks each action independently from its own explicit refusal', () => {
    const engine = engineWith([
      { feature: 'workflowList', verdict: 'SUPPORTED' },
      { feature: 'workflowLookup', verdict: 'NOT_SUPPORTED' },
      { feature: 'workflowCreate', verdict: 'NOT_SUPPORTED' },
      { feature: 'workflowUpdate', verdict: 'NOT_SUPPORTED' },
      { feature: 'workflowDelete', verdict: 'NOT_SUPPORTED' },
      { feature: 'workflowRun', verdict: 'NOT_SUPPORTED' },
      { feature: 'runEventStream', verdict: 'NOT_SUPPORTED' },
      { feature: 'workflowResume', verdict: 'NOT_SUPPORTED' },
    ]);

    expect(graphEngineActionGatesOf(engine)).toEqual({
      browseWorkflows: true,
      lookupWorkflow: false,
      createWorkflow: false,
      updateWorkflow: false,
      deleteWorkflow: false,
      runWorkflow: false,
      streamRunEvents: false,
      resumeWorkflow: false,
      pinNodes: true,
      testStep: true,
      useCredentialProviders: true,
      persistWorkflow: true,
    });
  });
});

describe('GraphEngineCapabilityGates — backend-agnostic manifest shapes (SAA-707)', () => {
  /** Local engine: native code mode with list/lookup, no authoring refusals. */
  const LOCAL: GraphEngineFeature[] = [
    { feature: 'codeMode', verdict: 'SUPPORTED' },
    { feature: 'workflowList', verdict: 'SUPPORTED' },
    { feature: 'workflowLookup', verdict: 'SUPPORTED' },
  ];

  /** Mastra engine: camelCase keys, authoring/resume refused. */
  const MASTRA: GraphEngineFeature[] = [
    { feature: 'workflowCreate', verdict: 'NOT_SUPPORTED' },
    { feature: 'workflowUpdate', verdict: 'NOT_SUPPORTED' },
    { feature: 'workflowDelete', verdict: 'NOT_SUPPORTED' },
    { feature: 'suspendResume', verdict: 'NOT_SUPPORTED' },
  ];

  /** Dagster engine: human phrases for the same decisions. */
  const DAGSTER: GraphEngineFeature[] = [
    { feature: 'list / inspect existing workflows', verdict: 'SUPPORTED' },
    {
      feature: 'execute existing workflow (launch run)',
      verdict: 'NOT_SUPPORTED',
    },
    { feature: 'suspend / resume', verdict: 'NOT_SUPPORTED' },
  ];

  it('resolves the local codeMode manifest: browse + lookup allowed, rest default-allow', () => {
    expect(graphEngineActionGatesOf(engineWith(LOCAL))).toEqual({
      browseWorkflows: true,
      lookupWorkflow: true,
      createWorkflow: true,
      updateWorkflow: true,
      deleteWorkflow: true,
      runWorkflow: true,
      streamRunEvents: true,
      resumeWorkflow: true,
      pinNodes: true,
      testStep: true,
      useCredentialProviders: true,
      persistWorkflow: true,
    });
  });

  it('resolves the mastra camelCase manifest: authoring + resume blocked, run allowed', () => {
    expect(graphEngineActionGatesOf(engineWith(MASTRA))).toEqual({
      browseWorkflows: true,
      lookupWorkflow: true,
      createWorkflow: false,
      updateWorkflow: false,
      deleteWorkflow: false,
      runWorkflow: true,
      streamRunEvents: true,
      resumeWorkflow: false,
      pinNodes: true,
      testStep: true,
      useCredentialProviders: true,
      persistWorkflow: true,
    });
  });

  it('resolves the dagster human-phrase manifest: run + resume blocked, browse allowed', () => {
    expect(graphEngineActionGatesOf(engineWith(DAGSTER))).toEqual({
      browseWorkflows: true,
      lookupWorkflow: true,
      createWorkflow: true,
      updateWorkflow: true,
      deleteWorkflow: true,
      runWorkflow: false,
      streamRunEvents: true,
      resumeWorkflow: false,
      pinNodes: true,
      testStep: true,
      useCredentialProviders: true,
      persistWorkflow: true,
    });
  });

  it('never branches on the engine id: identical capabilities resolve identically', () => {
    const first = descriptor('engine-a', MASTRA);
    const second = descriptor('totally-different-backend', MASTRA);

    expect(graphEngineActionGatesOf(first)).toEqual(
      graphEngineActionGatesOf(second),
    );
    expect(graphEngineActionGatesOf(first).createWorkflow).toBe(false);
  });
});

describe('GraphEngineCapabilityGates — pinning/testStep/credentials/persist gates (SAA-2602 P1-13)', () => {
  it('pins the generic alias sets to the new canonical feature keys', () => {
    expect(GRAPH_ENGINE_PINNING_FEATURE).toBe('pinning');
    expect(GRAPH_ENGINE_TEST_STEP_FEATURE).toBe('testStep');
    expect(GRAPH_ENGINE_CREDENTIAL_PROVIDERS_FEATURE).toBe(
      'credentialProviders',
    );
    expect(GRAPH_ENGINE_WORKFLOW_PERSIST_FEATURE).toBe('workflowPersist');

    expect(GRAPH_ENGINE_FEATURE_ALIASES.pinning).toContain('pinning');
    expect(GRAPH_ENGINE_FEATURE_ALIASES.pinning).toContain('pinNode');
    expect(GRAPH_ENGINE_FEATURE_ALIASES.testStep).toContain('testStep');
    expect(GRAPH_ENGINE_FEATURE_ALIASES.testStep).toContain('testNode');
    expect(GRAPH_ENGINE_FEATURE_ALIASES.credentialProviders).toContain(
      'credentialProviders',
    );
    expect(GRAPH_ENGINE_FEATURE_ALIASES.workflowPersist).toContain(
      'persistWorkflow',
    );
  });

  it('resolves each new gate from its canonical key', () => {
    const engine = engineWith([
      { feature: 'pinning', verdict: 'NOT_SUPPORTED' },
      { feature: 'testStep', verdict: 'NOT_SUPPORTED' },
      { feature: 'credentialProviders', verdict: 'NOT_SUPPORTED' },
      { feature: 'workflowPersist', verdict: 'NOT_SUPPORTED' },
    ]);

    expect(graphEngineFeatureAllowed(engine, ['pinning'])).toBe(false);
    expect(graphEngineFeatureAllowed(engine, ['testStep'])).toBe(false);
    expect(graphEngineFeatureAllowed(engine, ['credentialProviders'])).toBe(
      false,
    );
    expect(graphEngineFeatureAllowed(engine, ['workflowPersist'])).toBe(false);
  });

  it('resolves each new gate through its generic aliases and human phrases', () => {
    expect(
      graphEngineFeatureAllowed(
        engineWith([{ feature: 'pin node outputs', verdict: 'NOT_SUPPORTED' }]),
        GRAPH_ENGINE_FEATURE_ALIASES.pinning,
      ),
    ).toBe(false);
    expect(
      graphEngineFeatureAllowed(
        engineWith([
          { feature: 'test a single node/subgraph', verdict: 'NOT_SUPPORTED' },
        ]),
        GRAPH_ENGINE_FEATURE_ALIASES.testStep,
      ),
    ).toBe(false);
    expect(
      graphEngineFeatureAllowed(
        engineWith([
          { feature: 'external credential providers', verdict: 'NOT_SUPPORTED' },
        ]),
        GRAPH_ENGINE_FEATURE_ALIASES.credentialProviders,
      ),
    ).toBe(false);
    expect(
      graphEngineFeatureAllowed(
        engineWith([
          { feature: 'persist workflow natively', verdict: 'NOT_SUPPORTED' },
        ]),
        GRAPH_ENGINE_FEATURE_ALIASES.workflowPersist,
      ),
    ).toBe(false);
  });

  it('blocks the Dagster-like pinning/testStep/credentialProviders gates but leaves persist undeclared-allow', () => {
    const dagster = engineWith([
      { feature: 'list / inspect existing workflows', verdict: 'SUPPORTED' },
      { feature: 'pinning', verdict: 'NOT_SUPPORTED' },
      { feature: 'testStep', verdict: 'NOT_SUPPORTED' },
      { feature: 'credentialProviders', verdict: 'NOT_SUPPORTED' },
    ]);

    const gates = graphEngineActionGatesOf(dagster);

    expect(gates.pinNodes).toBe(false);
    expect(gates.testStep).toBe(false);
    expect(gates.useCredentialProviders).toBe(false);
    expect(gates.persistWorkflow).toBe(true);
  });

  it('allows pin/test on the Mastra-like engine and blocks persist', () => {
    const mastra = engineWith([
      { feature: 'pinning', verdict: 'SUPPORTED' },
      { feature: 'testStep', verdict: 'SUPPORTED' },
      { feature: 'workflowPersist', verdict: 'NOT_SUPPORTED' },
    ]);

    const gates = graphEngineActionGatesOf(mastra);

    expect(gates.pinNodes).toBe(true);
    expect(gates.testStep).toBe(true);
    expect(gates.persistWorkflow).toBe(false);
    expect(gates.useCredentialProviders).toBe(true);
  });

  it('allows SUPPORTED, EXTENSION_POINT, and undeclared new gates (fail open only on undeclared)', () => {
    expect(
      graphEngineFeatureAllowed(
        engineWith([{ feature: 'pinning', verdict: 'SUPPORTED' }]),
        GRAPH_ENGINE_FEATURE_ALIASES.pinning,
      ),
    ).toBe(true);
    expect(
      graphEngineFeatureAllowed(
        engineWith([{ feature: 'testStep', verdict: 'EXTENSION_POINT' }]),
        GRAPH_ENGINE_FEATURE_ALIASES.testStep,
      ),
    ).toBe(true);
    expect(
      graphEngineFeatureAllowed(
        engineWith([]),
        GRAPH_ENGINE_FEATURE_ALIASES.credentialProviders,
      ),
    ).toBe(true);
    expect(
      graphEngineFeatureAllowed(
        engineWith([{ feature: 'unrelated', verdict: 'NOT_SUPPORTED' }]),
        GRAPH_ENGINE_FEATURE_ALIASES.workflowPersist,
      ),
    ).toBe(true);
  });

  it('projects the four new fields independently from their own refusals', () => {
    const engine = engineWith([
      { feature: 'pinning', verdict: 'NOT_SUPPORTED' },
      { feature: 'testStep', verdict: 'SUPPORTED' },
      { feature: 'credentialProviders', verdict: 'NOT_SUPPORTED' },
      { feature: 'workflowPersist', verdict: 'NOT_SUPPORTED' },
    ]);

    const gates = graphEngineActionGatesOf(engine);

    expect(gates.pinNodes).toBe(false);
    expect(gates.testStep).toBe(true);
    expect(gates.useCredentialProviders).toBe(false);
    expect(gates.persistWorkflow).toBe(false);
  });
});

describe('GraphEngineCapabilityGates — P2 wrapper gates (SAA-2669 P2-10)', () => {
  it('pins the wrapper feature keys and their aliases', () => {
    expect([...GRAPH_ENGINE_WRAPPER_FEATURES]).toEqual([
      'workspace',
      'memorySemantics',
      'knowledgeBases',
      'a2a',
      'browser',
      'datasets',
      'evalRuns',
      'cache',
      'backgroundTasks',
    ]);
    expect(GRAPH_ENGINE_WRAPPER_FEATURE_ALIASES.memorySemantics).toEqual(
      expect.arrayContaining(['memorySemantics', 'memoryConfig', 'memoryThread']),
    );
    expect(GRAPH_ENGINE_WRAPPER_FEATURE_ALIASES.a2a).toEqual(
      expect.arrayContaining(['a2a', 'agent2agent']),
    );
    expect(GRAPH_ENGINE_WRAPPER_FEATURE_ALIASES.knowledgeBases).toEqual(
      expect.arrayContaining(['knowledgeBases', 'knowledge']),
    );
  });

  it('blocks a wrapper only on an explicit NOT_SUPPORTED verdict', () => {
    const blocked = engineWith([
      { feature: 'workspace', verdict: 'NOT_SUPPORTED' },
    ]);

    expect(graphEngineWrapperGateOf(blocked, 'workspace')).toBe('blocked');
    expect(graphEngineWrapperGatesOf(blocked).workspace).toBe('blocked');
  });

  it('allows a wrapper declared SUPPORTED, EXTENSION_POINT, or undeclared', () => {
    expect(
      graphEngineWrapperGateOf(
        engineWith([{ feature: 'workspace', verdict: 'SUPPORTED' }]),
        'workspace',
      ),
    ).toBe('allowed');
    expect(
      graphEngineWrapperGateOf(
        engineWith([{ feature: 'workspace', verdict: 'EXTENSION_POINT' }]),
        'workspace',
      ),
    ).toBe('allowed');
    expect(
      graphEngineWrapperGateOf(
        engineWith([{ feature: 'unrelated', verdict: 'NOT_SUPPORTED' }]),
        'workspace',
      ),
    ).toBe('allowed');
    expect(graphEngineWrapperGateOf(engineWith([]), 'workspace')).toBe('allowed');
    expect(graphEngineWrapperGateOf(undefined, 'workspace')).toBe('allowed');
  });

  it('projects every wrapper gate as allowed when nothing is declared', () => {
    const allowed: Record<GraphEngineWrapperFeature, 'allowed'> = {
      workspace: 'allowed',
      memorySemantics: 'allowed',
      knowledgeBases: 'allowed',
      a2a: 'allowed',
      browser: 'allowed',
      datasets: 'allowed',
      evalRuns: 'allowed',
      cache: 'allowed',
      backgroundTasks: 'allowed',
    };

    expect(graphEngineWrapperGatesOf(undefined)).toEqual(allowed);
    expect(graphEngineWrapperGatesOf(engineWith([]))).toEqual(allowed);
  });

  it('matches each wrapper through its generic aliases', () => {
    expect(
      graphEngineWrapperGateOf(
        engineWith([{ feature: 'memoryConfig', verdict: 'NOT_SUPPORTED' }]),
        'memorySemantics',
      ),
    ).toBe('blocked');
    expect(
      graphEngineWrapperGateOf(
        engineWith([{ feature: 'knowledge', verdict: 'NOT_SUPPORTED' }]),
        'knowledgeBases',
      ),
    ).toBe('blocked');
    expect(
      graphEngineWrapperGateOf(
        engineWith([{ feature: 'agent2agent', verdict: 'NOT_SUPPORTED' }]),
        'a2a',
      ),
    ).toBe('blocked');
    expect(
      graphEngineWrapperGateOf(
        engineWith([{ feature: 'dataset', verdict: 'NOT_SUPPORTED' }]),
        'datasets',
      ),
    ).toBe('blocked');
    expect(
      graphEngineWrapperGateOf(
        engineWith([{ feature: 'evalRun', verdict: 'NOT_SUPPORTED' }]),
        'evalRuns',
      ),
    ).toBe('blocked');
    expect(
      graphEngineWrapperGateOf(
        engineWith([{ feature: 'backgroundTask', verdict: 'NOT_SUPPORTED' }]),
        'backgroundTasks',
      ),
    ).toBe('blocked');
  });

  it('blocks each wrapper independently from its own refusal', () => {
    const engine = engineWith([
      { feature: 'workspace', verdict: 'NOT_SUPPORTED' },
      { feature: 'a2a', verdict: 'NOT_SUPPORTED' },
      { feature: 'cache', verdict: 'NOT_SUPPORTED' },
    ]);

    const gates = graphEngineWrapperGatesOf(engine);

    expect(gates.workspace).toBe('blocked');
    expect(gates.a2a).toBe('blocked');
    expect(gates.cache).toBe('blocked');
    expect(gates.memorySemantics).toBe('allowed');
    expect(gates.knowledgeBases).toBe('allowed');
    expect(gates.browser).toBe('allowed');
    expect(gates.datasets).toBe('allowed');
    expect(gates.evalRuns).toBe('allowed');
    expect(gates.backgroundTasks).toBe('allowed');
  });
});

describe('GraphEngineCapabilityGates — P2 wrapper node-kind gates (SAA-2669 P2-10)', () => {
  const WRAPPER_KIND_EXPECTATIONS: Readonly<
    Record<string, GraphEngineWrapperFeature>
  > = {
    'core.agent.workspace': 'workspace',
    'core.agent.memory': 'memorySemantics',
    'core.agent.memorySelector': 'memorySemantics',
    'core.agent.knowledge': 'knowledgeBases',
    'core.agent.a2a': 'a2a',
    'core.io.browser': 'browser',
  };

  it('maps each wrapper node kind to its wrapper feature', () => {
    expect(Object.keys(GRAPH_ENGINE_NODE_KIND_WRAPPER_FEATURES)).toHaveLength(6);
    for (const [kind, wrapper] of Object.entries(WRAPPER_KIND_EXPECTATIONS)) {
      expect(graphEngineNodeKindWrapperFeatureOf(kind)).toBe(wrapper);
    }
  });

  it('leaves a non-wrapper kind ungated even when a wrapper is refused', () => {
    expect(graphEngineNodeKindWrapperFeatureOf('core.flow.if')).toBeUndefined();
    expect(
      graphEngineNodeKindGateOf(
        engineWith([{ feature: 'workspace', verdict: 'NOT_SUPPORTED' }]),
        'core.flow.if',
      ),
    ).toBe('ungated');
    expect(graphEngineNodeKindGateOf(undefined, 'core.flow.if')).toBe('ungated');
  });

  it('blocks a wrapper node kind only when its wrapper is explicitly refused', () => {
    const engine = engineWith([
      { feature: 'a2a', verdict: 'NOT_SUPPORTED' },
      { feature: 'workspace', verdict: 'EXTENSION_POINT' },
      { feature: 'browser', verdict: 'SUPPORTED' },
    ]);

    expect(graphEngineNodeKindGateOf(engine, 'core.agent.a2a')).toBe('blocked');
    expect(graphEngineNodeKindGateOf(engine, 'core.agent.workspace')).toBe(
      'allowed',
    );
    expect(graphEngineNodeKindGateOf(engine, 'core.io.browser')).toBe('allowed');
    expect(graphEngineNodeKindGateOf(engine, 'core.agent.knowledge')).toBe(
      'allowed',
    );
  });

  it('agrees with the wrapper gate for every wrapper node kind', () => {
    const engine = engineWith([
      { feature: 'workspace', verdict: 'NOT_SUPPORTED' },
      { feature: 'memorySemantics', verdict: 'NOT_SUPPORTED' },
      { feature: 'knowledgeBases', verdict: 'NOT_SUPPORTED' },
      { feature: 'a2a', verdict: 'NOT_SUPPORTED' },
      { feature: 'browser', verdict: 'NOT_SUPPORTED' },
    ]);

    for (const [kind, wrapper] of Object.entries(WRAPPER_KIND_EXPECTATIONS)) {
      expect(graphEngineNodeKindGateOf(engine, kind)).toBe(
        graphEngineWrapperGateOf(engine, wrapper),
      );
    }
  });
});

describe('GraphEngineCapabilityGates — strict version-history gate (SAA-2878 P4-14)', () => {
  it('allows version history only when versioning is declared SUPPORTED', () => {
    expect(
      graphEngineVersioningSupported(
        engineWith([{ feature: 'versioning', verdict: 'SUPPORTED' }]),
      ),
    ).toBe(true);
  });

  it('hides version history for an explicit NOT_SUPPORTED verdict', () => {
    expect(
      graphEngineVersioningSupported(
        engineWith([{ feature: 'versioning', verdict: 'NOT_SUPPORTED' }]),
      ),
    ).toBe(false);
  });

  it('hides version history for an EXTENSION_POINT (strict SUPPORTED only)', () => {
    expect(
      graphEngineVersioningSupported(
        engineWith([{ feature: 'versioning', verdict: 'EXTENSION_POINT' }]),
      ),
    ).toBe(false);
  });

  it('hides version history when the feature is undeclared or no engine is selected', () => {
    expect(graphEngineVersioningSupported(engineWith([]))).toBe(false);
    expect(graphEngineVersioningSupported(undefined)).toBe(false);
  });

  it.each(['versionHistory', 'workflowVersioning', 'versions'])(
    'accepts the "%s" alias declared SUPPORTED',
    (alias) => {
      expect(
        graphEngineVersioningSupported(
          engineWith([{ feature: alias, verdict: 'SUPPORTED' }]),
        ),
      ).toBe(true);
    },
  );
});
