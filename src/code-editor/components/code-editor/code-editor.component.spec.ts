import { isSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { EditorView } from '@codemirror/view';
import { forEachDiagnostic } from '@codemirror/lint';
import type { EditorState } from '@codemirror/state';
import { AngularEngineKeys, NgxMediaService, WindowColorSchemes } from '@decaf-ts/for-angular';
import { DcfCodeEditorComponent } from './code-editor.component';
import { codeEditorSyntaxTokens, codeEditorTheme } from './theme';
import { firstValueFrom } from 'rxjs';

interface IEditorViewProbe {
  readonly state: EditorState;
  dispatch(spec: unknown): void;
  destroy(): void;
}

interface IEditorWithView {
  view: IEditorViewProbe | null;
}

async function render(
  inputs: Partial<{
    mode: 'formula' | 'code';
    code: string;
    placeholder: string;
    ariaLabel: string;
    className: string;
    height: string;
    minHeight: string;
    enableDarkMode: boolean;
  }> = {}
): Promise<ComponentFixture<DcfCodeEditorComponent>> {
  await TestBed.configureTestingModule({
    imports: [DcfCodeEditorComponent, TranslateModule.forRoot()],
  }).compileComponents();
  const fixture = TestBed.createComponent(DcfCodeEditorComponent);
  for (const [key, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(key, value);
  }
  fixture.detectChanges();
  await fixture.whenStable();
  await vi.waitFor(() => {
    const component = fixture.componentInstance as unknown as IEditorWithView;
    expect(Boolean(component.view || fixture.componentInstance.showFallback())).toBe(true);
  });
  fixture.detectChanges();
  return fixture;
}

function editorView(component: DcfCodeEditorComponent): IEditorViewProbe {
  const view = (component as unknown as IEditorWithView).view;
  if (!view) throw new Error('Expected a mounted CodeMirror view');
  return view;
}

function expectSlotRendered(classes: string, root: HTMLElement): void {
  const tokens = classes.split(/\s+/).filter(Boolean);
  const rendered = Array.from(root.querySelectorAll<HTMLElement>('*')).find((element) =>
    tokens.every((token) => element.classList.contains(token))
  );
  expect(rendered, `theme slot classes: ${classes}`).toBeTruthy();
  for (const token of tokens) expect(rendered?.classList.contains(token), `${classes} -> ${token}`).toBe(true);
}

describe('DcfCodeEditorComponent', () => {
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

  it('exposes the IDecafComponent contract members as signals', async () => {
    const fixture = await render();
    const component = fixture.componentInstance;

    for (const member of [
      'mode',
      'code',
      'placeholder',
      'ariaLabel',
      'className',
      'height',
      'minHeight',
      'uid',
      'locale',
      'refreshing',
      'handlers',
      'events',
      'enableDarkMode',
    ] as const) {
      expect(isSignal(component[member]), member).toBe(true);
    }
  });

  it('exposes writable handler and event registries for model rendering', async () => {
    const fixture = await render();
    const component = fixture.componentInstance;
    expect(component.handlers()).toEqual({});
    expect(component.events()).toEqual({});
    const handler = vi.fn();
    component.handlers.set({ render: handler });
    component.events.set({ change: handler });
    expect(component.handlers()).toEqual({ render: handler });
    expect(component.events()).toEqual({ change: handler });
  });

  it('joins the theme host classes with the caller className in elementClass', async () => {
    const fixture = await render({ className: 'caller-width' });
    const component = fixture.componentInstance;
    const host = fixture.nativeElement.querySelector('.dcf-code-editor-host') as HTMLElement;

    expect(component.elementClass).toContain(codeEditorTheme.host);
    expect(component.elementClass).toContain('caller-width');
    for (const token of component.elementClass.split(/\s+/).filter(Boolean)) {
      expect(host.classList.contains(token)).toBe(true);
    }
  });

  it('defaults to code mode with an empty document', async () => {
    const fixture = await render();

    expect(fixture.componentInstance.mode()).toBe('code');
    expect(fixture.componentInstance.code()).toBe('');
  });

  it('mounts a real CodeMirror editor into the host', async () => {
    const fixture = await render({ code: 'const a = 1;' });
    const host = fixture.nativeElement.querySelector('.dcf-code-editor-host') as HTMLElement;
    expect(host.querySelector('.cm-editor')).not.toBeNull();
    expect(fixture.componentInstance.showFallback()).toBe(false);
  });

  it('seeds the editor with the initial code input', async () => {
    const fixture = await render({ code: 'const a = 1;' });
    const content = fixture.nativeElement.querySelector('.cm-content') as HTMLElement;

    expect(content.textContent).toContain('const a = 1;');
  });

  it('adds line numbers and the lint gutter in code mode', async () => {
    const fixture = await render({ mode: 'code', code: 'const a = 1;' });

    expect(fixture.nativeElement.querySelector('.cm-lineNumbers')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('.cm-gutter-lint')).not.toBeNull();
  });

  it('skips line numbers and the lint gutter in formula mode', async () => {
    const fixture = await render({ mode: 'formula', code: 'a + b' });

    expect(fixture.nativeElement.querySelector('.cm-lineNumbers')).toBeNull();
    expect(fixture.nativeElement.querySelector('.cm-gutter-lint')).toBeNull();
  });

  it('marks the host as formula in formula mode only', async () => {
    const formula = await render({ mode: 'formula' });
    expect(formula.nativeElement.querySelector('.dcf-code-editor-host--formula')).not.toBeNull();

    TestBed.resetTestingModule();
    const code = await render({ mode: 'code' });
    expect(code.nativeElement.querySelector('.dcf-code-editor-host--formula')).toBeNull();
  });

  it('reconfigures the live view when the mode changes', async () => {
    const fixture = await render({ mode: 'code' });
    const view = editorView(fixture.componentInstance);

    expect(fixture.nativeElement.querySelector('.cm-lineNumbers')).not.toBeNull();
    fixture.componentRef.setInput('mode', 'formula');
    fixture.detectChanges();
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('.cm-lineNumbers')).toBeNull();
    expect(fixture.nativeElement.querySelector('.cm-gutter-lint')).toBeNull();

    fixture.componentRef.setInput('mode', 'code');
    fixture.detectChanges();
    await fixture.whenStable();
    expect(editorView(fixture.componentInstance)).toBe(view);
    expect(fixture.nativeElement.querySelector('.cm-lineNumbers')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('.cm-gutter-lint')).not.toBeNull();
  });

  it('emits codeChange when the document changes in the editor', async () => {
    const fixture = await render({ code: 'const a = 1;' });
    const emitted: string[] = [];
    fixture.componentInstance.code.subscribe((value) => emitted.push(value));

    editorView(fixture.componentInstance).dispatch({ changes: { from: 0, to: 0, insert: '// edited\n' } });

    expect(emitted).toEqual(['// edited\nconst a = 1;']);
  });

  it('syncs a changed code input into the existing editor view', async () => {
    const fixture = await render({ code: 'const a = 1;' });
    const view = editorView(fixture.componentInstance);

    fixture.componentRef.setInput('code', 'const b = 2;');
    fixture.detectChanges();
    await fixture.whenStable();

    expect(editorView(fixture.componentInstance)).toBe(view);
    expect(view.state.doc.toString()).toBe('const b = 2;');
  });

  it('does not dispatch an echo of its own emission', async () => {
    const fixture = await render({ code: 'const a = 1;' });
    const view = editorView(fixture.componentInstance);
    const dispatch = vi.spyOn(view, 'dispatch');

    view.dispatch({ changes: { from: 0, to: 0, insert: '// edited\n' } });
    fixture.detectChanges();
    await fixture.whenStable();

    expect(dispatch).toHaveBeenCalledTimes(1);
  });

  it('reports a Syntax diagnostic for invalid code', async () => {
    const fixture = await render({ code: 'return $input.value * ;' });
    await vi.waitFor(() => {
      const messages: string[] = [];
      forEachDiagnostic(editorView(fixture.componentInstance).state, (diagnostic) => messages.push(diagnostic.message));
      expect(messages.some((message) => message.startsWith('Syntax:'))).toBe(true);
    });
  });

  it('reports no diagnostic for empty or whitespace code', async () => {
    const empty = await render({ code: '' });
    // Flush the zero-delay @codemirror/lint timer so absent diagnostics are checked after lint runs.
    await new Promise((resolve) => setTimeout(resolve, 0));
    let emptyCount = 0;
    forEachDiagnostic(editorView(empty.componentInstance).state, () => (emptyCount += 1));
    expect(emptyCount).toBe(0);

    TestBed.resetTestingModule();
    const whitespace = await render({ code: '   \n  ' });
    await new Promise((resolve) => setTimeout(resolve, 0));
    let whitespaceCount = 0;
    forEachDiagnostic(editorView(whitespace.componentInstance).state, () => (whitespaceCount += 1));
    expect(whitespaceCount).toBe(0);
  });

  it('renders the textarea fallback when CodeMirror cannot load', async () => {
    const fixture = await render({ code: 'return $input;' });
    fixture.componentInstance.showFallback.set(true);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('textarea.dcf-code-editor-fallback')).not.toBeNull();
  });

  it('falls back to the textarea when a CodeMirror module fails to load', async () => {
    vi.doMock('@codemirror/view', () => {
      throw new Error('boom');
    });
    try {
      const fixture = await render();

      expect(fixture.componentInstance.showFallback()).toBe(true);
      expect(fixture.nativeElement.querySelector('textarea.dcf-code-editor-fallback')).not.toBeNull();
      expect(fixture.nativeElement.querySelector('.cm-editor')).toBeNull();
      fixture.destroy();
    } finally {
      vi.doUnmock('@codemirror/view');
    }
  });

  it('sizes the fallback by mode', async () => {
    const code = await render({ mode: 'code' });
    code.componentInstance.showFallback.set(true);
    code.detectChanges();
    expect((code.nativeElement.querySelector('textarea') as HTMLTextAreaElement).rows).toBe(8);

    TestBed.resetTestingModule();
    const formula = await render({ mode: 'formula' });
    formula.componentInstance.showFallback.set(true);
    formula.detectChanges();
    const textarea = formula.nativeElement.querySelector('textarea') as HTMLTextAreaElement;
    expect(textarea.rows).toBe(1);
    expect(textarea.classList.contains('field-sizing-content')).toBe(true);
    TestBed.resetTestingModule();
    const codeOnly = await render({ mode: 'code' });
    codeOnly.componentInstance.showFallback.set(true);
    codeOnly.detectChanges();
    expect(
      (codeOnly.nativeElement.querySelector('textarea') as HTMLTextAreaElement).classList.contains(
        'field-sizing-content'
      )
    ).toBe(false);
  });

  it('auto-grows the fallback in formula mode only', async () => {
    const formula = await render({ mode: 'formula' });
    formula.componentInstance.showFallback.set(true);
    formula.detectChanges();
    expect(
      (formula.nativeElement.querySelector('textarea') as HTMLTextAreaElement).classList.contains(
        'field-sizing-content'
      )
    ).toBe(true);

    TestBed.resetTestingModule();
    const code = await render({ mode: 'code' });
    code.componentInstance.showFallback.set(true);
    code.detectChanges();
    expect(
      (code.nativeElement.querySelector('textarea') as HTMLTextAreaElement).classList.contains('field-sizing-content')
    ).toBe(false);
  });

  it('binds code, placeholder and ariaLabel on the fallback textarea', async () => {
    const fixture = await render({ code: 'return $input;', placeholder: 'Enter code', ariaLabel: 'Code input' });
    fixture.componentInstance.showFallback.set(true);
    fixture.detectChanges();
    const textarea = fixture.nativeElement.querySelector('textarea') as HTMLTextAreaElement;

    expect(textarea.value).toBe('return $input;');
    expect(textarea.placeholder).toBe('Enter code');
    expect(textarea.getAttribute('aria-label')).toBe('Code input');

    fixture.componentRef.setInput('ariaLabel', '');
    fixture.detectChanges();
    expect(textarea.getAttribute('aria-label')).toBe('component.code_editor.aria_label');
  });

  it('emits codeChange from the textarea fallback', async () => {
    const fixture = await render();
    fixture.componentInstance.showFallback.set(true);
    fixture.detectChanges();
    const emitted: string[] = [];
    fixture.componentInstance.code.subscribe((value) => emitted.push(value));
    const textarea = fixture.nativeElement.querySelector('textarea') as HTMLTextAreaElement;
    textarea.value = 'return $input.text;';
    textarea.dispatchEvent(new Event('input'));

    expect(emitted).toEqual(['return $input.text;']);
    expect(fixture.componentInstance.code()).toBe('return $input.text;');
  });

  it('destroys the editor view without throwing when never mounted', () => {
    TestBed.configureTestingModule({ imports: [DcfCodeEditorComponent, TranslateModule.forRoot()] });
    const fixture = TestBed.createComponent(DcfCodeEditorComponent);

    expect(() => fixture.componentInstance.ngOnDestroy()).not.toThrow();
  });

  it('destroys the mounted editor view on destroy', async () => {
    const fixture = await render();
    const view = editorView(fixture.componentInstance);
    const destroy = vi.spyOn(view, 'destroy');

    fixture.destroy();

    expect(destroy).toHaveBeenCalledOnce();
  });

  it('names the editor content with the ariaLabel input', async () => {
    const fixture = await render();
    fixture.componentRef.setInput('ariaLabel', 'Transform expression');
    fixture.detectChanges();
    const content = fixture.nativeElement.querySelector('.cm-content') as HTMLElement;

    expect(content.getAttribute('aria-label')).toBe('Transform expression');
  });

  it('names the editor content with the translated default', async () => {
    const fixture = await render();
    const content = fixture.nativeElement.querySelector('.cm-content') as HTMLElement;

    expect(content.getAttribute('aria-label')).toBe('component.code_editor.aria_label');
    fixture.componentInstance.showFallback.set(true);
    fixture.detectChanges();
    const fallback = fixture.nativeElement.querySelector('textarea') as HTMLTextAreaElement;
    expect(fallback.getAttribute('aria-label')).toBe('component.code_editor.aria_label');
  });

  it('applies the palette classes to the rendered syntax token spans', async () => {
    const fixture = await render({ mode: 'code', code: 'const a = 1;\n// note\n' });

    await vi.waitFor(() => {
      fixture.detectChanges();
      const keyword = fixture.nativeElement.querySelector('.cm-content .text-primary-300') as HTMLElement | null;
      expect(keyword, 'keyword token carries text-primary-300').not.toBeNull();
      expect(keyword?.textContent).toBe('const');
      const comment = fixture.nativeElement.querySelector('.cm-content .text-gray-400') as HTMLElement | null;
      expect(comment, 'comment token carries text-gray-400').not.toBeNull();
      expect(comment?.textContent).toContain('// note');
    });
  });

  it('names exactly the three palette classes in codeEditorSyntaxTokens', () => {
    expect(codeEditorSyntaxTokens).toEqual({
      violet: 'text-primary-300',
      coral: 'text-error-300',
      stone: 'text-gray-400',
    });
  });

  it('always applies the One Dark theme regardless of the palette', async () => {
    const fixture = await render();
    const mediaService = TestBed.inject(NgxMediaService);

    // Upstream applies One Dark unconditionally: the dark editor surface on a
    // light page is the intended look, not a dark-mode-only style.
    mediaService.setColorScheme(WindowColorSchemes.light);
    fixture.detectChanges();
    expect(editorView(fixture.componentInstance).state.facet(EditorView.darkTheme)).toBe(true);

    mediaService.setColorScheme(WindowColorSchemes.dark);
    fixture.detectChanges();
    expect(editorView(fixture.componentInstance).state.facet(EditorView.darkTheme)).toBe(true);
  });

  it('keeps the One Dark theme when enableDarkMode is false', async () => {
    const fixture = await render({ enableDarkMode: false });
    const mediaService = TestBed.inject(NgxMediaService);
    mediaService.setColorScheme(WindowColorSchemes.dark);
    fixture.detectChanges();

    expect(editorView(fixture.componentInstance).state.facet(EditorView.darkTheme)).toBe(true);
  });

  it('toggles the dark palette class on the host with the media service', async () => {
    const fixture = await render();
    const mediaService = TestBed.inject(NgxMediaService);

    mediaService.setColorScheme(WindowColorSchemes.dark);
    fixture.detectChanges();
    expect(fixture.nativeElement.classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(true);

    mediaService.setColorScheme(WindowColorSchemes.light);
    fixture.detectChanges();
    expect(fixture.nativeElement.classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(false);
  });

  it('updates the editor name when the language changes', async () => {
    const fixture = await render();
    const translate = TestBed.inject(TranslateService);
    translate.setTranslation('en', { component: { code_editor: { aria_label: 'Code editor' } } }, true);
    translate.setTranslation('pt', { component: { code_editor: { aria_label: 'Editor de código' } } }, true);
    await firstValueFrom(translate.use('en'));
    const content = fixture.nativeElement.querySelector('.cm-content') as HTMLElement;
    expect(content.getAttribute('aria-label')).toBe('Code editor');

    await firstValueFrom(translate.use('pt'));

    expect(content.getAttribute('aria-label')).toBe('Editor de código');
  });

  it('uses one focus indicator on the host wrapper and on the fallback textarea', () => {
    const hostTokens = codeEditorTheme.host.split(/\s+/).filter(Boolean);
    for (const token of [
      'focus-within:border-primary-500',
      'focus-within:ring-3',
      'focus-within:ring-primary-500/20',
      'dark:focus-within:border-primary-300',
    ]) {
      expect(hostTokens, token).toContain(token);
    }
    const fallbackTokens = codeEditorTheme.fallback.split(/\s+/).filter(Boolean);
    for (const token of [
      'focus:outline-hidden',
      'focus:ring-3',
      'focus:border-primary-500',
      'focus:ring-primary-500/20',
      'dark:focus:border-primary-300',
    ]) {
      expect(fallbackTokens, token).toContain(token);
    }
    expect(fallbackTokens.filter((token) => token.startsWith('focus-visible:outline-'))).toEqual([]);
    expect(fallbackTokens.filter((token) => /outline-/.test(token))).toEqual(['focus:outline-hidden']);
  });

  it('replaces the CodeMirror base focus outline in the stylesheet', () => {
    const scss = readFileSync(
      join(process.cwd(), 'src/code-editor/components/code-editor/code-editor.component.scss'),
      'utf8'
    );
    const reset = scss.match(/\.dcf-code-editor-host\s+\.cm-editor\.cm-focused\s*\{([^}]*)\}/);
    expect(reset).not.toBeNull();
    expect(reset?.[1]).toMatch(/\boutline:\s*2px solid transparent\s*;/);
    expect(reset?.[1]).toMatch(/\boutline-offset:\s*-2px\s*;/);
  });

  it('renders every theme slot', async () => {
    const fixture = await render({ mode: 'code' });
    expectSlotRendered(codeEditorTheme.host, fixture.nativeElement as HTMLElement);
    expectSlotRendered(codeEditorTheme.hostSized, fixture.nativeElement as HTMLElement);

    fixture.componentRef.setInput('mode', 'formula');
    fixture.detectChanges();
    expectSlotRendered(codeEditorTheme.hostFormula, fixture.nativeElement as HTMLElement);

    fixture.componentInstance.showFallback.set(true);
    fixture.detectChanges();
    expectSlotRendered(codeEditorTheme.fallback, fixture.nativeElement as HTMLElement);
    expectSlotRendered(codeEditorTheme.fallbackFormula, fixture.nativeElement as HTMLElement);
  });

  describe('height', () => {
    const hostOf = (fixture: { nativeElement: HTMLElement }) =>
      fixture.nativeElement.querySelector('.dcf-code-editor-host') as HTMLElement;

    it('sets the inline height from the height input', async () => {
      const fixture = await render({ height: '240px' });
      expect(hostOf(fixture).style.height).toBe('240px');
    });

    it('sets the inline min-height from the minHeight input', async () => {
      const fixture = await render({ minHeight: '120px' });
      expect(hostOf(fixture).style.minHeight).toBe('120px');
    });

    it('carries the var-based default classes and no inline size without inputs', async () => {
      const fixture = await render();
      const host = hostOf(fixture);
      for (const token of codeEditorTheme.hostSized.split(/\s+/))
        expect(host.classList.contains(token), token).toBe(true);
      expect(codeEditorTheme.hostSized).toContain('var(--code-editor-height,160px)');
      expect(codeEditorTheme.hostSized).toContain('var(--code-editor-min-height,160px)');
      expect(codeEditorTheme.hostFormula).toContain('min-h-[calc(var(--dcf-control-height)-0.5rem)]');
      expect(codeEditorTheme.hostFormula).not.toContain('min-h-7');
      expect(host.style.height).toBe('');
      expect(host.style.minHeight).toBe('');
    });

    it('ignores height classes and inputs in formula mode', async () => {
      const fixture = await render({ mode: 'formula', height: '240px', minHeight: '120px' });
      const host = hostOf(fixture);
      for (const token of codeEditorTheme.hostSized.split(/\s+/))
        expect(host.classList.contains(token), token).toBe(false);
      expect(host.style.height).toBe('');
      expect(host.style.minHeight).toBe('');
    });
  });
});
