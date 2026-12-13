/**
 * @module for-angular/harness-ui/memory
 * @description Front-end wire contract and pure helpers for the `memory`
 * plugin's skill-management surface (upstream port P2-3)
 * @summary Mirrors the B6 `plugins/memory` skill-lifecycle contract
 * (rename/merge with a reversible ledger, custom skill root, scope/eval
 * confirmation, evolution opt-out) as a browser-safe copy. The plugin package
 * imports backend-only dependencies, so `for-angular` (a browser library) keeps
 * this typed mirror instead. Keep every field and path aligned with the plugin's
 * controller; a mismatch is a contract deviation, not a local change.
 * @typedef {string} HarnessMemorySkillRoot - `builtin`, `custom`, `project`,
 * `user`, or a verbatim absolute root path; `custom` and any root path equal to
 * the configured `customRoot` are treated as the custom root.
 * @category HarnessMemory
 */

/**
 * @description Stable plugin id declared in the memory plugin manifest
 * @summary Mirrors the `decaf.plugin.id` of `@decaf-ts/harness-memory`. The host
 * gates the whole management surface on `isPluginEnabled(HARNESS_MEMORY_PLUGIN_ID)`,
 * so a disabled memory plugin has no Skills section, no rename/merge actions,
 * and no custom-root route — with no placeholder, ghost card, or error state.
 * @const HARNESS_MEMORY_PLUGIN_ID
 * @type {string}
 * @category HarnessMemory
 */
export const HARNESS_MEMORY_PLUGIN_ID = "memory";

/**
 * @description HTTP route prefix the memory plugin controller mounts at
 * @const HARNESS_MEMORY_ROUTE
 * @type {string}
 * @category HarnessMemory
 */
export const HARNESS_MEMORY_ROUTE = "memory";

/**
 * @description Skill catalogue route, relative to {@link HARNESS_MEMORY_ROUTE}
 * @summary `GET /memory/skills` lists the discovered memory-backed skills.
 * @const HARNESS_MEMORY_SKILLS_PATH
 * @type {string}
 * @category HarnessMemory
 */
export const HARNESS_MEMORY_SKILLS_PATH = "skills";

/**
 * @description Discovery-link route, relative to {@link HARNESS_MEMORY_ROUTE}
 * @summary `GET /memory/skills/links` lists the writable discovery links a
 * rename or merge must rewrite.
 * @const HARNESS_MEMORY_LINKS_PATH
 * @type {string}
 * @category HarnessMemory
 */
export const HARNESS_MEMORY_LINKS_PATH = "skills/links";

/**
 * @description Discovery-refresh route, relative to {@link HARNESS_MEMORY_ROUTE}
 * @summary `POST /memory/skills/discover` re-runs skill discovery so the
 * catalogue reflects a completed rename/merge without a restart.
 * @const HARNESS_MEMORY_DISCOVER_PATH
 * @type {string}
 * @category HarnessMemory
 */
export const HARNESS_MEMORY_DISCOVER_PATH = "skills/discover";

/**
 * @description Skill-settings route, relative to {@link HARNESS_MEMORY_ROUTE}
 * @summary `GET`/`PUT /memory/skills/settings` reads and writes the custom
 * skill root, custom links, and the evolution opt-out.
 * @const HARNESS_MEMORY_SETTINGS_PATH
 * @type {string}
 * @category HarnessMemory
 */
export const HARNESS_MEMORY_SETTINGS_PATH = "skills/settings";

/**
 * @description Rename-preview route suffix, relative to a skill id
 * @const HARNESS_MEMORY_RENAME_PREVIEW_PATH
 * @type {string}
 * @category HarnessMemory
 */
export const HARNESS_MEMORY_RENAME_PREVIEW_PATH = "rename/preview";

/**
 * @description Rename-apply route suffix, relative to a skill id
 * @const HARNESS_MEMORY_RENAME_APPLY_PATH
 * @type {string}
 * @category HarnessMemory
 */
export const HARNESS_MEMORY_RENAME_APPLY_PATH = "rename";

/**
 * @description Merge-preview route, relative to {@link HARNESS_MEMORY_ROUTE}
 * @const HARNESS_MEMORY_MERGE_PREVIEW_PATH
 * @type {string}
 * @category HarnessMemory
 */
export const HARNESS_MEMORY_MERGE_PREVIEW_PATH = "skills/merge/preview";

