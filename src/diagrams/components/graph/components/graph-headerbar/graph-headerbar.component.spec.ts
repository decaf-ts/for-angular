/**
 * @module for-angular/graph/components/graph-headerbar/graph-headerbar.component.spec
 * @summary SAA-2878 (P4-14) — headerbar publish/draft removal + strict
 * version-history capability gate.
 * @description Proves the graph editor headerbar no longer renders a dead
 * publish/draft control and gates its version-history affordance on the selected
 * engine's capability manifest:
 *
 * - no control is rendered whose accessible name matches `/publish/i`, and no
 *   disabled publish control exists in any state;
 * - the version-history control renders only when the selected engine declares
 *   `{ feature: 'versioning', verdict: 'SUPPORTED' }` (alias set accepted); it is
 *   hidden for an undeclared feature, an explicit `NOT_SUPPORTED`, and an
 *   `EXTENSION_POINT`, and when no manifest is loaded — no dead control;
 * - when supported the control is enabled, carries the locale-fallback label
 *   `Version history`, and clicking it emits `versionHistoryRequestedEvent` once.
 */
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslateModule } from '@ngx-translate/core';

import { GraphHeaderbarComponent } from './graph-headerbar.component';
import { GraphEngineCapabilityStore } from '../../capabilities/GraphEngineCapabilityStore';
import type { GraphEngineCapabilityManifest, GraphEngineDescriptor, GraphEngineFeature } from '../../capabilities';

/** Builds an engine descriptor carrying the given capability rows. */
function engine(engineId: string, capabilities: GraphEngineFeature[]): GraphEngineDescriptor {
  return {
    engineId,
    displayName: `Engine ${engineId}`,
    local: true,
    pinnedEngineVersion: '1.0.0',
    capabilities,
  };
}

/** Builds a manifest whose single engine carries the given capability rows. */
function manifestWith(capabilities: GraphEngineFeature[]): GraphEngineCapabilityManifest {
  return {
    engines: [engine('engine-a', capabilities)],
    defaultEngineId: 'engine-a',
  };
}

/**
 * Renders the headerbar. When `capabilities` is supplied the store is seeded
 * with a ready manifest declaring exactly those rows; `undefined` leaves the
 * store with no manifest (the pre-load state).
 */
function render(capabilities?: GraphEngineFeature[]): ComponentFixture<GraphHeaderbarComponent> {
  const fixture = TestBed.createComponent(GraphHeaderbarComponent);
  if (capabilities !== undefined) {
    const store = TestBed.inject(GraphEngineCapabilityStore);
    store.setManifest(manifestWith(capabilities));
    store.setStatus('ready');
  }
  fixture.detectChanges();
  return fixture;
}

/** Every rendered button of the headerbar. */
function buttons(fixture: ComponentFixture<GraphHeaderbarComponent>): HTMLButtonElement[] {
  return Array.from(fixture.nativeElement.querySelectorAll('button')) as HTMLButtonElement[];
}

/** The button's accessible-name surface (aria-label, title, then text). */
function accessibleName(button: HTMLButtonElement): string {
  return [button.getAttribute('aria-label'), button.getAttribute('title'), button.textContent]
    .filter((value): value is string => Boolean(value && value.trim()))
    .join(' ')
    .trim();
}

/** Buttons whose accessible name matches the given pattern. */
function buttonsNamed(fixture: ComponentFixture<GraphHeaderbarComponent>, pattern: RegExp): HTMLButtonElement[] {
  return buttons(fixture).filter((button) => pattern.test(accessibleName(button)));
}

/** The version-history control, when rendered. */
function versionHistoryButton(fixture: ComponentFixture<GraphHeaderbarComponent>): HTMLButtonElement | undefined {
  return buttonsNamed(fixture, /version history/i)[0];
}

describe('GraphHeaderbarComponent — publish/draft control removed (SAA-2878 P4-14)', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [TranslateModule.forRoot()] });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('renders no publish control and no disabled publish control with no manifest', () => {
    const fixture = render(undefined);

    const publish = buttonsNamed(fixture, /publish/i);
    expect(publish).toHaveLength(0);
    expect(publish.filter((button) => button.disabled)).toHaveLength(0);
  });

  it('renders no publish/draft control when the engine advertises versioning', () => {
    const fixture = render([{ feature: 'versioning', verdict: 'SUPPORTED' }]);

    expect(buttonsNamed(fixture, /publish|draft/i)).toHaveLength(0);
  });
});

describe('GraphHeaderbarComponent — version-history capability gate (SAA-2878 P4-14)', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [TranslateModule.forRoot()] });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('hides version history when no manifest is loaded', () => {
    const fixture = render(undefined);

    expect(versionHistoryButton(fixture)).toBeUndefined();
    expect(buttonsNamed(fixture, /publish/i)).toHaveLength(0);
  });

  it('hides version history when the feature is undeclared', () => {
    const fixture = render([]);

    expect(versionHistoryButton(fixture)).toBeUndefined();
    expect(buttonsNamed(fixture, /publish/i)).toHaveLength(0);
  });

  it('hides version history when the engine declares it NOT_SUPPORTED', () => {
    const fixture = render([{ feature: 'versioning', verdict: 'NOT_SUPPORTED' }]);

    expect(versionHistoryButton(fixture)).toBeUndefined();
    expect(buttonsNamed(fixture, /publish/i)).toHaveLength(0);
  });

  it('hides version history for an EXTENSION_POINT (strict SUPPORTED only)', () => {
    const fixture = render([{ feature: 'versioning', verdict: 'EXTENSION_POINT' }]);

    expect(versionHistoryButton(fixture)).toBeUndefined();
  });

  it('renders an enabled Version history control when versioning is SUPPORTED', () => {
    const fixture = render([{ feature: 'versioning', verdict: 'SUPPORTED' }]);

    const button = versionHistoryButton(fixture);
    expect(button).toBeDefined();
    expect(button?.disabled).toBe(false);
    expect(button?.getAttribute('aria-label')).toBe('Version history');
    expect(button?.getAttribute('title')).toBe('Version history');
    expect(buttonsNamed(fixture, /publish/i)).toHaveLength(0);
  });

  it('emits versionHistoryRequested once when the gated control is clicked', () => {
    const fixture = render([{ feature: 'versioning', verdict: 'SUPPORTED' }]);
    let emitted = 0;
    fixture.componentInstance.versionHistoryRequestedEvent.subscribe(() => {
      emitted += 1;
    });

    versionHistoryButton(fixture)?.click();

    expect(emitted).toBe(1);
  });

  it.each(['versionHistory', 'workflowVersioning', 'versions'])(
    'accepts the "%s" alias for a SUPPORTED version-history declaration',
    (alias) => {
      const fixture = render([{ feature: alias, verdict: 'SUPPORTED' }]);

      expect(versionHistoryButton(fixture)?.disabled).toBe(false);
    }
  );
});
