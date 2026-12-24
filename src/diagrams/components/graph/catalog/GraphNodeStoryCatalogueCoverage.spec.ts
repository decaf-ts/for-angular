/**
 * @module for-angular/graph/catalog/GraphNodeStoryCatalogueCoverage.spec
 * @summary Storybook catalogue coverage gate: offline fallback kinds vs the story specs (R8).
 * @description The offline fallback (`GraphNodeManifestSnapshot`) mirrors the
 * backend-published kinds a frontend can serve without a live backend. This gate
 * fails when a fallback kind has no Storybook workflow/config story (missing) or
 * when a story references a kind the fallback does not publish (stale) — the
 * drift that left `core.flow.merge/parallel/return` in the catalogue.
 *
 * It also exercises the live-then-offline helpers the stories use, proving the
 * live catalogue is authoritative and the offline snapshot is only a fallback.
 */
import { vi } from 'vitest';
import type { GraphNodeManifest } from '@decaf-ts/as-graph/shared';

import * as configStories from 'src/diagrams/components/graph/components/graph-node-edit-modal/graph-node-configs.stories';
import {
  AGENT_LIVE_ONLY_KIND_SPECS,
  BOUNDARY_DATA_IO_KIND_SPECS,
  FLOW_LOOPS_UTILITY_LIVE_ONLY_KIND_SPECS,
  P4_ENHANCED_KIND_SPECS,
  P4_LIVE_ONLY_KIND_SPECS,
  STORAGE_TRIGGER_COMMS_DEVOPS_LIVE_ONLY_KIND_SPECS,
} from 'src/diagrams/components/graph/components/graph-node-edit-modal/graph-node-configs.stories';
import { NODE_WORKFLOWS } from 'src/stories/diagrams/graph-node-workflows.stories';
import {
  findGraphNodeManifest,
  loadGraphNodeStoryCatalogue,
  selectGraphNodeCatalogue,
} from './GraphNodeCatalogCompositeSource';
import { GRAPH_BUILT_IN_NODE_MANIFEST_KINDS, GRAPH_BUILT_IN_NODE_MANIFEST_SNAPSHOT } from './GraphNodeManifestSnapshot';

/**
 * The P2 wrapper node kinds are live-catalogue only. The frozen
 * `GraphNodeManifestSnapshot` stays engine-neutral by P0-04 / plan §3, so these
 * six kinds ship Storybook config/workflow stories but have no offline fallback
 * manifest. This is the complete, documented allowlist of kinds permitted to
 * exist outside the fallback snapshot's kind set; any other story kind remains a
 * stale entry and still fails the gate below.
 */
const WRAPPER_LIVE_ONLY_KINDS = [
  'core.agent.workspace',
  'core.agent.memory',
  'core.agent.memorySelector',
  'core.agent.knowledge',
  'core.agent.a2a',
  'core.io.browser',
] as const;

/** Storybook export name -> wrapper kind, for the live-only config stories. */
const WRAPPER_CONFIG_STORY_EXPORTS: Readonly<Record<string, string>> = {
  agentWorkspace: 'core.agent.workspace',
  agentMemory: 'core.agent.memory',
  agentMemorySelector: 'core.agent.memorySelector',
  agentKnowledge: 'core.agent.knowledge',
  agentA2a: 'core.agent.a2a',
  ioBrowser: 'core.io.browser',
};

/** Whether a kind is one of the live-only wrapper kinds outside the snapshot. */
function isWrapperLiveOnlyKind(kind: string): boolean {
  return (WRAPPER_LIVE_ONLY_KINDS as readonly string[]).includes(kind);
}

/**
 * The P3-08a Boundary/Data/IO family (39 kinds) is live-catalogue only: the
 * frozen engine-neutral offline snapshot carries the original curated set, so
 * these built-in kinds ship workflow/config stories (with an in-story fallback
 * manifest) but have no `GRAPH_BUILT_IN_NODE_MANIFEST_SNAPSHOT` entry. The
 * canonical kind/port shape lives in the P3-02 audit and per-kind contract test
 * (SAA-2806 / SAA-2829).
 */
const P3_BOUNDARY_DATA_IO_KINDS: readonly string[] = BOUNDARY_DATA_IO_KIND_SPECS.map((spec) => spec.kind);

/** Whether a kind is one of the P3-08a Boundary/Data/IO live-only kinds. */
function isP3BoundaryDataIoKind(kind: string): boolean {
  return P3_BOUNDARY_DATA_IO_KINDS.includes(kind);
}

/**
 * The P3-08b Flow/Loops/Utility family (14 kinds). Thirteen are published by the
 * frozen `GraphNodeManifestSnapshot`; `core.flow.executeSubWorkflow` is
 * live-catalogue only and carries an in-story fallback manifest
 * (`FLOW_LOOPS_UTILITY_LIVE_ONLY_KIND_SPECS`).
 */