/**
 * @description Merge-apply route, relative to {@link HARNESS_MEMORY_ROUTE}
 * @const HARNESS_MEMORY_MERGE_APPLY_PATH
 * @type {string}
 * @category HarnessMemory
 */
export const HARNESS_MEMORY_MERGE_APPLY_PATH = "skills/merge";

/**
 * @description History suffix, relative to a skill id
 * @summary `GET /memory/skills/:id/history` returns the reversible ledger.
 * @const HARNESS_MEMORY_HISTORY_PATH
 * @type {string}
 * @category HarnessMemory
 */
export const HARNESS_MEMORY_HISTORY_PATH = "history";

/**
 * @description Undo suffix, relative to a ledger entry id
 * @summary `POST /memory/skills/history/:id/undo` reverses a recorded rename or
 * merge from the ledger.
 * @const HARNESS_MEMORY_HISTORY_UNDO_PATH
 * @type {string}
 * @category HarnessMemory
 */
export const HARNESS_MEMORY_HISTORY_UNDO_PATH = "skills/history";

/**
 * @description Valid kebab-case shape for a memory skill name
 * @summary Mirrors the plugin's `MEMORY_NAME_PATTERN`: one or more lowercase
 * alphanumeric runs joined by single dashes.
 * @const MEMORY_SKILL_NAME_PATTERN
 * @type {RegExp}
 * @category HarnessMemory
 */
export const MEMORY_SKILL_NAME_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/**
 * @description Longest accepted skill name, in characters
 * @const MEMORY_SKILL_NAME_MAX
 * @type {number}
 * @category HarnessMemory
 */
export const MEMORY_SKILL_NAME_MAX = 64;

/**
 * @description Longest accepted custom skill root, in characters
 * @summary Bounds the path before the plugin resolves it with `realpath`; the
 * server still rejects escapes and symlinks outside the configured root.
 * @const MEMORY_SKILL_ROOT_MAX
 * @type {number}
 * @category HarnessMemory
 */
export const MEMORY_SKILL_ROOT_MAX = 2000;

/**
 * @description Persisted memory layer a skill lives in
 * @summary Mirrors the plugin's `MemoryPersistedLayer`; the working layer never
 * stores skills.
 * @typedef {("project"|"cross-session")} HarnessMemorySkillLayer
 * @category HarnessMemory
 */
export type HarnessMemorySkillLayer = "project" | "cross-session";

/**
 * @description Catalogue source a skill is exposed under
 * @typedef {("project"|"user")} HarnessMemorySkillSource
 * @category HarnessMemory
 */
export type HarnessMemorySkillSource = "project" | "user";

export type HarnessMemorySkillRoot =
  | "builtin"
  | "custom"
  | "project"
  | "user"
  | (string & {});

/**
 * @description One memory-backed skill row rendered by the management surface
 * @interface HarnessMemorySkillView
 * @category HarnessMemory
 */
export interface HarnessMemorySkillView {
  /** Stable skill id (the persisted memory entry id). */
  id: string;
  /** Kebab-case skill name. */
  name: string;
  /** Persisted layer the skill lives in. */
  layer: HarnessMemorySkillLayer;
  /** Catalogue source the skill is exposed under. */
  source: HarnessMemorySkillSource;
  /** Root kind or absolute path the skill resolves to. */
  root: HarnessMemorySkillRoot;
  /** Declared in-scope boundary, when the skill carries one. */
  scope: string | null;
  /** Declared out-of-scope boundaries. */
  outOfScope: readonly string[];
  /** Whether the skill opted out of evolution (`disable-evolution`). */
  evolutionDisabled: boolean;
  /** Version/history counter preserved across rename and merge. */
  version: number;
  /** Number of discovery links pointing at the skill. */
  linkCount: number;
  /** Number of saved eval cases for the skill. */
  evalCaseCount: number;
  /** Epoch-millisecond last update time. */
  updatedAt: number;
}

/**
 * @description One writable discovery link a rewrite may touch
 * @interface HarnessMemoryDiscoveryLink
 * @category HarnessMemory
 */
export interface HarnessMemoryDiscoveryLink {
  /** Stable link id. */
  id: string;
  /** Skill name the link currently resolves to. */
  skill: string;
  /** Link path or `memory://` reference. */
  path: string;
  /** Root the link lives under. */
  root: HarnessMemorySkillRoot;
  /** Whether the link is writable; read-only links are never rewritten. */
  writable: boolean;
}

