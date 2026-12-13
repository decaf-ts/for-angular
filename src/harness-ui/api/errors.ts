const GENERIC_MESSAGES = new Set([
  "error",
  "bad request",
  "not found",
  "unauthorized",
  "forbidden",
  "internal server error",
  "request failed",
]);

const STATUS_MESSAGES: Record<number, string> = {
  400: "The request was invalid. Please review the details and try again.",
  401: "Your session has expired. Please sign in again.",
  403: "You do not have permission to perform this action.",
  404: "The requested item could not be found.",
  409: "The item changed before the request completed. Please refresh and try again.",
  422: "The request could not be processed. Please review the details and try again.",
  429: "Too many requests. Please wait a moment and try again.",
  500: "The server encountered an error. Please try again.",
  502: "The server is temporarily unavailable. Please try again.",
  503: "The service is temporarily unavailable. Please try again.",
};

/** Angular's `HttpErrorResponse.message` wrapper around the raw status text. */
const RAW_HTTP_FAILURE = /^Http failure response for\b/i;

function usableMessage(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  if (RAW_HTTP_FAILURE.test(trimmed)) return undefined;
  return GENERIC_MESSAGES.has(trimmed.toLowerCase()) ? undefined : trimmed;
}

function statusMessage(status: unknown): string | undefined {
  if (typeof status !== "number") return undefined;
  return (
    STATUS_MESSAGES[status] ??
    `The request failed (${status}). Please try again.`
  );
}

/**
 * @description Normalize an unknown HTTP error into a display string.
 * @summary Reads the harness/Nest error body (a string, or `{ error }`), then
 * the generic `message`, then falls back to a concise status-based line. Generic
 * Nest labels such as `"Error"` or `"Not Found"`, and Angular's raw
 * `"Http failure response for …: 422 Unprocessable Entity"` wrapper, are skipped
 * so the readable status fallback is shown instead.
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
  const bodyString = usableMessage(body);
  if (bodyString) return bodyString;
  if (body && typeof body === "object") {
    const record = body as { error?: unknown; message?: unknown };
    const message = usableMessage(record.error) ?? usableMessage(record.message);
    if (message) return message;
  }
  const direct = usableMessage(candidate?.message);
  if (direct) return direct;
  const byStatus = statusMessage(candidate?.status);
  if (byStatus) return byStatus;
  return "Request failed";
}