const P3_FLOW_LOOPS_UTILITY_KINDS: readonly string[] = [
  'core.flow.break',
  'core.flow.delay',
  'core.flow.errorBoundary',
  'core.flow.executeSubWorkflow',
  'core.flow.humanApproval',
  'core.flow.if',
  'core.flow.log',
  'core.flow.switch',
  'core.loop.foreach',
  'core.loop.until',
  'core.loop.while',
  'core.utility.code',
  'core.utility.log',
  'core.utility.map',
];

/** Flow/Loops/Utility kinds the frozen snapshot does not publish (live-only). */
const P3_FLOW_LOOPS_UTILITY_LIVE_ONLY_KINDS: readonly string[] = FLOW_LOOPS_UTILITY_LIVE_ONLY_KIND_SPECS.map(
  (spec) => spec.kind
);

/** Whether a kind is a P3-08b Flow/Loops/Utility live-only kind. */
function isP3FlowLoopsUtilityLiveOnlyKind(kind: string): boolean {
  return P3_FLOW_LOOPS_UTILITY_LIVE_ONLY_KINDS.includes(kind);
}

/**
 * The P3-08c Storage/Triggers/Comms/DevOps family (36 kinds). Six trigger kinds
 * are published by the frozen `GraphNodeManifestSnapshot`; the other 30 are
 * live-catalogue only and carry an in-story fallback manifest
 * (`STORAGE_TRIGGER_COMMS_DEVOPS_LIVE_ONLY_KIND_SPECS`).
 */
const P3_STORAGE_TRIGGER_COMMS_DEVOPS_KINDS: readonly string[] = [
  'core.storage.postgres',
  'core.storage.mySql',
  'core.storage.microsoftSql',
  'core.storage.redis',
  'core.storage.rabbitmq',
  'core.storage.s3',
  'core.storage.awsS3',
  'core.storage.googleCloudStorage',
  'core.storage.azureStorage',
  'core.trigger.chat',
  'core.trigger.event',
  'core.trigger.form',
  'core.trigger.manual',
  'core.trigger.schedule',
  'core.trigger.webhook',
  'core.trigger.executeWorkflow',
  'core.trigger.error',
  'core.trigger.workflow',
  'core.trigger.rabbitmq',
  'core.trigger.redis',
  'core.trigger.sse',
  'core.trigger.postgres',
  'core.comms.slack',
  'core.comms.telegram',
  'core.comms.teams',
  'core.comms.gmail',
  'core.comms.emailSend',
  'core.comms.discord',
  'core.comms.whatsApp',
  'core.comms.microsoftOutlook',
  'core.devops.crypto',
  'core.devops.jwt',
  'core.devops.executeCommand',
  'core.devops.ftp',
  'core.devops.github',
  'core.devops.gitlab',
];

/** Storage/Triggers/Comms/DevOps kinds the frozen snapshot does not publish (live-only). */
const P3_STORAGE_TRIGGER_COMMS_DEVOPS_LIVE_ONLY_KINDS: readonly string[] =
  STORAGE_TRIGGER_COMMS_DEVOPS_LIVE_ONLY_KIND_SPECS.map((spec) => spec.kind);

/** Whether a kind is a P3-08c Storage/Triggers/Comms/DevOps live-only kind. */
function isP3StorageTriggerCommsDevopsLiveOnlyKind(kind: string): boolean {
  return P3_STORAGE_TRIGGER_COMMS_DEVOPS_LIVE_ONLY_KINDS.includes(kind);
}

/**
 * The P3-08d Agent family (39 kinds). `core.agent` is published by the frozen
 * `GraphNodeManifestSnapshot`; `core.agent.memory`/`core.agent.memorySelector`
 * ship as P2 wrapper fallbacks; the other 36 are live-catalogue only and carry
 * an in-story fallback manifest (`AGENT_LIVE_ONLY_KIND_SPECS`).
 */
const P3_AGENT_KINDS: readonly string[] = [
  'core.agent',
  'core.agent.chain.basic',
  'core.agent.chain.qa',
  'core.agent.chain.summarization',
  'core.agent.chunking',
  'core.agent.delegationHook',
  'core.agent.embedding',
  'core.agent.guardrail',
  'core.agent.hitl',
  'core.agent.hook',
  'core.agent.informationExtractor',
  'core.agent.inputProcessor',
  'core.agent.langchainCode',
  'core.agent.memory',
  'core.agent.memorySelector',
  'core.agent.outputProcessor',
  'core.agent.rerank',
  'core.agent.response.discord',
  'core.agent.response.slack',
  'core.agent.response.teams',
  'core.agent.response.telegram',
  'core.agent.retriever',
  'core.agent.sandbox',
  'core.agent.scorer',
  'core.agent.scorerSelector',
  'core.agent.skill',
  'core.agent.skillSelector',
  'core.agent.structuredOutputParser',
  'core.agent.subAgent',
  'core.agent.tool',
  'core.agent.toolDeny',
  'core.agent.toolSelector',
  'core.agent.trigger.discord',
  'core.agent.trigger.mcp',
  'core.agent.trigger.slack',
  'core.agent.trigger.teams',
  'core.agent.trigger.telegram',
  'core.agent.vectorStore',
  'core.agent.voice',
];

