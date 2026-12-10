/**
 * @module app/user-requests/handlers/user-data-handler.spec
 * @description Unit tests for `UserDataUserRequestHandler` via the `UserRequestHandler.handle`
 * static dispatch API.
 */
import { ValidationError } from '@decaf-ts/db-decorators';
import type { IDecafModal, IDecafRouter, IDecafSpinner, IDecafToast } from '@decaf-ts/ui-decorators';
import { CancelledError, type RenderingFacade, UserRequestHandler } from '@decaf-ts/ui-decorators/user-requests';
import { UserDataForm } from '../../forms/UserDataForm';
import { type UserData, UserDataUserRequestHandler } from './user-data-handler';

function createFakeFacade(onPresent: (modal: IDecafModal) => void): RenderingFacade {
  return {
    getToast: vi.fn(async () => ({}) as IDecafToast),
    getSpinner: vi.fn(async () => ({}) as IDecafSpinner),
    router: vi.fn(() => ({}) as IDecafRouter),
    getModal: vi.fn(async () => {
      const modal = {
        confirm: vi.fn(async (event?: { data?: unknown }) => {
          if (event?.data instanceof Error) throw event.data;
        }),
        cancel: vi.fn(async () => undefined),
      } as unknown as IDecafModal;
      setTimeout(() => onPresent(modal), 0);
      return modal;
    }),
  };
}

describe('UserDataUserRequestHandler', () => {
  it('registers under the user-data metadata key', () => {
    expect(UserRequestHandler.getHandler('user-data')).toBe(UserDataUserRequestHandler);
  });

  it('normalizes submitted user data (trims name and lowercases email)', async () => {
    const facade = createFakeFacade((modal) => {
      void modal.confirm({ data: { name: '  Ada Lovelace  ', email: 'ADA@EXAMPLE.COM' } });
    });

    const result = (await UserRequestHandler.handle(
      { id: 'req-1', type: 'user-data', payload: new UserDataForm({}) },
      facade
    )) as UserData;

    expect(result).toEqual({ name: 'Ada Lovelace', email: 'ada@example.com' });
  });

  it('rejects with CancelledError when the modal is cancelled', async () => {
    const facade = createFakeFacade((modal) => {
      void modal.cancel();
    });

    await expect(
      UserRequestHandler.handle({ id: 'req-2', type: 'user-data', payload: new UserDataForm({}) }, facade)
    ).rejects.toBeInstanceOf(CancelledError);
  });

  it('rejects with ValidationError when confirm throws a validation error', async () => {
    const facade = createFakeFacade((modal) => {
      void modal.confirm({ data: new ValidationError('Invalid email') });
    });

    await expect(
      UserRequestHandler.handle({ id: 'req-3', type: 'user-data', payload: new UserDataForm({}) }, facade)
    ).rejects.toBeInstanceOf(ValidationError);
  });
});
