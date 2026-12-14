import type {
  AgenticRunEventFrame,
  AgenticSessionEvent,
  AgenticSessionMeta,
} from "../api/types";

/**
 * @description Kind of one rendered transcript entry.
 * @typedef {('message'|'tool-call'|'tool-result'|'delegation'|'status')} AgenticTranscriptKind
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/studio
 */
export type AgenticTranscriptKind =
  | "message"
  | "tool-call"
  | "tool-result"
  | "delegation"
  | "status";

/**
 * @description One display-ready entry in an agent conversation.
 * @summary `id` is the durable `${sessionId}:${seq}` identity so replayed SSE
 * frames and a later durable re-read collapse without duplication.
 * @interface AgenticTranscriptEntry
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/studio
 */
export interface AgenticTranscriptEntry {
  id: string;
  kind: AgenticTranscriptKind;
  role?: "user" | "assistant" | "system" | "tool";
  text: string;
  name?: string;
  status?: string;
}

/**
 * @description Delegation-tree node for one agent session.
 * @interface AgenticDelegationNode
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/studio
 */
export interface AgenticDelegationNode extends AgenticSessionMeta {
  children: AgenticDelegationNode[];
}

/**
 * @description One tree row flattened for rendering with `role="treeitem"`.
 * @summary `level` is the visual/aria indent level; `depth` is the backend
 * delegation depth.
 * @interface AgenticFlatDelegation
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/studio
 */
export interface AgenticFlatDelegation {
  sessionId: string;
  parentSessionId: string | null;
  agentId: string;
  label: string;
  depth: number;
  level: number;
  hasChildren: boolean;
}

function textFromBlock(block: unknown): string {
  if (!block || typeof block !== "object") return "";
  const record = block as Record<string, unknown>;
  const type = record["type"];
  const text = record["text"];
  if (typeof text === "string" && (type === "text" || type === undefined)) {
    return text;
  }
  if (record["content"] !== undefined) {
    return contentText(record["content"]);
  }
  return "";
}

/**
 * @description Project a message content value into display text.
 * @summary Handles plain strings, the content-block array shape, and nested
 * `{ text }` / `{ content }` records. Reasoning-only blocks are ignored.
 * @param {unknown} value - the message content.
 * @return {string} the concatenated visible text.
 * @function contentText
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/studio
 */
export function contentText(value: unknown): string {
  if (typeof value === "string") return value;
  if (Array.isArray(value)) {
    return value
      .map((block) => textFromBlock(block))
      .filter((part) => part.trim().length > 0)
      .join("\n");
  }
  if (value && typeof value === "object") {
    const record = value as Record<string, unknown>;
    if (typeof record["text"] === "string") return record["text"];
    if (record["content"] !== undefined) return contentText(record["content"]);
  }
  return "";
}

function formatArguments(value: unknown): string {
  if (value === undefined || value === null) return "";
  if (typeof value === "string") return value;
  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
}

function stringField(
  record: Record<string, unknown> | undefined,
  field: string
): string | undefined {
  const value = record?.[field];
  return typeof value === "string" && value.length > 0 ? value : undefined;
}

/**
 * @description Convert one durable event type + payload into a transcript entry.
 * @summary Maps `user/message`, `system/message`, `assistant/message`,
 * `tool/call`, and `tool/result`; every other type is trace-only and returns
 * `null`. Tool-result live frames carry `payload.result` while durable rows
 * carry `payload.message`, so both are handled.
 * @param {string} type - the event type.
 * @param {Record<string, unknown>} [payload] - the event payload.
 * @param {string} id - stable entry identity.
 * @return {AgenticTranscriptEntry|null}
 * @function entryForEvent
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/studio
 */
export function entryForEvent(
  type: string,
  payload: Record<string, unknown> | undefined,
  id: string
): AgenticTranscriptEntry | null {
  const data = payload ?? {};
  switch (type) {
    case "user/message": {
      const text = contentText(data);
      return text.trim()
        ? { id, kind: "message", role: "user", text }
        : null;
    }
    case "system/message": {
      const text = contentText(data["message"]);
      return text.trim()
        ? { id, kind: "message", role: "system", text }
        : null;
    }
    case "assistant/message": {
      const message = data["message"] as Record<string, unknown> | undefined;
      const text = contentText(message?.["content"]);
      return text.trim()
        ? { id, kind: "message", role: "assistant", text }
        : null;
    }
    case "tool/call": {
      const call = data["call"] as Record<string, unknown> | undefined;
      const name =
        stringField(call, "name") ?? stringField(data, "name") ?? "tool";
      const args = data["arguments"] ?? call?.["arguments"];
      return {
        id,
        kind: "tool-call",
        name,
        text: formatArguments(args),
      };
    }
    case "tool/result": {
      const message = data["message"] as Record<string, unknown> | undefined;
      const result = data["result"] as Record<string, unknown> | undefined;
      const text = contentText(
        message?.["content"] ?? result?.["content"] ?? data["content"]
      );
      const name =
        stringField(message, "name") ??
        stringField(result, "name") ??
        stringField(data, "name") ??
        "tool";
      return { id, kind: "tool-result", name, text };
    }
    default:
      return null;
  }
}

