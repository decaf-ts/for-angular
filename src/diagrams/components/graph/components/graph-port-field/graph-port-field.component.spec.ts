/**
 * @module for-angular/graph/components/graph-port-field/graph-port-field.component.spec
 * @summary IDE-like code input routing contract (DECAF-50 round 2).
 * @description Proves the port field selects the `ngx-decaf-graph-code-editor` only for an input
 * port whose manifest declares `element.tag === 'code-editor'`, falls back to the
 * textarea/input fields otherwise, and emits the edited code with the correct
 * `useAsPort` state.
 */
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { PortDirection } from '@decaf-ts/as-graph/shared';

import {
  GraphPortFieldComponent,
  type GraphPortFieldConfig,
  type GraphPortFieldModeChange,
} from './graph-port-field.component';
import type { GraphPreviewContext } from './graph-preview';

/** Builds a port field config with the given overrides. */
function config(overrides: Partial<GraphPortFieldConfig> = {}): GraphPortFieldConfig {
  return {
    port: {
      property: 'code',
      name: 'code',
      direction: PortDirection.INPUT,
      label: 'Code',
      required: false,
      hidden: false,
    },
    label: 'Code',
    type: 'text',
    value: '',
    useAsPort: false,
    ...overrides,
  };
}

/** Builds a user-controlled non-code input port (value modes gated by metadata). */
function userControlledPort(overrides: Partial<GraphPortFieldConfig['port']> = {}): GraphPortFieldConfig['port'] {
  return {
    property: 'value',
    name: 'value',
    direction: PortDirection.INPUT,
    label: 'Value',
    required: false,
    hidden: false,
    type: 'text',
    graph: { direction: PortDirection.INPUT, userControlled: true },
    ...overrides,
  } as GraphPortFieldConfig['port'];
}

/** Mounts the port field with the given config and optional preview context. */
function render(
  field: GraphPortFieldConfig,
  previewContext: GraphPreviewContext | null = null,
  flat = false
): ComponentFixture<GraphPortFieldComponent> {
  TestBed.configureTestingModule({ imports: [TranslateModule.forRoot()], providers: [provideRouter([])] });
  const fixture = TestBed.createComponent(GraphPortFieldComponent);
  fixture.componentInstance.field = field;
  fixture.componentInstance.previewContext = previewContext;
  fixture.componentInstance.flat = flat;
  fixture.detectChanges();
  return fixture;
}

