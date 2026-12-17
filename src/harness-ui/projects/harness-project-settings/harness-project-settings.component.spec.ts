/**
 * @module harness-ui/projects/harness-project-settings/harness-project-settings.component.spec
 * @summary Unit and contract coverage for {@link HarnessProjectSettings}: the
 * loading/empty/error states, the read-only summary and its refresh, the single
 * edit panel (prefill, reset, focus restore), the save pipeline, the workspace
 * confirmation state machine, every `theme.ts` slot through the DOM, the
 * `IDecafComponent` surface, the dark palette reaction and WCAG A/AA.
 */
import { ElementRef, isSignal, signal } from '@angular/core';
import type { WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Subject, of, throwError } from 'rxjs';

import { AngularEngineKeys, NgxMediaService } from '@decaf-ts/for-angular';
import { HarnessProjectSettings } from '@decaf-ts/for-angular/harness-ui';
import {
  buttonByText,
  createFakeHarnessApi,
  expectNoAxeViolations,
  harnessRoot,
  harnessTestProviders,
  mountHarness,
  normalizeText,
  projectView,
  workspaceView,
} from '../../testing/harness-ui-testing';
import { harnessProjectSettingsTheme } from './theme';

const PROJECTS = [
  projectView({
    id: 'p1',
    name: 'Alpha',
    key: 'ALP',
    description: 'First project',
    defaultBranch: 'main',
    workspaceId: 'ws-1',
    visibility: 'private',
  }),
  projectView({
    id: 'p2',
    name: 'Beta',
    key: 'BET',
    description: 'Second project',
    visibility: 'public',
  }),
];

const WORKSPACES = [
  workspaceView({ workspaceId: 'ws-1', title: 'Main workspace', path: '/main' }),
  workspaceView({ workspaceId: 'ws-2', title: 'Scratch workspace', path: '/scratch' }),
  workspaceView({ workspaceId: 'ws-3', title: 'Other workspace', path: '/other' }),
];

function expectSlotRendered(fixture: ComponentFixture<HarnessProjectSettings>, classes: string): void {
  const tokens = classes.split(/\s+/).filter(Boolean);
  const rendered = Array.from(harnessRoot(fixture).querySelectorAll<HTMLElement>('*')).find((candidate) =>
    tokens.every((token) => candidate.classList.contains(token))
  );
  expect(rendered, `theme slot classes: ${classes}`).toBeTruthy();
}

let mediaDark: WritableSignal<boolean>;

/** Media-service stub: records the dark signal and toggles the class on the host. */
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

async function tick(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 0));
}

