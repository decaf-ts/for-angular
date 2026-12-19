import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import en from '../../assets/i18n/en.json';
import pt from '../../assets/i18n/pt.json';
import { DcfCameraComponent } from './camera.component';
import { cameraTheme } from './theme';
import type { CameraErrorReason, ICameraError } from './theme';

type Mock = ReturnType<typeof vi.fn>;

interface IFakeTrack {
  stop: Mock;
  getSettings: Mock;
  getCapabilities: Mock;
  applyConstraints: Mock;
}

function makeTrack(deviceId = 'cam-1', capabilities: Record<string, unknown> = {}): IFakeTrack {
  return {
    stop: vi.fn(),
    getSettings: vi.fn(() => ({ deviceId })),
    getCapabilities: vi.fn(() => capabilities),
    applyConstraints: vi.fn(async () => undefined),
  };
}

function makeStream(track: IFakeTrack): MediaStream {
  return { getTracks: () => [track], getVideoTracks: () => [track] } as unknown as MediaStream;
}

function device(deviceId: string, kind: MediaDeviceKind = 'videoinput'): MediaDeviceInfo {
  return { deviceId, kind, label: deviceId, groupId: 'g' } as MediaDeviceInfo;
}

describe('DcfCameraComponent', () => {
  let fixture: ComponentFixture<DcfCameraComponent>;
  let component: DcfCameraComponent;
  let getUserMedia: Mock;
  let enumerateDevices: Mock;
  let track: IFakeTrack;
  let videoReadyState = 4;
  const mediaDescriptor = Object.getOwnPropertyDescriptor(navigator, 'mediaDevices');
  const descriptors = {
    readyState: Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, 'readyState'),
    videoWidth: Object.getOwnPropertyDescriptor(HTMLVideoElement.prototype, 'videoWidth'),
    videoHeight: Object.getOwnPropertyDescriptor(HTMLVideoElement.prototype, 'videoHeight'),
    play: Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, 'play'),
  };

  function setMediaDevices(value: unknown): void {
    Object.defineProperty(navigator, 'mediaDevices', { configurable: true, value });
  }

  beforeEach(async () => {
    track = makeTrack();
    getUserMedia = vi.fn(async () => makeStream(track));
    enumerateDevices = vi.fn(async () => [device('cam-1')]);
    setMediaDevices({ getUserMedia, enumerateDevices });
    videoReadyState = 4;
    Object.defineProperty(HTMLMediaElement.prototype, 'readyState', {
      configurable: true,
      get: () => videoReadyState,
    });
    Object.defineProperty(HTMLVideoElement.prototype, 'videoWidth', { configurable: true, get: () => 1280 });
    Object.defineProperty(HTMLVideoElement.prototype, 'videoHeight', { configurable: true, get: () => 720 });
    Object.defineProperty(HTMLMediaElement.prototype, 'play', {
      configurable: true,
      value: vi.fn(async () => undefined),
    });
    await TestBed.configureTestingModule({
      imports: [DcfCameraComponent, TranslateModule.forRoot()],
      providers: [provideRouter([])],
    }).compileComponents();
    const translate = TestBed.inject(TranslateService);
    translate.setTranslation('en', en);
    translate.use('en');
  });

  afterEach(() => {
    fixture?.destroy();
    if (mediaDescriptor) Object.defineProperty(navigator, 'mediaDevices', mediaDescriptor);
    else delete (navigator as unknown as Record<string, unknown>)['mediaDevices'];
    Object.defineProperty(HTMLMediaElement.prototype, 'readyState', descriptors.readyState!);
    Object.defineProperty(HTMLVideoElement.prototype, 'videoWidth', descriptors.videoWidth!);
    Object.defineProperty(HTMLVideoElement.prototype, 'videoHeight', descriptors.videoHeight!);
    if (descriptors.play) Object.defineProperty(HTMLMediaElement.prototype, 'play', descriptors.play);
    vi.restoreAllMocks();
  });

  function mount(inputs: Record<string, unknown> = {}): void {
    fixture = TestBed.createComponent(DcfCameraComponent);
    component = fixture.componentInstance;
    for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
    fixture.detectChanges();
  }

  async function settle(): Promise<void> {
    for (let i = 0; i < 10; i++) await Promise.resolve();
    fixture.detectChanges();
  }

  async function mountReady(inputs: Record<string, unknown> = {}): Promise<void> {
    mount(inputs);
    await vi.waitFor(() => expect(component.state()).toBe('ready'));
    await settle();
  }

  function videoElement(): HTMLVideoElement {
    return fixture.nativeElement.querySelector('video') as HTMLVideoElement;
  }

  function mockCanvas(): { drawImage: Mock; scale: Mock; setTransform: Mock; translate: Mock; sizes: number[][] } {
    const context = { drawImage: vi.fn(), scale: vi.fn(), setTransform: vi.fn(), translate: vi.fn() };
    const sizes: number[][] = [];
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(
      () => context as unknown as CanvasRenderingContext2D
    );
    vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockImplementation(function (
      this: HTMLCanvasElement,
      type?: string
    ) {
      sizes.push([this.width, this.height]);
      return `data:${type ?? 'image/png'};base64,AAAA`;
    });
    return { ...context, sizes };
  }

  describe('S1 - stream lifecycle', () => {
    it('[C1] autostart calls getUserMedia once with facingMode user, then reaches ready; environment asks environment', async () => {
      let resolveStream: (stream: MediaStream) => void = () => undefined;
      getUserMedia.mockImplementation(() => new Promise<MediaStream>((resolve) => (resolveStream = resolve)));
      videoReadyState = 0;
      mount();
      expect(component.state()).toBe('starting');
      expect(getUserMedia).toHaveBeenCalledTimes(1);
      expect(getUserMedia.mock.calls[0][0].video.facingMode).toBe('user');
      resolveStream(makeStream(track));
      await settle();
      expect(component.state()).toBe('starting');
      videoElement().dispatchEvent(new Event('loadeddata'));
      await settle();
      expect(component.state()).toBe('ready');
      expect(videoElement().srcObject).toBeTruthy();
      fixture.destroy();

      getUserMedia.mockClear();
      getUserMedia.mockImplementation(async () => makeStream(makeTrack()));
      videoReadyState = 4;
      await mountReady({ facing: 'environment' });
      expect(getUserMedia).toHaveBeenCalledTimes(1);
      expect(getUserMedia.mock.calls[0][0].video.facingMode).toBe('environment');
    });

    it('[C2] with autostart false the state stays idle and getUserMedia waits for start()', async () => {
      mount({ autostart: false });
      await settle();
      expect(component.state()).toBe('idle');
      expect(getUserMedia).not.toHaveBeenCalled();
      await component.start();
      expect(getUserMedia).toHaveBeenCalledTimes(1);
      expect(component.state()).toBe('ready');
    });

    it('[C3] start() while starting or ready does not call getUserMedia again', async () => {
      let resolveStream: (stream: MediaStream) => void = () => undefined;
      getUserMedia.mockImplementation(() => new Promise<MediaStream>((resolve) => (resolveStream = resolve)));
      mount();
      expect(component.state()).toBe('starting');
      void component.start();
      void component.start();
      expect(getUserMedia).toHaveBeenCalledTimes(1);
      resolveStream(makeStream(track));
      await vi.waitFor(() => expect(component.state()).toBe('ready'));
      await component.start();
      expect(getUserMedia).toHaveBeenCalledTimes(1);
    });

    it('[C4] each getUserMedia rejection maps to its reason and emits failed; no mediaDevices is not-supported without calling', async () => {
      const cases: Array<[string, CameraErrorReason]> = [
        ['NotAllowedError', 'permission-denied'],
        ['SecurityError', 'permission-denied'],
        ['NotFoundError', 'no-camera'],
        ['OverconstrainedError', 'no-camera'],
        ['NotReadableError', 'in-use'],
        ['AbortError', 'unknown'],
      ];
      for (const [name, reason] of cases) {
        getUserMedia.mockReset();
        getUserMedia.mockImplementation(async () => {
          throw new DOMException('refused', name);
        });
        mount({ autostart: false });
        const failures: ICameraError[] = [];
        component.failedEvent.subscribe((value) => failures.push(value));
        await component.start();
        fixture.detectChanges();
        expect(component.state(), name).toBe('error');
        expect(failures, name).toEqual([{ reason, message: en.camera.errors[reason] }]);
        expect(fixture.nativeElement.querySelector('[role="alert"]')?.textContent?.trim()).toBe(
          en.camera.errors[reason]
        );
        fixture.destroy();
      }

      getUserMedia.mockReset();
      setMediaDevices(undefined);
      mount({ autostart: false });
      const failures: ICameraError[] = [];
      component.failedEvent.subscribe((value) => failures.push(value));
      await component.start();
      expect(component.state()).toBe('error');
      expect(failures).toEqual([{ reason: 'not-supported', message: en.camera.errors['not-supported'] }]);
      expect(getUserMedia).not.toHaveBeenCalled();
    });

    it('[C5] stop() and destroy stop every track, null srcObject and go idle; a second stop() changes nothing', async () => {
      await mountReady();
      const video = videoElement();
      component.stop();
      expect(track.stop).toHaveBeenCalledTimes(1);
      expect(video.srcObject).toBeNull();
      expect(component.state()).toBe('idle');
      expect(() => component.stop()).not.toThrow();
      expect(track.stop).toHaveBeenCalledTimes(1);
      expect(component.state()).toBe('idle');
      fixture.destroy();

      track = makeTrack();
      getUserMedia.mockImplementation(async () => makeStream(track));
      await mountReady();
      const second = videoElement();
      fixture.destroy();
      expect(track.stop).toHaveBeenCalledTimes(1);
      expect(second.srcObject).toBeNull();
      expect(component.state()).toBe('idle');
    });

    it('[C6] a ready stream lists the videoinput devices and emits devicesFound', async () => {
      const list = [device('cam-1'), device('mic-1', 'audioinput'), device('cam-2')];
      enumerateDevices.mockImplementation(async () => list);
      mount({ autostart: false });
      const found: MediaDeviceInfo[][] = [];
      component.devicesFoundEvent.subscribe((value) => found.push(value));
      await component.start();
      expect(component.devices().map((d) => d.deviceId)).toEqual(['cam-1', 'cam-2']);
      expect(found.map((l) => l.map((d) => d.deviceId))).toEqual([['cam-1', 'cam-2']]);
    });

    it('[C7] switchDevice() restarts with the next deviceId.exact, wrapping 3 to 1; one device changes nothing', async () => {
      enumerateDevices.mockImplementation(async () => [device('a'), device('b'), device('c')]);
      track = makeTrack('c');
      getUserMedia.mockImplementation(async () => makeStream(track));
      await mountReady();
      const first = track;
      track = makeTrack('a');
      await component.switchDevice();
      expect(first.stop).toHaveBeenCalledTimes(1);
      expect(getUserMedia).toHaveBeenCalledTimes(2);
      expect(getUserMedia.mock.calls[1][0].video.deviceId).toEqual({ exact: 'a' });
      expect(component.state()).toBe('ready');
      track = makeTrack('b');
      await component.switchDevice();
      expect(getUserMedia.mock.calls[2][0].video.deviceId).toEqual({ exact: 'b' });
      fixture.destroy();

      getUserMedia.mockClear();
      enumerateDevices.mockImplementation(async () => [device('only')]);
      track = makeTrack('only');
      await mountReady();
      await component.switchDevice();
      expect(getUserMedia).toHaveBeenCalledTimes(1);
      expect(track.stop).not.toHaveBeenCalled();
      expect(component.state()).toBe('ready');
    });

    it('[C8] hasTorch follows the capability and toggleTorch applies advanced torch; without it torch stays false', async () => {
      track = makeTrack('cam-1', { torch: true });
      getUserMedia.mockImplementation(async () => makeStream(track));
      await mountReady();
      expect(component.hasTorch()).toBe(true);
      await component.toggleTorch();
      expect(track.applyConstraints).toHaveBeenLastCalledWith({ advanced: [{ torch: true }] });
      expect(component.torch()).toBe(true);
      await component.toggleTorch();
      expect(track.applyConstraints).toHaveBeenLastCalledWith({ advanced: [{ torch: false }] });
      expect(component.torch()).toBe(false);
      fixture.destroy();

      track = makeTrack('cam-1', {});
      getUserMedia.mockImplementation(async () => makeStream(track));
      await mountReady();
      expect(component.hasTorch()).toBe(false);
      await expect(component.toggleTorch()).resolves.toBeUndefined();
      expect(component.torch()).toBe(false);
      expect(track.applyConstraints).not.toHaveBeenCalled();
    });
  });

  describe('S1 - capture and preview', () => {
    it('[C9] capture() returns a 480px JPEG 0.75 data URL (1280x720 to 480x270); options give a 240x135 PNG', async () => {
      await mountReady();
      const canvas = mockCanvas();
      const toDataURL = HTMLCanvasElement.prototype.toDataURL as unknown as Mock;
      const url = component.capture();
      expect(url.startsWith('data:image/jpeg;base64,')).toBe(true);
      expect(toDataURL).toHaveBeenLastCalledWith('image/jpeg', 0.75);
      expect(canvas.sizes.at(-1)).toEqual([480, 270]);
      expect(canvas.drawImage).toHaveBeenLastCalledWith(videoElement(), 0, 0, 480, 270);

      const png = component.capture({ width: 240, quality: 0.5, type: 'image/png' });
      expect(png.startsWith('data:image/png')).toBe(true);
      expect(toDataURL).toHaveBeenLastCalledWith('image/png', 0.5);
      expect(canvas.sizes.at(-1)).toEqual([240, 135]);
    });

    it('[C10] capture() when not ready throws camera not ready and draws nothing', async () => {
      mount({ autostart: false });
      const canvas = mockCanvas();
      expect(() => component.capture()).toThrow(new Error('camera not ready'));
      expect(canvas.drawImage).not.toHaveBeenCalled();
      expect(HTMLCanvasElement.prototype.getContext).not.toHaveBeenCalled();
    });

    it('[C11] the preview mirrors for user, not for environment, mirrored=false overrides, and capture is never flipped', async () => {
      await mountReady();
      expect(videoElement().classList.contains(cameraTheme.mirrored)).toBe(true);
      const canvas = mockCanvas();
      component.capture();
      expect(canvas.scale).not.toHaveBeenCalled();
      expect(canvas.setTransform).not.toHaveBeenCalled();
      expect(canvas.translate).not.toHaveBeenCalled();
      expect(canvas.drawImage).toHaveBeenLastCalledWith(videoElement(), 0, 0, 480, 270);
      fixture.destroy();

      await mountReady({ facing: 'environment' });
      expect(videoElement().classList.contains(cameraTheme.mirrored)).toBe(false);
      fixture.destroy();

      await mountReady({ facing: 'user', mirrored: false });
      expect(videoElement().classList.contains(cameraTheme.mirrored)).toBe(false);
    });

    it('[C12] fullscreen false keeps aspect-[4/3] without fixed; true is fixed inset-0 without aspect-[4/3]', async () => {
      await mountReady();
      let classes = videoElement().classList;
      expect(classes.contains('aspect-[4/3]')).toBe(true);
      expect(classes.contains('fixed')).toBe(false);
      fixture.componentRef.setInput('fullscreen', true);
      fixture.detectChanges();
      classes = videoElement().classList;
      expect(classes.contains('fixed')).toBe(true);
      expect(classes.contains('inset-0')).toBe(true);
      expect(classes.contains('aspect-[4/3]')).toBe(false);
    });

    it('[C13] a named spinner shows while starting and the preview is hidden while in error', async () => {
      getUserMedia.mockImplementation(() => new Promise<MediaStream>(() => undefined));
      mount();
      fixture.detectChanges();
      const status = fixture.nativeElement.querySelector('[role="status"]') as HTMLElement;
      expect(status).toBeTruthy();
      expect(status.getAttribute('aria-label')).toBe(en.camera.loading);
      expect(status.querySelector('ion-spinner')).toBeTruthy();
      fixture.destroy();

      getUserMedia.mockImplementation(async () => {
        throw new DOMException('no', 'NotFoundError');
      });
      mount();
      await vi.waitFor(() => expect(component.state()).toBe('error'));
      fixture.detectChanges();
      const frame = videoElement().parentElement as HTMLElement;
      expect(frame.hidden).toBe(true);
      expect(fixture.nativeElement.querySelector('[role="status"]')).toBeNull();
    });
  });

  describe('S5 - i18n and theme', () => {
    function keys(value: unknown, prefix = ''): string[] {
      if (typeof value !== 'object' || value === null) return [prefix];
      return Object.entries(value).flatMap(([key, child]) => keys(child, prefix ? `${prefix}.${key}` : key));
    }

    it('[C37] camera.* and scanner.* have the same key set in en.json and pt.json', () => {
      for (const namespace of ['camera', 'scanner'] as const) {
        const enKeys = keys(en[namespace], namespace).sort();
        const ptKeys = keys(pt[namespace], namespace).sort();
        expect(enKeys.length, namespace).toBeGreaterThan(0);
        expect(ptKeys, namespace).toEqual(enKeys);
      }
      for (const reason of ['permission-denied', 'no-camera', 'in-use', 'not-supported', 'unknown'] as const) {
        expect(en.camera.errors[reason]).toBeTruthy();
        expect(pt.camera.errors[reason]).toBeTruthy();
      }
    });

    it('[C39] the camera theme sets a dark: class for every colour it sets', () => {
      const colour = /^(text|bg|border|ring|fill|stroke|outline)-(black|white|\[|[a-z]+-\d)/;
      for (const [slot, classes] of Object.entries(cameraTheme)) {
        const tokens = classes.split(' ');
        for (const token of tokens.filter((t) => colour.test(t))) {
          const prefix = token.split('-')[0];
          expect(
            tokens.some((t) => t.startsWith(`dark:${prefix}-`)),
            `${slot}: ${token}`
          ).toBe(true);
        }
      }
    });
  });
});