/** Agent kinds the frozen snapshot does not publish but the wrapper fallback does. */
const P3_AGENT_WRAPPER_FALLBACK_KINDS = ['core.agent.memory', 'core.agent.memorySelector'] as const;

/** Agent kinds whose focused fixture opens read-only or does not complete unattended. */
const P3_AGENT_NON_RUNNABLE_KINDS = [
  'core.agent',
  'core.agent.hitl',
  'core.agent.trigger.mcp',
  'core.agent.trigger.slack',
  'core.agent.trigger.discord',
  'core.agent.trigger.telegram',
  'core.agent.trigger.teams',
  'core.agent.response.slack',
  'core.agent.response.discord',
  'core.agent.response.telegram',
  'core.agent.response.teams',
  'core.agent.voice',
] as const;

/** Agent live-only kinds the frozen snapshot does not publish (in-story fallback seed). */
const P3_AGENT_LIVE_ONLY_KINDS: readonly string[] = AGENT_LIVE_ONLY_KIND_SPECS.map((spec) => spec.kind);

/** Whether a kind is a P3-08d Agent live-only kind. */
function isP3AgentLiveOnlyKind(kind: string): boolean {
  return P3_AGENT_LIVE_ONLY_KINDS.includes(kind);
}

/**
 * The P4-15 port/connector kinds added in P4-01..P4-05 (11 kinds). They postdate
 * the frozen engine-neutral `GraphNodeManifestSnapshot`, so each ships workflow
 * and configuration stories backed by an in-story fallback manifest
 * (`P4_LIVE_ONLY_KIND_SPECS`) while the live catalogue remains authoritative.
 */
const P4_LIVE_ONLY_KINDS: readonly string[] = P4_LIVE_ONLY_KIND_SPECS.map((spec) => spec.kind);

/** Whether a kind is one of the P4-15 live-only port/connector kinds. */
function isP4LiveOnlyKind(kind: string): boolean {
  return P4_LIVE_ONLY_KINDS.includes(kind);
}

/**
 * Storage/Triggers/Comms/DevOps kinds whose Play needs an external service, the
 * host shell, or a live event source. Their coverage fixture opens read-only
 * with a stated limitation.
 */
const P3_STORAGE_TRIGGER_COMMS_DEVOPS_NON_RUNNABLE_KINDS = [
  'core.storage.postgres',
  'core.storage.mySql',
  'core.storage.microsoftSql',
  'core.storage.redis',
  'core.storage.rabbitmq',
  'core.storage.s3',
  'core.storage.awsS3',
  'core.storage.googleCloudStorage',
  'core.storage.azureStorage',
  'core.trigger.chat',
  'core.trigger.rabbitmq',
  'core.trigger.redis',
  'core.trigger.sse',
  'core.trigger.postgres',
  'core.comms.slack',
  'core.comms.telegram',
  'core.comms.teams',
  'core.comms.gmail',
  'core.comms.emailSend',
  'core.comms.discord',
  'core.comms.whatsApp',
  'core.comms.microsoftOutlook',
  'core.devops.executeCommand',
  'core.devops.ftp',
  'core.devops.github',
  'core.devops.gitlab',
] as const;

/**
 * Flow/Loops/Utility kinds whose Play needs an external prerequisite. The
 * execute-sub-workflow node needs a target child workflow and engine access, so
 * its coverage document opens read-only with a stated limitation.
 */
const P3_FLOW_LOOPS_UTILITY_NON_RUNNABLE_KINDS = ['core.flow.executeSubWorkflow'] as const;

/** Kinds whose execution needs an external service or the host filesystem. */
const P3_NON_RUNNABLE_KINDS = [
  'core.io.airtable',
  'core.io.confluence',
  'core.io.googleCalendar',
  'core.io.googleDocs',
  'core.io.googleSheets',
  'core.io.graphql',
  'core.io.jira',
  'core.io.microsoftExcel',
  'core.io.microsoftSharePoint',
  'core.io.readBinaryFile',
  'core.io.readBinaryFiles',
  'core.io.readPDF',
  'core.io.readWriteFile',
  'core.io.writeBinaryFile',
] as const;

/** Kinds the Storybook configuration stories export (`name` is the kind). */
function configStoryKinds(): string[] {
  return Object.values(configStories)
    .map((value) => (value as { name?: unknown } | undefined)?.name)
    .filter((name): name is string => typeof name === 'string' && name.includes('.'));
}

