/**
 * @module graph/components/feature-host/graph-model-builder-host
 * @description Dependency-free host for the graph's model-builder ports.
 *
 * Renders the host-provided model-builder component when one is registered
 * through {@link GRAPH_MODEL_BUILDER_COMPONENT}; otherwise it degrades to a
 * JSON textarea, so the `/diagrams` entry point keeps building and running
 * without the optional code-editor peers.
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
  reflectComponentType,
  viewChild,
} from '@angular/core';
import { IonTextarea } from '@ionic/angular';
import { GRAPH_MODEL_BUILDER_COMPONENT } from './graph-feature-components';

/** Shape of the output emitter exposed by a registered model-builder component. */
interface ModelBuilderInstance {
  structuredOutputChangeEvent?: {
    subscribe?: (next: (value: Record<string, unknown>) => void) => { unsubscribe(): void };
  };
}

/** @see GraphModelBuilderHostComponent */
/**
 * Injection host for the feature model-builder: renders the host-registered
 * model-builder component (see `GRAPH_MODEL_BUILDER_COMPONENT`) or falls back
 * to a plain JSON textarea, forwarding the structured-output definition text.
 * @category Graph
 */

@Component({
  selector: 'ngx-decaf-model-builder',
  standalone: true,
  imports: [NgComponentOutlet, IonTextarea],
  template: `
    @if (component; as modelBuilder) {
      <ng-container
        #outlet="ngComponentOutlet"
        [ngComponentOutlet]="modelBuilder"
        [ngComponentOutletInputs]="outletInputs()"
      ></ng-container>
    } @else {
      <ion-textarea
        class="graph-model-builder-fallback"
        [value]="definitionText"
        [rows]="6"
        [autoGrow]="true"
        placeholder='{"model": "..."}'
        aria-label="Structured output definition"
        (ionInput)="onFallbackInput($event)"
      ></ion-textarea>
    }
  `,
})
export class GraphModelBuilderHostComponent implements OnDestroy {
  /** Host-registered concrete model-builder component, or `null` for the textarea fallback. */
  readonly component = inject(GRAPH_MODEL_BUILDER_COMPONENT, { optional: true });

  @Input() structuredOutputMode = false;
  @Input() definition: Record<string, unknown> | null = null;
  @Output() structuredOutputChangeEvent = new EventEmitter<Record<string, unknown>>();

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

  /** Serialised definition shown by the fallback textarea. */
  get definitionText(): string {
    return this.definition ? JSON.stringify(this.definition, null, 2) : '';
  }

  /**
   * Inputs forwarded to the registered model-builder component.
   * @summary Only inputs the registered component declares are forwarded: setting an undeclared
   * input throws NG0303. The model builder declares both `structuredOutputMode` and `definition`,
   * so it receives them; a consumer component that declares only one receives only that one.
   * @return Inputs accepted by the registered component.
   */
  outletInputs(): Record<string, unknown> {
    const component = this.component;
    if (!component) return {};
    const declared = new Set(
      (reflectComponentType(component)?.inputs ?? []).flatMap((input) => [input.propName, input.templateName])
    );
    const candidates: Record<string, unknown> = {
      structuredOutputMode: this.structuredOutputMode,
      definition: this.definition,
    };
    return Object.fromEntries(Object.entries(candidates).filter(([name]) => declared.has(name)));
  }

  /** Subscribes to the registered component's `structuredOutputChangeEvent` output. */
  onComponentActivate(instance: unknown): void {
    this.subscription?.unsubscribe();
    const emitter = (instance as ModelBuilderInstance | null)?.structuredOutputChangeEvent;
    if (emitter && typeof emitter.subscribe === 'function') {
      this.subscription = emitter.subscribe((value) => this.structuredOutputChangeEvent.emit(value));
    }
  }

  /** Emits a definition parsed from the fallback textarea. */
  onFallbackInput(event: Event): void {
    const raw = (event.target as HTMLTextAreaElement).value.trim();
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        this.structuredOutputChangeEvent.emit(parsed as Record<string, unknown>);
        return;
      }
    } catch {
      // Fall through to the model-only definition shape.
    }
    this.structuredOutputChangeEvent.emit({ model: raw });
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
  }
}
