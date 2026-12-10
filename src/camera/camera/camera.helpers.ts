/**
 * @module camera/camera/camera.helpers
 * @description Plain functions holding the camera rules that change an outcome, testable without a browser.
 */
import type { CameraErrorReason, CameraFacing } from './theme';

/**
 * @description Maps a `getUserMedia` rejection to a camera error reason.
 * @summary `NotAllowedError` and `SecurityError` mean the user or the page refused the camera,
 * `NotFoundError` and `OverconstrainedError` mean no device matches, `NotReadableError` means another
 * application holds the device; any other value is `unknown`.
 * @param {unknown} error - Value the promise rejected with.
 * @return {CameraErrorReason} The mapped reason.
 * @function mapCameraError
 * @memberOf module:camera/camera/camera.helpers
 */
export function mapCameraError(error: unknown): CameraErrorReason {
  const name = (error as { name?: unknown } | null)?.name;
  switch (name) {
    case 'NotAllowedError':
    case 'SecurityError':
      return 'permission-denied';
    case 'NotFoundError':
    case 'OverconstrainedError':
      return 'no-camera';
    case 'NotReadableError':
      return 'in-use';
    default:
      return 'unknown';
  }
}

/**
 * @description Decides whether the preview is flipped horizontally.
 * @summary An explicit `mirrored` value wins; without one the front camera (`user`) is mirrored, like a
 * mirror, and the rear camera (`environment`) is not, so text reads the right way.
 * @param {boolean | undefined} mirrored - Explicit caller choice.
 * @param {CameraFacing} facing - Requested camera.
 * @return {boolean} True when the preview is flipped.
 * @function resolveMirrored
 * @memberOf module:camera/camera/camera.helpers
 */
export function resolveMirrored(mirrored: boolean | undefined, facing: CameraFacing): boolean {
  return mirrored ?? facing === 'user';
}

/**
 * @description Returns the index of the device that follows the active one.
 * @summary Wraps from the last device to the first; an unknown active index starts at the first.
 * Returns `null` when there is nothing to switch to (one device or none).
 * @param {number} activeIndex - Index of the active device, `-1` when unknown.
 * @param {number} count - Number of devices.
 * @return {number | null} Next index, or `null` when switching changes nothing.
 * @function nextDeviceIndex
 * @memberOf module:camera/camera/camera.helpers
 */
export function nextDeviceIndex(activeIndex: number, count: number): number | null {
  if (count <= 1) return null;
  return (activeIndex + 1 + count) % count;
}

/**
 * @description Computes the canvas size of a captured frame.
 * @summary The width is the requested one and the height keeps the video aspect ratio, rounded.
 * @param {number} videoWidth - Intrinsic video width.
 * @param {number} videoHeight - Intrinsic video height.
 * @param {number} width - Requested capture width.
 * @return {{ width: number, height: number }} Canvas size.
 * @function captureSize
 * @memberOf module:camera/camera/camera.helpers
 */
export function captureSize(videoWidth: number, videoHeight: number, width: number): { width: number; height: number } {
  const height = videoWidth > 0 ? Math.round((videoHeight / videoWidth) * width) : 0;
  return { width, height };
}
