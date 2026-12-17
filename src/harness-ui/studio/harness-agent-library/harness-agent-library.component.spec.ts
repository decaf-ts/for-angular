import { ElementRef, isSignal, signal } from '@angular/core';
import type { WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Subject, of, throwError } from 'rxjs';

import { AngularEngineKeys, NgxMediaService } from '@decaf-ts/for-angular';
import { HarnessAgentLibrary } from '@decaf-ts/for-angular/harness-ui';
import {
  agentProfileVersion,
  agentProfileView,
  buttonByText,
  createFakeHarnessApi,
  expectNoAxeViolations,
  harnessRoot,
  harnessTestProviders,
  mountHarness,
  normalizeText,
  settleFixture,
} from '../../testing/harness-ui-testing';
import { harnessAgentLibraryTheme } from './theme';

function byTestId<T extends HTMLElement = HTMLElement>(
  fixture: ComponentFixture<HarnessAgentLibrary>,
  testId: string
): T | null {
  return harnessRoot(fixture).querySelector(`[data-testid="${testId}"]`);
}

function expectSlotRendered(fixture: ComponentFixture<HarnessAgentLibrary>, classes: string): void {
  const tokens = classes.split(/\s+/).filter(Boolean);
  const rendered = Array.from(harnessRoot(fixture).querySelectorAll<HTMLElement>('*')).find((candidate) =>
    tokens.every((token) => candidate.classList.contains(token))
  );
  expect(rendered, `theme slot classes: ${classes}`).toBeTruthy();
}

let mediaDark: WritableSignal<boolean>;

function mediaProvider(): { provide: unknown; useValue: unknown } {
  mediaDark = signal(false);
  return {
    provide: NgxMediaService,
    useValue: {
      isDarkModeSignal: mediaDark,
      toggleClass: (host: ElementRef<HTMLElement>, name: string, enabled: boolean) =>
        host.nativeElement.classList.toggle(name, enabled),
    },
  };
}

