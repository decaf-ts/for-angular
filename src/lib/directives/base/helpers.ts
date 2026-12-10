import { CrudOperations, OperationKeys } from '@decaf-ts/db-decorators';
import { UIFunctionLike } from '@decaf-ts/ui-decorators';

/**
 * @description Resolves declared event factories into callable handlers.
 * @summary Each entry is invoked once: a constructor-like result is instantiated and its
 * same-named member taken as the handler, a plain function is taken as-is, and anything else is
 * discarded. Exported as a free function so components outside the {@link DcfBaseDirective}
 * inheritance chain (the table, whose chain starts at `DcfRepositoryDirective`) resolve child
 * events through the same implementation instead of duplicating the loop.
 * @param {Record<string, UIFunctionLike>} events - Declared event factories keyed by event name.
 * @return {Record<string, UIFunctionLike>} The resolved handlers keyed by event name.
 * @function resolveEventHandlers
 * @memberOf module:lib/directives/base.directive
 */
export function resolveEventHandlers(events: Record<string, UIFunctionLike>): Record<string, UIFunctionLike> {
  const resolved: Record<string, UIFunctionLike> = {};
  for (const [key, fn] of Object.entries(events)) {
    const event = fn();
    if (typeof event === 'function' && event.prototype) {
      const candidate = new (event as new () => Record<string, UIFunctionLike>)()[key];
      if (candidate) {
        resolved[key] = candidate;
      }
    } else if (typeof event === 'function') {
      resolved[key] = event as UIFunctionLike;
    }
  }
  return resolved;
}

/**
 * @description Determines whether a CRUD operation is permitted for a given state.
 * @summary Holds the rule used by {@link DcfBaseDirective.isAllowed}: the operation must be
 * listed, the component must not be in CREATE, and the operation must differ from the one
 * currently being performed. Exported as a free function so components outside the
 * {@link DcfBaseDirective} inheritance chain apply the same rule.
 * @param {string} operation - CRUD operation to check.
 * @param {CrudOperations[] | undefined} operations - Allowed operations.
 * @param {CrudOperations | ''} currentOperation - Operation currently being performed.
 * @return {boolean} Whether the operation is currently allowed.
 * @function isOperationAllowed
 * @memberOf module:lib/directives/base.directive
 */
export function isOperationAllowed(
  operation: string,
  operations: CrudOperations[] | undefined,
  currentOperation: CrudOperations | ''
): boolean {
  if (!operations || !Array.isArray(operations)) {
    return false;
  }
  return (
    operations.includes(operation as CrudOperations) &&
    currentOperation !== OperationKeys.CREATE &&
    ((currentOperation || '').toLowerCase() !== operation.toLowerCase() || !currentOperation)
  );
}
