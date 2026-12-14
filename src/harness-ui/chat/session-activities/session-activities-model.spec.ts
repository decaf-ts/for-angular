import type {
  SessionActivityContribution,
  SessionActivityItem,
} from "@decaf-ts/ui-decorators/plugin";

import {
  SESSION_ACTIVITY_DEFAULT_ORDER,
  SessionActivityRegistry,
  isSessionActivityStatus,
  normalizeSessionActivityItem,
  orderSessionActivitySections,
  projectSessionActivitySections,
  sessionActivityViews,
  type HarnessSessionActivitySection,
} from "./session-activities-model";

function item(overrides: Partial<SessionActivityItem> = {}): SessionActivityItem {
  return {
    id: "item-1",
    status: "running",
    text: "Indexing",
    ...overrides,
  };
}

function section(
  overrides: Partial<HarnessSessionActivitySection> = {},
): HarnessSessionActivitySection {
  return {
    key: "local:section",
    id: "section",
    label: "Section",
    items: [item()],
    ...overrides,
  };
}

function contribution(
  overrides: Partial<SessionActivityContribution> = {},
): SessionActivityContribution {
  return {
    kind: "session-activity",
    id: "section",
    title: "Section",
    data: { items: [item()] },
    ...overrides,
  };
}

describe("normalizeSessionActivityItem", () => {
  it("keeps a well-formed item and its optional fields", () => {
    expect(
      normalizeSessionActivityItem({
        id: "  job-1  ",
        status: "done",
        text: "Finished",
        detail: "all steps",
        time: 42,
        weight: 3,
      }),
    ).toEqual({
      id: "job-1",
      status: "done",
      text: "Finished",
      detail: "all steps",
      time: 42,
      weight: 3,
    });
  });

  it("drops detail/time/weight when empty or malformed", () => {
    expect(
      normalizeSessionActivityItem({
        id: "job-1",
        status: "running",
        text: "Working",
        detail: "   ",
        time: true,
        weight: Number.POSITIVE_INFINITY,
      }),
    ).toEqual({ id: "job-1", status: "running", text: "Working" });
  });

  it("coerces an unknown status to inactive", () => {
    expect(
      normalizeSessionActivityItem({
        id: "job-1",
        status: "teleporting",
        text: "Working",
      })?.status,
    ).toBe("inactive");
  });

  it("preserves a literal or suppressed time slot", () => {
    expect(
      normalizeSessionActivityItem({
        id: "job-1",
        status: "waiting",
        text: "Waiting",
        time: "just now",
      })?.time,
    ).toBe("just now");
    expect(
      normalizeSessionActivityItem({
        id: "job-1",
        status: "waiting",
        text: "Waiting",
        time: null,
      }),
    ).toHaveProperty("time", null);
  });

  it.each([
    ["null", null],
    ["array", []],
    ["missing id", { status: "running", text: "Working" }],
    ["blank id", { id: "  ", status: "running", text: "Working" }],
    ["missing text", { id: "job-1", status: "running" }],
    ["blank text", { id: "job-1", status: "running", text: "   " }],
  ])("rejects %s", (_label, value) => {
    expect(normalizeSessionActivityItem(value)).toBeUndefined();
  });
});

describe("isSessionActivityStatus", () => {
  it("accepts the known vocabulary and rejects anything else", () => {
    expect(isSessionActivityStatus("attention")).toBe(true);
    expect(isSessionActivityStatus("done")).toBe(true);
    expect(isSessionActivityStatus("teleporting")).toBe(false);
    expect(isSessionActivityStatus(3)).toBe(false);
  });
});

