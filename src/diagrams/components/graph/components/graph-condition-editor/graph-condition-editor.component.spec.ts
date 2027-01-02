/**
 * @module for-angular/graph/components/graph-condition-editor/graph-condition-editor.component.spec
 * @summary Graphical|code condition editing contract for if/while/until/switch
 * (DECAF-50 §13).
 * @description Proves the condition editor emits the shared
 * `ConditionExpression | CodeCondition` union: the graphical mode builds a
 * `ConditionExpression`, the code mode builds a `CodeCondition` with a
 * `javascript` language, and loading an existing condition restores its mode.
 */
import { Component, input, output } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { By } from '@angular/platform-browser';
import type { CodeCondition, ConditionExpression, SwitchCaseCondition } from '@decaf-ts/as-graph/shared';

import { GRAPH_CODE_EDITOR_COMPONENT } from '../feature-host/graph-feature-components';
import { GraphConditionEditorComponent, type GraphConditionEditorChange } from './graph-condition-editor.component';

/** Registered stub exposing a `code` input and a `codeChange` signal output. */
@Component({ selector: 'spec-condition-code-editor', standalone: true, template: '' })
class SpecConditionCodeEditorComponent {
  readonly code = input<string>('');
  readonly codeChange = output<string>();
  type(value: string): void {
    this.codeChange.emit(value);
  }
}

/**
 * Mounts the condition editor, optionally seeded with an existing condition.
 * @param [condition] - Optional existing condition to seed the editor with.
 * @return The mounted fixture.
 */
function render(
  condition: GraphConditionEditorChange['condition'] | null = null,
  inputProperties: string[] = []
): ComponentFixture<GraphConditionEditorComponent> {
  TestBed.configureTestingModule({ imports: [TranslateModule.forRoot()], providers: [provideRouter([])] });
  const fixture = TestBed.createComponent(GraphConditionEditorComponent);
  if (condition) {
    fixture.componentInstance.condition = condition;
  }
  fixture.componentInstance.inputProperties = inputProperties;
  fixture.detectChanges();
  return fixture;
}

/** Captures the last condition emitted by the editor. */
function capture(fixture: ComponentFixture<GraphConditionEditorComponent>): { last?: GraphConditionEditorChange } {
  const state: { last?: GraphConditionEditorChange } = {};
  fixture.componentInstance.conditionChange.subscribe((change) => {
    state.last = change;
  });
  return state;
}

function event(value: string): Event {
  return { target: { value } } as unknown as Event;
}

