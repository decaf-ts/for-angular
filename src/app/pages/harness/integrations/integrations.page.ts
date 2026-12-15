/**
 * @module app/pages/harness/integrations/integrations.page
 * @description Integrations demo page for the harness integration providers and scoped bindings.
 * @summary Hosts `HarnessIntegrationsPage` with the deterministic demo API, so provider groups,
 * connection, sync, mapping and recent-sync panes plus the project/workspace scoped credential and
 * integration bindings CRUD render without a backend.
 */
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IonContent } from '@ionic/angular';
import { HarnessUiApi } from '../../../../harness-ui/api/harness-api.service';
import { HarnessIntegrationsPage } from '../../../../harness-ui/integrations/harness-integrations.page';
import { DcfCardComponent, DcfCardTitleComponent } from '../../../../lib/components/card/card.component';
import { DcfContainerComponent } from '../../../../lib/components/container/container.component';
import { createHarnessDemoApi } from '../harness-demo-api';

/** Integrations demo page. */
@Component({
  selector: 'app-integrations-page',
  templateUrl: './integrations.page.html',
  styleUrl: './integrations.page.scss',
  imports: [
    IonContent,
    DcfContainerComponent,
    DcfCardComponent,
    DcfCardTitleComponent,
    HarnessIntegrationsPage,
  ],
  providers: [{ provide: HarnessUiApi, useValue: createHarnessDemoApi() }],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IntegrationsPage {}
