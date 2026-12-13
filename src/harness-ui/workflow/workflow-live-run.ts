import type {
  WorkflowBlockResult,
  WorkflowRunEvent,
  WorkflowRunEventType,
  WorkflowRunStatus,
  WorkflowRunView,
} from "../api/types";

/**
 * @description Per-block lifecycle state derived from a run's event stream.
 * @summary `output` accumulates streamed `workflow/chunk` text while a block is
 * running; `logs` holds the block-scoped `workflow/log` and `workflow/notify`
 * lines.
 * @interface WorkflowLiveBlock
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/workflow
 */
export interface WorkflowLiveBlock {
  nodeId: string;
  kind?: string;
  status: string;
  output: string;
  logs: string[];
  error?: string;
  startedAt?: number;
  endedAt?: number;
}

/**
 * @description One ordered run-log entry derived from a lifecycle event.
 * @interface WorkflowLiveLogEntry
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/workflow
 */
export interface WorkflowLiveLogEntry {
  seq: number;
  ts: number;
  type: WorkflowRunEventType;
  blockId?: string;
  text?: string;
  status?: string;
  error?: string;
}

/**
 * @description Live view of a workflow run assembled from streamed events.
 * @summary This is the UI-friendly projection of the backend `workflow/*`
 * stream: run status, pending gate, elapsed bounds, per-block progress, and an
 * ordered log. It is reconciled with the authoritative {@link WorkflowRunView}
 * for final costs and persisted results.
 * @interface WorkflowLiveRun
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/workflow
 */
export interface WorkflowLiveRun {
  runId: string;
  workflowId: string;
  status: WorkflowRunStatus;
  startedAt?: number;
  finishedAt?: number;
  pendingNodeId?: string;
  pendingOptions?: string[];
  error?: string;
  totalCost?: number;
  totalTokens?: number;
  currency?: string;
  blocks: WorkflowLiveBlock[];
  logs: WorkflowLiveLogEntry[];
  lastSeq: number;
}

/**
 * @description Whether a run status is terminal (no further live frames).
 * @param {WorkflowRunStatus|string} status - the run status.
 * @return {boolean}
 * @function isWorkflowRunTerminal
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/workflow
 */
export function isWorkflowRunTerminal(status: WorkflowRunStatus | string): boolean {
  return (
    status === "succeeded" ||
    status === "failed" ||
    status === "blocked" ||
    status === "cancelled"
  );
}

const RUN_STATUSES: ReadonlySet<string> = new Set([
  "pending",
  "running",
  "awaiting_human",
  "succeeded",
  "failed",
  "blocked",
  "cancelled",
]);

function asRunStatus(value: unknown, fallback: WorkflowRunStatus): WorkflowRunStatus {
  return typeof value === "string" && RUN_STATUSES.has(value)
    ? (value as WorkflowRunStatus)
    : fallback;
}

function textOf(value: unknown): string | undefined {
  return typeof value === "string" ? value : undefined;
}

function optionsOf(value: unknown): string[] | undefined {
  return Array.isArray(value)
    ? value.filter((option): option is string => typeof option === "string")
    : undefined;
}

function blocksFromResults(results: WorkflowBlockResult[]): WorkflowLiveBlock[] {
  return results.map((result) => ({
    nodeId: result.nodeId,
    kind: result.kind,
    status: result.status,
    output: result.output ?? "",
    logs: [],
    ...(result.error ? { error: result.error } : {}),
    ...(result.startedAt ? { startedAt: result.startedAt } : {}),
    ...(result.endedAt ? { endedAt: result.endedAt } : {}),
  }));
}

/**
 * @description Seed a live run from an authoritative run view.
 * @summary Used the moment a `wait: false` run is created (status `running`) and
 * when opening a past run before its event history is loaded.
 * @param {WorkflowRunView} view - the run view.
 * @return {WorkflowLiveRun}
 * @function liveRunFromView
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/workflow
 */
export function liveRunFromView(view: WorkflowRunView): WorkflowLiveRun {
  return {
    runId: view.id,
    workflowId: view.workflowId,
    status: view.status,
    ...(view.startedAt ? { startedAt: view.startedAt } : {}),
    ...(view.finishedAt ? { finishedAt: view.finishedAt } : {}),
    ...(view.pendingNodeId ? { pendingNodeId: view.pendingNodeId } : {}),
    ...(view.pendingOptions ? { pendingOptions: view.pendingOptions } : {}),
    ...(view.error ? { error: view.error } : {}),
    totalCost: view.totalCost,
    totalTokens: view.totalTokens,
    currency: view.currency,
    blocks: blocksFromResults(view.results ?? []),
    logs: [],
    lastSeq: 0,
  };
}

