/**
 * @module for-angular/graph/components/graph-headerbar/graph-headerbar.transfer.spec
 * @summary SAA-2889 (P4-09 / SAA-2862) — headerbar import/export/template actions (UI5/UI6).
 * @description Proves the headerbar wiring around the transfer service:
 *
 * - Export is disabled while the store holds no document, and emits
 *   `documentExportedEvent` with the canonical JSON + filename once a document is seeded;
 * - the file-import path routes through
 *   `GraphWorkflowTransferService.importJsonOrN8n` and emits `documentImportedEvent`;
 * - "Start from template" opens the gallery and selecting a template replaces the
 *   store document and emits `documentImportedEvent`;
 * - a failed import surfaces a `role="alert"` message instead of a silent failure.
 */
import { vi } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { ValidationError } from '@decaf-ts/db-decorators';
import { graphWorkflowDocumentSerializer, type GraphWorkflowDocument } from '@decaf-ts/as-graph/shared';

import { GraphWorkflowDocumentStore } from '../../document/GraphWorkflowDocumentStore';
import { GraphWorkflowTransferService } from '../../services/GraphWorkflowTransferService';
import {
  GRAPH_WORKFLOW_TEMPLATES,
  findGraphWorkflowTemplate,
  graphTemplateDocument,
} from '../../templates/GraphWorkflowTemplates';
import { GraphHeaderbarComponent } from './graph-headerbar.component';

function documentOfTemplate(id: string): GraphWorkflowDocument {
  return graphTemplateDocument(findGraphWorkflowTemplate(id)!);
}

function render(seed?: GraphWorkflowDocument): ComponentFixture<GraphHeaderbarComponent> {
  const store = TestBed.inject(GraphWorkflowDocumentStore);
  if (seed) store.replace(seed);
  const fixture = TestBed.createComponent(GraphHeaderbarComponent);
  fixture.detectChanges();
  return fixture;
}

function buttons(fixture: ComponentFixture<unknown>): HTMLButtonElement[] {
  return Array.from(fixture.nativeElement.querySelectorAll('button')) as HTMLButtonElement[];
}

function accessibleName(button: HTMLButtonElement): string {
  return [button.getAttribute('aria-label'), button.getAttribute('title'), button.textContent]
    .filter((value): value is string => Boolean(value && value.trim()))
    .join(' ')
    .trim();
}

function buttonsNamed(fixture: ComponentFixture<unknown>, pattern: RegExp): HTMLButtonElement[] {
  return buttons(fixture).filter((button) => pattern.test(accessibleName(button)));
}

function openActions(fixture: ComponentFixture<unknown>): void {
  buttonsNamed(fixture, /workflow actions/i)[0].click();
  fixture.detectChanges();
}

describe('GraphHeaderbarComponent — import/export/templates wiring (UI5/UI6, SAA-2889)', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [TranslateModule.forRoot()], providers: [provideRouter([])] });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('disables Export while the store holds no document', () => {
    const fixture = render();
    openActions(fixture);

    const exportButton = buttonsNamed(fixture, /export json/i)[0];
    expect(exportButton).toBeDefined();
    expect(exportButton.disabled).toBe(true);
  });

  it('enables Export and emits documentExported with canonical JSON when seeded', () => {
    const document = documentOfTemplate('manual-log');
    const fixture = render(document);
    const exported: { filename: string; json: string }[] = [];
    fixture.componentInstance.documentExportedEvent.subscribe((event) => exported.push(event));

    openActions(fixture);
    const exportButton = buttonsNamed(fixture, /export json/i)[0];
    expect(exportButton.disabled).toBe(false);

    exportButton.click();
    fixture.detectChanges();

    expect(exported).toHaveLength(1);
    expect(exported[0].filename).toBe('manual-trigger-log.json');
    expect(JSON.parse(exported[0].json)).toEqual(document);
  });

  it('routes file imports through importJsonOrN8n and emits documentImported', async () => {
    const fixture = render();
    const store = TestBed.inject(GraphWorkflowDocumentStore);
    const transfer = TestBed.inject(GraphWorkflowTransferService);
    const spy = vi.spyOn(transfer, 'importJsonOrN8n');

    const imported = documentOfTemplate('blank');
    const serialised = graphWorkflowDocumentSerializer(imported);
    const emitted: GraphWorkflowDocument[] = [];
    fixture.componentInstance.documentImportedEvent.subscribe((event) => emitted.push(event));

    const file = { name: 'blank.json', text: () => Promise.resolve(serialised) };
    const event = { target: { files: [file], value: 'blank.json' } } as unknown as Event;

    await fixture.componentInstance.onImportFileSelected(event);
    fixture.detectChanges();

    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy.mock.calls[0][0]).toBe(serialised);
    expect(store.document()).toEqual(imported);
    expect(emitted).toEqual([imported]);
  });

  it('opens the gallery from "Start from template" and loads the selected template', () => {
    const fixture = render();
    const store = TestBed.inject(GraphWorkflowDocumentStore);
    const transfer = TestBed.inject(GraphWorkflowTransferService);
    const applySpy = vi.spyOn(transfer, 'applyTemplate');
    const requested = vi.fn();
    const emitted: GraphWorkflowDocument[] = [];
    fixture.componentInstance.templatesRequestedEvent.subscribe(requested);
    fixture.componentInstance.documentImportedEvent.subscribe((event) => emitted.push(event));

    openActions(fixture);
    buttonsNamed(fixture, /start from template/i)[0].click();
    fixture.detectChanges();

    expect(fixture.componentInstance.templatesOpen()).toBe(true);
    expect(requested).toHaveBeenCalledTimes(1);

    const useButtons = Array.from(
      fixture.nativeElement.querySelectorAll('.dcf-templates-card-action')
    ) as HTMLButtonElement[];
    expect(useButtons).toHaveLength(GRAPH_WORKFLOW_TEMPLATES.length);

    useButtons[1].click();
    fixture.detectChanges();

    expect(applySpy).toHaveBeenCalledTimes(1);
    expect(store.document()).toEqual(GRAPH_WORKFLOW_TEMPLATES[1].document);
    expect(emitted).toEqual([GRAPH_WORKFLOW_TEMPLATES[1].document]);
    expect(fixture.componentInstance.templatesOpen()).toBe(false);
  });

  it('surfaces a role="alert" message when an import fails', async () => {
    const fixture = render();
    const transfer = TestBed.inject(GraphWorkflowTransferService);
    vi.spyOn(transfer, 'importJsonOrN8n').mockImplementation(() => {
      throw new ValidationError('That file is not a workflow.');
    });
    const emitted: GraphWorkflowDocument[] = [];
    fixture.componentInstance.documentImportedEvent.subscribe((event) => emitted.push(event));

    const file = { name: 'bad.json', text: () => Promise.resolve('not a workflow') };
    const event = { target: { files: [file], value: 'bad.json' } } as unknown as Event;

    await fixture.componentInstance.onImportFileSelected(event);
    fixture.detectChanges();

    const alert = fixture.nativeElement.querySelector('[role="alert"]') as HTMLElement | null;
    expect(alert).not.toBeNull();
    expect(alert?.textContent).toContain('That file is not a workflow.');
    expect(emitted).toHaveLength(0);
  });
});
