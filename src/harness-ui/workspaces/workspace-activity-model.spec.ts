import {
  buildWorkspaceSessionRows,
  isActiveArchiveConflict,
  mergeArchivedSessionIds,
  normalizeActivityState,
  summarizeWorkspaceIndex,
  withoutArchivedSessionId,
} from "./workspace-activity-model";
import type {
  SessionSummary,
  WorkspaceActiveSessionView,
  WorkspaceIndexStatus,
  WorkspaceView,
} from "../api/types";

const BASE_TS = Date.parse("2026-12-13T10:00:00.000Z");

function workspace(
  overrides: Partial<WorkspaceView> & { workspaceId?: string } = {}
): WorkspaceView {
  return {
    workspaceId: "ws-1",
    path: "/workspaces/ws-1",
    title: "Workspace",
    sessionIds: [],
    createdAt: new Date(BASE_TS).toISOString(),
    updatedAt: new Date(BASE_TS).toISOString(),
    ...overrides,
  };
}

function summary(
  overrides: Partial<SessionSummary> & { sessionId: string }
): SessionSummary {
  return {
    title: overrides.sessionId,
    createdAt: BASE_TS,
    updatedAt: BASE_TS,
    ...overrides,
  };
}

function descriptor(
  overrides: Partial<WorkspaceActiveSessionView> & { sessionId: string }
): WorkspaceActiveSessionView {
  return { ...overrides };
}

describe("normalizeActivityState", () => {
  it.each(["running", "waiting", "idle"] as const)(
    "keeps the known %s state",
    (state) => {
      expect(normalizeActivityState(state)).toBe(state);
    }
  );

  it.each([undefined, "", "paused", "RUNNING", "error"])(
    "falls back to idle for %p",
    (state) => {
      expect(normalizeActivityState(state)).toBe("idle");
    }
  );
});

