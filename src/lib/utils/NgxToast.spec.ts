import { DcfToastComponent } from '../components/toast/toast.component';
import { EnvironmentInjector } from '@angular/core';
import { NgxRenderingEngine } from '../engine/NgxRenderingEngine';
import type { DecafToastOptions, IToastEventDetail } from '../shared/types';
import { NgxToast } from './NgxToast';

type ToastOverlay = Pick<DcfToastComponent, 'dismiss' | 'onDidDismiss' | 'present' | 'didDismissEvent'>;

function createToast(): ToastOverlay {
  return {
    dismiss: vi.fn().mockResolvedValue(true),
    onDidDismiss: vi.fn().mockResolvedValue({ role: 'dismiss' } as IToastEventDetail),
    present: vi.fn().mockResolvedValue(undefined),
    didDismissEvent: { subscribe: vi.fn() } as unknown as DcfToastComponent['didDismissEvent'],
  };
}

describe('NgxToast', () => {
  const injector = {} as EnvironmentInjector;
  let create: ReturnType<typeof vi.spyOn>;
  let injectProviders: ReturnType<typeof vi.spyOn>;
  let previousInjector: EnvironmentInjector | undefined;

  beforeEach(() => {
    try {
      previousInjector = NgxRenderingEngine.environment;
    } catch {
      previousInjector = undefined;
    }
    NgxRenderingEngine.environment = injector;
    injectProviders = vi.spyOn(NgxRenderingEngine, 'injectProviders').mockReturnValue(injector);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    NgxRenderingEngine.environment = previousInjector as EnvironmentInjector;
  });

  it('presents a created toast exactly once and returns it', async () => {
    const created = createToast();
    create = vi
      .spyOn(NgxRenderingEngine, 'createHostComponent')
      .mockReturnValue(created as unknown as DcfToastComponent);
    const toast = new NgxToast();

    const result = await toast.create({ message: 'Created' } as DecafToastOptions);

    expectTypeOf(result.present).toBeFunction();
    expectTypeOf(result.dismiss).toBeFunction();
    expectTypeOf(result.onDidDismiss).toBeFunction();
    expect(created.present).toHaveBeenCalledTimes(1);
    expect(result).toBe(created);
    expect(create).toHaveBeenCalledWith(
      DcfToastComponent,
      expect.objectContaining({ message: 'Created', duration: 3000, position: 'top', animated: true }),
      injector
    );
    expect(injectProviders).toHaveBeenCalledWith(DcfToastComponent);
  });

  it('presents a toast from show exactly once', async () => {
    const created = createToast();
    vi.spyOn(NgxRenderingEngine, 'createHostComponent').mockReturnValue(created as unknown as DcfToastComponent);
    const toast = new NgxToast();

    await toast.show('Shown');

    expect(created.present).toHaveBeenCalledTimes(1);
  });

  it('presents a toast and dismisses it before presenting its replacement', async () => {
    const firstToast = createToast();
    const secondToast = createToast();
    vi.spyOn(NgxRenderingEngine, 'createHostComponent')
      .mockReturnValueOnce(firstToast as unknown as DcfToastComponent)
      .mockReturnValueOnce(secondToast as unknown as DcfToastComponent);
    const toast = new NgxToast();

    await toast.show('First');
    await toast.show('Second');

    expect(firstToast.present).toHaveBeenCalledTimes(1);
    expect(firstToast.dismiss).toHaveBeenCalledTimes(1);
    expect(secondToast.present).toHaveBeenCalledTimes(1);
  });

  it('does not stack toasts when show calls overlap', async () => {
    const firstToast = createToast();
    const secondToast = createToast();
    const create = vi
      .spyOn(NgxRenderingEngine, 'createHostComponent')
      .mockReturnValueOnce(firstToast as unknown as DcfToastComponent)
      .mockReturnValueOnce(secondToast as unknown as DcfToastComponent);
    const toast = new NgxToast();

    await Promise.all([toast.show('First'), toast.show('Second')]);

    expect(create).toHaveBeenCalledTimes(2);
    expect(firstToast.present).toHaveBeenCalledTimes(1);
    expect(firstToast.dismiss).toHaveBeenCalledTimes(1);
    expect(secondToast.present).toHaveBeenCalledTimes(1);
    expect(create).toHaveBeenLastCalledWith(
      DcfToastComponent,
      expect.objectContaining({ message: 'Second' }),
      injector
    );
  });

  it('serializes concurrent show and error calls without orphaning a toast', async () => {
    const firstToast = createToast();
    const errorToast = createToast();
    const finalToast = createToast();
    const create = vi
      .spyOn(NgxRenderingEngine, 'createHostComponent')
      .mockReturnValueOnce(firstToast as unknown as DcfToastComponent)
      .mockReturnValueOnce(errorToast as unknown as DcfToastComponent)
      .mockReturnValueOnce(finalToast as unknown as DcfToastComponent);
    const toast = new NgxToast();

    const [, role] = await Promise.all([toast.show('First'), toast.error('Error')]);
    await toast.show('Final');

    expect(role).toBe('dismiss');
    expect(create).toHaveBeenCalledTimes(3);
    expect(firstToast.dismiss).toHaveBeenCalledTimes(1);
    expect(errorToast.onDidDismiss).toHaveBeenCalledTimes(1);
    expect(finalToast.present).toHaveBeenCalledTimes(1);
  });

  it('applies facade defaults and the semantic color to the created toast', async () => {
    const created = createToast();
    const create = vi
      .spyOn(NgxRenderingEngine, 'createHostComponent')
      .mockReturnValue(created as unknown as DcfToastComponent);
    const toast = new NgxToast();

    await toast.error('Boom');

    expect(create).toHaveBeenCalledWith(
      DcfToastComponent,
      expect.objectContaining({
        animated: true,
        color: 'danger',
        duration: 3000,
        message: 'Boom',
        position: 'top',
      }),
      injector
    );
  });

  it('maps the legacy cssClass option to the component className input', async () => {
    const created = createToast();
    const create = vi
      .spyOn(NgxRenderingEngine, 'createHostComponent')
      .mockReturnValue(created as unknown as DcfToastComponent);
    const toast = new NgxToast();

    await toast.show('Styled', { message: 'Styled', duration: 3000, position: 'top', cssClass: 'fancy' });

    expect(create).toHaveBeenCalledWith(DcfToastComponent, expect.objectContaining({ className: 'fancy' }), injector);
  });
});