/**
 * @description Kind of skill consolidation
 * @typedef {("rename"|"merge")} HarnessMemoryRewriteOp
 * @category HarnessMemory
 */
export type HarnessMemoryRewriteOp = "rename" | "merge";

/**
 * @description Input to a rename action
 * @interface HarnessMemoryRenameDraft
 * @category HarnessMemory
 */
export interface HarnessMemoryRenameDraft {
  /** Id of the skill being renamed. */
  skillId: string;
  /** Proposed new kebab-case name. */
  newName: string;
}

/**
 * @description Input to a merge action
 * @interface HarnessMemoryMergeDraft
 * @category HarnessMemory
 */
export interface HarnessMemoryMergeDraft {
  /** Id of the skill that survives the merge. */
  targetSkillId: string;
  /** Ids of the skills folded into the target. */
  sourceSkillIds: readonly string[];
}

/**
 * @description One link's before/after rewrite row
 * @interface HarnessMemoryLinkRewrite
 * @category HarnessMemory
 */
export interface HarnessMemoryLinkRewrite {
  /** Stable link id. */
  linkId: string;
  /** Skill name the link resolved to before the operation. */
  from: string;
  /** Skill name the link resolves to after the operation. */
  to: string;
  /** Original link path, shown as the before value. */
  before: string;
  /** Rewritten link path, shown as the after value. */
  after: string;
  /** `true` when `before` and `after` differ. */
  changed: boolean;
  /** Why the link was left unchanged, when it was. */
  reason?: "unchanged" | "read-only";
}

/**
 * @description Ordered before/after diff counts for a preview
 * @interface HarnessMemoryLinkDiff
 * @category HarnessMemory
 */
export interface HarnessMemoryLinkDiff {
  /** Rewrite rows that change. */
  changed: readonly HarnessMemoryLinkRewrite[];
  /** Rewrite rows that stay the same. */
  unchanged: readonly HarnessMemoryLinkRewrite[];
  /** Link paths that are read-only and therefore never rewritten. */
  readOnly: readonly HarnessMemoryLinkRewrite[];
}

/**
 * @description Scope boundaries surfaced before a merge applies
 * @interface HarnessMemoryScopeSummary
 * @category HarnessMemory
 */
export interface HarnessMemoryScopeSummary {
  /** In-scope boundaries carried by the target and sources. */
  inScope: readonly string[];
  /** Out-of-scope boundaries carried by the target and sources. */
  outOfScope: readonly string[];
}

/**
 * @description Client-side (or server-reconciled) preview shown before confirm
 * @summary The management surface builds this from the current skill list and
 * discovery links so the operator sees the exact before/after link rewrite
 * before anything is written. The plugin may return an authoritative preview;
 * the shape is identical, so a reconcile is a value swap, not a re-render.
 * @interface HarnessMemoryPreview
 * @category HarnessMemory
 */
export interface HarnessMemoryPreview {
  /** Operation the preview describes. */
  op: HarnessMemoryRewriteOp;
  /** Skill that survives the operation. */
  target: HarnessMemorySkillView;
  /** Skills folded into the target (empty for a rename). */
  sources: readonly HarnessMemorySkillView[];
  /** Name the target will carry after the operation. */
  targetName: string;
  /** Ordered before/after rows for every discovery link. */
  rewrites: readonly HarnessMemoryLinkRewrite[];
  /** Diff counts derived from {@link rewrites}. */
  diff: HarnessMemoryLinkDiff;
  /** Union of scope boundaries the merge carries. */
  scope: HarnessMemoryScopeSummary;
  /** Total eval cases across the target and sources. */
  evalCaseCount: number;
  /** `true` when any affected skill opted out of evolution. */
  evolutionOptOut: boolean;
  /** Reasons that block the operation regardless of confirmation. */
  blockedReasons: readonly string[];
  /** Whether a scope review must be confirmed before applying. */
  requiresScopeConfirmation: boolean;
  /** Whether the eval step must be confirmed before applying. */
  requiresEvalConfirmation: boolean;
  /** Whether an evolution opt-out acknowledgement is required. */
  requiresEvolutionConfirmation: boolean;
  /** Whether the custom-root target must be acknowledged before applying. */
  requiresRootConfirmation: boolean;
}

/**
 * @description Operator confirmations captured before an apply
 * @interface HarnessMemoryConfirmation
 * @category HarnessMemory
 */