describe('GraphConditionEditorComponent — graphical|code condition (DECAF-50 §13)', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('defaults to graphical mode with an invalid empty condition', () => {
    const fixture = render();

    expect(fixture.componentInstance.mode()).toBe('graphical');
    expect(fixture.componentInstance.isValid()).toBe(false);
  });

  it('emits a graphical ConditionExpression', () => {
    const fixture = render();
    const emitted = capture(fixture);

    fixture.componentInstance.onLeftPathChange(event('value'));
    fixture.componentInstance.onOpChange(event('gt'));
    fixture.componentInstance.onRightValueChange(event('10'));

    expect(emitted.last?.condition).toEqual({
      op: 'gt',
      left: { path: 'value' },
      right: { const: 10 },
    });
    expect(emitted.last?.valid).toBe(true);
  });

  it('emits an exists ConditionExpression without a right operand', () => {
    const fixture = render();
    const emitted = capture(fixture);

    fixture.componentInstance.onLeftPathChange(event('value'));
    fixture.componentInstance.onOpChange(event('exists'));

    expect(emitted.last?.condition).toEqual({
      op: 'exists',
      value: { path: 'value' },
    });
    expect(fixture.componentInstance.isExists()).toBe(true);
  });

  it('emits a CodeCondition in code mode', () => {
    const fixture = render();
    const emitted = capture(fixture);

    fixture.componentInstance.setMode('code');
    fixture.componentInstance.onCodeChange('return $input.value > 0;');

    expect(emitted.last?.condition).toEqual({
      type: 'code',
      code: 'return $input.value > 0;',
      language: 'javascript',
    });
    expect(emitted.last?.valid).toBe(true);
  });

  it('treats empty code as invalid', () => {
    const fixture = render();
    const emitted = capture(fixture);

    fixture.componentInstance.setMode('code');
    fixture.componentInstance.onCodeChange('   ');

    expect(emitted.last?.valid).toBe(false);
  });

  it('restores code mode and body from an existing CodeCondition', () => {
    const fixture = render({
      type: 'code',
      code: 'return true;',
      language: 'javascript',
    });

    expect(fixture.componentInstance.mode()).toBe('code');
    expect(fixture.componentInstance.code()).toBe('return true;');
  });

  it('restores graphical mode from an existing ConditionExpression', () => {
    const fixture = render({
      op: 'eq',
      left: { path: 'status' },
      right: { const: 'done' },
    });

    expect(fixture.componentInstance.mode()).toBe('graphical');
    expect(fixture.componentInstance.leftPath()).toBe('status');
    expect(fixture.componentInstance.op()).toBe('eq');
    expect(fixture.componentInstance.rightValue()).toBe('done');
  });

  it('localizes operator labels through the fallback map', () => {
    const fixture = render();
    const labels = fixture.componentInstance.operators.map((operator) => operator.label);

    expect(labels).toContain('greater than (>)');
    expect(labels).toContain('exists (not null/undefined)');
  });

  describe('mode conversion, free-text properties and port delegation (§13)', () => {
    it('falls back to a free-text property input when no choices are supplied', () => {
      const fixture = render();

      expect(fixture.componentInstance.hasPropertyChoices()).toBe(false);
      expect(fixture.nativeElement.querySelectorAll('[role="tabpanel"] ngx-decaf-input')).toHaveLength(2);
      expect(fixture.nativeElement.querySelectorAll('[role="tabpanel"] ngx-decaf-select')).toHaveLength(1);
    });

    it('renders a property select when choices are supplied', () => {
      const fixture = render(null, ['value', 'status']);

      expect(fixture.componentInstance.hasPropertyChoices()).toBe(true);
      expect(fixture.nativeElement.querySelectorAll('[role="tabpanel"] ngx-decaf-input')).toHaveLength(1);
      expect(fixture.nativeElement.querySelectorAll('[role="tabpanel"] ngx-decaf-select')).toHaveLength(2);
    });

    it('seeds code from the graphical form when switching Graphical -> Code', () => {
      const fixture = render();
      const emitted = capture(fixture);

      fixture.componentInstance.onLeftPathChange(event('value'));
      fixture.componentInstance.onOpChange(event('gt'));
      fixture.componentInstance.onRightValueChange(event('10'));
      fixture.componentInstance.setMode('code');

      expect(fixture.componentInstance.mode()).toBe('code');
      expect(fixture.componentInstance.code()).toBe('return ($input["value"] > 10);');
      expect(emitted.last?.condition).toEqual({
        type: 'code',
        code: 'return ($input["value"] > 10);',
        language: 'javascript',
      });
    });

    it('parses a simple comparison when switching Code -> Graphical', () => {
      const fixture = render();

      fixture.componentInstance.setMode('code');
      fixture.componentInstance.onCodeChange('return $input.value > 10;');
      fixture.componentInstance.setMode('graphical');

      expect(fixture.componentInstance.mode()).toBe('graphical');
      expect(fixture.componentInstance.modeError()).toBe('');
      expect(fixture.componentInstance.leftPath()).toBe('value');
      expect(fixture.componentInstance.op()).toBe('gt');
      expect(fixture.componentInstance.rightValue()).toBe('10');
    });

    it('loads a composite and/or/not condition without corruption and converts it to code', () => {
      const composite: ConditionExpression = {
        op: 'and',
        conditions: [
          {
            op: 'or',
            conditions: [
              { op: 'eq', left: { path: 'a' }, right: { const: 1 } },
              { op: 'eq', left: { path: 'b' }, right: { const: 2 } },
            ],
          },
          { op: 'not', condition: { op: 'exists', value: { path: 'c' } } },
        ],
      } as ConditionExpression;
      const fixture = render(composite as SwitchCaseCondition);
      const emitted = capture(fixture);

      expect(fixture.componentInstance.isComposite()).toBe(true);
      expect(fixture.componentInstance.composite()).toEqual(composite);
      expect(fixture.componentInstance.compositeJson()).toContain('"and"');
      expect(fixture.componentInstance.isValid()).toBe(true);

      fixture.componentInstance.convertCompositeToCode();

      expect(fixture.componentInstance.mode()).toBe('code');
      expect(fixture.componentInstance.composite()).toBeNull();
      expect(fixture.componentInstance.code()).toContain('&&');
      expect(fixture.componentInstance.code()).toContain('||');
      expect(fixture.componentInstance.code()).toContain('!');
      const condition = emitted.last?.condition as CodeCondition;
      expect(condition.type).toBe('code');
      expect(condition.language).toBe('javascript');
      expect(condition.code).toBe(fixture.componentInstance.code());
    });

    it('suppresses editing and stays valid while the condition is delegated to a port', () => {
      const fixture = render();
      fixture.componentInstance.portAvailable = true;
      fixture.componentInstance.portDelegated = true;
      fixture.detectChanges();

      expect(fixture.componentInstance.isValid()).toBe(true);
      expect(fixture.nativeElement.querySelector('[role="tabpanel"] p')).not.toBeNull();
      expect(fixture.nativeElement.querySelector('[role="tabpanel"] ngx-decaf-input')).toBeNull();
      expect(fixture.nativeElement.querySelector('[role="tabpanel"] ngx-decaf-select')).toBeNull();
      expect(fixture.nativeElement.querySelector('ngx-decaf-graph-code-editor')).toBeNull();
    });

    it('previews a code condition against sample input and reports errors without throwing', () => {
      const fixture = render();
      fixture.componentInstance.previewContext = { input: { value: 5 } };
      fixture.componentInstance.setMode('code');
      fixture.componentInstance.onCodeChange('return $input.value > 0;');

      fixture.componentInstance.refreshPreview();
      expect(fixture.componentInstance.preview()).toEqual({ ok: true, text: 'true', value: true });

      fixture.componentInstance.onCodeChange('return $input.value >');
      expect(() => fixture.componentInstance.refreshPreview()).not.toThrow();
      expect(fixture.componentInstance.preview()?.ok).toBe(false);
    });
  });

  it('stores and emits text typed in the registered code editor', async () => {
    TestBed.configureTestingModule({
      imports: [GraphConditionEditorComponent, TranslateModule.forRoot()],
      providers: [{ provide: GRAPH_CODE_EDITOR_COMPONENT, useValue: SpecConditionCodeEditorComponent }, provideRouter([])],
    });
    const fixture = TestBed.createComponent(GraphConditionEditorComponent);
    fixture.componentInstance.condition = { type: 'code', code: 'return true;', language: 'javascript' };
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    const editor = fixture.debugElement.query(By.directive(SpecConditionCodeEditorComponent))
      .componentInstance as SpecConditionCodeEditorComponent;
    const emitted: GraphConditionEditorChange[] = [];
    fixture.componentInstance.conditionChange.subscribe((change) => emitted.push(change));

    expect(editor.code()).toBe('return true;');
    editor.type('return false;');
    fixture.detectChanges();

    expect(fixture.componentInstance.code()).toBe('return false;');
    expect(emitted.at(-1)?.condition).toEqual({ type: 'code', code: 'return false;', language: 'javascript' });
    fixture.destroy();
  });
});
