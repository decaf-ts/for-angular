/**
 * @module harness-ui/projects/harness-projects-page/harness-projects-page.component.spec
 * @description Component contract of the harness projects page.
 * @summary Proves the loading, empty and error states, the summary counts, the card grid, the
 * selection and inspector refresh, the create/edit dialog and its workspace assign/clear pipeline,
 * every theme slot and tone through the rendered DOM, the `IDecafComponent` surface and the dark
 * palette reaction.
 */
import { ElementRef, isSignal, signal } from '@angular/core';
import type { WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Subject, of, throwError } from 'rxjs';

import { AngularEngineKeys, NgxMediaService } from '@decaf-ts/for-angular';
import { HarnessProjectsPage } from '@decaf-ts/for-angular/harness-ui';
import {
  buttonByText,
  createFakeHarnessApi,
  expectNoAxeViolations,
  harnessRoot,
  harnessTestProviders,
  mountHarness,
  normalizeText,
  projectView,
  taskView,
  workspaceView,
} from '../../testing/harness-ui-testing';
import type { ProjectHealthTone } from './theme';
import { harnessProjectsPageTheme } from './theme';

const PROJECTS = [
  projectView({
    id: 'p1',
    name: 'Alpha',
    key: 'ALP',
    description: 'First project',
    workspaceId: 'ws-1',
    visibility: 'private',
  }),
  projectView({ id: 'p2', name: 'Beta', key: 'BET', visibility: 'public' }),
];

const TASKS = [
  taskView({ id: 't1', title: 'One', status: 'todo', projectId: 'p1' }),
  taskView({ id: 't2', title: 'Two', status: 'blocked', projectId: 'p1' }),
  taskView({ id: 't3', title: 'Three', status: 'done', projectId: 'p1' }),
  taskView({ id: 't4', title: 'Four', status: 'cancelled', projectId: 'p1' }),
  taskView({ id: 't5', title: 'Five', status: 'in_progress', projectId: 'p2', assignee: 'Mara' }),
  taskView({ id: 't6', title: 'Six', status: 'done', projectId: 'p2' }),
  taskView({ id: 't7', title: 'Seven', status: 'blocked', projectId: 'p2', assignee: 'Ivo' }),
  taskView({ id: 't8', title: 'Eight', status: 'todo' }),
];

const WORKSPACES = [
  workspaceView({ workspaceId: 'ws-1', title: 'Main workspace', path: '/main' }),
  workspaceView({ workspaceId: 'ws-2', title: 'Scratch workspace', path: '/scratch' }),
];

async function tick(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 0));
}

function expectClasses(element: Element | null, classes: string): void {
  const tokens = classes.split(/\s+/).filter(Boolean);
  expect(element, `theme slot classes: ${classes}`).toBeTruthy();
  for (const token of tokens) {
    expect(element!.classList.contains(token), `missing theme token '${token}'`).toBe(true);
  }
}