export interface HarnessMemoryConfirmation {
  /** The operator reviewed the scope boundaries. */
  scopeConfirmed: boolean;
  /** The operator confirmed the eval step. */
  evalConfirmed: boolean;
  /** The operator acknowledged the evolution opt-out. */
  evolutionAcknowledged: boolean;
  /** The operator acknowledged the custom skill root. */
  rootVerified: boolean;
}

/**
 * @description One reversible ledger entry
 * @interface HarnessMemoryHistoryEntry
 * @category HarnessMemory
 */
export interface HarnessMemoryHistoryEntry {
  /** Stable ledger entry id. */
  id: string;
  /** Operation the entry recorded. */
  op: HarnessMemoryRewriteOp;
  /** Skill name that survived the operation. */
  targetName: string;
  /** Skill names folded into the target (empty for a rename). */
  sourceNames: readonly string[];
  /** Epoch-millisecond time the operation was applied. */
  at: number;
  /** Whether the entry can still be undone. */
  reversible: boolean;
  /** Optional actor attribution. */
  actor?: string;
}

/**
 * @description Custom-root and evolution settings for memory skills
 * @interface HarnessMemorySkillSettings
 * @category HarnessMemory
 */
export interface HarnessMemorySkillSettings {
  /** Configured custom skill root, or `null` when the built-in root is used. */
  customRoot: string | null;
  /** Additional custom link roots. */
  customLinks: readonly string[];
  /** Whether memory skills may evolve; the global evolution opt-out. */
  evolutionEnabled: boolean;
  /** Roots de-duplicated by `realpath` against the built-ins. */
  dedupedRoots: readonly string[];
}

/**
 * @description Patch body for {@link HarnessMemorySkillSettings}
 * @interface HarnessMemorySkillSettingsUpdate
 * @category HarnessMemory
 */
export interface HarnessMemorySkillSettingsUpdate {
  /** New custom root, or `null` to return to the built-in root. */
  customRoot?: string | null;
  /** Replacement custom link roots. */
  customLinks?: readonly string[];
  /** New global evolution state. */
  evolutionEnabled?: boolean;
}

/**
 * @description Apply body emitted after the operator confirms a preview
 * @interface HarnessMemoryApplyRequest
 * @category HarnessMemory
 */
export interface HarnessMemoryApplyRequest {
  /** Operation being applied. */
  op: HarnessMemoryRewriteOp;
  /** Id of the skill that survives. */
  targetSkillId: string;
  /** New target name for a rename; the surviving name for a merge. */
  targetName: string;
  /** Ids folded into the target (empty for a rename). */
  sourceSkillIds: readonly string[];
  /** Captured confirmations. */
  confirmation: HarnessMemoryConfirmation;
  /** The exact rewrite rows the operator reviewed. */
  rewrites: readonly HarnessMemoryLinkRewrite[];
}

/**
 * @description Normalize free-text into a candidate kebab-case skill name
 * @summary Lowercases, trims, collapses whitespace and punctuation runs into a
 * single dash, and strips leading/trailing dashes. The result is only a
 * candidate; callers still validate it with {@link isValidMemorySkillName}.
 * @param {string} value - raw operator input.
 * @returns {string} the normalized candidate name.
 * @function normalizeMemorySkillName
 * @category HarnessMemory
 */
