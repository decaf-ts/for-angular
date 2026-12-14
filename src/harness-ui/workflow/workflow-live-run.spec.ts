import type {
  WorkflowRunEvent,
  WorkflowRunEventType,
  WorkflowRunView,
} from "../api/types";
import {
  applyWorkflowRunEvent,
  isWorkflowRunTerminal,
  liveRunFromView,
  mergeWorkflowRunView,
  replayWorkflowRunEvents,
  type WorkflowLiveRun,
} from "./workflow-live-run";

const NOW = 1_700_000_000_000;

function event(
  seq: number,
  type: WorkflowRunEventType,
  payload: Record<string, unknown> = {},
  overrides: Partial<WorkflowRunEvent> = {}
): WorkflowRunEvent {
  return {
    runId: "run-1",
    workflowId: "wf-1",
    seq,
    type,
    payload,
    ts: NOW + seq,
    ...overrides,
  };
}

function runningView(overrides: Partial<WorkflowRunView> = {}): WorkflowRunView {
  return {
    id: "run-1",
    workflowId: "wf-1",
    workflowRevision: 1,
    status: "running",
    input: "hello",
    results: [],
    costByBlock: {},
    totalCost: 0,
    totalTokens: 0,
    currency: "USD",
    startedAt: NOW,
    updatedAt: NOW,
    ...overrides,
  };
}

function seed(overrides: Partial<WorkflowRunView> = {}): WorkflowLiveRun {
  return liveRunFromView(runningView(overrides));
}

