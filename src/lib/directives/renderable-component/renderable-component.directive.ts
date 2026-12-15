/**
 * @module lib/directives/renderable-component.directive
 * @description Session ownership and event routing for dynamically rendered components.
 */
import { Directive, input, viewChild, ViewContainerRef } from '@angular/core';
import type { TemplateRef } from '@angular/core';
import type { Model } from '@decaf-ts/decorator-validation';
import { NgxRenderingEngine } from '../../engine/NgxRenderingEngine';
import type { IDcfRenderSession } from '../../engine/interfaces';
import type { IRenderedModel } from '../../shared/interfaces';
import type { FormParent, KeyValue } from '../../shared/types';
import { DcfModelDirective } from '../model/model.directive';

/**
 * @description Owns a dynamic render session and routes its events through the model directive.
 * @summary The engine subscribes to each rendered node's outputs. This directive connects the
 * session to the inherited handler and destroys only its own session on replacement or teardown.
 * Descendants sharing a parent session never take ownership or install another event handler.
 * @template M - Model rendered by the host.
 */
@Directive()
export abstract class DcfRenderableComponentDirective<M extends Model>
  extends DcfModelDirective<M>
  implements IRenderedModel
{
  /** @description Insertion point of the dynamically rendered component. */
  readonly vcr = viewChild('componentOuter', { read: ViewContainerRef });

  /** @description Consumer content projected into the rendered component. */
  readonly inner = viewChild<TemplateRef<unknown>>('projectedTemplate');

  /** @description Global properties inherited by the rendered tree. */
  readonly globals = input<Record<string, unknown>>({});

  /** @description Optional parent form shared with the rendered component. */
  readonly parentForm = input<FormParent | undefined>();

  /** @description Whether component content can be projected. */
  readonly projectable = input<boolean>(true);

  /** @description Optional identifier of the rendered model. */
  readonly rendererId = input<string | undefined>();

  /** @description Stateless engine used to materialize render requests. */
  protected readonly engine = NgxRenderingEngine.instance();

  /** @description Session created by this host; shared parent sessions are never owned here. */
  protected ownedSession?: IDcfRenderSession;

  /** @description Releases the current tree before replacement or host destruction. */
  protected destroyRenderSession(): void {
    this.ownedSession?.destroy();
    this.ownedSession = undefined;
  }

  /** @description Tears down the owned render session and inherited resources. */
  override async ngOnDestroy(): Promise<void> {
    this.destroyRenderSession();
    await super.ngOnDestroy();
  }

  /**
   * @description Connects the engine's existing event subscriptions to model orchestration.
   * @summary Installs one sink on the owned session without subscribing to component outputs
   * again. Events reach inherited model dispatch: matching handlers return without bubbling,
   * unhandled submits use the transaction pipeline, and unhandled non-submit events emit
   * `listenEvent`.
   * @param {IDcfRenderSession} session - Newly created session owned by this host.
   */
  protected subscribeEvents(session: IDcfRenderSession): void {
    this.ownedSession = session;
    session.sink = (event) => {
      if (session.destroyed) return;
      const payload = (event.event ?? {}) as KeyValue;
      const payloadName = typeof payload['name'] === 'string' ? (payload['name'] as string) : undefined;
      // Decaf custom events (IBaseCustomEvent/ICrudFormEvent) carry their dispatch name in the
      // payload next to role/handler(s)/component; a plain domain payload's `name` field must
      // not override the output event name.
      const carriesEventName =
        !!payloadName && ['component', 'role', 'handler', 'handlers'].some((key) => payload[key] !== undefined);
      void this.handleEvent({
        // Payload fields (the emitting `component`, `isModalChild`) win over the envelope ones;
        // only the event name follows the rule above.
        component: event.component,
        isModalChild: session.globals?.['isModalChild'] ?? this.isModalChild(),
        ...payload,
        name: carriesEventName ? (payloadName as string) : event.name,
      }).catch((error: unknown) => {
        this.log.for(this.subscribeEvents).error('Failed to handle rendered component event', error as Error);
      });
    };
  }
}