/**
 * @description Convert one live SSE frame into a transcript entry for its session.
 * @summary Delegation markers are attached to the parent conversation so the
 * main transcript shows the hand-off; the child's messages stream under the
 * child session id. Returns `null` for frames that carry no transcript content.
 * @param {AgenticRunEventFrame} frame - the streamed frame.
 * @return {AgenticTranscriptEntry|null}
 * @function entryFromFrame
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/studio
 */
export function entryFromFrame(
  frame: AgenticRunEventFrame
): AgenticTranscriptEntry | null {
  const id = `${frame.sessionId}:${frame.seq ?? frame.ts}`;
  if (frame.type === "agentic/delegate") {
    const label = stringField(frame.payload, "label") ?? frame.label;
    const agentId = stringField(frame.payload, "agentId") ?? frame.agentId;
    return {
      id,
      kind: "delegation",
      role: "assistant",
      name: agentId,
      text: label,
    };
  }
  if (frame.type === "agentic/child-end") {
    const status = stringField(frame.payload, "status") ?? "done";
    return { id, kind: "status", status, text: status };
  }
  return entryForEvent(frame.type, frame.payload, id);
}

/**
 * @description Convert one durable session event into a transcript entry.
 * @param {AgenticSessionEvent} event - the persisted event.
 * @return {AgenticTranscriptEntry|null}
 * @function entryFromSessionEvent
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/studio
 */
export function entryFromSessionEvent(
  event: AgenticSessionEvent
): AgenticTranscriptEntry | null {
  return entryForEvent(event.type, event.payload, event.id);
}

/**
 * @description Build the parent→child delegation tree from run sessions.
 * @summary Orphans (a parent id missing from the list) are promoted to roots so
 * no session is dropped. Children are ordered by depth then label.
 * @param {readonly AgenticSessionMeta[]} sessions - the run's sessions.
 * @return {AgenticDelegationNode[]} the ordered root nodes.
 * @function buildDelegationTree
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/studio
 */
export function buildDelegationTree(
  sessions: readonly AgenticSessionMeta[]
): AgenticDelegationNode[] {
  const nodes = new Map<string, AgenticDelegationNode>();
  for (const session of sessions) {
    nodes.set(session.sessionId, { ...session, children: [] });
  }
  const roots: AgenticDelegationNode[] = [];
  for (const node of nodes.values()) {
    const parent = node.parentSessionId
      ? nodes.get(node.parentSessionId)
      : undefined;
    if (parent) parent.children.push(node);
    else roots.push(node);
  }
  const sortLevel = (list: AgenticDelegationNode[]): void => {
    list.sort(
      (a, b) => a.depth - b.depth || a.label.localeCompare(b.label)
    );
    for (const node of list) sortLevel(node.children);
  };
  sortLevel(roots);
  return roots;
}

/**
 * @description Flatten the delegation tree into renderable rows.
 * @param {readonly AgenticDelegationNode[]} roots - the tree roots.
 * @return {AgenticFlatDelegation[]} depth-first rows with their indent level.
 * @function flattenDelegations
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/studio
 */
export function flattenDelegations(
  roots: readonly AgenticDelegationNode[]
): AgenticFlatDelegation[] {
  const out: AgenticFlatDelegation[] = [];
  const walk = (
    list: readonly AgenticDelegationNode[],
    level: number
  ): void => {
    for (const node of list) {
      out.push({
        sessionId: node.sessionId,
        parentSessionId: node.parentSessionId,
        agentId: node.agentId,
        label: node.label,
        depth: node.depth,
        level,
        hasChildren: node.children.length > 0,
      });
      walk(node.children, level + 1);
    }
  };
  walk(roots, 0);
  return out;
}
