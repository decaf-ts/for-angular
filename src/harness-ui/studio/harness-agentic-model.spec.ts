import type {
  AgenticRunEventFrame,
  AgenticSessionEvent,
  AgenticSessionMeta,
} from "../api/types";
import {
  buildDelegationTree,
  contentText,
  entryForEvent,
  entryFromFrame,
  entryFromSessionEvent,
  flattenDelegations,
} from "./harness-agentic-model";

function session(
  overrides: Partial<AgenticSessionMeta> & { sessionId: string }
): AgenticSessionMeta {
  return {
    parentSessionId: null,
    agentId: `agent-${overrides.sessionId}`,
    label: overrides.sessionId,
    depth: 0,
    ...overrides,
  };
}

function frame(
  overrides: Partial<AgenticRunEventFrame> = {}
): AgenticRunEventFrame {
  return {
    runId: "run-1",
    sessionId: "s1",
    parentSessionId: null,
    agentId: "a1",
    label: "Session",
    depth: 0,
    type: "user/message",
    payload: {},
    seq: 1,
    ts: 1000,
    ...overrides,
  };
}

function event(
  overrides: Partial<AgenticSessionEvent> & { id: string; type: string }
): AgenticSessionEvent {
  return {
    sessionId: "s1",
    seq: 1,
    payload: {},
    ts: 1000,
    ...overrides,
  };
}

describe("harness-agentic-model contentText", () => {
  it("returns a bare string unchanged", () => {
    expect(contentText("plain")).toBe("plain");
  });

  it("joins visible text blocks and drops reasoning-only blocks", () => {
    expect(
      contentText([
        { type: "text", text: "first" },
        { type: "reasoning", text: "hidden" },
        { type: "text", text: "second" },
        { type: "text", text: "   " },
      ])
    ).toBe("first\nsecond");
  });

  it("recurses into a block that carries nested content", () => {
    expect(
      contentText([{ type: "tool_use", content: [{ type: "text", text: "nested" }] }])
    ).toBe("nested");
  });

  it("projects an object with text or content", () => {
    expect(contentText({ text: "obj-text" })).toBe("obj-text");
    expect(contentText({ content: "obj-content" })).toBe("obj-content");
  });

  it("returns an empty string for unknown values", () => {
    expect(contentText(undefined)).toBe("");
    expect(contentText(null)).toBe("");
    expect(contentText(42)).toBe("");
  });
});

describe("harness-agentic-model buildDelegationTree", () => {
  it("builds parent/child levels sorted by depth then label", () => {
    const tree = buildDelegationTree([
      session({ sessionId: "root", label: "Root", depth: 0 }),
      session({
        sessionId: "b",
        parentSessionId: "root",
        label: "Bravo",
        depth: 1,
      }),
      session({
        sessionId: "a",
        parentSessionId: "root",
        label: "Alpha",
        depth: 1,
      }),
    ]);

    expect(tree).toHaveLength(1);
    expect(tree[0].sessionId).toBe("root");
    expect(tree[0].children.map((node) => node.label)).toEqual([
      "Alpha",
      "Bravo",
    ]);
  });

  it("promotes an orphan to a root so no session is dropped", () => {
    const tree = buildDelegationTree([
      session({ sessionId: "root", depth: 0 }),
      session({
        sessionId: "orphan",
        parentSessionId: "missing",
        label: "Orphan",
        depth: 1,
      }),
    ]);

    expect(tree.map((node) => node.sessionId).sort()).toEqual([
      "orphan",
      "root",
    ]);
  });

  it("nests grandchildren under their parent", () => {
    const tree = buildDelegationTree([
      session({ sessionId: "root", depth: 0 }),
      session({ sessionId: "child", parentSessionId: "root", depth: 1 }),
      session({
        sessionId: "grandchild",
        parentSessionId: "child",
        depth: 2,
      }),
    ]);

    expect(tree[0].sessionId).toBe("root");
    expect(tree[0].children[0].sessionId).toBe("child");
    expect(tree[0].children[0].children[0].sessionId).toBe("grandchild");
  });

  it("returns an empty array for no sessions", () => {
    expect(buildDelegationTree([])).toEqual([]);
  });
});

describe("harness-agentic-model flattenDelegations", () => {
  it("flattens depth-first with level, depth and hasChildren", () => {
    const tree = buildDelegationTree([
      session({ sessionId: "root", label: "Root", depth: 0 }),
      session({
        sessionId: "child",
        parentSessionId: "root",
        label: "Child",
        depth: 1,
      }),
      session({
        sessionId: "grandchild",
        parentSessionId: "child",
        label: "Grand",
        depth: 2,
      }),
    ]);

    const rows = flattenDelegations(tree);
    expect(rows).toHaveLength(3);
    expect(rows.map((row) => row.sessionId)).toEqual([
      "root",
      "child",
      "grandchild",
    ]);
    expect(rows.map((row) => row.level)).toEqual([0, 1, 2]);
    expect(rows.map((row) => row.depth)).toEqual([0, 1, 2]);
    expect(rows.map((row) => row.hasChildren)).toEqual([true, true, false]);
    expect(rows[2].parentSessionId).toBe("child");
    expect(rows[2].agentId).toBe("agent-grandchild");
  });
});

