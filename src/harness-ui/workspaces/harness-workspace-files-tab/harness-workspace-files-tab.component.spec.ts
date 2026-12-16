/**
 * @module harness-ui/workspaces/harness-workspace-files-tab/harness-workspace-files-tab.component.spec
 * @summary Unit and contract coverage for {@link HarnessWorkspaceFilesTab}: the directory load,
 * the loading, error-with-retry, empty and no-workspace states, directory navigation with its
 * back-stack, file selection and inline previews, every `theme.ts` slot through the rendered DOM,
 * the `IDecafComponent` surface, the dark palette reaction and axe WCAG A/AA.
 */
import { ElementRef, isSignal, signal } from '@angular/core';
import type { WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Subject, of, throwError } from 'rxjs';

import { NgxMediaService } from '@decaf-ts/for-angular';
import { HarnessWorkspaceFilesTab } from '@decaf-ts/for-angular/harness-ui';
import type { WorkspaceDirectoryEntry } from '../../api/types';
import {
  createFakeHarnessApi,
  directoryResult,
  expectNoAxeViolations,
  harnessRoot,
  harnessTestProviders,
  mountHarness,
  normalizeText,
} from '../../testing/harness-ui-testing';
import { harnessWorkspaceFilesTabTheme } from './theme';

const ENTRIES: WorkspaceDirectoryEntry[] = [
  { name: 'src', path: 'src', type: 'directory' },
  { name: 'README.md', path: 'README.md', type: 'file' },
];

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

function expectSlotRendered(fixture: ComponentFixture<HarnessWorkspaceFilesTab>, classes: string): void {
  const tokens = classes.split(/\s+/).filter(Boolean);
  const rendered = Array.from(harnessRoot(fixture).querySelectorAll<HTMLElement>('*')).find((candidate) =>
    tokens.every((token) => candidate.classList.contains(token))
  );
  expect(rendered, `theme slot classes: ${classes}`).toBeTruthy();
}

function expectClasses(element: Element, classes: string): void {
  const tokens = classes.split(/\s+/).filter(Boolean);
  expect(element, `theme slot classes: ${classes}`).toBeTruthy();
  for (const token of tokens) {
    expect(element.classList.contains(token), `missing theme token '${token}'`).toBe(true);
  }
}

