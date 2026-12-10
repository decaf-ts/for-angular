/**
 * @module app/pages/cron-selector/cron-selector.page
 * @description Cron selector demo page.
 * @summary Hosts the cron builder bound to a medication cron and shows the current expression.
 * The upstream `ngx-decaf-cron-selector` is not ported: `ngx-decaf-cron-builder` is its replacement here
 * (daily, interval and weekly presets).
 */
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { IonContent } from '@ionic/angular';
import { TranslatePipe } from '@ngx-translate/core';
import { DcfCronBuilderComponent } from '@decaf-ts/for-angular/cron';
import { DcfCardComponent, DcfCardTitleComponent } from '../../../lib/components/card/card.component';
import { DcfContainerComponent } from '../../../lib/components/container/container.component';

/** Cron selector demo page. */
@Component({
  selector: 'app-cron-selector-page',
  templateUrl: './cron-selector.page.html',
  styleUrl: './cron-selector.page.scss',
  imports: [
    IonContent,
    TranslatePipe,
    DcfCardComponent,
    DcfCardTitleComponent,
    DcfContainerComponent,
    DcfCronBuilderComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CronSelectorPage {
  /** Cron expression edited by the builder. */
  protected readonly medicationCron = signal('0 9 * * *');

  protected handleCronChange(cron: string): void {
    this.medicationCron.set(cron);
  }
}
