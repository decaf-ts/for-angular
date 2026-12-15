/**
 * @module for-angular/graph/execution/GraphRunLogStore.spec
 * @summary Unit tests for the run log signal store (DECAF-48 §4.5/Req-4).
 */
import type { GraphRunLogEntry, LogNodeLevel } from '@decaf-ts/as-graph/shared';

import {
  GRAPH_LOG_FILTER_LABELS,
  GRAPH_LOG_FILTER_THRESHOLD,
  GRAPH_RUN_LOG_LIFECYCLE_LABELS,
  GRAPH_RUN_LOG_LIFECYCLE_LEVELS,
  graphLogSeverityOf,
  graphRunLog,
} from './GraphRunLogStore';

function entry(
  level: LogNodeLevel | 'benchmark',
  message = `msg-${level}`,
  ts = '2024-01-01T00:00:00.000Z'
): GraphRunLogEntry {
  return { level, message, timestamp: ts, runId: 'r1', workflowId: 'w1', nodeId: 'SplitTextCodeNode', user: 'alice' };
}

describe('GraphRunLogStore', () => {
  beforeEach(() => {
    graphRunLog.reset();
  });

  afterEach(() => {
    graphRunLog.reset();
  });

  it('appends a single entry and exposes it through entries()', () => {
    graphRunLog.append(entry('info'));
    expect(graphRunLog.entries()).toHaveLength(1);
    expect(graphRunLog.entries()[0]).toMatchObject({ level: 'info', message: 'msg-info' });
  });

  it('appendAll adds many entries preserving insertion order', () => {
    graphRunLog.appendAll([entry('silly', 'first'), entry('info', 'second'), entry('error', 'third')]);
    expect(graphRunLog.entries().map((e) => e.message)).toEqual(['first', 'second', 'third']);
  });

  it('appendAll ignores empty batches (no signal churn)', () => {
    graphRunLog.append(entry('info'));
    graphRunLog.appendAll([]);
    expect(graphRunLog.entries()).toHaveLength(1);
  });

  it('keeps interleaved append/appendAll ordering', () => {
    graphRunLog.append(entry('info', 'a'));
    graphRunLog.appendAll([entry('info', 'b'), entry('info', 'c')]);
    graphRunLog.append(entry('info', 'd'));
    expect(graphRunLog.entries().map((e) => e.message)).toEqual(['a', 'b', 'c', 'd']);
  });

  it('caps entries at 500 keeping the most recent (FIFO) on append overflow', () => {
    for (let i = 0; i < 510; i += 1) {
      graphRunLog.append(entry('debug', `line-${i}`));
    }
    expect(graphRunLog.entries()).toHaveLength(500);
    expect(graphRunLog.entries()[0].message).toBe('line-10');
    expect(graphRunLog.entries()[499].message).toBe('line-509');
  });

  it('caps total at 500 on appendAll overflow', () => {
    graphRunLog.appendAll(Array.from({ length: 250 }, (_, i) => entry('debug', `pre-${i}`)));
    graphRunLog.appendAll(Array.from({ length: 400 }, (_, i) => entry('debug', `post-${i}`)));
    expect(graphRunLog.entries()).toHaveLength(500);
    expect(graphRunLog.entries()[0].message).toBe('pre-150');
    expect(graphRunLog.entries()[499].message).toBe('post-399');
  });

  it('visibleEntries returns everything at verbose threshold', () => {
    const levels: (LogNodeLevel | 'benchmark')[] = [
      'silly',
      'trace',
      'debug',
      'verbose',
      'info',
      'warn',
      'error',
      'critical',
      'fatal',
    ];
    graphRunLog.appendAll(levels.map((level) => entry(level)));
    graphRunLog.setFilter('verbose');
    expect(graphRunLog.visibleEntries()).toHaveLength(9);
  });

  it('visibleEntries hides noisy debug levels at info threshold (Chrome console semantics)', () => {
    graphRunLog.appendAll(
      ['silly', 'trace', 'debug', 'verbose', 'info', 'warn'].map((level) => entry(level as LogNodeLevel))
    );
    graphRunLog.setFilter('info');
    const visible = graphRunLog.visibleEntries().map((e) => e.level);
    expect(visible).toEqual(['verbose', 'info', 'warn']);
  });

  it('visibleEntries keeps warn and above at warn threshold', () => {
    graphRunLog.appendAll(
      (['info', 'warn', 'error', 'critical', 'fatal'] as LogNodeLevel[]).map((level) => entry(level))
    );
    graphRunLog.setFilter('warn');
    const visible = graphRunLog.visibleEntries().map((e) => e.level);
    expect(visible).toEqual(['warn', 'error', 'critical', 'fatal']);
  });

  it('visibleEntries shows only errors at error threshold', () => {
    graphRunLog.appendAll(
      (['warn', 'error', 'critical', 'fatal', 'info'] as LogNodeLevel[]).map((level) => entry(level))
    );
    graphRunLog.setFilter('error');
    const visible = graphRunLog.visibleEntries().map((e) => e.level);
    expect(visible).toEqual(['error', 'critical', 'fatal']);
  });

  it('treats benchmark with info-equivalent severity (info filter keeps it, warn hides it)', () => {
    graphRunLog.appendAll([entry('benchmark', 'bm'), entry('info', 'n')]);
    graphRunLog.setFilter('info');
    expect(graphRunLog.visibleEntries().map((e) => e.message)).toContain('bm');
    graphRunLog.setFilter('warn');
    expect(graphRunLog.visibleEntries().map((e) => e.message)).not.toContain('bm');
  });

  it('filtering never drops entries from the stream (view concern only)', () => {
    graphRunLog.appendAll(['debug', 'info', 'error'].map((level) => entry(level as LogNodeLevel)));
    graphRunLog.setFilter('error');
    expect(graphRunLog.visibleEntries()).toHaveLength(1);
    expect(graphRunLog.entries()).toHaveLength(3);
    graphRunLog.setFilter('verbose');
    expect(graphRunLog.visibleEntries()).toHaveLength(3);
  });

  /**
   * R4-2 (DECAF-50 round 4): the console must render EVERY streamed record.
   * A record whose level is outside the frontend's severity map used to fall
   * through the `>= threshold` comparison as `undefined >= 0 === false` and was
   * silently hidden even at the default `verbose` filter.
   */
  it('keeps an entry whose level the frontend does not model at the default filter (R4-2)', () => {
    graphRunLog.append(entry('info', 'modelled'));
    graphRunLog.append(entry('unmodelled' as LogNodeLevel, 'unmodelled'));
    graphRunLog.setFilter('verbose');

    expect(graphRunLog.visibleEntries().map((e) => e.message)).toEqual(['modelled', 'unmodelled']);
  });

  it('graphLogSeverityOf falls back to the noisiest level for an unmodelled level (R4-2)', () => {
    expect(graphLogSeverityOf('info')).toBe(4);
    expect(graphLogSeverityOf('benchmark')).toBe(4);
    expect(graphLogSeverityOf('unmodelled' as LogNodeLevel)).toBe(0);
  });

  it('counts reports total, warnings and errors (severity >=5 / >=6)', () => {
    graphRunLog.appendAll([entry('debug'), entry('info'), entry('warn'), entry('error'), entry('critical')]);
    expect(graphRunLog.counts()).toEqual({ total: 5, warnings: 3, errors: 2 });
  });

  it('clear empties the entry stream but keeps the active filter', () => {
    graphRunLog.appendAll([entry('debug'), entry('info')]);
    graphRunLog.setFilter('info');
    graphRunLog.clear();
    expect(graphRunLog.entries()).toHaveLength(0);
    expect(graphRunLog.visibleEntries()).toHaveLength(0);
    expect(graphRunLog.filter()).toBe('info');
  });

  it('open flag tracks visibility and opening expands the console', () => {
    expect(graphRunLog.open()).toBe(false);
    graphRunLog.setOpen(true);
    expect(graphRunLog.open()).toBe(true);
    expect(graphRunLog.collapsed()).toBe(false);
    graphRunLog.setCollapsed(true);
    graphRunLog.setOpen(false);
    expect(graphRunLog.open()).toBe(false);
  });

  it('reset clears entries, filter, open and collapsed state', () => {
    graphRunLog.appendAll([entry('error')]);
    graphRunLog.setFilter('warn');
    graphRunLog.setOpen(true);
    graphRunLog.setCollapsed(true);

    graphRunLog.reset();
    expect(graphRunLog.entries()).toHaveLength(0);
    expect(graphRunLog.filter()).toBe('verbose');
    expect(graphRunLog.open()).toBe(false);
    expect(graphRunLog.collapsed()).toBe(false);
  });

  it('exposes console-style filter labels and thresholds', () => {
    expect(GRAPH_LOG_FILTER_LABELS).toEqual({
      verbose: 'Verbose',
      info: 'Info',
      warn: 'Warnings',
      error: 'Errors',
    });
    expect(GRAPH_LOG_FILTER_THRESHOLD).toEqual({ verbose: 0, info: 3, warn: 5, error: 6 });
  });

  it('is empty until an entry or a run-lifecycle line lands (D6)', () => {
    expect(graphRunLog.isEmpty()).toBe(true);
    graphRunLog.recordLifecycle('created', 'Run r1 created for workflow w1');
    expect(graphRunLog.isEmpty()).toBe(false);
    graphRunLog.clear();
    expect(graphRunLog.isEmpty()).toBe(true);
    graphRunLog.append(entry('info'));
    expect(graphRunLog.isEmpty()).toBe(false);
  });

  it('records run-lifecycle lines with their severity and run context (D6/G3-21)', () => {
    graphRunLog.recordLifecycle('created', 'Run r1 created for workflow w1', {
      runId: 'r1',
      workflowId: 'w1',
    });
    graphRunLog.recordLifecycle('validated', 'Workflow w1 validated', { workflowId: 'w1' });
    graphRunLog.recordLifecycle('validation-issues', 'Workflow w1 validation reported 1 issue(s)', {
      workflowId: 'w1',
    });

    const lines = graphRunLog.lifecycle();
    expect(lines.map((line) => line.kind)).toEqual(['created', 'validated', 'validation-issues']);
    expect(lines[0]).toMatchObject({
      level: GRAPH_RUN_LOG_LIFECYCLE_LEVELS.created,
      runId: 'r1',
      workflowId: 'w1',
    });
    expect(lines[2].level).toBe(GRAPH_RUN_LOG_LIFECYCLE_LEVELS['validation-issues']);
    // Lifecycle lines never pollute the streamed engine entry stream.
    expect(graphRunLog.entries()).toHaveLength(0);
  });

  it('exposes run-lifecycle labels and severities', () => {
    expect(GRAPH_RUN_LOG_LIFECYCLE_LABELS).toEqual({
      created: 'Created',
      validated: 'Validated',
      'validation-issues': 'Validation issues',
      cancelled: 'Cancelled',
      failed: 'Failed',
      replay: 'Replayed',
      restored: 'Restored',
    });
    expect(GRAPH_RUN_LOG_LIFECYCLE_LEVELS).toEqual({
      created: 'info',
      validated: 'info',
      'validation-issues': 'warn',
      cancelled: 'warn',
      failed: 'error',
      replay: 'info',
      restored: 'info',
    });
  });

  it('records a cancelled run-lifecycle line (G3-34)', () => {
    graphRunLog.recordLifecycle('cancelled', "Run 'r1' was cancelled.", { runId: 'r1' });

    const lines = graphRunLog.lifecycle();
    expect(lines).toHaveLength(1);
    expect(lines[0]).toMatchObject({
      kind: 'cancelled',
      level: GRAPH_RUN_LOG_LIFECYCLE_LEVELS.cancelled,
      message: "Run 'r1' was cancelled.",
      runId: 'r1',
    });
  });

  it('clear empties both the streamed entries and the run-lifecycle lines', () => {
    graphRunLog.appendAll([entry('debug'), entry('info')]);
    graphRunLog.recordLifecycle('validated', 'Workflow w1 validated');
    graphRunLog.clear();
    expect(graphRunLog.entries()).toHaveLength(0);
    expect(graphRunLog.lifecycle()).toHaveLength(0);
  });
});
