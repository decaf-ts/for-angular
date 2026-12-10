/**
 * @module app/handlers/LoginHandler
 * @description Event handler managing user login submissions.
 * @summary Validates user credentials, records authenticated session state on the window object,
 * displays feedback toasts, and navigates to the dashboard upon successful authentication.
 */
import { Router } from '@angular/router';
import { NgxRenderingEngine } from '../../lib/engine';
import { NgxEventHandler } from '../../lib/handlers';
import { setOnWindow } from '../../lib/shared/helpers';
import type { ICrudFormEvent } from '../../lib/shared/interfaces';
import type { KeyValue } from '../../lib/shared/types';
import { getNgxToast } from '../../lib/utils/NgxToast';

/**
 * @description Authentication event handler for login forms.
 * @summary Extends {@link NgxEventHandler} to inspect login form data for non-empty credentials,
 * store the logged-in user on the global window, present feedback toasts, and navigate to `/dashboard`.
 *
 * @class LoginHandler
 * @extends {NgxEventHandler}
 * @memberOf module:app/handlers/LoginHandler
 */
export class LoginHandler<LoginForm> extends NgxEventHandler {
  /**
   * @description Optional router instance for navigation.
   */
  declare router: Router;

  /**
   * @description Handles the login submission event.
   * @summary Validates presence of username and password. On success: records username in window session,
   * schedules navigation to `/dashboard`, and presents a success toast. On failure: displays an error toast
   * and prevents navigation.
   * @param {Partial<ICrudFormEvent>} event Event containing submitted form credentials.
   * @return {Promise<void>} Resolves when the submission handling completes.
   */
  override async handle(event?: ICrudFormEvent<LoginForm>): Promise<void> {
    const data = ((event && event.data) || {}) as KeyValue;
    const username = data['username'] as string | undefined;
    const password = data['password'] as string | undefined;

    const success = Boolean(username && password && String(username).trim() && String(password).trim());

    if (success) {
      setOnWindow('loggedUser', username);
      const injectedRouter = this.router;
      let engineRouter: unknown;
      try {
        engineRouter = NgxRenderingEngine.instance().router();
      } catch {
        // Outside session context
      }

      setTimeout(async () => {
        try {
          if (injectedRouter && typeof injectedRouter.navigate === 'function') {
            await injectedRouter.navigate(['/dashboard']);
            return;
          }
          if (
            engineRouter &&
            typeof (engineRouter as { navigate: (path: string) => Promise<boolean> }).navigate === 'function'
          ) {
            await (engineRouter as { navigate: (path: string) => Promise<boolean> }).navigate('/dashboard');
          }
        } catch {
          // Silently ignore navigation errors when executed outside an active routing tree
        }
      }, 50);
    }

    try {
      await getNgxToast().create({
        message: success ? 'Login successful!' : 'Invalid username or password.',
        duration: 3000,
        color: success ? 'dark' : 'danger',
        position: 'top',
      });
    } catch {
      // Ignore toast presentation errors in headless test environments
    }
  }
}