describe("projectSessionActivitySections", () => {
  it("derives the key, label, order, and enabled flag", () => {
    const [projected] = projectSessionActivitySections([
      contribution({
        id: "workspace",
        pluginId: "acme.indexer",
        title: "Workspace",
        order: 12,
        data: { items: [item()] },
      }),
    ]);

    expect(projected).toEqual({
      key: "acme.indexer:workspace",
      id: "workspace",
      pluginId: "acme.indexer",
      label: "Workspace",
      order: 12,
      uncounted: false,
      enabled: true,
      items: [item()],
    });
  });

  it("falls back from title to label to id", () => {
    const projected = projectSessionActivitySections([
      contribution({ id: "a", title: undefined, label: "Label A" }),
      contribution({ id: "b", title: undefined, label: undefined }),
    ]);

    const labels = Object.fromEntries(
      projected.map((entry) => [entry.id, entry.label]),
    );
    expect(labels).toEqual({ a: "Label A", b: "b" });
  });

  it("scopes sections to the active session", () => {
    const scoped = contribution({
      id: "scoped",
      data: { sessionId: "session-1", items: [item()] },
    });
    const unscoped = contribution({ id: "unscoped", data: { items: [item()] } });

    expect(
      projectSessionActivitySections([scoped], "session-1").map(
        (entry) => entry.id,
      ),
    ).toEqual(["scoped"]);
    expect(projectSessionActivitySections([scoped], "session-2")).toEqual([]);
    expect(projectSessionActivitySections([scoped])).toEqual([]);
    expect(
      projectSessionActivitySections([scoped, unscoped], "session-2").map(
        (entry) => entry.id,
      ),
    ).toEqual(["unscoped"]);
    expect(
      projectSessionActivitySections([scoped, unscoped]).map(
        (entry) => entry.id,
      ),
    ).toEqual(["unscoped"]);
  });

  it("normalizes items and drops malformed ones", () => {
    const [projected] = projectSessionActivitySections([
      contribution({
        data: {
          items: [
            { id: "ok", status: "done", text: "Done" },
            { id: "", status: "done", text: "No id" },
            { id: "no-text", status: "done", text: "" },
            { id: "unknown", status: "mystery", text: "Unknown" },
          ] as unknown as SessionActivityItem[],
        },
      }),
    ]);

    expect(projected.items.map((entry) => entry.id)).toEqual(["ok", "unknown"]);
    expect(projected.items[1].status).toBe("inactive");
  });

  it("keeps the last contribution for a key so a local entry overrides", () => {
    const first = contribution({
      pluginId: "acme.indexer",
      title: "Catalog",
      data: { items: [item({ id: "catalog" })] },
    });
    const second = contribution({
      pluginId: "acme.indexer",
      title: "Local",
      data: { items: [item({ id: "local" })] },
    });

    const projected = projectSessionActivitySections([first, second]);
    expect(projected).toHaveLength(1);
    expect(projected[0].label).toBe("Local");
    expect(projected[0].items.map((entry) => entry.id)).toEqual(["local"]);
  });

  it("carries the uncounted flag", () => {
    const [projected] = projectSessionActivitySections([
      contribution({ data: { uncounted: true, items: [item()] } }),
    ]);
    expect(projected.uncounted).toBe(true);
  });
});

describe("orderSessionActivitySections", () => {
  it("sorts by explicit order, then the 200 default, then key", () => {
    expect(SESSION_ACTIVITY_DEFAULT_ORDER).toBe(200);

    const ordered = orderSessionActivitySections([
      section({ key: "local:z", label: "Z" }),
      section({ key: "local:explicit-200", order: 200 }),
      section({ key: "local:early", order: 5 }),
      section({ key: "local:a", label: "A" }),
      section({ key: "local:late", order: 500 }),
    ]);

    expect(ordered.map((entry) => entry.key)).toEqual([
      "local:early",
      "local:a",
      "local:explicit-200",
      "local:z",
      "local:late",
    ]);
  });

  it("does not mutate the input array", () => {
    const input = [
      section({ key: "local:b" }),
      section({ key: "local:a", order: 1 }),
    ];
    const copy = [...input];
    orderSessionActivitySections(input);
    expect(input).toEqual(copy);
  });
});

describe("sessionActivityViews", () => {
  it("drops empty and disabled sections and derives the count", () => {
    const views = sessionActivityViews([
      section({ key: "local:valid", items: [item(), item({ id: "item-2" })] }),
      section({ key: "local:empty", items: [] }),
      section({ key: "local:disabled", enabled: false }),
    ]);

    expect(views).toHaveLength(1);
    expect(views[0]).toMatchObject({
      key: "local:valid",
      count: 2,
      uncounted: false,
    });
  });

  it("keeps an uncounted non-empty section without a count badge need", () => {
    const views = sessionActivityViews([
      section({ uncounted: true, items: [item()] }),
    ]);
    expect(views).toHaveLength(1);
    expect(views[0].uncounted).toBe(true);
    expect(views[0].count).toBe(1);
  });
});

