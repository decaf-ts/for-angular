/**
 * @module app/user-requests/user-request-rendering-context.spec
 * @description Unit tests for `AngularUserRequestRenderingContext` and `resolveRequestModel`.
 */
import { EnvironmentInjector } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { OperationKeys, ValidationError } from '@decaf-ts/db-decorators';
import { ComponentEventNames, RenderingEngine } from '@decaf-ts/ui-decorators';
import { CancelledError, UserRequestHandler } from '@decaf-ts/ui-decorators/user-requests';
import { TranslateLoader, TranslateModule } from '@ngx-translate/core';
import { NgxRenderingEngine } from 'src/lib/engine/NgxRenderingEngine';
import { I18nFakeLoader } from 'src/lib/i18n';
import { NgxRouterService } from 'src/lib/services/router/router.service';
import type { KeyValue } from 'src/lib/shared/types';
import { getNgxSpinner } from 'src/lib/utils/NgxSpinner';
import { getNgxToast } from 'src/lib/utils/NgxToast';
import { UserDataForm } from '../forms/UserDataForm';
import './handlers/user-data-handler';
import { AngularUserRequestRenderingContext, resolveRequestModel } from './user-request-rendering-context';
import { DcfCrudFieldComponent } from '../../lib/components/crud-field/crud-field.component';
import { DcfCrudWizardComponent } from '../../lib/components/crud-wizard/crud-wizard.component';
import { DcfModalComponent } from '../../lib/components/modal/modal.component';