describe("workflow live-run reducer", () => {
  describe("isWorkflowRunTerminal", () => {
    it("treats succeeded, failed, blocked, and cancelled as terminal", () => {
      for (const status of ["succeeded", "failed", "blocked", "cancelled"]) {
        expect(isWorkflowRunTerminal(status)).toBe(true);
      }
    });

    it("treats pending, running, and awaiting_human as live", () => {
      for (const status of ["pending", "running", "awaiting_human"]) {
        expect(isWorkflowRunTerminal(status)).toBe(false);
      }
    });
  });

  describe("liveRunFromView", () => {
    it("seeds a live run from the authoritative view", () => {
      const live = seed({
        id: "run-9",
        status: "running",
        pendingNodeId: "human",
        pendingOptions: ["approve", "reject"],
        totalCost: 0.5,
        totalTokens: 42,
        currency: "EUR",
        results: [
          {
            nodeId: "trigger",
            kind: "trigger",
            status: "succeeded",
            output: "started",
            startedAt: NOW,
            endedAt: NOW + 10,
          },
        ],
      });

      expect(live).toMatchObject({
        runId: "run-9",
        workflowId: "wf-1",
        status: "running",
        pendingNodeId: "human",
        pendingOptions: ["approve", "reject"],
        totalCost: 0.5,
        totalTokens: 42,
        currency: "EUR",
        lastSeq: 0,
        logs: [],
      });
      expect(live.blocks).toEqual([
        {
          nodeId: "trigger",
          kind: "trigger",
          status: "succeeded",
          output: "started",
          logs: [],
          startedAt: NOW,
          endedAt: NOW + 10,
        },
      ]);
    });
  });

  describe("applyWorkflowRunEvent", () => {
    it("dedupes by seq and ignores out-of-order frames", () => {
      const first = applyWorkflowRunEvent(
        seed(),
        event(1, "workflow/block-start", { nodeId: "llm", kind: "llm" })
      );
      const second = applyWorkflowRunEvent(
        first,
        event(2, "workflow/chunk", { nodeId: "llm", text: "Hi" })
      );

      expect(second.lastSeq).toBe(2);

      const duplicate = applyWorkflowRunEvent(
        second,
        event(2, "workflow/chunk", { nodeId: "llm", text: "Hi" })
      );
      expect(duplicate).toBe(second);

      const stale = applyWorkflowRunEvent(
        second,
        event(1, "workflow/block-start", { nodeId: "llm", kind: "llm" })
      );
      expect(stale).toBe(second);
      expect(stale.blocks[0].output).toBe("Hi");
    });

    it("accumulates chunk text into the block output", () => {
      let live = seed();
      live = applyWorkflowRunEvent(
        live,
        event(1, "workflow/block-start", { nodeId: "llm", kind: "llm" })
      );
      live = applyWorkflowRunEvent(
        live,
        event(2, "workflow/chunk", { nodeId: "llm", text: "Hello " })
      );
      live = applyWorkflowRunEvent(
        live,
        event(3, "workflow/chunk", { nodeId: "llm", text: "world" })
      );

      const block = live.blocks.find((entry) => entry.nodeId === "llm");
      expect(block?.status).toBe("running");
      expect(block?.output).toBe("Hello world");
    });

    it("marks block-start running and block-end terminal with output/error", () => {
      let live = seed();
      live = applyWorkflowRunEvent(
        live,
        event(1, "workflow/block-start", { nodeId: "llm", kind: "llm" })
      );
      expect(live.blocks[0]).toMatchObject({
        nodeId: "llm",
        kind: "llm",
        status: "running",
        startedAt: NOW + 1,
      });

      live = applyWorkflowRunEvent(
        live,
        event(2, "workflow/block-end", {
          nodeId: "llm",
          status: "failed",
          error: "provider exploded",
        })
      );
      expect(live.blocks[0]).toMatchObject({
        status: "failed",
        error: "provider exploded",
        endedAt: NOW + 2,
      });
    });

    it("enters awaiting_human on a gate and records the options", () => {
      let live = seed();
      live = applyWorkflowRunEvent(
        live,
        event(1, "workflow/block-start", { nodeId: "human", kind: "human" })
      );
      live = applyWorkflowRunEvent(
        live,
        event(2, "workflow/gate", {
          nodeId: "human",
          options: ["approve", "reject", "maybe", 7],
        })
      );

      expect(live.status).toBe("awaiting_human");
      expect(live.pendingNodeId).toBe("human");
      expect(live.pendingOptions).toEqual(["approve", "reject", "maybe"]);
      expect(live.blocks[0].status).toBe("awaiting_human");
    });

    describe("pending gate clearing", () => {
      function awaitingHuman(): WorkflowLiveRun {
        let live = seed();
        live = applyWorkflowRunEvent(
          live,
          event(1, "workflow/block-start", { nodeId: "human", kind: "human" })
        );
        return applyWorkflowRunEvent(
          live,
          event(2, "workflow/gate", {
            nodeId: "human",
            options: ["approve", "reject"],
          })
        );
      }

      it("holds the pending node and options while awaiting the human", () => {
        const live = awaitingHuman();
        expect(live.status).toBe("awaiting_human");
        expect(live.pendingNodeId).toBe("human");
        expect(live.pendingOptions).toEqual(["approve", "reject"]);
      });

      it.each(["succeeded", "failed", "blocked", "cancelled"] as const)(
        "clears the pending node and options on a terminal run-end (%s)",
        (status) => {
          const live = applyWorkflowRunEvent(
            awaitingHuman(),
            event(3, "workflow/run-end", { status })
          );

          expect(live.status).toBe(status);
          expect(live.pendingNodeId).toBeUndefined();
          expect(live.pendingOptions).toBeUndefined();
        }
      );

      it("clears the pending node and options on workflow/cancel", () => {
        const live = applyWorkflowRunEvent(
          awaitingHuman(),
          event(3, "workflow/cancel", { reason: "user stopped" })
        );

        expect(live.status).toBe("cancelled");
        expect(live.pendingNodeId).toBeUndefined();
        expect(live.pendingOptions).toBeUndefined();
      });
    });

    it("drives the run to cancelled with the cancel reason", () => {
      const live = applyWorkflowRunEvent(
        seed(),
        event(1, "workflow/cancel", { reason: "user stopped" })
      );

      expect(live.status).toBe("cancelled");
      expect(live.error).toBe("user stopped");
      expect(live.finishedAt).toBe(NOW + 1);
      expect(isWorkflowRunTerminal(live.status)).toBe(true);
    });

    it("applies a terminal run-end with status, error, and total cost", () => {
      const live = applyWorkflowRunEvent(
        seed(),
        event(1, "workflow/run-end", {
          status: "failed",
          error: "boom",
          totalCost: 0.75,
        })
      );

      expect(live.status).toBe("failed");
      expect(live.error).toBe("boom");
      expect(live.totalCost).toBe(0.75);
      expect(live.finishedAt).toBe(NOW + 1);
    });

    it("collects block-scoped logs and notify lines while keeping the run log", () => {
      let live = seed();
      live = applyWorkflowRunEvent(
        live,
        event(1, "workflow/log", { nodeId: "llm", message: "thinking" })
      );
      live = applyWorkflowRunEvent(
        live,
        event(2, "workflow/notify", { nodeId: "notify", message: "done" })
      );

      expect(live.blocks.find((entry) => entry.nodeId === "llm")?.logs).toEqual([
        "thinking",
      ]);
      expect(
        live.blocks.find((entry) => entry.nodeId === "notify")?.logs
      ).toEqual(["done"]);
      expect(live.logs.map((entry) => entry.type)).toEqual([
        "workflow/log",
        "workflow/notify",
      ]);
    });

    it("replays a full history in order", () => {
      const live = replayWorkflowRunEvents(seed(), [
        event(1, "workflow/block-start", { nodeId: "trigger", kind: "trigger" }),
        event(2, "workflow/block-end", {
          nodeId: "trigger",
          status: "succeeded",
          output: "go",
        }),
        event(3, "workflow/block-start", { nodeId: "llm", kind: "llm" }),
        event(4, "workflow/chunk", { nodeId: "llm", text: "streamed" }),
        event(5, "workflow/block-end", {
          nodeId: "llm",
          status: "succeeded",
        }),
        event(6, "workflow/run-end", { status: "succeeded", totalCost: 0.2 }),
      ]);

      expect(live.status).toBe("succeeded");
      expect(live.lastSeq).toBe(6);
      expect(live.blocks.map((entry) => [entry.nodeId, entry.status])).toEqual([
        ["trigger", "succeeded"],
        ["llm", "succeeded"],
      ]);
      expect(live.blocks[1].output).toBe("streamed");
    });
  });

  describe("mergeWorkflowRunView", () => {
    it("prefers authoritative result status, output, and cost", () => {
      let live = seed();
      live = applyWorkflowRunEvent(
        live,
        event(1, "workflow/block-start", { nodeId: "llm", kind: "llm" })
      );
      live = applyWorkflowRunEvent(
        live,
        event(2, "workflow/chunk", { nodeId: "llm", text: "partial" })
      );
      live = applyWorkflowRunEvent(
        live,
        event(3, "workflow/log", { nodeId: "llm", message: "kept log" })
      );

      const authoritative = runningView({
        status: "succeeded",
        totalCost: 0.42,
        totalTokens: 99,
        finishedAt: NOW + 500,
        results: [
          {
            nodeId: "llm",
            kind: "llm",
            status: "succeeded",
            output: "the authoritative answer",
          },
        ],
      });

      const merged = mergeWorkflowRunView(live, authoritative);
      expect(merged.status).toBe("succeeded");
      expect(merged.finishedAt).toBe(NOW + 500);
      expect(merged.totalCost).toBe(0.42);
      expect(merged.totalTokens).toBe(99);
      expect(merged.blocks[0]).toMatchObject({
        nodeId: "llm",
        status: "succeeded",
        output: "the authoritative answer",
      });
      expect(merged.blocks[0].logs).toEqual(["kept log"]);
    });

    it("keeps a live status when the view is not terminal yet", () => {
      const live = {
        ...seed({ status: "running" }),
        status: "awaiting_human" as const,
      };
      const merged = mergeWorkflowRunView(live, runningView({ status: "running" }));
      expect(merged.status).toBe("awaiting_human");
    });

    it("adds authoritative blocks that the live stream never saw", () => {
      const merged = mergeWorkflowRunView(
        seed(),
        runningView({
          status: "succeeded",
          results: [
            { nodeId: "notify", kind: "notify", status: "succeeded", output: "sent" },
          ],
        })
      );
      expect(merged.blocks).toEqual([
        {
          nodeId: "notify",
          kind: "notify",
          status: "succeeded",
          output: "sent",
          logs: [],
        },
      ]);
    });

    it.each(["succeeded", "failed", "blocked", "cancelled"] as const)(
      "drops the pending gate for a terminal %s view",
      (status) => {
        const live = seed({
          status: "awaiting_human",
          pendingNodeId: "human",
          pendingOptions: ["approve", "reject"],
        });

        const merged = mergeWorkflowRunView(
          live,
          runningView({ status, finishedAt: NOW + 10 })
        );

        expect(merged.status).toBe(status);
        expect(merged.pendingNodeId).toBeUndefined();
        expect(merged.pendingOptions).toBeUndefined();
      }
    );

    it("keeps the pending gate while the view is awaiting the human", () => {
      const live = seed({
        status: "awaiting_human",
        pendingNodeId: "human",
        pendingOptions: ["approve", "reject"],
      });

      const merged = mergeWorkflowRunView(
        live,
        runningView({
          status: "awaiting_human",
          pendingNodeId: "human",
          pendingOptions: ["approve", "reject"],
        })
      );

      expect(merged.status).toBe("awaiting_human");
      expect(merged.pendingNodeId).toBe("human");
      expect(merged.pendingOptions).toEqual(["approve", "reject"]);
    });
  });
});
