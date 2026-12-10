/**
 * @module app/shell/access/access-demo.page
 * @description Demo page reached through a route guarded by `@uiguard`, gating elements with `*visibleWhen`.
 */
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IonContent } from '@ionic/angular';
import { DcfTranslatePipe } from '../../../lib/pipes';
import { DcfVisibleWhenDirective } from '../../../lib/directives/visible-when/visible-when.directive';

/** Access-control demonstration page (menu entry under the `access` group; open `/access/reports`). */
@Component({
  selector: 'app-access-demo',
  templateUrl: './access-demo.page.html',
  imports: [IonContent, DcfVisibleWhenDirective, DcfTranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AccessDemoPage {}
