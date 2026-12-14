/**
 * @module tests/playwright/graph/graph-reported-harness
 * @summary SAA-2893 (P5-03) — local frontend reported-test harness for the graph
 * Playwright E2E lane.
 * @description The plan (SAA-2545 §5.6, P5-03) and
 * `skills/decaf-ts/tests-reported-e2e-frontend` describe a `frontendTest` /
 * `backendTest` / `expectReport` fixture published by `@decaf-ts/utils/tests`.
 * The pinned `@decaf-ts/for-testing` 1.4.0 in this workspace exposes only its
 * backend surface plus the `ui` storyboard, and `@decaf-ts/utils` 2.3.0 has no
 * `tests` subpath, so the contract is supplied here instead of widening an
 * out-of-boundary package.
 *
 * The contract intentionally matches the skill 1:1:
 * - `frontendTest` / `backendTest` are Playwright `test` types (never bare
 *   `test`) so a step can opt into a completion screenshot.
 * - `expectReport(value)` is chain-style, like Playwright's own `expect(value)`;
 *   there is no description argument. The evidence label is derived from the
 *   value under test (a locator's selector / `data-testid`, or the value).
 * - Every assertion is recorded as a per-step report line and attached to the
 *   Playwright test as Xray-friendly JSON + Markdown evidence.
 *
 * The outer `describe` still carries the real Paperclip spec id and every test
 * title carries a file-global `STEP-<n>` token, exactly as the skill requires.
 */
import { test as base, expect } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';

/** One recorded assertion line. */
export interface ReportEntry {
  /** The step title (carries the STEP-n token). */
  step: string;
  /** Auto-derived evidence label for the asserted value/locator. */
  label: string;
  /** Matcher name, prefixed with `not.` for negated assertions. */
  matcher: string;
  /** Expected argument(s), stringified for the report. */
  expected?: string;
  /** Outcome of this assertion. */
  status: 'passed' | 'failed';
  /** Failure detail when the assertion failed. */
  error?: string;
}

/** Chainable assertion facade with the matcher surface this suite uses. */
export interface ReportExpectation {
  toBe(expected: unknown): Promise<void>;
  toEqual(expected: unknown): Promise<void>;
  toContain(expected: unknown): Promise<void>;
  toHaveCount(expected: number, options?: unknown): Promise<void>;
  toBeVisible(options?: unknown): Promise<void>;
  toBeHidden(options?: unknown): Promise<void>;
  toBeAttached(options?: unknown): Promise<void>;
  toBeEnabled(options?: unknown): Promise<void>;
  toBeDisabled(options?: unknown): Promise<void>;
  toBeChecked(options?: unknown): Promise<void>;
  toBeFocused(options?: unknown): Promise<void>;
  toHaveText(expected: unknown, options?: unknown): Promise<void>;
  toContainText(expected: unknown, options?: unknown): Promise<void>;
  toHaveValue(expected: unknown, options?: unknown): Promise<void>;
  toHaveClass(expected: unknown, options?: unknown): Promise<void>;
  toHaveAttribute(name: string, value?: unknown, options?: unknown): Promise<void>;
  toHaveCSS(name: string, value: unknown, options?: unknown): Promise<void>;
  toBeGreaterThan(expected: number): Promise<void>;
  toBeGreaterThanOrEqual(expected: number): Promise<void>;
  toBeLessThan(expected: number): Promise<void>;
  toBeLessThanOrEqual(expected: number): Promise<void>;
  toBeTruthy(): Promise<void>;
  toBeFalsy(): Promise<void>;
  toBeDefined(): Promise<void>;
  toBeNull(): Promise<void>;
  readonly not: ReportExpectation;
}

/** The callable provided to every reported step. */
export type ExpectReport = (target: unknown) => ReportExpectation;

type Recorder = (entry: ReportEntry) => void;

const MAX_LABEL = 96;

/** Derives a stable evidence label from a locator, page, primitive or object. */
function labelOf(target: unknown): string {
  if (target === null) return 'null';
  if (target === undefined) return 'undefined';
  if (typeof target === 'string') {
    return target.length > MAX_LABEL ? `${target.slice(0, MAX_LABEL)}…` : target;
  }
  if (typeof target === 'number' || typeof target === 'boolean' || typeof target === 'bigint') {
    return String(target);
  }
  if (typeof target === 'object') {
    const candidate = target as { selector?: unknown; page?: unknown };
    if (typeof candidate.selector === 'string') {
      const selector = candidate.selector as string;
      return selector.length > MAX_LABEL ? `${selector.slice(0, MAX_LABEL)}…` : selector;
    }
    const rendered = String(target);
    if (rendered && rendered !== '[object Object]') {
      return rendered.length > MAX_LABEL ? `${rendered.slice(0, MAX_LABEL)}…` : rendered;
    }
  }
  try {
    const json = JSON.stringify(target);
    if (json) return json.length > MAX_LABEL ? `${json.slice(0, MAX_LABEL)}…` : json;
  } catch {
    // fall through
  }
  return String(target);
}

