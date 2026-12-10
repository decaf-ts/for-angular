/**
 * @module app/handlers/UserRequestPageHandler.spec
 * @description Unit tests for `UserRequestPageHandler` driving `/models/user-request-model`.
 */
import { signal } from '@angular/core';
import { ValidationError } from '@decaf-ts/db-decorators';
import { RenderingEngine } from '@decaf-ts/ui-decorators';
import { CancelledError, type RenderingFacade, UserRequestHandler } from '@decaf-ts/ui-decorators/user-requests';
import { NgxRenderingEngine } from 'src/lib/engine/NgxRenderingEngine';
import { UserDataForm } from '../forms/UserDataForm';
import { UserRequestPageModel } from '../models/UserRequestPageModel';
import { USER_REQUEST_OUTPUT_CLASS, UserRequestPageHandler } from './UserRequestPageHandler';

function fakeBadge() {
  return {
    className: () => `${USER_REQUEST_OUTPUT_CLASS} w-full`,
    content: signal<string | undefined>(''),
  };
}

function fakeButton() {
  return { disabled: signal(false) };
}

describe('UserRequestPageHandler', () => {
  const originalFactory = UserRequestPageHandler.createContext;

  beforeEach(() => {
    UserRequestPageHandler.resetState();
    UserRequestPageHandler.createContext = () => ({}) as RenderingFacade;
  });

  afterEach(() => {
    UserRequestPageHandler.createContext = originalFactory;
    UserRequestPageHandler.resetState();
    vi.restoreAllMocks();
  });

  it('captures the output badge and updates it with the resolved JSON on click', async () => {
    const spy = vi
      .spyOn(UserRequestHandler, 'handle')
      .mockResolvedValue({ name: 'Ada Lovelace', email: 'ada@example.com' });

    const handler = new UserRequestPageHandler();
    const badge = fakeBadge();
    const button = fakeButton();
    await handler.render.call(badge, badge);

    await handler.handleClick.call(button, button, undefined, 'requestAction');

    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy.mock.calls[0][0].type).toBe('user-data');
    expect(spy.mock.calls[0][0].payload).toBeInstanceOf(UserDataForm);
    expect(badge.content()).toBe(JSON.stringify({ name: 'Ada Lovelace', email: 'ada@example.com' }));
    expect(button.disabled()).toBe(false);
  });

  it('writes formatted errors on cancellation and validation failure', async () => {
    const handler = new UserRequestPageHandler();
    const badge = fakeBadge();
    const button = fakeButton();
    await handler.render.call(badge, badge);

    vi.spyOn(UserRequestHandler, 'handle').mockRejectedValueOnce(
      new CancelledError('User request "user-data" was cancelled')
    );
    await handler.handleClick.call(button, button, undefined, 'requestAction');
    expect(badge.content()).toContain('ERROR:');
    expect(badge.content()).toContain('CancelledError');

    vi.spyOn(UserRequestHandler, 'handle').mockRejectedValueOnce(new ValidationError('Form is invalid.'));
    await handler.handleClick.call(button, button, undefined, 'requestAction');
    expect(badge.content()).toContain('ERROR:');
    expect(badge.content()).toContain('ValidationError');
    expect(button.disabled()).toBe(false);
  });

  it('ignores non-matching click properties and resets state on a new badge instance', async () => {
    const spy = vi.spyOn(UserRequestHandler, 'handle').mockResolvedValue({ name: 'Grace', email: 'grace@example.com' });
    const handler = new UserRequestPageHandler();
    const firstBadge = fakeBadge();
    await handler.render.call(firstBadge, firstBadge);

    await handler.handleClick.call({}, {}, undefined, 'otherAction');
    expect(spy).not.toHaveBeenCalled();

    await handler.handleClick.call({}, {}, undefined, 'requestAction');
    expect(firstBadge.content()).toContain('Grace');

    const nextBadge = fakeBadge();
    await handler.render.call(nextBadge, nextBadge);
    expect(nextBadge.content()).toBe('');
    expect(UserRequestPageHandler.outputText).toBe('');
  });

  it('wires UserRequestPageModel metadata to section, click trigger, and output badge', () => {
    try {
      RenderingEngine.register(new NgxRenderingEngine());
    } catch {
      /* already registered */
    }
    const def = NgxRenderingEngine.instance().getDecorators(new UserRequestPageModel(), {});
    expect(def.tag).toBe('ngx-decaf-section');
    const tags = (def.children ?? []).map((c) => c.tag);
    expect(tags).toEqual(['ngx-decaf-card-title', 'ngx-decaf-card-description', 'ngx-decaf-button', 'ngx-decaf-badge']);
  });
});
