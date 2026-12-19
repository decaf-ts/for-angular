/**
 * @module camera/camera/camera.component
 * @description Live camera preview with device and torch control and still capture, releasing its stream on stop
 * and destroy.
 */
import { CommonModule } from '@angular/common';
import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  model,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import {
  AngularEngineKeys,
  DcfTranslatePipe,
  Dynamic,
  generateRandomValue,
  NgxMediaService,
} from '@decaf-ts/for-angular';
import type { UIFunctionLike } from '@decaf-ts/ui-decorators';
import { IonSpinner } from '@ionic/angular';
import { TranslateService } from '@ngx-translate/core';
import { captureSize, mapCameraError, nextDeviceIndex, resolveMirrored } from './camera.helpers';
import type {
  CameraErrorReason,
  CameraFacing,
  CameraState,
  ICameraCaptureOptions,
  ICameraError,
  ICameraTheme,
  ITorchCapabilities,
  ITorchConstraintSet,
} from './theme';
import { CAMERA_CAPTURE_QUALITY, CAMERA_CAPTURE_TYPE, CAMERA_CAPTURE_WIDTH, cameraTheme } from './theme';

/**
 * @description Opens one device camera stream, shows it in a `<video>` and captures still frames.
 * @summary The component owns exactly one `getUserMedia` stream. It starts on mount (`autostart`) or on
 * {@link DcfCameraComponent.start}, exposes {@link DcfCameraComponent.state}, the `videoinput`
 * {@link DcfCameraComponent.devices} and the torch state, and stops every track on
 * {@link DcfCameraComponent.stop} and on destroy. Failures map to a {@link CameraErrorReason} and are emitted
 * through `failedEvent`.
 * @example
 * ```html
 * <ngx-decaf-camera #camera facing="user" (failedEvent)="handleError($event)" />
 * <button type="button" (click)="photo = camera.capture()">Take photo</button>
 * ```
 * @class DcfCameraComponent
 * @memberOf module:camera/camera/camera.component
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-camera',
  standalone: true,
  imports: [CommonModule, DcfTranslatePipe, IonSpinner],
  templateUrl: './camera.component.html',
  styleUrl: './camera.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfCameraComponent implements IDecafComponent, AfterViewInit {
  /**
   * @description Starts the stream when the component mounts.
   * @summary When false the state stays `idle` until {@link start} is called.
   */
  readonly autostart = input(true);
  /**
   * @description Camera requested through `video.facingMode`.
   * @summary Defaults to the front camera (`user`); `environment` asks for the rear camera.
   */
  readonly facing = input<CameraFacing>('user');
  /**
   * @description Flips the preview horizontally.
   * @summary Unset follows {@link facing}: mirrored for `user`, not for `environment`. Captured frames are
   * never flipped.
   */
  readonly mirrored = input<boolean | undefined>(undefined);
  /**
   * @description Makes the preview cover the whole viewport above the page content.
   * @summary False (default) keeps the embedded kiosk look: full container width, 4:3, rounded and bordered.
   */
  readonly fullscreen = input(false);
  /**
   * @description Accessible name of the preview.
   * @summary Accepts translated text or a translation key; empty uses `camera.preview`.
   */
  readonly label = input('');
  /**
   * @description Additional classes for the camera root element.
   * @summary Appended to the root slot of the theme.
   */
  readonly className = input('');
  /**
   * @description Stable identifier for this component instance.
   * @summary Defaults to a generated `dcf-camera-*` value written to the root `data-uid` attribute.
   */
  readonly uid = input(`dcf-camera-${generateRandomValue()}`);
  /**
   * @description Locale model shared with other Decaf components.
   * @summary An empty value follows the application locale.
   */
  readonly locale = model('');
  /**
   * @description Refresh-state model shared with other Decaf components.
   * @summary Allows the host to bind loading state to this instance in both directions.
   */
  readonly refreshing = model(false);
  /**
   * @description Controls automatic dark-palette handling.
   * @summary When enabled the component follows the media service dark preference.
   */
  readonly enableDarkMode = input(true);
  /** Handler registry written by the rendering engine. */
  readonly handlers = model<Record<string, UIFunctionLike>>({});
  /** Event registry written by the rendering engine. */
  readonly events = model<Record<string, UIFunctionLike>>({});

  /**
   * @description Emits when the stream cannot start.
   * @summary Carries the mapped reason and the translated message of `camera.errors.<reason>`.
   */
  readonly failedEvent = output<ICameraError>();
  /**
   * @description Emits the `videoinput` devices once the stream is ready.
   * @summary The same list is exposed by {@link devices}.
   */
  readonly devicesFoundEvent = output<MediaDeviceInfo[]>();
  /**
   * @description Emits when the preview shows its first frame.
   * @summary Fires on every transition to `ready`, including after {@link switchDevice}.
   */
  readonly readyEvent = output<void>();

  private readonly stateSignal = signal<CameraState>('idle');
  private readonly devicesSignal = signal<MediaDeviceInfo[]>([]);
  private readonly torchSignal = signal(false);
  private readonly hasTorchSignal = signal(false);
  protected readonly errorReason = signal<CameraErrorReason | null>(null);

  /** Current lifecycle state of the stream. */
  readonly state = this.stateSignal.asReadonly();
  /** `videoinput` devices listed when the stream became ready. */
  readonly devices = this.devicesSignal.asReadonly();
  /** Whether the torch is on. */
  readonly torch = this.torchSignal.asReadonly();
  /** Whether the active track reports the `torch` capability. */
  readonly hasTorch = this.hasTorchSignal.asReadonly();

  readonly theme: ICameraTheme = cameraTheme;
  protected readonly video = viewChild<ElementRef<HTMLVideoElement>>('preview');

  /** Whether the preview is flipped horizontally. */
  readonly isMirrored = computed(() => resolveMirrored(this.mirrored(), this.facing()));
  /**
   * @description Computed class string for the camera root.
   * @summary Combines the root slot of {@link theme} with the caller {@link className}.
   */
  readonly elementClass = computed(() => `${this.theme.root} ${this.className()}`.trim());
  protected readonly frameClass = computed(() => (this.fullscreen() ? this.theme.frameFullscreen : this.theme.frame));
  protected readonly previewClass = computed(() => {
    const base = this.fullscreen() ? this.theme.previewFullscreen : this.theme.preview;
    return this.isMirrored() ? `${base} ${this.theme.mirrored}` : base;
  });

  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);
  private readonly translate = inject(TranslateService, { optional: true });
  private stream: MediaStream | null = null;
  private activeDeviceId: string | undefined;
  private generation = 0;
  private cancelWait: (() => void) | null = null;
  private destroyed = false;

  constructor() {
    effect(() => {
      const dark = this.enableDarkMode() && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.elementRef, AngularEngineKeys.DARK_PALETTE_CLASS, dark));
    });
    inject(DestroyRef).onDestroy(() => {
      this.destroyed = true;
      this.stop();
    });
  }

  /**
   * @description Starts the stream when {@link autostart} is true.
   * @return {void}
   */
  ngAfterViewInit(): void {
    if (this.autostart()) void this.start();
  }

  /**
   * @description Starts the stream.
   * @summary Does nothing while the state is `starting` or `ready`. Without `navigator.mediaDevices` the state
   * becomes `error` with `not-supported` and `getUserMedia` is not called.
   * @return {Promise<void>} Resolves when the stream is ready or failed.
   */
  async start(): Promise<void> {
    const state = this.stateSignal();
    if (state === 'starting' || state === 'ready' || this.destroyed) return;
    await this.open(undefined);
  }

  /**
   * @description Stops every track, detaches the stream from the preview and returns to `idle`.
   * @summary Safe to call any number of times; a second call changes nothing.
   * @return {void}
   */
  stop(): void {
    this.release();
    this.torchSignal.set(false);
    this.hasTorchSignal.set(false);
    this.errorReason.set(null);
    this.stateSignal.set('idle');
  }

  /**
   * @description Restarts the stream with the next `videoinput` device, wrapping to the first.
   * @summary Changes nothing while {@link devices} has one entry or none.
   * @return {Promise<void>} Resolves when the new stream is ready or failed.
   */
  async switchDevice(): Promise<void> {
    const list = this.devicesSignal();
    const next = nextDeviceIndex(
      list.findIndex((device) => device.deviceId === this.activeDeviceId),
      list.length
    );
    if (next === null || this.destroyed) return;
    this.release();
    this.torchSignal.set(false);
    this.hasTorchSignal.set(false);
    await this.open(list[next].deviceId);
  }

  /**
   * @description Turns the torch on or off.
   * @summary Applies `advanced: [{ torch }]` to the active track; without the capability `torch` stays false.
   * @return {Promise<void>} Resolves when the constraint is applied.
   */
  async toggleTorch(): Promise<void> {
    const track = this.stream?.getVideoTracks?.()[0];
    if (!this.hasTorchSignal() || !track) return;
    const next = !this.torchSignal();
    const constraint: ITorchConstraintSet = { torch: next };
    try {
      await track.applyConstraints({ advanced: [constraint as MediaTrackConstraintSet] });
      this.torchSignal.set(next);
    } catch {
      // The device refused the constraint: the torch keeps its state.
    }
  }

  /**
   * @description Captures the current frame as a data URL.
   * @summary Draws the unflipped frame at `width` (480 by default) with the height of the video aspect ratio and
   * encodes it as JPEG 0.75 unless the options say otherwise.
   * @param {ICameraCaptureOptions} [options={}] - Width, quality and MIME type of the image.
   * @return {string} The `data:` URL of the frame.
   * @throws {Error} `camera not ready` when the state is not `ready`.
   */
  capture(options: ICameraCaptureOptions = {}): string {
    const video = this.video()?.nativeElement;
    if (this.stateSignal() !== 'ready' || !video) throw new Error('camera not ready');
    const { width, height } = captureSize(video.videoWidth, video.videoHeight, options.width ?? CAMERA_CAPTURE_WIDTH);
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    canvas.getContext('2d')?.drawImage(video, 0, 0, width, height);
    return canvas.toDataURL(options.type ?? CAMERA_CAPTURE_TYPE, options.quality ?? CAMERA_CAPTURE_QUALITY);
  }

  private async open(deviceId: string | undefined): Promise<void> {
    const media = globalThis.navigator?.mediaDevices;
    if (!media || typeof media.getUserMedia !== 'function') {
      this.fail('not-supported');
      return;
    }
    const run = ++this.generation;
    this.errorReason.set(null);
    this.stateSignal.set('starting');
    const video: MediaTrackConstraints = deviceId ? { deviceId: { exact: deviceId } } : { facingMode: this.facing() };
    let stream: MediaStream;
    try {
      stream = await media.getUserMedia({ video, audio: false });
    } catch (error) {
      if (run === this.generation) this.fail(mapCameraError(error));
      return;
    }
    if (run !== this.generation || this.destroyed) {
      stream.getTracks().forEach((track) => track.stop());
      return;
    }
    this.stream = stream;
    const track = stream.getVideoTracks?.()[0];
    this.activeDeviceId = deviceId ?? track?.getSettings?.().deviceId;
    const element = this.video()?.nativeElement;
    if (element) {
      element.srcObject = stream;
      try {
        void Promise.resolve(element.play?.()).catch(() => undefined);
      } catch {
        // Autoplay is best effort; the `autoplay` attribute covers browsers that refuse play().
      }
      await this.waitForData(element);
    }
    if (run !== this.generation) return;
    this.stateSignal.set('ready');
    const capabilities = track?.getCapabilities?.() as (MediaTrackCapabilities & ITorchCapabilities) | undefined;
    this.hasTorchSignal.set(!!capabilities?.torch);
    this.readyEvent.emit();
    await this.listDevices(media, run);
  }

  private waitForData(element: HTMLVideoElement): Promise<void> {
    if (element.readyState >= 2) return Promise.resolve();
    return new Promise((resolve) => {
      const done = (): void => {
        element.removeEventListener('loadeddata', done);
        this.cancelWait = null;
        resolve();
      };
      this.cancelWait = done;
      element.addEventListener('loadeddata', done);
    });
  }

  private async listDevices(media: MediaDevices, run: number): Promise<void> {
    if (typeof media.enumerateDevices !== 'function') return;
    try {
      const devices = (await media.enumerateDevices()).filter((device) => device.kind === 'videoinput');
      if (run !== this.generation) return;
      this.devicesSignal.set(devices);
      this.devicesFoundEvent.emit(devices);
    } catch {
      // Listing devices is optional: the stream keeps working without a device list.
    }
  }

  private release(): void {
    this.generation++;
    this.cancelWait?.();
    this.stream?.getTracks().forEach((track) => track.stop());
    this.stream = null;
    const element = this.video()?.nativeElement;
    if (element) element.srcObject = null;
  }

  private fail(reason: CameraErrorReason): void {
    this.release();
    this.errorReason.set(reason);
    this.stateSignal.set('error');
    const key = `camera.errors.${reason}`;
    const message = this.translate?.instant(key) ?? key;
    this.failedEvent.emit({ reason, message: typeof message === 'string' ? message : key });
  }
}