describe("SessionActivityRegistry", () => {
  it("registers sections and returns them in render order", () => {
    const registry = new SessionActivityRegistry();
    registry.register(section({ key: "local:late", order: 300 }));
    registry.register(section({ key: "local:early", order: 10 }));

    expect(registry.sections().map((entry) => entry.key)).toEqual([
      "local:early",
      "local:late",
    ]);
  });

  it("restores a replaced section when the replacement is unwound", () => {
    const registry = new SessionActivityRegistry();
    const first = section({ key: "local:a", label: "First", items: [item()] });
    const second = section({
      key: "local:a",
      label: "Second",
      items: [item({ id: "second" })],
    });

    registry.register(first);
    const disposeSecond = registry.register(second);
    expect(registry.sections()[0].label).toBe("Second");

    disposeSecond();
    expect(registry.sections()[0].label).toBe("First");
    expect(registry.sections()[0].items.map((entry) => entry.id)).toEqual([
      "item-1",
    ]);
  });

  it("is idempotent and leaves a newer registration intact", () => {
    const registry = new SessionActivityRegistry();
    const first = section({ key: "local:a", label: "First" });
    const second = section({ key: "local:a", label: "Second" });

    const disposeFirst = registry.register(first);
    const disposeSecond = registry.register(second);

    // A stale disposer must not remove the newer registration.
    disposeFirst();
    expect(registry.sections()[0].label).toBe("Second");

    // Unwinding the replacement restores the replaced section, and repeating
    // the dispose is a no-op.
    disposeSecond();
    disposeSecond();
    expect(registry.sections()[0].label).toBe("First");

    // The stale disposer above already ran (and no-oped); clearing removes it.
    registry.clear();
    expect(registry.sections()).toEqual([]);
  });

  it("counts the items in a section", () => {
    const registry = new SessionActivityRegistry();
    const sample = section({ items: [item(), item({ id: "item-2" })] });
    expect(registry.count(sample)).toBe(2);
    expect(registry.count(section({ items: [] }))).toBe(0);
  });

  it("filters disabled and empty sections from views", () => {
    const registry = new SessionActivityRegistry();
    registry.register(
      section({ key: "local:valid", items: [item()] }),
    );
    registry.register(section({ key: "local:empty", items: [] }));
    registry.register(section({ key: "local:disabled", enabled: false }));

    expect(registry.sections().map((entry) => entry.key)).toEqual([
      "local:empty",
      "local:valid",
    ]);
    expect(registry.views().map((entry) => entry.key)).toEqual(["local:valid"]);
    expect(registry.isEmpty).toBe(false);
  });

  it("is empty when every section is disabled", () => {
    const registry = new SessionActivityRegistry();
    registry.register(section({ key: "local:disabled", enabled: false }));
    expect(registry.sections()).toEqual([]);
    expect(registry.views()).toEqual([]);
    expect(registry.isEmpty).toBe(true);
  });

  it("unregisters by key or id and reports whether it removed anything", () => {
    const registry = new SessionActivityRegistry();
    registry.register(section({ key: "acme.indexer:workspace", id: "workspace" }));
    registry.register(section({ key: "local:other", id: "other" }));

    expect(registry.unregister("acme.indexer:workspace")).toBe(true);
    expect(registry.sections().map((entry) => entry.id)).toEqual(["other"]);

    expect(registry.unregister("other")).toBe(true);
    expect(registry.isEmpty).toBe(true);

    expect(registry.unregister("missing")).toBe(false);
  });

  it("clears every registration", () => {
    const registry = new SessionActivityRegistry();
    registry.register(section({ key: "local:a" }));
    registry.register(section({ key: "local:b" }));
    registry.clear();
    expect(registry.isEmpty).toBe(true);
  });
});