/** Stringifies expected arguments without leaking huge payloads into evidence. */
function expectedOf(values: unknown[]): string | undefined {
  if (values.length === 0) return undefined;
  const text = values
    .map((value) => {
      if (value instanceof RegExp) return value.toString();
      try {
        return typeof value === 'string' ? value : JSON.stringify(value);
      } catch {
        return String(value);
      }
    })
    .join(', ');
  return text.length > 240 ? `${text.slice(0, 240)}…` : text;
}

const CHAIN_METHODS = [
  'toBe',
  'toEqual',
  'toContain',
  'toHaveCount',
  'toBeVisible',
  'toBeHidden',
  'toBeAttached',
  'toBeEnabled',
  'toBeDisabled',
  'toBeChecked',
  'toBeFocused',
  'toHaveText',
  'toContainText',
  'toHaveValue',
  'toHaveClass',
  'toHaveAttribute',
  'toHaveCSS',
  'toBeGreaterThan',
  'toBeGreaterThanOrEqual',
  'toBeLessThan',
  'toBeLessThanOrEqual',
  'toBeTruthy',
  'toBeFalsy',
  'toBeDefined',
  'toBeNull',
] as const;

function buildChain(target: unknown, record: Recorder, negated: boolean): ReportExpectation {
  const chain = {} as Record<string, unknown>;
  for (const matcher of CHAIN_METHODS) {
    chain[matcher] = async (...args: unknown[]) => {
      const label = labelOf(target);
      const expected = expectedOf(args);
      // Playwright's `expect` already carries both generic and locator
      // matchers; delegating keeps semantics identical to native `expect`.
      const assertion = negated ? (expect(target) as any).not : (expect(target) as any);
      try {
        await assertion[matcher](...args);
        record({
          step: '',
          label,
          matcher: negated ? `not.${matcher}` : matcher,
          expected,
          status: 'passed',
        });
      } catch (error) {
        record({
          step: '',
          label,
          matcher: negated ? `not.${matcher}` : matcher,
          expected,
          status: 'failed',
          error: error instanceof Error ? error.message : String(error),
        });
        throw error;
      }
    };
  }
  Object.defineProperty(chain, 'not', {
    enumerable: true,
    get: () => buildChain(target, record, !negated),
  });
  return chain as unknown as ReportExpectation;
}

/** Writes the accumulated per-step evidence onto the Playwright test. */
async function attachEvidence(
  entries: ReportEntry[],
  stepTitle: string,
  attach: (name: string, body: string, contentType: string) => Promise<void>,
): Promise<void> {
  const stamped = entries.map((entry) => ({ ...entry, step: stepTitle }));
  const passed = stamped.filter((entry) => entry.status === 'passed').length;
  const failed = stamped.length - passed;
  await attach(
    'step-report.json',
    JSON.stringify({ step: stepTitle, passed, failed, assertions: stamped }, null, 2),
    'application/json',
  );
  const lines = [
    `# ${stepTitle}`,
    '',
    `Reported assertions: ${passed} passed, ${failed} failed.`,
    '',
    ...stamped.map(
      (entry) =>
        `- **${entry.status.toUpperCase()}** \`${entry.label}\` ${entry.matcher}` +
        (entry.expected ? ` — expected: \`${entry.expected}\`` : '') +
        (entry.error ? `\n  - error: ${entry.error}` : ''),
    ),
    '',
  ];
  await attach('step-report.md', lines.join('\n'), 'text/markdown');
}

function makeTestType(screenshotOnComplete: boolean) {
  return base.extend<{ expectReport: ExpectReport }>({
    expectReport: async ({ page }, use, testInfo) => {
      const entries: ReportEntry[] = [];
      const record: Recorder = (entry) => entries.push(entry);
      const expectReport: ExpectReport = (target) => buildChain(target, record, false);
      await use(expectReport);

      await attachEvidence(entries, testInfo.title, (name, body, contentType) =>
        testInfo.attach(name, { body, contentType }),
      );

      if (screenshotOnComplete && !page.isClosed()) {
        try {
          const screenshot = await page.screenshot({ fullPage: true });
          await testInfo.attach('step-screenshot.png', {
            body: screenshot,
            contentType: 'image/png',
          });
        } catch {
          // A closed/navigated page must not turn a passing step into a failure.
        }
      }
    },
  });
}

/**
 * Page-interaction reported test type: captures a completion screenshot and the
 * per-step assertion evidence.
 */
export const frontendTest = makeTestType(true);

/**
 * API/cache-only reported test type: identical evidence, no completion
 * screenshot (the page is not the surface under test).
 */
export const backendTest = makeTestType(false);

export type { Locator, Page };
