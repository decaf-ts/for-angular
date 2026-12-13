import { harnessErrorMessage } from "./errors";

/**
 * SAA-3721 regression coverage for the SAA-3709 422 error-copy repair.
 *
 * The server's exception filter returns
 * `{ status, error, timestamp, path, method }` and Angular wraps that body in
 * an `HttpErrorResponse` whose own `message` is the raw
 * `Http failure response for …: 422 Unprocessable Entity`. The drawer must never
 * render that raw wrapper; it should show the readable status copy instead.
 */
describe("harnessErrorMessage", () => {
  const RAW_422 =
    "Http failure response for http://127.0.0.1:3195/tasks/task-1/route: 422 Unprocessable Entity";

  function httpError(overrides: Record<string, unknown> = {}) {
    return {
      name: "HttpErrorResponse",
      status: 422,
      statusText: "Unprocessable Entity",
      ok: false,
      url: "http://127.0.0.1:3195/tasks/task-1/route",
      message: RAW_422,
      error: {
        status: 422,
        error: "Error",
        timestamp: "2026-12-11T12:00:00.000Z",
        path: "/tasks/:id/route",
        method: "POST",
      },
      ...overrides,
    };
  }

  it("maps the real 422 route body to readable copy, not Angular's raw wrapper", () => {
    const message = harnessErrorMessage(httpError());

    expect(message).toBe(
      "The request could not be processed. Please review the details and try again."
    );
    expect(message).not.toContain("Http failure response");
    expect(message).not.toContain("422 Unprocessable Entity");
  });

  it("suppresses the raw Angular wrapper even when the body adds nothing", () => {
    const message = harnessErrorMessage(
      httpError({ error: { status: 422, error: "Error", method: "POST" } })
    );

    expect(message).toBe(
      "The request could not be processed. Please review the details and try again."
    );
    expect(message).not.toMatch(/Http failure response/i);
  });

  it("keeps a specific server-provided validation message", () => {
    expect(
      harnessErrorMessage({
        status: 422,
        message: RAW_422,
        error: { status: 422, error: "priority must be one of low, medium, high" },
      })
    ).toBe("priority must be one of low, medium, high");
  });

  it("maps a bare generic body by status instead of echoing it", () => {
    expect(
      harnessErrorMessage({
        status: 500,
        message:
          "Http failure response for http://127.0.0.1:3195/board: 500 Internal Server Error",
        error: { status: 500, error: "Error" },
      })
    ).toBe("The server encountered an error. Please try again.");
  });

  it("returns a plain string error unchanged", () => {
    expect(harnessErrorMessage("network down")).toBe("network down");
  });
});
