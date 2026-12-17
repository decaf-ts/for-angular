/**
 * @module code-editor/components/code-editor
 * @description Code and formula editor component.
 * @summary Exposes {@link DcfCodeEditorComponent}, a standalone CodeMirror editor with a native
 * textarea fallback. CodeMirror remains lazy-loaded so importing the entry does not load its
 * optional peer packages.
 */
import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  OnDestroy,
  ViewEncapsulation,
  effect,
  inject,
  input,
  model,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { TranslateService } from '@ngx-translate/core';
import type { UIFunctionLike } from '@decaf-ts/ui-decorators';
import {
  AngularEngineKeys,
  DcfTranslatePipe,
  Dynamic,
  generateRandomValue,
  NgxMediaService,
} from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import { codeEditorSyntaxTokens, codeEditorTheme } from './theme';
import type { CodeEditorMode, ICodeEditorTheme } from './theme';

type CodeMirrorExtension = import('@codemirror/state').Extension;

interface CodeMirrorModules {
  readonly EditorState: (typeof import('@codemirror/state'))['EditorState'];
  readonly EditorView: (typeof import('@codemirror/view'))['EditorView'];
  readonly Compartment: (typeof import('@codemirror/state'))['Compartment'];
  readonly keymap: (typeof import('@codemirror/view'))['keymap'];
  readonly lineNumbers: (typeof import('@codemirror/view'))['lineNumbers'];
  readonly highlightActiveLine: (typeof import('@codemirror/view'))['highlightActiveLine'];
  readonly drawSelection: (typeof import('@codemirror/view'))['drawSelection'];
  readonly defaultKeymap: (typeof import('@codemirror/commands'))['defaultKeymap'];
  readonly history: (typeof import('@codemirror/commands'))['history'];
  readonly historyKeymap: (typeof import('@codemirror/commands'))['historyKeymap'];
  readonly javascript: (typeof import('@codemirror/lang-javascript'))['javascript'];
  readonly indentOnInput: (typeof import('@codemirror/language'))['indentOnInput'];
  readonly bracketMatching: (typeof import('@codemirror/language'))['bracketMatching'];
  readonly foldGutter: (typeof import('@codemirror/language'))['foldGutter'];
  readonly foldKeymap: (typeof import('@codemirror/language'))['foldKeymap'];
  readonly autocompletion: (typeof import('@codemirror/autocomplete'))['autocompletion'];
  readonly completionKeymap: (typeof import('@codemirror/autocomplete'))['completionKeymap'];
  readonly closeBrackets: (typeof import('@codemirror/autocomplete'))['closeBrackets'];
  readonly closeBracketsKeymap: (typeof import('@codemirror/autocomplete'))['closeBracketsKeymap'];
  readonly HighlightStyle: (typeof import('@codemirror/language'))['HighlightStyle'];
  readonly syntaxHighlighting: (typeof import('@codemirror/language'))['syntaxHighlighting'];
  readonly color: (typeof import('@codemirror/theme-one-dark'))['color'];
  readonly oneDarkTheme: (typeof import('@codemirror/theme-one-dark'))['oneDarkTheme'];
  readonly oneDarkHighlightStyle: (typeof import('@codemirror/theme-one-dark'))['oneDarkHighlightStyle'];
  readonly linter: (typeof import('@codemirror/lint'))['linter'];
  readonly lintGutter: (typeof import('@codemirror/lint'))['lintGutter'];
}