export function normalizeMemorySkillName(value: string): string {
  return (value ?? "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * @description Validate a memory skill name
 * @summary Enforces {@link MEMORY_SKILL_NAME_PATTERN} and
 * {@link MEMORY_SKILL_NAME_MAX}.
 * @param {string} value - candidate name.
 * @returns {boolean} `true` when the name is a valid kebab-case skill name.
 * @function isValidMemorySkillName
 * @category HarnessMemory
 */
export function isValidMemorySkillName(value: string): boolean {
  if (typeof value !== "string") return false;
  if (value.length === 0 || value.length > MEMORY_SKILL_NAME_MAX) return false;
  return MEMORY_SKILL_NAME_PATTERN.test(value);
}

/**
 * @description Validate a custom skill root path
 * @summary Accepts an absolute path (`/…`), a home-relative path (`~/…`), or a
 * Windows drive/UNC path, up to {@link MEMORY_SKILL_ROOT_MAX} characters and
 * without NUL bytes. It rejects relative paths, because the plugin resolves the
 * root against the workspace with `realpath`. Symlink and escape checks stay
 * server-side.
 * @param {string} value - candidate root path.
 * @returns {boolean} `true` when the path is syntactically usable.
 * @function isValidMemorySkillRoot
 * @category HarnessMemory
 */
export function isValidMemorySkillRoot(value: string): boolean {
  if (typeof value !== "string") return false;
  const root = value.trim();
  if (root.length === 0 || root.length > MEMORY_SKILL_ROOT_MAX) return false;
  if (root.includes("\0")) return false;
  if (root === "~" || root.startsWith("~/") || root.startsWith("~\\")) {
    return true;
  }
  if (root.startsWith("/")) return true;
  return /^[A-Za-z]:[\\/]/u.test(root) || /^\\\\[^\\]+\\[^\\]+/u.test(root);
}

/**
 * @description Rewrite one link path from one skill name to another
 * @summary Replaces the skill segment in a `memory://<layer>/<name>` reference
 * or in a filesystem path that contains `/skills/<name>` (either separator).
 * Any other path is returned unchanged, so unrelated links are never touched.
 * @param {string} path - link path or reference.
 * @param {string} fromName - current skill name.
 * @param {string} toName - replacement skill name.
 * @returns {string} the rewritten path, or the original when it does not name
 * the skill.
 * @function rewriteMemorySkillLink
 * @category HarnessMemory
 */
export function rewriteMemorySkillLink(
  path: string,
  fromName: string,
  toName: string
): string {
  if (!path || !fromName || !toName || fromName === toName) return path;
  const escaped = fromName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const memoryRef = new RegExp(`(memory://[^/]+/)${escaped}(?=$|[/?#])`, "u");
  if (memoryRef.test(path)) return path.replace(memoryRef, `$1${toName}`);
  const fsPath = new RegExp(`(/skills/)${escaped}(?=$|[/\\\\])`, "u");
  if (fsPath.test(path)) return path.replace(fsPath, `$1${toName}`);
  return path;
}

/**
 * @description Build the ordered before/after rewrite rows for a preview
 * @summary Walks the discovery links in order and computes each link's
 * post-operation path. Links whose skill is one of `fromNames` are rewritten to
 * `toName`; read-only links are reported separately and never rewritten. The
 * row order matches the input link order so the preview is stable.
 * @param {readonly HarnessMemoryDiscoveryLink[]} links - discovery links.
 * @param {readonly string[]} fromNames - skill names being replaced.
 * @param {string} toName - surviving skill name.
 * @returns {HarnessMemoryLinkRewrite[]} the rewrite rows.
 * @function computeMemoryLinkRewrites
 * @category HarnessMemory
 */
export function computeMemoryLinkRewrites(
  links: readonly HarnessMemoryDiscoveryLink[],
  fromNames: readonly string[],
  toName: string
): HarnessMemoryLinkRewrite[] {
  const from = new Set(fromNames.filter((name) => name !== toName));
  return links.map((link) => {
    const matches = from.has(link.skill);
    const readOnly = !link.writable;
    const after = matches && !readOnly
      ? rewriteMemorySkillLink(link.path, link.skill, toName)
      : link.path;
    const row: HarnessMemoryLinkRewrite = {
      linkId: link.id,
      from: link.skill,
      to: matches && !readOnly ? toName : link.skill,
      before: link.path,
      after,
      changed: after !== link.path,
    };
    if (!row.changed) {
      row.reason = readOnly ? "read-only" : "unchanged";
    }
    return row;
  });
}

/**
 * @description Split rewrite rows into changed/unchanged/read-only buckets
 * @param {readonly HarnessMemoryLinkRewrite[]} rewrites - rewrite rows.
 * @returns {HarnessMemoryLinkDiff} the three ordered buckets.
 * @function diffMemoryLinkRewrites
 * @category HarnessMemory
 */
export function diffMemoryLinkRewrites(
  rewrites: readonly HarnessMemoryLinkRewrite[]
): HarnessMemoryLinkDiff {
  return {
    changed: rewrites.filter((row) => row.changed),
    unchanged: rewrites.filter(
      (row) => !row.changed && row.reason !== "read-only"
    ),
    readOnly: rewrites.filter((row) => row.reason === "read-only"),
  };
}

function uniq(values: readonly string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const value of values) {
    const trimmed = value.trim();
    if (!trimmed || seen.has(trimmed)) continue;
    seen.add(trimmed);
    out.push(trimmed);
  }
  return out;
}

function scopeSummary(
  skills: readonly HarnessMemorySkillView[]
): HarnessMemoryScopeSummary {
  return {
    inScope: uniq(
      skills
        .map((skill) => skill.scope ?? "")
        .filter((scope) => scope.length > 0)
    ),
    outOfScope: uniq(skills.flatMap((skill) => skill.outOfScope)),
  };
}

/**
 * @description Build the preview for renaming one skill
 * @summary Validates the proposed name, computes the link rewrite from the
 * current links, and derives the confirmation requirements. A rename never
 * requires an eval or evolution confirmation; it requires a root acknowledgement
 * only when the target lives under the custom root.
 * @param {HarnessMemorySkillView} target - the skill being renamed.
 * @param {string} newName - proposed kebab-case name.
 * @param {readonly HarnessMemoryDiscoveryLink[]} links - discovery links.
 * @param {HarnessMemorySkillSettings|null} [settings] - current settings, used
 * to detect the custom root.
 * @returns {HarnessMemoryPreview} the preview.
 * @throws {Error} when `target` is missing.
 * @function buildMemoryRenamePreview
 * @category HarnessMemory
 */
export function buildMemoryRenamePreview(
  target: HarnessMemorySkillView,
  newName: string,
  links: readonly HarnessMemoryDiscoveryLink[],
  settings?: HarnessMemorySkillSettings | null
): HarnessMemoryPreview {
  if (!target) throw new Error("buildMemoryRenamePreview: target is required");
  const blockedReasons: string[] = [];
  const trimmed = (newName ?? "").trim();
  if (!isValidMemorySkillName(trimmed)) blockedReasons.push("invalid-name");
  else if (trimmed === target.name) blockedReasons.push("unchanged-name");
  const rewrites = computeMemoryLinkRewrites(links, [target.name], trimmed);
  return {
    op: "rename",
    target,
    sources: [],
    targetName: trimmed,
    rewrites,
    diff: diffMemoryLinkRewrites(rewrites),
    scope: { inScope: [], outOfScope: [] },
    evalCaseCount: 0,
    evolutionOptOut: false,
    blockedReasons,
    requiresScopeConfirmation: false,
    requiresEvalConfirmation: false,
    requiresEvolutionConfirmation: false,
    requiresRootConfirmation: isCustomMemorySkillRoot(target.root, settings),
  };
}

/**
 * @description Build the preview for merging skills into a target
 * @summary Validates that at least one distinct source was selected, unions the
 * scope boundaries, sums the eval cases, detects any evolution opt-out, and
 * computes the link rewrite for every source name. A merge requires a scope
 * review when any boundary exists and an eval confirmation when any eval cases
 * exist.
 * @param {HarnessMemorySkillView} target - the surviving skill.
 * @param {readonly HarnessMemorySkillView[]} sources - skills to fold in.
 * @param {readonly HarnessMemoryDiscoveryLink[]} links - discovery links.
 * @param {HarnessMemorySkillSettings|null} [settings] - current settings.
 * @returns {HarnessMemoryPreview} the preview.
 * @throws {Error} when `target` is missing.
 * @function buildMemoryMergePreview
 * @category HarnessMemory
 */
export function buildMemoryMergePreview(
  target: HarnessMemorySkillView,
  sources: readonly HarnessMemorySkillView[],
  links: readonly HarnessMemoryDiscoveryLink[],
  settings?: HarnessMemorySkillSettings | null
): HarnessMemoryPreview {
  if (!target) throw new Error("buildMemoryMergePreview: target is required");
  const distinct = sources.filter((skill) => skill.id !== target.id);
  const blockedReasons: string[] = [];
  if (distinct.length === 0) blockedReasons.push("no-sources");
  const affected = [target, ...distinct];
  const scope = scopeSummary(affected);
  const rewrites = computeMemoryLinkRewrites(
    links,
    distinct.map((skill) => skill.name),
    target.name
  );
  const evalCaseCount = affected.reduce(
    (sum, skill) => sum + (skill.evalCaseCount ?? 0),
    0
  );
  const evolutionOptOut = affected.some((skill) => skill.evolutionDisabled);
  return {
    op: "merge",
    target,
    sources: distinct,
    targetName: target.name,
    rewrites,
    diff: diffMemoryLinkRewrites(rewrites),
    scope,
    evalCaseCount,
    evolutionOptOut,
    blockedReasons,
    requiresScopeConfirmation:
      scope.inScope.length > 0 || scope.outOfScope.length > 0,
    requiresEvalConfirmation: evalCaseCount > 0,
    requiresEvolutionConfirmation: evolutionOptOut,
    requiresRootConfirmation: isCustomMemorySkillRoot(target.root, settings),
  };
}

/**
 * @description Whether a target lives under the configured custom root
 * @param {HarnessMemorySkillRoot} root - skill root kind or path.
 * @param {HarnessMemorySkillSettings|null} [settings] - current settings.
 * @returns {boolean} `true` when the root is custom.
 * @function isCustomMemorySkillRoot
 * @category HarnessMemory
 */
export function isCustomMemorySkillRoot(
  root: HarnessMemorySkillRoot,
  settings?: HarnessMemorySkillSettings | null
): boolean {
  if (root === "custom") return true;
  const custom = settings?.customRoot;
  return Boolean(custom) && typeof root === "string" && root === custom;
}

/**
 * @description Confirmation tokens still missing before an apply may proceed
 * @summary Returns the stable blocker tokens (`preview`, `scope`, `eval`,
 * `evolution`, `root`) the operator still has to clear. An empty array means the
 * Apply action is enabled. The tokens are also i18n key suffixes under
 * `harness.memory.skills.blocker.*`.
 * @param {HarnessMemoryPreview} preview - the active preview.
 * @param {HarnessMemoryConfirmation} confirmation - captured confirmations.
 * @returns {string[]} the outstanding blocker tokens, in display order.
 * @function memoryPreviewBlockers
 * @category HarnessMemory
 */
export function memoryPreviewBlockers(
  preview: HarnessMemoryPreview,
  confirmation: HarnessMemoryConfirmation
): string[] {
  const blockers: string[] = [];
  if (preview.blockedReasons.length > 0) blockers.push("preview");
  if (preview.requiresScopeConfirmation && !confirmation.scopeConfirmed) {
    blockers.push("scope");
  }
  if (preview.requiresEvalConfirmation && !confirmation.evalConfirmed) {
    blockers.push("eval");
  }
  if (
    preview.requiresEvolutionConfirmation &&
    !confirmation.evolutionAcknowledged
  ) {
    blockers.push("evolution");
  }
  if (preview.requiresRootConfirmation && !confirmation.rootVerified) {
    blockers.push("root");
  }
  return blockers;
}

/**
 * @description Whether a preview may be applied under the given confirmations
 * @param {HarnessMemoryPreview} preview - the active preview.
 * @param {HarnessMemoryConfirmation} confirmation - captured confirmations.
 * @returns {boolean} `true` when no blocker remains.
 * @function canApplyMemoryPreview
 * @category HarnessMemory
 */
export function canApplyMemoryPreview(
  preview: HarnessMemoryPreview,
  confirmation: HarnessMemoryConfirmation
): boolean {
  return memoryPreviewBlockers(preview, confirmation).length === 0;
}

/**
 * @description Build the apply body for a confirmed preview
 * @summary Returns `undefined` when the preview still has an outstanding
 * blocker, so a caller cannot emit a write the operator did not confirm.
 * @param {HarnessMemoryPreview} preview - the active preview.
 * @param {HarnessMemoryConfirmation} confirmation - captured confirmations.
 * @returns {HarnessMemoryApplyRequest|undefined} the apply body, or `undefined`
 * when blocked.
 * @function toMemoryApplyRequest
 * @category HarnessMemory
 */
export function toMemoryApplyRequest(
  preview: HarnessMemoryPreview,
  confirmation: HarnessMemoryConfirmation
): HarnessMemoryApplyRequest | undefined {
  if (!canApplyMemoryPreview(preview, confirmation)) return undefined;
  return {
    op: preview.op,
    targetSkillId: preview.target.id,
    targetName: preview.targetName,
    sourceSkillIds: preview.sources.map((skill) => skill.id),
    confirmation: { ...confirmation },
    rewrites: preview.rewrites.filter((row) => row.changed),
  };
}

/**
 * @description Empty confirmation state
 * @returns {HarnessMemoryConfirmation} every flag `false`.
 * @function emptyMemoryConfirmation
 * @category HarnessMemory
 */
export function emptyMemoryConfirmation(): HarnessMemoryConfirmation {
  return {
    scopeConfirmed: false,
    evalConfirmed: false,
    evolutionAcknowledged: false,
    rootVerified: false,
  };
}