describe('Storybook node catalogue coverage (R8)', () => {
  const fallbackKinds = GRAPH_BUILT_IN_NODE_MANIFEST_KINDS;
  const workflowKinds = NODE_WORKFLOWS.map((spec) => spec.kind);

  it('derives the fallback kind list from the snapshot', () => {
    expect(fallbackKinds).toHaveLength(GRAPH_BUILT_IN_NODE_MANIFEST_SNAPSHOT.length);
    expect(new Set(fallbackKinds).size).toBe(fallbackKinds.length);
  });

  it('has a workflow story for every fallback kind (no missing entries)', () => {
    const missing = fallbackKinds.filter((kind) => !workflowKinds.includes(kind));
    expect(missing).toEqual([]);
  });

  it('has a configuration story for every fallback kind (no missing entries)', () => {
    const configured = configStoryKinds();
    const missing = fallbackKinds.filter((kind) => !configured.includes(kind));
    expect(missing).toEqual([]);
  });

  it('does not declare a workflow spec for a kind the fallback does not publish (no stale entries)', () => {
    const configured = configStoryKinds();
    // Five allowlisted live-only families are legitimate exceptions to the
    // fallback-subset check: the six P2 wrapper kinds, the 39 P3-08a
    // Boundary/Data/IO kinds, the P3-08b Flow/Loops/Utility kinds that are
    // absent from the frozen snapshot, the 30 P3-08c
    // Storage/Triggers/Comms/DevOps live-only kinds, and the 36 P3-08d Agent
    // live-only kinds. Any other extra kind stays stale.
    const liveOnly = (kind: string) =>
      isWrapperLiveOnlyKind(kind) ||
      isP3BoundaryDataIoKind(kind) ||
      isP3FlowLoopsUtilityLiveOnlyKind(kind) ||
      isP3StorageTriggerCommsDevopsLiveOnlyKind(kind) ||
      isP3AgentLiveOnlyKind(kind) ||
      isP4LiveOnlyKind(kind);
    const staleWorkflows = workflowKinds.filter((kind) => !fallbackKinds.includes(kind) && !liveOnly(kind));
    const staleConfigs = configured.filter((kind) => !fallbackKinds.includes(kind) && !liveOnly(kind));
    expect(staleWorkflows).toEqual([]);
    expect(staleConfigs).toEqual([]);
  });

  it('pins the live-only allowlist to exactly the six P2 wrapper kinds', () => {
    expect(WRAPPER_LIVE_ONLY_KINDS).toHaveLength(6);
    expect(new Set(WRAPPER_LIVE_ONLY_KINDS).size).toBe(WRAPPER_LIVE_ONLY_KINDS.length);

    const configured = configStoryKinds();
    for (const kind of WRAPPER_LIVE_ONLY_KINDS) {
      // Truly live-only: absent from the engine-neutral offline snapshot...
      expect(fallbackKinds).not.toContain(kind);
      // ...yet present in both story surfaces the allowlist covers.
      expect(workflowKinds).toContain(kind);
      expect(configured).toContain(kind);
    }
  });

  it('exports a configuration story object for each P2 wrapper kind', () => {
    for (const [exportName, kind] of Object.entries(WRAPPER_CONFIG_STORY_EXPORTS)) {
      const story = (configStories as Record<string, unknown>)[exportName] as
        { name?: unknown; render?: unknown } | undefined;

      expect(story).toBeDefined();
      expect(typeof story).toBe('object');
      expect(story?.name).toBe(kind);
      expect(typeof story?.render).toBe('function');
    }
  });

  it('carries a mastra workflow entry for each live-only wrapper kind', () => {
    for (const kind of WRAPPER_LIVE_ONLY_KINDS) {
      const spec = NODE_WORKFLOWS.find((entry) => entry.kind === kind);

      expect(spec).toBeDefined();
      expect(spec?.engine).toBe('mastra');
    }
  });

  it('rejects the retired structural kinds as stale story specs', () => {
    for (const retired of ['core.flow.merge', 'core.flow.parallel', 'core.flow.return']) {
      expect(fallbackKinds).not.toContain(retired);
      expect(workflowKinds).not.toContain(retired);
      expect(configStoryKinds()).not.toContain(retired);
    }
  });
});

