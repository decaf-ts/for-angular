import type { AgenticSessionEvent } from "../api/types";
import {
  parsePatchFiles,
  projectWorkspaceSession,
} from "./workspace-session-model";

function event(
  seq: number,
  type: string,
  payload: Record<string, unknown>,
  ts = 1_700_000_000_000 + seq
): AgenticSessionEvent {
  return {
    id: `sess-1:${seq}`,
    sessionId: "sess-1",
    seq,
    type,
    payload,
    ts,
  };
}

describe("parsePatchFiles", () => {
  it("parses structured Codex patch headers into add/update/delete files", () => {
    const patch = [
      "*** Begin Patch",
      "*** Add File: src/new.ts",
      "+export const answer = 42;",
      "*** Update File: src/app.ts",
      "@@ -1,2 +1,3 @@",
      " const existing = true;",
      "-const removed = 1;",
      "+const added = 2;",
      "*** Delete File: src/old.ts",
      "*** End Patch",
    ].join("\n");

    const files = parsePatchFiles(patch);

    expect(files.map((file) => ({ path: file.file, kind: file.kind }))).toEqual([
      { path: "src/new.ts", kind: "add" },
      { path: "src/app.ts", kind: "update" },
      { path: "src/old.ts", kind: "delete" },
    ]);
    expect(files[0]).toMatchObject({ added: 1, removed: 0 });
    expect(files[1]).toMatchObject({ added: 1, removed: 1 });
    expect(files[1].rows.some((row) => row.type === "add")).toBe(true);
    expect(files[1].rows.some((row) => row.type === "del")).toBe(true);
    expect(files[1].rows.some((row) => row.type === "context")).toBe(true);
  });

  it("parses unified diffs without counting header lines as content", () => {
    const patch = [
      "--- a/src/app.ts",
      "+++ b/src/app.ts",
      "@@ -1 +1 @@",
      "-old line",
      "+new line",
    ].join("\n");

    const files = parsePatchFiles(patch);

    expect(files).toHaveLength(1);
    expect(files[0]).toMatchObject({
      file: "src/app.ts",
      kind: "update",
      added: 1,
      removed: 1,
    });
    expect(files[0].rows[0]).toEqual({
      type: "file",
      text: "src/app.ts",
    });
  });

  it("returns an empty list for empty or non-string input", () => {
    expect(parsePatchFiles("")).toEqual([]);
    expect(parsePatchFiles(undefined as unknown as string)).toEqual([]);
  });
});

