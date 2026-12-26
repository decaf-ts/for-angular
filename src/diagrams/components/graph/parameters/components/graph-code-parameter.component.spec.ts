/**
 * @module for-angular/graph/parameters/components/graph-code-parameter.component.spec
 * @summary Contract spec of the code-parameter renderer with a registered code editor.
 * @description Proves the renderer forwards its value to the registered editor and emits typed
 * text through `valueChange`, treating an empty document as `undefined`.
 */
import { Component, input, output } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import type { GraphParameterDefinition } from '@decaf-ts/as-graph/shared';
import { GRAPH_CODE_EDITOR_COMPONENT } from '../../components/feature-host/graph-feature-components';
import { GraphCodeParameterComponent } from './graph-code-parameter.component';

/** Registered stub exposing a `code` input and a `codeChange` signal output. */
@Component({ selector: 'spec-parameter-code-editor', standalone: true, template: '' })
class SpecParameterCodeEditorComponent {
  readonly code = input<string>('');
  readonly codeChange = output<string>();
  type(value: string): void {
    this.codeChange.emit(value);
  }
}

async function render(value: string | undefined): Promise<ComponentFixture<GraphCodeParameterComponent>> {
  await TestBed.configureTestingModule({
    imports: [GraphCodeParameterComponent],
    providers: [{ provide: GRAPH_CODE_EDITOR_COMPONENT, useValue: SpecParameterCodeEditorComponent }],
  }).compileComponents();
  const fixture = TestBed.createComponent(GraphCodeParameterComponent);
  fixture.componentRef.setInput('parameter', { id: 'code', type: 'code', label: 'Code' } as unknown as GraphParameterDefinition);
  fixture.componentRef.setInput('value', value);
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
  return fixture;
}

describe('GraphCodeParameterComponent', () => {
  afterEach(() => TestBed.resetTestingModule());

  it('loads the current value without emitting and emits the typed code', async () => {
    const fixture = await render('return 1;');
    const editor = fixture.debugElement.query(By.directive(SpecParameterCodeEditorComponent))
      .componentInstance as SpecParameterCodeEditorComponent;
    const emitted: unknown[] = [];
    fixture.componentInstance.valueChange.subscribe((value) => emitted.push(value));

    expect(editor.code()).toBe('return 1;');
    expect(emitted).toEqual([]);

    editor.type('return 2;');
    fixture.detectChanges();

    expect(emitted).toEqual(['return 2;']);
    fixture.destroy();
  });

  it('emits undefined for an empty document', async () => {
    const fixture = await render('return 1;');
    const editor = fixture.debugElement.query(By.directive(SpecParameterCodeEditorComponent))
      .componentInstance as SpecParameterCodeEditorComponent;
    const emitted: unknown[] = [];
    fixture.componentInstance.valueChange.subscribe((value) => emitted.push(value));

    editor.type('');
    fixture.detectChanges();

    expect(emitted).toEqual([undefined]);
    fixture.destroy();
  });
});