describe('P3-08a Boundary/Data/IO story coverage (39 kinds)', () => {
  const kinds = P3_BOUNDARY_DATA_IO_KINDS;
  const workflowKinds = NODE_WORKFLOWS.map((spec) => spec.kind);
  const configStoryNames = Object.values(configStories)
    .map((value) => (value as { name?: unknown } | undefined)?.name)
    .filter((name): name is string => typeof name === 'string');

  it('registers exactly the 39 Boundary/Data/IO family kinds', () => {
    expect(kinds).toHaveLength(39);
    expect(new Set(kinds).size).toBe(kinds.length);
  });

  it('has a workflow story for every Boundary/Data/IO kind', () => {
    const missing = kinds.filter((kind) => !workflowKinds.includes(kind));
    expect(missing).toEqual([]);
  });

  it('has a configuration story for every Boundary/Data/IO kind', () => {
    const missing = kinds.filter((kind) => !configStoryNames.includes(kind));
    expect(missing).toEqual([]);
  });

  it('opens the P3-06 central fixture for each Boundary/Data/IO kind', () => {
    const missing = kinds.filter((kind) => {
      const spec = NODE_WORKFLOWS.find((entry) => entry.kind === kind);
      return !spec?.fixture;
    });
    expect(missing).toEqual([]);
  });

  it('disables Run and states the limit for external-service/host-filesystem kinds', () => {
    for (const kind of P3_NON_RUNNABLE_KINDS) {
      const spec = NODE_WORKFLOWS.find((entry) => entry.kind === kind);
      expect(spec?.runnable).toBe(false);
      expect(typeof spec?.limitation).toBe('string');
      expect((spec?.limitation ?? '').length).toBeGreaterThan(0);
    }
  });

  it('keeps every other Boundary/Data/IO kind runnable', () => {
    const nonRunnable = new Set<string>(P3_NON_RUNNABLE_KINDS);
    const notRunnable = kinds.filter((kind) => {
      if (nonRunnable.has(kind)) return false;
      return NODE_WORKFLOWS.find((entry) => entry.kind === kind)?.runnable !== true;
    });
    expect(notRunnable).toEqual([]);
  });
});

describe('P3-08b Flow/Loops/Utility story coverage (14 kinds)', () => {
  const kinds = P3_FLOW_LOOPS_UTILITY_KINDS;
  const fallbackKinds = GRAPH_BUILT_IN_NODE_MANIFEST_KINDS;
  const workflowKinds = NODE_WORKFLOWS.map((spec) => spec.kind);
  const configStoryNames = Object.values(configStories)
    .map((value) => (value as { name?: unknown } | undefined)?.name)
    .filter((name): name is string => typeof name === 'string');

  it('registers exactly the 14 Flow/Loops/Utility family kinds', () => {
    expect(kinds).toHaveLength(14);
    expect(new Set(kinds).size).toBe(kinds.length);
  });

  it('has a workflow story for every Flow/Loops/Utility kind', () => {
    const missing = kinds.filter((kind) => !workflowKinds.includes(kind));
    expect(missing).toEqual([]);
  });

  it('has a configuration story for every Flow/Loops/Utility kind', () => {
    const missing = kinds.filter((kind) => !configStoryNames.includes(kind));
    expect(missing).toEqual([]);
  });

  it('opens a fixture for each Flow/Loops/Utility kind', () => {
    const missing = kinds.filter((kind) => {
      const spec = NODE_WORKFLOWS.find((entry) => entry.kind === kind);
      return !spec?.fixture;
    });
    expect(missing).toEqual([]);
  });

  it('disables Run and states the limit for the execute-sub-workflow kind', () => {
    for (const kind of P3_FLOW_LOOPS_UTILITY_NON_RUNNABLE_KINDS) {
      const spec = NODE_WORKFLOWS.find((entry) => entry.kind === kind);
      expect(spec?.runnable).toBe(false);
      expect(typeof spec?.limitation).toBe('string');
      expect((spec?.limitation ?? '').length).toBeGreaterThan(0);
    }
  });

  it('keeps every other Flow/Loops/Utility kind runnable', () => {
    const nonRunnable = new Set<string>(P3_FLOW_LOOPS_UTILITY_NON_RUNNABLE_KINDS);
    const notRunnable = kinds.filter((kind) => {
      if (nonRunnable.has(kind)) return false;
      return NODE_WORKFLOWS.find((entry) => entry.kind === kind)?.runnable !== true;
    });
    expect(notRunnable).toEqual([]);
  });

  it('covers the live-only executeSubWorkflow kind with an in-story fallback manifest', () => {
    const liveOnly = P3_FLOW_LOOPS_UTILITY_LIVE_ONLY_KINDS;
    expect(liveOnly).toEqual(['core.flow.executeSubWorkflow']);

    for (const kind of liveOnly) {
      // Truly live-only: absent from the engine-neutral offline snapshot...
      expect(fallbackKinds).not.toContain(kind);
      // ...yet present in both story surfaces plus the offline fallback seed.
      expect(workflowKinds).toContain(kind);
      expect(configStoryNames).toContain(kind);
      expect(FLOW_LOOPS_UTILITY_LIVE_ONLY_KIND_SPECS.map((spec) => spec.kind)).toContain(kind);
    }
  });

  it('publishes the other 13 Flow/Loops/Utility kinds in the offline snapshot', () => {
    const snapshotCovered = kinds.filter((kind) => !isP3FlowLoopsUtilityLiveOnlyKind(kind));
    expect(snapshotCovered).toHaveLength(13);
    expect(snapshotCovered.filter((kind) => !fallbackKinds.includes(kind))).toEqual([]);
  });
});

