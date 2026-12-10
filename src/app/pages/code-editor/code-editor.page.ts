/**
 * @module app/pages/code-editor/code-editor.page
 * @description Hand-written code editor demo page.
 * @summary Hosts the code editor with mode selection, example snippets, syntax status and edit statistics.
 */
import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { IonContent } from '@ionic/angular';
import { TranslatePipe } from '@ngx-translate/core';
import { DcfCodeEditorComponent } from '../../../code-editor/public-api';
import type { CodeEditorMode } from '../../../code-editor/public-api';
import { DcfButtonComponent, DcfSelectComponent } from '../../../lib/components';
import { DcfCardComponent, DcfCardTitleComponent } from '../../../lib/components/card/card.component';
import { DcfContainerComponent } from '../../../lib/components/container/container.component';

interface CodeSnippet {
  readonly id: string;
  readonly label: string;
  readonly mode: CodeEditorMode;
  readonly code: string;
}

const SNIPPETS: CodeSnippet[] = [
  {
    id: 'transform',
    label: 'codeEditorPage.snippet_transform',
    mode: 'code',
    code: 'const value = Number($input.value ?? 0);\nreturn value * 2 + 1;',
  },
  {
    id: 'filter',
    label: 'codeEditorPage.snippet_filter',
    mode: 'code',
    code: 'const items = Array.isArray($input.items) ? $input.items : [];\nreturn items.filter((item) => item.active);',
  },
  {
    id: 'formula',
    label: 'codeEditorPage.snippet_formula',
    mode: 'formula',
    code: '$input.value > 0 && $input.value < 100',
  },
];

/** Code editor demo page. */
@Component({
  selector: 'app-code-editor',
  imports: [
    IonContent,
    TranslatePipe,
    DcfContainerComponent,
    DcfCardComponent,
    DcfCardTitleComponent,
    DcfCodeEditorComponent,
    DcfSelectComponent,
    DcfButtonComponent,
  ],
  templateUrl: './code-editor.page.html',
  styleUrl: './code-editor.page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CodeEditorPage {
  protected readonly snippets = SNIPPETS;
  protected readonly modeOptions = [
    { value: 'code', text: 'codeEditorPage.mode_code' },
    { value: 'formula', text: 'codeEditorPage.mode_formula' },
  ];
  protected readonly mode = signal<CodeEditorMode>('code');
  protected readonly code = signal(SNIPPETS[0].code);
  protected readonly lastEmitted = signal('');
  protected readonly lineCount = computed(() => (this.code() ? this.code().split('\n').length : 0));
  protected readonly characterCount = computed(() => this.code().length);
  protected readonly status = computed(() => {
    if (this.mode() === 'formula') return { state: 'formula' as const };
    const code = this.code().trim();
    if (!code) return { state: 'empty' as const };
    try {
      new Function(code);
      return { state: 'valid' as const };
    } catch (error) {
      return { state: 'invalid' as const, message: (error as Error).message };
    }
  });

  /** Updates the editor mode from the native mode selector. */
  /** Stores the latest editor output for the emitted-code panel. */
  protected handleCodeChange(value: string): void {
    this.code.set(value);
    this.lastEmitted.set(value);
  }

  /** Loads a built-in code or formula example. */
  protected handleLoadSnippet(snippet: CodeSnippet): void {
    this.mode.set(snippet.mode);
    this.code.set(snippet.code);
  }

  /** Clears the editor and restores code mode. */
  protected handleReset(): void {
    this.mode.set('code');
    this.code.set('');
    this.lastEmitted.set('');
  }
}