describe('HarnessAgentLibrary', () => {
  let api: ReturnType<typeof createFakeHarnessApi>;

  beforeEach(() => {
    api = createFakeHarnessApi();
    TestBed.configureTestingModule({
      imports: [HarnessAgentLibrary],
      providers: [...harnessTestProviders(api), provideRouter([]), mediaProvider()],
    });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  function mount(): ComponentFixture<HarnessAgentLibrary> {
    return mountHarness(HarnessAgentLibrary, {});
  }

  it('shows the loading state while agents are in flight', () => {
    const pending = new Subject<never>();
    api.agents.mockReturnValue(pending.asObservable());

    const fixture = mount();
    const section = byTestId(fixture, 'studio-agents-page');

    expect(fixture.componentInstance.loading()).toBe(true);
    expect(section?.getAttribute('aria-busy')).toBe('true');
    expect(api.agents).toHaveBeenCalledTimes(1);
  });

  it('renders the empty state', async () => {
    const fixture = mount();
    const empty = harnessRoot(fixture).querySelector('p[role="status"]') as HTMLElement;

    expect(normalizeText(empty.textContent)).toBe('harness.studio.list.empty');
    expect(empty.getAttribute('role')).toBe('status');

    await expectNoAxeViolations(harnessRoot(fixture));
  });

  it('links to the agentic team-run page', () => {
    const fixture = mount();
    const link = byTestId<HTMLAnchorElement>(fixture, 'studio-team-run-link');

    expect(link).not.toBeNull();
    expect(link!.getAttribute('href')).toBe('/studio/team-run');
    expect(normalizeText(link!.textContent)).toBe('harness.studio.agentic.title');
  });

  it('renders the error state when the list fails', () => {
    api.agents.mockReturnValue(throwError(() => ({ status: 500, error: 'agent store down' })));
    const fixture = mount();
    const alert = harnessRoot(fixture).querySelector('[role="alert"]') as HTMLElement;

    expect(alert.getAttribute('role')).toBe('alert');
    expect(normalizeText(alert.textContent)).toContain('agent store down');
  });

  it('renders the agent cards with model and published revision', () => {
    api.agents.mockReturnValue(
      of([
        agentProfileView({
          id: 'a1',
          name: 'Reviewer',
          model: 'deepseek-chat',
          publishedRevision: 2,
        }),
        agentProfileView({ id: 'a2', name: 'Builder', model: '', publishedRevision: undefined }),
      ])
    );
    const fixture = mount();
    const cards = Array.from(harnessRoot(fixture).querySelectorAll('[data-testid="studio-agent-row"]'));

    expect(cards).toHaveLength(2);
    expect(normalizeText(cards[0].textContent)).toContain('Reviewer');
    expect(normalizeText(cards[0].textContent)).toContain('deepseek-chat · v2');
    expect(normalizeText(cards[1].textContent)).toContain('— · v0');
  });

  it('selects an agent and loads its versions', () => {
    const agent = agentProfileView({ id: 'a1', name: 'Reviewer' });
    api.agents.mockReturnValue(of([agent]));
    api.agentVersions.mockReturnValue(
      of([
        agentProfileVersion({ id: 'a1:v2', agentProfileId: 'a1', revision: 2 }),
        agentProfileVersion({ id: 'a1:v1', agentProfileId: 'a1', revision: 1 }),
      ])
    );
    const fixture = mount();

    byTestId<HTMLButtonElement>(fixture, 'studio-agent-a1')!.click();
    fixture.detectChanges();

    expect(api.agentVersions).toHaveBeenCalledWith('a1');
    expect(fixture.componentInstance.selected()?.id).toBe('a1');
    const versions = harnessRoot(fixture).querySelectorAll('[data-testid^="studio-agent-version-"]');
    expect(versions).toHaveLength(2);
    expect(normalizeText(versions[0].textContent)).toContain('v2');
  });

  it('creates a new agent through the editor save event', async () => {
    const created = agentProfileView({ id: 'a-new', name: 'New agent' });
    api.agents.mockReturnValue(of([]));
    api.createAgent.mockReturnValue(of(created));
    const fixture = mount();
    await settleFixture(fixture);

    fixture.componentInstance.save({
      name: 'New agent',
      persona: 'Help',
      model: 'deepseek-chat',
      tools: ['read'],
    });
    await settleFixture(fixture);

    expect(api.createAgent).toHaveBeenCalledWith({
      name: 'New agent',
      persona: 'Help',
      model: 'deepseek-chat',
      tools: ['read'],
    });
    expect(normalizeText(byTestId(fixture, 'studio-agent-status')?.textContent)).toBe('Saved');
    expect(api.agents).toHaveBeenCalledTimes(2);
  });

  it('updates the selected agent and publishes it', () => {
    const agent = agentProfileView({ id: 'a1', name: 'Reviewer', revision: 1 });
    api.agents.mockReturnValue(of([agent]));
    api.agentVersions.mockReturnValue(of([]));
    api.updateAgent.mockReturnValue(of({ ...agent, revision: 2 }));
    api.publishAgent.mockReturnValue(of(agentProfileVersion({ id: 'a1:v2', agentProfileId: 'a1', revision: 2 })));
    const fixture = mount();
    byTestId<HTMLButtonElement>(fixture, 'studio-agent-a1')!.click();
    fixture.detectChanges();

    fixture.componentInstance.save({
      name: 'Reviewer v2',
      persona: 'Still careful',
      model: 'deepseek-chat',
    });
    fixture.detectChanges();
    expect(api.updateAgent).toHaveBeenCalledWith('a1', {
      name: 'Reviewer v2',
      persona: 'Still careful',
      model: 'deepseek-chat',
    });

    api.agentVersions.mockReturnValue(of([agentProfileVersion({ id: 'a1:v2', agentProfileId: 'a1', revision: 2 })]));
    buttonByText(fixture, 'harness.studio.action.publish')!.click();
    fixture.detectChanges();

    expect(api.publishAgent).toHaveBeenCalledWith('a1');
    expect(normalizeText(byTestId(fixture, 'studio-agent-status')?.textContent)).toBe('Published v2');
    expect(harnessRoot(fixture).querySelectorAll('[data-testid^="studio-agent-version-"]')).toHaveLength(1);
  });

  it('clears the selection when starting a new agent', () => {
    const agent = agentProfileView({ id: 'a1', name: 'Reviewer' });
    api.agents.mockReturnValue(of([agent]));
    const fixture = mount();
    byTestId<HTMLButtonElement>(fixture, 'studio-agent-a1')!.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.selected()).toBeDefined();

    buttonByText(fixture, 'harness.studio.action.new')!.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.selected()).toBeUndefined();
    expect(fixture.componentInstance.versions()).toEqual([]);
  });

  it('declares exactly the thirty theme slots', () => {
    expect(Object.keys(harnessAgentLibraryTheme).sort()).toEqual(
      [
        'root',
        'header',
        'headerActions',
        'title',
        'link',
        'button',
        'alert',
        'status',
        'studio',
        'list',
        'listHead',
        'listTitle',
        'search',
        'group',
        'card',
        'cardActive',
        'avatar',
        'cardBody',
        'cardName',
        'cardRole',
        'cardMeta',
        'cardPublish',
        'cardPublishDraft',
        'empty',
        'listFoot',
        'editor',
        'bench',
        'subtitle',
        'versions',
        'version',
      ].sort()
    );
  });

  it('renders every theme slot through the DOM', () => {
    api.agents.mockReturnValue(
      of([
        agentProfileView({
          id: 'a1',
          name: 'Reviewer',
          description: 'Reviews things',
          model: 'deepseek-chat',
          publishedRevision: 2,
        }),
        agentProfileView({ id: 'a2', name: 'Builder', model: '', publishedRevision: undefined }),
      ])
    );
    api.agentVersions.mockReturnValue(
      of([agentProfileVersion({ id: 'a1:v2', agentProfileId: 'a1', revision: 2 })])
    );
    const fixture = mount();

    const populated = [
      harnessAgentLibraryTheme.root,
      harnessAgentLibraryTheme.header,
      harnessAgentLibraryTheme.headerActions,
      harnessAgentLibraryTheme.title,
      harnessAgentLibraryTheme.link,
      harnessAgentLibraryTheme.button,
      harnessAgentLibraryTheme.studio,
      harnessAgentLibraryTheme.list,
      harnessAgentLibraryTheme.listHead,
      harnessAgentLibraryTheme.listTitle,
      harnessAgentLibraryTheme.search,
      harnessAgentLibraryTheme.group,
      harnessAgentLibraryTheme.card,
      harnessAgentLibraryTheme.cardActive,
      harnessAgentLibraryTheme.avatar,
      harnessAgentLibraryTheme.cardBody,
      harnessAgentLibraryTheme.cardName,
      harnessAgentLibraryTheme.cardRole,
      harnessAgentLibraryTheme.cardMeta,
      harnessAgentLibraryTheme.cardPublish,
      harnessAgentLibraryTheme.cardPublishDraft,
      harnessAgentLibraryTheme.listFoot,
      harnessAgentLibraryTheme.editor,
      harnessAgentLibraryTheme.bench,
      harnessAgentLibraryTheme.subtitle,
      harnessAgentLibraryTheme.versions,
      harnessAgentLibraryTheme.version,
    ];
    for (const classes of populated) expectSlotRendered(fixture, classes);

    fixture.componentInstance.message.set('Saved');
    fixture.componentInstance.error.set('agent store down');
    fixture.detectChanges();

    for (const classes of [harnessAgentLibraryTheme.status, harnessAgentLibraryTheme.alert]) {
      expectSlotRendered(fixture, classes);
    }

    fixture.componentInstance.search.set('no-such-agent');
    fixture.detectChanges();
    expectSlotRendered(fixture, harnessAgentLibraryTheme.empty);
  });

  it('exposes the IDecafComponent surface and joins caller classes on the root slot', () => {
    const fixture = mountHarness(HarnessAgentLibrary, { className: 'caller-class' });
    const component = fixture.componentInstance;
    expect(isSignal(component.className)).toBe(true);
    expect(isSignal(component.uid)).toBe(true);
    expect(isSignal(component.locale)).toBe(true);
    expect(isSignal(component.refreshing)).toBe(true);
    expect(isSignal(component.elementClass)).toBe(true);
    expect(component.uid()).toMatch(/^dcf-harness-agent-library-/);

    const section = byTestId(fixture, 'studio-agents-page');
    expect(section?.classList.contains('caller-class')).toBe(true);
    expect(section?.classList.contains('dcf-harness-agent-library')).toBe(true);
  });

  it('follows the media service dark palette and honours enableDarkMode', () => {
    const fixture = mount();
    const host = harnessRoot(fixture);
    expect(host.classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(false);

    mediaDark.set(true);
    fixture.detectChanges();
    expect(host.classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(true);

    fixture.componentRef.setInput('enableDarkMode', false);
    fixture.detectChanges();
    expect(host.classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(false);
  });
});