describe("harness-agentic-model entryForEvent", () => {
  it("maps a user message", () => {
    expect(
      entryForEvent("user/message", { content: "hello" }, "s1:1")
    ).toEqual({ id: "s1:1", kind: "message", role: "user", text: "hello" });
  });

  it("drops an empty user message", () => {
    expect(entryForEvent("user/message", {}, "s1:1")).toBeNull();
    expect(entryForEvent("user/message", { content: "   " }, "s1:1")).toBeNull();
  });

  it("maps a system message", () => {
    expect(
      entryForEvent("system/message", { message: "booting" }, "s1:2")
    ).toEqual({
      id: "s1:2",
      kind: "message",
      role: "system",
      text: "booting",
    });
  });

  it("maps an assistant message from its content blocks", () => {
    expect(
      entryForEvent(
        "assistant/message",
        { message: { content: [{ type: "text", text: "answer" }] } },
        "s1:3"
      )
    ).toEqual({
      id: "s1:3",
      kind: "message",
      role: "assistant",
      text: "answer",
    });
  });

  it("maps a tool call with its name and serialised arguments", () => {
    const entry = entryForEvent(
      "tool/call",
      { call: { name: "search", arguments: { q: "x" } } },
      "s1:4"
    );
    expect(entry).toMatchObject({
      id: "s1:4",
      kind: "tool-call",
      name: "search",
    });
    expect(JSON.parse(entry!.text)).toEqual({ q: "x" });
  });

  it("falls back to a top-level tool name and default", () => {
    expect(
      entryForEvent("tool/call", { name: "read" }, "s1:5")?.name
    ).toBe("read");
    expect(entryForEvent("tool/call", {}, "s1:6")?.name).toBe("tool");
  });

  it("maps a durable tool result carried on message", () => {
    expect(
      entryForEvent(
        "tool/result",
        {
          message: {
            name: "search",
            content: [{ type: "text", text: "result text" }],
          },
        },
        "s1:7"
      )
    ).toEqual({
      id: "s1:7",
      kind: "tool-result",
      name: "search",
      text: "result text",
    });
  });

  it("maps a live tool result carried on result", () => {
    expect(
      entryForEvent(
        "tool/result",
        { result: { name: "read", content: "ok" } },
        "s1:8"
      )
    ).toEqual({
      id: "s1:8",
      kind: "tool-result",
      name: "read",
      text: "ok",
    });
  });

  it("returns null for trace-only event types", () => {
    expect(entryForEvent("agentic/state", { status: "running" }, "s1:9")).toBeNull();
  });
});

describe("harness-agentic-model entryFromFrame", () => {
  it("uses the durable session:seq identity", () => {
    const entry = entryFromFrame(
      frame({ type: "user/message", payload: { content: "hi" }, seq: 7 })
    );
    expect(entry).toMatchObject({ id: "s1:7", role: "user", text: "hi" });
  });

  it("falls back to the frame timestamp when seq is missing", () => {
    const entry = entryFromFrame(
      frame({
        type: "user/message",
        payload: { content: "hi" },
        seq: undefined,
        ts: 1234,
      })
    );
    expect(entry?.id).toBe("s1:1234");
  });

  it("renders a delegation marker from the payload", () => {
    expect(
      entryFromFrame(
        frame({
          type: "agentic/delegate",
          payload: { label: "Researcher", agentId: "agent-a" },
          seq: 2,
        })
      )
    ).toEqual({
      id: "s1:2",
      kind: "delegation",
      role: "assistant",
      name: "agent-a",
      text: "Researcher",
    });
  });

  it("renders a child-end status marker", () => {
    expect(
      entryFromFrame(
        frame({
          type: "agentic/child-end",
          payload: { status: "done" },
          seq: 3,
        })
      )
    ).toEqual({ id: "s1:3", kind: "status", status: "done", text: "done" });
  });

  it("returns null for a frame with no transcript content", () => {
    expect(
      entryFromFrame(frame({ type: "agentic/heartbeat", payload: {}, seq: 4 }))
    ).toBeNull();
  });
});

describe("harness-agentic-model entryFromSessionEvent", () => {
  it("maps a durable event to a transcript entry using the event id", () => {
    expect(
      entryFromSessionEvent(
        event({
          id: "s1:11",
          type: "assistant/message",
          payload: { message: { content: [{ type: "text", text: "hello" }] } },
        })
      )
    ).toEqual({
      id: "s1:11",
      kind: "message",
      role: "assistant",
      text: "hello",
    });
  });

  it("returns null for an unmapped durable event", () => {
    expect(
      entryFromSessionEvent(event({ id: "s1:12", type: "trace/step" }))
    ).toBeNull();
  });
});
