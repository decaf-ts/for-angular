/**
 * @module app/pages/barcode/barcode.page
 * @description Barcode demo page for rendering and configuring barcode symbologies.
 */
import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { IonContent } from '@ionic/angular';
import { TranslatePipe } from '@ngx-translate/core';
import {
  BarcodeTypes,
  DcfBarcodeComponent,
  type BarcodeRenderOptions,
  type BarcodeType,
} from '../../../barcode/public-api';
import { DcfCardComponent, DcfCardTitleComponent } from '../../../lib/components/card/card.component';
import { DcfContainerComponent } from '../../../lib/components/container/container.component';
import { DcfButtonComponent } from '../../../lib/components/button/button.component';
import { DcfSelectComponent } from '../../../lib/components/form-elements/select/select.component';
import { DcfTextAreaComponent } from '../../../lib/components/form-elements/text-area/text-area.component';

const DEFAULT_PAYLOAD = 'DECAF-1234-5678';

/** Barcode demo page. */
@Component({
  selector: 'app-barcode',
  templateUrl: './barcode.page.html',
  styleUrl: './barcode.page.scss',
  imports: [
    IonContent,
    TranslatePipe,
    DcfContainerComponent,
    DcfCardComponent,
    DcfCardTitleComponent,
    DcfButtonComponent,
    DcfBarcodeComponent,
    DcfSelectComponent,
    DcfTextAreaComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BarcodePage {
  protected readonly payload = signal(DEFAULT_PAYLOAD);
  protected readonly symbology = signal<BarcodeType>(BarcodeTypes.datamatrix);
  protected readonly scale = signal(4);
  protected readonly barcodeOptions = computed<BarcodeRenderOptions['options']>(() => ({
    scale: this.scale(),
  }));
  protected readonly symbologies: BarcodeType[] = Object.values(BarcodeTypes);
  protected readonly symbologyOptions = this.symbologies.map((type) => ({ value: type, text: type }));

  protected handleScaleInput(event: Event): void {
    this.scale.set(Number((event.target as HTMLInputElement).value) || 1);
  }

  protected handleReset(): void {
    this.payload.set(DEFAULT_PAYLOAD);
    this.symbology.set(BarcodeTypes.datamatrix);
    this.scale.set(4);
  }
}