/** Loads the optional CodeMirror packages without adding them to the root bundle. */
async function loadCodeMirror(): Promise<CodeMirrorModules | null> {
  try {
    const [stateMod, viewMod, commandsMod, langJsMod, langMod, autocompleteMod, themeMod, lintMod] = await Promise.all([
      import('@codemirror/state'),
      import('@codemirror/view'),
      import('@codemirror/commands'),
      import('@codemirror/lang-javascript'),
      import('@codemirror/language'),
      import('@codemirror/autocomplete'),
      import('@codemirror/theme-one-dark'),
      import('@codemirror/lint'),
    ]);
    const syntaxClasses: Record<string, string> = {
      [themeMod.color.violet]: codeEditorSyntaxTokens.violet,
      [themeMod.color.coral]: codeEditorSyntaxTokens.coral,
      [themeMod.color.stone]: codeEditorSyntaxTokens.stone,
    };
    const oneDarkHighlightStyle = langMod.HighlightStyle.define(
      themeMod.oneDarkHighlightStyle.specs.map((spec) => {
        const paletteClass = spec['color'] ? syntaxClasses[spec['color']] : undefined;
        if (!paletteClass) return spec;
        const { color: _color, ...withoutColor } = spec;
        return { ...withoutColor, class: paletteClass };
      })
    );
    return {
      EditorState: stateMod.EditorState,
      EditorView: viewMod.EditorView,
      Compartment: stateMod.Compartment,
      keymap: viewMod.keymap,
      lineNumbers: viewMod.lineNumbers,
      highlightActiveLine: viewMod.highlightActiveLine,
      drawSelection: viewMod.drawSelection,
      defaultKeymap: commandsMod.defaultKeymap,
      history: commandsMod.history,
      historyKeymap: commandsMod.historyKeymap,
      javascript: langJsMod.javascript,
      indentOnInput: langMod.indentOnInput,
      bracketMatching: langMod.bracketMatching,
      foldGutter: langMod.foldGutter,
      foldKeymap: langMod.foldKeymap,
      autocompletion: autocompleteMod.autocompletion,
      completionKeymap: autocompleteMod.completionKeymap,
      closeBrackets: autocompleteMod.closeBrackets,
      closeBracketsKeymap: autocompleteMod.closeBracketsKeymap,
      HighlightStyle: langMod.HighlightStyle,
      syntaxHighlighting: langMod.syntaxHighlighting,
      color: themeMod.color,
      oneDarkTheme: themeMod.oneDarkTheme,
      oneDarkHighlightStyle,
      linter: lintMod.linter,
      lintGutter: lintMod.lintGutter,
    };
  } catch {
    return null;
  }
}

