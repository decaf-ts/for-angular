import type { AgenticSessionEvent } from '../api/types';

/**
 * @description One rendered line of an inline unified diff.
 * @typedef WorkspaceDiffRow
 * @category Harness UI
 */
export interface WorkspaceDiffRow {
  type: 'add' | 'del' | 'context' | 'file';
  text: string;
}

/**
 * @description One file changed by a mutating tool call.
 * @interface WorkspaceChangedFile
 * @category Harness UI
 */
export interface WorkspaceChangedFile {
  path: string;
  added: number;
  removed: number;
  kind: 'add' | 'update' | 'delete';
}

/**
 * @description One block inside a transcript message.
 * @summary Text and reasoning are plain prose; a `tool` block carries a matched
 * call/result pair and an optional parsed `diff`.
 * @typedef WorkspaceTranscriptBlock
 * @category Harness UI
 */
export type WorkspaceTranscriptBlock =
  | { kind: 'text'; text: string }
  | { kind: 'reasoning'; text: string }
  | {
      kind: 'tool';
      callId?: string;
      name: string;
      input?: string;
      output?: string;
      error: boolean;
      state: 'pending' | 'done' | 'error';
      diff?: { file: string; rows: WorkspaceDiffRow[] };
    };

/**
 * @description One transcript message (user or assistant) in log order.
 * @interface WorkspaceTranscriptMessage
 * @category Harness UI
 */
export interface WorkspaceTranscriptMessage {
  id: string;
  role: 'user' | 'assistant';
  ts: number;
  blocks: WorkspaceTranscriptBlock[];
}

/**
 * @description A check-like tool result surfaced as a pass/fail pill.
 * @interface WorkspaceCheckResult
 * @category Harness UI
 */
export interface WorkspaceCheckResult {
  id: string;
  label: string;
  passed: boolean;
}

/**
 * @description Full projection of a durable session log for the workspace UI.
 * @interface WorkspaceSessionProjection
 * @category Harness UI
 */
export interface WorkspaceSessionProjection {
  messages: WorkspaceTranscriptMessage[];
  changedFiles: WorkspaceChangedFile[];
  checks: WorkspaceCheckResult[];
  pending: boolean;
}

const MUTATING_TOOLS = new Set([
  'apply_patch',
  'write',
  'edit',
  'str-replace',
  'str_replace',
  'str_replace_editor',
  'create_file',
]);

const CHECK_PATTERN = /(test|check|lint|build|typecheck|tsc|vitest|jest|pytest|eslint)/i;

function asRecord(value: unknown): Record<string, unknown> | undefined {
  return value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : undefined;
}

function textOfContent(content: unknown): string {
  if (typeof content === 'string') return content;
  if (!Array.isArray(content)) return '';
  const parts: string[] = [];
  for (const block of content) {
    const record = asRecord(block);
    if (!record) continue;
    if (typeof record['text'] === 'string') parts.push(record['text']);
    else if (typeof record['content'] === 'string') parts.push(record['content']);
  }
  return parts.join('\n');
}

function stringifyInput(input: unknown): string | undefined {
  if (input === undefined || input === null) return undefined;
  if (typeof input === 'string') return input;
  try {
    return JSON.stringify(input, null, 2);
  } catch {
    return undefined;
  }
}

/**
 * @description Resolve the argument object of a durable tool call.
 * @summary The harness log stores `arguments` as a JSON-encoded string while the
 * parsed object lives on `payload.call.args`. Prefer the parsed object and only
 * fall back to parsing the string (or the raw string) so callers never have to
 * decode the wire shape themselves.
 * @param {Record<string, unknown> | undefined} call - the `payload.call` record.
 * @param {Record<string, unknown>} payload - the full `tool/call` payload.
 * @return {unknown} the parsed arguments when available, else the raw value.
 * @function resolveCallArgs
 * @category Harness UI
 */
function resolveCallArgs(call: Record<string, unknown> | undefined, payload: Record<string, unknown>): unknown {
  const args = call?.['args'];
  if (args !== undefined && args !== null) return args;
  const raw = payload['arguments'];
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
      try {
        return JSON.parse(raw);
      } catch {
        return raw;
      }
    }
  }
  return raw;
}

