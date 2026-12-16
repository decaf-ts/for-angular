/**
 * @module app/pages/harness/workflow-canvas/workflow-canvas.page.spec
 * @description `/harness/workflow-canvas` page contract.
 * @summary Renders the page through TestBed with the demo API and proves the page shell, the hosted
 * workflow canvas, palette block adding, node inspection, the scrollable stage, save/validate/run
 * actions, and last-used workflow auto-load from localStorage.
 */
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslateLoader, TranslateModule, TranslateService } from '@ngx-translate/core';
import type { TranslationObject } from '@ngx-translate/core';
import { firstValueFrom, of } from 'rxjs';
import appTranslations from '../../../../assets/i18n/en.json';
import { HarnessWorkflowCanvas } from '../../../../harness-ui/workflow/harness-workflow-canvas/harness-workflow-canvas.component';
import { WorkflowCanvasPage } from './workflow-canvas.page';

const LAST_WORKFLOW_KEY = 'decaf.harness.workflow.last';

/** Loads the English app catalog so page labels assert as the user reads them. */
class CatalogLoader implements TranslateLoader {
  getTranslation() {
    return of(appTranslations as TranslationObject);
  }
}

describe('WorkflowCanvasPage — Page contract', () => {
  let fixture: ComponentFixture<WorkflowCanvasPage>;
  let host: HTMLElement;

  function query<T extends Element>(selector: string): T | null {
    return host.querySelector<T>(selector);
  }

  function queryAll<T extends Element>(selector: string): T[] {
    return Array.from(host.querySelectorAll<T>(selector));
  }

  function detect(): void {
    fixture.detectChanges();
  }

  async function settle(): Promise<void> {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }

  async function mount(): Promise<void> {
    fixture = TestBed.createComponent(WorkflowCanvasPage);
    host = fixture.nativeElement as HTMLElement;
    await settle();
    await vi.waitFor(() => {
      detect();
      expect(queryAll('li[data-testid^="workflow-node-"]').length).toBeGreaterThan(0);
    });
  }

  beforeEach(async () => {
    window.localStorage.removeItem(LAST_WORKFLOW_KEY);
    await TestBed.configureTestingModule({
      imports: [
        WorkflowCanvasPage,
        TranslateModule.forRoot({ loader: { provide: TranslateLoader, useClass: CatalogLoader } }),
      ],
      providers: [provideRouter([])],
    }).compileComponents();
    await firstValueFrom(TestBed.inject(TranslateService).use('en'));
  });

  afterEach(() => {
    window.localStorage.removeItem(LAST_WORKFLOW_KEY);
    TestBed.resetTestingModule();
  });

  it('renders the page shell and hosts HarnessWorkflowCanvas', async () => {
    await mount();
    expect(query('[data-testid="workflow-canvas-page"]')).not.toBeNull();
    expect(query('[data-testid="workflow-canvas-title"]')?.textContent?.trim()).toBe(
      appTranslations.menu.harness.workflowCanvas
    );
    expect(query('ngx-decaf-harness-workflow-canvas')).not.toBeNull();
    const canvas = fixture.debugElement.query((node) => node.componentInstance instanceof HarnessWorkflowCanvas);
    expect(canvas?.componentInstance).toBeInstanceOf(HarnessWorkflowCanvas);
  });

  it('adds blocks from the palette and inspects the selected node', async () => {
    await mount();
    expect(queryAll('li[data-testid^="workflow-node-"]')).toHaveLength(5);
    const paletteItem = query<HTMLButtonElement>('[data-testid="block-palette-item-llm"]');
    expect(paletteItem).not.toBeNull();
    paletteItem!.click();
    await vi.waitFor(() => {
      detect();
      expect(queryAll('li[data-testid^="workflow-node-"]')).toHaveLength(6);
    });
    expect(query('[data-testid="inspector-kind"]')?.textContent?.trim()).toBe('llm');
    const node = query<HTMLElement>('li[data-testid^="workflow-node-"][data-block-kind="llm"]');
    expect(node).not.toBeNull();
    node!.click();
    await vi.waitFor(() => {
      detect();
      expect(node!.getAttribute('aria-pressed')).toBe('true');
    });
    expect(query('[data-testid="inspector-kind"]')?.textContent?.trim()).toBe('llm');
  });

  it('exposes the scrollable stage region and the node selector', async () => {
    await mount();
    const region = query<HTMLElement>('[data-testid="workflow-stage-scroll"]');
    expect(region).not.toBeNull();
    expect(region!.getAttribute('role')).toBe('region');
    expect(region!.getAttribute('tabindex')).toBe('0');
    expect(query('[data-testid="workflow-stage-scroll-hint"]')).not.toBeNull();
    const selector = query<HTMLSelectElement>('[data-testid="workflow-select-node"]');
    expect(selector?.querySelectorAll('option').length).toBeGreaterThan(1);
    selector!.value = 'summarize-digest';
    selector!.dispatchEvent(new Event('change'));
    await settle();
    await vi.waitFor(() => {
      detect();
      expect(query('li[data-testid^="workflow-node-"][data-block-kind="llm"]')?.getAttribute('aria-pressed')).toBe(
        'true'
      );
    });
  });

  it('saves, validates and runs the selected workflow', async () => {
    await mount();
    const save = query<HTMLButtonElement>('[data-testid="workflow-save"]');
    expect(save).not.toBeNull();
    save!.click();
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="workflow-status"]')?.textContent).toContain('Saved');
    });
    const validate = query<HTMLButtonElement>('[data-testid="workflow-validate"]');
    validate!.click();
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="workflow-validation"]')?.getAttribute('data-valid')).toBe('true');
    });
    const run = query<HTMLButtonElement>('[data-testid="workflow-run-start"]');
    run!.click();
    await vi.waitFor(() => {
      detect();
      expect(query('[data-testid="workflow-run-status"]')?.getAttribute('data-status')).toBe('succeeded');
    });
  });

  it('auto-loads the last used workflow from localStorage', async () => {
    window.localStorage.setItem(LAST_WORKFLOW_KEY, 'wf-hr-onboarding');
    await mount();
    const name = query<HTMLInputElement>('[data-testid="workflow-name-input"]');
    expect(name?.value).toBe('HR Onboarding Flow');
    expect(query('[data-testid="workflow-chip-wf-hr-onboarding"]')?.textContent).toContain('HR Onboarding Flow');
  });
});