describe("projectWorkspaceSession", () => {
  it("projects empty events into an empty projection", () => {
    expect(projectWorkspaceSession([])).toEqual({
      messages: [],
      changedFiles: [],
      checks: [],
      pending: false,
    });
  });

  it("keeps user and assistant messages in log order with text and reasoning", () => {
    const projection = projectWorkspaceSession([
      event(1, "user/message", { content: "Please update the page." }),
      event(2, "assistant/message", {
        message: {
          content: [
            { type: "reasoning", text: "Think it through." },
            { type: "text", text: "Here is the plan." },
          ],
        },
      }),
    ]);

    expect(projection.messages.map((message) => message.role)).toEqual([
      "user",
      "assistant",
    ]);
    expect(projection.messages[0].blocks[0]).toEqual({
      kind: "text",
      text: "Please update the page.",
    });
    expect(projection.messages[1].blocks).toEqual([
      { kind: "reasoning", text: "Think it through." },
      { kind: "text", text: "Here is the plan." },
    ]);
  });

  // Regression: the durable `tool/call` event stores `arguments` as the
  // JSON-encoded argument string (e.g. `{"input":"*** Begin Patch…"}`) while the
  // parsed arguments live on `payload.call.args`. The projection resolves the
  // args object first so it finds the embedded patch and derives the diff.
  it("matches tool results to calls and derives changed files and inline diffs", () => {
    const patch = [
      "*** Update File: src/app.ts",
      "@@ -1 +1,2 @@",
      " const keep = true;",
      "+const fresh = 1;",
      "-const stale = 0;",
    ].join("\n");

    const projection = projectWorkspaceSession([
      event(1, "tool/call", {
        call: { id: "call-1", name: "apply_patch", args: { input: patch } },
        arguments: JSON.stringify({ input: patch }),
      }),
      event(2, "tool/result", {
        call: { id: "call-1", name: "apply_patch" },
        result: { content: "applied", isError: false },
      }),
    ]);

    const block = projection.messages[0].blocks[0];
    expect(block.kind).toBe("tool");
    if (block.kind !== "tool") throw new Error("expected tool block");
    expect(block.state).toBe("done");
    expect(block.error).toBe(false);
    expect(block.output).toBe("applied");
    expect(block.diff).toEqual({
      file: "src/app.ts",
      rows: expect.arrayContaining([
        expect.objectContaining({ type: "add" }),
        expect.objectContaining({ type: "del" }),
      ]),
    });

    expect(projection.changedFiles).toEqual([
      { path: "src/app.ts", added: 1, removed: 1, kind: "update" },
    ]);
  });

  it("derives a diff when a mutating tool carries the raw patch text", () => {
    const patch = [
      "*** Update File: src/app.ts",
      "@@ -1 +1,2 @@",
      " const keep = true;",
      "+const fresh = 1;",
      "-const stale = 0;",
    ].join("\n");

    const projection = projectWorkspaceSession([
      event(1, "tool/call", {
        call: { id: "call-raw", name: "apply_patch" },
        arguments: patch,
      }),
      event(2, "tool/result", {
        call: { id: "call-raw", name: "apply_patch" },
        result: { content: "applied", isError: false },
      }),
    ]);

    const block = projection.messages[0].blocks[0];
    if (block.kind !== "tool") throw new Error("expected tool block");
    expect(block.diff?.file).toBe("src/app.ts");
    expect(projection.changedFiles).toEqual([
      { path: "src/app.ts", added: 1, removed: 1, kind: "update" },
    ]);
  });

  it("marks failed tool results as errors and surfaces check pills", () => {
    const projection = projectWorkspaceSession([
      event(1, "tool/call", {
        call: { id: "check-1", name: "npm test" },
        arguments: { command: "npm test" },
      }),
      event(2, "tool/result", {
        call: { id: "check-1", name: "npm test" },
        result: { content: "1 failing", isError: true },
      }),
      event(3, "tool/call", {
        call: { id: "check-2", name: "eslint" },
        arguments: {},
      }),
      event(4, "tool/result", {
        call: { id: "check-2", name: "eslint" },
        result: { content: "clean", isError: false },
      }),
    ]);

    expect(projection.checks).toEqual([
      { id: "check-1", label: "npm test", passed: false },
      { id: "check-2", label: "eslint", passed: true },
    ]);
    const failed = projection.messages[0].blocks[0];
    if (failed.kind !== "tool") throw new Error("expected tool block");
    expect(failed.state).toBe("error");
    expect(failed.error).toBe(true);
  });

  it("tracks the pending flag across turn boundaries", () => {
    expect(
      projectWorkspaceSession([event(1, "turn/start", {})]).pending
    ).toBe(true);
    expect(
      projectWorkspaceSession([
        event(1, "turn/start", {}),
        event(2, "turn/end", {}),
      ]).pending
    ).toBe(false);
  });

  it("handles assistant tool-call blocks and unmatched results without fabricating data", () => {
    const projection = projectWorkspaceSession([
      event(1, "assistant/message", {
        message: {
          content: [
            {
              type: "tool-call",
              id: "call-9",
              name: "read_file",
              arguments: { path: "src/app.ts" },
            },
          ],
        },
      }),
      event(2, "tool/result", {
        call: { id: "unknown-call" },
        result: { content: "ignored", isError: false },
      }),
    ]);

    expect(projection.messages).toHaveLength(1);
    const block = projection.messages[0].blocks[0];
    if (block.kind !== "tool") throw new Error("expected tool block");
    expect(block.input).toContain("src/app.ts");
    expect(projection.changedFiles).toEqual([]);
    expect(projection.checks).toEqual([]);
  });
});