interface ParsedPatch {
  file: string;
  kind: 'add' | 'update' | 'delete';
  rows: WorkspaceDiffRow[];
  added: number;
  removed: number;
}

/**
 * @description Parse patch text into per-file changed-file summaries.
 * @summary Understands the Codex structured headers (`*** Add File:`,
 * `*** Update File:`, `*** Delete File:`) and unified `---`/`+++` headers.
 * Lines inside a hunk are classified as add/del/context; header lines are kept
 * as `file` rows so the UI can show the file boundary.
 * @param {string} patch - the raw patch text from a tool call.
 * @return {ParsedPatch[]} one entry per touched file.
 * @function parsePatchFiles
 * @category Harness UI
 */
export function parsePatchFiles(patch: string): ParsedPatch[] {
  if (!patch || typeof patch !== 'string') return [];
  const files: ParsedPatch[] = [];
  let current: ParsedPatch | undefined;

  const start = (path: string, kind: ParsedPatch['kind']): ParsedPatch => {
    current = { file: path, kind, rows: [], added: 0, removed: 0 };
    files.push(current);
    return current;
  };

  for (const raw of patch.split(/\r?\n/)) {
    const structured = /^\*\*\* (Add|Update|Delete) File: (.+)$/.exec(raw.trim());
    if (structured) {
      const kind: ParsedPatch['kind'] =
        structured[1] === 'Add' ? 'add' : structured[1] === 'Delete' ? 'delete' : 'update';
      const entry = start(structured[2].trim(), kind);
      entry.rows.push({ type: 'file', text: `${structured[1]} ${structured[2].trim()}` });
      continue;
    }
    const unified = /^(\+\+\+|---) [ab]\/(.+)$/.exec(raw);
    if (unified) {
      if (unified[1] === '---') {
        start(unified[2].trim(), 'update');
        current?.rows.push({ type: 'file', text: unified[2].trim() });
      }
      continue;
    }
    if (!current) continue;
    if (raw.startsWith('@@')) {
      current.rows.push({ type: 'context', text: raw });
      continue;
    }
    if (raw.startsWith('+') && !raw.startsWith('+++')) {
      current.added += 1;
      current.rows.push({ type: 'add', text: raw });
      continue;
    }
    if (raw.startsWith('-') && !raw.startsWith('---')) {
      current.removed += 1;
      current.rows.push({ type: 'del', text: raw });
      continue;
    }
    current.rows.push({ type: 'context', text: raw });
  }
  return files;
}

function patchTextOf(input: unknown): string | undefined {
  if (typeof input === 'string') {
    const trimmed = input.trim();
    if (trimmed.startsWith('{')) {
      try {
        const fromJson = patchFieldOf(asRecord(JSON.parse(input)));
        if (fromJson !== undefined) return fromJson;
      } catch {
        // Not JSON; treat the string as the raw patch text below.
      }
    }
    return input;
  }
  return patchFieldOf(asRecord(input));
}

function patchFieldOf(record: Record<string, unknown> | undefined): string | undefined {
  if (!record) return undefined;
  for (const key of ['input', 'patch', 'diff', 'content']) {
    if (typeof record[key] === 'string') return record[key] as string;
  }
  return undefined;
}

/**
 * @description Project a durable session log into transcript, changed files,
 * checks, and a pending flag.
 * @summary Keeps user/assistant messages in log order, attaches each
 * `tool/result` to the call that requested it, and derives changed files and
 * check pills from the matched tool calls. No fabricated values: anything the
 * log does not carry is simply absent.
 * @param {AgenticSessionEvent[]} events - durable events in ascending `seq`.
 * @return {WorkspaceSessionProjection} the projection.
 * @function projectWorkspaceSession
 * @category Harness UI
 */