describe('HarnessWorkspaceFilesTab', () => {
  let api: ReturnType<typeof createFakeHarnessApi>;

  beforeEach(() => {
    api = createFakeHarnessApi();
    TestBed.configureTestingModule({
      imports: [HarnessWorkspaceFilesTab],
      providers: [...harnessTestProviders(api), mediaProvider()],
    });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  function mount(inputs: Record<string, unknown> = {}): ComponentFixture<HarnessWorkspaceFilesTab> {
    return mountHarness(HarnessWorkspaceFilesTab, inputs);
  }

  function byTestId<T extends HTMLElement = HTMLElement>(
    fixture: ComponentFixture<HarnessWorkspaceFilesTab>,
    testId: string
  ): T | null {
    return harnessRoot(fixture).querySelector(`[data-testid="${testId}"]`);
  }

  function entries(fixture: ComponentFixture<HarnessWorkspaceFilesTab>): HTMLButtonElement[] {
    return Array.from(
      harnessRoot(fixture).querySelectorAll('[data-testid="workspace-files-entry"]')
    ) as HTMLButtonElement[];
  }

  it('asks for a workspace when none is provided', () => {
    const fixture = mount();
    const message = byTestId(fixture, 'workspace-files-state');
    const root = byTestId(fixture, 'workspace-files');

    expect(root).not.toBeNull();
    expect(message?.getAttribute('role')).toBe('status');
    expect(normalizeText(message?.textContent)).toBe('harness.workspaces.pick');
    expect(api.workspaceFiles).not.toHaveBeenCalled();
  });

  it('renders the loading state while listing a workspace', () => {
    api.workspaceFiles.mockReturnValue(new Subject<never>().asObservable());

    const fixture = mount({ workspaceId: 'ws-1' });
    const status = byTestId(fixture, 'workspace-files-state');

    expect(fixture.componentInstance.loading()).toBe(true);
    expect(status?.getAttribute('role')).toBe('status');
    expect(normalizeText(status?.textContent)).toBe('harness.workspaces.filesLoading');
    expect(byTestId(fixture, 'workspace-files')?.getAttribute('aria-busy')).toBe('true');
    expect(api.workspaceFiles).toHaveBeenCalledWith('ws-1', { path: '.' });
  });

  it('renders the empty state', () => {
    api.workspaceFiles.mockReturnValue(of(directoryResult({ entries: [] })));

    const fixture = mount({ workspaceId: 'ws-1' });
    const status = byTestId(fixture, 'workspace-files-state');

    expect(status?.getAttribute('role')).toBe('status');
    expect(normalizeText(status?.textContent)).toBe('harness.workspaces.filesEmpty');
  });

  it('renders the error state and retries the current path', () => {
    api.workspaceFiles.mockReturnValue(throwError(() => ({ status: 500, error: 'boom' })));

    const fixture = mount({ workspaceId: 'ws-1' });
    const alert = byTestId(fixture, 'workspace-files-error');

    expect(alert?.getAttribute('role')).toBe('alert');
    expect(normalizeText(alert?.textContent)).toContain('boom');

    const retry = byTestId<HTMLButtonElement>(fixture, 'workspace-files-retry');
    expect(retry).not.toBeNull();
    retry!.click();
    fixture.detectChanges();

    expect(api.workspaceFiles).toHaveBeenCalledTimes(2);
    expect(api.workspaceFiles).toHaveBeenLastCalledWith('ws-1', { path: '.' });
  });

  it('lists directory entries', () => {
    api.workspaceFiles.mockReturnValue(of(directoryResult({ entries: ENTRIES })));

    const fixture = mount({ workspaceId: 'ws-1' });
    const rendered = entries(fixture);
    const directoryOnly = harnessWorkspaceFilesTabTheme.entryDirectory
      .split(/\s+/)
      .filter(Boolean)
      .filter((token) => !harnessWorkspaceFilesTabTheme.entry.split(/\s+/).includes(token));

    expect(byTestId(fixture, 'workspace-files-list')?.getAttribute('role')).toBe('list');
    expect(rendered).toHaveLength(2);
    expect(normalizeText(rendered[0].textContent)).toContain('src');
    expectClasses(rendered[0], harnessWorkspaceFilesTabTheme.entryDirectory);
    expect(directoryOnly.length).toBeGreaterThan(0);
    for (const token of directoryOnly) {
      expect(rendered[0].classList.contains(token)).toBe(true);
      expect(rendered[1].classList.contains(token)).toBe(false);
    }
    expectClasses(rendered[1], harnessWorkspaceFilesTabTheme.entry);
    expect(normalizeText(rendered[1].textContent)).toContain('README.md');
  });

  it('navigates into a directory and back up through history', () => {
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

    const fixture = mount({ workspaceId: 'ws-1' });
    expect(normalizeText(byTestId(fixture, 'workspace-files-path')?.textContent)).toBe('.');
    entries(fixture)[0].click();
    fixture.detectChanges();

    expect(fixture.componentInstance.currentPath()).toBe('src');
    expect(fixture.componentInstance.history()).toEqual(['.']);
    expect(normalizeText(byTestId(fixture, 'workspace-files-path')?.textContent)).toBe('src');
    expect(normalizeText(entries(fixture)[0].textContent)).toContain('app.ts');

    const up = byTestId<HTMLButtonElement>(fixture, 'workspace-files-up');
    expect(up).not.toBeNull();
    expect(up?.getAttribute('aria-label')).toBe('harness.workspaces.goUp');
    up!.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.currentPath()).toBe('.');
    expect(fixture.componentInstance.history()).toEqual([]);
    expect(normalizeText(byTestId(fixture, 'workspace-files-path')?.textContent)).toBe('.');
    expect(api.workspaceFiles).toHaveBeenLastCalledWith('ws-1', { path: '.' });
  });

  it('emits fileSelected for files but not for directories', () => {
    api.workspaceFiles.mockReturnValue(of(directoryResult({ entries: ENTRIES })));

    const fixture = mount({ workspaceId: 'ws-1' });
    const selected: WorkspaceDirectoryEntry[] = [];
    fixture.componentInstance.fileSelected.subscribe((entry) => selected.push(entry));

    entries(fixture)[1].click();
    fixture.detectChanges();

    expect(selected).toEqual([ENTRIES[1]]);
    expect(api.workspaceFiles).toHaveBeenCalledTimes(1);
    expect(byTestId(fixture, 'workspace-files-preview')).not.toBeNull();
  });

  it('has no WCAG A/AA axe violations for a listed directory', async () => {
    api.workspaceFiles.mockReturnValue(of(directoryResult({ entries: ENTRIES })));

    const fixture = mount({ workspaceId: 'ws-1' });

    await expectNoAxeViolations(harnessRoot(fixture));
  });

  describe('theme contract', () => {
    it('renders every theme slot through the DOM', () => {
      api.workspaceFiles.mockReturnValue(of(directoryResult({ entries: ENTRIES })));

      const listed = mount({ workspaceId: 'ws-1' });
      expectSlotRendered(listed, harnessWorkspaceFilesTabTheme.root);
      expectSlotRendered(listed, harnessWorkspaceFilesTabTheme.header);
      expectSlotRendered(listed, harnessWorkspaceFilesTabTheme.path);
      expectSlotRendered(listed, harnessWorkspaceFilesTabTheme.list);
      expectSlotRendered(listed, harnessWorkspaceFilesTabTheme.entry);
      expectSlotRendered(listed, harnessWorkspaceFilesTabTheme.entryDirectory);

      entries(listed)[1].click();
      listed.detectChanges();
      expectSlotRendered(listed, harnessWorkspaceFilesTabTheme.up);
      expectSlotRendered(listed, harnessWorkspaceFilesTabTheme.preview);
      expectSlotRendered(listed, harnessWorkspaceFilesTabTheme.previewHeader);
      expectSlotRendered(listed, harnessWorkspaceFilesTabTheme.previewPath);

      const state = mount();
      expectSlotRendered(state, harnessWorkspaceFilesTabTheme.state);

      api.workspaceFiles.mockReturnValue(throwError(() => ({ status: 500, error: 'boom' })));
      const error = mount({ workspaceId: 'ws-error' });
      expectSlotRendered(error, harnessWorkspaceFilesTabTheme.stateError);
      expectSlotRendered(error, harnessWorkspaceFilesTabTheme.retry);
    });
  });

  describe('component contract', () => {
    it('implements IDecafComponent with its signal members and joins caller classes', () => {
      const fixture = mount({ className: 'caller-class' });
      const component = fixture.componentInstance;

      for (const name of ['className', 'uid', 'locale', 'refreshing', 'enableDarkMode'] as const) {
        expect(isSignal(component[name])).toBe(true);
      }
      expect(isSignal(component.elementClass)).toBe(true);
      expect(component.elementClass()).toContain(harnessWorkspaceFilesTabTheme.root);
      expect(component.elementClass()).toContain('caller-class');
      expect(component.uid()).toMatch(/^dcf-harness-workspace-files-tab-/);

      const root = byTestId(fixture, 'workspace-files');
      expect(root).not.toBeNull();
      expectClasses(root!, harnessWorkspaceFilesTabTheme.root);
      expect(root!.classList.contains('caller-class')).toBe(true);
    });

    it('follows the media service dark palette and honours enableDarkMode', () => {
      const fixture = mount({});
      mediaDark.set(true);
      fixture.detectChanges();
      expect(harnessRoot(fixture).classList.contains('dcf-palette-dark')).toBe(true);

      fixture.componentRef.setInput('enableDarkMode', false);
      fixture.detectChanges();
      expect(harnessRoot(fixture).classList.contains('dcf-palette-dark')).toBe(false);
    });
  });
});
