/**
 * @module harness-ui/workspaces/harness-workspaces-page/harness-workspaces-page.component.spec
 * @summary Unit and contract coverage for {@link HarnessWorkspacesPage}: the workspace load and
 * selection, the files tree and preview lifecycle, the activity session rows and archive flow,
 * the create dialog and folder browser, every `theme.ts` slot and session tone through the DOM,
 * the `IDecafComponent` surface, the dark palette reaction and axe.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { ElementRef, isSignal, signal } from '@angular/core';
import type { WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Subject, of, throwError } from 'rxjs';

import { AngularEngineKeys, NgxMediaService } from '@decaf-ts/for-angular';
import { HarnessWorkspacesPage } from '@decaf-ts/for-angular/harness-ui';
import { TerminalSurfaceComponent } from '@decaf-ts/for-angular/terminal';
import type { WorkspaceDirectoryEntry } from '../../api/types';
import {
  createFakeHarnessApi,
  directoryResult,
  expectNoAxeViolations,
  fileText,
  harnessRoot,
  harnessTestProviders,
  mountHarness,
  normalizeText,
  projectView,
  sessionSummary,
  StubTerminalSurfaceComponent,
  workspaceActivity,
  workspaceIndexStatus,
  workspaceView,
} from '../../testing/harness-ui-testing';
import type { WorkspaceSessionStateTone } from './theme';
import { harnessWorkspacesPageTheme } from './theme';

const WORKSPACES = [
  workspaceView({ workspaceId: 'ws-1', title: 'Main workspace' }),
  workspaceView({ workspaceId: 'ws-2', title: 'Scratch workspace' }),
];

const ENTRIES: WorkspaceDirectoryEntry[] = [
  { name: 'src', path: 'src', type: 'directory' },
  { name: 'README.md', path: 'README.md', type: 'file' },
];

/** Compiled library utilities the cascade proof reads (`npm run build:lib-css` output). */
const CORE_CSS = readFileSync(join(process.cwd(), 'src/assets/core.css'), 'utf8');

/**
 * @description Compiled declaration of one Tailwind utility.
 * @summary Mirrors the repository cascade-proof pattern: find the utility selector in the
 * compiled `core.css` and return the requested property value.
 * @param {string} className - Utility class name (`bg-primary-500`).
 * @param {string} property - CSS property to read (`background-color`).
 * @return {string} The compiled value, or an empty string when absent.
 */
