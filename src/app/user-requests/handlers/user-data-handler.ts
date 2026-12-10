/**
 * @module app/user-requests/handlers/user-data-handler
 * @summary Demo app `user-data` user request handler for the DECAF-45 engine.
 * @description Application-owned handler (not a library example): registered implicitly through
 * the `@userRequest("user-data")` decorator metadata, so `UserRequestHandler.handle(request,
 * renderingEngine)` resolves it by request `type` and dispatches through the provided
 * rendering-engine facade. Normalizes submissions (`name` trimmed, `email` lowercased) without
 * logging PII values.
 */
import type { Context, ContextFlags, ContextualArgs } from '@decaf-ts/core';
import type { CancelledError, UserRequest } from '@decaf-ts/ui-decorators/user-requests';
import { userRequest, UserRequestHandler } from '@decaf-ts/ui-decorators/user-requests';

/**
 * @summary Payload/result shape resolved by the `user-data` handler.
 * @description The normalized user data returned to the caller: `name` is the trimmed full name,
 * `email` is the lowercase-encoded email address.
 */
export interface UserData {
  name: string;
  email: string;
}

/**
 * @summary Demo `user-data` handler.
 * @description Presents the user request through the rendering-engine facade (the generic library
 * modal) and normalizes the submission (`name` trimmed, `email` lowercased).
 * @class UserDataUserRequestHandler
 * @extends {UserRequestHandler<UserData>}
 * @memberOf module:app/user-requests/handlers/user-data-handler
 */
@userRequest('user-data')
export class UserDataUserRequestHandler extends UserRequestHandler<UserData> {
  /**
   * Resolves the `user-data` request.
   * @param {UserRequest<UserData>} request - The user request carrying the `user-data` id/type.
   * @param {...ContextualArgs<Context<ContextFlags<any>>>} args - Optional contextual rest args.
   * @returns {Promise<UserData>} Resolves with the normalized submission once submitted.
   * @throws {CancelledError} When the user cancels the request mid-resolution.
   * @throws {ValidationError} When the submitted form fails validation.
   */
  async handle(request: UserRequest<UserData>, ...args: ContextualArgs<Context<ContextFlags<any>>>): Promise<UserData> {
    const { log } = await this.logCtx([request, ...args], this.handle, true);
    log.info(`Resolving user-data request "${request.id}"`);
    // Payload carries PII (name/email) — log the shape only, never the values.
    log.debug(
      `User-data request payload received (fields: ${Object.keys(request.payload ?? {}).join(', ') || 'none'})`
    );
    try {
      const submitted = await this.getInput(request, ...args);
      log.verbose(`Normalizing user-data submission for request "${request.id}"`);
      const normalized: UserData = {
        name: submitted.name.trim(),
        email: submitted.email.toLowerCase(),
      };
      log.info(`Resolved user-data request "${request.id}"`);
      log.debug('Normalized user-data payload ok (PII values not logged)');
      return normalized;
    } catch (error) {
      log.error(`Failed to resolve user-data request "${request.id}"`, error);
      throw error;
    }
  }
}