describe("buildWorkspaceSessionRows", () => {
  it("returns empty lists for a null or undefined workspace", () => {
    expect(buildWorkspaceSessionRows(null, [], new Set())).toEqual({
      active: [],
      archived: [],
    });
    expect(buildWorkspaceSessionRows(undefined, [], new Set())).toEqual({
      active: [],
      archived: [],
    });
  });

  it("never fabricates a row for a session the workspace does not reference", () => {
    const rows = buildWorkspaceSessionRows(
      workspace({ sessionIds: ["s-1"] }),
      [summary({ sessionId: "s-1" }), summary({ sessionId: "ghost" })],
      new Set()
    );

    expect(rows.active.map((row) => row.sessionId)).toEqual(["s-1"]);
    expect(rows.archived).toEqual([]);
  });

  it("treats the descriptor as authoritative for every session it names", () => {
    const rows = buildWorkspaceSessionRows(
      workspace({
        sessionIds: [],
        activity: {
          activeSessions: [
            descriptor({
              sessionId: "s-1",
              title: "Descriptor title",
              state: "running",
              agent: "Back-End",
              model: "gpt-x",
              updatedAt: new Date(BASE_TS).toISOString(),
            }),
          ],
        },
      }),
      // The durable summary has a stale title; the descriptor must win.
      [summary({ sessionId: "s-1", title: "Durable title", model: "durable-model" })],
      new Set()
    );

    expect(rows.active).toHaveLength(1);
    expect(rows.active[0]).toMatchObject({
      sessionId: "s-1",
      title: "Descriptor title",
      state: "running",
      agent: "Back-End",
      model: "gpt-x",
      archived: false,
    });
  });

  it("derives rows from the durable summary when no descriptor is present", () => {
    const rows = buildWorkspaceSessionRows(
      workspace({ sessionIds: ["s-1", "s-2"] }),
      [
        summary({ sessionId: "s-1", title: "One", model: "m-1", updatedAt: BASE_TS }),
        summary({
          sessionId: "s-2",
          title: "Two",
          updatedAt: BASE_TS - 60_000,
        }),
      ],
      new Set()
    );

    expect(rows.active.map((row) => row.sessionId)).toEqual(["s-1", "s-2"]);
    expect(rows.active[0]).toMatchObject({
      title: "One",
      state: "idle",
      model: "m-1",
      archived: false,
    });
    expect(rows.active[1].title).toBe("Two");
  });

  it("degrades a partial descriptor by deriving the remaining referenced sessions", () => {
    const rows = buildWorkspaceSessionRows(
      workspace({
        sessionIds: ["s-1", "s-2"],
        activity: {
          activeSessions: [descriptor({ sessionId: "s-1", state: "running" })],
        },
      }),
      [summary({ sessionId: "s-2", title: "Durable two" })],
      new Set()
    );

    expect(rows.active.map((row) => row.sessionId)).toEqual(["s-1", "s-2"]);
    expect(rows.active[0].state).toBe("running");
    expect(rows.active[1]).toMatchObject({
      title: "Durable two",
      state: "idle",
    });
  });

  it("uses the session id as the title when neither descriptor nor summary provides one", () => {
    const rows = buildWorkspaceSessionRows(
      workspace({ sessionIds: ["bare"] }),
      [],
      new Set()
    );

    expect(rows.active[0]).toMatchObject({ sessionId: "bare", title: "bare" });
  });

  it("moves archived sessions out of the active list into the archived list", () => {
    const rows = buildWorkspaceSessionRows(
      workspace({
        sessionIds: ["s-1", "s-2"],
        activity: {
          activeSessions: [descriptor({ sessionId: "s-1", state: "running" })],
          archivedSessionIds: ["s-2"],
        },
      }),
      [summary({ sessionId: "s-1" }), summary({ sessionId: "s-2", title: "Archived" })],
      new Set(["s-2"])
    );

    expect(rows.active.map((row) => row.sessionId)).toEqual(["s-1"]);
    expect(rows.archived.map((row) => row.sessionId)).toEqual(["s-2"]);
    expect(rows.archived[0]).toMatchObject({ archived: true, title: "Archived" });
  });

  it("moves an archived descriptor row to the archived list instead of dropping it", () => {
    const rows = buildWorkspaceSessionRows(
      workspace({
        sessionIds: ["s-1"],
        activity: {
          activeSessions: [
            descriptor({ sessionId: "s-1", title: "Still here", state: "running" }),
          ],
        },
      }),
      [summary({ sessionId: "s-1" })],
      new Set(["s-1"])
    );

    expect(rows.active).toEqual([]);
    expect(rows.archived).toHaveLength(1);
    expect(rows.archived[0]).toMatchObject({
      sessionId: "s-1",
      title: "Still here",
      state: "running",
      archived: true,
    });
  });

  it("orders active rows running, waiting, idle, then newest activity", () => {
    const rows = buildWorkspaceSessionRows(
      workspace({
        activity: {
          activeSessions: [
            descriptor({
              sessionId: "idle-old",
              state: "idle",
              updatedAt: BASE_TS - 120_000,
            }),
            descriptor({
              sessionId: "idle-new",
              state: "idle",
              updatedAt: BASE_TS,
            }),
            descriptor({
              sessionId: "waiting",
              state: "waiting",
              updatedAt: BASE_TS - 300_000,
            }),
            descriptor({
              sessionId: "running-old",
              state: "running",
              updatedAt: BASE_TS - 600_000,
            }),
            descriptor({
              sessionId: "running-new",
              state: "running",
              updatedAt: BASE_TS,
            }),
          ],
        },
      }),
      [],
      new Set()
    );

    expect(rows.active.map((row) => row.sessionId)).toEqual([
      "running-new",
      "running-old",
      "waiting",
      "idle-new",
      "idle-old",
    ]);
  });

  it("orders archived rows newest activity first", () => {
    const rows = buildWorkspaceSessionRows(
      workspace({
        activity: {
          activeSessions: [
            descriptor({
              sessionId: "a-old",
              state: "running",
              updatedAt: BASE_TS - 600_000,
            }),
            descriptor({
              sessionId: "a-new",
              state: "running",
              updatedAt: BASE_TS,
            }),
          ],
        },
      }),
      [],
      new Set(["a-old", "a-new"])
    );

    expect(rows.archived.map((row) => row.sessionId)).toEqual(["a-new", "a-old"]);
  });

  it("parses string and number timestamps and ignores unparseable values", () => {
    const rows = buildWorkspaceSessionRows(
      workspace({
        activity: {
          activeSessions: [
            descriptor({
              sessionId: "iso",
              updatedAt: new Date(BASE_TS).toISOString(),
            }),
            descriptor({ sessionId: "epoch", updatedAt: BASE_TS - 1 }),
            descriptor({ sessionId: "junk", updatedAt: "not-a-date" }),
          ],
        },
      }),
      [],
      new Set()
    );

    const byId = new Map(rows.active.map((row) => [row.sessionId, row]));
    expect(byId.get("iso")?.lastActivityAt).toBe(BASE_TS);
    expect(byId.get("epoch")?.lastActivityAt).toBe(BASE_TS - 1);
    expect(byId.get("junk")?.lastActivityAt).toBeUndefined();
  });

  it("merges duplicate activity families and de-duplicates their items", () => {
    const rows = buildWorkspaceSessionRows(
      workspace({
        activity: {
          activeSessions: [
            descriptor({
              sessionId: "s-1",
              state: "running",
              activity: [
                { kind: "turn", items: [{ id: "t-1", label: "First turn" }] },
                { kind: "turn", items: [{ id: "t-1", label: "First turn" }, { id: "t-2" }] },
                { kind: "job", items: [{ id: "j-1" }] },
                // Entries without a string family name are skipped.
                { kind: 7, items: [{ id: "ignored" }] } as never,
                null as never,
              ],
            }),
          ],
        },
      }),
      [],
      new Set()
    );

    expect(rows.active[0].activity).toEqual([
      { kind: "turn", items: [{ id: "t-1", label: "First turn" }, { id: "t-2", label: undefined }] },
      { kind: "job", items: [{ id: "j-1", label: undefined }] },
    ]);
  });

  it("ignores malformed descriptor entries without breaking the rest", () => {
    const rows = buildWorkspaceSessionRows(
      workspace({
        activity: {
          activeSessions: [
            null as never,
            { title: "no id" } as never,
            descriptor({ sessionId: "valid", state: "waiting" }),
          ],
        },
      }),
      [],
      new Set()
    );

    expect(rows.active.map((row) => row.sessionId)).toEqual(["valid"]);
  });
});

