import { EnvironmentInjector, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Subject } from 'rxjs';
import { TranslateService } from '@ngx-translate/core';
import { NgxRenderingEngine } from 'src/lib/engine';
import { CodeEditorHandler, CODE_EDITOR_SNIPPETS } from './CodeEditorHandler';

const EMPTY_MESSAGE = 'codeEditorPage.emitted_empty';

// Angular model signals emit their own changes: `set` writes the value and notifies the subscribers.
function fakeModelSignal<T>(initial: T) {
  const value = signal(initial);
  const changes = new Subject<T>();
  return Object.assign(() => value(), {
    set(next: T): void {
      value.set(next);
      changes.next(next);
    },
    subscribe(listener: (next: T) => void): void {
      changes.subscribe(listener);
    },
  });
}

function fakeEditor() {
  return {
    code: fakeModelSignal(CODE_EDITOR_SNIPPETS['snippetTransform'].code),
    mode: fakeModelSignal<'code' | 'formula'>('code'),
  };
}

// Handler statics survive between tests: every test starts without captured components.
function resetHandler() {
  CodeEditorHandler.editor = undefined;
  CodeEditorHandler.modeSelect = undefined;
  CodeEditorHandler.lines = undefined;
  CodeEditorHandler.characters = undefined;
  CodeEditorHandler.status = undefined;
  CodeEditorHandler.emitted = undefined;
}

function fakeModeSelect() {
  const changeEvent = new Subject<{ value?: unknown }>();
  const value = signal<unknown>('code');
  return {
    label: signal('codeEditorPage.mode_label'),
    value,
    changeEvent,
    handleSelect(next: unknown) {
      value.set(next);
      changeEvent.next({ value: next });
    },
  };
}

function fakeBadge(className: string, content = '') {
  return { className: signal(className), content: signal<string | undefined>(content) };
}

function fakeStatusBadge() {
  return fakeBadge('dcf-code-editor-model-status -ml-2');
}

async function renderAll(handler: CodeEditorHandler) {
  const modeSelect = fakeModeSelect();
  const editor = fakeEditor();
  const status = fakeStatusBadge();
  const lines = fakeBadge('dcf-code-editor-model-lines text-2xl! font-bold! -ml-2');
  const characters = fakeBadge('dcf-code-editor-model-characters text-2xl! font-bold! -ml-2');
  const emitted = fakeBadge('dcf-code-editor-model-emitted w-full -ml-2');
  for (const component of [modeSelect, editor, status, lines, characters, emitted]) {
    await handler.render.call(component, component);
  }
  return { editor, modeSelect, status, lines, characters, emitted };
}

// Stands in for the app translator behind the engine's root injector.
function stubTranslator(translations: Record<string, string>) {
  const onLangChange = new Subject<{ lang: string }>();
  TestBed.configureTestingModule({
    providers: [
      {
        provide: TranslateService,
        useValue: {
          instant: (key: string, params?: Record<string, unknown>) => {
            const text = translations[key] ?? key;
            return Object.entries(params ?? {}).reduce(
              (acc, [name, value]) => acc.replaceAll(`{${name}}`, String(value)),
              text
            );
          },
          onLangChange,
        },
      },
    ],
  });
  NgxRenderingEngine.environment = TestBed.inject(EnvironmentInjector);
  return onLangChange;
}

