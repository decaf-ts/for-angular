/**
 * @module for-angular/graph/components/graph-renderer/graph-node-picker.spec
 * @summary Trigger-first picker helpers contract (P1-09, report 09 §4.2 / UI9).
 * @description Proves the pure, framework-free logic behind the creation picker:
 *
 * - trigger classification (`isTriggerPaletteEntry`) and group resolution
 *   (`graphPaletteGroupIdOf`);
 * - grouped rendering order/labels with empty groups omitted
 *   (`graphPaletteGroupsOf`);
 * - persisted recents/favorites (toggle, de-dupe, newest-first, cap at six) and
 *   their resilience to missing/corrupt/non-string storage — each test starts
 *   from a clean `localStorage`.
 */
import {
  GRAPH_PALETTE_FAVORITES_KEY,
  GRAPH_PALETTE_MAX_RECENTS,
  GRAPH_PALETTE_RECENTS_KEY,
  graphPaletteGroupIdOf,
  graphPaletteGroupsOf,
  isTriggerPaletteEntry,
  readGraphPaletteFavorites,
  readGraphPaletteRecents,
  recordGraphPaletteRecent,
  toggleGraphPaletteFavorite,
} from './graph-node-picker';
import type { GraphPaletteEntry } from '../../utils';

/** Minimal manifest-backed palette entry; the helpers only read kind/title/category. */
function entry(kind: string, title = kind, category?: string): GraphPaletteEntry {
  return {
    manifest: { kind } as GraphPaletteEntry['manifest'],
    name: title,
    kind,
    title,
    description: '',
    category,
  };
}

describe('graph-node-picker — trigger classification', () => {
  it('classifies trigger kinds by their `core.trigger.` prefix', () => {
    expect(isTriggerPaletteEntry(entry('core.trigger.manual', 'Manual'))).toBe(true);
    expect(isTriggerPaletteEntry(entry('core.trigger.webhook', 'Webhook'))).toBe(true);
    expect(isTriggerPaletteEntry(entry('core.flow.log', 'Log'))).toBe(false);
  });

  it('classifies trigger categories case-insensitively', () => {
    expect(isTriggerPaletteEntry(entry('core.flow.log', 'Log', 'Trigger events'))).toBe(true);
    expect(isTriggerPaletteEntry(entry('core.flow.log', 'Log', 'TRIGGER'))).toBe(true);
    expect(isTriggerPaletteEntry(entry('core.flow.log', 'Log', 'Utility'))).toBe(false);
  });

  it('never classifies an action that merely mentions triggers as a trigger', () => {
    expect(isTriggerPaletteEntry(entry('core.flow.trigger-listener', 'Listener'))).toBe(false);
  });
});

describe('graph-node-picker — group resolution', () => {
  it('routes triggers to the triggers group regardless of other terms', () => {
    expect(graphPaletteGroupIdOf(entry('core.trigger.manual', 'Manual', 'AI'))).toBe('triggers');
  });

  it.each([
    ['ai', entry('core.ai.agent', 'AI Agent', 'AI')],
    ['app', entry('core.http.request', 'Request', 'Integration')],
    ['data', entry('core.data.store', 'Store', 'Data')],
    ['flow', entry('core.flow.loop', 'Loop', 'Flow')],
    ['human', entry('core.human.review', 'Human review', 'Human review')],
    ['core', entry('core.misc.unknown', 'Mystery', 'Misc')],
  ])('routes entries to the %s group', (groupId, paletteEntry) => {
    expect(graphPaletteGroupIdOf(paletteEntry)).toBe(groupId);
  });

  it('prefers the human-review group over the flow group for review steps', () => {
    expect(graphPaletteGroupIdOf(entry('core.human.review', 'Review', 'Flow'))).toBe(
      'human'
    );
  });

  it('does not route a human approval to the app group via the "app" substring (SAA-2598 regression)', () => {
    expect(
      graphPaletteGroupIdOf({
        kind: 'core.human.approval',
        title: 'Approval',
        category: 'Human review',
      } as GraphPaletteEntry)
    ).toBe('human');
  });

  it('keeps app entries in the app group and non-app lookalikes out of it', () => {
    expect(graphPaletteGroupIdOf(entry('core.http.request', 'Request', 'Integration'))).toBe(
      'app'
    );
    expect(graphPaletteGroupIdOf(entry('core.misc.mapping', 'Mapping', 'Misc'))).toBe('core');
  });
});

