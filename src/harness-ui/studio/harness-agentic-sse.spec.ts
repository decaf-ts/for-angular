import { parseAgenticSseChunk } from "./harness-agentic-sse";

describe("parseAgenticSseChunk", () => {
  it("parses event, id and a JSON object data payload", () => {
    expect(
      parseAgenticSseChunk(
        [
          "event: agentic/state",
          "id: 7",
          'data: {"type":"agentic/state","status":"running"}',
        ].join("\n")
      )
    ).toEqual({
      event: "agentic/state",
      id: "7",
      data: { type: "agentic/state", status: "running" },
    });
  });

  it("defaults the event name to message when absent", () => {
    expect(parseAgenticSseChunk('data: {"a":1}')).toEqual({
      event: "message",
      data: { a: 1 },
    });
  });

  it("wraps a non-object JSON payload as value", () => {
    expect(parseAgenticSseChunk("data: [1,2,3]")).toEqual({
      event: "message",
      data: { value: [1, 2, 3] },
    });
    expect(parseAgenticSseChunk("data: 5")).toEqual({
      event: "message",
      data: { value: 5 },
    });
  });

  it("preserves non-JSON data as a value string", () => {
    expect(parseAgenticSseChunk("data: plain text")).toEqual({
      event: "message",
      data: { value: "plain text" },
    });
  });

  it("joins multiple data lines with a newline", () => {
    expect(
      parseAgenticSseChunk(["data: line one", "data: line two"].join("\n"))
    ).toEqual({
      event: "message",
      data: { value: "line one\nline two" },
    });
  });

  it("ignores comment lines and blank lines", () => {
    expect(
      parseAgenticSseChunk(
        [": keep-alive", "", "event: agentic/delegate", 'data: {"label":"x"}'].join(
          "\n"
        )
      )
    ).toEqual({
      event: "agentic/delegate",
      data: { label: "x" },
    });
  });

  it("handles CRLF chunk separators", () => {
    expect(
      parseAgenticSseChunk('event: agentic/run-end\r\ndata: {"status":"done"}')
    ).toEqual({
      event: "agentic/run-end",
      data: { status: "done" },
    });
  });

  it("omits the id when it is empty", () => {
    expect(parseAgenticSseChunk("id:\ndata: {}")).toEqual({
      event: "message",
      data: {},
    });
  });

  it("returns null when there is no data field", () => {
    expect(parseAgenticSseChunk("event: agentic/state")).toBeNull();
    expect(parseAgenticSseChunk(": comment only")).toBeNull();
    expect(parseAgenticSseChunk("")).toBeNull();
  });
});