function withBlock(
  state: WorkflowLiveRun,
  nodeId: string,
  update: (block: WorkflowLiveBlock) => WorkflowLiveBlock
): WorkflowLiveBlock[] {
  const existing = state.blocks.find((block) => block.nodeId === nodeId);
  const base: WorkflowLiveBlock = existing ?? {
    nodeId,
    status: "pending",
    output: "",
    logs: [],
  };
  const next = update(base);
  return existing
    ? state.blocks.map((block) => (block.nodeId === nodeId ? next : block))
    : [...state.blocks, next];
}

/**
 * @description Reduce one streamed event into the live run view.
 * @summary Pure and idempotent by `seq`: an event at or below `lastSeq` is
 * ignored, so a replayed history and a live buffer cannot duplicate a frame.
 * @param {WorkflowLiveRun} state - the current live run.
 * @param {WorkflowRunEvent} event - the next event.
 * @return {WorkflowLiveRun} the next live run.
 * @function applyWorkflowRunEvent
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/workflow
 */
export function applyWorkflowRunEvent(
  state: WorkflowLiveRun,
  event: WorkflowRunEvent
): WorkflowLiveRun {
  if (event.seq <= state.lastSeq) return state;
  const payload = event.payload ?? {};
  const blockId = event.blockId ?? textOf(payload["nodeId"]);
  const log: WorkflowLiveLogEntry = {
    seq: event.seq,
    ts: event.ts,
    type: event.type,
    ...(blockId ? { blockId } : {}),
  };

  switch (event.type) {
    case "workflow/run-start": {
      const status = asRunStatus(payload["status"], "running");
      return {
        ...state,
        status,
        startedAt: state.startedAt ?? event.ts,
        lastSeq: event.seq,
        ...(status === "awaiting_human"
          ? {}
          : { pendingNodeId: undefined, pendingOptions: undefined }),
        logs: [...state.logs, { ...log, status }],
      };
    }
    case "workflow/block-start": {
      if (!blockId) {
        return { ...state, lastSeq: event.seq, logs: [...state.logs, log] };
      }
      const kind = textOf(payload["kind"]);
      return {
        ...state,
        blocks: withBlock(state, blockId, (block) => ({
          ...block,
          status: "running",
          startedAt: event.ts,
          ...(kind ? { kind } : {}),
        })),
        lastSeq: event.seq,
        logs: [...state.logs, log],
      };
    }
    case "workflow/chunk": {
      const text = textOf(payload["text"]) ?? "";
      if (!blockId || !text) {
        return { ...state, lastSeq: event.seq };
      }
      return {
        ...state,
        blocks: withBlock(state, blockId, (block) => ({
          ...block,
          status: block.status === "running" ? "running" : block.status,
          output: block.output + text,
        })),
        lastSeq: event.seq,
      };
    }
    case "workflow/log": {
      const text =
        textOf(payload["message"]) ?? textOf(payload["line"]) ?? textOf(payload["text"]);
      const next: WorkflowLiveRun = {
        ...state,
        lastSeq: event.seq,
        logs: [...state.logs, { ...log, ...(text ? { text } : {}) }],
      };
      if (!blockId || !text) return next;
      return {
        ...next,
        blocks: withBlock(next, blockId, (block) => ({
          ...block,
          logs: [...block.logs, text],
        })),
      };
    }
    case "workflow/block-end": {
      const status = asRunStatus(payload["status"], "succeeded");
      const error = textOf(payload["error"]);
      const output = textOf(payload["output"]);
      const next: WorkflowLiveRun = {
        ...state,
        lastSeq: event.seq,
        logs: [
          ...state.logs,
          { ...log, status, ...(error ? { error } : {}) },
        ],
      };
      if (!blockId) return next;
      return {
        ...next,
        blocks: withBlock(next, blockId, (block) => ({
          ...block,
          status,
          endedAt: event.ts,
          ...(error ? { error } : {}),
          ...(output ? { output } : {}),
        })),
      };
    }
    case "workflow/gate": {
      const options = optionsOf(payload["options"]);
      const next: WorkflowLiveRun = {
        ...state,
        status: "awaiting_human",
        lastSeq: event.seq,
        ...(blockId ? { pendingNodeId: blockId } : {}),
        ...(options ? { pendingOptions: options } : {}),
        logs: [...state.logs, log],
      };
      if (!blockId) return next;
      return {
        ...next,
        blocks: withBlock(next, blockId, (block) => ({
          ...block,
          status: "awaiting_human",
        })),
      };
    }
    case "workflow/notify": {
      const text = textOf(payload["message"]);
      const next: WorkflowLiveRun = {
        ...state,
        lastSeq: event.seq,
        logs: [...state.logs, { ...log, ...(text ? { text } : {}) }],
      };
      if (!blockId || !text) return next;
      return {
        ...next,
        blocks: withBlock(next, blockId, (block) => ({
          ...block,
          logs: [...block.logs, text],
        })),
      };
    }
    case "workflow/cancel": {
      const error = textOf(payload["reason"]);
      return {
        ...state,
        status: "cancelled",
        finishedAt: state.finishedAt ?? event.ts,
        lastSeq: event.seq,
        pendingNodeId: undefined,
        pendingOptions: undefined,
        ...(error ? { error } : {}),
        logs: [...state.logs, { ...log, ...(error ? { error } : {}) }],
      };
    }
    case "workflow/run-end": {
      const status = asRunStatus(payload["status"], "succeeded");
      const error = textOf(payload["error"]);
      const totalCost =
        typeof payload["totalCost"] === "number" ? payload["totalCost"] : undefined;
      const terminal = isWorkflowRunTerminal(status);
      return {
        ...state,
        status,
        lastSeq: event.seq,
        ...(terminal
          ? {
              finishedAt: state.finishedAt ?? event.ts,
              pendingNodeId: undefined,
              pendingOptions: undefined,
            }
          : {}),
        ...(error ? { error } : {}),
        ...(totalCost !== undefined ? { totalCost } : {}),
        logs: [...state.logs, { ...log, status, ...(error ? { error } : {}) }],
      };
    }
    default:
      return { ...state, lastSeq: event.seq, logs: [...state.logs, log] };
  }
}

