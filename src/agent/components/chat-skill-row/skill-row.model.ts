import type { AgentChatToolPartStatus } from "../../types";

/**
 * @description Derived display state for a `skill` tool call row
 * @summary Replay-stable projection of a skill invocation: the skill name is
 * recovered from the call arguments (never from the live catalog), the outcome
 * collapses to one of four states, and the instructions body is only offered
 * for disclosure when the call produced output.
 * @interface SkillRowView
 * @memberOf module:for-angular.agent
 */
export interface SkillRowView {
  /** Display name of the invoked skill (falls back to the raw call name/id). */
  readonly title: string;
  /** Collapsed lifecycle state derived from the tool status. */
  readonly state: "running" | "ok" | "error" | "stopped";
  /** Instructions/result body offered in the disclosure, or `null`. */
  readonly instructions: string | null;
  /** First line of the error, shown when the call failed. */
  readonly errorSummary: string | null;
  /** Whether the row can be expanded to reveal instructions. */
  readonly expandable: boolean;
}

/**
 * @description Inputs needed to derive a {@link SkillRowView}
 * @interface SkillRowInput
 * @memberOf module:for-angular.agent
 */
export interface SkillRowInput {
  /** Raw tool name (usually `skill`). */
  readonly name: string;
  /** Lifecycle status reported by the message part. */
  readonly status: AgentChatToolPartStatus;
  /** Raw tool arguments; a `{ name }` object names the skill. */
  readonly input?: unknown;
  /** Raw tool result; a string is shown verbatim, objects are serialized. */
  readonly output?: unknown;
  /** Optional error text. */
  readonly error?: string | null;
}

/**
 * @description First physical line of a multi-line string
 * @param {string} text The source text.
 * @returns {string} Everything before the first newline.
 * @function firstLine
 * @memberOf module:for-angular.agent
 */
export function firstLine(text: string): string {
  const newline = text.indexOf("\n");
  return newline === -1 ? text : text.slice(0, newline);
}

/**
 * @description Resolve a stable display name for a skill call
 * @summary Prefers the `name` member of the parsed arguments, then the raw call
 * name. Truncated streaming JSON is tolerated: the first line of the raw value
 * is still more useful than an unrelated catalog lookup.
 * @param {unknown} input Raw tool arguments.
 * @param {string} name Raw tool name.
 * @returns {string} The skill name to present.
 * @function resolveSkillName
 * @memberOf module:for-angular.agent
 */
export function resolveSkillName(input: unknown, name: string): string {
  if (input !== null && typeof input === "object") {
    const candidate = (input as Record<string, unknown>)["name"];
    if (typeof candidate === "string" && candidate.length > 0) {
      return firstLine(candidate);
    }
  }
  if (typeof input === "string" && input.length > 0) {
    try {
      const parsed = JSON.parse(input) as Record<string, unknown>;
      if (parsed && typeof parsed["name"] === "string" && parsed["name"].length > 0) {
        return firstLine(parsed["name"] as string);
      }
    } catch {
      return firstLine(input);
    }
  }
  return name;
}

/**
 * @description Serialize a skill result body for the instructions disclosure
 * @param {unknown} output Raw tool result.
 * @returns {string|null} Verbatim text for strings, pretty JSON for objects, or
 * `null` when there is nothing to show.
 * @function resolveSkillInstructions
 * @memberOf module:for-angular.agent
 */
export function resolveSkillInstructions(output: unknown): string | null {
  if (output === undefined || output === null) return null;
  if (typeof output === "string") return output === "" ? null : output;
  try {
    return JSON.stringify(output, null, 2) ?? String(output);
  } catch {
    return String(output);
  }
}

/**
 * @description Map a tool status onto the skill row's four display states
 * @param {AgentChatToolPartStatus} status The message part status.
 * @returns {('running'|'ok'|'error'|'stopped')} The collapsed display state.
 * @function resolveSkillState
 * @memberOf module:for-angular.agent
 */
export function resolveSkillState(
  status: AgentChatToolPartStatus,
): SkillRowView["state"] {
  switch (status) {
    case "succeeded":
      return "ok";
    case "failed":
      return "error";
    case "running":
    case "queued":
    default:
      return "running";
  }
}

/**
 * @description Build the replay-stable view model for one skill call
 * @param {SkillRowInput} input The tool call slice.
 * @returns {SkillRowView} The derived display model.
 * @function resolveSkillRowView
 * @memberOf module:for-angular.agent
 */
export function resolveSkillRowView(input: SkillRowInput): SkillRowView {
  const state = resolveSkillState(input.status);
  const instructions = resolveSkillInstructions(input.output);
  const error =
    typeof input.error === "string" && input.error.length > 0
      ? input.error
      : null;
  return {
    title: resolveSkillName(input.input, input.name),
    state,
    instructions,
    errorSummary: state === "error" ? (error ? firstLine(error) : (instructions ? firstLine(instructions) : null)) : null,
    expandable: instructions !== null && instructions.length > 0,
  };
}