describe('graph-node-picker — grouping', () => {
  it('returns groups in the canonical report order with their labels', () => {
    const groups = graphPaletteGroupsOf([
      entry('core.misc.unknown', 'Mystery', 'Misc'),
      entry('core.human.review', 'Human review', 'Human review'),
      entry('core.flow.loop', 'Loop', 'Flow'),
      entry('core.data.store', 'Store', 'Data'),
      entry('core.http.request', 'Request', 'Integration'),
      entry('core.ai.agent', 'AI Agent', 'AI'),
      entry('core.trigger.manual', 'Manual', 'Trigger'),
    ]);

    expect(groups.map((group) => group.id)).toEqual([
      'triggers',
      'ai',
      'app',
      'data',
      'flow',
      'human',
      'core',
    ]);
    expect(groups.map((group) => group.label)).toEqual([
      'Triggers',
      'AI',
      'App',
      'Data',
      'Flow',
      'Human review',
      'Core',
    ]);
  });

  it('omits empty groups', () => {
    const groups = graphPaletteGroupsOf([
      entry('core.trigger.manual', 'Manual', 'Trigger'),
      entry('core.data.store', 'Store', 'Data'),
    ]);

    expect(groups.map((group) => group.id)).toEqual(['triggers', 'data']);
  });

  it('keeps every non-trigger entry out of the triggers group', () => {
    const groups = graphPaletteGroupsOf([
      entry('core.trigger.manual', 'Manual', 'Trigger'),
      entry('core.flow.log', 'Log', 'Utility'),
      entry('core.ai.agent', 'AI Agent', 'AI'),
    ]);

    const triggerEntries = groups.find((group) => group.id === 'triggers')?.entries ?? [];
    expect(triggerEntries.map((candidate) => candidate.kind)).toEqual(['core.trigger.manual']);
  });

  it('preserves the incoming order of entries inside a group', () => {
    const groups = graphPaletteGroupsOf([
      entry('core.data.store', 'Zeta store', 'Data'),
      entry('core.data.query', 'Alpha query', 'Data'),
    ]);

    expect(groups[0].entries.map((candidate) => candidate.title)).toEqual([
      'Zeta store',
      'Alpha query',
    ]);
  });

  it('returns an empty list for no entries', () => {
    expect(graphPaletteGroupsOf([])).toEqual([]);
  });
});

describe('graph-node-picker — persisted recents', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('starts empty on a clean store', () => {
    expect(readGraphPaletteRecents()).toEqual([]);
  });

  it('records recents newest-first and persists them', () => {
    expect(recordGraphPaletteRecent('core.flow.log')).toEqual(['core.flow.log']);
    expect(recordGraphPaletteRecent('core.ai.agent')).toEqual([
      'core.ai.agent',
      'core.flow.log',
    ]);

    expect(readGraphPaletteRecents()).toEqual(['core.ai.agent', 'core.flow.log']);
    expect(JSON.parse(window.localStorage.getItem(GRAPH_PALETTE_RECENTS_KEY) ?? '[]')).toEqual([
      'core.ai.agent',
      'core.flow.log',
    ]);
  });

  it('de-duplicates a re-added kind by moving it back to the front', () => {
    recordGraphPaletteRecent('a');
    recordGraphPaletteRecent('b');
    recordGraphPaletteRecent('c');

    expect(recordGraphPaletteRecent('a')).toEqual(['a', 'c', 'b']);
  });

  it(`caps the list at ${GRAPH_PALETTE_MAX_RECENTS} entries, evicting the oldest`, () => {
    for (const kind of ['a', 'b', 'c', 'd', 'e', 'f', 'g']) {
      recordGraphPaletteRecent(kind);
    }

    const recents = readGraphPaletteRecents();
    expect(recents).toHaveLength(GRAPH_PALETTE_MAX_RECENTS);
    expect(recents).toEqual(['g', 'f', 'e', 'd', 'c', 'b']);
  });

  it('ignores non-string values in a corrupt-but-parseable store', () => {
    window.localStorage.setItem(GRAPH_PALETTE_RECENTS_KEY, JSON.stringify(['a', 3, null, 'b']));

    expect(readGraphPaletteRecents()).toEqual(['a', 'b']);
  });

  it('ignores malformed JSON and non-array payloads', () => {
    window.localStorage.setItem(GRAPH_PALETTE_RECENTS_KEY, '{not json');
    expect(readGraphPaletteRecents()).toEqual([]);

    window.localStorage.setItem(GRAPH_PALETTE_RECENTS_KEY, JSON.stringify({ kind: 'x' }));
    expect(readGraphPaletteRecents()).toEqual([]);
  });
});

describe('graph-node-picker — persisted favorites', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('toggles a kind on and off and persists each state', () => {
    expect(toggleGraphPaletteFavorite('core.flow.log')).toEqual(['core.flow.log']);
    expect(readGraphPaletteFavorites()).toEqual(['core.flow.log']);
    expect(JSON.parse(window.localStorage.getItem(GRAPH_PALETTE_FAVORITES_KEY) ?? '[]')).toEqual([
      'core.flow.log',
    ]);

    expect(toggleGraphPaletteFavorite('core.flow.log')).toEqual([]);
    expect(readGraphPaletteFavorites()).toEqual([]);
  });

  it('keeps multiple favorites and does not duplicate a repeated add', () => {
    toggleGraphPaletteFavorite('a');
    toggleGraphPaletteFavorite('b');

    expect(readGraphPaletteFavorites()).toEqual(['a', 'b']);
    expect(toggleGraphPaletteFavorite('a')).toEqual(['b']);
    expect(toggleGraphPaletteFavorite('a')).toEqual(['b', 'a']);
  });

  it('returns an empty list for a corrupt favorites store', () => {
    window.localStorage.setItem(GRAPH_PALETTE_FAVORITES_KEY, 'not-json');
    expect(readGraphPaletteFavorites()).toEqual([]);
  });

  it('never throws when storage rejects the write', () => {
    jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('quota exceeded');
    });

    expect(() => toggleGraphPaletteFavorite('a')).not.toThrow();
    expect(() => recordGraphPaletteRecent('b')).not.toThrow();
  });
});
