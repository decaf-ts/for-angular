/**
 * @module app/handlers/CodeEditorHandler
 * @description State handler for the model-driven code editor demo.
 * @summary Captures the editor, the mode selector and the status badges by shape, subscribes once
 * to their outputs, and applies the examples and the reset action. It mirrors the state the
 * `code-editor` page keeps in signals: counts and syntax follow the editor document, while the
 * emitted code follows user edits only.
 */
import { TranslateService } from '@ngx-translate/core';
import type { CodeEditorMode } from '../../code-editor/public-api';
import { NgxEventHandler } from 'src/lib/handlers';
import { NgxRenderingEngine } from 'src/lib/engine';

/** @description Source snippets used by the controls and handler. */
export const CODE_EDITOR_SNIPPETS: Record<string, { mode: CodeEditorMode; code: string }> = {
  snippetTransform: { mode: 'code', code: 'const value = Number($input.value ?? 0);\nreturn value * 2 + 1;' },
  snippetFilter: {
    mode: 'code',
    code: 'const items = Array.isArray($input.items) ? $input.items : [];\nreturn items.filter((item) => item.active);',
  },
  snippetFormula: { mode: 'formula', code: '$input.value > 0 && $input.value < 100' },
};

/** @description Writable signal surface exposed by model-backed components. */
interface IWritable<T> {
  (): T;
  set(value: T): void;
}

/** @description Output surface subscribed by render hooks. */
interface IOutput<E> {
  subscribe(listener: (event: E) => void): unknown;
}

/**
 * @description Editor signals used by the handler.
 * @summary `code` and `mode` are Angular model signals: each notifies its own subscribers on every
 * write, and the component exposes no separate `codeChange` or `modeChange` member to subscribe to.
 */
interface ICodeEditor {
  code: IWritable<string> & IOutput<string>;
  mode: IWritable<CodeEditorMode> & IOutput<CodeEditorMode>;
}

/** @description Mode selector signals and output. */
interface IModeSelect {
  label: IWritable<string>;
  value: IWritable<unknown>;
  changeEvent: IOutput<{ value?: unknown }>;
  handleSelect(value: unknown, event?: Event): void;
}

/** @description Badge content and visual discriminator. */
interface IBadge {
  content: IWritable<string | undefined>;
  className: () => string;
}

/** @description Badge class hooks, the only way to tell the status badges apart. */
const BADGE_HOOK = {
  lines: 'dcf-code-editor-model-lines',
  characters: 'dcf-code-editor-model-characters',
  status: 'dcf-code-editor-model-status',
  emitted: 'dcf-code-editor-model-emitted',
} as const;

/** @description Label key identifying the mode selector. */
const MODE_LABEL = 'codeEditorPage.mode_label';

/**
 * @description App translator resolved from the engine's root injector.
 * @summary Absent before bootstrap, without i18n, or once that injector is destroyed (its `get` would throw).
 * @return {TranslateService | undefined} The app translator, or `undefined`.
 */
function translator(): TranslateService | undefined {
  const injector = NgxRenderingEngine.environment;
  if (!injector || injector.destroyed) return undefined;
  return injector.get(TranslateService, { optional: true }) ?? undefined;
}

/**
 * @description Translates an app catalog key with the app translator.
 * @param {string} key - App catalog key.
 * @param {Record<string, unknown>} [params] - Interpolation parameters.
 * @return {string} The translation, or the key itself when no translator is available.
 */
function translateKey(key: string, params?: Record<string, unknown>): string {
  return String(translator()?.instant(key, params) ?? key);
}

/**
 * @description Drives editor code and statistics for the code editor model route.
 * @class CodeEditorHandler
 * @extends {NgxEventHandler}
 * @memberOf module:app/handlers/CodeEditorHandler
 */
export class CodeEditorHandler extends NgxEventHandler {
  /** @description Captured editor whose `code` and `mode` models are writable. */
  static editor?: ICodeEditor;
  /** @description Captured mode selector. */
  static modeSelect?: IModeSelect;
  /** @description Captured line-count badge. */
  static lines?: IBadge;
  /** @description Captured character-count badge. */
  static characters?: IBadge;
  /** @description Captured syntax-status badge. */
  static status?: IBadge;
  /** @description Captured latest-emission badge. */
  static emitted?: IBadge;
  /** @description Latest document emitted by a user edit; loaded examples and reset do not count. */
  private static lastEmitted = '';
  /** @description True while the handler writes the editor, so its own write is not taken for a user edit. */
  private static applying = false;
  /** @description Language-change subscription, kept for the whole app. */
  private static langChange?: { unsubscribe(): void };
  /** @description Components already wired to avoid duplicate output subscriptions. */
  private static readonly wired = new WeakSet<object>();