describe('CodeEditorHandler', () => {
  let originalEnvironment: EnvironmentInjector;

  beforeEach(() => {
    originalEnvironment = NgxRenderingEngine.environment;
    resetHandler();
  });

  afterEach(() => {
    NgxRenderingEngine.environment = originalEnvironment;
    TestBed.resetTestingModule();
  });

  it('captures editor, selector and status badges and mirrors user edits', async () => {
    const { editor, modeSelect, status, lines, characters, emitted } = await renderAll(new CodeEditorHandler());
    expect(CodeEditorHandler.editor).toBe(editor);
    expect(CodeEditorHandler.modeSelect).toBe(modeSelect);
    expect(CodeEditorHandler.status).toBe(status);
    expect(CodeEditorHandler.lines).toBe(lines);
    expect(CodeEditorHandler.characters).toBe(characters);
    expect(CodeEditorHandler.emitted).toBe(emitted);

    expect(lines.content()).toBe('2');
    expect(characters.content()).toBe('62');
    expect(status.content()).toBe('codeEditorPage.syntax_ok');
    expect(emitted.content()).toBe(EMPTY_MESSAGE);

    editor.code.set('const x = 1;\nreturn x;');
    expect(lines.content()).toBe('2');
    expect(characters.content()).toBe(String(editor.code().length));
    expect(emitted.content()).toBe(editor.code());
  });

  it('reports formula mode, an empty document and a syntax error', async () => {
    const { editor, status } = await renderAll(new CodeEditorHandler());

    editor.code.set('return value * ;');
    expect(status.content()).toBe('codeEditorPage.syntax_error');

    editor.mode.set('formula');
    expect(status.content()).toBe('codeEditorPage.syntax_formula');

    editor.code.set('   ');
    expect(status.content()).toBe('codeEditorPage.syntax_formula');

    editor.mode.set('code');
    expect(status.content()).toBe('codeEditorPage.syntax_empty');
  });

  it('applies mode changes coming from the selector and ignores unknown values', async () => {
    const { editor, modeSelect, status } = await renderAll(new CodeEditorHandler());

    modeSelect.changeEvent.next({ value: 'formula' });
    expect(editor.mode()).toBe('formula');
    expect(status.content()).toBe('codeEditorPage.syntax_formula');

    modeSelect.changeEvent.next({ value: 'unknown' });
    expect(editor.mode()).toBe('formula');
  });

  it('subscribes to each rendered editor only once', async () => {
    const handler = new CodeEditorHandler();
    const { editor } = await renderAll(handler);
    const sync = vi.spyOn(CodeEditorHandler, 'sync');
    await handler.render.call(editor, editor);
    sync.mockClear();

    editor.code.set('return 1;');
    expect(sync).toHaveBeenCalledTimes(1);
    sync.mockRestore();
  });

  it('loads each example without counting it as emitted code, and resets', async () => {
    const handler = new CodeEditorHandler();
    const { editor, modeSelect, status, lines, characters, emitted } = await renderAll(handler);
    const typed = 'const x = 1;';
    editor.code.set(typed);
    expect(emitted.content()).toBe(typed);

    await handler.handleClick(undefined, undefined, 'snippetFormula');
    expect(editor.mode()).toBe('formula');
    expect(editor.code()).toBe(CODE_EDITOR_SNIPPETS['snippetFormula'].code);
    expect(modeSelect.value()).toBe('formula');
    expect(status.content()).toBe('codeEditorPage.syntax_formula');
    expect(emitted.content()).toBe(typed);

    await handler.handleClick(undefined, undefined, 'snippetFilter');
    expect(editor.mode()).toBe('code');
    expect(editor.code()).toBe(CODE_EDITOR_SNIPPETS['snippetFilter'].code);
    expect(modeSelect.value()).toBe('code');
    expect(emitted.content()).toBe(typed);

    await handler.handleClick(undefined, undefined, 'reset');
    expect(editor.mode()).toBe('code');
    expect(editor.code()).toBe('');
    expect(modeSelect.value()).toBe('code');
    expect(lines.content()).toBe('0');
    expect(characters.content()).toBe('0');
    expect(status.content()).toBe('codeEditorPage.syntax_empty');
    expect(emitted.content()).toBe(EMPTY_MESSAGE);
  });

  it('ignores a click that names no example', async () => {
    const handler = new CodeEditorHandler();
    const { editor } = await renderAll(handler);
    const code = editor.code();

    await handler.handleClick(undefined, undefined, 'noSuchSnippet');
    expect(editor.code()).toBe(code);
  });

  it('does nothing before an editor is captured', async () => {
    const handler = new CodeEditorHandler();
    const emitted = fakeBadge('dcf-code-editor-model-emitted w-full -ml-2');

    await handler.render.call(emitted, emitted);
    await handler.handleClick(undefined, undefined, 'reset');
    expect(CodeEditorHandler.editor).toBeUndefined();
    expect(emitted.content()).toBe('');
  });

  it('translates the status, the empty message and language changes through the engine injector', async () => {
    const translations: Record<string, string> = {
      'codeEditorPage.syntax_error': 'Syntax error: {message}',
      'codeEditorPage.syntax_ok': 'Syntax is valid.',
      [EMPTY_MESSAGE]: 'Edit the document to see its latest emitted value.',
    };
    const onLangChange = stubTranslator(translations);
    const handler = new CodeEditorHandler();
    const { editor, status, emitted } = await renderAll(handler);
    expect(emitted.content()).toBe('Edit the document to see its latest emitted value.');

    editor.code.set('return value * ;');
    expect(status.content()).toBe("Syntax error: Unexpected token ';'");

    translations['codeEditorPage.syntax_error'] = 'Erro de sintaxe: {message}';
    onLangChange.next({ lang: 'pt' });
    expect(status.content()).toBe("Erro de sintaxe: Unexpected token ';'");
  });

  it('shows the keys once the engine injector has been destroyed', async () => {
    NgxRenderingEngine.environment = TestBed.inject(EnvironmentInjector);
    TestBed.resetTestingModule();
    const { editor, status, emitted } = await renderAll(new CodeEditorHandler());

    editor.code.set('return value * ;');
    expect(status.content()).toBe('codeEditorPage.syntax_error');
    expect(emitted.content()).toBe(editor.code());
  });
});
