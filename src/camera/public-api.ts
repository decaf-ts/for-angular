/**
 * Public API for the `@decaf-ts/for-angular/camera` secondary entry point.
 *
 * Live camera preview, device and torch control and still capture through the browser `getUserMedia` API.
 * This entry point has no third-party dependency.
 */
export { captureSize, mapCameraError, nextDeviceIndex, resolveMirrored } from './camera/camera.helpers';
export { DcfCameraComponent } from './camera/camera.component';
export { CAMERA_CAPTURE_QUALITY, CAMERA_CAPTURE_TYPE, CAMERA_CAPTURE_WIDTH, cameraTheme } from './camera/theme';
export type {
  CameraErrorReason,
  CameraFacing,
  CameraState,
  ICameraCaptureOptions,
  ICameraError,
  ICameraTheme,
} from './camera/theme';
