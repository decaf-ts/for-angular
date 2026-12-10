/**
 * @module app/handlers/UserRequestPageHandler
 * @description Handler for the `user-request-model` route.
 * @summary Captures the output badge and trigger button rendered by `UserRequestPageModel`,
 * invokes `UserRequestHandler.handle` against `UserDataForm` through
 * `AngularUserRequestRenderingContext`, and mirrors the resolved JSON or error message into the
 * output badge.
 */
import { UserRequestHandler } from '@decaf-ts/ui-decorators/user-requests';
import type { RenderingFacade } from '@decaf-ts/ui-decorators/user-requests';
import { NgxRenderingEngine } from 'src/lib/engine/NgxRenderingEngine';
import { NgxEventHandler } from 'src/lib/handlers';
import { UserDataForm } from '../forms/UserDataForm';
import '../user-requests/handlers/user-data-handler';
import type { UserData } from '../user-requests/handlers/user-data-handler';
import { AngularUserRequestRenderingContext } from '../user-requests/user-request-rendering-context';

/** @description Writable signal surface used on captured components. */
interface IWritable<T> {
  (): T;
  set(value: T): void;
}

/** @description Output badge surface captured by the render hook. */
export interface IUserRequestOutputBadge {
  className: () => string;
  content: IWritable<string | undefined>;
}

/** @description Button surface captured on click to toggle its pending state. */
export interface IUserRequestTriggerButton {
  disabled?: IWritable<boolean>;
}

/** @description Marker class identifying the output badge on `UserRequestPageModel`. */
export const USER_REQUEST_OUTPUT_CLASS = 'dcf-ur-output';

/**
 * @description Drives the `user-data` modal request flow on the `/models/user-request-model` route.
 * @class UserRequestPageHandler
 * @extends {NgxEventHandler}
 * @memberOf module:app/handlers/UserRequestPageHandler
 */
export class UserRequestPageHandler extends NgxEventHandler {
  /** @description Captured output badge updated with the latest request result or error. */
  static outputBadge?: IUserRequestOutputBadge;

  /** @description Latest formatted result or error text. */
  static outputText = '';

  /** @description Whether a user request is currently in flight. */
  static pending = false;

  /** @description Monotonic counter generating unique request ids. */
  static requestCounter = 0;

  /** @description Factory building the rendering facade; overridable in unit specs. */
  static createContext: () => RenderingFacade = () =>
    new AngularUserRequestRenderingContext(NgxRenderingEngine.environment);

  /** @description Resets handler statics when a new route render mounts. */
  static resetState(): void {
    UserRequestPageHandler.outputBadge = undefined;
    UserRequestPageHandler.outputText = '';
    UserRequestPageHandler.pending = false;
    UserRequestPageHandler.requestCounter = 0;
  }

  /**
   * @description Captures the output badge on render and resets state on route re-entry.
   * @param {unknown} component - Rendered component instance.
   * @return {Promise<void>} Resolves after state synchronization.
   */
  override async render(component: unknown): Promise<void> {
    const target = component as Partial<IUserRequestOutputBadge>;
    if (
      typeof target.className === 'function' &&
      target.className().includes(USER_REQUEST_OUTPUT_CLASS) &&
      target.content &&
      typeof target.content === 'function' &&
      'set' in target.content
    ) {
      if (UserRequestPageHandler.outputBadge !== target) {
        UserRequestPageHandler.outputBadge = target as IUserRequestOutputBadge;
        UserRequestPageHandler.outputText = '';
        UserRequestPageHandler.pending = false;
      }
      UserRequestPageHandler.outputBadge.content.set(UserRequestPageHandler.outputText);
    }
  }

  /**
   * @description Runs the `user-data` user request when the trigger button is clicked.
   * @param {unknown} component - Clicked button component instance.
   * @param {unknown} _event - Click event payload.
   * @param {unknown} prop - Model property name bound to `@uionclick`.
   * @return {Promise<void>} Resolves once the modal request settles.
   */
  override async handleClick(component: unknown, _event?: unknown, prop?: unknown): Promise<void> {
    if (prop !== undefined && prop !== 'requestAction') return;
    if (UserRequestPageHandler.pending) return;

    const button = component as Partial<IUserRequestTriggerButton> | undefined;
    const setDisabled = (value: boolean): void => {
      if (button?.disabled && typeof button.disabled === 'function' && 'set' in button.disabled) {
        button.disabled.set(value);
      }
    };

    UserRequestPageHandler.pending = true;
    UserRequestPageHandler.outputText = '';
    UserRequestPageHandler.outputBadge?.content.set('');
    setDisabled(true);

    try {
      const resolved = (await UserRequestHandler.handle(
        {
          id: `user-data-${++UserRequestPageHandler.requestCounter}`,
          type: 'user-data',
          payload: new UserDataForm({}),
        },
        UserRequestPageHandler.createContext()
      )) as UserData;
      UserRequestPageHandler.outputText = JSON.stringify(resolved);
    } catch (error) {
      const err = error as Error;
      UserRequestPageHandler.outputText = `ERROR: ${err.name}: ${err.message}`;
    } finally {
      UserRequestPageHandler.pending = false;
      setDisabled(false);
      UserRequestPageHandler.outputBadge?.content.set(UserRequestPageHandler.outputText);
    }
  }
}
