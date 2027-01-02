/**
 * @module for-angular/graph/components/feature-host/graph-code-editor-host.component.spec
 * @summary Contract spec of the `ngx-decaf-graph-code-editor` host (BUG-26-12-2026-05).
 * @description Proves the host subscribes to the registered editor after the first render, forwards
 * only declared inputs, supports both `codeChange` outputs and `code` model signals, emits without
 * looping when the value returns through `[code]`, keeps the editor cursor, and unsubscribes on
 * destroy. Also proves the port field stores and emits the typed text through the real editor.
 */
import { Component, EventEmitter, Input, Output, Type, input, output } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { TranslateModule } from '@ngx-translate/core';
import { PortDirection } from '@decaf-ts/as-graph/shared';
import { DcfCodeEditorComponent } from '@decaf-ts/for-angular/code-editor';
import { GraphPortFieldComponent, type GraphPortFieldConfig } from '../graph-port-field/graph-port-field.component';
import { GraphCodeEditorHostComponent } from './graph-code-editor-host.component';
import { GRAPH_CODE_EDITOR_COMPONENT } from './graph-feature-components';

/** Registered stub whose `codeChange` is a signal `output()`. */
@Component({ selector: 'spec-output-code-editor', standalone: true, template: '' })
class SpecOutputCodeEditorComponent {
  readonly code = input<string>('');
  readonly codeChange = output<string>();
  type(value: string): void {
    this.codeChange.emit(value);
  }
}

/** Registered stub whose `codeChange` is an `EventEmitter` output. */
@Component({ selector: 'spec-emitter-code-editor', standalone: true, template: '' })
class SpecEmitterCodeEditorComponent {
  @Input() code = '';
  @Output() codeChange = new EventEmitter<string>();
  type(value: string): void {
    this.codeChange.emit(value);
  }
}

/** Registered stub declaring only the `code` input. */
@Component({ selector: 'spec-minimal-code-editor', standalone: true, template: '' })
class SpecMinimalCodeEditorComponent {
  readonly code = input<string>('');
}

/** Registered stub exposing a hand-written subscription handle to observe unsubscription. */
@Component({ selector: 'spec-manual-code-editor', standalone: true, template: '' })
class SpecManualCodeEditorComponent {
  readonly code = input<string>('');
  readonly listeners = new Set<(value: string) => void>();
  readonly codeChange = {
    subscribe: (next: (value: string) => void) => {
      this.listeners.add(next);
      return {
        unsubscribe: () => {
          this.listeners.delete(next);
        },
      };
    },
  };
  type(value: string): void {
    this.listeners.forEach((listener) => listener(value));
  }
}

interface HostInputs {
  mode?: 'formula' | 'code';
  code?: string;
  placeholder?: string;
  ariaLabel?: string;
}

interface EditorInternals {
  view: {
    state: {
      doc: { toString(): string };
      selection: { main: { head: number; anchor: number } };
    };
    dispatch(spec: unknown): void;
  } | null;
}

async function mountHost(
  component: Type<unknown> | null,
  inputs: HostInputs = {}
): Promise<ComponentFixture<GraphCodeEditorHostComponent>> {
  TestBed.resetTestingModule();
  await TestBed.configureTestingModule({
    imports: [GraphCodeEditorHostComponent, TranslateModule.forRoot()],
    providers: component ? [{ provide: GRAPH_CODE_EDITOR_COMPONENT, useValue: component }] : [],
  }).compileComponents();
  const fixture = TestBed.createComponent(GraphCodeEditorHostComponent);
  for (const [key, value] of Object.entries(inputs)) fixture.componentRef.setInput(key, value);
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
  return fixture;
}

async function editorOf(fixture: ComponentFixture<unknown>): Promise<DcfCodeEditorComponent> {
  let editor: DcfCodeEditorComponent | undefined;
  await vi.waitFor(() => {
    editor = fixture.debugElement.query(By.directive(DcfCodeEditorComponent))?.componentInstance as
      | DcfCodeEditorComponent
      | undefined;
    expect(editor).toBeTruthy();
    expect(Boolean((editor as unknown as EditorInternals).view || editor?.showFallback())).toBe(true);
  });
  fixture.detectChanges();
  return editor as DcfCodeEditorComponent;
}

