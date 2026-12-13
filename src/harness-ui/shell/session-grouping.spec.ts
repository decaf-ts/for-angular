import { groupSessionsByRecency } from "@decaf-ts/for-angular/harness-ui";

interface Session {
  sessionId: string;
  title: string;
  updatedAt?: string;
  createdAt?: string;
}

const NOW = new Date("2026-02-10T12:00:00.000Z");

function session(id: string, iso?: string, created?: string): Session {
  return { sessionId: id, title: id, updatedAt: iso, createdAt: created };
}

describe("groupSessionsByRecency", () => {
  it("buckets sessions into today, yesterday and earlier", () => {
    const groups = groupSessionsByRecency<Session>(
      [
        session("today", "2026-02-10T09:00:00.000Z"),
        session("yesterday", "2026-02-09T09:00:00.000Z"),
        session("earlier", "2026-02-01T09:00:00.000Z"),
      ],
      NOW,
    );
    expect(groups.map((group) => group.id)).toEqual([
      "today",
      "yesterday",
      "earlier",
    ]);
    expect(groups[0].items.map((item) => item.sessionId)).toEqual(["today"]);
    expect(groups[1].items.map((item) => item.sessionId)).toEqual([
      "yesterday",
    ]);
    expect(groups[2].items.map((item) => item.sessionId)).toEqual(["earlier"]);
  });

  it("drops empty buckets so no empty group heading renders", () => {
    const groups = groupSessionsByRecency<Session>(
      [session("earlier", "2025-12-01T09:00:00.000Z")],
      NOW,
    );
    expect(groups).toHaveLength(1);
    expect(groups[0].id).toBe("earlier");
  });

  it("sorts each bucket most recent first without mutating input", () => {
    const input = [
      session("a", "2026-02-10T08:00:00.000Z"),
      session("b", "2026-02-10T11:00:00.000Z"),
    ];
    const groups = groupSessionsByRecency(input, NOW);
    expect(groups[0].items.map((item) => item.sessionId)).toEqual(["b", "a"]);
    expect(input.map((item) => item.sessionId)).toEqual(["a", "b"]);
  });

  it("falls back to createdAt and treats invalid timestamps as earlier", () => {
    const groups = groupSessionsByRecency<Session>(
      [
        session("created", undefined, "2026-02-10T10:00:00.000Z"),
        session("invalid", "not-a-date"),
        session("missing"),
      ],
      NOW,
    );
    expect(groups.find((group) => group.id === "today")?.items[0].sessionId).toBe(
      "created",
    );
    expect(
      groups
        .find((group) => group.id === "earlier")
        ?.items.map((item) => item.sessionId)
        .sort(),
    ).toEqual(["invalid", "missing"]);
  });

  it("exposes translation keys for each bucket", () => {
    const groups = groupSessionsByRecency<Session>(
      [session("today", "2026-02-10T09:00:00.000Z")],
      NOW,
    );
    expect(groups[0].labelKey).toBe("harness.sessions.today");
  });
});
