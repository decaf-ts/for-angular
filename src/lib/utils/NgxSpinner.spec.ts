import { DcfLoadingComponent } from '../components/loading/loading.component';
import { EnvironmentInjector } from '@angular/core';
import { NgxRenderingEngine } from '../engine/NgxRenderingEngine';
import { NgxSpinner } from './NgxSpinner';

/**
 * @description Minimal mock of a presented {@link DcfLoadingComponent}.
 * @summary Captures `message` updates through the writable model so the specs can assert the
 * tracked text; `present` and `dismiss` resolve immediately.
 */
function createOverlayMock() {
  const overlay = {
    message: { set: vi.fn() },
    present: vi.fn().mockResolvedValue(undefined),
    dismiss: vi.fn().mockResolvedValue(true),
    didDismissEvent: { subscribe: vi.fn() },
  };
  return overlay;
}

describe('NgxSpinner', () => {
  let create: ReturnType<typeof vi.spyOn>;
  let injectProviders: ReturnType<typeof vi.spyOn>;
  const injector = {} as EnvironmentInjector;
  let previousInjector: EnvironmentInjector | undefined;

  function expectCreatedWith(props: object): void {
    expect(create).toHaveBeenCalledWith(DcfLoadingComponent, expect.objectContaining(props), injector);
  }

  beforeEach(() => {
    try {
      previousInjector = NgxRenderingEngine.environment;
    } catch {
      previousInjector = undefined;
    }
    NgxRenderingEngine.environment = injector;
    injectProviders = vi.spyOn(NgxRenderingEngine, 'injectProviders').mockReturnValue(injector);
    create = vi.spyOn(NgxRenderingEngine, 'createHostComponent');
  });

  afterEach(() => {
    vi.restoreAllMocks();
    NgxRenderingEngine.environment = previousInjector as EnvironmentInjector;
  });

  it('presents one overlay, updates it, then dismisses it', async () => {
    const overlay = createOverlayMock();
    create.mockReturnValue(overlay as unknown as DcfLoadingComponent);
    const spinner = new NgxSpinner();

    await spinner.show('Loading');
    await spinner.show('Processing');
    await spinner.remove();

    expect(create).toHaveBeenCalledTimes(1);
    expect(overlay.present).toHaveBeenCalledTimes(1);
    expect(overlay.message.set).toHaveBeenLastCalledWith('Processing');
    expect(overlay.dismiss).toHaveBeenCalledTimes(1);
    expect(spinner.isVisible()).toBe(false);
  });

  it('does not stack overlays when show calls overlap', async () => {
    const firstOverlay = createOverlayMock();
    const secondOverlay = createOverlayMock();
    create
      .mockReturnValueOnce(firstOverlay as unknown as DcfLoadingComponent)
      .mockReturnValueOnce(secondOverlay as unknown as DcfLoadingComponent);
    const spinner = new NgxSpinner();

    await Promise.all([spinner.show('First'), spinner.show('Second')]);
    await spinner.remove();

    expect(create).toHaveBeenCalledTimes(1);
    expect(firstOverlay.present).toHaveBeenCalledTimes(1);
    expect(firstOverlay.message.set).toHaveBeenLastCalledWith('Second');
    expect(firstOverlay.dismiss).toHaveBeenCalledTimes(1);
  });

  it('accepts an options object as the show message overload', async () => {
    const overlay = createOverlayMock();
    create.mockReturnValue(overlay as unknown as DcfLoadingComponent);
    const spinner = new NgxSpinner();

    await spinner.show({ cssClass: 'custom-loading', duration: 1200, message: 'Object message' });

    expectCreatedWith({ className: 'custom-loading', duration: 1200, message: 'Object message' });
    expect(injectProviders).toHaveBeenCalledWith(DcfLoadingComponent, undefined);
    await spinner.remove();
  });

  it.each([undefined, '', '   '])('shows no default message for blank show input %s', async (message) => {
    const overlay = createOverlayMock();
    create.mockReturnValue(overlay as unknown as DcfLoadingComponent);
    const spinner = new NgxSpinner();

    await spinner.show(message);

    expectCreatedWith({ className: 'decaf-loading', spinner: 'crescent' });
    expect(create.mock.calls[0][1]).not.toHaveProperty('message');
    await spinner.remove();
  });

  it.each([undefined, '', '   '])('omits a blank message from show options %s', async (message) => {
    const overlay = createOverlayMock();
    create.mockReturnValue(overlay as unknown as DcfLoadingComponent);
    const spinner = new NgxSpinner();

    await spinner.show({ message });

    expectCreatedWith({ className: 'decaf-loading', spinner: 'crescent' });
    expect(create.mock.calls[0][1]).not.toHaveProperty('message');
    await spinner.remove();
  });

  it('opens an overlay when update runs before show', async () => {
    const overlay = createOverlayMock();
    create.mockReturnValue(overlay as unknown as DcfLoadingComponent);
    const spinner = new NgxSpinner();

    await spinner.update('Starting');

    expectCreatedWith({ duration: 5000, message: 'Starting' });
    expect(overlay.present).toHaveBeenCalledTimes(1);
    await spinner.remove();
  });

  it.each([undefined, '', '   '])('clears a blank update message %s', async (message) => {
    const overlay = createOverlayMock();
    create.mockReturnValue(overlay as unknown as DcfLoadingComponent);
    const spinner = new NgxSpinner();

    await spinner.show('Loading');
    await spinner.update(message);

    expect(overlay.message.set).toHaveBeenLastCalledWith(undefined);
    await spinner.remove();
  });

  it('advances numeric progress without regressing and caps it at 99', async () => {
    const overlay = createOverlayMock();
    create.mockReturnValue(overlay as unknown as DcfLoadingComponent);
    const spinner = new NgxSpinner();

    await spinner.show('Loading');
    await spinner.update('Processing', 40);
    expect(overlay.message.set).toHaveBeenLastCalledWith('Processing (40%)');
    await spinner.update('Processing', 20);
    expect(overlay.message.set).toHaveBeenLastCalledWith('Processing (50%)');
    await spinner.update('Processing', 120);
    expect(overlay.message.set).toHaveBeenLastCalledWith('Processing (99%)');
    await spinner.remove();
  });

  it('uses the tracked message when true marks a percentage update', async () => {
    const overlay = createOverlayMock();
    create.mockReturnValue(overlay as unknown as DcfLoadingComponent);
    const spinner = new NgxSpinner();

    await spinner.show('Loading');
    await spinner.update('75', true);

    expect(overlay.message.set).toHaveBeenLastCalledWith('Loading (75%)');
    await spinner.remove();
  });

  it('uses a progress label when a numeric progress update has no message', async () => {
    const overlay = createOverlayMock();
    create.mockReturnValue(overlay as unknown as DcfLoadingComponent);
    const spinner = new NgxSpinner();

    await spinner.show();
    await spinner.update('', 40);

    expect(overlay.message.set).toHaveBeenLastCalledWith('Progress (40%)');
    await spinner.remove();
  });

  it('keeps a sensible label when a percentage-mode update has no message', async () => {
    const overlay = createOverlayMock();
    create.mockReturnValue(overlay as unknown as DcfLoadingComponent);
    const spinner = new NgxSpinner();

    await spinner.show();
    await spinner.update('', true);

    expect(overlay.message.set).toHaveBeenLastCalledWith('Progress');
    await spinner.remove();
  });
});
