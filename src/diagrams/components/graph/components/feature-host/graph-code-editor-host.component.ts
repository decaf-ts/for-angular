/**
 * @module graph/components/feature-host/graph-code-editor-host
 * @description Dependency-free host for the graph's code-editor ports.
 *
 * Renders the host-provided `/code-editor` component when one is registered
 * through {@link GRAPH_CODE_EDITOR_COMPONENT}; otherwise it degrades to an
 * `ion-textarea`, so the `/diagrams` entry point keeps building and running
 * without the CodeMirror peer family installed.
 */
import { NgComponentOutlet } from '@angular/common';
import {
  Component,
  EventEmitter,
  inject,
  Input,
  OnDestroy,
  Output,
  afterNextRender,
  viewChild,
} from '@angular/core';
import { IonTextarea } from '@ionic/angular';
import { GRAPH_CODE_EDITOR_COMPONENT } from './graph-feature-components';
import { declaredComponentInputs, subscribeComponentReference } from './graph-feature-host-helpers';

/** @see GraphCodeEditorHostComponent */
/**
 * Injection host for the feature code editor: renders the host-registered
 * editor component (see `GRAPH_CODE_EDITOR_COMPONENT`) or falls back to a plain
 * Ionic textarea when none is registered, forwarding edits to both.
 * @category Graph
 */

@Component({
  selector: 'ngx-decaf-graph-code-editor',
  standalone: true,
  imports: [NgComponentOutlet, IonTextarea],
  template: `
    @if (component; as codeEditor) {
      <ng-container
        #outlet="ngComponentOutlet"
        [ngComponentOutlet]="codeEditor"
        [ngComponentOutletInputs]="outletInputs()"
      ></ng-container>
    } @else {
      <ion-textarea
        class="graph-code-editor-fallback"
        [value]="code"
        [placeholder]="placeholder"
        [rows]="mode === 'formula' ? 1 : 8"
        [autoGrow]="mode === 'formula'"
        [attr.aria-label]="ariaLabel"
        (ionInput)="onFallbackInput($event)"
      ></ion-textarea>
    }
  `,
})
export class GraphCodeEditorHostComponent implements OnDestroy {
  /** Host-registered concrete editor component, or `null` for the textarea fallback. */
  readonly component = inject(GRAPH_CODE_EDITOR_COMPONENT, { optional: true });

  @Input() mode: 'formula' | 'code' = 'code';
  @Input() code = '';
  @Input() placeholder = '';
  @Input() ariaLabel = 'Code editor';
  /** CSS height of the code editor in code mode (for example `320px`); empty keeps the editor default. */
  @Input() height = '';
  /** CSS minimum height of the code editor in code mode; empty keeps the editor default. */
  @Input() minHeight = '';
  @Output() codeChange = new EventEmitter<string>();

  /**
   * Outlet directive reference; Angular 21 `NgComponentOutlet` exposes the created component
   * through `componentInstance` and has no activation output.
   */
  private readonly outlet = viewChild<NgComponentOutlet>('outlet');

  private subscription?: { unsubscribe(): void };

  constructor() {
    // the outlet creates the registered component during the first render; subscribe after it
    afterNextRender(() => {
      const instance = this.outlet()?.componentInstance;
      if (instance) this.onComponentActivate(instance);
    });
  }

  /**
   * Inputs forwarded to the registered editor component.
   * @summary Only inputs the registered component declares are forwarded: setting an undeclared
   * input throws NG0303. A component declaring all of them receives `mode`, `code`,
   * `placeholder`, `ariaLabel`, and `height`/`minHeight` when they are set; one declaring only
   * `code` receives only `code`.
   * @return Inputs accepted by the registered component.
   */
  outletInputs(): Record<string, unknown> {
    return declaredComponentInputs(this.component, {
      mode: this.mode,
      code: this.code,
      placeholder: this.placeholder,
      ariaLabel: this.ariaLabel,
      ...(this.height ? { height: this.height } : {}),
      ...(this.minHeight ? { minHeight: this.minHeight } : {}),
    });
  }

  /**
   * Subscribes to the registered component's `codeChange` output, or to its `code` model signal
   * when the component declares `code` as a `model()` (whose instance has no `codeChange`
   * property).
   * @param instance - Activated registered component instance.
   */
  onComponentActivate(instance: unknown): void {
    this.subscription?.unsubscribe();
    this.subscription = subscribeComponentReference<string>(instance, ['codeChange', 'code'], (value) =>
      this.codeChange.emit(value)
    );
  }

  /** Emits the fallback textarea value. */
  onFallbackInput(event: Event): void {
    this.codeChange.emit((event.target as HTMLTextAreaElement).value);
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
  }
}
