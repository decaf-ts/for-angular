/**
 * @module camera/camera/theme
 * @description Types, constants and theme classes of the camera component.
 */

/**
 * @description Camera the preview asks for when no device id is selected.
 * @summary `user` is the front (selfie) camera, `environment` the rear camera.
 * @typedef {('user' | 'environment')} CameraFacing
 * @memberOf module:camera/camera/theme
 */
export type CameraFacing = 'user' | 'environment';

/**
 * @description Lifecycle state of the camera stream.
 * @summary `idle` holds no stream, `starting` waits for `getUserMedia` or the first frame, `ready` shows frames,
 * `error` holds the reason of the last failure.
 * @typedef {('idle' | 'starting' | 'ready' | 'error')} CameraState
 * @memberOf module:camera/camera/theme
 */
export type CameraState = 'idle' | 'starting' | 'ready' | 'error';

/**
 * @description Reason a camera stream could not start.
 * @summary Derived from the `DOMException` name `getUserMedia` rejects with (see `mapCameraError`).
 * @typedef {('permission-denied' | 'no-camera' | 'in-use' | 'not-supported' | 'unknown')} CameraErrorReason
 * @memberOf module:camera/camera/theme
 */
export type CameraErrorReason = 'permission-denied' | 'no-camera' | 'in-use' | 'not-supported' | 'unknown';

/**
 * @description Payload of the camera `failedEvent` output.
 * @summary Carries the mapped reason and the translated message of `camera.errors.<reason>`.
 * @interface ICameraError
 * @property {CameraErrorReason} reason - Mapped failure reason.
 * @property {string} message - Message of the reason in the active language.
 * @memberOf module:camera/camera/theme
 */
export interface ICameraError {
  readonly reason: CameraErrorReason;
  readonly message: string;
}

/**
 * @description Options of `DcfCameraComponent.capture()`.
 * @summary Every option is optional; the defaults are the kiosk selfie values.
 * @interface ICameraCaptureOptions
 * @property {number} [width] - Width of the captured image in pixels; the height follows the video aspect ratio.
 * @property {number} [quality] - Encoder quality between 0 and 1, used by lossy types.
 * @property {string} [type] - Image MIME type passed to `canvas.toDataURL`.
 * @memberOf module:camera/camera/theme
 */
export interface ICameraCaptureOptions {
  readonly width?: number;
  readonly quality?: number;
  readonly type?: string;
}

/**
 * @description Torch member of the track capabilities.
 * @summary The DOM typings do not declare it; browsers that drive a flash LED report it.
 * @interface ITorchCapabilities
 * @property {boolean | boolean[]} [torch] - Present when the track can drive a torch.
 * @memberOf module:camera/camera/theme
 */
export interface ITorchCapabilities {
  readonly torch?: boolean | boolean[];
}

/**
 * @description Torch member of an `advanced` constraint set.
 * @summary The DOM typings do not declare it.
 * @interface ITorchConstraintSet
 * @property {boolean} torch - Requested torch state.
 * @memberOf module:camera/camera/theme
 */
export interface ITorchConstraintSet {
  readonly torch: boolean;
}

/**
 * @description Default width of a captured frame in pixels.
 * @const CAMERA_CAPTURE_WIDTH
 * @memberOf module:camera/camera/theme
 */
export const CAMERA_CAPTURE_WIDTH = 480;

/**
 * @description Default encoder quality of a captured frame.
 * @const CAMERA_CAPTURE_QUALITY
 * @memberOf module:camera/camera/theme
 */
export const CAMERA_CAPTURE_QUALITY = 0.75;

/**
 * @description Default MIME type of a captured frame.
 * @const CAMERA_CAPTURE_TYPE
 * @memberOf module:camera/camera/theme
 */
export const CAMERA_CAPTURE_TYPE = 'image/jpeg';

/**
 * @description Class slots rendered by the camera component.
 * @summary `preview` and `previewFullscreen` are mutually exclusive; `mirrored` is added to the preview only.
 * @interface ICameraTheme
 * @property {string} root - Host content wrapper and caller class merge target.
 * @property {string} frame - Embedded preview frame (kiosk look: rounded, bordered).
 * @property {string} frameFullscreen - Frame that covers the viewport above the page content.
 * @property {string} preview - Embedded `<video>` (full width, 4:3, cover).
 * @property {string} previewFullscreen - Fullscreen `<video>` (fixed, inset-0, cover).
 * @property {string} mirrored - Horizontal flip of the preview.
 * @property {string} status - Loading status region shown while the stream starts.
 * @property {string} spinner - Spinner inside the status region.
 * @property {string} error - Error message shown while the state is `error`.
 * @property {string} srOnly - Visually hidden text.
 * @memberOf module:camera/camera/theme
 */
export interface ICameraTheme {
  readonly root: string;
  readonly frame: string;
  readonly frameFullscreen: string;
  readonly preview: string;
  readonly previewFullscreen: string;
  readonly mirrored: string;
  readonly status: string;
  readonly spinner: string;
  readonly error: string;
  readonly srOnly: string;
}

/**
 * @description Theme classes consumed by the camera component template.
 * @summary The embedded preview copies the cleancrew kiosk panel look.
 * @type {ICameraTheme}
 * @const cameraTheme
 * @memberOf module:camera/camera/theme
 */
export const cameraTheme = {
  root: 'dcf-camera relative block w-full',
  frame:
    'dcf-camera-frame relative overflow-hidden rounded-lg border border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-800',
  frameFullscreen: 'dcf-camera-frame fixed inset-0 z-[1000] bg-gray-950 dark:bg-gray-950',
  preview: 'dcf-camera-preview block aspect-[4/3] w-full object-cover',
  previewFullscreen: 'dcf-camera-preview fixed inset-0 h-full w-full object-cover',
  mirrored: '-scale-x-100',
  status:
    'dcf-camera-status absolute inset-0 flex items-center justify-center gap-2 text-sm text-gray-600 dark:text-gray-300',
  spinner: 'h-8 w-8',
  error: 'dcf-camera-error flex items-center gap-2 p-4 text-sm font-semibold text-error-600 dark:text-error-500',
  srOnly: 'sr-only',
} as const satisfies ICameraTheme;
