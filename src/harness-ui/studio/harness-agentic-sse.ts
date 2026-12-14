/**
 * @description One parsed SSE frame from the agentic run stream.
 * @interface AgenticSseFrame
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/studio
 */
export interface AgenticSseFrame {
  event: string;
  data: Record<string, unknown>;
  id?: string;
}

/**
 * @description Options for {@link readAgenticSseStream}.
 * @interface ReadAgenticSseOptions
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/studio
 */
export interface ReadAgenticSseOptions {
  signal: AbortSignal;
  onFrame: (frame: AgenticSseFrame) => void;
  onOpen?: () => void;
  onError?: (error: unknown) => void;
  onClose?: () => void;
}

/**
 * @description Parse one raw SSE chunk into an {@link AgenticSseFrame}.
 * @summary Honors the `event`, `data`, and `id` fields; a `data` payload that
 * is a JSON object is used directly, other JSON is wrapped as `{ value }`, and
 * non-JSON text is preserved as `{ value }`.
 * @param {string} raw - the chunk between two blank-line separators.
 * @return {AgenticSseFrame|null} the frame, or `null` when it carries no data.
 * @function parseAgenticSseChunk
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/studio
 */
export function parseAgenticSseChunk(raw: string): AgenticSseFrame | null {
  const lines = raw.split(/\r?\n/u);
  let event = "message";
  let id: string | undefined;
  const dataLines: string[] = [];
  for (const line of lines) {
    if (!line || line.startsWith(":")) continue;
    const separator = line.indexOf(":");
    const field = separator >= 0 ? line.slice(0, separator) : line;
    const value =
      separator >= 0 ? line.slice(separator + 1).replace(/^ /u, "") : "";
    if (field === "event") event = value;
    else if (field === "data") dataLines.push(value);
    else if (field === "id" && value.length > 0) id = value;
  }
  if (dataLines.length === 0) return null;
  const payload = dataLines.join("\n");
  let data: Record<string, unknown>;
  try {
    const parsed: unknown = JSON.parse(payload);
    data =
      parsed && typeof parsed === "object" && !Array.isArray(parsed)
        ? (parsed as Record<string, unknown>)
        : { value: parsed };
  } catch {
    data = { value: payload };
  }
  return id === undefined ? { event, data } : { event, data, id };
}

/**
 * @description Open an SSE endpoint and dispatch parsed frames until it closes.
 * @summary Uses `fetch` streaming (the `EventSource` API cannot send the
 * `Accept` header or be aborted as cleanly). Resolves when the stream ends and
 * calls `onError` for a transport or non-OK response failure.
 * @param {string} url - the absolute or same-origin stream URL.
 * @param {ReadAgenticSseOptions} options - signal and frame callbacks.
 * @return {Promise<void>} resolves when the stream ends.
 * @function readAgenticSseStream
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/studio
 */
export async function readAgenticSseStream(
  url: string,
  options: ReadAgenticSseOptions
): Promise<void> {
  const { signal } = options;
  let response: Response;
  try {
    response = await fetch(url, {
      method: "GET",
      headers: { Accept: "text/event-stream" },
      cache: "no-store",
      signal,
    });
  } catch (error) {
    if (!signal.aborted) options.onError?.(error);
    return;
  }
  if (!response.ok || !response.body) {
    if (!signal.aborted) {
      options.onError?.(
        new Error(`Agentic stream rejected with status ${response.status}`)
      );
    }
    return;
  }
  options.onOpen?.();
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  try {
    while (!signal.aborted) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      let match = /\r?\n\r?\n/u.exec(buffer);
      while (match) {
        const chunk = buffer.slice(0, match.index);
        buffer = buffer.slice(match.index + match[0].length);
        const frame = parseAgenticSseChunk(chunk);
        if (frame) options.onFrame(frame);
        match = /\r?\n\r?\n/u.exec(buffer);
      }
    }
  } catch (error) {
    if (!signal.aborted) options.onError?.(error);
  } finally {
    try {
      reader.releaseLock();
    } catch {
      // The reader may already be released when the stream ended.
    }
  }
  if (!signal.aborted) options.onClose?.();
}
