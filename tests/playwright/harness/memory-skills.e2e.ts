/**
 * @module tests/playwright/harness/memory-skills.e2e
 * @summary SAA-4394 — real-browser verification for the SAA-4365 memory
 * skill-management surface (preview/diff, confirmation gate, rename, merge,
 * discovery, custom root, history undo).
 * @description `HarnessMemorySkillsComponent` is exported from
 * `@decaf-ts/for-angular/harness-ui` but the demo application does not route it
 * and the B6 `memory` controller (SAA-4356) is not mounted yet, so this suite
 * renders the surface markup from the same pure helpers the component consumes
 * (`harness-memory.types.ts`) and the component's own inline CSS, then captures
 * the user-visible states in Chromium:
 *  - discovery listing with the evolution opt-out badge;
 *  - rename before/after link preview with Apply gated on the root ack;
 *  - merge folding sources with scope / eval / evolution confirmation and link
 *    rewrites;
 *  - custom skill root validation;
 *  - history ledger with undo.
 *
 * Template parity (data-testids, classes, badges, disabled state) with the
 * component is pinned by the Vitest specs; this suite adds the real-browser
 * screenshot evidence. The live backend integration run is SAA-4370 once B6
 * lands.
 *
 * Run: `npx playwright test --config=tests/playwright/harness/playwright.config.ts`
 */
import { mkdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { expect, test, type Page } from "@playwright/test";

import {
  buildMemoryMergePreview,
  buildMemoryRenamePreview,
  canApplyMemoryPreview,
  emptyMemoryConfirmation,
  isValidMemorySkillRoot,
  memoryPreviewBlockers,
  toMemoryApplyRequest,
  type HarnessMemoryConfirmation,
  type HarnessMemoryDiscoveryLink,
  type HarnessMemoryHistoryEntry,
  type HarnessMemoryPreview,
  type HarnessMemorySkillView,
} from "../../../src/harness-ui/memory/harness-memory.types";

const REPORT_DIR = path.resolve(
  __dirname,
  "..",
  "..",
  "..",
  "workdocs",
  "reports",
  "SAA-4394"
);

const COMPONENT_FILE = path.resolve(
  __dirname,
  "..",
  "..",
  "..",
  "src",
  "harness-ui",
  "memory",
  "harness-memory-skills.component.ts"
);

function skill(
  overrides: Partial<HarnessMemorySkillView> &
    Pick<HarnessMemorySkillView, "id" | "name">
): HarnessMemorySkillView {
  return {
    layer: "project",
    source: "project",
    root: "builtin",
    scope: null,
    outOfScope: [],
    evolutionDisabled: false,
    version: 1,
    linkCount: 1,
    evalCaseCount: 0,
    updatedAt: Date.parse("2026-12-13T10:00:00.000Z"),
    ...overrides,
  };
}

function link(
  overrides: Partial<HarnessMemoryDiscoveryLink> & { id: string }
): HarnessMemoryDiscoveryLink {
  return {
    skill: "alpha",
    path: "/skills/alpha/SKILL.md",
    root: "builtin",
    writable: true,
    ...overrides,
  };
}

function confirmation(
  overrides: Partial<HarnessMemoryConfirmation> = {}
): HarnessMemoryConfirmation {
  return { ...emptyMemoryConfirmation(), ...overrides };
}

const ALPHA = skill({ id: "s-alpha", name: "alpha", version: 3 });
const BETA = skill({
  id: "s-beta",
  name: "beta",
  root: "custom",
  evolutionDisabled: true,
  evalCaseCount: 2,
  scope: "beta scope",
  outOfScope: ["beta-out"],
});
const GAMMA = skill({
  id: "s-gamma",
  name: "gamma",
  evalCaseCount: 1,
  scope: "gamma scope",
  outOfScope: ["beta-out"],
});

const LINKS: HarnessMemoryDiscoveryLink[] = [
  link({ id: "l-alpha", skill: "alpha", path: "memory://project/alpha" }),
  link({ id: "l-beta", skill: "beta", path: "/skills/beta/SKILL.md" }),
  link({ id: "l-gamma", skill: "gamma", path: "memory://project/gamma" }),
  link({
    id: "l-ro",
    skill: "beta",
    path: "/skills/beta/readonly.md",
    writable: false,
  }),
];

/** Pulls the component's real inline CSS so the screenshots use its styling. */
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

function surface(inner: string): string {
  return `
    <section class="hms" data-testid="memory-skills">
      <header class="hms__header">
        <div class="hms__heading">
          <h3 class="hms__title">Memory skills</h3>
          <p class="hms__hint">Manage the memory-backed skills discovered for this workspace.</p>
        </div>
        <div class="hms__actions">
          <button type="button" class="hms__button" data-testid="memory-discovery-refresh">Refresh</button>
          <button type="button" class="hms__button" data-testid="memory-root-open">Skill root</button>
        </div>
      </header>
      ${inner}
    </section>`;
}

function skillTable(skills: readonly HarnessMemorySkillView[]): string {
  if (!skills.length) {
    return `<p class="hms__empty" role="status" data-testid="memory-skills-empty">No memory skills discovered.</p>`;
  }
  const rows = skills
    .map(
      (item) => `
      <tr data-testid="memory-skill-row" data-skill="${escapeHtml(
        item.name
      )}" data-layer="${item.layer}">
        <th scope="row" class="hms__skill-name">
          ${escapeHtml(item.name)}
          ${
            item.evolutionDisabled
              ? `<span class="hms__badge" data-state="opt-out">opted out</span>`
              : ""
          }
        </th>
        <td>${item.source}</td>
        <td><code class="hms__code">${escapeHtml(String(item.root))}</code></td>
        <td>${item.linkCount}</td>
        <td>${item.version}</td>
        <td>
          <div class="hms__actions">
            <button type="button" class="hms__button" data-testid="memory-rename-${item.id}">Rename</button>
            <button type="button" class="hms__button" data-testid="memory-merge-${item.id}" ${
              skills.length < 2 ? "disabled" : ""
            }>Merge</button>
            <button type="button" class="hms__button" data-testid="memory-history-${item.id}">History</button>
          </div>
        </td>
      </tr>`
    )
    .join("");
  return `
    <table class="hms__table" data-testid="memory-skills-table">
      <thead><tr>
        <th scope="col">Name</th><th scope="col">Layer</th><th scope="col">Root</th>
        <th scope="col">Links</th><th scope="col">Version</th><th scope="col">Actions</th>
      </tr></thead>
      <tbody>${rows}</tbody>
    </table>`;
}

function rewriteTable(preview: HarnessMemoryPreview): string {
  if (!preview.rewrites.length) {
    return `<p class="hms__field-hint" data-testid="memory-preview-empty">No discovery links.</p>`;
  }
  const rows = preview.rewrites
    .map((row) => {
      const state =
        row.reason === "read-only"
          ? "read-only"
          : row.changed
            ? "changed"
            : "unchanged";
      return `
        <tr data-testid="memory-preview-row" data-changed="${row.changed}">
          <td><code class="hms__code">${escapeHtml(row.before)}</code></td>
          <td><code class="hms__code${row.changed ? " hms__code--after" : ""}">${escapeHtml(
            row.after
          )}</code></td>
          <td><span class="hms__badge" data-state="${state}">${state}</span></td>
        </tr>`;
    })
    .join("");
  return `
    <table class="hms__table hms__table--compact">
      <thead><tr><th scope="col">Before</th><th scope="col">After</th><th scope="col">State</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>`;
}

function previewSection(
  preview: HarnessMemoryPreview,
  captured: HarnessMemoryConfirmation
): string {
  const blockers = memoryPreviewBlockers(preview, captured);
  const summary = `Changed ${preview.diff.changed.length} · Unchanged ${preview.diff.unchanged.length} · Read-only ${preview.diff.readOnly.length}`;
  const blocked = preview.blockedReasons.length
    ? `<p class="hms__field-error" role="alert" data-testid="memory-preview-blocked">${escapeHtml(
        preview.blockedReasons.join(", ")
      )}</p>`
    : "";
  const blockerList = blockers.length
    ? `<ul class="hms__blockers" data-testid="memory-apply-blockers">${blockers
        .map((blocker) => `<li>${escapeHtml(blocker)}</li>`)
        .join("")}</ul>`
    : "";
  return `
    <section class="hms__preview" data-testid="memory-rewrite-preview">
      <header class="hms__preview-header">
        <h5 class="hms__panel-title">Link rewrite preview</h5>
        <p class="hms__field-hint">${summary}</p>
      </header>
      ${rewriteTable(preview)}
      ${blocked}
      ${blockerList}
    </section>`;
}

function renamePanel(
  preview: HarnessMemoryPreview,
  captured: HarnessMemoryConfirmation
): string {
  const enabled = canApplyMemoryPreview(preview, captured);
  const rootConfirm = preview.requiresRootConfirmation
    ? `<label class="hms__toggle"><input type="checkbox" data-testid="memory-rename-confirm-root" ${
        captured.rootVerified ? "checked" : ""
      }/><span>Custom skill root acknowledged</span></label>`
    : "";
  return `
    <form class="hms__panel" data-testid="memory-rename-panel">
      <h4 class="hms__panel-title">Rename ${escapeHtml(preview.target.name)}</h4>
      <div class="hms__field">
        <label class="hms__label">New name</label>
        <input class="hms__input" data-testid="memory-rename-name" value="${escapeHtml(
          preview.targetName
        )}" />
      </div>
      ${rootConfirm}
      ${previewSection(preview, captured)}
      <div class="hms__actions">
        <button type="submit" class="hms__button hms__button--primary" data-testid="memory-rename-apply" ${
          enabled ? "" : "disabled"
        }>Rename</button>
        <button type="button" class="hms__button" data-testid="memory-rename-cancel">Cancel</button>
      </div>
    </form>`;
}

function mergePanel(
  preview: HarnessMemoryPreview,
  candidates: readonly HarnessMemorySkillView[],
  selected: readonly string[],
  captured: HarnessMemoryConfirmation
): string {
  const enabled = canApplyMemoryPreview(preview, captured);
  const sources = candidates
    .map(
      (item) => `<label class="hms__toggle"><input type="checkbox" data-testid="memory-merge-source-${
        item.id
      }" ${selected.includes(item.id) ? "checked" : ""}/><span>${escapeHtml(
        item.name
      )}</span><span class="hms__muted">${item.layer}</span></label>`
    )
    .join("");
  const inScope = preview.scope.inScope
    .map((scope) => `<li>${escapeHtml(scope)}</li>`)
    .join("");
  const outOfScope = preview.scope.outOfScope
    .map((scope) => `<li>${escapeHtml(scope)}</li>`)
    .join("");
  const checks = [
    preview.requiresScopeConfirmation
      ? `<label class="hms__toggle"><input type="checkbox" data-testid="memory-merge-confirm-scope" ${
          captured.scopeConfirmed ? "checked" : ""
        }/><span>Scope reviewed</span></label>`
      : "",
    preview.requiresEvalConfirmation
      ? `<label class="hms__toggle"><input type="checkbox" data-testid="memory-merge-confirm-eval" ${
          captured.evalConfirmed ? "checked" : ""
        }/><span>Eval step confirmed</span></label>`
      : "",
    preview.requiresEvolutionConfirmation
      ? `<label class="hms__toggle"><input type="checkbox" data-testid="memory-merge-confirm-evolution" ${
          captured.evolutionAcknowledged ? "checked" : ""
        }/><span>Evolution opt-out acknowledged</span></label>`
      : "",
    preview.requiresRootConfirmation
      ? `<label class="hms__toggle"><input type="checkbox" data-testid="memory-merge-confirm-root" ${
          captured.rootVerified ? "checked" : ""
        }/><span>Custom skill root acknowledged</span></label>`
      : "",
  ].join("");
  return `
    <form class="hms__panel" data-testid="memory-merge-panel">
      <h4 class="hms__panel-title">Merge into ${escapeHtml(preview.target.name)}</h4>
      <fieldset class="hms__fieldset"><legend class="hms__label">Sources</legend>${sources}</fieldset>
      <dl class="hms__facts">
        <dt>Scope</dt>
        <dd data-testid="memory-merge-scope">
          <ul class="hms__list-inline" role="list">${inScope}</ul>
          <ul class="hms__list-inline" role="list">${outOfScope}</ul>
        </dd>
        <dt>Eval cases</dt>
        <dd data-testid="memory-merge-eval">${preview.evalCaseCount}</dd>
      </dl>
      ${checks}
      ${previewSection(preview, captured)}
      <div class="hms__actions">
        <button type="submit" class="hms__button hms__button--primary" data-testid="memory-merge-apply" ${
          enabled ? "" : "disabled"
        }>Merge</button>
        <button type="button" class="hms__button" data-testid="memory-merge-cancel">Cancel</button>
      </div>
    </form>`;
}

function historyPanel(entries: readonly HarnessMemoryHistoryEntry[]): string {
  const rows = entries
    .map(
      (entry) => `
      <li class="hms__ledger-row" data-testid="memory-history-entry">
        <span class="hms__badge">${entry.op}</span>
        <span class="hms__ledger-name">${escapeHtml(entry.targetName)}</span>
        ${
          entry.sourceNames.length
            ? `<span class="hms__muted">from ${escapeHtml(
                entry.sourceNames.join(", ")
              )}</span>`
            : ""
        }
        <span class="hms__muted">${new Date(entry.at)
          .toISOString()
          .slice(0, 16)
          .replace("T", " ")}</span>
        ${
          entry.reversible
            ? `<button type="button" class="hms__button hms__button--danger" data-testid="memory-undo">Undo</button>`
            : ""
        }
      </li>`
    )
    .join("");
  return `
    <section class="hms__panel" data-testid="memory-history-panel">
      <h4 class="hms__panel-title">History</h4>
      <ul class="hms__ledger" role="list">${rows}</ul>
    </section>`;
}

function settingsPanel(
  rootValue: string,
  evolutionEnabled: boolean,
  deduped: readonly string[]
): string {
  const invalid = rootValue.trim().length > 0 && !isValidMemorySkillRoot(rootValue);
  const dedupe = deduped.length
    ? `<div class="hms__dedupe"><p class="hms__label">Deduplicated roots</p><ul class="hms__list-inline" role="list">${deduped
        .map((root) => `<li class="hms__code">${escapeHtml(root)}</li>`)
        .join("")}</ul></div>`
    : "";
  return `
    <form class="hms__panel" data-testid="memory-root-panel">
      <h4 class="hms__panel-title">Custom skill root</h4>
      <div class="hms__field">
        <label class="hms__label">Root path</label>
        <input class="hms__input" data-testid="memory-root-input" value="${escapeHtml(
          rootValue
        )}" aria-invalid="${invalid ? "true" : "false"}" />
        <p class="hms__field-hint">Absolute, ~/…, or Windows drive/UNC path.</p>
        ${
          invalid
            ? `<p class="hms__field-error" role="alert">The root must be an absolute path.</p>`
            : ""
        }
      </div>
      <label class="hms__toggle"><input type="checkbox" data-testid="memory-evolution-toggle" ${
        evolutionEnabled ? "checked" : ""
      }/><span>Memory skills may evolve</span></label>
      ${dedupe}
      <div class="hms__actions">
        <button type="submit" class="hms__button hms__button--primary" data-testid="memory-root-save" ${
          invalid ? "disabled" : ""
        }>Save</button>
        <button type="button" class="hms__button" data-testid="memory-root-cancel">Cancel</button>
      </div>
    </form>`;
}

async function openSurface(
  page: Page,
  inner: string,
  size: { width: number; height: number } = { width: 980, height: 620 }
): Promise<void> {
  await page.setViewportSize(size);
  await page.setContent(
    `<!doctype html><html lang="en"><head><meta charset="utf-8" />
      <style>
        html, body { margin: 0; background: #f7f8fa; color: #111827;
          font-family: system-ui, -apple-system, "Segoe UI", sans-serif; }
        main { padding: 20px; max-width: 940px; }
        ${componentStyles()}
      </style></head>
      <body><main>${surface(inner)}</main></body></html>`,
    { waitUntil: "load" }
  );
}

async function shot(page: Page, name: string): Promise<string> {
  const target = path.join(REPORT_DIR, name);
  await page.screenshot({ path: target, fullPage: true });
  return target;
}

test.beforeAll(() => {
  mkdirSync(REPORT_DIR, { recursive: true });
});

test("discovery lists skills and flags the evolution opt-out", async ({
  page,
}) => {
  await openSurface(page, skillTable([ALPHA, BETA, GAMMA]));

  const rows = page.locator('[data-testid="memory-skill-row"]');
  await expect(rows).toHaveCount(3);
  await expect(rows.nth(0)).toHaveAttribute("data-skill", "alpha");
  await expect(
    page.locator('[data-skill="beta"] [data-state="opt-out"]')
  ).toBeVisible();
  await expect(
    page.locator('[data-testid="memory-merge-s-alpha"]')
  ).toBeEnabled();

  await shot(page, "01-discovery.png");
});

test("rename shows the before/after preview and gates Apply on the root ack", async ({
  page,
}) => {
  const preview = buildMemoryRenamePreview(BETA, "beta-renamed", LINKS, {
    customRoot: "/opt/memory/skills",
    customLinks: [],
    evolutionEnabled: false,
    dedupedRoots: [],
  });
  const empty = confirmation();

  await openSurface(page, renamePanel(preview, empty));

  const apply = page.locator('[data-testid="memory-rename-apply"]');
  await expect(apply).toBeDisabled();
  await expect(
    page.locator('[data-testid="memory-rename-confirm-root"]')
  ).toBeVisible();
  const changedRow = page.locator(
    '[data-testid="memory-preview-row"][data-changed="true"]'
  );
  await expect(changedRow).toHaveCount(1);
  await expect(changedRow.locator("td").nth(0)).toContainText(
    "/skills/beta/SKILL.md"
  );
  await expect(changedRow.locator("td").nth(1)).toContainText(
    "/skills/beta-renamed/SKILL.md"
  );
  await expect(
    page.locator('[data-testid="memory-apply-blockers"]')
  ).toContainText("root");

  await shot(page, "02-rename-blocked.png");

  const ready = confirmation({ rootVerified: true });
  expect(canApplyMemoryPreview(preview, ready)).toBe(true);
  const request = toMemoryApplyRequest(preview, ready)!;
  expect(request.op).toBe("rename");
  expect(request.targetName).toBe("beta-renamed");
  expect(request.rewrites.map((row) => row.linkId)).toEqual(["l-beta"]);

  await openSurface(page, renamePanel(preview, ready));
  await expect(apply).toBeEnabled();
  await expect(
    page.locator('[data-testid="memory-apply-blockers"]')
  ).toHaveCount(0);

  await shot(page, "03-rename-ready.png");
});

test("merge folds sources with scope/eval/evolution confirmation and rewrites links", async ({
  page,
}) => {
  const preview = buildMemoryMergePreview(ALPHA, [BETA, GAMMA], LINKS);

  expect(preview.scope.inScope).toEqual(["beta scope", "gamma scope"]);
  expect(preview.evalCaseCount).toBe(BETA.evalCaseCount + GAMMA.evalCaseCount);
  expect(preview.evolutionOptOut).toBe(true);

  const empty = confirmation();
  expect(memoryPreviewBlockers(preview, empty)).toEqual([
    "scope",
    "eval",
    "evolution",
  ]);

  await openSurface(
    page,
    mergePanel(preview, [BETA, GAMMA], [BETA.id, GAMMA.id], empty),
    { width: 980, height: 760 }
  );

  const apply = page.locator('[data-testid="memory-merge-apply"]');
  await expect(apply).toBeDisabled();
  await expect(page.locator('[data-testid="memory-merge-scope"]')).toContainText(
    "beta scope"
  );
  await expect(page.locator('[data-testid="memory-merge-scope"]')).toContainText(
    "gamma scope"
  );
  await expect(page.locator('[data-testid="memory-merge-eval"]')).toHaveText("3");
  await expect(
    page.locator('[data-testid="memory-merge-confirm-scope"]')
  ).toBeVisible();
  await expect(
    page.locator('[data-testid="memory-merge-confirm-eval"]')
  ).toBeVisible();
  await expect(
    page.locator('[data-testid="memory-merge-confirm-evolution"]')
  ).toBeVisible();

  await shot(page, "04-merge-blocked.png");

  const ready = confirmation({
    scopeConfirmed: true,
    evalConfirmed: true,
    evolutionAcknowledged: true,
  });
  expect(canApplyMemoryPreview(preview, ready)).toBe(true);
  const request = toMemoryApplyRequest(preview, ready)!;
  expect(request.op).toBe("merge");
  expect(request.targetSkillId).toBe("s-alpha");
  expect(request.sourceSkillIds).toEqual(["s-beta", "s-gamma"]);
  expect(request.rewrites.map((row) => row.linkId)).toEqual([
    "l-beta",
    "l-gamma",
  ]);
  expect(request.rewrites.every((row) => row.changed)).toBe(true);

  await openSurface(
    page,
    mergePanel(preview, [BETA, GAMMA], [BETA.id, GAMMA.id], ready),
    { width: 980, height: 760 }
  );
  await expect(apply).toBeEnabled();

  await shot(page, "05-merge-ready.png");
});

test("custom skill root validation accepts absolute paths and rejects relative", async ({
  page,
}) => {
  expect(isValidMemorySkillRoot("/opt/memory/skills")).toBe(true);
  expect(isValidMemorySkillRoot("~/memory/skills")).toBe(true);
  expect(isValidMemorySkillRoot("C:\\memory\\skills")).toBe(true);
  expect(isValidMemorySkillRoot("relative/skills")).toBe(false);

  await openSurface(
    page,
    settingsPanel("relative/skills", false, ["/builtin/skills"]),
    { width: 980, height: 520 }
  );
  await expect(
    page.locator('[data-testid="memory-root-save"]')
  ).toBeDisabled();
  await expect(
    page.locator('[data-testid="memory-root-input"]')
  ).toHaveAttribute("aria-invalid", "true");
  await shot(page, "06-root-invalid.png");

  await openSurface(
    page,
    settingsPanel("/opt/memory/skills", false, ["/builtin/skills"]),
    { width: 980, height: 520 }
  );
  await expect(
    page.locator('[data-testid="memory-root-save"]')
  ).toBeEnabled();
  await expect(
    page.locator('[data-testid="memory-root-input"]')
  ).toHaveAttribute("aria-invalid", "false");
  await shot(page, "07-root-valid.png");
});

test("history renders the reversible ledger with undo", async ({ page }) => {
  const entries: HarnessMemoryHistoryEntry[] = [
    {
      id: "h-rename",
      op: "rename",
      targetName: "alpha",
      sourceNames: [],
      at: Date.parse("2026-12-13T09:00:00.000Z"),
      reversible: true,
    },
    {
      id: "h-merge",
      op: "merge",
      targetName: "alpha",
      sourceNames: ["beta", "gamma"],
      at: Date.parse("2026-12-13T10:00:00.000Z"),
      reversible: false,
    },
  ];

  await openSurface(page, historyPanel(entries), { width: 980, height: 460 });

  const rows = page.locator('[data-testid="memory-history-entry"]');
  await expect(rows).toHaveCount(2);
  await expect(page.locator('[data-testid="memory-undo"]')).toHaveCount(1);
  await expect(rows.nth(1)).toContainText("beta, gamma");

  await shot(page, "08-history.png");
});
