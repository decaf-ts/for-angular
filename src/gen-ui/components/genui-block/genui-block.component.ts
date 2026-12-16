import { Component, ElementRef, computed, effect, inject, input, model, output, untracked } from '@angular/core';
import { AngularEngineKeys, DcfBadgeComponent, Dynamic, NgxMediaService, generateRandomValue } from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import type { IGenuiBlockTheme } from './theme';
import { genuiBlockTheme } from './theme';
import { GenuiActionService } from '../../genui-action.service';
import { GenuiI18nService } from '../../i18n/genui-i18n';
import { loadBlockState, saveBlockState } from '../../interaction-store';
import {
  EMPTY_GENUI_CONTEXT,
  GenuiBlockState,
  collectSecretIds,
  type GenuiActionRequest,
  type GenuiOpenLinkEvent,
  type GenuiRenderContext,
} from '../../render-context';
import type { GenuiSpec } from '../../types';
import { GenuiActionProvenanceComponent } from '../genui-action-provenance/genui-action-provenance.component';
import { GenuiNodeComponent } from '../genui-node/genui-node.component';

/**
 * @description Renders one GenUI spec and owns its interaction state
 * @summary Wraps a {@link GenuiNodeComponent} tree with a
 * {@link GenuiBlockState}, restores/persists state through
 * {@link loadBlockState}/{@link saveBlockState}, collects password field ids via
 * {@link collectSecretIds}, and forwards actions to both the host `action`
 * output and {@link GenuiActionService}. A change of session/block/spec identity
 * rehydrates state for the new key.
 *
 * The component renders through an external template and stylesheet, takes its
 * class hooks from {@link genuiBlockTheme}, implements {@link IDecafComponent},
 * carries `@Dynamic()` so the engine registry can render it by tag, and follows
 * the media service's dark palette through
 * {@link AngularEngineKeys.DARK_PALETTE_CLASS}. The stylesheet compiles the
 * `_genui-palette.scss` dark mixin, so the published package carries the dark
 * `--decaf-*` vocabulary with no extra consumer `styles` entry.
 * @class GenuiBlockComponent
 * @example
 * ```html
 * <ngx-decaf-genui-block [spec]="spec" [context]="context" (action)="onAction($event)" />
 * ```
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-genui-block',
  templateUrl: './genui-block.component.html',
  styleUrl: './genui-block.component.scss',
  imports: [DcfBadgeComponent, GenuiNodeComponent, GenuiActionProvenanceComponent],
  standalone: true,
})
export class GenuiBlockComponent implements IDecafComponent {
  /** Theme slots (published class hooks) of the block renderer. */
  protected readonly theme: IGenuiBlockTheme = genuiBlockTheme;
  private readonly actions = inject(GenuiActionService);
  private readonly i18n = inject(GenuiI18nService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);

  /** @description Spec to render. */
  readonly spec = input.required<GenuiSpec>();
  /** @description Identity used for state scoping and action provenance. */
  readonly context = input<GenuiRenderContext>(EMPTY_GENUI_CONTEXT);
  /** @description Optional external key hint for persisted state. */
  readonly stateKey = input<string | null>(null);
  /** @description Persist interaction state to `localStorage` (default `true`). */
  readonly persist = input<boolean>(true);

  /** @description Emitted for every action the block fires. */
  readonly action = output<GenuiActionRequest>();
  /** @description Emitted for every validated link the block opens. */
  readonly openLink = output<GenuiOpenLinkEvent>();

  /** @description Reactive interaction state backing the rendered tree. */
  readonly state = new GenuiBlockState();
  /** @description Localizer bound with the component's i18n service. */
  readonly t = (key: Parameters<GenuiI18nService['t']>[0]) => this.i18n.t(key);

  /** Caller-provided classes joined to the root slot. */
  readonly className = input('');
  /** Unique component instance id. */
  readonly uid = input(`dcf-genui-block-${generateRandomValue()}`);
  /** Application locale. */
  readonly locale = model('');
  /** Whether the component is refreshing. */
  readonly refreshing = model(false);
  /** Whether the component follows the media service's dark palette. */
  readonly enableDarkMode = input(true);

  /** Root theme classes joined with caller classes. */
  readonly elementClass = computed(() => `${this.theme.root} ${this.className()}`.trim());

  private configuredKey: string | null = null;

  constructor() {
    effect(() => {
      const spec = this.spec();
      const context = this.context();
      const secret = collectSecretIds(spec);
      this.state.configure(spec, context, secret);
      const key = `${context.sessionId}:${context.blockId}:${context.specId}`;
      if (this.configuredKey !== key) {
        this.configuredKey = key;
        const persisted = this.persist() ? loadBlockState(context, secret) : null;
        if (persisted !== null) this.state.hydrate(persisted);
      }
      this.state.onAction = (name, payload) => this.dispatch(name, payload);
      this.state.onOpenLink = (href) => this.openLink.emit({ href, blockId: context.blockId, specId: context.specId });
    });

    effect(() => {
      if (!this.persist()) return;
      const snapshot = this.state.snapshot();
      const context = this.state.context();
      const secret = this.state.secretIds();
      if (context.sessionId === '' && context.blockId === EMPTY_GENUI_CONTEXT.blockId) return;
      saveBlockState(context, snapshot, secret);
    });

    effect(() => {
      const enabled = this.enableDarkMode();
      const isDark = enabled && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, isDark));
    });
  }

  private dispatch(name: string, payload: Record<string, unknown>): void {
    const context = this.state.context();
    const request: GenuiActionRequest = {
      name,
      payload,
      blockId: context.blockId,
      specId: context.specId,
    };
    this.action.emit(request);
    void this.actions.relay({ ...request, sessionId: context.sessionId }, this.state.secretIds());
  }
}