describe('P3-08c Storage/Triggers/Comms/DevOps story coverage (36 kinds)', () => {
  const kinds = P3_STORAGE_TRIGGER_COMMS_DEVOPS_KINDS;
  const fallbackKinds = GRAPH_BUILT_IN_NODE_MANIFEST_KINDS;
  const workflowKinds = NODE_WORKFLOWS.map((spec) => spec.kind);
  const configStoryNames = Object.values(configStories)
    .map((value) => (value as { name?: unknown } | undefined)?.name)
    .filter((name): name is string => typeof name === 'string');

  it('registers exactly the 36 Storage/Triggers/Comms/DevOps family kinds', () => {
    expect(kinds).toHaveLength(36);
    expect(new Set(kinds).size).toBe(kinds.length);
  });

  it('has a workflow story for every Storage/Triggers/Comms/DevOps kind', () => {
    const missing = kinds.filter((kind) => !workflowKinds.includes(kind));
    expect(missing).toEqual([]);
  });

  it('has a configuration story for every Storage/Triggers/Comms/DevOps kind', () => {
    const missing = kinds.filter((kind) => !configStoryNames.includes(kind));
    expect(missing).toEqual([]);
  });

  it('opens a fixture for each Storage/Triggers/Comms/DevOps kind', () => {
    const missing = kinds.filter((kind) => {
      const spec = NODE_WORKFLOWS.find((entry) => entry.kind === kind);
      return !spec?.fixture;
    });
    expect(missing).toEqual([]);
  });

  it('disables Run and states the loopback/live-service limit for non-runnable kinds', () => {
    for (const kind of P3_STORAGE_TRIGGER_COMMS_DEVOPS_NON_RUNNABLE_KINDS) {
      const spec = NODE_WORKFLOWS.find((entry) => entry.kind === kind);
      expect(spec?.runnable).toBe(false);
      expect(typeof spec?.limitation).toBe('string');
      expect((spec?.limitation ?? '').length).toBeGreaterThan(0);
    }
  });

  it('keeps every other Storage/Triggers/Comms/DevOps kind runnable', () => {
    const nonRunnable = new Set<string>(P3_STORAGE_TRIGGER_COMMS_DEVOPS_NON_RUNNABLE_KINDS);
    const notRunnable = kinds.filter((kind) => {
      if (nonRunnable.has(kind)) return false;
      return NODE_WORKFLOWS.find((entry) => entry.kind === kind)?.runnable !== true;
    });
    expect(notRunnable).toEqual([]);
  });

  it('covers exactly the 30 live-only kinds with an in-story fallback manifest', () => {
    const liveOnly = P3_STORAGE_TRIGGER_COMMS_DEVOPS_LIVE_ONLY_KINDS;
    expect(liveOnly).toHaveLength(30);
    expect(new Set(liveOnly).size).toBe(liveOnly.length);

    for (const kind of liveOnly) {
      // Truly live-only: absent from the engine-neutral offline snapshot...
      expect(fallbackKinds).not.toContain(kind);
      // ...yet present in both story surfaces plus the offline fallback seed.
      expect(workflowKinds).toContain(kind);
      expect(configStoryNames).toContain(kind);
      expect(liveOnly).toContain(kind);
    }
  });

  it('publishes the other 6 trigger kinds in the offline snapshot', () => {
    const snapshotCovered = kinds.filter((kind) => !isP3StorageTriggerCommsDevopsLiveOnlyKind(kind));
    expect(snapshotCovered).toHaveLength(6);
    expect(snapshotCovered.filter((kind) => !fallbackKinds.includes(kind))).toEqual([]);
    expect(snapshotCovered.filter((kind) => kind.startsWith('core.trigger.'))).toHaveLength(6);
  });
});