describe('GraphCodeEditorHostComponent', () => {
  let rangeGetClientRects: Range['getClientRects'] | undefined;

  beforeAll(() => {
    rangeGetClientRects = Range.prototype.getClientRects;
    if (!rangeGetClientRects) {
      Object.defineProperty(Range.prototype, 'getClientRects', {
        configurable: true,
        value: () => [] as unknown as DOMRectList,
      });
    }
  });

  afterAll(() => {
    if (!rangeGetClientRects) delete (Range.prototype as Partial<Range>).getClientRects;
  });

  afterEach(() => TestBed.resetTestingModule());

  it('forwards typing from a registered component with a signal output', async () => {
    const fixture = await mountHost(SpecOutputCodeEditorComponent);
    const emitted: string[] = [];
    fixture.componentInstance.codeChange.subscribe((value) => emitted.push(value));
    const editor = fixture.debugElement.query(By.directive(SpecOutputCodeEditorComponent))
      .componentInstance as SpecOutputCodeEditorComponent;

    editor.type('return 1;');

    expect(emitted).toEqual(['return 1;']);
    fixture.destroy();
  });

  it('forwards typing from a registered component with an EventEmitter output', async () => {
    const fixture = await mountHost(SpecEmitterCodeEditorComponent);
    const emitted: string[] = [];
    fixture.componentInstance.codeChange.subscribe((value) => emitted.push(value));
    const editor = fixture.debugElement.query(By.directive(SpecEmitterCodeEditorComponent))
      .componentInstance as SpecEmitterCodeEditorComponent;

    editor.type('return 2;');

    expect(emitted).toEqual(['return 2;']);
    fixture.destroy();
  });

  it('forwards typing from the real DcfCodeEditorComponent model()', async () => {
    const fixture = await mountHost(DcfCodeEditorComponent, { code: 'const a = 1;' });
    const editor = await editorOf(fixture);
    const emitted: string[] = [];
    fixture.componentInstance.codeChange.subscribe((value) => emitted.push(value));

    editor.code.set('const a = 2;');
    await fixture.whenStable();

    expect(emitted).toEqual(['const a = 2;']);
    fixture.destroy();
  });

  it('forwards only the inputs the registered component declares', async () => {
    const errors: string[] = [];
    const spy = vi.spyOn(console, 'error').mockImplementation((...args: unknown[]) => {
      errors.push(args.map(String).join(' '));
    });
    try {
      const fixture = await mountHost(SpecMinimalCodeEditorComponent, {
        mode: 'formula',
        code: 'x',
        placeholder: 'p',
        ariaLabel: 'Editor',
      });

      expect(fixture.componentInstance.outletInputs()).toEqual({ code: 'x' });
      expect(errors.join('\n')).not.toContain('NG0303');
      fixture.destroy();
    } finally {
      spy.mockRestore();
    }
  });

  it('forwards all four inputs to the real editor, which declares them', async () => {
    const fixture = await mountHost(DcfCodeEditorComponent, {
      mode: 'formula',
      code: 'x',
      placeholder: 'p',
      ariaLabel: 'Editor',
    });
    await editorOf(fixture);

    expect(fixture.componentInstance.outletInputs()).toEqual({
      mode: 'formula',
      code: 'x',
      placeholder: 'p',
      ariaLabel: 'Editor',
    });
    fixture.destroy();
  });

  it('forwards height and minHeight only when set', async () => {
    const fixture = await mountHost(DcfCodeEditorComponent, { code: 'x' });
    await editorOf(fixture);
    expect(fixture.componentInstance.outletInputs()).not.toHaveProperty('height');
    expect(fixture.componentInstance.outletInputs()).not.toHaveProperty('minHeight');

    fixture.componentRef.setInput('height', '320px');
    fixture.componentRef.setInput('minHeight', '320px');
    expect(fixture.componentInstance.outletInputs()).toMatchObject({ height: '320px', minHeight: '320px' });
    fixture.destroy();
  });

  it('does not emit when the host loads code', async () => {
    const fixture = await mountHost(DcfCodeEditorComponent, { code: 'const a = 1;' });
    await editorOf(fixture);
    const emitted: string[] = [];
    fixture.componentInstance.codeChange.subscribe((value) => emitted.push(value));

    fixture.componentRef.setInput('code', 'const loaded = true;');
    fixture.detectChanges();
    await fixture.whenStable();

    expect(emitted).toEqual([]);
    fixture.destroy();
  });

  it('does not loop when the emitted value returns through [code] and keeps the cursor', async () => {
    const fixture = await mountHost(DcfCodeEditorComponent, { code: 'const a = 1;' });
    const editor = await editorOf(fixture);
    const view = (editor as unknown as EditorInternals).view!;
    const emitted: string[] = [];
    fixture.componentInstance.codeChange.subscribe((value) => emitted.push(value));

    view.dispatch({ changes: { from: 6, insert: 'x' }, selection: { anchor: 7 } });
    fixture.detectChanges();
    expect(emitted).toEqual(['const xa = 1;']);
    expect(view.state.selection.main.head).toBe(7);

    fixture.componentRef.setInput('code', emitted[0]);
    fixture.detectChanges();
    await fixture.whenStable();

    expect(emitted).toEqual(['const xa = 1;']);
    expect(view.state.doc.toString()).toBe('const xa = 1;');
    expect(view.state.selection.main.head).toBe(7);
    fixture.destroy();
  });

  it('shows a value changed from outside', async () => {
    const fixture = await mountHost(DcfCodeEditorComponent, { code: 'const a = 1;' });
    const editor = await editorOf(fixture);
    const view = (editor as unknown as EditorInternals).view!;

    fixture.componentRef.setInput('code', 'let b = 2;');
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(editor.code()).toBe('let b = 2;');
    expect(view.state.doc.toString()).toBe('let b = 2;');
    fixture.destroy();
  });

  it('does not throw when destroyed before the first render', () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      imports: [GraphCodeEditorHostComponent],
      providers: [{ provide: GRAPH_CODE_EDITOR_COMPONENT, useValue: SpecOutputCodeEditorComponent }],
    });
    const fixture = TestBed.createComponent(GraphCodeEditorHostComponent);

    expect(() => fixture.destroy()).not.toThrow();
  });

  it('unsubscribes from the registered component on destroy', async () => {
    const fixture = await mountHost(SpecManualCodeEditorComponent);
    const editor = fixture.debugElement.query(By.directive(SpecManualCodeEditorComponent))
      .componentInstance as SpecManualCodeEditorComponent;
    const emitted: string[] = [];
    fixture.componentInstance.codeChange.subscribe((value) => emitted.push(value));

    editor.type('first');
    expect(emitted).toEqual(['first']);
    expect(editor.listeners.size).toBe(1);

    fixture.destroy();
    expect(editor.listeners.size).toBe(0);
    editor.type('after destroy');
    expect(emitted).toEqual(['first']);
  });

  it('replaces the subscription when activated twice', async () => {
    const fixture = await mountHost(SpecManualCodeEditorComponent);
    const editor = fixture.debugElement.query(By.directive(SpecManualCodeEditorComponent))
      .componentInstance as SpecManualCodeEditorComponent;
    const emitted: string[] = [];
    fixture.componentInstance.codeChange.subscribe((value) => emitted.push(value));

    fixture.componentInstance.onComponentActivate(editor);
    editor.type('once');

    expect(emitted).toEqual(['once']);
    expect(editor.listeners.size).toBe(1);
    fixture.destroy();
  });

  it('keeps the textarea fallback without a registered component', async () => {
    const fixture = await mountHost(null);
    const emitted: string[] = [];
    fixture.componentInstance.codeChange.subscribe((value) => emitted.push(value));

    expect(fixture.nativeElement.querySelector('ion-textarea')).not.toBeNull();
    fixture.componentInstance.onFallbackInput({ target: { value: 'return 2;' } } as unknown as Event);
    expect(emitted).toEqual(['return 2;']);
    fixture.destroy();
  });

  it('lets the port field receive, store and emit the text typed in the real editor', async () => {
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [GraphPortFieldComponent, TranslateModule.forRoot()],
      providers: [{ provide: GRAPH_CODE_EDITOR_COMPONENT, useValue: DcfCodeEditorComponent }],
    }).compileComponents();
    const fixture = TestBed.createComponent(GraphPortFieldComponent);
    fixture.componentInstance.field = {
      port: {
        property: 'code',
        name: 'code',
        direction: PortDirection.INPUT,
        label: 'Code',
        required: false,
        hidden: false,
        element: { tag: 'code-editor' },
      } as GraphPortFieldConfig['port'],
      label: 'Code',
      type: 'text',
      value: 'return 1;',
      useAsPort: false,
    };
    const changes: Array<{ property: string; value: unknown; useAsPort: boolean }> = [];
    fixture.componentInstance.fieldChange.subscribe((change) => changes.push(change));
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    const editor = await editorOf(fixture);

    expect(editor.code()).toBe('return 1;');
    expect(changes).toEqual([]);

    editor.code.set('return 2;');
    fixture.detectChanges();
    await fixture.whenStable();

    expect(fixture.componentInstance._value()).toBe('return 2;');
    expect(changes).toEqual([{ property: 'code', value: 'return 2;', useAsPort: false }]);
    fixture.destroy();
  });
});
