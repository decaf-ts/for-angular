/**
 * @module for-angular/graph/components/graph-node-template/graph-node-status.spec
 * @summary SAA-2600 (UI2/P1-11) status-pill projection contract for the graph editor.
 * @description Proves {@link graphNodeStatusPillOf} folds the engine run state and
 * the document-carried pin state onto the exact six-state pill vocabulary
 * (`idle | running | success | error | skipped | pinned`) with run-state
 * precedence over the pin, and that idle/blocked/pending fall through to
 * `pinned` when the canonical document pins the node, else `idle`.
 */
import {
  graphNodeStatusPillOf,
  type GraphNodeStatusPillState,
} from './graph-node-status';

const STATES: GraphNodeStatusPillState[] = [
  'idle',
  'running',
  'success',
  'error',
  'skipped',
  'pinned',
];

describe('graphNodeStatusPillOf (UI2/P1-11)', () => {
  it('covers exactly the six-state vocabulary', () => {
    expect(new Set(STATES).size).toBe(6);
    expect(STATES).toEqual(['idle', 'running', 'success', 'error', 'skipped', 'pinned']);
  });

  it.each([
    ['running', 'running', 'Running'],
    ['succeeded', 'success', 'Success'],
    ['cached', 'success', 'Success'],
    ['failed', 'error', 'Error'],
    ['skipped', 'skipped', 'Skipped'],
  ] as const)('maps run status %s to the %s pill', (status, state, label) => {
    expect(graphNodeStatusPillOf(status, false)).toEqual({ state, label });
  });

  it('maps a missing run status to idle when the node is not pinned', () => {
    expect(graphNodeStatusPillOf(null, false)).toEqual({ state: 'idle', label: 'Idle' });
    expect(graphNodeStatusPillOf(undefined, false)).toEqual({ state: 'idle', label: 'Idle' });
    expect(graphNodeStatusPillOf('', false)).toEqual({ state: 'idle', label: 'Idle' });
  });

  it('maps a pinned, not-yet-run node to the pinned pill', () => {
    expect(graphNodeStatusPillOf(null, true)).toEqual({ state: 'pinned', label: 'Pinned' });
    expect(graphNodeStatusPillOf(undefined, true)).toEqual({ state: 'pinned', label: 'Pinned' });
  });

  it('lets every run state win over the pin', () => {
    expect(graphNodeStatusPillOf('running', true).state).toBe('running');
    expect(graphNodeStatusPillOf('succeeded', true).state).toBe('success');
    expect(graphNodeStatusPillOf('cached', true).state).toBe('success');
    expect(graphNodeStatusPillOf('failed', true).state).toBe('error');
    expect(graphNodeStatusPillOf('skipped', true).state).toBe('skipped');
  });

  it('falls through non-pill run states (idle/blocked/pending) to pinned when pinned, else idle', () => {
    for (const status of ['idle', 'blocked', 'pending', 'queued']) {
      expect(graphNodeStatusPillOf(status, false).state).toBe('idle');
      expect(graphNodeStatusPillOf(status, true).state).toBe('pinned');
    }
  });

  it('normalizes case and surrounding whitespace before mapping', () => {
    expect(graphNodeStatusPillOf('  RUNNING ', false).state).toBe('running');
    expect(graphNodeStatusPillOf('Succeeded', false).state).toBe('success');
    expect(graphNodeStatusPillOf(' FAILED', false).state).toBe('error');
  });

  it('treats any run status on a pinned node as more specific than the pin', () => {
    expect(graphNodeStatusPillOf('blocked', true)).toEqual({ state: 'pinned', label: 'Pinned' });
    expect(graphNodeStatusPillOf('running', true)).toEqual({ state: 'running', label: 'Running' });
  });
});