describe('P3-08d Agent story coverage (39 kinds)', () => {
  const kinds = P3_AGENT_KINDS;
  const fallbackKinds = GRAPH_BUILT_IN_NODE_MANIFEST_KINDS;
  const workflowKinds = NODE_WORKFLOWS.map((spec) => spec.kind);
  const configStoryNames = Object.values(configStories)
    .map((value) => (value as { name?: unknown } | undefined)?.name)
    .filter((name): name is string => typeof name === 'string');

  it('registers exactly the 39 Agent family kinds', () => {
    expect(kinds).toHaveLength(39);
    expect(new Set(kinds).size).toBe(kinds.length);
  });

  it('has a working-workflow story for every Agent kind', () => {
    const missing = kinds.filter((kind) => !workflowKinds.includes(kind));
    expect(missing).toEqual([]);
  });

  it('has a configuration story for every Agent kind', () => {
    const missing = kinds.filter((kind) => !configStoryNames.includes(kind));
    expect(missing).toEqual([]);
  });

  it('opens a focused Mastra fixture for each Agent kind', () => {
    const missing = kinds.filter((kind) => {
      const spec = NODE_WORKFLOWS.find((entry) => entry.kind === kind);
      return !spec?.fixture || spec.engine !== 'mastra';
    });
    expect(missing).toEqual([]);
  });

  it('disables Run and states the reason for the non-runnable Agent kinds', () => {
    for (const kind of P3_AGENT_NON_RUNNABLE_KINDS) {
      const spec = NODE_WORKFLOWS.find((entry) => entry.kind === kind);
      expect(spec?.runnable).toBe(false);
      expect(typeof spec?.limitation).toBe('string');
      expect((spec?.limitation ?? '').length).toBeGreaterThan(0);
    }
  });

  it('keeps every other Agent kind runnable on the mocked/configured Mastra model', () => {
    const nonRunnable = new Set<string>(P3_AGENT_NON_RUNNABLE_KINDS);
    const notRunnable = kinds.filter((kind) => {
      if (nonRunnable.has(kind)) return false;
      return NODE_WORKFLOWS.find((entry) => entry.kind === kind)?.runnable !== true;
    });
    expect(notRunnable).toEqual([]);
  });

  it('covers the 36 live-only Agent kinds with an in-story fallback manifest', () => {
    const liveOnly = P3_AGENT_LIVE_ONLY_KINDS;
    expect(liveOnly).toHaveLength(36);
    expect(new Set(liveOnly).size).toBe(liveOnly.length);

    for (const kind of liveOnly) {
      // Truly live-only: absent from the engine-neutral offline snapshot...
      expect(fallbackKinds).not.toContain(kind);
      // ...yet present in both story surfaces plus the offline fallback seed.
      expect(workflowKinds).toContain(kind);
      expect(configStoryNames).toContain(kind);
      expect(liveOnly).toContain(kind);
    }
  });

  it('covers the wrapper-fallback Agent kinds and the snapshot root', () => {
    for (const kind of P3_AGENT_WRAPPER_FALLBACK_KINDS) {
      expect(fallbackKinds).not.toContain(kind);
      expect(isWrapperLiveOnlyKind(kind)).toBe(true);
      expect(workflowKinds).toContain(kind);
      expect(configStoryNames).toContain(kind);
    }

    // The family root is the one Agent kind the frozen snapshot publishes.
    expect(fallbackKinds).toContain('core.agent');
    expect(workflowKinds).toContain('core.agent');
    expect(configStoryNames).toContain('core.agent');
  });

  it('accounts for all 39 Agent kinds across snapshot, wrapper and live-only fallbacks', () => {
    const snapshotRoot = 1;
    const wrapperFallback = P3_AGENT_WRAPPER_FALLBACK_KINDS.length;
    const liveOnlyFallback = P3_AGENT_LIVE_ONLY_KINDS.length;
    expect(snapshotRoot + wrapperFallback + liveOnlyFallback).toBe(kinds.length);
  });
});

