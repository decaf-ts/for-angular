/**
 * @module for-angular/graph/components/graph-templates-gallery/graph-templates-gallery.component.spec
 * @summary SAA-2889 (P4-09 / SAA-2862) — templates gallery dialog (UI6).
 * @description Proves the presentational gallery contract:
 *
 * - it renders one entry per supplied template while `open`;
 * - selecting a template emits `templateSelectedEvent` with that template;
 * - the footer Import JSON action emits `importRequestedEvent`;
 * - Escape, backdrop click and the close button each emit `dismissedEvent`;
 * - it renders nothing when `open` is false.
 */
import { vi } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GRAPH_WORKFLOW_TEMPLATES, type GraphWorkflowTemplate } from '../../templates/GraphWorkflowTemplates';
import { GraphTemplatesGalleryComponent } from './graph-templates-gallery.component';

function render(
  open = true,
  templates: readonly GraphWorkflowTemplate[] = GRAPH_WORKFLOW_TEMPLATES
): ComponentFixture<GraphTemplatesGalleryComponent> {
  const fixture = TestBed.createComponent(GraphTemplatesGalleryComponent);
  fixture.componentRef.setInput('open', open);
  fixture.componentRef.setInput('templates', templates);
  fixture.detectChanges();
  return fixture;
}

function query<T extends Element>(fixture: ComponentFixture<unknown>, selector: string): T | null {
  return fixture.nativeElement.querySelector(selector) as T | null;
}

function queryAll<T extends Element>(fixture: ComponentFixture<unknown>, selector: string): T[] {
  return Array.from(fixture.nativeElement.querySelectorAll(selector)) as T[];
}

describe('GraphTemplatesGalleryComponent (UI6)', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({});
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('renders one entry per template while open', () => {
    const fixture = render(true);

    expect(query(fixture, '.dcf-templates-dialog')).not.toBeNull();
    expect(queryAll(fixture, '.dcf-templates-card')).toHaveLength(GRAPH_WORKFLOW_TEMPLATES.length);
    expect(queryAll(fixture, '.dcf-templates-card-action')).toHaveLength(GRAPH_WORKFLOW_TEMPLATES.length);
  });

  it('renders exactly the templates passed in', () => {
    const fixture = render(true, GRAPH_WORKFLOW_TEMPLATES.slice(0, 1));

    expect(queryAll(fixture, '.dcf-templates-card')).toHaveLength(1);
    expect(query(fixture, '.dcf-templates-card-title')?.textContent).toContain(GRAPH_WORKFLOW_TEMPLATES[0].name);
  });

  it('renders nothing when open is false', () => {
    const fixture = render(false);

    expect(query(fixture, '.dcf-templates-overlay')).toBeNull();
    expect(query(fixture, '.dcf-templates-dialog')).toBeNull();
    expect(queryAll(fixture, '.dcf-templates-card')).toHaveLength(0);
    expect((fixture.nativeElement.textContent ?? '').trim()).toBe('');
  });

  it('emits templateSelected with the chosen template on "Use template"', () => {
    const fixture = render(true);
    const emitted: GraphWorkflowTemplate[] = [];
    fixture.componentInstance.templateSelectedEvent.subscribe((template) => emitted.push(template));

    queryAll<HTMLButtonElement>(fixture, '.dcf-templates-card-action')[1].click();

    expect(emitted).toEqual([GRAPH_WORKFLOW_TEMPLATES[1]]);
  });

  it('emits importRequested when the Import JSON action is clicked', () => {
    const fixture = render(true);
    const emitted = vi.fn();
    fixture.componentInstance.importRequestedEvent.subscribe(emitted);

    query<HTMLButtonElement>(fixture, '.dcf-templates-import')!.click();

    expect(emitted).toHaveBeenCalledTimes(1);
  });

  it('emits dismissed on Escape', () => {
    const fixture = render(true);
    const emitted = vi.fn();
    fixture.componentInstance.dismissedEvent.subscribe(emitted);

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));

    expect(emitted).toHaveBeenCalledTimes(1);
  });

  it('does not dismiss on Escape while closed', () => {
    const fixture = render(false);
    const emitted = vi.fn();
    fixture.componentInstance.dismissedEvent.subscribe(emitted);

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));

    expect(emitted).not.toHaveBeenCalled();
  });

  it('emits dismissed when the backdrop is clicked', () => {
    const fixture = render(true);
    const emitted = vi.fn();
    fixture.componentInstance.dismissedEvent.subscribe(emitted);

    // F6 moved the dismiss handler onto the real `<button>` backdrop; the
    // overlay wrapper is no longer clickable. Clicking the wrapper must not
    // dismiss, and the backdrop button must.
    query<HTMLElement>(fixture, '.dcf-templates-overlay')!.click();
    expect(emitted).not.toHaveBeenCalled();

    query<HTMLButtonElement>(fixture, '.dcf-templates-backdrop')!.click();
    expect(emitted).toHaveBeenCalledTimes(1);
  });

  it('does not dismiss when the dialog body is clicked', () => {
    const fixture = render(true);
    const emitted = vi.fn();
    fixture.componentInstance.dismissedEvent.subscribe(emitted);

    query<HTMLElement>(fixture, '.dcf-templates-dialog')!.click();

    expect(emitted).not.toHaveBeenCalled();
  });

  it('emits dismissed when the close button is clicked', () => {
    const fixture = render(true);
    const emitted = vi.fn();
    fixture.componentInstance.dismissedEvent.subscribe(emitted);

    query<HTMLButtonElement>(fixture, '.dcf-templates-close')!.click();

    expect(emitted).toHaveBeenCalledTimes(1);
  });
});