function expectSlotRendered(fixture: ComponentFixture<HarnessProjectsPage>, classes: string): void {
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

describe('HarnessProjectsPage', () => {
  let api: ReturnType<typeof createFakeHarnessApi>;
  let renderTick = 0;

  beforeEach(() => {
    api = createFakeHarnessApi();
    TestBed.configureTestingModule({
      imports: [HarnessProjectsPage],
      providers: [...harnessTestProviders(api), mediaProvider()],
    });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  function mount(inputs: Record<string, unknown> = {}): ComponentFixture<HarnessProjectsPage> {
    return mountHarness(HarnessProjectsPage, inputs);
  }

  /**
   * Re-renders after a method driven by the template changed value.
   * Angular 21 skips a clean OnPush view on an explicit `detectChanges`; writing an input
   * signal the template reads marks the view dirty so the method binding re-evaluates.
   */
  function render(fixture: ComponentFixture<HarnessProjectsPage>): void {
    fixture.componentRef.setInput('className', `theme-walk-${++renderTick}`);
    fixture.detectChanges();
  }

  function byTestId<T extends HTMLElement = HTMLElement>(
    fixture: ComponentFixture<HarnessProjectsPage>,
    testId: string
  ): T | null {
    return harnessRoot(fixture).querySelector(`[data-testid="${testId}"]`);
  }

  function form(fixture: ComponentFixture<HarnessProjectsPage>): HTMLFormElement | null {
    return byTestId<HTMLFormElement>(fixture, 'project-form');
  }

  function dialog(fixture: ComponentFixture<HarnessProjectsPage>): HTMLElement | null {
    return byTestId(fixture, 'project-dialog');
  }

  function newButtons(fixture: ComponentFixture<HarnessProjectsPage>): HTMLButtonElement[] {
    return Array.from(harnessRoot(fixture).querySelectorAll('button')).filter(
      (button) => normalizeText(button.textContent) === 'harness.projects.new'
    ) as HTMLButtonElement[];
  }

  function facts(scope: ParentNode): Map<string, string> {
    const result = new Map<string, string>();
    for (const fact of Array.from(scope.querySelectorAll('[data-testid="project-fact"]'))) {
      const label = normalizeText(fact.querySelector('dt')?.textContent);
      const value = normalizeText(fact.querySelector('dd')?.textContent);
      result.set(label, value);
    }
    return result;
  }

  function press(target: EventTarget, key: string): void {
    target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
  }

  it('renders the loading state while loading projects', () => {
    api.projects.mockReturnValue(new Subject<never>().asObservable());

    const fixture = mount();
    const root = harnessRoot(fixture);
    const status = byTestId(fixture, 'projects-state');

    expect(fixture.componentInstance.loading()).toBe(true);
    expect(status?.getAttribute('role')).toBe('status');
    expect(normalizeText(status?.textContent)).toBe('harness.projects.loading');
    expect(byTestId(fixture, 'projects-error')).toBeNull();
    expect(byTestId(fixture, 'projects-summary')).toBeNull();
    expect(byTestId(fixture, 'projects-list')).toBeNull();
    expect(normalizeText(root.textContent)).not.toContain('harness.projects.empty');
  });

  it('renders the empty state with a single create affordance', () => {
    api.projects.mockReturnValue(of([]));

    const fixture = mount();
    const root = harnessRoot(fixture);
    const empty = byTestId(fixture, 'projects-state');

    expect(normalizeText(empty?.textContent)).toContain('harness.projects.empty');
    expect(byTestId(fixture, 'projects-summary')).toBeNull();
    expect(byTestId(fixture, 'projects-list')).toBeNull();
    expect(normalizeText(root.textContent)).not.toContain('harness.projects.loading');

    const create = newButtons(fixture);
    expect(create).toHaveLength(1);

    create[0].click();
    fixture.detectChanges();

    expect(fixture.componentInstance.mode()).toBe('create');
    expect(form(fixture)).not.toBeNull();
  });

  it('renders the error state only and retries the projects request', () => {
    api.projects.mockReturnValue(throwError(() => ({ status: 500, error: 'boom' })));

    const fixture = mount();
    const root = harnessRoot(fixture);
    const alert = byTestId(fixture, 'projects-error');

    expect(alert?.getAttribute('role')).toBe('alert');
    expect(normalizeText(alert?.textContent)).toContain('boom');
    expect(byTestId(fixture, 'projects-state')).toBeNull();
    expect(byTestId(fixture, 'projects-summary')).toBeNull();
    expect(byTestId(fixture, 'projects-list')).toBeNull();
    expect(normalizeText(root.textContent)).not.toContain('harness.projects.empty');

    buttonByText(fixture, 'harness.common.retry')?.click();
    fixture.detectChanges();

    expect(api.projects).toHaveBeenCalledTimes(2);
  });

  it('shows the data-backed summary counts derived from projects and tasks', () => {
    api.projects.mockReturnValue(of(PROJECTS));
    api.tasks.mockReturnValue(of(TASKS));

    const fixture = mount();
    const summary = byTestId(fixture, 'projects-summary');

    expect(summary?.getAttribute('aria-label')).toBe('harness.projects.summary.title');

    const metrics = new Map<string, string>();
    for (const metric of Array.from(harnessRoot(fixture).querySelectorAll('[data-testid="projects-metric"]'))) {
      const label = metric.querySelector('[data-testid="projects-metric-label"]');
      const value = metric.querySelector('[data-testid="projects-metric-value"]');
      metrics.set(normalizeText(label?.textContent), normalizeText(value?.textContent));
    }

    expect(Object.fromEntries(metrics)).toEqual({
      'harness.projects.summary.projects': '2',
      'harness.projects.summary.open': '5',
      'harness.projects.summary.blocked': '2',
      'harness.projects.summary.done': '2',
    });
  });

  it('renders each project card with facts and exactly one named edit button', () => {
    api.projects.mockReturnValue(of(PROJECTS));
    api.tasks.mockReturnValue(of(TASKS));

    const fixture = mount();
    const items = Array.from(harnessRoot(fixture).querySelectorAll('li[data-testid^="project-card-"]'));

    expect(items).toHaveLength(2);

    const alpha = items[0];
    expect(normalizeText(alpha.querySelector('[data-testid="project-card-name"]')?.textContent)).toBe('Alpha');
    expect(normalizeText(alpha.querySelector('[data-testid="project-card-key"]')?.textContent)).toBe('ALP');
    expect(normalizeText(alpha.querySelector('[data-testid="project-card-visibility"]')?.textContent)).toBe(
      'harness.projects.visibility.private'
    );

    const alphaFacts = facts(alpha);
    expect(alphaFacts.get('harness.projects.card.workspace')).toBe('ws-1');
    expect(alphaFacts.get('harness.projects.card.openTasks')).toBe('2');

    const alphaEdit = Array.from(alpha.querySelectorAll('button')).filter((button) =>
      (button.getAttribute('aria-label') ?? '').startsWith('harness.projects.editNamed')
    );
    expect(alphaEdit).toHaveLength(1);
    expect(alphaEdit[0].getAttribute('aria-label')).toBe('harness.projects.editNamed name=Alpha');
    expect(normalizeText(alphaEdit[0].textContent)).toBe('harness.common.edit');

    // The selected project is exposed through aria-current on the nav row and the card hit area.
    expect(byTestId(fixture, 'project-nav-p1')?.getAttribute('aria-current')).toBe('true');
    expect(byTestId(fixture, 'project-nav-p2')?.getAttribute('aria-current')).toBeNull();
    expect(alpha.querySelector('button[aria-current="true"]')).not.toBeNull();

    const beta = items[1];
    expect(beta.querySelector('button[aria-current="true"]')).toBeNull();
    expect(normalizeText(beta.querySelector('[data-testid="project-card-name"]')?.textContent)).toBe('Beta');
    expect(normalizeText(beta.querySelector('[data-testid="project-card-visibility"]')?.textContent)).toBe(
      'harness.projects.visibility.public'
    );

    const betaFacts = facts(beta);
    expect(betaFacts.get('harness.projects.card.workspace')).toBe('harness.projects.card.noWorkspace');
    expect(betaFacts.get('harness.projects.card.openTasks')).toBe('2');

    expect(
      Array.from(beta.querySelectorAll('button')).filter((button) =>
        (button.getAttribute('aria-label') ?? '').includes('Beta')
      )
    ).toHaveLength(1);
  });

  it('renders projects in a responsive card grid with 3/2/1 columns', () => {
    api.projects.mockReturnValue(of(PROJECTS));
    api.tasks.mockReturnValue(of(TASKS));

    const fixture = mount();
    const list = byTestId(fixture, 'projects-list');

    expect(list).not.toBeNull();
    expect(list?.tagName).toBe('UL');
    expect(list?.getAttribute('role')).toBe('list');
    expect(list?.querySelectorAll('li[data-testid^="project-card-"]')).toHaveLength(PROJECTS.length);

    const slotTokens = harnessProjectsPageTheme.list.split(/\s+/).filter(Boolean);
    for (const token of ['grid-cols-3', 'max-[1024px]:grid-cols-2', 'max-[640px]:grid-cols-1']) {
      expect(slotTokens).toContain(token);
    }
    expectClasses(list, harnessProjectsPageTheme.list);
  });

  it('renders exactly one New project control in the non-empty state', () => {
    api.projects.mockReturnValue(of(PROJECTS));

    const fixture = mount();

    expect(newButtons(fixture)).toHaveLength(1);
  });

  it('opens the shared create dialog on demand with a tall description field', async () => {
    api.projects.mockReturnValue(of(PROJECTS));

    const fixture = mount();
    const root = harnessRoot(fixture);

    expect(form(fixture)).toBeNull();
    expect(dialog(fixture)).toBeNull();

    const trigger = newButtons(fixture)[0];
    trigger.click();
    fixture.detectChanges();

    const open = dialog(fixture);
    expect(open).not.toBeNull();
    expect(open?.getAttribute('role')).toBe('dialog');
    expect(open?.getAttribute('aria-modal')).toBe('true');
    expect(open?.getAttribute('aria-labelledby')).toBe('dcf-project-dialog-title');
    expect(normalizeText(open?.querySelector('h2')?.textContent)).toBe('harness.projects.createTitle');
    expect(form(fixture)?.getAttribute('aria-label')).toBe('harness.projects.createTitle');

    const description = root.querySelector('#dcf-project-description') as HTMLTextAreaElement;
    expect(description).not.toBeNull();
    expect(description.closest('label')).not.toBeNull();
    expectClasses(description.closest('label'), harnessProjectsPageTheme.formWide);
    expect(harnessProjectsPageTheme.fieldTextarea.split(/\s+/)).toContain('min-h-24');
    expectClasses(description, harnessProjectsPageTheme.fieldTextarea);

    press(open as HTMLElement, 'Escape');
    fixture.detectChanges();

    expect(dialog(fixture)).toBeNull();
    expect(form(fixture)).toBeNull();
    expect(fixture.componentInstance.mode()).toBe('idle');

    await tick();
    expect(document.activeElement).toBe(trigger);
  });

  it('opens the same dialog for edit, prefilled, and returns focus on Escape', async () => {
    api.projects.mockReturnValue(of(PROJECTS));

    const fixture = mount();
    const root = harnessRoot(fixture);
    const card = root.querySelector('li[data-testid^="project-card-"]') as HTMLElement;
    const trigger = card.querySelector("button[aria-label^='harness.projects.editNamed']") as HTMLButtonElement;

    expect(form(fixture)).toBeNull();

    trigger.click();
    fixture.detectChanges();

    const open = dialog(fixture);
    expect(open).not.toBeNull();
    expect(open?.getAttribute('role')).toBe('dialog');
    expect(form(fixture)?.getAttribute('aria-label')).toBe('harness.projects.editTitle');
    expect(fixture.componentInstance.editingId()).toBe('p1');
    expect((root.querySelector('#dcf-project-name') as HTMLInputElement).value).toBe('Alpha');
    expect((root.querySelector('#dcf-project-key') as HTMLInputElement).value).toBe('ALP');
    expect((root.querySelector('#dcf-project-description') as HTMLTextAreaElement).value).toBe('First project');
    expect((root.querySelector('#dcf-project-workspace') as HTMLSelectElement).value).toBe('ws-1');
    expect((root.querySelector('#dcf-project-visibility') as HTMLSelectElement).value).toBe('private');

    press(open as HTMLElement, 'Escape');
    fixture.detectChanges();

    expect(dialog(fixture)).toBeNull();

    await tick();
    expect(document.activeElement).toBe(trigger);
  });

  it('keeps submit disabled until the create form is valid, then creates and reloads', () => {
    api.projects.mockReturnValue(of([]));

    const fixture = mount();
    newButtons(fixture)[0]?.click();
    fixture.detectChanges();

    const submit = form(fixture)?.querySelector("button[type='submit']") as HTMLButtonElement;
    expect(submit.disabled).toBe(true);

    fixture.componentInstance.form.patchValue({
      name: 'Gamma',
      key: 'GAM',
      visibility: 'public',
    });
    fixture.detectChanges();
    expect(submit.disabled).toBe(false);

    form(fixture)?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    fixture.detectChanges();

    expect(api.createProject).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'Gamma',
        key: 'GAM',
        visibility: 'public',
      })
    );
    expect(api.projects).toHaveBeenCalledTimes(2);
    expect(fixture.componentInstance.mode()).toBe('idle');
  });

  it('edits an existing project through updateProject', () => {
    api.projects.mockReturnValue(of(PROJECTS));

    const fixture = mount();
    const trigger = harnessRoot(fixture).querySelector(
      "button[aria-label^='harness.projects.editNamed']"
    ) as HTMLButtonElement;
    trigger.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.editingId()).toBe('p1');

    fixture.componentInstance.form.patchValue({ name: 'Alpha renamed' });
    fixture.detectChanges();
    form(fixture)?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    fixture.detectChanges();

    expect(api.updateProject).toHaveBeenCalledWith('p1', expect.objectContaining({ name: 'Alpha renamed' }));
    expect(api.projects).toHaveBeenCalledTimes(2);
  });

  it('disables actions while a save is in flight', () => {
    api.projects.mockReturnValue(of(PROJECTS));
    api.updateProject.mockReturnValue(new Subject<never>().asObservable());

    const fixture = mount();
    const trigger = harnessRoot(fixture).querySelector(
      "button[aria-label^='harness.projects.editNamed']"
    ) as HTMLButtonElement;
    trigger.click();
    fixture.detectChanges();

    form(fixture)?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    fixture.detectChanges();

    expect(fixture.componentInstance.saving()).toBe(true);
    expect((harnessRoot(fixture).querySelector("button[type='submit']") as HTMLButtonElement).disabled).toBe(true);
    expect(newButtons(fixture)[0]?.disabled).toBe(true);
  });

  function workspaceSelect(fixture: ComponentFixture<HarnessProjectsPage>): HTMLSelectElement {
    return harnessRoot(fixture).querySelector('#dcf-project-workspace') as HTMLSelectElement;
  }

  function selectWorkspace(fixture: ComponentFixture<HarnessProjectsPage>, workspaceId: string): void {
    const select = workspaceSelect(fixture);
    select.value = workspaceId;
    select.dispatchEvent(new Event('change', { bubbles: true }));
    fixture.detectChanges();
  }

  function submitForm(fixture: ComponentFixture<HarnessProjectsPage>): void {
    form(fixture)?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    fixture.detectChanges();
  }

  it('creates a project with a workspace selected in the picker', () => {
    api.projects.mockReturnValue(of([]));
    api.workspaces.mockReturnValue(of(WORKSPACES));

    const fixture = mount();
    newButtons(fixture)[0]?.click();
    fixture.detectChanges();

    fixture.componentInstance.form.patchValue({ name: 'Gamma', key: 'GAM' });
    fixture.detectChanges();

    expect(workspaceSelect(fixture).value).toBe('');
    selectWorkspace(fixture, 'ws-1');
    submitForm(fixture);

    expect(api.createProject).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'Gamma',
        key: 'GAM',
        workspaceId: 'ws-1',
      })
    );
    expect(api.assignProjectWorkspace).not.toHaveBeenCalled();
  });

  it("edits a project's first workspace assignment through the dedicated endpoint", () => {
    api.projects.mockReturnValue(of([projectView({ id: 'p1', name: 'Alpha', key: 'ALP' })]));
    api.workspaces.mockReturnValue(of(WORKSPACES));
    api.updateProject.mockReturnValue(of(projectView({ id: 'p1', name: 'Alpha', key: 'ALP' })));
    api.assignProjectWorkspace.mockReturnValue(
      of(projectView({ id: 'p1', name: 'Alpha', key: 'ALP', workspaceId: 'ws-1' }))
    );

    const fixture = mount();
    (
      harnessRoot(fixture).querySelector("button[aria-label^='harness.projects.editNamed']") as HTMLButtonElement
    ).click();
    fixture.detectChanges();

    selectWorkspace(fixture, 'ws-1');
    submitForm(fixture);

    expect(api.updateProject).toHaveBeenCalledWith('p1', expect.objectContaining({ name: 'Alpha', key: 'ALP' }));
    expect(api.updateProject.mock.calls[0][1]).not.toHaveProperty('workspaceId');
    expect(api.assignProjectWorkspace).toHaveBeenCalledWith('p1', 'ws-1', false);
    expect(fixture.componentInstance.mode()).toBe('idle');
  });

  it('asks for confirmation before reassigning and then passes reassign:true', () => {
    api.projects.mockReturnValue(of(PROJECTS));
    api.workspaces.mockReturnValue(of(WORKSPACES));
    api.updateProject.mockReturnValue(of(projectView({ id: 'p1', name: 'Alpha', key: 'ALP' })));
    api.assignProjectWorkspace.mockReturnValue(
      of(projectView({ id: 'p1', name: 'Alpha', key: 'ALP', workspaceId: 'ws-2' }))
    );

    const fixture = mount();
    (
      harnessRoot(fixture).querySelector("button[aria-label^='harness.projects.editNamed']") as HTMLButtonElement
    ).click();
    fixture.detectChanges();

    selectWorkspace(fixture, 'ws-2');
    submitForm(fixture);

    expect(fixture.componentInstance.pendingReassign()).toEqual({
      from: 'ws-1',
      to: 'ws-2',
    });
    expect(api.updateProject).not.toHaveBeenCalled();
    expect(api.assignProjectWorkspace).not.toHaveBeenCalled();
    expect(byTestId(fixture, 'project-workspace-confirm')).not.toBeNull();

    (byTestId(fixture, 'project-workspace-confirm-button') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(api.assignProjectWorkspace).toHaveBeenCalledWith('p1', 'ws-2', true);
    expect(fixture.componentInstance.pendingReassign()).toBeNull();
    expect(fixture.componentInstance.mode()).toBe('idle');
  });

  it('unassigns a project workspace after confirmation', () => {
    api.projects.mockReturnValue(of(PROJECTS));
    api.workspaces.mockReturnValue(of(WORKSPACES));
    api.updateProject.mockReturnValue(of(projectView({ id: 'p1', name: 'Alpha', key: 'ALP' })));
    api.clearProjectWorkspace.mockReturnValue(of(projectView({ id: 'p1', name: 'Alpha', key: 'ALP' })));

    const fixture = mount();
    (
      harnessRoot(fixture).querySelector("button[aria-label^='harness.projects.editNamed']") as HTMLButtonElement
    ).click();
    fixture.detectChanges();

    selectWorkspace(fixture, '');
    submitForm(fixture);

    expect(fixture.componentInstance.pendingReassign()).toEqual({
      from: 'ws-1',
      to: '',
    });
    expect(api.clearProjectWorkspace).not.toHaveBeenCalled();

    (byTestId(fixture, 'project-workspace-confirm-button') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(api.clearProjectWorkspace).toHaveBeenCalledWith('p1');
    expect(api.assignProjectWorkspace).not.toHaveBeenCalled();
  });

  it('cancelling the inline reassign confirmation aborts the save', () => {
    api.projects.mockReturnValue(of(PROJECTS));
    api.workspaces.mockReturnValue(of(WORKSPACES));

    const fixture = mount();
    (
      harnessRoot(fixture).querySelector("button[aria-label^='harness.projects.editNamed']") as HTMLButtonElement
    ).click();
    fixture.detectChanges();

    selectWorkspace(fixture, 'ws-2');
    submitForm(fixture);

    (byTestId(fixture, 'project-workspace-confirm-cancel') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(fixture.componentInstance.pendingReassign()).toBeNull();
    expect(api.updateProject).not.toHaveBeenCalled();
    expect(api.assignProjectWorkspace).not.toHaveBeenCalled();
    expect(fixture.componentInstance.mode()).toBe('edit');
  });

  it('has no WCAG A/AA axe violations for the grid', async () => {
    api.projects.mockReturnValue(of(PROJECTS));
    api.tasks.mockReturnValue(of(TASKS));

    const fixture = mount();

    await expectNoAxeViolations(harnessRoot(fixture));
  });

  it('has no WCAG A/AA axe violations for the open dialog', async () => {
    api.projects.mockReturnValue(of(PROJECTS));

    const fixture = mount();
    newButtons(fixture)[0].click();
    fixture.detectChanges();

    await expectNoAxeViolations(harnessRoot(fixture));
  });

  it('renders every scalar theme slot through the rendered DOM', () => {
    api.projects.mockReturnValue(of(PROJECTS));
    api.tasks.mockReturnValue(of(TASKS));
    api.workspaces.mockReturnValue(of(WORKSPACES));

    const fixture = mount();
    const theme = harnessProjectsPageTheme;
    for (const slot of [
      theme.root,
      theme.header,
      theme.title,
      theme.button,
      theme.summary,
      theme.metric,
      theme.metricLabel,
      theme.metricValue,
      theme.statSub,
      theme.list,
      theme.card,
      theme.cardActive,
      theme.cardHit,
      theme.itemName,
      theme.itemKey,
      theme.itemDescription,
      theme.cardFacts,
      theme.fact,
      theme.factTerm,
      theme.factValue,
      theme.pill,
      theme.pillBrand,
      theme.link,
      theme.layout,
      theme.sidebar,
      theme.sidebarHead,
      theme.sidebarTitle,
      theme.search,
      theme.navSection,
      theme.nav,
      theme.navItem,
      theme.navItemStatic,
      theme.navItemActive,
      theme.navName,
      theme.navTrail,
      theme.dot,
      theme.sidebarFoot,
      theme.main,
      theme.projHead,
      theme.mark,
      theme.projIdentity,
      theme.projRepo,
      theme.kpis,
      theme.mini,
      theme.miniValue,
      theme.miniLabel,
      theme.health,
      theme.projFoot,
      theme.cardTitle,
      theme.activity,
      theme.activityHead,
      theme.tableWrap,
      theme.table,
      theme.tableHead,
      theme.tableCell,
      theme.tableStrong,
      theme.mono,
      theme.inspector,
      theme.inspectorHead,
      theme.inspectorSub,
      theme.inspectorBody,
      theme.chipRow,
      theme.fieldBlock,
      theme.fieldLabel,
      theme.seg,
      theme.segItem,
      theme.segItemActive,
    ]) {
      expectSlotRendered(fixture, slot);
    }

    // The default selection has no agents: the muted hint renders; selecting Beta
    // swaps it for the member rows.
    expectSlotRendered(fixture, theme.muted);
    (byTestId(fixture, 'project-nav-p2') as HTMLButtonElement).click();
    fixture.detectChanges();
    for (const slot of [theme.member, theme.avatar, theme.memberName, theme.memberRole]) {
      expectSlotRendered(fixture, slot);
    }
    for (const slot of [theme.rowline, theme.rowlineLabel, theme.rowlineDesc, theme.inspectorAction]) {
      expectSlotRendered(fixture, slot);
    }

    (byTestId(fixture, 'projects-new') as HTMLButtonElement).click();
    fixture.detectChanges();
    for (const slot of [
      theme.buttonGhost,
      theme.overlay,
      theme.dialog,
      theme.form,
      theme.formTitle,
      theme.formWide,
      theme.formActions,
      theme.field,
      theme.fieldControl,
      theme.fieldTextarea,
    ]) {
      expectSlotRendered(fixture, slot);
    }

    fixture.componentInstance.formError.set('broken');
    fixture.componentInstance.pendingReassign.set({ from: 'ws-1', to: 'ws-2' });
    fixture.detectChanges();
    for (const slot of [theme.formError, theme.confirm, theme.confirmText]) {
      expectSlotRendered(fixture, slot);
    }

    api.projects.mockReturnValue(new Subject<never>().asObservable());
    const loadingFixture = mount();
    expectSlotRendered(loadingFixture, theme.state);

    api.projects.mockReturnValue(throwError(() => ({ status: 500, error: 'boom' })));
    const errorFixture = mount();
    expectSlotRendered(errorFixture, theme.stateError);
  });

  it('renders every keyed theme record entry and mark tone through the rendered DOM', () => {
    api.projects.mockReturnValue(of(PROJECTS));
    api.tasks.mockReturnValue(of(TASKS));

    const fixture = mount();
    const theme = harnessProjectsPageTheme;
    const component = fixture.componentInstance;
    const tone = vi.spyOn(component, 'healthTone');
    const mark = vi.spyOn(component, 'projectMarkTone');

    for (const health of ['success', 'warning', 'danger'] as ProjectHealthTone[]) {
      tone.mockReturnValue(health);
      render(fixture);
      expectSlotRendered(fixture, theme.healthDot[health]);
      expectSlotRendered(fixture, theme.pillTone[health]);
    }

    for (const classes of theme.markTones) {
      mark.mockReturnValue(classes);
      render(fixture);
      expectSlotRendered(fixture, classes);
    }
  });

  it('exposes the IDecafComponent surface and joins caller classes on the root slot', () => {
    api.projects.mockReturnValue(of(PROJECTS));

    const mounted = mount({ className: 'caller-class' });
    const component = mounted.componentInstance;
    expect(isSignal(component.className)).toBe(true);
    expect(isSignal(component.uid)).toBe(true);
    expect(isSignal(component.locale)).toBe(true);
    expect(isSignal(component.refreshing)).toBe(true);
    expect(isSignal(component.elementClass)).toBe(true);
    expect(component.uid()).toMatch(/^dcf-harness-projects-page-/);

    const root = byTestId(mounted, 'harness-projects-page');
    expect(root?.classList.contains('caller-class')).toBe(true);
    expect(root?.classList.contains('dcf-harness-projects-page')).toBe(true);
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
