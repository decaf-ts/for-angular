/**
 * @module for-angular/harness-ui/recovery
 * @description Front-end wire contract and descriptor mirror for the
 * `session-auto-resume` plugin recovery card (upstream port P1-3 / D3)
 * @summary Mirrors `@decaf-ts/harness-session-auto-resume`'s framework-free
 * contracts (`SessionAutoResumeView`, decision, policy vocabulary, and
 * `SESSION_AUTO_RESUME_DESCRIPTOR`) so the recovery card and the host REST
 * client can share one typed surface. The plugin package root imports NestJS,
 * so `for-angular` (a browser library) must not import it directly; this module
 * is the browser-safe copy. Keep every field and path aligned with the plugin's
 * `src/contracts.ts`; a mismatch is a contract deviation, not a local change.
 *
 * This mirror exists because the `@decaf-ts/harness-session-auto-resume` package
 * root pulls in NestJS: a browser Angular library cannot import backend-only
 * code, so it copies the framework-free `contracts.ts` surface instead. The
 * plugin's own `src/contracts.ts` stays the source of truth; if the plugin adds
 * a field or route, this module must be updated in the same change.
 * @example
 * ```typescript
 * import {
 *   HARNESS_RECOVERY_DESCRIPTOR,
 *   recoveryHasWork,
 *   type SessionAutoResumeView,
 * } from "@decaf-ts/for-angular/harness-ui";
 *
 * function shouldMountCard(view: SessionAutoResumeView | null): boolean {
 *   return recoveryHasWork(view);
 * }
 *
 * const viewRoute = `/${HARNESS_RECOVERY_DESCRIPTOR.route}`;
 * ```
 * @category HarnessRecovery
 */

/**
 * @description Stable plugin id declared in the plugin manifest
 * @summary Mirrors `SESSION_AUTO_RESUME_PLUGIN_ID`. Used to gate the card and
 * the sidebar group through `isPluginEnabled`; when the plugin is disabled the
 * UI is absent with no placeholder.
 * @const HARNESS_RECOVERY_PLUGIN_ID
 * @type {string}
 * @category HarnessRecovery
 */
export const HARNESS_RECOVERY_PLUGIN_ID = "session-auto-resume";

/**
 * @description HTTP route prefix the plugin controller mounts at
 * @const HARNESS_RECOVERY_ROUTE
 * @type {string}
 * @category HarnessRecovery
 */
export const HARNESS_RECOVERY_ROUTE = "session-auto-resume";

/**
 * @description Recovery-view route, relative to {@link HARNESS_RECOVERY_ROUTE}
 * @const HARNESS_RECOVERY_VIEW_PATH
 * @type {string}
 * @category HarnessRecovery
 */
export const HARNESS_RECOVERY_VIEW_PATH = "";

/**
 * @description Decision route, relative to {@link HARNESS_RECOVERY_ROUTE}
 * @const HARNESS_RECOVERY_DECIDE_PATH
 * @type {string}
 * @category HarnessRecovery
 */
export const HARNESS_RECOVERY_DECIDE_PATH = "decide";

/**
 * @description Live recovery-view SSE route, relative to {@link HARNESS_RECOVERY_ROUTE}
 * @const HARNESS_RECOVERY_STREAM_PATH
 * @type {string}
 * @category HarnessRecovery
 */
export const HARNESS_RECOVERY_STREAM_PATH = "stream";

/**
 * @description Live event channel the plugin publishes recovery-view frames on
 * @const HARNESS_RECOVERY_EVENT_CHANNEL
 * @type {string}
 * @category HarnessRecovery
 */
export const HARNESS_RECOVERY_EVENT_CHANNEL = "session/auto-resume";

/**
 * @description What startup does with an interrupted session
 * @typedef {('resume'|'ask'|'off')} SessionAutoResumePolicy
 * @category HarnessRecovery
 */
export type SessionAutoResumePolicy = "resume" | "ask" | "off";

/**
 * @description How the previous harness process ended
 * @typedef {('settled'|'unsettled')} SessionAutoResumePreviousRun
 * @category HarnessRecovery
 */
export type SessionAutoResumePreviousRun = "settled" | "unsettled";

/**
 * @description Progress of one recovery candidate
 * @typedef {('awaiting-decision'|'queued'|'resuming'|'resumed'|'failed')} SessionAutoResumeStatus
 * @category HarnessRecovery
 */
export type SessionAutoResumeStatus =
  | "awaiting-decision"
  | "queued"
  | "resuming"
  | "resumed"
  | "failed";

/**
 * @description One startup recovery candidate of this run
 * @interface SessionAutoResumeItem
 * @category HarnessRecovery
 */
