/**
 * @module for-angular/graph/components/graph-node-edit-modal/graph-node-edit-modal-disable.spec
 * @summary SAA-2600 (UI2/P1-11) Settings → Disable node toggle in the node edit modal.
 * @description Proves the editor modal prefills the document-carried `disabled`
 * flag, exposes a Settings toggle, and forwards the resulting optional
 * `disabled` field on the `GraphNodeEditResult` it dismisses with, so the canvas
 * and the inspector inline save can write it into the canonical document.
 */
import { vi, type Mock } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { ModalController } from '@ionic/angular';
import type { GraphParameterDefinition } from '@decaf-ts/as-graph/shared';

import { GraphNodeEditModalComponent, type GraphNodeEditResult } from './graph-node-edit-modal.component';
import type { GraphDemoNodeData } from '../../types';

function nodeData(): GraphDemoNodeData {
  return {
    title: 'Code',
    description: 'Runs a JavaScript snippet',
    kind: 'core.flow.log',
    labels: [],
    sourceClass: 'LogGraphNode',
    ports: [],
  };
}

interface Rendered {
  fixture: ComponentFixture<GraphNodeEditModalComponent>;
  dismiss: Mock;
}

/** Mounts the modal with the given document-carried disabled state. */
function render(disabled?: boolean, parameterDefs: GraphParameterDefinition[] = []): Rendered {
  const dismiss = vi.fn();
  TestBed.configureTestingModule({
    imports: [TranslateModule.forRoot()],
    providers: [{ provide: ModalController, useValue: { dismiss } }, provideRouter([])],
  });
  const fixture = TestBed.createComponent(GraphNodeEditModalComponent);
  fixture.componentRef.setInput('nodeId', 'node-1');
  fixture.componentRef.setInput('nodeData', nodeData());
  fixture.componentRef.setInput('nodeInstance', {
    id: 'node-1',
    kind: 'core.flow.log',
    parameters: {},
    ...(disabled === undefined ? {} : { disabled }),
  });
  fixture.componentRef.setInput('parameterDefs', parameterDefs);
  fixture.detectChanges();
  return { fixture, dismiss };
}

function savedResult(dismiss: Mock): GraphNodeEditResult {
  expect(dismiss).toHaveBeenCalledTimes(1);
  return dismiss.mock.calls[0][0] as GraphNodeEditResult;
}

describe('GraphNodeEditModalComponent — Settings → Disable node (UI2/P1-11)', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('renders the Settings disable toggle', () => {
    const { fixture } = render();
    const toggle = (fixture.nativeElement as HTMLElement).querySelector('[data-node-disable-toggle]');
    expect(toggle).not.toBeNull();
  });

  it('prefills the toggle from the document-carried disabled state and round-trips it on save', () => {
    const { fixture, dismiss } = render(true);

    expect(fixture.componentInstance.disabled()).toBe(true);

    fixture.componentInstance.save();
    expect(savedResult(dismiss).disabled).toBe(true);
  });

  it('writes disabled:false when the toggle is turned off', () => {
    const { fixture, dismiss } = render(true);

    fixture.componentInstance.onDisabledChange(false);
    fixture.componentInstance.save();

    expect(savedResult(dismiss).disabled).toBe(false);
  });

  it('writes disabled:true when the toggle is turned on', () => {
    const { fixture, dismiss } = render(false);

    expect(fixture.componentInstance.disabled()).toBe(false);

    fixture.componentInstance.onDisabledChange(true);
    fixture.componentInstance.save();

    expect(savedResult(dismiss).disabled).toBe(true);
  });

  it('always forwards a boolean disabled field on the edit result', () => {
    const { fixture, dismiss } = render();

    fixture.componentInstance.save();

    expect(typeof savedResult(dismiss).disabled).toBe('boolean');
  });
});
