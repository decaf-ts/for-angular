/**
 * @module for-angular/harness-ui/recovery/harness-recovery.types.spec
 * @summary Unit coverage for the browser-safe session auto-resume mirror and
 * the pure recovery helpers (SAA-4363 / SAA-4390): the descriptor paths the host
 * client and card share, `recoveryUndecidedItems`, `recoveryHasWork`,
 * `recoveryEffectivePolicy`, and `recoveryStatusLabel`.
 */
import {
  HARNESS_RECOVERY_DECIDE_PATH,
  HARNESS_RECOVERY_DESCRIPTOR,
  HARNESS_RECOVERY_EVENT_CHANNEL,
  HARNESS_RECOVERY_PLUGIN_ID,
  HARNESS_RECOVERY_ROUTE,
  HARNESS_RECOVERY_STREAM_PATH,
  HARNESS_RECOVERY_VIEW_PATH,
  recoveryEffectivePolicy,
  recoveryHasWork,
  recoveryStatusLabel,
  recoveryUndecidedItems,
  type SessionAutoResumeEarlierRun,
  type SessionAutoResumeItem,
  type SessionAutoResumeStatus,
  type SessionAutoResumeView,
} from "./harness-recovery.types";

function item(
  sessionId: string,
  status: SessionAutoResumeStatus,
  overrides: Partial<SessionAutoResumeItem> = {},
): SessionAutoResumeItem {
  return { sessionId, status, ...overrides };
}

function view(
  overrides: Partial<SessionAutoResumeView> = {},
): SessionAutoResumeView {
  return {
    previousRun: "settled",
    policy: "ask",
    unsettledPolicy: "ask",
    selectionLimit: 10,
    items: [],
    earlierRuns: [],
    ...overrides,
  };
}

describe("HARNESS_RECOVERY_DESCRIPTOR", () => {
  it("mirrors the backend plugin id, routes, and live channel", () => {
    expect(HARNESS_RECOVERY_PLUGIN_ID).toBe("session-auto-resume");
    expect(HARNESS_RECOVERY_ROUTE).toBe("session-auto-resume");
    expect(HARNESS_RECOVERY_VIEW_PATH).toBe("");
    expect(HARNESS_RECOVERY_DECIDE_PATH).toBe("decide");
    expect(HARNESS_RECOVERY_STREAM_PATH).toBe("stream");
    expect(HARNESS_RECOVERY_EVENT_CHANNEL).toBe("session/auto-resume");

    expect(HARNESS_RECOVERY_DESCRIPTOR).toMatchObject({
      packageName: "@decaf-ts/harness-session-auto-resume",
      pluginId: "session-auto-resume",
      route: "session-auto-resume",
      viewPath: "",
      decidePath: "decide",
      streamPath: "stream",
      eventChannel: "session/auto-resume",
    });
    expect(HARNESS_RECOVERY_DESCRIPTOR.defaults).toEqual({
      policy: "ask",
      unsettledPolicy: "ask",
      settleMs: 60_000,
      concurrency: 2,
      selectionLimit: 10,
    });
  });

  it("joins the view, decide, and stream routes from the descriptor", () => {
    const viewPath = `/${HARNESS_RECOVERY_DESCRIPTOR.route}`;
    expect(viewPath).toBe("/session-auto-resume");
    expect(`${viewPath}/${HARNESS_RECOVERY_DESCRIPTOR.decidePath}`).toBe(
      "/session-auto-resume/decide",
    );
    expect(`${viewPath}/${HARNESS_RECOVERY_DESCRIPTOR.streamPath}`).toBe(
      "/session-auto-resume/stream",
    );
  });
});

describe("recoveryUndecidedItems", () => {
  it("returns an empty array for a null or undefined view", () => {
    expect(recoveryUndecidedItems(null)).toEqual([]);
    expect(recoveryUndecidedItems(undefined)).toEqual([]);
  });

  it("keeps only awaiting-decision items in discovery order", () => {
    const awaiting = item("s-1", "awaiting-decision");
    const result = recoveryUndecidedItems(
      view({
        items: [
          awaiting,
          item("s-2", "queued"),
          item("s-3", "awaiting-decision", { title: "Second" }),
          item("s-4", "resuming"),
          item("s-5", "resumed"),
          item("s-6", "failed"),
        ],
      }),
    );

    expect(result.map((entry) => entry.sessionId)).toEqual(["s-1", "s-3"]);
    expect(result[0]).toBe(awaiting);
  });
});

describe("recoveryHasWork", () => {
  it("is false for a null or undefined view", () => {
    expect(recoveryHasWork(null)).toBe(false);
    expect(recoveryHasWork(undefined)).toBe(false);
  });

  it("is false for an empty view", () => {
    expect(recoveryHasWork(view())).toBe(false);
  });

  it("is true when there is any candidate", () => {
    expect(
      recoveryHasWork(view({ items: [item("s-1", "resumed")] })),
    ).toBe(true);
  });

  it("is true when only an earlier report needs acknowledging", () => {
    const earlier: SessionAutoResumeEarlierRun = {
      runId: "run-1",
      startedAt: 1,
      items: [],
    };
    expect(recoveryHasWork(view({ earlierRuns: [earlier] }))).toBe(true);
  });
});

describe("recoveryEffectivePolicy", () => {
  it("uses settled policy and no crash loop for a settled process", () => {
    expect(
      recoveryEffectivePolicy(
        view({ previousRun: "settled", policy: "resume", unsettledPolicy: "off" }),
      ),
    ).toEqual({ policy: "resume", crashLoop: false });
  });

  it("uses unsettledPolicy and flags a crash loop after an unsettled process", () => {
    expect(
      recoveryEffectivePolicy(
        view({ previousRun: "unsettled", policy: "resume", unsettledPolicy: "off" }),
      ),
    ).toEqual({ policy: "off", crashLoop: true });
  });

  it("defaults to ask with no crash loop for a null view", () => {
    expect(recoveryEffectivePolicy(null)).toEqual({
      policy: "ask",
      crashLoop: false,
    });
  });
});

describe("recoveryStatusLabel", () => {
  it("labels every known status", () => {
    expect(recoveryStatusLabel("awaiting-decision")).toBe("interrupted turn");
    expect(recoveryStatusLabel("queued")).toBe("Queued");
    expect(recoveryStatusLabel("resuming")).toBe("Resuming…");
    expect(recoveryStatusLabel("resumed")).toBe("Resumed");
    expect(recoveryStatusLabel("failed")).toBe("Could not resume");
  });

  it("falls back to the raw status for an unknown value", () => {
    expect(recoveryStatusLabel("cancelled")).toBe("cancelled");
  });
});
