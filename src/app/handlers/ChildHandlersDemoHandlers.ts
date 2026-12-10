/**
 * @module app/handlers/ChildHandlersDemoHandlers
 * @description Render handlers used to demonstrate child handler inheritance and replacement.
 */
import { NgxEventHandler } from 'src/lib/handlers';
import { RenderProbeHandler } from './RenderProbeHandler';

/** @description Shows that a child inherits its linked model's render handler. */
export class InheritedChildRenderHandler extends NgxEventHandler {
  /** @description Shows the inherited child's render toast. */
  override async render(_component: unknown, _name: unknown): Promise<void> {
    RenderProbeHandler.show('Child render [inherited]');
  }
}

/** @description Shows that declared child handlers replace linked model handlers. */
export class DeclaredChildRenderHandler extends NgxEventHandler {
  /** @description Shows the declared child's render toast. */
  override async render(_component: unknown, _name: unknown): Promise<void> {
    RenderProbeHandler.show('Child render [declared]');
  }
}

/** @description Shows that nested child handlers come from their linked model. */
export class NestedChildRenderHandler extends NgxEventHandler {
  /** @description Shows the nested child's render toast. */
  override async render(_component: unknown, _name: unknown): Promise<void> {
    RenderProbeHandler.show('Child render [nested]');
  }
}

/** @description Shows that grandchild handlers come from their linked model. */
export class GrandchildRenderHandler extends NgxEventHandler {
  /** @description Shows the grandchild's render toast. */
  override async render(_component: unknown, _name: unknown): Promise<void> {
    RenderProbeHandler.show('Child render [grandchild]');
  }
}

/** @description Marks the linked handler replaced by declared child handlers. */
export class LinkedOverriddenChildRenderHandler extends NgxEventHandler {
  /** @description Shows a toast that must remain absent in the demo. */
  override async render(_component: unknown, _name: unknown): Promise<void> {
    RenderProbeHandler.show('Child render [linked-overridden]');
  }
}
