/**
 * @description Normalize an unknown HTTP error into a display string.
 * @summary Reads the harness/Nest error body (a string, or `{ error }`), then
 * the generic `message`, then falls back to a `Request failed (status)` line or
 * a plain `"Request failed"`.
 * @param {unknown} error - the caught error value.
 * @returns {string} a human-readable message safe to render in the UI.
 * @function harnessErrorMessage
 * @memberOf module:for-angular/harness-ui/api
 */
export function harnessErrorMessage(error: unknown): string {
  if (typeof error === "string") return error;
  const candidate = error as {
    status?: unknown;
    message?: unknown;
    error?: unknown;
  } | null;
  const body = candidate?.error;
  if (typeof body === "string" && body.length > 0) return body;
  if (body && typeof body === "object") {
    const message = (body as { error?: unknown }).error;
    if (typeof message === "string" && message.length > 0) return message;
  }
  if (typeof candidate?.message === "string" && candidate.message.length > 0) {
    return candidate.message;
  }
  if (typeof candidate?.status === "number") {
    return `Request failed (${candidate.status})`;
  }
  return "Request failed";
}
