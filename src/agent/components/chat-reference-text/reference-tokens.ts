/**
 * @description Kind of reference recognized in user-authored message text
 * @summary Mirrors the upstream user-text reference rules: `@relative` tokens
 * are workspace file references, a trailing slash marks a folder, and a leading
 * `/name` token references a skill.
 * @typedef {"file" | "folder" | "skill"} ReferenceTokenKind
 * @memberOf module:for-angular.agent
 */
export type ReferenceTokenKind = "file" | "folder" | "skill";

/**
 * @description A plain text run between reference chips
 * @interface ReferenceTextToken
 * @memberOf module:for-angular.agent
 */
export interface ReferenceTextToken {
  /** Discriminator. */
  readonly kind: "text";
  /** Literal text to render. */
  readonly value: string;
}

/**
 * @description One parsed reference chip
 * @interface ReferenceChipToken
 * @memberOf module:for-angular.agent
 */
export interface ReferenceChipToken {
  /** Discriminator. */
  readonly kind: "reference";
  /** Reference category. */
  readonly reference: ReferenceTokenKind;
  /** Decoded value without the leading `@`/`/`. */
  readonly value: string;
  /** Short label rendered inside the chip. */
  readonly label: string;
  /** Original spelling, exposed as the chip title. */
  readonly raw: string;
}

/**
 * @description A parsed segment of user text
 * @typedef {ReferenceTextToken | ReferenceChipToken} ReferenceToken
 * @memberOf module:for-angular.agent
 */
export type ReferenceToken = ReferenceTextToken | ReferenceChipToken;

/** Trailing punctuation stripped from a `@mention` before it becomes a chip. */
const TRAILING_PUNCTUATION = /[.,;:!?)\]}]+$/u;

/** Mention/skill scanner: a reference must start at text start or after whitespace. */
const REFERENCE_PATTERN = /(^|\s)(@[^\s@]+|\/[A-Za-z][\w./-]*)/gu;

/**
 * @description Basename of a `/`-separated path
 * @param {string} path Workspace-relative path.
 * @returns {string} The text after the final `/`, or the path itself.
 * @function referenceBasename
 * @memberOf module:for-angular.agent
 */
export function referenceBasename(path: string): string {
  const index = path.lastIndexOf("/");
  return index < 0 ? path : path.slice(index + 1);
}

/**
 * @description Split user-authored text into text runs and reference chips
 * @summary Recognizes `@relative/path` file/folder mentions and `/skill`
 * references only at a word boundary, so `a@b.com` and mid-path slashes stay
 * plain text. A reference is emitted as a chip with a short label; the original
 * spelling is preserved on `raw` for the chip title.
 * @param {string} text The message or draft text.
 * @returns {ReferenceToken[]} Ordered text and reference segments.
 * @function parseReferenceTokens
 * @memberOf module:for-angular.agent
 * @example
 * ```typescript
 * import { parseReferenceTokens } from "@decaf-ts/for-angular/agent";
 *
 * parseReferenceTokens("see @src/index.ts and /summarize");
 * // text "see ", file chip "src/index.ts", text " and ", skill chip "/summarize"
 * ```
 */
export function parseReferenceTokens(text: string): ReferenceToken[] {
  const tokens: ReferenceToken[] = [];
  if (!text) return tokens;
  let cursor = 0;
  let match: RegExpExecArray | null;
  REFERENCE_PATTERN.lastIndex = 0;
  while ((match = REFERENCE_PATTERN.exec(text)) !== null) {
    const lead = match[1] ?? "";
    const rawCandidate = match[2] ?? "";
    const start = match.index + lead.length;
    let raw = rawCandidate;
    if (raw.startsWith("@")) {
      const trailing = TRAILING_PUNCTUATION.exec(raw);
      if (trailing) raw = raw.slice(0, raw.length - trailing[0].length);
    }
    if (raw === "" || raw === "@" || raw === "/") continue;
    if (start < cursor) continue;
    const before = text.slice(cursor, start);
    if (before) tokens.push({ kind: "text", value: before });
    if (raw.startsWith("@")) {
      const path = raw.slice(1);
      const folder = path.endsWith("/");
      const value = folder ? path.slice(0, -1) : path;
      tokens.push({
        kind: "reference",
        reference: folder ? "folder" : "file",
        value,
        label: referenceBasename(value),
        raw,
      });
    } else {
      const name = raw.slice(1);
      tokens.push({
        kind: "reference",
        reference: "skill",
        value: name,
        label: raw,
        raw,
      });
    }
    cursor = start + raw.length;
  }
  if (cursor < text.length) {
    tokens.push({ kind: "text", value: text.slice(cursor) });
  }
  return tokens;
}

/**
 * @description Whether text contains at least one reference chip
 * @param {string} text The candidate text.
 * @returns {boolean} `true` when at least one reference token is present.
 * @function hasReferenceTokens
 * @memberOf module:for-angular.agent
 */
export function hasReferenceTokens(text: string): boolean {
  return parseReferenceTokens(text).some((token) => token.kind === "reference");
}