/**
 * @description Replay a full event history into a live run view.
 * @param {WorkflowLiveRun} seed - the starting view (often from `liveRunFromView`).
 * @param {WorkflowRunEvent[]} events - ordered events.
 * @return {WorkflowLiveRun}
 * @function replayWorkflowRunEvents
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/workflow
 */
export function replayWorkflowRunEvents(
  seed: WorkflowLiveRun,
  events: WorkflowRunEvent[]
): WorkflowLiveRun {
  return events.reduce(applyWorkflowRunEvent, seed);
}

/**
 * @description Fold the authoritative run results into a live view.
 * @summary Persisted results win over event-derived block state so a finished
 * or reopened run shows the exact status/output/cost the backend recorded, while
 * streamed log lines and accumulated chunk text are preserved.
 * @param {WorkflowLiveRun} live - the event-derived live view.
 * @param {WorkflowRunView} view - the authoritative run view.
 * @return {WorkflowLiveRun}
 * @function mergeWorkflowRunView
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/workflow
 */
export function mergeWorkflowRunView(
  live: WorkflowLiveRun,
  view: WorkflowRunView
): WorkflowLiveRun {
  const authoritative = blocksFromResults(view.results ?? []);
  const blocks = live.blocks.map((block) => {
    const match = authoritative.find((entry) => entry.nodeId === block.nodeId);
    if (!match) return block;
    return {
      ...block,
      kind: match.kind ?? block.kind,
      status: match.status,
      output: match.output || block.output,
      ...(match.error ? { error: match.error } : {}),
      ...(match.startedAt ? { startedAt: match.startedAt } : {}),
      ...(match.endedAt ? { endedAt: match.endedAt } : {}),
    };
  });
  for (const entry of authoritative) {
    if (!blocks.some((block) => block.nodeId === entry.nodeId)) {
      blocks.push(entry);
    }
  }
  const status = isWorkflowRunTerminal(view.status) ? view.status : live.status;
  const pendingNodeId =
    status === "awaiting_human"
      ? view.pendingNodeId ?? live.pendingNodeId
      : undefined;
  const pendingOptions =
    status === "awaiting_human"
      ? view.pendingOptions ?? live.pendingOptions
      : undefined;
  return {
    ...live,
    status,
    ...(view.startedAt ? { startedAt: view.startedAt } : {}),
    ...(view.finishedAt ? { finishedAt: view.finishedAt } : {}),
    pendingNodeId,
    pendingOptions,
    ...(view.error ? { error: view.error } : {}),
    totalCost: view.totalCost,
    totalTokens: view.totalTokens,
    currency: view.currency,
    blocks,
  };
}