/**
 * @description Standalone code and formula editor backed by CodeMirror.
 * @summary The editor lazily loads CodeMirror after the first render, mirrors its document through
 * the `code` model and uses a native textarea when an optional CodeMirror package cannot load.
 * Code-mode syntax diagnostics, line numbers and folding stay isolated from formula mode. The
 * editor surface is statically One Dark in both app palettes; `enableDarkMode` only gates the host
 * `dcf-palette-dark` class and never switches the editor to a light theme. Language changes refresh
 * the translated editor name, and identical model values are skipped so feeding `codeChange` back
 * into `code` never resets the cursor.
 *
 * @example
 * ```html
 * <ngx-decaf-code-editor [(code)]="source" mode="code" />
 * ```
 * @implements {AfterViewInit}
 * @implements {OnDestroy}
 * @implements {IDecafComponent}
 * @class DcfCodeEditorComponent
 * @category CodeEditor
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-code-editor',
  standalone: true,
  imports: [CommonModule, DcfTranslatePipe],
  templateUrl: './code-editor.component.html',
  styleUrl: './code-editor.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class DcfCodeEditorComponent implements AfterViewInit, OnDestroy, IDecafComponent {
  /** Editing surface: `code` with syntax linting or `formula` without a gutter. */
  readonly mode = model<CodeEditorMode>('code');

  /** Two-way source of truth for the editor contents. */
  readonly code = model<string>('');

  /** Placeholder shown in the native textarea fallback. */
  readonly placeholder = input<string>('');

  /** Accessible name applied to the CodeMirror content or fallback textarea. */
  readonly ariaLabel = input<string>('');

  /** Additional CSS classes appended to the host's theme classes. */
  readonly className = input<string>('');

  /** CSS height of the editor in code mode (for example `240px`); empty uses `--code-editor-height`, then 160px. Ignored in formula mode. */
  readonly height = input<string>('');

  /** CSS minimum height of the editor in code mode; empty uses `--code-editor-min-height`, then 160px. Ignored in formula mode. */
  readonly minHeight = input<string>('');

  /** Stable identifier for this component instance. */
  readonly uid = input<string>(generateRandomValue(8, true));

  /** Current locale, retained as part of the IDecafComponent contract. */
  readonly locale = model<string>('');

  /** Refresh state, retained as part of the IDecafComponent contract. */
  readonly refreshing = model<boolean>(false);

  /** Handler callbacks populated by the rendering engine for model routes. */
  readonly handlers = model<Record<string, UIFunctionLike>>({});

  /** Event callbacks populated by the rendering engine for model routes. */
  readonly events = model<Record<string, UIFunctionLike>>({});

  /**
   * Whether the host toggles the `dcf-palette-dark` class with the app palette. The CodeMirror
   * surface stays One Dark either way; this input never lightens the editor.
   */
  readonly enableDarkMode = input<boolean>(true);

  /** True when CodeMirror cannot load and the native textarea fallback is visible. */
  readonly showFallback = signal(false);

  /** Template class slots for the host and native textarea. */
  protected readonly theme: ICodeEditorTheme = codeEditorTheme;

  private readonly host = viewChild<ElementRef<HTMLElement>>('host');
  private readonly elementRef = inject(ElementRef<HTMLElement>);
  private readonly mediaService = inject(NgxMediaService);
  private readonly translate = inject(TranslateService);
  private readonly destroyRef = inject(DestroyRef);
  private view: InstanceType<(typeof import('@codemirror/view'))['EditorView']> | null = null;
  private cm: CodeMirrorModules | null = null;
  private modeCompartment: InstanceType<(typeof import('@codemirror/state'))['Compartment']> | null = null;
  private themeCompartment: InstanceType<(typeof import('@codemirror/state'))['Compartment']> | null = null;
  private ariaLabelCompartment: InstanceType<(typeof import('@codemirror/state'))['Compartment']> | null = null;
  private destroyed = false;

  constructor() {
    effect(() => {
      const value = this.code() ?? '';
      const view = this.view;
      if (!view) return;
      const current = view.state.doc.toString();
      if (current === value) return;
      view.dispatch({ changes: { from: 0, to: current.length, insert: value } });
    });

    effect(() => {
      const mode = this.mode();
      const cm = this.cm;
      const view = this.view;
      const compartment = this.modeCompartment;
      if (!cm || !view || !compartment) return;
      untracked(() => view.dispatch({ effects: compartment.reconfigure(this.modeExtensions(cm, mode)) }));
    });

    effect(() => {
      this.ariaLabel();
      this.reconfigureAriaLabel();
    });

    effect(() => {
      const isDark = this.enableDarkMode() && this.mediaService.isDarkModeSignal();
      untracked(() => {
        this.mediaService.toggleClass(this.elementRef, AngularEngineKeys.DARK_PALETTE_CLASS, isDark);
        const cm = this.cm;
        const view = this.view;
        const compartment = this.themeCompartment;
        if (cm && view && compartment) {
          view.dispatch({ effects: compartment.reconfigure(this.themeExtensions(cm, isDark)) });
        }
      });
    });

    this.translate.onLangChange.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => this.reconfigureAriaLabel());
  }

  /** Joins the active theme slots with caller classes for the editor mount element. */
  get elementClass(): string {
    const formulaClasses = this.mode() === 'formula' ? codeEditorTheme.hostFormula : codeEditorTheme.hostSized;
    return `${codeEditorTheme.host} ${formulaClasses} ${this.className()}`.trim();
  }

  /** Loads CodeMirror and mounts the editor, or activates the native fallback. */
  async ngAfterViewInit(): Promise<void> {
    const cm = await loadCodeMirror();
    const host = this.host()?.nativeElement;
    if (this.destroyed) return;
    if (!cm || !host) {
      this.showFallback.set(true);
      return;
    }

    this.cm = cm;
    this.modeCompartment = new cm.Compartment();
    this.themeCompartment = new cm.Compartment();
    this.ariaLabelCompartment = new cm.Compartment();
    const isDark = this.enableDarkMode() && this.mediaService.isDarkModeSignal();
    const extensions: CodeMirrorExtension[] = [
      cm.history(),
      cm.drawSelection(),
      this.ariaLabelCompartment.of(cm.EditorView.contentAttributes.of({ 'aria-label': this.resolvedAriaLabel() })),
      cm.EditorState.allowMultipleSelections.of(true),
      cm.indentOnInput(),
      cm.bracketMatching(),
      cm.closeBrackets(),
      cm.autocompletion(),
      cm.highlightActiveLine(),
      cm.keymap.of([...cm.closeBracketsKeymap, ...cm.defaultKeymap, ...cm.historyKeymap, ...cm.completionKeymap]),
      cm.javascript({ typescript: false }),
      this.modeCompartment.of(this.modeExtensions(cm, this.mode())),
      this.themeCompartment.of(this.themeExtensions(cm, isDark)),
      cm.EditorView.updateListener.of((update) => {
        if (update.docChanged) {
          this.code.set(update.state.doc.toString());
        }
      }),
    ];

    this.view = new cm.EditorView({
      state: cm.EditorState.create({ doc: this.code() || '', extensions }),
      parent: host,
      root: document,
    });
  }

  /** Destroys the CodeMirror view when one was mounted. */
  ngOnDestroy(): void {
    this.destroyed = true;
    this.view?.destroy();
    this.view = null;
    this.cm = null;
    this.modeCompartment = null;
    this.themeCompartment = null;
    this.ariaLabelCompartment = null;
  }

  /** Emits the full value entered into the native textarea fallback. */
  handleFallbackChange(event: Event): void {
    const target = event.target as HTMLTextAreaElement | null;
    this.code.set(target?.value ?? '');
  }

  private resolvedAriaLabel(): string {
    return this.ariaLabel() || this.translate.instant('component.code_editor.aria_label');
  }

  private reconfigureAriaLabel(): void {
    const cm = this.cm;
    const view = this.view;
    const compartment = this.ariaLabelCompartment;
    if (!cm || !view || !compartment) return;
    view.dispatch({
      effects: compartment.reconfigure(cm.EditorView.contentAttributes.of({ 'aria-label': this.resolvedAriaLabel() })),
    });
  }

  private modeExtensions(cm: CodeMirrorModules, mode: CodeEditorMode): CodeMirrorExtension[] {
    if (mode === 'formula') return [];
    const syntaxLinter = cm.linter(
      (view) => {
        const doc = view.state.doc.toString();
        if (!doc.trim()) return [];
        try {
          new Function(doc);
          return [];
        } catch (error) {
          return [
            {
              from: 0,
              to: doc.length,
              severity: 'error' as const,
              message: `Syntax: ${(error as Error).message}`,
            },
          ];
        }
      },
      { delay: 0 }
    );
    return [
      cm.lineNumbers(),
      cm.foldGutter(),
      ...(cm.foldKeymap ? [cm.keymap.of(cm.foldKeymap)] : []),
      syntaxLinter,
      cm.lintGutter(),
    ];
  }

  private themeExtensions(cm: CodeMirrorModules, _isDark: boolean): CodeMirrorExtension[] {
    // Upstream applies the One Dark editor theme unconditionally — the dark editor
    // surface on a light page is the intended look, not a dark-mode-only style.
    void _isDark;
    return [cm.oneDarkTheme, cm.syntaxHighlighting(cm.oneDarkHighlightStyle)];
  }
}
