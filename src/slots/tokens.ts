/**
 * @module for-angular/slots/tokens
 * @description Angular injection tokens for the slot registry.
 * @summary Exposes the process-local {@link SlotRegistry} to standalone
 * components and services without forcing every consumer to construct one.
 *
 * @link {@link SLOT_REGISTRY}
 */

import { InjectionToken } from "@angular/core";
import { SlotRegistry } from "./registry";

/**
 * @description Application-wide slot registry.
 * @summary `providedIn: "root"` yields one registry per Angular injector tree,
 * so plugins registering during bootstrap and outlets rendering later share the
 * same ledger.
 * @type {InjectionToken<SlotRegistry>}
 */
export const SLOT_REGISTRY = new InjectionToken<SlotRegistry>(
  "decaf.slot-registry",
  {
    providedIn: "root",
    factory: () => new SlotRegistry(),
  }
);
