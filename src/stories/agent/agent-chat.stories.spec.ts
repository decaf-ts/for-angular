// MIGRATION NOTES: local story title is "Components/Agent/Agent Chat" and component is AgentChatHostComponent; upstream title/category assertion adapted.
import { vi } from 'vitest';
import type { GraphRunEventEnvelope } from '@decaf-ts/as-graph/shared';
import { GraphExecutionEventType } from '@decaf-ts/as-graph/shared';

import { GraphBackendUnavailableError } from '@decaf-ts/for-angular/diagrams';
import { AGENT_CHAT_TRANSPORT } from '@decaf-ts/for-angular/agent';
import type { AgentChatSendRequest, AgentChatTransport, AgentChatTransportHandlers } from '@decaf-ts/for-angular/agent';
import stories, {
  DarkMode,
  Default,
  backendUnavailable,
  composedSurface,
  conversationThroughTime,
  errorRoundtrip,
  knowledgeBase,
  replayConversation,
  slowRoundtrip,
  structuredObject,
} from './agent-chat.stories';

type TransportStub = AgentChatTransport & {
  script: {
    steps: {
      delayMs: number;
      type: GraphExecutionEventType;
      payload?: Record<string, unknown>;
      error?: { name: string; message: string };
      nodeId?: string;
    }[];
    throwOnSend?: boolean;
  };
};

function sendRequest(): AgentChatSendRequest {
  return {
    message: 'hello',
    attachments: [],
    knowledgeSourceIds: [],
    sessionId: 'session-1',
    userId: 'user-1',
  };
}

function recordingHandlers(): AgentChatTransportHandlers & {
  events: GraphRunEventEnvelope[];
  terminals: GraphRunEventEnvelope[];
  errors: unknown[];
  callbacks: string[];
} {
  const events: GraphRunEventEnvelope[] = [];
  const terminals: GraphRunEventEnvelope[] = [];
  const errors: unknown[] = [];
  const callbacks: string[] = [];
  return {
    events,
    terminals,
    errors,
    callbacks,
    onEvent: (e) => {
      events.push(e);
      callbacks.push(`event:${e.type}`);
    },
    onTerminal: (e) => {
      terminals.push(e);
      callbacks.push(`terminal:${e.type}`);
    },
    onError: (error) => {
      errors.push(error);
      callbacks.push('error');
    },
  };
}

function storyMetadataProviders(): unknown[] {
  let accumulated: Record<string, unknown> = {};
  const decorators = (stories.decorators ?? []) as unknown as Array<
    (s: () => Record<string, unknown>) => Record<string, unknown>
  >;
  for (const decorator of decorators) {
    accumulated = {
      ...accumulated,
      ...decorator(() => accumulated),
    };
  }
  const rendered = accumulated as {
    applicationConfig?: { providers?: unknown[] };
    moduleMetadata?: { providers?: unknown[] };
  };
  return [...(rendered.applicationConfig?.providers ?? []), ...(rendered.moduleMetadata?.providers ?? [])];
}

function scriptedTransportFromStories(): TransportStub {
  const provider = storyMetadataProviders().find(
    (entry) =>
      typeof entry === 'object' && entry !== null && (entry as { provide?: unknown }).provide === AGENT_CHAT_TRANSPORT
  ) as { provide: unknown; useValue: TransportStub } | undefined;

  expect(provider).toBeDefined();
  expect(provider?.useValue).toBeDefined();
  expect(typeof provider?.useValue.send).toBe('function');
  expect(typeof provider?.useValue.replay).toBe('function');
  expect(typeof provider?.useValue.cancel).toBe('function');
  return provider!.useValue;
}

