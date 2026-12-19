/**
 * @module scanner/scanner/testing/zxing-scanner.stub
 * @description Test double of `@zxing/ngx-scanner` for the scanner specs. Not exported by the entry point.
 */
import { Component, EventEmitter, Input, NgModule, Output } from '@angular/core';

/**
 * @description Stand-in for `zxing-scanner`: same inputs and outputs, no camera and no decoder.
 * @summary The specs replace the `@zxing/ngx-scanner` module with this file through `vi.mock`, drive the outputs
 * by hand and read the inputs and the `scanStop` calls.
 * @class ZXingScannerComponent
 * @memberOf module:scanner/scanner/testing/zxing-scanner.stub
 */
// The stub mirrors the third-party declaration it replaces: its selector, inside an NgModule.
// eslint-disable-next-line @angular-eslint/component-selector, @angular-eslint/prefer-standalone
@Component({ selector: 'zxing-scanner', standalone: false, template: '' })
export class ZXingScannerComponent {
  /** Every instance created, in creation order. */
  static instances: ZXingScannerComponent[] = [];
  @Input() formats: unknown[] = [];
  @Input() device: MediaDeviceInfo | undefined;
  @Input() torch = false;
  @Input() previewFitMode = '';
  @Output() permissionResponseEvent = new EventEmitter<boolean>();
  @Output() camerasFoundEvent = new EventEmitter<MediaDeviceInfo[]>();
  @Output() camerasNotFoundEvent = new EventEmitter<unknown>();
  @Output() scanCompleteEvent = new EventEmitter<unknown>();
  @Output() scanErrorEvent = new EventEmitter<Error>();
  @Output() torchCompatibleEvent = new EventEmitter<boolean | undefined>();
  /** Number of `scanStop()` calls. */
  scanStopCalls = 0;

  constructor() {
    ZXingScannerComponent.instances.push(this);
  }

  /**
   * @description Records the call.
   * @return {void}
   */
  scanStop(): void {
    this.scanStopCalls++;
  }
}

/**
 * @description Stand-in for `ZXingScannerModule`.
 * @class ZXingScannerModule
 * @memberOf module:scanner/scanner/testing/zxing-scanner.stub
 */
@NgModule({ declarations: [ZXingScannerComponent], exports: [ZXingScannerComponent] })
export class ZXingScannerModule {}
