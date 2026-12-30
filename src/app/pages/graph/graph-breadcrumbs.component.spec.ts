/**
 * @module app/pages/graph/graph-breadcrumbs.component.spec
 * @summary In-place rename contract of the graph workflow breadcrumbs.
 * @description Proves the current rename implementation (viewChild-based focus
 * and document-click dismissal): starting a rename pre-fills the draft and
 * focuses the rendered input, committing emits the trimmed new name only when
 * it changed, cancelling exits the editor, clicks inside the trailing step keep
 * the editor open while clicks outside dismiss it, and a non-renamable trail
 * hides the rename trigger.
 */
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslateLoader, TranslateModule } from '@ngx-translate/core';
import { I18nFakeLoader } from 'src/lib/i18n';
import { GraphBreadcrumbsComponent, type GraphBreadcrumbStep } from './graph-breadcrumbs.component';

const STEPS: GraphBreadcrumbStep[] = [
  { id: 'workflows', labelKey: 'graph.breadcrumbs.workflows', route: '/features/workflows' },
];

async function render(inputs: { workflowName?: string; renamable?: boolean } = {}): Promise<
  ComponentFixture<GraphBreadcrumbsComponent>
> {
  await TestBed.configureTestingModule({
    imports: [
      GraphBreadcrumbsComponent,
      TranslateModule.forRoot({
        loader: { provide: TranslateLoader, useClass: I18nFakeLoader },
      }),
    ],
    providers: [provideRouter([])],
  }).compileComponents();
  const fixture = TestBed.createComponent(GraphBreadcrumbsComponent);
  fixture.componentRef.setInput('steps', STEPS);
  fixture.componentRef.setInput('workflowName', inputs.workflowName ?? 'Text pipeline');
  fixture.componentRef.setInput('renamable', inputs.renamable ?? true);
  fixture.detectChanges();
  return fixture;
}

describe('GraphBreadcrumbsComponent — in-place rename', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('starts a rename pre-filled with the workflow name and focuses the rendered input', async () => {
    const fixture = await render({ workflowName: 'Text pipeline' });
    const component = fixture.componentInstance;

    component.startRename();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(component.editing).toBe(true);
    expect(component.draftName).toBe('Text pipeline');
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement | null;
    expect(input).not.toBeNull();
    expect(document.activeElement).toBe(input);
  });

  it('emits the trimmed new name when the rename is committed', async () => {
    const fixture = await render({ workflowName: 'Text pipeline' });
    const component = fixture.componentInstance;
    const emitted: string[] = [];
    component.renameEvent.subscribe((name) => emitted.push(name));

    component.startRename();
    component.handleRenameInput('  Renamed pipeline  ');
    component.commitRename();

    expect(component.editing).toBe(false);
    expect(emitted).toEqual(['Renamed pipeline']);
  });

  it('emits nothing when the name is unchanged or blank', async () => {
    const fixture = await render({ workflowName: 'Text pipeline' });
    const component = fixture.componentInstance;
    const emitted: string[] = [];
    component.renameEvent.subscribe((name) => emitted.push(name));

    component.startRename();
    component.commitRename();
    expect(emitted).toEqual([]);

    component.startRename();
    component.handleRenameInput('   ');
    component.commitRename();
    expect(emitted).toEqual([]);
    expect(component.editing).toBe(false);
  });

  it('cancels the rename without emitting', async () => {
    const fixture = await render();
    const component = fixture.componentInstance;
    const emitted: string[] = [];
    component.renameEvent.subscribe((name) => emitted.push(name));

    component.startRename();
    component.cancelRename();

    expect(component.editing).toBe(false);
    expect(emitted).toEqual([]);
  });

  it('keeps editing on clicks inside the trailing step and cancels on outside clicks', async () => {
    const fixture = await render();
    const component = fixture.componentInstance;

    component.startRename();
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;

    component.handleDocumentClick({ target: input } as unknown as MouseEvent);
    expect(component.editing).toBe(true);

    component.handleDocumentClick({ target: document.body } as unknown as MouseEvent);
    expect(component.editing).toBe(false);
  });

  it('ignores startRename and hides the rename trigger when the trail is not renamable', async () => {
    const fixture = await render({ renamable: false });
    const component = fixture.componentInstance;

    component.startRename();

    expect(component.editing).toBe(false);
    expect(fixture.nativeElement.querySelectorAll('button').length).toBe(0);
  });

  it('renders the rename trigger when the trail is renamable', async () => {
    const fixture = await render({ renamable: true });

    expect(fixture.nativeElement.querySelectorAll('button').length).toBe(1);
  });
});