describe('AngularUserRequestRenderingContext', () => {
  let context: AngularUserRequestRenderingContext;
  let createdModals: DcfModalComponent[];

  beforeEach(async () => {
    createdModals = [];
    try {
      RenderingEngine.register(new NgxRenderingEngine());
    } catch {
      /* already registered */
    }

    await TestBed.configureTestingModule({
      imports: [
        DcfModalComponent,
        DcfCrudWizardComponent,
        DcfCrudFieldComponent,
        TranslateModule.forRoot({ loader: { provide: TranslateLoader, useClass: I18nFakeLoader } }),
      ],
      providers: [provideRouter([])],
    }).compileComponents();

    const envInjector = TestBed.inject(EnvironmentInjector);
    NgxRenderingEngine.environment = envInjector;
    context = new AngularUserRequestRenderingContext(envInjector);
  });

  afterEach(() => {
    for (const modal of createdModals) {
      NgxRenderingEngine.destroyHostComponent(modal);
    }
    createdModals = [];
  });

  describe('resolveRequestModel', () => {
    it('reads a model directly, from props.model, or from props.request.payload', () => {
      const form = new UserDataForm({});
      expect(resolveRequestModel({ model: form })).toBe(form);
      expect(resolveRequestModel({ props: { model: form } } as never)).toBe(form);
      expect(resolveRequestModel({ props: { request: { payload: form } } } as never)).toBe(form);
      expect(resolveRequestModel({ props: { request: { payload: { plain: true } } } } as never)).toBeUndefined();
      expect(resolveRequestModel({})).toBeUndefined();
    });
  });

  it('exposes the library toast, spinner and router facades', async () => {
    expect(await context.getToast({} as never)).toBe(getNgxToast());
    expect(await context.getSpinner({} as never)).toBe(getNgxSpinner());
    expect(context.router()).toBe(TestBed.inject(NgxRouterService));
  });

  it('rejects with ValidationError when no model is present in the request', async () => {
    await expect(context.getModal({ props: { request: {} } } as never)).rejects.toBeInstanceOf(ValidationError);
  });

  it('creates a DcfModalComponent configured for CREATE, modal child and submit forwarding', async () => {
    const form = new UserDataForm({});
    const modal = (await context.getModal({
      props: { request: { id: 'u1', type: 'user-data', payload: form } },
    } as never)) as unknown as DcfModalComponent;
    createdModals.push(modal);

    expect(modal.isOpen()).toBe(true);
    expect(modal.title()).toBe('user-request.title');
    const globals = modal.globals() as KeyValue;
    expect(globals['operation']).toBe(OperationKeys.CREATE);
    expect(globals['isModalChild']).toBe(true);
    expect(globals['notifyOnInvalidSubmit']).toBe(true);

    const emit = vi.fn();
    const handlers = globals['handlers'] as Record<string, (...args: unknown[]) => void>;
    handlers[ComponentEventNames.Submit](
      { name: ComponentEventNames.Submit, data: { name: 'Ada', email: 'ada@example.com' } },
      {},
      { listenEvent: { emit } }
    );
    expect(emit).toHaveBeenCalledWith(
      expect.objectContaining({
        data: { name: 'Ada', email: 'ada@example.com' },
      })
    );

    const destroySpy = vi.spyOn(NgxRenderingEngine, 'destroyHostComponent');
    await modal.confirm({ data: { name: 'Ada', email: 'ada@example.com' } } as never);
    expect(modal.isOpen()).toBe(false);
    expect(destroySpy).toHaveBeenCalledWith(modal);
  });

  it('re-throws Error payloads on confirm and tears down the modal', async () => {
    const modal = (await context.getModal({
      model: new UserDataForm({}),
    })) as unknown as DcfModalComponent;
    createdModals.push(modal);

    const validationError = new ValidationError('Email required');
    await expect(modal.confirm({ data: validationError } as never)).rejects.toBe(validationError);
    expect(modal.isOpen()).toBe(false);
  });

  it('forwards external willDismissEvent to cancel so unsettled requests do not hang', async () => {
    const modal = (await context.getModal({
      model: new UserDataForm({}),
    })) as unknown as DcfModalComponent;
    createdModals.push(modal);

    const cancelSpy = vi.spyOn(modal, 'cancel');
    modal.willDismissEvent.emit({ role: 'backdrop' });
    await vi.waitFor(() => {
      expect(cancelSpy).toHaveBeenCalledTimes(1);
      expect(modal.isOpen()).toBe(false);
    });
  });

  it('closing with the X emits no listenEvent and no confirm, and the request rejects with CancelledError', async () => {
    let presentedModal: DcfModalComponent | undefined;
    const origGetModal = context.getModal.bind(context);
    vi.spyOn(context, 'getModal').mockImplementation(async (component, ...args) => {
      const modal = await origGetModal(component, ...args);
      presentedModal = modal as unknown as DcfModalComponent;
      createdModals.push(presentedModal);
      return modal;
    });

    const pending = UserRequestHandler.handle(
      { id: 'e2e-x-close', type: 'user-data', payload: new UserDataForm({}) },
      context
    );
    const settled = pending.then(
      () => 'resolved',
      (error: unknown) => error
    );
    await vi.waitFor(() => expect(presentedModal).toBeDefined());
    const modal = presentedModal!;
    const listened = vi.fn();
    const confirmSpy = vi.spyOn(modal, 'confirm');
    modal.listenEvent.subscribe(listened);

    // The header X button calls cancel().
    await modal.cancel();

    expect(listened).not.toHaveBeenCalled();
    expect(confirmSpy).not.toHaveBeenCalled();
    expect(await settled).toBeInstanceOf(CancelledError);
  });

  it('resolves, cancels, and rejects ValidationError end-to-end via UserRequestHandler.handle', async () => {
    let presentedModal: DcfModalComponent | undefined;
    const origGetModal = context.getModal.bind(context);
    vi.spyOn(context, 'getModal').mockImplementation(async (component, ...args) => {
      const modal = await origGetModal(component, ...args);
      presentedModal = modal as unknown as DcfModalComponent;
      createdModals.push(presentedModal);
      return modal;
    });

    // 1. Positive submit via modal.handleEvent (mirrors DcfRendererComponent listenEvent emission)
    const okPromise = UserRequestHandler.handle(
      { id: 'e2e-ok', type: 'user-data', payload: new UserDataForm({}) },
      context
    );
    await vi.waitFor(() => expect(presentedModal).toBeDefined());
    const okHandlers = (presentedModal!.globals() as KeyValue)['handlers'] as Record<
      string,
      (...args: unknown[]) => void
    >;
    okHandlers[ComponentEventNames.Submit](
      {
        name: ComponentEventNames.Submit,
        data: { name: '  Ada Lovelace  ', email: 'ADA@EXAMPLE.COM' },
      },
      {},
      { listenEvent: { emit: (ev: unknown) => void presentedModal!.handleEvent(ev as never) } }
    );
    await expect(okPromise).resolves.toEqual({ name: 'Ada Lovelace', email: 'ada@example.com' });

    // 2. Cancellation via modal.cancel()
    presentedModal = undefined;
    const cancelPromise = UserRequestHandler.handle(
      { id: 'e2e-cancel', type: 'user-data', payload: new UserDataForm({}) },
      context
    );
    await vi.waitFor(() => expect(presentedModal).toBeDefined());
    void presentedModal!.cancel();
    await expect(cancelPromise).rejects.toBeInstanceOf(CancelledError);

    // 3. ValidationError via modal.handleEvent
    presentedModal = undefined;
    const errPromise = UserRequestHandler.handle(
      { id: 'e2e-err', type: 'user-data', payload: new UserDataForm({}) },
      context
    );
    await vi.waitFor(() => expect(presentedModal).toBeDefined());
    const errHandlers = (presentedModal!.globals() as KeyValue)['handlers'] as Record<
      string,
      (...args: unknown[]) => void
    >;
    errHandlers[ComponentEventNames.ValidationError](
      {
        name: ComponentEventNames.ValidationError,
        data: new ValidationError('Form is invalid.'),
      },
      {},
      { listenEvent: { emit: (ev: unknown) => void presentedModal!.handleEvent(ev as never) } }
    );
    await expect(errPromise).rejects.toBeInstanceOf(ValidationError);
  });
});