const ANSWER_SCRIPT: TransportStub['script']['steps'] = [
  { delayMs: 5, type: GraphExecutionEventType.WORKFLOW_STARTED },
  { delayMs: 5, type: GraphExecutionEventType.NODE_QUEUED, nodeId: 'chat-1' },
  { delayMs: 5, type: GraphExecutionEventType.NODE_COMPLETED, nodeId: 'chat-1' },
  {
    delayMs: 5,
    type: GraphExecutionEventType.NODE_OUTPUT,
    nodeId: 'agent-1',
    payload: { response: 'the scripted answer' },
  },
  { delayMs: 5, type: GraphExecutionEventType.GRAPH_RUN_LOG },
  { delayMs: 5, type: GraphExecutionEventType.WORKFLOW_COMPLETED },
];

describe('agent-chat.stories — smoke contract', () => {
  it('exposes the Agent/Chat story file with its stories', () => {
    expect(stories.title).toBe('Components/Agent/Agent Chat');
    expect(stories.component).toBeDefined();
    expect(Default).toBeDefined();
    expect(DarkMode).toBeDefined();
    expect(conversationThroughTime).toBeDefined();
    expect(structuredObject).toBeDefined();
    expect(knowledgeBase).toBeDefined();
    expect(errorRoundtrip).toBeDefined();
    expect(backendUnavailable).toBeDefined();
    expect(replayConversation).toBeDefined();
    expect(slowRoundtrip).toBeDefined();
    expect(composedSurface).toBeDefined();
  });

  it('keeps the model catalogue and default model in meta args', () => {
    const args = stories.args as {
      models: { id: string; reasoning?: { efforts: unknown[] } }[];
      defaultModelId: string;
    };
    expect(args.defaultModelId).toBe('gpt-5');
    expect(args.models.map((model) => model.id)).toEqual(['gpt-5', 'claude-4', 'local', 'community-small']);
    expect(args.models.filter((model) => model.reasoning)).toHaveLength(3);
  });

  it('wires the composed composed-surface story args', () => {
    const args = composedSurface.args as {
      suggestions: string[];
      slashCommands: { name: string; description?: string }[];
      models: { id: string; name: string; provider?: string }[];
      reply: string;
    };

    expect(args.suggestions).toEqual([
      'Summarize the last quarter',
      'Show me the full roundtrip',
      'Extract invoice INV-2026-0142',
    ]);
    expect(args.slashCommands.map((command) => command.name)).toEqual(['summarize', 'extract']);
    expect(args.models.map((model) => model.id)).toEqual(['demo-fast', 'demo-reasoning']);
    expect(args.reply).toContain('composed from the chat suite');
  });

  it('wires each scripted scenario arg', () => {
    expect(errorRoundtrip.args).toMatchObject({ fail: true });
    expect(backendUnavailable.args).toMatchObject({ throwOnSend: true });
    expect(replayConversation.args).toMatchObject({ replayRunId: 'scripted-run-replay' });
    expect(slowRoundtrip.args).toMatchObject({ delayMs: 1200 });
    expect(structuredObject.args?.structured).toMatchObject({ invoiceNumber: 'INV-2026-0142' });
  });

  it('wires the scripted transport into the story metadata', () => {
    expect(scriptedTransportFromStories()).toBeDefined();
  });

  describe('ScriptedAgentChatTransport', () => {
    afterEach(() => {
      vi.useRealTimers();
    });

    function mount(): TransportStub {
      return scriptedTransportFromStories();
    }

    it('streams a full script (started → … → completed) with per-step delays', async () => {
      vi.useFakeTimers();
      const transport = mount();
      transport.script = { steps: ANSWER_SCRIPT.map((step) => ({ ...step })) };

      const handlers = recordingHandlers();
      const descriptor = await transport.send(sendRequest(), handlers);

      expect(descriptor.runId).toMatch(/^scripted-run-/);
      expect(descriptor.eventsUrl).toContain(descriptor.runId);
      expect(handlers.events).toHaveLength(0);

      await vi.advanceTimersByTimeAsync(5);
      expect(handlers.events.map((e) => e.type)).toEqual([GraphExecutionEventType.WORKFLOW_STARTED]);

      await vi.advanceTimersByTimeAsync(24);
      expect(handlers.events.map((e) => e.type)).toEqual([
        GraphExecutionEventType.WORKFLOW_STARTED,
        GraphExecutionEventType.NODE_QUEUED,
        GraphExecutionEventType.NODE_COMPLETED,
        GraphExecutionEventType.NODE_OUTPUT,
        GraphExecutionEventType.GRAPH_RUN_LOG,
      ]);
      expect(handlers.terminals).toHaveLength(0);

      await vi.advanceTimersByTimeAsync(5);
      expect(handlers.events.map((e) => e.type)).toEqual([
        GraphExecutionEventType.WORKFLOW_STARTED,
        GraphExecutionEventType.NODE_QUEUED,
        GraphExecutionEventType.NODE_COMPLETED,
        GraphExecutionEventType.NODE_OUTPUT,
        GraphExecutionEventType.GRAPH_RUN_LOG,
        GraphExecutionEventType.WORKFLOW_COMPLETED,
      ]);
      expect(handlers.terminals).toHaveLength(1);
      expect(handlers.terminals[0].type).toBe(GraphExecutionEventType.WORKFLOW_COMPLETED);
    });

    it('honours cancel: pending steps are replaced by a cancelled terminal', async () => {
      vi.useFakeTimers();
      const transport = mount();
      transport.script = { steps: ANSWER_SCRIPT.map((step) => ({ ...step })) };

      const handlers = recordingHandlers();
      const { runId } = await transport.send(sendRequest(), handlers);
      await transport.cancel(runId);

      await vi.advanceTimersByTimeAsync(40);

      const types = handlers.events.map((e) => e.type);
      expect(types).not.toContain(GraphExecutionEventType.WORKFLOW_STARTED);
      expect(types).not.toContain(GraphExecutionEventType.NODE_OUTPUT);
      expect(types).not.toContain(GraphExecutionEventType.NODE_QUEUED);
      expect(types).toContain(GraphExecutionEventType.WORKFLOW_CANCELLED);
      expect(handlers.terminals.map((e) => e.type)).toContain(GraphExecutionEventType.WORKFLOW_CANCELLED);
      expect(handlers.terminals[0].type).toBe(GraphExecutionEventType.WORKFLOW_CANCELLED);
    });

    it('rejects the send with GraphBackendUnavailableError when the script throws', async () => {
      const transport = mount();
      transport.script = { steps: [], throwOnSend: true };

      await expect(transport.send(sendRequest(), recordingHandlers())).rejects.toThrow(GraphBackendUnavailableError);
    });

    it('reports failed workflow errors in order and still delivers the terminal', async () => {
      vi.useFakeTimers();
      const transport = mount();
      transport.script = {
        steps: [
          {
            delayMs: 5,
            type: GraphExecutionEventType.WORKFLOW_FAILED,
            error: { name: 'MastraAgentError', message: 'The agent run failed.' },
          },
        ],
      };
      const handlers = recordingHandlers();
      await transport.send(sendRequest(), handlers);
      await vi.advanceTimersByTimeAsync(5);
      expect(handlers.errors).toHaveLength(1);
      expect(handlers.callbacks).toEqual([
        `event:${GraphExecutionEventType.WORKFLOW_FAILED}`,
        'error',
        `terminal:${GraphExecutionEventType.WORKFLOW_FAILED}`,
      ]);
    });

    it('replays the current script under the recorded run id', async () => {
      vi.useFakeTimers();
      const transport = mount();
      transport.script = { steps: ANSWER_SCRIPT.map((step) => ({ ...step })) };
      const handlers = recordingHandlers();
      await transport.replay({ runId: 'recorded-run-1', eventsUrl: '/graph/runs/recorded-run-1/events' }, handlers);
      await vi.advanceTimersByTimeAsync(40);
      expect(handlers.events.map((event) => event.runId)).toEqual(Array(6).fill('recorded-run-1'));
      expect(handlers.terminals.map((event) => event.type)).toEqual([GraphExecutionEventType.WORKFLOW_COMPLETED]);
    });
  });
});
