import {
  HARNESS_DESTINATIONS,
  activeDestinationId,
  buildHarnessRailItems,
  isHarnessDestinationEnabled,
} from '@decaf-ts/for-angular/harness-ui';

const label = (key: string): string => key.replace('harness.nav.', '');

describe('harness destinations', () => {
  it('offers only core destinations when every plugin is disabled', () => {
    const items = buildHarnessRailItems({ enabledPlugins: [], label });
    expect(items.map((item) => item.id)).toEqual(['chat']);
    expect(items[0].label).toBe('sessions');
  });

  it('omits plugin-gated destinations until the plugin is enabled', () => {
    const disabled = buildHarnessRailItems({ enabledPlugins: [], label });
    expect(disabled.some((item) => item.id === 'board')).toBe(false);

    const enabled = buildHarnessRailItems({
      enabledPlugins: ['@decaf-ts/harness-board'],
      label,
    });
    expect(enabled.map((item) => item.id)).toEqual(['chat', 'board', 'graph']);
  });

  it('matches plugin names by substring (package or short id)', () => {
    const packageName = buildHarnessRailItems({
      enabledPlugins: ['@decaf-ts/harness-projects'],
      label,
    });
    const shortName = buildHarnessRailItems({
      enabledPlugins: ['harness-projects'],
      label,
    });
    expect(packageName.map((item) => item.id)).toContain('projects');
    expect(shortName.map((item) => item.id)).toContain('projects');
  });

  it('never renders a creator tab (disabled or orphaned)', () => {
    for (const enabled of [[], ['harness-creator'], ['harness-board']]) {
      const items = buildHarnessRailItems({ enabledPlugins: enabled, label });
      expect(items.some((item) => item.id === 'creator')).toBe(false);
    }
  });

  it('marks the active destination and carries an accessible name', () => {
    const items = buildHarnessRailItems({
      enabledPlugins: ['harness-board'],
      activeId: 'graph',
      label,
    });
    const graph = items.find((item) => item.id === 'graph');
    expect(graph?.active).toBe(true);
    expect(graph?.ariaLabel).toBe('graph');
    expect(items.find((item) => item.id === 'chat')?.active).toBe(false);
  });

  it('treats a destination with no plugins as enabled', () => {
    const chat = HARNESS_DESTINATIONS.find((item) => item.id === 'chat');
    expect(chat && isHarnessDestinationEnabled(chat, [])).toBe(true);
  });

  it('resolves the active destination id from nested routes', () => {
    expect(activeDestinationId('/chat/abc')).toBe('chat');
    expect(activeDestinationId('/studio/agents/x')).toBe('studio');
    expect(activeDestinationId('/board?task=SAA-1')).toBe('board');
    expect(activeDestinationId('/unknown')).toBe('chat');
    expect(activeDestinationId('/')).toBe('chat');
  });
});