  /** @description Recomputes counts, syntax status and emitted code from the editor model. */
  static sync(): void {
    const editor = CodeEditorHandler.editor;
    if (!editor) return;
    const code = editor.code();
    CodeEditorHandler.lines?.content.set(String(code ? code.split('\n').length : 0));
    CodeEditorHandler.characters?.content.set(String(code.length));
    CodeEditorHandler.status?.content.set(CodeEditorHandler.syntaxStatus(code, editor.mode()));
    CodeEditorHandler.emitted?.content.set(
      CodeEditorHandler.lastEmitted || translateKey('codeEditorPage.emitted_empty')
    );
  }

  /**
   * @description Resolves the translated syntax status of a document, as the `code-editor` page does.
   * @param {string} code - Editor document.
   * @param {CodeEditorMode} mode - Editor mode.
   * @return {string} Translated status sentence.
   */
  private static syntaxStatus(code: string, mode: CodeEditorMode): string {
    if (mode === 'formula') return translateKey('codeEditorPage.syntax_formula');
    if (!code.trim()) return translateKey('codeEditorPage.syntax_empty');
    try {
      new Function(code);
      return translateKey('codeEditorPage.syntax_ok');
    } catch (error) {
      return translateKey('codeEditorPage.syntax_error', { message: (error as Error).message });
    }
  }

  /**
   * @description Writes the editor from the handler without recording the write as a user edit.
   * @param {Function} change - Editor writes to apply.
   * @return {void}
   */
  private static write(change: () => void): void {
    CodeEditorHandler.applying = true;
    try {
      change();
    } finally {
      CodeEditorHandler.applying = false;
    }
  }

  /** @description Subscribes once to the editor changes and to the app language changes. */
  private static wireEditor(editor: ICodeEditor): void {
    if (CodeEditorHandler.wired.has(editor)) return;
    CodeEditorHandler.wired.add(editor);
    CodeEditorHandler.lastEmitted = '';
    // Only a document write is a user edit; a mode write just re-evaluates the status.
    editor.code.subscribe(() => {
      if (!CodeEditorHandler.applying) CodeEditorHandler.lastEmitted = editor.code();
      CodeEditorHandler.sync();
    });
    editor.mode.subscribe(() => CodeEditorHandler.sync());
    const translate = translator();
    if (translate && !CodeEditorHandler.langChange) {
      CodeEditorHandler.langChange = translate.onLangChange.subscribe(() => CodeEditorHandler.sync());
    }
  }

  /**
   * @description Captures the editor, mode selector or a status badge and wires their changes.
   * @param {unknown} component - Component passed to the render hook.
   * @return {Promise<void>} Resolves after capture and any one-time subscription.
   */
  override async render(component: unknown): Promise<void> {
    const target = component as Partial<ICodeEditor & IModeSelect & IBadge>;
    const code = target.code;
    if (typeof code?.set === 'function' && typeof target.mode?.set === 'function') {
      const editor = target as ICodeEditor;
      CodeEditorHandler.editor = editor;
      CodeEditorHandler.wireEditor(editor);
    } else if (target.changeEvent && typeof target.label === 'function' && target.label() === MODE_LABEL) {
      CodeEditorHandler.modeSelect = target as IModeSelect;
      if (!CodeEditorHandler.wired.has(target)) {
        CodeEditorHandler.wired.add(target);
        target.changeEvent.subscribe((detail) => {
          if (detail.value !== 'code' && detail.value !== 'formula') return;
          CodeEditorHandler.editor?.mode.set(detail.value);
          CodeEditorHandler.sync();
        });
      }
    } else if (typeof target.content === 'function' && typeof target.className === 'function') {
      const badge = target as IBadge;
      const hooks = badge.className();
      if (hooks.includes(BADGE_HOOK.lines)) CodeEditorHandler.lines = badge;
      else if (hooks.includes(BADGE_HOOK.characters)) CodeEditorHandler.characters = badge;
      else if (hooks.includes(BADGE_HOOK.status)) CodeEditorHandler.status = badge;
      else if (hooks.includes(BADGE_HOOK.emitted)) CodeEditorHandler.emitted = badge;
    }
    CodeEditorHandler.sync();
  }

  /**
   * @description Applies one of the examples or clears the editor.
   * @param {unknown} _component - Button component that received the click.
   * @param {unknown} _event - Original click event.
   * @param {unknown} prop - Model property that owns the click.
   * @return {Promise<void>} Resolves after the action.
   */
  override async handleClick(_component: unknown, _event: unknown, prop: unknown): Promise<void> {
    const editor = CodeEditorHandler.editor;
    if (!editor) return;
    if (prop === 'reset') {
      CodeEditorHandler.write(() => {
        editor.mode.set('code');
        editor.code.set('');
      });
      CodeEditorHandler.lastEmitted = '';
      CodeEditorHandler.modeSelect?.handleSelect('code');
      CodeEditorHandler.sync();
      return;
    }
    const snippet = CODE_EDITOR_SNIPPETS[prop as string];
    if (!snippet) return;
    CodeEditorHandler.write(() => {
      editor.mode.set(snippet.mode);
      editor.code.set(snippet.code);
    });
    CodeEditorHandler.modeSelect?.handleSelect(snippet.mode);
    CodeEditorHandler.sync();
  }
}