describe("summarizeWorkspaceIndex", () => {
  it("returns null when the descriptor carries no index status", () => {
    expect(summarizeWorkspaceIndex(undefined)).toBeNull();
  });

  it("reports a running index while work is pending", () => {
    const index: WorkspaceIndexStatus = {
      indexConcurrency: 3,
      indexLimit: 20,
      indexed: 4,
      pending: 6,
      inFlight: 2,
    };

    expect(summarizeWorkspaceIndex(index)).toEqual({
      indexed: 4,
      limit: 20,
      inFlight: 2,
      concurrency: 3,
      pending: 6,
      complete: false,
    });
  });

  it("reports a complete index when nothing is pending or in flight", () => {
    expect(
      summarizeWorkspaceIndex({
        indexConcurrency: 2,
        indexLimit: 20,
        indexed: 20,
        pending: 0,
      })
    ).toMatchObject({ complete: true, inFlight: 0 });
  });

  it("honours an explicit complete flag even while counts lag", () => {
    expect(
      summarizeWorkspaceIndex({
        indexConcurrency: 2,
        indexLimit: 20,
        indexed: 3,
        pending: 4,
        complete: true,
      })
    ).toMatchObject({ complete: true, pending: 4 });
  });

  it("clamps negatives and floors concurrency at one", () => {
    expect(
      summarizeWorkspaceIndex({
        indexConcurrency: 0,
        indexLimit: -5,
        indexed: -2,
        pending: -1,
        inFlight: -3,
      })
    ).toEqual({
      indexed: 0,
      limit: 0,
      inFlight: 0,
      concurrency: 1,
      pending: 0,
      complete: true,
    });
  });

  it("truncates fractional counts", () => {
    expect(
      summarizeWorkspaceIndex({
        indexConcurrency: 2.9,
        indexLimit: 10.7,
        indexed: 3.2,
        pending: 1.8,
        inFlight: 0.4,
      })
    ).toMatchObject({
      indexed: 3,
      limit: 10,
      inFlight: 0,
      concurrency: 2,
      pending: 1,
      complete: false,
    });
  });
});

describe("mergeArchivedSessionIds", () => {
  it("returns a new set with the added ids without mutating the input", () => {
    const current = new Set(["a"]);
    const merged = mergeArchivedSessionIds(current, ["b", "c"]);

    expect(merged).toEqual(new Set(["a", "b", "c"]));
    expect(current).toEqual(new Set(["a"]));
    expect(merged).not.toBe(current);
  });

  it("ignores blank and non-string ids", () => {
    const merged = mergeArchivedSessionIds(new Set(), ["ok", "", null as never, 5 as never]);

    expect(merged).toEqual(new Set(["ok"]));
  });
});

describe("withoutArchivedSessionId", () => {
  it("returns a new set without the restored id", () => {
    const current = new Set(["a", "b"]);
    const next = withoutArchivedSessionId(current, "a");

    expect(next).toEqual(new Set(["b"]));
    expect(current).toEqual(new Set(["a", "b"]));
  });

  it("is a no-op copy when the id is absent", () => {
    const next = withoutArchivedSessionId(new Set(["a"]), "missing");

    expect(next).toEqual(new Set(["a"]));
  });
});

describe("isActiveArchiveConflict", () => {
  it("is true only for a 409 status", () => {
    expect(isActiveArchiveConflict({ status: 409 })).toBe(true);
  });

  it.each([{ status: 500 }, { status: 404 }, {}, null, undefined, "409"])(
    "is false for %p",
    (error) => {
      expect(isActiveArchiveConflict(error)).toBe(false);
    }
  );
});