export interface SessionAutoResumeItem {
  /** The interrupted durable session. */
  readonly sessionId: string;
  /** Session title when the marker recorded one. */
  readonly title?: string;
  /** Progress of the candidate. */
  readonly status: SessionAutoResumeStatus;
  /** English diagnostic when `status` is `failed`. */
  readonly error?: string;
  /** Machine-readable failure code, when one exists. */
  readonly errorCode?: string;
}

/**
 * @description One settled item kept in an earlier run report
 * @interface SessionAutoResumeReportItem
 * @category HarnessRecovery
 */
export interface SessionAutoResumeReportItem {
  /** The restored durable session. */
  readonly sessionId: string;
  /** Session title when known. */
  readonly title?: string;
  /** How restoration ended. */
  readonly status: "resumed" | "failed";
  /** English diagnostic for a failure. */
  readonly error?: string;
  /** Machine-readable failure code, when one exists. */
  readonly errorCode?: string;
}

/**
 * @description Report of an earlier run the user has not closed
 * @interface SessionAutoResumeEarlierRun
 * @category HarnessRecovery
 */
export interface SessionAutoResumeEarlierRun {
  /** Report identity passed to {@link SessionAutoResumeDecision.acknowledge}. */
  readonly runId: string;
  /** Epoch milliseconds when that run started. */
  readonly startedAt: number;
  /** The run's resumed and failed sessions. */
  readonly items: readonly SessionAutoResumeReportItem[];
}

/**
 * @description Whole recovery view the card renders
 * @interface SessionAutoResumeView
 * @category HarnessRecovery
 */
export interface SessionAutoResumeView {
  /** How the previous process ended, which selected the startup policy. */
  readonly previousRun: SessionAutoResumePreviousRun;
  /** Policy applied after a settled process. */
  readonly policy: SessionAutoResumePolicy;
  /** Policy applied after an unsettled process (a crash loop). */
  readonly unsettledPolicy: SessionAutoResumePolicy;
  /** Most undecided sessions the card lists one by one. */
  readonly selectionLimit: number;
  /** This run's candidates in discovery order. */
  readonly items: readonly SessionAutoResumeItem[];
  /** Unclosed reports of earlier runs, oldest first. */
  readonly earlierRuns: readonly SessionAutoResumeEarlierRun[];
}

/**
 * @description One user decision
 * @summary `resume` and `dismiss` name undecided sessions; `dismiss` also
 * removes settled items from this run's report; `acknowledge` deletes earlier
 * run reports. Ids in any other state are ignored by the server.
 * @interface SessionAutoResumeDecision
 * @category HarnessRecovery
 */
export interface SessionAutoResumeDecision {
  /** Undecided sessions to restore. */
  readonly resume?: readonly string[];
  /** Undecided sessions to forget, and settled items to clear. */
  readonly dismiss?: readonly string[];
  /** Earlier runs whose reports to delete. */
  readonly acknowledge?: readonly string[];
}

/**
 * @description Default startup policies mirrored from the plugin descriptor
 * @interface HarnessRecoveryDefaults
 * @category HarnessRecovery
 */
export interface HarnessRecoveryDefaults {
  readonly policy: SessionAutoResumePolicy;
  readonly unsettledPolicy: SessionAutoResumePolicy;
  readonly settleMs: number;
  readonly concurrency: number;
  readonly selectionLimit: number;
}

/**
 * @description Browser-side mirror of `SESSION_AUTO_RESUME_DESCRIPTOR`
 * @summary Carries the route prefix, relative routes, live channel, plugin id,
 * and default policies so the host client and the recovery card never
 * hard-code them. This is a mirror because the plugin package root pulls in
 * NestJS; it must stay identical to the backend descriptor in
 * `plugins/session-auto-resume/src/contracts.ts` (`SESSION_AUTO_RESUME_DESCRIPTOR`)
 * — same `packageName`, `pluginId`, `route`, `viewPath`, `decidePath`,
 * `streamPath`, `eventChannel`, and `defaults`. A drift is a contract defect.
 * @interface HarnessRecoveryDescriptor
 * @category HarnessRecovery
 */
export interface HarnessRecoveryDescriptor {
  /** Plugin package name. */
  readonly packageName: string;
  /** Manifest plugin id. */
  readonly pluginId: string;
  /** HTTP route prefix. */
  readonly route: string;
  /** Current-view route, relative to {@link route}. */
  readonly viewPath: string;
  /** Decision route, relative to {@link route}. */
  readonly decidePath: string;
  /** SSE stream route, relative to {@link route}. */
  readonly streamPath: string;
  /** Live event channel. */
  readonly eventChannel: string;
  /** Default startup policies and bounds. */
  readonly defaults: HarnessRecoveryDefaults;
}