describe('P4-15 port/connector story coverage (11 kinds)', () => {
  const kinds = P4_LIVE_ONLY_KINDS;
  const fallbackKinds = GRAPH_BUILT_IN_NODE_MANIFEST_KINDS;
  const workflowKinds = NODE_WORKFLOWS.map((spec) => spec.kind);
  const configStoryNames = Object.values(configStories)
    .map((value) => (value as { name?: unknown } | undefined)?.name)
    .filter((name): name is string => typeof name === 'string');

  it('registers exactly the 11 P4 port/connector kinds', () => {
    expect(kinds).toHaveLength(11);
    expect(new Set(kinds).size).toBe(kinds.length);
  });

  it('has a workflow story for every P4 kind', () => {
    const missing = kinds.filter((kind) => !workflowKinds.includes(kind));
    expect(missing).toEqual([]);
  });

  it('has a configuration story for every P4 kind', () => {
    const missing = kinds.filter((kind) => !configStoryNames.includes(kind));
    expect(missing).toEqual([]);
  });

  it('opens a generated coverage fixture for each P4 kind', () => {
    const missing = kinds.filter((kind) => {
      const spec = NODE_WORKFLOWS.find((entry) => entry.kind === kind);
      return !spec?.fixture || !spec.fixture.startsWith('fixture-kind-');
    });
    expect(missing).toEqual([]);
  });

  it('pins each P4 workflow story to the manifest-derived fixture id', () => {
    for (const kind of kinds) {
      const slug = kind.replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '');
      const spec = NODE_WORKFLOWS.find((entry) => entry.kind === kind);
      expect(spec?.fixture).toBe(`fixture-kind-${slug}`);
    }
  });

  it('disables Run and states a documented limitation for every P4 kind', () => {
    for (const kind of kinds) {
      const spec = NODE_WORKFLOWS.find((entry) => entry.kind === kind);
      expect(spec?.runnable).toBe(false);
      expect(typeof spec?.limitation).toBe('string');
      expect((spec?.limitation ?? '').length).toBeGreaterThan(0);
    }
  });

  it('covers each P4 kind with an in-story fallback manifest and no snapshot entry', () => {
    for (const kind of kinds) {
      expect(fallbackKinds).not.toContain(kind);
      expect(workflowKinds).toContain(kind);
      expect(configStoryNames).toContain(kind);
      expect(P4_LIVE_ONLY_KIND_SPECS.map((spec) => spec.kind)).toContain(kind);
    }
  });

  it('exposes the P4-01 Wait resume modes and P4-02 merge modes on the enhanced kinds', () => {
    const merge = P4_ENHANCED_KIND_SPECS.find((spec) => spec.kind === 'core.data.merge');
    expect(merge?.options?.['mode']).toEqual([
      'append',
      'combine',
      'mergeByKey',
      'mergeByIndex',
      'chooseBranch',
      'multiplex',
    ]);
    const wait = P4_ENHANCED_KIND_SPECS.find((spec) => spec.kind === 'core.flow.delay');
    expect(wait?.options?.['resumeOn']).toEqual(['duration', 'date', 'webhook']);

    // The enhanced kinds keep both story surfaces; delay is a snapshot kind and
    // merge ships as a P3-08a live-only kind with an in-story fallback manifest.
    expect(fallbackKinds).toContain('core.flow.delay');
    expect(isP3BoundaryDataIoKind('core.data.merge')).toBe(true);
    for (const kind of ['core.data.merge', 'core.flow.delay']) {
      expect(workflowKinds).toContain(kind);
      expect(configStoryNames).toContain(kind);
    }
  });
});

/** Minimal manifest literal for the helper tests. */
function manifest(kind: string): GraphNodeManifest {
  return { kind } as GraphNodeManifest;
}

describe('graph node story catalogue (live with offline fallback)', () => {
  const offline = [manifest('core.flow.if'), manifest('core.flow.switch')];

  it('serves the live catalogue when it answers', () => {
    const live = [manifest('backend.extra')];
    expect(selectGraphNodeCatalogue(live, offline)).toBe(live);
    expect(selectGraphNodeCatalogue([], offline)).toBe(offline);
    expect(findGraphNodeManifest(live, 'backend.extra')).toEqual(manifest('backend.extra'));
    expect(findGraphNodeManifest(live, 'missing')).toBeUndefined();
  });

  it('falls back to the offline snapshot and reports the failure when the backend is down', async () => {
    const catalogue = await loadGraphNodeStoryCatalogue(
      'http://backend.test',
      offline,
      vi.fn(async () => {
        throw new Error('connect ECONNREFUSED');
      }) as unknown as typeof fetch
    );

    expect(catalogue.source).toBe('offline');
    expect(catalogue.manifests).toBe(offline);
    expect(catalogue.failure).toMatchObject({ kind: 'backend-down' });
  });

  it('accepts a bare manifest array from the live backend', async () => {
    const live = [manifest('live.kind')];
    const catalogue = await loadGraphNodeStoryCatalogue(
      'http://backend.test/',
      offline,
      vi.fn(async () => ({ ok: true, json: async () => live })) as unknown as typeof fetch
    );

    expect(catalogue.source).toBe('live');
    expect(catalogue.manifests).toEqual(live);
    expect(catalogue.failure).toBeNull();
  });

  it('accepts a `nodes` envelope from the live backend', async () => {
    const live = [manifest('live.kind')];
    const catalogue = await loadGraphNodeStoryCatalogue(
      'http://backend.test',
      offline,
      vi.fn(async () => ({ ok: true, json: async () => ({ nodes: live }) })) as unknown as typeof fetch
    );

    expect(catalogue.manifests).toEqual(live);
  });

  it('falls back on an out-of-contract payload and reports malformed-response', async () => {
    const catalogue = await loadGraphNodeStoryCatalogue(
      'http://backend.test',
      offline,
      vi.fn(async () => ({ ok: true, json: async () => ({ unexpected: true }) })) as unknown as typeof fetch
    );

    expect(catalogue.source).toBe('offline');
    expect(catalogue.manifests).toBe(offline);
    expect(catalogue.failure).toMatchObject({ kind: 'malformed-response' });
  });

  it('falls back on a non-2xx answer and reports backend-down', async () => {
    const catalogue = await loadGraphNodeStoryCatalogue(
      'http://backend.test',
      offline,
      vi.fn(async () => ({ ok: false, status: 503, json: async () => undefined })) as unknown as typeof fetch
    );

    expect(catalogue.source).toBe('offline');
    expect(catalogue.failure).toMatchObject({ kind: 'backend-down' });
  });
});
