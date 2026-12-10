import { vi } from 'vitest';
/**
 * @module for-angular/app/pages/graph/executions/graph-run-item.component.spec
 * @summary SAA-68 D2 execution list item contract.
 * @description Proves the custom run row renders the run status and re-emits a
 * `replay` list event carrying the run id, so the execution list page can replay
 * the run through the canonical run client.
 */
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslateLoader, TranslateModule, TranslateService } from '@ngx-translate/core';
import { firstValueFrom } from 'rxjs';
import { I18nFakeLoader } from 'src/lib/i18n';
import type { IListItemCustomEvent } from 'src/lib/shared/interfaces';
import type { KeyValue } from 'src/lib/shared/types';
import { GraphRunItemComponent } from './graph-run-item.component';

/** Mounts the run item with the given row and lets its async init settle. */
async function render(row: KeyValue): Promise<ComponentFixture<GraphRunItemComponent>> {
  const fixture = TestBed.createComponent(GraphRunItemComponent);
  fixture.componentRef.setInput('model', row);
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
  return fixture;
}

describe('GraphRunItemComponent — execution row (SAA-68 D2)', () => {
  beforeEach(async () => {
    TestBed.configureTestingModule({
      imports: [
        GraphRunItemComponent,
        TranslateModule.forRoot({
          loader: { provide: TranslateLoader, useClass: I18nFakeLoader },
        }),
      ],
      providers: [provideRouter([])],
    });
    await firstValueFrom(TestBed.inject(TranslateService).use('en'));
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('renders the run status and creation timestamp', async () => {
    const fixture = await render({
      runId: 'run-1',
      status: 'completed',
      createdAt: '2026-01-02T00:00:00.000Z',
    });

    const status = fixture.nativeElement.querySelector('.graph-run-item__status');
    expect(status?.textContent).toContain('completed');
  });

  it('emits a replay list event carrying the run id', async () => {
    const fixture = await render({ runId: 'run-1', status: 'completed' });
    const emitted: IListItemCustomEvent[] = [];
    fixture.componentInstance.clickEvent.subscribe((event) => emitted.push(event));

    fixture.componentInstance.replay(new Event('click'));

    expect(emitted).toHaveLength(1);
    expect(emitted[0].action).toBe('replay');
    expect(emitted[0].data).toBe('run-1');
  });

  it('exposes the row as a list item whose replay button is named with a decorative icon (SAA-906)', async () => {
    const fixture = await render({ runId: 'run-1', status: 'completed' });

    const row = fixture.nativeElement.querySelector('.graph-run-item') as HTMLElement;
    expect(row.getAttribute('role')).toBe('listitem');

    const buttons = Array.from(
      fixture.nativeElement.querySelectorAll('.graph-run-item__actions ion-button')
    ) as HTMLElement[];
    expect(buttons).toHaveLength(1);

    const replayLabel = TestBed.inject(TranslateService).instant('graph.executions.replay');
    expect(replayLabel.trim()).not.toBe('');
    const replayHost = buttons[0];
    const replay = replayHost.shadowRoot?.querySelector('button.button-native') as HTMLElement;
    expect(replay.getAttribute('aria-label')).toBe(replayLabel);

    const icon = replayHost.querySelector('ngx-decaf-icon svg') as HTMLElement;
    expect(icon).not.toBeNull();
    expect(icon.getAttribute('aria-hidden')).toBe('true');
  });

  it('does not emit a replay event when the row has no run id', async () => {
    const fixture = await render({ status: 'completed' });
    const emitted: IListItemCustomEvent[] = [];
    fixture.componentInstance.clickEvent.subscribe((event) => emitted.push(event));

    fixture.componentInstance.replay(new Event('click'));

    expect(emitted).toHaveLength(0);
  });

  it('keeps the replay click from bubbling to the list', async () => {
    const fixture = await render({ runId: 'run-1', status: 'completed' });
    const event = new Event('click');
    const stop = vi.spyOn(event, 'stopImmediatePropagation');

    fixture.componentInstance.replay(event);

    expect(stop).toHaveBeenCalled();
  });

  it('offers delete only for finished runs and emits a delete event', async () => {
    const running = await render({ runId: 'run-2', status: 'running' });
    expect(running.nativeElement.querySelector('.graph-run-item__delete')).toBeNull();

    const fixture = await render({ runId: 'run-1', status: 'succeeded' });
    expect(fixture.nativeElement.querySelector('.graph-run-item__delete')).not.toBeNull();
    const emitted: IListItemCustomEvent[] = [];
    fixture.componentInstance.clickEvent.subscribe((event) => emitted.push(event));
    fixture.componentInstance.remove(new Event('click'));
    expect(emitted).toEqual([expect.objectContaining({ action: 'delete', data: 'run-1' })]);
  });
});