function compiledUtilityValue(className: string, property: string): string {
  const selector = `.${className.replaceAll(':', '\\:')}`;
  const start = CORE_CSS.indexOf(selector);
  if (start < 0) throw new Error(`Missing compiled utility ${className} in src/assets/core.css`);
  const end = CORE_CSS.indexOf('}', start);
  return CORE_CSS.slice(start, end + 1).match(new RegExp(`${property}:([^;}]+)`))?.[1] ?? '';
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

function expectSlotRendered(fixture: ComponentFixture<HarnessWorkspacesPage>, classes: string): void {
  const tokens = classes.split(/\s+/).filter(Boolean);
  const rendered = Array.from(harnessRoot(fixture).querySelectorAll<HTMLElement>('*')).find((candidate) =>
    tokens.every((token) => candidate.classList.contains(token))
  );
  expect(rendered, `theme slot classes: ${classes}`).toBeTruthy();
}

function expectClassTokens(element: Element | null, classes: string): void {
  const tokens = classes.split(/\s+/).filter(Boolean);
  expect(element, `theme slot classes: ${classes}`).toBeTruthy();
  for (const token of tokens) {
    expect(element!.classList.contains(token), `missing theme token '${token}'`).toBe(true);
  }
}

describe('HarnessWorkspacesPage', () => {
  let api: ReturnType<typeof createFakeHarnessApi>;

  beforeEach(() => {
    api = createFakeHarnessApi();
    TestBed.configureTestingModule({
      imports: [HarnessWorkspacesPage],
      providers: [...harnessTestProviders(api), mediaProvider()],
    });
    TestBed.overrideComponent(HarnessWorkspacesPage, {
      remove: {
        imports: [TerminalSurfaceComponent],
      },
      add: {
        imports: [StubTerminalSurfaceComponent],
      },
    });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  function mount(inputs: Record<string, unknown> = {}): ComponentFixture<HarnessWorkspacesPage> {
    return mountHarness(HarnessWorkspacesPage, inputs);
  }

  function workspaceButtons(fixture: ComponentFixture<HarnessWorkspacesPage>): HTMLButtonElement[] {
    return WORKSPACES.map((workspace) => byTestId<HTMLButtonElement>(fixture, `workspace-${workspace.workspaceId}`)).filter(
      (button): button is HTMLButtonElement => button !== null
    );
  }

  function entryButtons(fixture: ComponentFixture<HarnessWorkspacesPage>): HTMLButtonElement[] {
    return Array.from(harnessRoot(fixture).querySelectorAll('[data-testid="workspaces-entry"]')) as HTMLButtonElement[];
  }

  it('renders the workspace loading state', () => {
    api.workspaces.mockReturnValue(new Subject<never>().asObservable());

    const fixture = mount();
    const status = harnessRoot(fixture).querySelector('[data-testid="workspaces-list-state"]');

    expect(fixture.componentInstance.loading()).toBe(true);
    expect(normalizeText(status?.textContent)).toBe('harness.workspaces.loading');
  });

  it('renders the empty workspace state', () => {
    api.workspaces.mockReturnValue(of([]));

    const fixture = mount();
    const status = harnessRoot(fixture).querySelector('[data-testid="workspaces-list-state"]');

    expect(normalizeText(status?.textContent)).toBe('harness.workspaces.empty');
    expect(workspaceButtons(fixture)).toHaveLength(0);
  });

  it('renders the workspace error state and retries loading', () => {
    api.workspaces.mockReturnValue(throwError(() => ({ status: 500, error: 'boom' })));

    const fixture = mount();
    const alert = harnessRoot(fixture).querySelector('[data-testid="workspaces-error"]') as HTMLElement;

    expect(alert.getAttribute('role')).toBe('alert');
    expect(normalizeText(alert.textContent)).toContain('boom');

    (alert.querySelector('button') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(api.workspaces).toHaveBeenCalledTimes(2);
  });

  it('auto-selects the first workspace, marks it current and lists its files', () => {
    api.workspaces.mockReturnValue(of(WORKSPACES));
    api.workspaceFiles.mockReturnValue(of(directoryResult({ entries: ENTRIES })));

    const fixture = mount();
    const buttons = workspaceButtons(fixture);

    expect(fixture.componentInstance.activeId()).toBe('ws-1');
    expect(api.workspaceFiles).toHaveBeenCalledWith('ws-1', { path: '.' });
    expect(buttons).toHaveLength(2);
    expect(buttons[0].getAttribute('aria-current')).toBe('true');
    expect(buttons[1].hasAttribute('aria-current')).toBe(false);
    expectClassTokens(buttons[0], harnessWorkspacesPageTheme.workspaceActive);
    expectClassTokens(buttons[1], harnessWorkspacesPageTheme.workspaceItem);
    expect(entryButtons(fixture)).toHaveLength(2);
    expectClassTokens(entryButtons(fixture)[0], harnessWorkspacesPageTheme.entryDirectory);
    expectClassTokens(entryButtons(fixture)[1], harnessWorkspacesPageTheme.entry);
    expect(normalizeText(entryButtons(fixture)[1].textContent)).toContain('README.md');
    expect(harnessRoot(fixture).querySelector('.stub-terminal')?.getAttribute('aria-disabled')).toBe('true');
  });

  it('loads files for a newly selected workspace', () => {
    api.workspaces.mockReturnValue(of(WORKSPACES));
    api.workspaceFiles.mockReturnValue(of(directoryResult({ entries: ENTRIES })));

    const fixture = mount();
    workspaceButtons(fixture)[1].click();
    fixture.detectChanges();

    expect(fixture.componentInstance.activeId()).toBe('ws-2');
    expect(api.workspaceFiles).toHaveBeenLastCalledWith('ws-2', { path: '.' });
    expect(workspaceButtons(fixture)[1].getAttribute('aria-current')).toBe('true');
    expectClassTokens(workspaceButtons(fixture)[1], harnessWorkspacesPageTheme.workspaceActive);
    expectClassTokens(workspaceButtons(fixture)[0], harnessWorkspacesPageTheme.workspaceItem);
  });

  it('renders files loading, empty and error states', () => {
    api.workspaces.mockReturnValue(of([WORKSPACES[0]]));

    const pending = new Subject<never>();
    api.workspaceFiles.mockReturnValue(pending.asObservable());
    const loading = mount();
    expect(
      normalizeText(loading.nativeElement.querySelector('[data-testid="workspaces-files-state"]')?.textContent)
    ).toBe('harness.workspaces.filesLoading');
    loading.destroy();

    api.workspaceFiles.mockReturnValue(of(directoryResult({ entries: [] })));
    const empty = mount();
    expect(
      normalizeText(empty.nativeElement.querySelector('[data-testid="workspaces-files-state"]')?.textContent)
    ).toBe('harness.workspaces.filesEmpty');
    empty.destroy();

    api.workspaceFiles.mockReturnValue(throwError(() => ({ status: 500, error: 'files-boom' })));
    const errored = mount();
    const alert = errored.nativeElement.querySelector('[data-testid="workspaces-files-error"]') as HTMLElement;
    expect(normalizeText(alert.textContent)).toContain('files-boom');
    (alert.querySelector('button') as HTMLButtonElement).click();
    errored.detectChanges();
    expect(api.workspaceFiles).toHaveBeenCalledTimes(4);
  });

  it('navigates into a directory and opens a file into the editor surface', () => {
    api.workspaces.mockReturnValue(of([WORKSPACES[0]]));
    api.workspaceFiles.mockImplementation((_id: string, query: { path?: string }) =>
      of(
        query.path === '.'
          ? directoryResult({ path: '.', entries: ENTRIES })
          : directoryResult({
              path: 'src',
              entries: [{ name: 'app.ts', path: 'src/app.ts', type: 'file' }],
            })
      )
    );
    api.workspaceFile.mockReturnValue(of(fileText({ path: 'src/app.ts', text: 'export const answer = 42;' })));

    const fixture = mount();
    entryButtons(fixture)[0].click();
    fixture.detectChanges();

    expect(fixture.componentInstance.currentPath()).toBe('src');
    expect(entryButtons(fixture)).toHaveLength(1);
    expect(normalizeText(entryButtons(fixture)[0].textContent)).toContain('app.ts');

    entryButtons(fixture)[0].click();
    fixture.detectChanges();

    expect(api.workspaceFile).toHaveBeenCalledWith('ws-1', { path: 'src/app.ts' });
    expect(fixture.componentInstance.fileContent()).toBe('export const answer = 42;');
    expect(
      normalizeText(
        harnessRoot(fixture).querySelector('[data-testid="workspaces-editor-surface"] .harness-file-preview__pre')
          ?.textContent
      )
    ).toBe('export const answer = 42;');
  });

  it('renders the file loading and file error states', () => {
    api.workspaces.mockReturnValue(of([WORKSPACES[0]]));
    api.workspaceFiles.mockReturnValue(of(directoryResult({ entries: ENTRIES })));

    const pending = new Subject<never>();
    api.workspaceFile.mockReturnValue(pending.asObservable());
    const loading = mount();
    (loading.nativeElement.querySelectorAll('[data-testid="workspaces-entry"]')[1] as HTMLButtonElement).click();
    loading.detectChanges();
    expect(
      normalizeText(loading.nativeElement.querySelector('[data-testid="workspaces-editor-state"]')?.textContent)
    ).toBe('harness.workspaces.fileLoading');
    loading.destroy();

    api.workspaceFile.mockReturnValue(throwError(() => ({ status: 500, error: 'file-boom' })));
    const errored = mount();
    const beforeError = api.workspaceFile.mock.calls.length;
    (errored.nativeElement.querySelectorAll('[data-testid="workspaces-entry"]')[1] as HTMLButtonElement).click();
    errored.detectChanges();
    const editorAlert = errored.nativeElement.querySelector(
      '[data-testid="workspaces-editor-error"]'
    ) as HTMLElement;
    expect(normalizeText(editorAlert.textContent)).toContain('file-boom');
    expect(api.workspaceFile).toHaveBeenCalledTimes(beforeError + 1);
    expect(api.workspaceFile).toHaveBeenLastCalledWith('ws-1', {
      path: 'README.md',
    });

    const retry = editorAlert.querySelector('button') as HTMLButtonElement;
    expect(normalizeText(retry.textContent)).toBe('harness.common.retry');
    retry.click();
    errored.detectChanges();

    expect(api.workspaceFile).toHaveBeenCalledTimes(beforeError + 2);
    expect(api.workspaceFile).toHaveBeenLastCalledWith('ws-1', {
      path: 'README.md',
    });
  });

  function byTestId<T extends HTMLElement = HTMLElement>(
    fixture: ComponentFixture<HarnessWorkspacesPage>,
    testId: string
  ): T | null {
    return harnessRoot(fixture).querySelector(`[data-testid="${testId}"]`);
  }

  it('lists the projects assigned to the active workspace through the reverse lookup', () => {
    api.workspaces.mockReturnValue(of([WORKSPACES[0]]));
    api.workspaceFiles.mockReturnValue(of(directoryResult({ entries: ENTRIES })));
    api.workspaceProjects.mockReturnValue(
      of([
        projectView({ id: 'p1', name: 'Alpha', key: 'ALP', workspaceId: 'ws-1' }),
        projectView({ id: 'p2', name: 'Beta', key: 'BET', workspaceId: 'ws-1' }),
      ])
    );

    const fixture = mount();

    expect(api.workspaceProjects).toHaveBeenCalledWith('ws-1');
    expect(byTestId(fixture, 'workspace-resources')).not.toBeNull();
    const alpha = byTestId(fixture, 'workspace-project-p1');
    const beta = byTestId(fixture, 'workspace-project-p2');
    expect(normalizeText(alpha?.textContent)).toContain('Alpha');
    expect(normalizeText(alpha?.textContent)).toContain('ALP');
    expect(normalizeText(beta?.textContent)).toContain('Beta');
    expect(byTestId(fixture, 'workspace-projects-empty')).toBeNull();
  });

  it('renders the assigned-projects loading and empty states', () => {
    api.workspaces.mockReturnValue(of([WORKSPACES[0]]));
    api.workspaceFiles.mockReturnValue(of(directoryResult({ entries: ENTRIES })));
    api.workspaceProjects.mockReturnValue(new Subject<never>().asObservable());

    const loading = mount();
    expect(
      normalizeText(
        loading.nativeElement.querySelector("[data-testid='workspace-resources'] [role='status']")?.textContent
      )
    ).toBe('harness.workspaces.projects.loading');
    loading.destroy();

    api.workspaceProjects.mockReturnValue(of([]));
    const empty = mount();
    expect(normalizeText(byTestId(empty, 'workspace-projects-empty')?.textContent)).toBe(
      'harness.workspaces.projects.empty'
    );
    empty.destroy();
  });

  it('renders the assigned-projects error state and retries the lookup', () => {
    api.workspaces.mockReturnValue(of([WORKSPACES[0]]));
    api.workspaceFiles.mockReturnValue(of(directoryResult({ entries: ENTRIES })));
    api.workspaceProjects.mockReturnValue(throwError(() => ({ status: 500, error: 'projects-boom' })));

    const fixture = mount();
    const alert = fixture.nativeElement.querySelector(
      "[data-testid='workspace-resources'] [role='alert']"
    ) as HTMLElement;

    expect(normalizeText(alert?.textContent)).toContain('projects-boom');

    const callsBefore = api.workspaceProjects.mock.calls.length;
    (alert.querySelector("[data-testid='workspace-projects-retry']") as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(api.workspaceProjects.mock.calls.length).toBeGreaterThan(callsBefore);
  });

  it('reloads the assigned projects when the active workspace changes', () => {
    api.workspaces.mockReturnValue(of(WORKSPACES));
    api.workspaceFiles.mockReturnValue(of(directoryResult({ entries: ENTRIES })));
    api.workspaceProjects.mockReturnValue(of([]));

    const fixture = mount();
    expect(api.workspaceProjects).toHaveBeenCalledWith('ws-1');

    workspaceButtons(fixture)[1].click();
    fixture.detectChanges();

    expect(api.workspaceProjects).toHaveBeenCalledWith('ws-2');
  });

  it('mounts workspace-scoped credential and integration bindings for the active workspace', () => {
    api.workspaces.mockReturnValue(of([WORKSPACES[0]]));
    api.workspaceFiles.mockReturnValue(of(directoryResult({ entries: ENTRIES })));
    api.workspaceProjects.mockReturnValue(of([]));

    const fixture = mount();

    expect(byTestId(fixture, 'credentials-section')).not.toBeNull();
    expect(byTestId(fixture, 'integrations-bindings-section')).not.toBeNull();
    expect(byTestId(fixture, 'credentials-section')?.getAttribute('data-scope-kind')).toBe('workspace');
    expect(byTestId(fixture, 'integrations-bindings-section')?.getAttribute('data-scope-kind')).toBe('workspace');
    expect(api.credentials).toHaveBeenCalledWith({ workspaceId: 'ws-1' });
    expect(api.integrations).toHaveBeenCalledWith({ workspaceId: 'ws-1' });
  });

  it('has no WCAG A/AA axe violations for the loaded workspace screen', async () => {
    api.workspaces.mockReturnValue(of([WORKSPACES[0]]));
    api.workspaceFiles.mockReturnValue(of(directoryResult({ entries: ENTRIES })));

    const fixture = mount();

    await expectNoAxeViolations(harnessRoot(fixture));
  });

  describe('workspace activity', () => {
    const SESSIONS = [
      sessionSummary({
        sessionId: 's-1',
        title: 'Fix login',
        model: 'gpt-x',
        updatedAt: '2026-12-13T10:00:00.000Z',
      }),
      sessionSummary({
        sessionId: 's-2',
        title: 'Refactor',
        updatedAt: '2026-12-13T09:00:00.000Z',
      }),
      sessionSummary({
        sessionId: 's-3',
        title: 'Idle one',
        updatedAt: '2026-12-13T08:00:00.000Z',
      }),
    ];

    function selectRow(fixture: ComponentFixture<HarnessWorkspacesPage>, sessionId: string): void {
      const checkbox = byTestId<HTMLInputElement>(fixture, `workspace-session-${sessionId}`)?.querySelector(
        '[data-testid="workspaces-session-check"]'
      ) as HTMLInputElement;
      checkbox.dispatchEvent(new Event('change'));
      fixture.detectChanges();
    }

    it('renders the active session rows and their state from the descriptor', () => {
      api.workspaces.mockReturnValue(
        of([
          workspaceView({
            workspaceId: 'ws-1',
            title: 'Main workspace',
            sessionIds: ['s-1', 's-2', 's-3'],
            activity: workspaceActivity({
              activeSessions: [
                {
                  sessionId: 's-1',
                  state: 'running',
                  agent: 'Back-End',
                  activity: [{ kind: 'turn', items: [{ id: 't-1' }] }],
                },
                { sessionId: 's-2', state: 'waiting' },
                { sessionId: 's-3', state: 'idle' },
              ],
            }),
          }),
        ])
      );
      api.sessions.mockReturnValue(of(SESSIONS));
      api.workspaceFiles.mockReturnValue(of(directoryResult({ entries: ENTRIES })));

      const fixture = mount();

      expect(byTestId(fixture, 'workspace-activity')).not.toBeNull();
      const rows = Array.from(
        harnessRoot(fixture).querySelectorAll('li[data-testid^="workspace-session-"]')
      ) as HTMLElement[];

      expect(rows).toHaveLength(3);
      expect(rows.map((row) => row.getAttribute('data-state'))).toEqual(['running', 'waiting', 'idle']);
      expect(rows[0].getAttribute('data-testid')).toBe('workspace-session-s-1');
      expect(normalizeText(rows[0].textContent)).toContain('Fix login');
      expect(normalizeText(rows[0].textContent)).toContain('harness.workspaces.activity.state.running');
      expect(normalizeText(rows[0].textContent)).toContain('Back-End');
      expect(normalizeText(rows[0].textContent)).toContain('turn');
      expect(rows[0].querySelector('[data-testid="workspaces-session-check"]')).not.toBeNull();
      expect(byTestId(fixture, 'workspace-archive-selected')).not.toBeNull();
      expect(byTestId(fixture, 'workspace-index-tag')).toBeNull();
    });

    it('falls back to the durable session snapshot when the descriptor is absent', () => {
      api.workspaces.mockReturnValue(
        of([
          workspaceView({
            workspaceId: 'ws-1',
            sessionIds: ['s-1', 's-2'],
          }),
        ])
      );
      api.sessions.mockReturnValue(of(SESSIONS.slice(0, 2)));
      api.workspaceFiles.mockReturnValue(of(directoryResult()));

      const fixture = mount();

      expect(byTestId(fixture, 'workspace-activity')).not.toBeNull();
      const rows = Array.from(
        harnessRoot(fixture).querySelectorAll('li[data-testid^="workspace-session-"]')
      ) as HTMLElement[];

      expect(rows).toHaveLength(2);
      expect(normalizeText(rows[0].textContent)).toContain('Fix login');
      expect(normalizeText(rows[0].textContent)).toContain('harness.workspaces.activity.state.idle');
      expect(byTestId(fixture, 'workspace-index-tag')).toBeNull();
      expect(byTestId(fixture, 'workspace-archived')).toBeNull();
    });

    it('renders the empty activity state when the descriptor names no sessions', () => {
      api.workspaces.mockReturnValue(
        of([
          workspaceView({
            workspaceId: 'ws-1',
            activity: workspaceActivity({
              activeSessions: [],
              index: workspaceIndexStatus({ indexed: 0, pending: 0, indexLimit: 5 }),
            }),
          }),
        ])
      );
      api.workspaceFiles.mockReturnValue(of(directoryResult()));

      const fixture = mount();

      expect(byTestId(fixture, 'workspace-activity')).not.toBeNull();
      expect(normalizeText(byTestId(fixture, 'workspace-activity-empty')?.textContent)).toBe(
        'harness.workspaces.activity.empty'
      );
      expect(harnessRoot(fixture).querySelectorAll('li[data-testid^="workspace-session-"]')).toHaveLength(0);
    });

    it('renders a running bounded-index tag with the in-flight ratio', () => {
      api.workspaces.mockReturnValue(
        of([
          workspaceView({
            workspaceId: 'ws-1',
            activity: workspaceActivity({
              index: workspaceIndexStatus({
                indexConcurrency: 3,
                indexLimit: 25,
                indexed: 7,
                pending: 4,
                inFlight: 2,
              }),
            }),
          }),
        ])
      );
      api.workspaceFiles.mockReturnValue(of(directoryResult()));

      const fixture = mount();

      const tag = byTestId(fixture, 'workspace-index-tag');
      expect(tag).not.toBeNull();
      expect(tag?.getAttribute('data-indexing')).toBe('running');
      expect(normalizeText(tag?.textContent)).toContain('harness.workspaces.activity.indexing');
      expect(normalizeText(tag?.textContent)).toContain('7/25');
      expect(normalizeText(tag?.textContent)).toContain('2/3');
    });

    it('renders a complete bounded-index tag without the in-flight ratio', () => {
      api.workspaces.mockReturnValue(
        of([
          workspaceView({
            workspaceId: 'ws-1',
            activity: workspaceActivity({
              index: workspaceIndexStatus({
                indexLimit: 25,
                indexed: 25,
                pending: 0,
                complete: true,
              }),
            }),
          }),
        ])
      );
      api.workspaceFiles.mockReturnValue(of(directoryResult()));

      const fixture = mount();

      const tag = byTestId(fixture, 'workspace-index-tag');
      expect(tag?.getAttribute('data-indexing')).toBe('complete');
      expect(normalizeText(tag?.textContent)).toContain('harness.workspaces.activity.indexComplete');
      expect(normalizeText(tag?.textContent)).toContain('25/25');
      expect(normalizeText(tag?.textContent)).not.toContain('/3');
    });

    it('seeds the archived list from the descriptor and restores a session', () => {
      api.workspaces.mockReturnValue(
        of([
          workspaceView({
            workspaceId: 'ws-1',
            sessionIds: ['s-1', 's-2'],
            activity: workspaceActivity({ archivedSessionIds: ['s-2'] }),
          }),
        ])
      );
      api.sessions.mockReturnValue(of(SESSIONS.slice(0, 2)));
      api.workspaceFiles.mockReturnValue(of(directoryResult()));
      api.unarchiveWorkspaceSession.mockReturnValue(of({ archivedSessionIds: [] }));

      const fixture = mount();

      expect(byTestId(fixture, 'workspace-archived')).not.toBeNull();
      expect(byTestId(fixture, 'workspace-archived-session-s-2')).not.toBeNull();
      expect(byTestId(fixture, 'workspace-session-s-2')).toBeNull();

      (byTestId<HTMLButtonElement>(fixture, 'workspace-session-restore-s-2') as HTMLButtonElement).click();
      fixture.detectChanges();

      expect(api.unarchiveWorkspaceSession).toHaveBeenCalledWith('s-2');
      expect(byTestId(fixture, 'workspace-archived')).toBeNull();
      expect(byTestId(fixture, 'workspace-session-s-2')).not.toBeNull();
    });

    it('archives one session and moves it into the archived list', () => {
      api.workspaces.mockReturnValue(
        of([
          workspaceView({
            workspaceId: 'ws-1',
            sessionIds: ['s-1', 's-2'],
            activity: workspaceActivity({
              activeSessions: [
                { sessionId: 's-1', state: 'running' },
                { sessionId: 's-2', state: 'idle' },
              ],
            }),
          }),
        ])
      );
      api.sessions.mockReturnValue(of(SESSIONS.slice(0, 2)));
      api.workspaceFiles.mockReturnValue(of(directoryResult()));
      api.archiveWorkspaceSession.mockReturnValue(of({ archivedSessionIds: ['s-1'] }));

      const fixture = mount();

      (byTestId<HTMLButtonElement>(fixture, 'workspace-session-archive-s-1') as HTMLButtonElement).click();
      fixture.detectChanges();

      expect(api.archiveWorkspaceSession).toHaveBeenCalledWith('s-1', {
        stopActivity: false,
      });
      expect(byTestId(fixture, 'workspace-archived-session-s-1')).not.toBeNull();
      expect(byTestId(fixture, 'workspace-session-s-1')).toBeNull();
      expect(normalizeText(harnessRoot(fixture).querySelector('[data-testid="workspaces-archive-notice"]')?.textContent)).toBe(
        'harness.workspaces.activity.archivedNotice'
      );
    });

    it('archives every selected active session', () => {
      api.workspaces.mockReturnValue(
        of([
          workspaceView({
            workspaceId: 'ws-1',
            sessionIds: ['s-1', 's-2'],
            activity: workspaceActivity({
              activeSessions: [
                { sessionId: 's-1', state: 'running' },
                { sessionId: 's-2', state: 'waiting' },
              ],
            }),
          }),
        ])
      );
      api.sessions.mockReturnValue(of(SESSIONS.slice(0, 2)));
      api.workspaceFiles.mockReturnValue(of(directoryResult()));
      api.archiveWorkspaceSession.mockImplementation((sessionId: string) => of({ archivedSessionIds: [sessionId] }));

      const fixture = mount();
      selectRow(fixture, 's-1');
      selectRow(fixture, 's-2');

      const archiveSelected = byTestId<HTMLButtonElement>(fixture, 'workspace-archive-selected') as HTMLButtonElement;
      expect(archiveSelected.disabled).toBe(false);
      expect(normalizeText(archiveSelected.textContent)).toContain('(2)');

      archiveSelected.click();
      fixture.detectChanges();

      expect(api.archiveWorkspaceSession).toHaveBeenCalledTimes(2);
      expect(api.archiveWorkspaceSession).toHaveBeenNthCalledWith(1, 's-1', {
        stopActivity: false,
      });
      expect(api.archiveWorkspaceSession).toHaveBeenNthCalledWith(2, 's-2', {
        stopActivity: false,
      });
      expect(byTestId(fixture, 'workspace-archived-session-s-1')).not.toBeNull();
      expect(byTestId(fixture, 'workspace-archived-session-s-2')).not.toBeNull();
    });

    it('offers the stop-activity retry when an active session refuses a 409', () => {
      api.workspaces.mockReturnValue(
        of([
          workspaceView({
            workspaceId: 'ws-1',
            sessionIds: ['s-1'],
            activity: workspaceActivity({
              activeSessions: [{ sessionId: 's-1', state: 'running' }],
            }),
          }),
        ])
      );
      api.sessions.mockReturnValue(of(SESSIONS.slice(0, 1)));
      api.workspaceFiles.mockReturnValue(of(directoryResult()));
      api.archiveWorkspaceSession
        .mockReturnValueOnce(throwError(() => ({ status: 409, error: 'session is active' })))
        .mockReturnValue(of({ archivedSessionIds: ['s-1'] }));

      const fixture = mount();
      selectRow(fixture, 's-1');
      (byTestId<HTMLButtonElement>(fixture, 'workspace-archive-selected') as HTMLButtonElement).click();
      fixture.detectChanges();

      const alert = byTestId(fixture, 'workspace-activity-error');
      expect(alert?.getAttribute('role')).toBe('alert');
      expect(normalizeText(alert?.textContent)).toContain('session is active');
      const force = byTestId<HTMLButtonElement>(fixture, 'workspace-archive-force');
      expect(force).not.toBeNull();

      (force as HTMLButtonElement).click();
      fixture.detectChanges();

      expect(api.archiveWorkspaceSession).toHaveBeenLastCalledWith('s-1', {
        stopActivity: true,
      });
      expect(byTestId(fixture, 'workspace-archived-session-s-1')).not.toBeNull();
      expect(byTestId(fixture, 'workspace-activity-error')).toBeNull();
    });

    it('shows a plain error without the stop-activity retry for a non-409 failure', () => {
      api.workspaces.mockReturnValue(
        of([
          workspaceView({
            workspaceId: 'ws-1',
            sessionIds: ['s-1'],
            activity: workspaceActivity({
              activeSessions: [{ sessionId: 's-1', state: 'idle' }],
            }),
          }),
        ])
      );
      api.sessions.mockReturnValue(of(SESSIONS.slice(0, 1)));
      api.workspaceFiles.mockReturnValue(of(directoryResult()));
      api.archiveWorkspaceSession.mockReturnValue(throwError(() => ({ status: 500, error: 'boom' })));

      const fixture = mount();
      (byTestId<HTMLButtonElement>(fixture, 'workspace-session-archive-s-1') as HTMLButtonElement).click();
      fixture.detectChanges();

      expect(normalizeText(byTestId(fixture, 'workspace-activity-error')?.textContent)).toContain('boom');
      expect(byTestId(fixture, 'workspace-archive-force')).toBeNull();
    });

    it('does not render the activity section when the workspace has no sessions, descriptor or index', () => {
      api.workspaces.mockReturnValue(
        of([
          workspaceView({
            workspaceId: 'ws-1',
            sessionIds: [],
          }),
        ])
      );
      api.sessions.mockReturnValue(of([]));
      api.workspaceFiles.mockReturnValue(of(directoryResult({ entries: ENTRIES })));

      const fixture = mount();

      expect(byTestId(fixture, 'workspace-activity')).toBeNull();
      expect(byTestId(fixture, 'workspace-index-tag')).toBeNull();
      expect(byTestId(fixture, 'workspace-archived')).toBeNull();
      expect(harnessRoot(fixture).querySelectorAll('li[data-testid^="workspace-session-"]')).toHaveLength(0);
    });

    it('has no WCAG A/AA axe violations for an activity screen', async () => {
      api.workspaces.mockReturnValue(
        of([
          workspaceView({
            workspaceId: 'ws-1',
            sessionIds: ['s-1', 's-2'],
            activity: workspaceActivity({
              activeSessions: [
                { sessionId: 's-1', state: 'running', agent: 'Back-End' },
                { sessionId: 's-2', state: 'waiting' },
              ],
              archivedSessionIds: ['s-3'],
              index: workspaceIndexStatus({
                indexLimit: 10,
                indexed: 4,
                pending: 2,
                inFlight: 1,
              }),
            }),
          }),
        ])
      );
      api.sessions.mockReturnValue(of(SESSIONS));
      api.workspaceFiles.mockReturnValue(of(directoryResult({ entries: ENTRIES })));

      const fixture = mount();

      await expectNoAxeViolations(harnessRoot(fixture));
    });
  });
  const TONES: WorkspaceSessionStateTone[] = ['running', 'waiting', 'idle', 'archived'];
  const SLOTS = [
    'root',
    'header',
    'title',
    'headerActions',
    'notice',
    'button',
    'buttonPrimary',
    'buttonQuiet',
    'overlay',
    'dialog',
    'sectionTitle',
    'hint',
    'field',
    'fieldControl',
    'pathRow',
    'fieldText',
    'browser',
    'browserHeader',
    'browserPath',
    'browserList',
    'browserEntry',
    'browserCreate',
    'dialogActions',
    'state',
    'stateError',
    'empty',
    'resources',
    'projects',
    'projectList',
    'project',
    'projectName',
    'projectKey',
    'activity',
    'activityHeader',
    'indexTag',
    'indexDot',
    'indexDotRunning',
    'sessionList',
    'session',
    'sessionArchived',
    'sessionCheck',
    'sessionTitle',
    'sessionMeta',
    'sessionActions',
    'archived',
    'archivedSummary',
    'filesHeader',
    'path',
    'entries',
    'entry',
    'entryDirectory',
    'entryIcon',
    'workspaceItem',
    'workspaceActive',
    'workspaceTitle',
    'layout',
    'listPane',
    'filesPane',
    'editor',
    'editorSurface',
    'editorSurfaceEmpty',
    'terminal',
  ] as const;

  it('keeps one state class over its base slot in the cascade with core.css loaded', () => {
    api.workspaces.mockReturnValue(of(WORKSPACES));
    api.workspaceFiles.mockReturnValue(of(directoryResult({ entries: ENTRIES })));
    api.workspaceProjects.mockReturnValue(of([]));

    const fixture = mount();
    const active = byTestId(fixture, 'workspace-ws-1');
    const inactive = byTestId(fixture, 'workspace-ws-2');
    for (const state of [
      'bg-primary-50',
      'text-primary-500',
      'border-primary-500',
      'dark:bg-primary-500/[0.12]',
      'dark:text-primary-400',
      'dark:border-primary-400',
    ]) {
      expect(active?.classList.contains(state), `active workspace state class ${state}`).toBe(true);
    }
    for (const reset of [
      'bg-transparent',
      'text-gray-900',
      'border-transparent',
      'dark:bg-transparent',
      'dark:text-white',
      'dark:border-transparent',
    ]) {
      expect(active?.classList.contains(reset), `active workspace must not stack ${reset}`).toBe(false);
      expect(inactive?.classList.contains(reset), `inactive workspace base class ${reset}`).toBe(true);
    }
    for (const state of ['bg-primary-50', 'text-primary-500', 'border-primary-500']) {
      expect(inactive?.classList.contains(state), `inactive workspace must not carry ${state}`).toBe(false);
    }

    const primary = byTestId(fixture, 'new-workspace-open');
    for (const state of [
      'bg-primary-500',
      'text-white',
      'border-primary-600',
      'dark:bg-primary-500',
      'dark:text-white',
      'dark:border-primary-500',
    ]) {
      expect(primary?.classList.contains(state), `primary button state class ${state}`).toBe(true);
    }
    for (const reset of [
      'bg-transparent',
      'text-gray-900',
      'border-gray-200',
      'dark:bg-transparent',
      'dark:border-gray-700',
    ]) {
      expect(primary?.classList.contains(reset), `primary button must not stack ${reset}`).toBe(false);
    }

    fixture.componentInstance.startCreate();
    fixture.detectChanges();
    const quiet = byTestId(fixture, 'new-workspace-cancel');
    expect(quiet?.classList.contains('bg-transparent')).toBe(true);
    expect(quiet?.classList.contains('text-gray-900')).toBe(true);
    expect(quiet?.classList.contains('bg-primary-500')).toBe(false);
    expect(quiet?.classList.contains('text-white')).toBe(false);

    expect(compiledUtilityValue('bg-primary-500', 'background-color')).not.toBe('');
    expect(compiledUtilityValue('bg-primary-50', 'background-color')).not.toBe('');
    expect(compiledUtilityValue('bg-transparent', 'background-color')).not.toBe('');
    expect(compiledUtilityValue('text-white', 'color')).not.toBe('');
    expect(compiledUtilityValue('text-primary-500', 'color')).not.toBe('');
    expect(compiledUtilityValue('border-primary-500', 'border-color')).not.toBe('');
  });

  it('declares the 62 theme slots and the four session state tone keys', () => {
    expect(SLOTS).toHaveLength(62);
    expect(Object.keys(harnessWorkspacesPageTheme).filter((key) => key !== 'sessionStateTone').sort()).toEqual(
      [...SLOTS].sort()
    );
    expect(Object.keys(harnessWorkspacesPageTheme.sessionStateTone).sort()).toEqual([...TONES].sort());
  });

  it('renders every theme slot and session state tone through the rendered DOM', () => {
    const theme = harnessWorkspacesPageTheme;
    api.workspaces.mockReturnValue(
      of([
        workspaceView({
          workspaceId: 'ws-1',
          title: 'Main workspace',
          path: '/work/main',
          sessionIds: ['s-1', 's-2', 's-3', 's-4'],
          activity: workspaceActivity({
            activeSessions: [
              {
                sessionId: 's-1',
                state: 'running',
                agent: 'Back-End',
                updatedAt: '2026-12-13T10:00:00.000Z',
                activity: [{ kind: 'turn', items: [{ id: 't-1' }] }],
              },
              { sessionId: 's-2', state: 'waiting' },
              { sessionId: 's-3', state: 'idle' },
            ],
            archivedSessionIds: ['s-4'],
            index: workspaceIndexStatus({
              indexConcurrency: 3,
              indexLimit: 25,
              indexed: 7,
              pending: 4,
              inFlight: 2,
            }),
          }),
        }),
        workspaceView({ workspaceId: 'ws-2', title: 'Scratch workspace', path: '/work/scratch' }),
      ])
    );
    api.sessions.mockReturnValue(
      of([
        sessionSummary({ sessionId: 's-1', title: 'Fix login' }),
        sessionSummary({ sessionId: 's-2', title: 'Refactor' }),
        sessionSummary({ sessionId: 's-3', title: 'Idle one' }),
        sessionSummary({ sessionId: 's-4', title: 'Archived one' }),
      ])
    );
    api.workspaceFiles.mockReturnValue(of(directoryResult({ entries: ENTRIES })));
    api.workspaceProjects.mockReturnValue(
      of([projectView({ id: 'p1', name: 'Alpha', key: 'ALP', workspaceId: 'ws-1' })])
    );
    api.workspaceFile.mockReturnValue(of(fileText({ path: 'README.md', text: '# Workspace' })));

    const fixture = mount();

    for (const slot of [
      theme.root,
      theme.header,
      theme.title,
      theme.headerActions,
      theme.buttonQuiet,
      theme.empty,
      theme.resources,
      theme.projects,
      theme.projectList,
      theme.project,
      theme.projectName,
      theme.projectKey,
      theme.activity,
      theme.activityHeader,
      theme.indexTag,
      theme.indexDotRunning,
      theme.sessionList,
      theme.session,
      theme.sessionArchived,
      theme.sessionCheck,
      theme.sessionTitle,
      theme.sessionMeta,
      theme.sessionActions,
      theme.archived,
      theme.archivedSummary,
      theme.filesHeader,
      theme.path,
      theme.entries,
      theme.entry,
      theme.entryDirectory,
      theme.entryIcon,
      theme.workspaceItem,
      theme.workspaceActive,
      theme.workspaceTitle,
      theme.layout,
      theme.listPane,
      theme.filesPane,
      theme.editor,
      theme.editorSurfaceEmpty,
      theme.terminal,
    ]) {
      expectSlotRendered(fixture, slot);
    }
    for (const tone of TONES) {
      expectSlotRendered(fixture, theme.sessionStateTone[tone]);
    }

    fixture.componentInstance.startCreate();
    fixture.componentInstance.createNotice.set('Workspace created');
    fixture.componentInstance.createError.set('bad path');
    fixture.componentInstance.browseOpen.set(true);
    fixture.componentInstance.browsePath.set('/work');
    fixture.componentInstance.browseEntries.set([{ name: 'docs', type: 'directory' }]);
    fixture.componentInstance.newFolderName.set('new');
    fixture.detectChanges();

    for (const slot of [
      theme.notice,
      theme.button,
      theme.buttonPrimary,
      theme.overlay,
      theme.dialog,
      theme.sectionTitle,
      theme.hint,
      theme.field,
      theme.fieldControl,
      theme.pathRow,
      theme.fieldText,
      theme.browser,
      theme.browserHeader,
      theme.browserPath,
      theme.browserList,
      theme.browserEntry,
      theme.browserCreate,
      theme.dialogActions,
      theme.state,
      theme.stateError,
    ]) {
      expectSlotRendered(fixture, slot);
    }

    fixture.componentInstance.cancelCreate();
    fixture.componentInstance.openFile('README.md');
    fixture.detectChanges();
    expectSlotRendered(fixture, theme.editorSurface);

    api.workspaces.mockReturnValue(
      of([
        workspaceView({
          workspaceId: 'ws-1',
          activity: workspaceActivity({
            index: workspaceIndexStatus({ indexLimit: 10, indexed: 10, pending: 0, complete: true }),
          }),
        }),
      ])
    );
    api.workspaceFiles.mockReturnValue(of(directoryResult({ entries: ENTRIES })));
    const complete = mount();
    expectSlotRendered(complete, theme.indexDot);
  });

  it('exposes the IDecafComponent surface and joins caller classes on the root slot', () => {
    api.workspaces.mockReturnValue(of([WORKSPACES[0]]));
    api.workspaceFiles.mockReturnValue(of(directoryResult({ entries: ENTRIES })));

    const mounted = mount({ className: 'caller-class' });
    const component = mounted.componentInstance;
    expect(isSignal(component.className)).toBe(true);
    expect(isSignal(component.uid)).toBe(true);
    expect(isSignal(component.locale)).toBe(true);
    expect(isSignal(component.refreshing)).toBe(true);
    expect(isSignal(component.elementClass)).toBe(true);
    expect(component.uid()).toMatch(/^dcf-harness-workspaces-page-/);

    const root = byTestId(mounted, 'workspaces-page');
    expect(root?.classList.contains('caller-class')).toBe(true);
    expect(root?.classList.contains('dcf-harness-workspaces')).toBe(true);
  });

  it('follows the media service dark palette and honours enableDarkMode', () => {
    api.workspaces.mockReturnValue(of([WORKSPACES[0]]));
    api.workspaceFiles.mockReturnValue(of(directoryResult({ entries: ENTRIES })));

    const mounted = mount();
    const host = harnessRoot(mounted);
    expect(host.classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(false);

    mediaDark.set(true);
    mounted.detectChanges();
    expect(host.classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(true);

    mounted.componentRef.setInput('enableDarkMode', false);
    mounted.detectChanges();
    expect(host.classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(false);
  });
});
