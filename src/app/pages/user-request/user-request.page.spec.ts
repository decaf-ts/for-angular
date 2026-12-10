/**
 * @module app/pages/user-request/user-request.page.spec
 * @description User request demo page contract.
 * @summary Proves the page renders with our kit primitives, dispatches `UserRequestHandler.handle`
 * on click, and surfaces resolved JSON, `CancelledError`, and `ValidationError` outcomes.
 */
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ValidationError } from '@decaf-ts/db-decorators';
import { CancelledError, UserRequestHandler } from '@decaf-ts/ui-decorators/user-requests';
import { TranslateLoader, TranslateModule } from '@ngx-translate/core';
import { I18nFakeLoader } from '../../../lib/i18n';
import { UserDataForm } from '../../forms/UserDataForm';
import { UserRequestPage } from './user-request.page';

describe('UserRequestPage', () => {
  let fixture: ComponentFixture<UserRequestPage>;
  let host: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        UserRequestPage,
        TranslateModule.forRoot({ loader: { provide: TranslateLoader, useClass: I18nFakeLoader } }),
      ],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(UserRequestPage);
    host = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    fixture?.destroy();
  });

  it('creates and renders the title and request trigger button', () => {
    expect(fixture.componentInstance).toBeTruthy();
    expect(host.querySelector('[data-testid="user-request-page"]')).not.toBeNull();
    expect(host.querySelector('[data-testid="user-request-title"]')).not.toBeNull();
    expect(host.querySelector('[data-testid="request-user-data"]')).not.toBeNull();
    expect(host.querySelector('[data-testid="user-request-result"]')).toBeNull();
    expect(host.querySelector('[data-testid="user-request-error"]')).toBeNull();
  });

  it('renders normalized JSON result when the user request resolves', async () => {
    const spy = vi
      .spyOn(UserRequestHandler, 'handle')
      .mockResolvedValue({ name: 'Ada Lovelace', email: 'ada@example.com' });

    const trigger = host.querySelector('[data-testid="request-user-data"] button') as HTMLButtonElement;
    trigger.click();

    await vi.waitFor(() => {
      fixture.detectChanges();
      const result = host.querySelector('[data-testid="user-request-result"]');
      expect(result).not.toBeNull();
      expect(result?.textContent).toContain('Ada Lovelace');
      expect(result?.textContent).toContain('ada@example.com');
    });

    expect(spy).toHaveBeenCalledTimes(1);
    const [request] = spy.mock.calls[0];
    expect(request.type).toBe('user-data');
    expect(request.payload).toBeInstanceOf(UserDataForm);
    expect(host.querySelector('[data-testid="user-request-error"]')).toBeNull();
  });

  it('renders CancelledError when the request is cancelled', async () => {
    vi.spyOn(UserRequestHandler, 'handle').mockRejectedValue(
      new CancelledError('User request "user-data" was cancelled')
    );

    const trigger = host.querySelector('[data-testid="request-user-data"] button') as HTMLButtonElement;
    trigger.click();

    await vi.waitFor(() => {
      fixture.detectChanges();
      const error = host.querySelector('[data-testid="user-request-error"]');
      expect(error).not.toBeNull();
      expect(error?.textContent).toContain('ERROR:');
      expect(error?.textContent).toContain('CancelledError');
    });
    expect(host.querySelector('[data-testid="user-request-result"]')).toBeNull();
  });

  it('renders ValidationError when the request rejects with invalid form data', async () => {
    vi.spyOn(UserRequestHandler, 'handle').mockRejectedValue(new ValidationError('Form is invalid.'));

    const trigger = host.querySelector('[data-testid="request-user-data"] button') as HTMLButtonElement;
    trigger.click();

    await vi.waitFor(() => {
      fixture.detectChanges();
      const error = host.querySelector('[data-testid="user-request-error"]');
      expect(error).not.toBeNull();
      expect(error?.textContent).toContain('ERROR:');
      expect(error?.textContent).toContain('ValidationError');
    });
  });
});
