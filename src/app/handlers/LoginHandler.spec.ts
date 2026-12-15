/**
 * @module app/handlers/LoginHandler.spec
 * @description Unit tests for LoginHandler.
 */
import { Router } from '@angular/router';
import { OperationKeys } from '@decaf-ts/db-decorators';
import type { LoginForm } from '../forms/LoginForm';
import { getWindow } from '../../lib/shared/helpers';
import { getNgxToast } from '../../lib/utils/NgxToast';
import { LoginHandler } from './LoginHandler';

describe('LoginHandler', () => {
  let handler: LoginHandler<LoginForm>;
  let mockRouter: Partial<Router>;
  let toastCreateSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    handler = new LoginHandler();
    mockRouter = {
      navigate: vi.fn().mockResolvedValue(true),
    };
    handler.router = mockRouter as Router;

    const toast = getNgxToast();
    toastCreateSpy = vi.spyOn(toast, 'create').mockResolvedValue({
      present: vi.fn().mockResolvedValue(undefined),
    } as never);

    const win = getWindow() as Record<string, unknown> | undefined;
    if (win) {
      delete win['loggedUser'];
    }
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('handles invalid credentials by showing error toast and preventing navigation', async () => {
    await handler.handle({ name: 'submit', role: OperationKeys.CREATE, data: { username: '', password: '' } });

    const win = getWindow() as Record<string, unknown> | undefined;
    expect(win?.['loggedUser']).toBeUndefined();
    expect(mockRouter.navigate).not.toHaveBeenCalled();

    expect(toastCreateSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        message: 'Invalid username or password.',
        color: 'danger',
      })
    );
  });

  it('handles missing data safely without crashing', async () => {
    await handler.handle(undefined);

    const win = getWindow() as Record<string, unknown> | undefined;
    expect(win?.['loggedUser']).toBeUndefined();
    expect(mockRouter.navigate).not.toHaveBeenCalled();
    expect(toastCreateSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        color: 'danger',
      })
    );
  });

  it('handles valid credentials by recording user, showing success toast, and navigating to dashboard', async () => {
    await handler.handle({
      name: 'submit',
      role: OperationKeys.CREATE,
      data: { username: 'User', password: 'Passd-123' },
    });

    const win = getWindow() as Record<string, unknown> | undefined;
    expect(win?.['loggedUser']).toBe('User');

    expect(toastCreateSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        message: 'Login successful!',
        color: 'dark',
      })
    );

    await vi.waitFor(() => expect(mockRouter.navigate).toHaveBeenCalledWith(['/dashboard']));
  });
});