describe('GraphPortFieldComponent — IDE-like code input routing (DECAF-50 round 2)', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('reads the manifest element tag', () => {
    const fixture = render(
      config({
        port: {
          property: 'code',
          name: 'code',
          direction: PortDirection.INPUT,
          label: 'Code',
          required: false,
          hidden: false,
          element: { tag: 'code-editor', props: { name: 'code' } },
        } as GraphPortFieldConfig['port'],
      })
    );

    expect(fixture.componentInstance.elementTag()).toBe('code-editor');
  });

  it('routes a code-editor input port to the code editor in code mode', () => {
    const fixture = render(
      config({
        port: {
          property: 'code',
          name: 'code',
          direction: PortDirection.INPUT,
          label: 'Code',
          required: false,
          hidden: false,
          element: { tag: 'code-editor' },
        } as GraphPortFieldConfig['port'],
      })
    );

    expect(fixture.componentInstance.useCodeEditor()).toBe(true);
    expect(fixture.componentInstance.codeEditorMode()).toBe('code');
    expect(fixture.nativeElement.querySelector('ngx-decaf-graph-code-editor')).not.toBeNull();
  });

  it('does not route a plain input port to the code editor', () => {
    const fixture = render(config());

    expect(fixture.componentInstance.elementTag()).toBe('');
    expect(fixture.componentInstance.useCodeEditor()).toBe(false);
    expect(fixture.nativeElement.querySelector('ngx-decaf-graph-code-editor')).toBeNull();
  });

  it('never routes an output port to the code editor, even with the tag', () => {
    const fixture = render(
      config({
        port: {
          property: 'result',
          name: 'result',
          direction: PortDirection.OUTPUT,
          label: 'Result',
          required: false,
          hidden: false,
          element: { tag: 'code-editor' },
        } as GraphPortFieldConfig['port'],
      })
    );

    // routing is direction-gated, so the tag alone never renders an editor
    expect(fixture.componentInstance.useCodeEditor()).toBe(false);
    expect(fixture.nativeElement.querySelector('ngx-decaf-graph-code-editor')).toBeNull();
  });

  it('reports a formula code-editor tag as formula mode', () => {
    const fixture = render(
      config({
        port: {
          property: 'code',
          name: 'code',
          direction: PortDirection.INPUT,
          label: 'Code',
          required: false,
          hidden: false,
          element: { tag: 'formula-editor' },
        } as GraphPortFieldConfig['port'],
      })
    );

    expect(fixture.componentInstance.useCodeEditor()).toBe(false);
    expect(fixture.componentInstance.codeEditorMode()).toBe('formula');
  });

  it('marks a textarea field type', () => {
    const fixture = render(config({ type: 'textarea' }));
    expect(fixture.componentInstance.isTextarea()).toBe(true);
  });

  it('disables the ball when a direct input value is present and not connected', () => {
    const fixture = render(config({ value: 'const a = 1;' }));

    expect(fixture.componentInstance.ballDisabled()).toBe(true);

    fixture.componentInstance.toggleBall();
    fixture.detectChanges();

    expect(fixture.componentInstance.ballDisabled()).toBe(false);
  });

  it('selects the ball but keeps it disabled when a direct input value is present (R4-9)', () => {
    const fixture = render(config({ value: 'const a = 1;' }));

    expect(fixture.componentInstance.ballSelected()).toBe(true);
    expect(fixture.componentInstance.ballDisabled()).toBe(true);
    const ball = fixture.nativeElement.querySelector('ngx-decaf-button button') as HTMLButtonElement;
    expect(ball.classList.contains('bg-primary-500')).toBe(true);
    expect(ball.disabled).toBe(true);
  });

  it('does not select the ball for an empty input', () => {
    const fixture = render(config());

    expect(fixture.componentInstance.ballSelected()).toBe(false);
    expect(fixture.componentInstance.ballDisabled()).toBe(false);
  });

  it('emits the edited code and current useAsPort on code change', () => {
    const fixture = render(config());
    const emitted: { property: string; value: unknown; useAsPort: boolean }[] = [];
    fixture.componentInstance.fieldChange.subscribe((change) => emitted.push(change));

    fixture.componentInstance.onCodeChange('return $input.text;');

    expect(emitted).toEqual([{ property: 'code', value: 'return $input.text;', useAsPort: false }]);
  });

  it('seeds the editable value from the field value on init', () => {
    const fixture = render(config({ value: 'return 42;' }));

    expect(fixture.componentInstance._value()).toBe('return 42;');
  });

  it('ignores undefined value emissions so teardown never clears a bound field', () => {
    const fixture = render(config({ value: 'keep me' }));
    const changes: Array<{ property: string; value: unknown; useAsPort: boolean }> = [];
    fixture.componentInstance.fieldChange.subscribe((change) => changes.push(change));

    fixture.componentInstance.onValueChange(undefined);
    fixture.destroy();

    expect(changes).toEqual([]);
    expect(fixture.componentInstance._value()).toBe('keep me');
  });

  it('seeds a model-builder port with the saved definition and emits updated definitions', () => {
    const saved = { model: 'Order', instructions: 'Keep it short' };
    const modelBuilderPort = {
      property: 'structuredOutput',
      name: 'structuredOutput',
      direction: PortDirection.INPUT,
      label: 'Structured output',
      required: false,
      hidden: false,
      element: { tag: 'ngx-decaf-model-builder' },
    } as GraphPortFieldConfig['port'];
    const fixture = render(config({ port: modelBuilderPort, value: saved }));

    expect(fixture.componentInstance.useModelBuilder()).toBe(true);
    expect(fixture.componentInstance.definitionValue()).toEqual(saved);
    const fallback = fixture.nativeElement.querySelector('ion-textarea') as HTMLElement & { value?: string };
    expect(fallback.value).toContain('"model": "Order"');

    const changes: Array<{ property: string; value: unknown; useAsPort: boolean }> = [];
    fixture.componentInstance.fieldChange.subscribe((change) => changes.push(change));
    const next = { model: 'Order', instructions: 'Be brief' };
    fixture.componentInstance.onDefinitionChange(next);
    expect(changes).toEqual([{ property: 'structuredOutput', value: next, useAsPort: false }]);
  });

  describe('value-input modes for user-controlled inputs (§13)', () => {
    function userControlledConfig(overrides: Partial<GraphPortFieldConfig> = {}): GraphPortFieldConfig {
      return config({
        port: userControlledPort(),
        type: 'text',
        value: '',
        valueMode: 'literal',
        ...overrides,
      });
    }

    it('renders the fx toggle for a user-controlled non-code input', () => {
      const fixture = render(userControlledConfig());

      expect(fixture.componentInstance.valueModes()).toEqual(['port', 'literal', 'expression', 'template', 'formula']);
      expect(fixture.componentInstance.showFxToggle()).toBe(true);
      expect(fixture.nativeElement.querySelector('ngx-decaf-button button.italic')).not.toBeNull();
    });

    it('toggles expression <-> previous mode and switches to the code editor', () => {
      const fixture = render(userControlledConfig());
      const modes: GraphPortFieldModeChange[] = [];
      fixture.componentInstance.fieldModeChangeEvent.subscribe((change) => modes.push(change));

      expect(fixture.componentInstance.valueMode()).toBe('literal');
      expect(fixture.componentInstance.showValueCodeEditor()).toBe(false);

      fixture.componentInstance.toggleFx();
      fixture.detectChanges();

      expect(fixture.componentInstance.valueMode()).toBe('expression');
      expect(fixture.componentInstance.fxActive()).toBe(true);
      expect(fixture.componentInstance.showValueCodeEditor()).toBe(true);
      expect(fixture.componentInstance.valueCodeEditorMode()).toBe('code');
      expect(fixture.nativeElement.querySelector('ngx-decaf-graph-code-editor')).not.toBeNull();

      fixture.componentInstance.toggleFx();
      fixture.detectChanges();

      expect(fixture.componentInstance.valueMode()).toBe('literal');
      expect(fixture.componentInstance.fxActive()).toBe(false);
      expect(fixture.componentInstance.showValueCodeEditor()).toBe(false);
      expect(modes.map((change) => change.mode)).toEqual(['expression', 'literal']);
    });

    it('cannot preview a literal value', () => {
      const fixture = render(userControlledConfig({ value: 'hello' }));

      expect(fixture.componentInstance.valueMode()).toBe('literal');
      expect(fixture.componentInstance.canPreview()).toBe(false);
    });

    it('resolves template placeholders from the preview context', () => {
      const fixture = render(
        userControlledConfig({
          value: 'Hello {{ $input.name }}',
          valueMode: 'template',
        }),
        { input: { name: 'Ada' } }
      );

      expect(fixture.componentInstance.valueMode()).toBe('template');
      expect(fixture.componentInstance.canPreview()).toBe(true);
      expect(fixture.componentInstance.preview()).toEqual({ ok: true, text: 'Hello Ada' });
    });

    it('evaluates an expression preview with a context and reports errors without throwing', () => {
      const fixture = render(
        userControlledConfig({
          value: 'return $input.value * 2;',
          valueMode: 'expression',
        }),
        { input: { value: 21 } }
      );

      fixture.componentInstance.refreshPreview();
      const result = fixture.componentInstance.preview();

      expect(result?.ok).toBe(true);
      expect(result?.text).toBe('42');
      expect(result?.value).toBe(42);

      fixture.componentInstance.onCodeChange('return $input.value +');
      expect(() => fixture.componentInstance.refreshPreview()).not.toThrow();
      const error = fixture.componentInstance.preview();

      expect(error?.ok).toBe(false);
      expect(error?.text.length).toBeGreaterThan(0);
    });

    it('converts a value input to an upstream-connected port and emits the port mode', () => {
      const fixture = render(userControlledConfig({ value: 'hello' }));
      const modes: GraphPortFieldModeChange[] = [];
      const changes: Array<{ useAsPort: boolean }> = [];
      fixture.componentInstance.fieldModeChangeEvent.subscribe((change) => modes.push(change));
      fixture.componentInstance.fieldChange.subscribe((change) => changes.push(change));

      expect(fixture.componentInstance.canConvertToPort()).toBe(true);
      fixture.componentInstance.convertToPort();
      fixture.detectChanges();

      expect(fixture.componentInstance.valueMode()).toBe('port');
      expect(fixture.componentInstance.useAsPort()).toBe(true);
      expect(modes.at(-1)).toEqual({ property: 'value', mode: 'port', language: undefined });
      expect(changes.at(-1)?.useAsPort).toBe(true);
    });

    it('routes a ball click through the port value mode', () => {
      const fixture = render(config({ port: userControlledPort(), value: '', valueMode: 'literal' }));
      const modes: GraphPortFieldModeChange[] = [];
      fixture.componentInstance.fieldModeChangeEvent.subscribe((change) => modes.push(change));

      const ball = fixture.nativeElement.querySelector('ngx-decaf-button button') as HTMLButtonElement;
      expect(ball.disabled).toBe(false);
      ball.click();
      fixture.detectChanges();

      expect(fixture.componentInstance.valueMode()).toBe('port');
      expect(modes.at(-1)).toEqual({ property: 'value', mode: 'port', language: undefined });
    });
  });
});

describe('GraphPortFieldComponent — flat variant', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('renders a borderless row and reveals the mode chips on hover/focus while keeping them reachable', () => {
    const fixture = render(config({ port: userControlledPort(), value: '', valueMode: 'literal' }), null, true);

    const root = fixture.nativeElement.querySelector('div') as HTMLElement;
    expect(root.className.split(/\s+/)).toContain('group/field');
    expect(root.className).not.toContain('rounded-lg');
    const controls = fixture.nativeElement.querySelector('span[class*="group-hover/field"]') as HTMLElement;
    expect(controls).not.toBeNull();
    const buttons = Array.from(fixture.nativeElement.querySelectorAll('ngx-decaf-button button')) as HTMLButtonElement[];
    expect(buttons.length).toBeGreaterThan(0);
    expect(buttons.every((button) => !button.disabled)).toBe(true);
  });

  it('keeps the field card look by default', () => {
    const fixture = render(config({ port: userControlledPort(), value: '', valueMode: 'literal' }));
    const root = fixture.nativeElement.querySelector('div') as HTMLElement;
    expect(root.className).toContain('rounded-lg');
    expect(fixture.nativeElement.querySelector('span[class*="group-hover/field"]')).toBeNull();
  });
});