describe('HarnessProjectSettings', () => {
  let api: ReturnType<typeof createFakeHarnessApi>;

  beforeEach(() => {
    api = createFakeHarnessApi();
    TestBed.configureTestingModule({
      imports: [HarnessProjectSettings],
      providers: [...harnessTestProviders(api), mediaProvider()],
    });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  function mount(): ComponentFixture<HarnessProjectSettings> {
    return mountHarness(HarnessProjectSettings, {});
  }

  function byTestId<T extends Element = HTMLElement>(
    fixture: ComponentFixture<HarnessProjectSettings>,
    testId: string
  ): T | null {
    return harnessRoot(fixture).querySelector(`[data-testid="${testId}"]`);
  }

  function editForm(fixture: ComponentFixture<HarnessProjectSettings>): HTMLFormElement {
    return byTestId<HTMLFormElement>(fixture, 'settings-edit-panel') as HTMLFormElement;
  }

  function editButton(fixture: ComponentFixture<HarnessProjectSettings>): HTMLButtonElement {
    return byTestId<HTMLButtonElement>(fixture, 'settings-edit') as HTMLButtonElement;
  }

  function facts(fixture: ComponentFixture<HarnessProjectSettings>): Map<string, string> {
    const result = new Map<string, string>();
    for (const fact of Array.from(
      harnessRoot(fixture).querySelectorAll('[data-testid^="settings-fact-"]')
    )) {
      result.set(
        normalizeText(fact.querySelector('dt')?.textContent),
        normalizeText(fact.querySelector('dd')?.textContent)
      );
    }
    return result;
  }

  it('renders the loading state while projects load', () => {
    api.projects.mockReturnValue(new Subject<never>().asObservable());

    const fixture = mount();
    const root = harnessRoot(fixture);
    const status = root.querySelector("[role='status']");

    expect(fixture.componentInstance.loading()).toBe(true);
    expect(normalizeText(status?.textContent)).toBe('harness.projects.loading');
    expect(byTestId(fixture, 'settings-error')).toBeNull();
    expect(byTestId(fixture, 'settings-facts')).toBeNull();
    expect(normalizeText(root.textContent)).not.toContain('harness.projects.empty');
  });

  it('renders the empty state when no projects exist', () => {
    api.projects.mockReturnValue(of([]));

    const fixture = mount();
    const root = harnessRoot(fixture);
    const empty = byTestId(fixture, 'settings-empty');

    expect(normalizeText(empty?.textContent)).toBe('harness.projects.empty');
    expect(byTestId(fixture, 'settings-facts')).toBeNull();
    expect(root.querySelector('#dcf-settings-project')).toBeNull();
    expect(editForm(fixture)).toBeNull();
  });

  it('renders the error state only when loading projects fails', () => {
    api.projects.mockReturnValue(throwError(() => ({ status: 500, error: 'boom' })));

    const fixture = mount();
    const root = harnessRoot(fixture);
    const alert = byTestId(fixture, 'settings-error');

    expect(alert?.getAttribute('role')).toBe('alert');
    expect(normalizeText(alert?.textContent)).toBe('boom');
    expect(byTestId(fixture, 'settings-facts')).toBeNull();
    expect(byTestId(fixture, 'settings-empty')).toBeNull();
    expect(normalizeText(root.textContent)).not.toContain('harness.projects.loading');
  });

  it('shows a read-only summary on load with the edit panel collapsed', () => {
    api.projects.mockReturnValue(of(PROJECTS));

    const fixture = mount();
    const root = harnessRoot(fixture);
    const select = root.querySelector('#dcf-settings-project') as HTMLSelectElement;

    expect(fixture.componentInstance.selectedId()).toBe('p1');
    expect(select.value).toBe('p1');
    expect(Array.from(select.options).map((option) => option.value)).toEqual(['p1', 'p2']);

    const summary = facts(fixture);
    expect(summary.get('harness.projects.field.workspace')).toBe('ws-1');
    expect(summary.get('harness.projects.field.branch')).toBe('main');
    expect(summary.get('harness.projects.field.visibility')).toBe('harness.projects.visibility.private');
    expect(summary.get('harness.projects.field.description')).toBe('First project');

    // SAA-3295 shipped an on-demand collapsible edit panel: the form stays in
    // the DOM for form-state continuity but is hidden until Edit is clicked.
    expect(editForm(fixture)).not.toBeNull();
    expect(editForm(fixture).hidden).toBe(true);
    expect(root.querySelector("[role='dialog']")).toBeNull();

    const trigger = editButton(fixture);
    expect(normalizeText(trigger.textContent)).toBe('harness.common.edit');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(trigger.getAttribute('aria-controls')).toBe(editForm(fixture).id);
    expect(editForm(fixture).id).toBe('dcf-settings-edit-panel');
  });

  it('updates the summary when the selected project changes', () => {
    api.projects.mockReturnValue(of(PROJECTS));

    const fixture = mount();
    const select = harnessRoot(fixture).querySelector('#dcf-settings-project') as HTMLSelectElement;
    select.value = 'p2';
    select.dispatchEvent(new Event('change', { bubbles: true }));
    fixture.detectChanges();

    expect(fixture.componentInstance.selectedId()).toBe('p2');

    const summary = facts(fixture);
    expect(summary.get('harness.projects.field.workspace')).toBe('harness.projects.card.noWorkspace');
    expect(summary.get('harness.projects.field.branch')).toBe('harness.projects.card.noBranch');
    expect(summary.get('harness.projects.field.visibility')).toBe('harness.projects.visibility.public');
    expect(summary.get('harness.projects.field.description')).toBe('Second project');
  });

  it('reveals the single edit panel on demand with the project fields and a tall description', async () => {
    api.projects.mockReturnValue(of(PROJECTS));

    const fixture = mount();
    const root = harnessRoot(fixture);
    const trigger = editButton(fixture);

    trigger.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.editing()).toBe(true);
    expect(editForm(fixture).hidden).toBe(false);
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(normalizeText(trigger.textContent)).toBe('harness.common.cancel');

    const description = root.querySelector('#dcf-settings-description') as HTMLTextAreaElement;
    expect(description).not.toBeNull();
    expect(description.value).toBe('First project');
    expect((root.querySelector('#dcf-settings-branch') as HTMLInputElement).value).toBe('main');
    expect((root.querySelector('#settings-workspace') as HTMLInputElement).value).toBe('ws-1');
    expect((root.querySelector('#dcf-settings-visibility') as HTMLSelectElement).value).toBe('private');

    // The textarea height lives in the `fieldTextarea` slot and must render.
    for (const token of harnessProjectSettingsTheme.fieldTextarea.split(/\s+/).filter(Boolean)) {
      expect(description.classList.contains(token), `fieldTextarea token ${token}`).toBe(true);
    }

    await tick();
    expect(document.activeElement).toBe(description);
  });

  it('prefills and refreshes the edit panel when the selected project changes', async () => {
    api.projects.mockReturnValue(of(PROJECTS));

    const fixture = mount();
    const root = harnessRoot(fixture);

    editButton(fixture).click();
    fixture.detectChanges();

    expect((root.querySelector('#dcf-settings-description') as HTMLTextAreaElement).value).toBe('First project');

    const select = root.querySelector('#dcf-settings-project') as HTMLSelectElement;
    select.value = 'p2';
    select.dispatchEvent(new Event('change', { bubbles: true }));
    fixture.detectChanges();

    expect((root.querySelector('#dcf-settings-description') as HTMLTextAreaElement).value).toBe('Second project');
    expect((root.querySelector('#dcf-settings-branch') as HTMLInputElement).value).toBe('');
    expect((root.querySelector('#dcf-settings-visibility') as HTMLSelectElement).value).toBe('public');
  });

  it('saves settings through updateProject, announces success, and collapses the panel', () => {
    api.projects.mockReturnValue(of(PROJECTS));
    api.updateProject.mockReturnValue(
      of(
        projectView({
          id: 'p1',
          name: 'Alpha',
          key: 'ALP',
          description: 'Updated',
          visibility: 'team',
        })
      )
    );

    const fixture = mount();
    editButton(fixture).click();
    fixture.detectChanges();

    fixture.componentInstance.form.patchValue({ description: 'Updated' });
    fixture.detectChanges();

    editForm(fixture).dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    fixture.detectChanges();

    expect(api.updateProject).toHaveBeenCalledWith('p1', expect.objectContaining({ description: 'Updated' }));
    expect(fixture.componentInstance.saved()).toBe(true);
    expect(normalizeText(byTestId(fixture, 'settings-saved')?.textContent)).toBe('harness.common.saved');
    expect(fixture.componentInstance.editing()).toBe(false);
    expect(editForm(fixture).hidden).toBe(true);
    expect(facts(fixture).get('harness.projects.field.description')).toBe('Updated');
  });

  it('disables the save button while saving', () => {
    api.projects.mockReturnValue(of(PROJECTS));
    api.updateProject.mockReturnValue(new Subject<never>().asObservable());

    const fixture = mount();
    editButton(fixture).click();
    fixture.detectChanges();

    editForm(fixture).dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    fixture.detectChanges();

    expect(fixture.componentInstance.saving()).toBe(true);
    expect((harnessRoot(fixture).querySelector("button[type='submit']") as HTMLButtonElement).disabled).toBe(true);
  });

  it('collapses the panel on cancel and returns focus to the Edit trigger', async () => {
    api.projects.mockReturnValue(of(PROJECTS));

    const fixture = mount();
    const trigger = editButton(fixture);

    trigger.click();
    fixture.detectChanges();
    expect(editForm(fixture).hidden).toBe(false);

    buttonByText(fixture, 'harness.common.cancel')?.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.editing()).toBe(false);
    expect(editForm(fixture).hidden).toBe(true);

    await tick();
    expect(document.activeElement).toBe(trigger);
  });

  function workspaceSelect(fixture: ComponentFixture<HarnessProjectSettings>): HTMLSelectElement {
    return harnessRoot(fixture).querySelector('#settings-workspace') as HTMLSelectElement;
  }

  function workspaceSearch(fixture: ComponentFixture<HarnessProjectSettings>): HTMLInputElement {
    return harnessRoot(fixture).querySelector("[data-testid='settings-workspace-picker-search']") as HTMLInputElement;
  }

  function selectWorkspace(fixture: ComponentFixture<HarnessProjectSettings>, workspaceId: string): void {
    const select = workspaceSelect(fixture);
    select.value = workspaceId;
    select.dispatchEvent(new Event('change', { bubbles: true }));
    fixture.detectChanges();
  }

  function confirmButton(fixture: ComponentFixture<HarnessProjectSettings>): HTMLButtonElement {
    return byTestId<HTMLButtonElement>(fixture, 'settings-workspace-confirm-button') as HTMLButtonElement;
  }

  function submit(fixture: ComponentFixture<HarnessProjectSettings>): void {
    editForm(fixture).dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    fixture.detectChanges();
  }

  it('assigns a workspace to a project that had none through the P9-N endpoint', () => {
    api.projects.mockReturnValue(of([projectView({ id: 'p1', name: 'Alpha', key: 'ALP' })]));
    api.workspaces.mockReturnValue(of(WORKSPACES));
    api.updateProject.mockReturnValue(of(projectView({ id: 'p1', name: 'Alpha', key: 'ALP' })));
    api.assignProjectWorkspace.mockReturnValue(
      of(projectView({ id: 'p1', name: 'Alpha', key: 'ALP', workspaceId: 'ws-1' }))
    );

    const fixture = mount();
    editButton(fixture).click();
    fixture.detectChanges();

    expect(workspaceSelect(fixture).value).toBe('');
    selectWorkspace(fixture, 'ws-1');
    submit(fixture);

    expect(api.updateProject).toHaveBeenCalledWith('p1', expect.objectContaining({ visibility: 'team' }));
    expect(api.updateProject.mock.calls[0][1]).not.toHaveProperty('workspaceId');
    expect(api.assignProjectWorkspace).toHaveBeenCalledWith('p1', 'ws-1', false);
    expect(api.clearProjectWorkspace).not.toHaveBeenCalled();
    expect(facts(fixture).get('harness.projects.field.workspace')).toBe('ws-1');
  });

  it('asks for confirmation before moving a project to another workspace and passes reassign:true', () => {
    api.projects.mockReturnValue(of(PROJECTS));
    api.workspaces.mockReturnValue(of(WORKSPACES));
    api.updateProject.mockReturnValue(of(projectView({ id: 'p1', name: 'Alpha', key: 'ALP' })));
    api.assignProjectWorkspace.mockReturnValue(
      of(projectView({ id: 'p1', name: 'Alpha', key: 'ALP', workspaceId: 'ws-2' }))
    );

    const fixture = mount();
    editButton(fixture).click();
    fixture.detectChanges();

    selectWorkspace(fixture, 'ws-2');
    submit(fixture);

    expect(fixture.componentInstance.pendingWorkspaceChange()).toEqual({
      from: 'ws-1',
      to: 'ws-2',
    });
    expect(api.updateProject).not.toHaveBeenCalled();
    expect(api.assignProjectWorkspace).not.toHaveBeenCalled();
    expect(normalizeText(byTestId(fixture, 'settings-workspace-confirm')?.textContent)).toContain(
      'harness.projects.workspace.reassignConfirm'
    );

    confirmButton(fixture).click();
    fixture.detectChanges();

    expect(api.assignProjectWorkspace).toHaveBeenCalledWith('p1', 'ws-2', true);
    expect(fixture.componentInstance.pendingWorkspaceChange()).toBeNull();
    expect(facts(fixture).get('harness.projects.field.workspace')).toBe('ws-2');
  });

  it('asks for confirmation before unassigning a project workspace and clears it', () => {
    api.projects.mockReturnValue(of(PROJECTS));
    api.workspaces.mockReturnValue(of(WORKSPACES));
    api.updateProject.mockReturnValue(of(projectView({ id: 'p1', name: 'Alpha', key: 'ALP' })));
    api.clearProjectWorkspace.mockReturnValue(of(projectView({ id: 'p1', name: 'Alpha', key: 'ALP' })));

    const fixture = mount();
    editButton(fixture).click();
    fixture.detectChanges();

    selectWorkspace(fixture, '');
    submit(fixture);

    expect(fixture.componentInstance.pendingWorkspaceChange()).toEqual({
      from: 'ws-1',
      to: '',
    });
    expect(normalizeText(byTestId(fixture, 'settings-workspace-confirm')?.textContent)).toContain(
      'harness.projects.workspace.unassignConfirm'
    );
    expect(api.clearProjectWorkspace).not.toHaveBeenCalled();

    confirmButton(fixture).click();
    fixture.detectChanges();

    expect(api.clearProjectWorkspace).toHaveBeenCalledWith('p1');
    expect(api.assignProjectWorkspace).not.toHaveBeenCalled();
    expect(facts(fixture).get('harness.projects.field.workspace')).toBe('harness.projects.card.noWorkspace');
  });

  it('freezes the picker while the reassign confirmation is pending and restores it on Cancel', () => {
    api.projects.mockReturnValue(of(PROJECTS));
    api.workspaces.mockReturnValue(of(WORKSPACES));
    api.updateProject.mockReturnValue(of(projectView({ id: 'p1', name: 'Alpha', key: 'ALP' })));
    api.assignProjectWorkspace.mockReturnValue(
      of(projectView({ id: 'p1', name: 'Alpha', key: 'ALP', workspaceId: 'ws-2' }))
    );

    const fixture = mount();
    editButton(fixture).click();
    fixture.detectChanges();

    selectWorkspace(fixture, 'ws-2');
    submit(fixture);

    // Pending confirmation: both the picker select and its search field are
    // frozen so the user cannot change the target behind the dialog's back.
    expect(fixture.componentInstance.pendingWorkspaceChange()).toEqual({
      from: 'ws-1',
      to: 'ws-2',
    });
    expect(workspaceSelect(fixture).disabled).toBe(true);
    expect(workspaceSearch(fixture).disabled).toBe(true);
    expect(api.assignProjectWorkspace).not.toHaveBeenCalled();

    byTestId<HTMLButtonElement>(fixture, 'settings-workspace-confirm-cancel')!.click();
    fixture.detectChanges();

    // Cancel restores the stored workspace (ws-1) and unlocks the picker.
    expect(fixture.componentInstance.pendingWorkspaceChange()).toBeNull();
    expect(workspaceSelect(fixture).value).toBe('ws-1');
    expect(workspaceSelect(fixture).disabled).toBe(false);
    expect(workspaceSearch(fixture).disabled).toBe(false);
    expect(api.updateProject).not.toHaveBeenCalled();
    expect(api.assignProjectWorkspace).not.toHaveBeenCalled();
    expect(api.clearProjectWorkspace).not.toHaveBeenCalled();
    expect(facts(fixture).get('harness.projects.field.workspace')).toBe('ws-1');
  });

  it('applies the confirmed target, never a workspace forced into the frozen picker while pending', () => {
    api.projects.mockReturnValue(of(PROJECTS));
    api.workspaces.mockReturnValue(of(WORKSPACES));
    api.updateProject.mockReturnValue(of(projectView({ id: 'p1', name: 'Alpha', key: 'ALP' })));
    api.assignProjectWorkspace.mockReturnValue(
      of(projectView({ id: 'p1', name: 'Alpha', key: 'ALP', workspaceId: 'ws-2' }))
    );

    const fixture = mount();
    editButton(fixture).click();
    fixture.detectChanges();

    // W1 (stored) -> W2 (chosen), which opens the pending confirmation naming W2.
    selectWorkspace(fixture, 'ws-2');
    submit(fixture);

    expect(fixture.componentInstance.pendingWorkspaceChange()).toEqual({
      from: 'ws-1',
      to: 'ws-2',
    });
    expect(workspaceSelect(fixture).disabled).toBe(true);
    expect(workspaceSearch(fixture).disabled).toBe(true);

    // Force W3 through the (frozen) picker while the dialog is open. Even if the
    // disabled form control accepts the programmatic change, Confirm must apply
    // the target the dialog named (W2).
    selectWorkspace(fixture, 'ws-3');
    expect(fixture.componentInstance.form.getRawValue().workspaceId).toBe('ws-3');

    confirmButton(fixture).click();
    fixture.detectChanges();

    expect(api.assignProjectWorkspace).toHaveBeenCalledTimes(1);
    expect(api.assignProjectWorkspace).toHaveBeenCalledWith('p1', 'ws-2', true);
    expect(api.assignProjectWorkspace).not.toHaveBeenCalledWith('p1', 'ws-3', expect.anything());
    expect(fixture.componentInstance.pendingWorkspaceChange()).toBeNull();
    expect(workspaceSelect(fixture).disabled).toBe(false);
    expect(workspaceSearch(fixture).disabled).toBe(false);
    expect(facts(fixture).get('harness.projects.field.workspace')).toBe('ws-2');
  });

  it('renders the fact labels with the AA secondary text pairing from the factTerm slot', () => {
    api.projects.mockReturnValue(of(PROJECTS));

    const fixture = mount();
    const label = harnessRoot(fixture).querySelector(
      '[data-testid^="settings-fact-"] dt'
    ) as HTMLElement | null;

    expect(label).not.toBeNull();
    for (const token of harnessProjectSettingsTheme.factTerm.split(/\s+/).filter(Boolean)) {
      expect(label!.classList.contains(token), `factTerm token ${token}`).toBe(true);
    }
    expect(harnessProjectSettingsTheme.factTerm).toContain('text-gray-500');
    expect(harnessProjectSettingsTheme.factTerm).toContain('dark:text-gray-400');
  });

  it('has no WCAG A/AA axe violations for the read-only summary', async () => {
    api.projects.mockReturnValue(of(PROJECTS));

    const fixture = mount();

    await expectNoAxeViolations(harnessRoot(fixture));
  });

  it('has no WCAG A/AA axe violations for the open edit panel', async () => {
    api.projects.mockReturnValue(of(PROJECTS));

    const fixture = mount();
    editButton(fixture).click();
    fixture.detectChanges();

    await expectNoAxeViolations(harnessRoot(fixture));
  });

  it('declares exactly the twenty-two theme slots', () => {
    expect(Object.keys(harnessProjectSettingsTheme).sort()).toEqual(
      [
        'actions',
        'actionsForm',
        'button',
        'buttonGhost',
        'confirm',
        'confirmText',
        'empty',
        'error',
        'fact',
        'factTerm',
        'factValue',
        'facts',
        'factWide',
        'field',
        'fieldControl',
        'fieldTextarea',
        'form',
        'pill',
        'root',
        'saved',
        'summary',
        'title',
      ].sort()
    );
  });

  it('renders every theme slot through the DOM from the theme constant', () => {
    api.projects.mockReturnValue(of(PROJECTS));
    api.workspaces.mockReturnValue(of(WORKSPACES));
    api.updateProject.mockReturnValue(of(projectView({ id: 'p1', name: 'Alpha', key: 'ALP' })));
    api.assignProjectWorkspace.mockReturnValue(
      of(projectView({ id: 'p1', name: 'Alpha', key: 'ALP', workspaceId: 'ws-2' }))
    );

    const populated = mount();
    for (const classes of [
      harnessProjectSettingsTheme.root,
      harnessProjectSettingsTheme.title,
      harnessProjectSettingsTheme.summary,
      harnessProjectSettingsTheme.facts,
      harnessProjectSettingsTheme.fact,
      harnessProjectSettingsTheme.factWide,
      harnessProjectSettingsTheme.factTerm,
      harnessProjectSettingsTheme.factValue,
      harnessProjectSettingsTheme.pill,
      harnessProjectSettingsTheme.actions,
      harnessProjectSettingsTheme.button,
    ]) {
      expectSlotRendered(populated, classes);
    }

    editButton(populated).click();
    populated.detectChanges();
    for (const classes of [
      harnessProjectSettingsTheme.form,
      harnessProjectSettingsTheme.field,
      harnessProjectSettingsTheme.fieldControl,
      harnessProjectSettingsTheme.fieldTextarea,
      harnessProjectSettingsTheme.actionsForm,
    ]) {
      expectSlotRendered(populated, classes);
    }

    selectWorkspace(populated, 'ws-2');
    submit(populated);
    for (const classes of [
      harnessProjectSettingsTheme.confirm,
      harnessProjectSettingsTheme.confirmText,
      harnessProjectSettingsTheme.buttonGhost,
    ]) {
      expectSlotRendered(populated, classes);
    }

    confirmButton(populated).click();
    populated.detectChanges();
    expectSlotRendered(populated, harnessProjectSettingsTheme.saved);

    api.projects.mockReturnValue(throwError(() => ({ status: 500, error: 'boom' })));
    expectSlotRendered(mount(), harnessProjectSettingsTheme.error);

    api.projects.mockReturnValue(of([]));
    expectSlotRendered(mount(), harnessProjectSettingsTheme.empty);
  });

  it('exposes the IDecafComponent surface and joins caller classes on the root slot', () => {
    api.projects.mockReturnValue(of(PROJECTS));

    const mounted = mountHarness(HarnessProjectSettings, { className: 'caller-class' });
    const component = mounted.componentInstance;
    expect(isSignal(component.className)).toBe(true);
    expect(isSignal(component.uid)).toBe(true);
    expect(isSignal(component.locale)).toBe(true);
    expect(isSignal(component.refreshing)).toBe(true);
    expect(isSignal(component.elementClass)).toBe(true);
    expect(component.uid()).toMatch(/^dcf-harness-project-settings-/);

    const element = byTestId(mounted, 'project-settings');
    expect(element?.classList.contains('caller-class')).toBe(true);
    expect(element?.classList.contains('dcf-harness-project-settings')).toBe(true);
  });

  it('follows the media service dark palette and honours enableDarkMode', () => {
    api.projects.mockReturnValue(of(PROJECTS));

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
