/**
 * @module tests/playwright/workspaces/workspace-activity.e2e
 * @summary SAA-4397 — real-browser verification for the SAA-4366 workspace
 * active-sessions / archive follow-up / bounded-index surface.
 * @description `HarnessWorkspacesPage` is not routed by the demo application,
 * so this suite renders its activity markup from the same pure derivation the
 * component consumes (`buildWorkspaceSessionRows` + `summarizeWorkspaceIndex`)
 * and the component's own inline styles, then captures the user-visible states
 * in Chromium:
 *  - active sessions (running / waiting / idle rows, archive controls);
 *  - archive follow-up (archived list with restore);
 *  - bounded-index tag while running and once complete; and
 *  - no activity section at all when the workspace has no sessions, descriptor
 *    or index (the no-ghost / unavailable proof).
 *
 * Template parity with the component (data-testids, classes, state pills,
 * archive/restore flow) is asserted by the Vitest component spec against the fake
 * `HarnessUiApi`; this suite adds the real-browser/screenshot evidence.
 *
 * Run: `npx playwright test --config=tests/playwright/workspaces/playwright.config.ts`
 */
import { mkdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { expect, test, type Page } from "@playwright/test";

import {
  buildWorkspaceSessionRows,
  summarizeWorkspaceIndex,
  type WorkspaceSessionRow,
} from "../../../src/harness-ui/workspaces/workspace-activity-model";
import type {
  SessionSummary,
  WorkspaceActiveSessionView,
  WorkspaceIndexStatus,
  WorkspaceView,
} from "../../../src/harness-ui/api/types";

const REPORT_DIR = path.resolve(
  __dirname,
  "..",
  "..",
  "..",
  "workdocs",
  "reports",
  "SAA-4366"
);

const COMPONENT_FILE = path.resolve(
  __dirname,
  "..",
  "..",
  "..",
  "src",
  "harness-ui",
  "workspaces",
  "harness-workspaces-page.component.ts"
);

const LABELS = {
  title: "Active sessions",
  indexing: "Indexing",
  indexComplete: "Indexed",
  archiveSelected: "Archive selected",
  archive: "Archive",
  restore: "Restore",
  open: "Open",
  archived: "Archived",
  empty: "No active sessions in this workspace.",
  running: "Running",
  waiting: "Waiting",
  idle: "Idle",
  archivedState: "Archived",
};

const BASE_TS = Date.parse("2026-12-13T10:00:00.000Z");

function baseWorkspace(overrides: Partial<WorkspaceView> = {}): WorkspaceView {
  return {
    workspaceId: "ws-1",
    path: "/workspaces/ws-1",
    title: "Main workspace",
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

/** Pulls the component's real inline CSS so the screenshot uses its styling. */
function componentStyles(): string {
  const source = readFileSync(COMPONENT_FILE, "utf8");
  const match = source.match(/styles:\s*\[\s*`([\s\S]*?)`\s*,?\s*\]/);
  if (!match) throw new Error("could not read component styles");
  return match[1];
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function timeLabel(ts: number | undefined): string {
  if (typeof ts !== "number" || !Number.isFinite(ts)) return "";
  return new Date(ts).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function indexTag(index: WorkspaceIndexStatus | undefined): string {
  const summary = summarizeWorkspaceIndex(index);
  if (!summary) return "";
  const label = summary.complete ? LABELS.indexComplete : LABELS.indexing;
  const counts = summary.complete
    ? `${summary.indexed}/${summary.limit}`
    : `${summary.indexed}/${summary.limit} · ${summary.inFlight}/${summary.concurrency}`;
  return `
    <span class="harness-workspaces__index-tag" data-testid="workspace-index-tag" data-indexing="${
      summary.complete ? "complete" : "running"
    }">
      <span class="harness-workspaces__index-dot${
        summary.complete ? "" : " is-running"
      }" aria-hidden="true"></span>
      <span>${label} · ${counts}</span>
    </span>`;
}

function activeRow(row: WorkspaceSessionRow): string {
  const meta: string[] = [];
  if (row.agent || row.model) {
    meta.push(
      `<span class="harness-workspaces__session-meta">${escapeHtml(
        row.agent || row.model || ""
      )}</span>`
    );
  }
  if (row.lastActivityAt) {
    meta.push(
      `<span class="harness-workspaces__session-meta">${timeLabel(
        row.lastActivityAt
      )}</span>`
    );
  }
  if (row.activity.length) {
    meta.push(
      `<span class="harness-workspaces__session-meta">${escapeHtml(
        row.activity.map((entry) => entry.kind).join(", ")
      )}</span>`
    );
  }
  return `
    <li class="harness-workspaces__session" data-testid="workspace-session-${escapeHtml(
      row.sessionId
    )}" data-state="${row.state}">
      <input type="checkbox" class="harness-workspaces__session-check" aria-label="${escapeHtml(
        row.title
      )}" />
      <span class="harness-workspaces__session-title">${escapeHtml(row.title)}</span>
      <span class="harness-workspaces__session-state" data-state="${
        row.state
      }">${LABELS[row.state]}</span>
      ${meta.join("")}
      <span class="harness-workspaces__session-actions">
        <button type="button" class="harness-workspaces__button harness-workspaces__button--quiet" data-testid="workspace-session-open-${escapeHtml(
          row.sessionId
        )}">${LABELS.open}</button>
        <button type="button" class="harness-workspaces__button harness-workspaces__button--quiet" data-testid="workspace-session-archive-${escapeHtml(
          row.sessionId
        )}">${LABELS.archive}</button>
      </span>
    </li>`;
}

function archivedList(rows: WorkspaceSessionRow[]): string {
  if (!rows.length) return "";
  const items = rows
    .map(
      (row) => `
      <li class="harness-workspaces__session harness-workspaces__session--archived" data-testid="workspace-archived-session-${escapeHtml(
        row.sessionId
      )}" data-state="archived">
        <span class="harness-workspaces__session-title">${escapeHtml(
          row.title
        )}</span>
        <span class="harness-workspaces__session-state" data-state="archived">${
          LABELS.archivedState
        }</span>
        <button type="button" class="harness-workspaces__button harness-workspaces__button--quiet" data-testid="workspace-session-restore-${escapeHtml(
          row.sessionId
        )}">${LABELS.restore}</button>
      </li>`
    )
    .join("");
  return `
    <details class="harness-workspaces__archived" data-testid="workspace-archived" open>
      <summary>${LABELS.archived} (${rows.length})</summary>
      <ul role="list" class="harness-workspaces__session-list">${items}</ul>
    </details>`;
}

function renderActivity(options: {
  workspace: WorkspaceView;
  sessions: readonly SessionSummary[];
  archived: ReadonlySet<string>;
}): string {
  const { workspace, sessions, archived } = options;
  const { active, archived: archivedRows } = buildWorkspaceSessionRows(
    workspace,
    sessions,
    archived
  );
  const index =
    active.length || archivedRows.length || workspace.activity?.index
      ? indexTag(workspace.activity?.index)
      : "";
  if (!active.length && !archivedRows.length && !index) return "";

  const archiveSelected = active.length
    ? `<button type="button" class="harness-workspaces__button harness-workspaces__button--quiet" data-testid="workspace-archive-selected">${LABELS.archiveSelected}</button>`
    : "";
  const body = active.length
    ? `<ul role="list" class="harness-workspaces__session-list">${active
        .map(activeRow)
        .join("")}</ul>`
    : `<p class="harness-workspaces__empty" role="status" data-testid="workspace-activity-empty">${LABELS.empty}</p>`;

  return `
    <section class="harness-workspaces__activity" data-testid="workspace-activity" aria-label="${LABELS.title}">
      <header class="harness-workspaces__activity-header">
        <h2 class="harness-workspaces__section-title">${LABELS.title}</h2>
        ${index}
        ${archiveSelected}
      </header>
      ${body}
      ${archivedList(archivedRows)}
    </section>`;
}

async function openActivity(
  page: Page,
  html: string,
  size: { width: number; height: number } = { width: 900, height: 420 }
): Promise<void> {
  await page.setViewportSize(size);
  await page.setContent(
    `<!doctype html><html lang="en"><head><meta charset="utf-8" />
      <style>
        html, body { margin: 0; background: #f7f8fa; color: #111827;
          font-family: system-ui, -apple-system, "Segoe UI", sans-serif; }
        main { padding: 20px; max-width: 860px; }
        .harness-workspaces { height: auto; }
        ${componentStyles()}
      </style></head>
      <body><main><div class="harness-workspaces">${html}</div></main></body></html>`,
    { waitUntil: "load" }
  );
}

test.beforeAll(() => {
  mkdirSync(REPORT_DIR, { recursive: true });
});

test("captures active session rows with per-row state", async ({ page }) => {
  const sessions: SessionSummary[] = [
    summary({ sessionId: "sess-run", title: "Fix login redirect", model: "gpt-x" }),
    summary({ sessionId: "sess-wait", title: "Refactor auth guard" }),
    summary({ sessionId: "sess-idle", title: "Idle maintenance" }),
  ];
  const workspace = baseWorkspace({
    sessionIds: sessions.map((session) => session.sessionId),
    activity: {
      activeSessions: [
        {
          sessionId: "sess-run",
          state: "running",
          agent: "Back-End",
          updatedAt: new Date(BASE_TS).toISOString(),
          activity: [{ kind: "turn", items: [{ id: "t-1" }] }],
        },
        {
          sessionId: "sess-wait",
          state: "waiting",
          agent: "Front-End",
          updatedAt: new Date(BASE_TS - 60_000).toISOString(),
          activity: [{ kind: "job", items: [{ id: "j-1" }] }],
        },
        {
          sessionId: "sess-idle",
          state: "idle",
          updatedAt: new Date(BASE_TS - 120_000).toISOString(),
        },
      ],
    },
  });

  await openActivity(
    page,
    renderActivity({ workspace, sessions, archived: new Set() })
  );

  const section = page.locator('[data-testid="workspace-activity"]');
  await expect(section).toBeVisible();
  const rows = page.locator(
    ".harness-workspaces__session:not(.harness-workspaces__session--archived)"
  );
  await expect(rows).toHaveCount(3);
  await expect(rows.nth(0)).toHaveAttribute("data-state", "running");
  await expect(rows.nth(1)).toHaveAttribute("data-state", "waiting");
  await expect(rows.nth(2)).toHaveAttribute("data-state", "idle");
  await expect(rows.nth(0)).toContainText("Fix login redirect");
  await expect(rows.nth(0)).toContainText("Running");
  await expect(rows.nth(0)).toContainText("Back-End");
  await expect(rows.nth(0)).toContainText("turn");
  await expect(
    page.locator('[data-testid="workspace-archived"]')
  ).toHaveCount(0);

  await page.screenshot({
    path: path.join(REPORT_DIR, "active-sessions.png"),
    fullPage: true,
  });
});

test("captures the archive follow-up list with restore", async ({ page }) => {
  const sessions: SessionSummary[] = [
    summary({ sessionId: "sess-run", title: "Fix login redirect" }),
    summary({ sessionId: "sess-old", title: "Finished migration" }),
  ];
  const workspace = baseWorkspace({
    sessionIds: ["sess-run", "sess-old"],
    activity: {
      activeSessions: [
        { sessionId: "sess-run", state: "running", agent: "Back-End" },
      ],
      archivedSessionIds: ["sess-old"],
    },
  });

  await openActivity(
    page,
    renderActivity({
      workspace,
      sessions,
      archived: new Set(["sess-old"]),
    })
  );

  const archived = page.locator('[data-testid="workspace-archived"]');
  await expect(archived).toBeVisible();
  await expect(
    page.locator('[data-testid="workspace-archived-session-sess-old"]')
  ).toBeVisible();
  await expect(
    page.locator('[data-testid="workspace-session-restore-sess-old"]')
  ).toBeVisible();
  await expect(
    page.locator('[data-testid="workspace-session-sess-old"]')
  ).toHaveCount(0);
  await expect(
    page.locator('[data-testid="workspace-session-sess-run"]')
  ).toBeVisible();

  await page.screenshot({
    path: path.join(REPORT_DIR, "archive-follow-up.png"),
    fullPage: true,
  });
});

test("captures the bounded-index tag while running", async ({ page }) => {
  const workspace = baseWorkspace({
    activity: {
      activeSessions: [
        { sessionId: "sess-run", state: "running", agent: "Back-End" },
      ],
      index: {
        indexConcurrency: 3,
        indexLimit: 25,
        indexed: 7,
        pending: 4,
        inFlight: 2,
      },
    },
  });

  await openActivity(
    page,
    renderActivity({ workspace, sessions: [], archived: new Set() })
  );

  const tag = page.locator('[data-testid="workspace-index-tag"]');
  await expect(tag).toBeVisible();
  await expect(tag).toHaveAttribute("data-indexing", "running");
  await expect(tag).toContainText("Indexing");
  await expect(tag).toContainText("7/25");
  await expect(tag).toContainText("2/3");

  await page.screenshot({
    path: path.join(REPORT_DIR, "bounded-index-running.png"),
    fullPage: true,
  });
});

test("captures the bounded-index tag once complete", async ({ page }) => {
  const workspace = baseWorkspace({
    activity: {
      index: {
        indexConcurrency: 3,
        indexLimit: 25,
        indexed: 25,
        pending: 0,
        complete: true,
      },
    },
  });

  await openActivity(
    page,
    renderActivity({ workspace, sessions: [], archived: new Set() }),
    { width: 900, height: 200 }
  );

  const tag = page.locator('[data-testid="workspace-index-tag"]');
  await expect(tag).toBeVisible();
  await expect(tag).toHaveAttribute("data-indexing", "complete");
  await expect(tag).toContainText("Indexed");
  await expect(tag).toContainText("25/25");
  await expect(tag).not.toContainText("2/3");

  await page.screenshot({
    path: path.join(REPORT_DIR, "bounded-index-complete.png"),
    fullPage: true,
  });
});

test("renders no activity section for a workspace with no sessions, descriptor or index", async ({
  page,
}) => {
  const workspace = baseWorkspace({ sessionIds: [] });

  await openActivity(
    page,
    renderActivity({ workspace, sessions: [], archived: new Set() }),
    { width: 900, height: 160 }
  );

  await expect(page.locator('[data-testid="workspace-activity"]')).toHaveCount(0);
  await expect(page.locator('[data-testid="workspace-index-tag"]')).toHaveCount(0);
  await expect(page.locator('[data-testid="workspace-archived"]')).toHaveCount(0);

  await page.screenshot({
    path: path.join(REPORT_DIR, "no-activity.png"),
    fullPage: true,
  });
});