/**
 * @description Browser-side mirror of the auto-resume controller descriptor
 * @summary The single source the host REST client and the recovery card read for
 * the plugin id, route prefix, relative routes, live channel, and defaults. The
 * `viewPath` is the empty string, so the view route is the bare prefix
 * (`/session-auto-resume`); `decidePath` and `streamPath` are joined below it.
 * Defaults mirror the plugin descriptor (`ask`/`ask`, `settleMs` 60s,
 * `concurrency` 2, `selectionLimit` 10).
 * @const HARNESS_RECOVERY_DESCRIPTOR
 * @type {HarnessRecoveryDescriptor}
 * @example
 * ```typescript
 * const viewPath = `/${HARNESS_RECOVERY_DESCRIPTOR.route}`;
 * const decidePath = `${viewPath}/${HARNESS_RECOVERY_DESCRIPTOR.decidePath}`;
 * // "/session-auto-resume/decide"
 * ```
 * @category HarnessRecovery
 */
export const HARNESS_RECOVERY_DESCRIPTOR: HarnessRecoveryDescriptor = {
  packageName: "@decaf-ts/harness-session-auto-resume",
  pluginId: HARNESS_RECOVERY_PLUGIN_ID,
  route: HARNESS_RECOVERY_ROUTE,
  viewPath: HARNESS_RECOVERY_VIEW_PATH,
  decidePath: HARNESS_RECOVERY_DECIDE_PATH,
  streamPath: HARNESS_RECOVERY_STREAM_PATH,
  eventChannel: HARNESS_RECOVERY_EVENT_CHANNEL,
  defaults: {
    policy: "ask",
    unsettledPolicy: "ask",
    settleMs: 60_000,
    concurrency: 2,
    selectionLimit: 10,
  },
};

/**
 * @description Undecided (awaiting a user decision) recovery items
 * @summary The sidebar **Recoverable** group and the card's per-row actions
 * only apply to sessions the server marked `awaiting-decision`; queued,
 * resuming, settled, and failed items are progress detail, not decisions.
 * @param {SessionAutoResumeView | null | undefined} view - the recovery view.
 * @returns {SessionAutoResumeItem[]} undecided items in discovery order.
 * @function recoveryUndecidedItems
 * @category HarnessRecovery
 */
export function recoveryUndecidedItems(
  view: SessionAutoResumeView | null | undefined,
): SessionAutoResumeItem[] {
  return (view?.items ?? []).filter(
    (item) => item.status === "awaiting-decision",
  );
}

/**
 * @description Whether the recovery view has anything the card should show
 * @summary True when the current run has any candidate or an earlier report
 * still needs acknowledging. An empty view renders nothing (no placeholder
 * card) even while the plugin is enabled.
 * @param {SessionAutoResumeView | null | undefined} view - the recovery view.
 * @returns {boolean} true when there is a candidate or an earlier report.
 * @function recoveryHasWork
 * @category HarnessRecovery
 */
export function recoveryHasWork(
  view: SessionAutoResumeView | null | undefined,
): boolean {
  if (!view) return false;
  return view.items.length > 0 || view.earlierRuns.length > 0;
}

/**
 * @description Policy the current run applied, and whether it was a crash loop
 * @summary An `unsettled` previous process is a crash loop, so
 * `unsettledPolicy` governed this run; otherwise `policy` did. The card states
 * the effective policy and only shows the crash-loop note when relevant.
 * @param {SessionAutoResumeView | null | undefined} view - the recovery view.
 * @returns {{policy: SessionAutoResumePolicy, crashLoop: boolean}} the
 * effective policy and crash-loop flag.
 * @function recoveryEffectivePolicy
 * @category HarnessRecovery
 */
export function recoveryEffectivePolicy(
  view: SessionAutoResumeView | null | undefined,
): { policy: SessionAutoResumePolicy; crashLoop: boolean } {
  const crashLoop = view?.previousRun === "unsettled";
  const policy = view
    ? crashLoop
      ? view.unsettledPolicy
      : view.policy
    : "ask";
  return { policy, crashLoop };
}

/**
 * @description Human label for an item's recovery progress
 * @param {SessionAutoResumeStatus | string} status - the candidate status.
 * @returns {string} the English label; translation uses the `resume.row.*`
 * keys with this text as the fallback.
 * @function recoveryStatusLabel
 * @category HarnessRecovery
 */
export function recoveryStatusLabel(status: SessionAutoResumeStatus | string): string {
  switch (status) {
    case "awaiting-decision":
      return "interrupted turn";
    case "queued":
      return "Queued";
    case "resuming":
      return "Resuming…";
    case "resumed":
      return "Resumed";
    case "failed":
      return "Could not resume";
    default:
      return String(status);
  }
}