export function projectWorkspaceSession(events: readonly AgenticSessionEvent[]): WorkspaceSessionProjection {
  const messages: WorkspaceTranscriptMessage[] = [];
  const toolBlocks = new Map<string, Extract<WorkspaceTranscriptBlock, { kind: 'tool' }>>();
  const changedByPath = new Map<string, WorkspaceChangedFile>();
  const checks: WorkspaceCheckResult[] = [];
  let pending = false;

  const addToolBlock = (
    callId: string | undefined,
    name: string,
    input: string | undefined
  ): Extract<WorkspaceTranscriptBlock, { kind: 'tool' }> => {
    if (callId && toolBlocks.has(callId)) {
      const existing = toolBlocks.get(callId)!;
      if (!existing.input && input) existing.input = input;
      return existing;
    }
    const block: Extract<WorkspaceTranscriptBlock, { kind: 'tool' }> = {
      kind: 'tool',
      callId,
      name,
      input,
      error: false,
      state: 'pending',
    };
    if (callId) toolBlocks.set(callId, block);
    return block;
  };

  for (const event of events) {
    const payload = event.payload ?? {};
    if (event.type === 'turn/start') pending = true;
    if (event.type === 'turn/end') pending = false;

    if (event.type === 'tool/call') {
      const call = asRecord(payload['call']);
      const callId = typeof call?.['id'] === 'string' ? call['id'] : undefined;
      const name = typeof call?.['name'] === 'string' ? call['name'] : 'tool';
      const block = addToolBlock(callId, name, stringifyInput(resolveCallArgs(call, payload)));
      messages.push({
        id: `${event.id}:call`,
        role: 'assistant',
        ts: event.ts,
        blocks: [block],
      });
      continue;
    }

    if (event.type === 'tool/result') {
      const call = asRecord(payload['call']);
      const callId = typeof call?.['id'] === 'string' ? call['id'] : undefined;
      const result = asRecord(payload['result']) ?? {};
      const block = callId ? toolBlocks.get(callId) : undefined;
      if (block) {
        const isError = result['isError'] === true;
        block.output = textOfContent(result['content']);
        block.error = isError;
        block.state = isError ? 'error' : 'done';
        if (MUTATING_TOOLS.has(block.name)) {
          const patchText = patchTextOf(block.input ?? block.output);
          const parsed = patchText ? parsePatchFiles(patchText) : [];
          if (parsed.length) {
            for (const file of parsed) {
              const changed: WorkspaceChangedFile = {
                path: file.file,
                added: file.added,
                removed: file.removed,
                kind: file.kind,
              };
              const previous = changedByPath.get(file.file);
              if (previous) {
                previous.added += changed.added;
                previous.removed += changed.removed;
              } else {
                changedByPath.set(file.file, changed);
              }
            }
            block.diff = { file: parsed[0].file, rows: parsed[0].rows };
          }
        }
        if (CHECK_PATTERN.test(block.name)) {
          checks.push({
            id: callId ?? `${event.id}:check`,
            label: block.name,
            passed: !isError,
          });
        }
      }
      continue;
    }

    if (event.type !== 'user/message' && event.type !== 'assistant/message') {
      continue;
    }

    const role: WorkspaceTranscriptMessage['role'] = event.type === 'user/message' ? 'user' : 'assistant';
    const body = role === 'user' ? payload : (asRecord(payload['message']) ?? {});
    const content = body['content'];
    const blocks: WorkspaceTranscriptBlock[] = [];
    const rawBlocks: Record<string, unknown>[] = Array.isArray(content)
      ? (content as Record<string, unknown>[])
      : [{ type: 'text', text: content }];

    for (const rawBlock of rawBlocks) {
      const record = asRecord(rawBlock);
      if (!record) continue;
      if (
        (record['type'] === 'text' || record['type'] === 'reasoning') &&
        typeof record['text'] === 'string' &&
        record['text'].length
      ) {
        blocks.push({
          kind: record['type'] === 'reasoning' ? 'reasoning' : 'text',
          text: record['text'],
        });
        continue;
      }
      if (record['type'] === 'tool-call') {
        const callId = typeof record['id'] === 'string' ? record['id'] : undefined;
        const name = typeof record['name'] === 'string' ? record['name'] : 'tool';
        const args = record['args'] !== undefined ? record['args'] : record['arguments'];
        blocks.push(addToolBlock(callId, name, stringifyInput(args)));
      }
    }

    if (blocks.length) {
      messages.push({ id: event.id, role, ts: event.ts, blocks });
    }
  }

  return {
    messages,
    changedFiles: [...changedByPath.values()],
    checks,
    pending,
  };
}
