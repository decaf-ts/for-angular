/**
 * @module app/pages/harness/projects/projects.page
 * @description Projects demo page for the harness project catalog and scoping surfaces.
 * @summary Hosts `HarnessProjectsPage`, `HarnessProjectSettings`, `HarnessScopedCredentialsComponent`
 * and `HarnessScopedIntegrationsComponent` with the deterministic demo API, so project cards,
 * settings, project-scoped credential/integration panels and workspace-scoped panels render
 * without a backend.
 */
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IonContent } from '@ionic/angular';
import { HarnessUiApi } from '../../../../harness-ui/api/harness-api.service';
import { HarnessProjectSettings } from '../../../../harness-ui/projects/harness-project-settings/harness-project-settings.component';
import { HarnessProjectsPage } from '../../../../harness-ui/projects/harness-projects-page/harness-projects-page.component';
import { HarnessScopedCredentialsComponent } from '../../../../harness-ui/projects/harness-scoped-credentials/harness-scoped-credentials.component';
import { HarnessScopedIntegrationsComponent } from '../../../../harness-ui/projects/harness-scoped-integrations/harness-scoped-integrations.component';
import { DcfCardComponent, DcfCardTitleComponent } from '../../../../lib/components/card/card.component';
import { DcfContainerComponent } from '../../../../lib/components/container/container.component';
import { createHarnessDemoApi } from '../harness-demo-api';

/** Projects demo page. */
@Component({
  selector: 'app-projects-page',
  templateUrl: './projects.page.html',
  styleUrl: './projects.page.scss',
  imports: [
    IonContent,
    DcfContainerComponent,
    DcfCardComponent,
    DcfCardTitleComponent,
    HarnessProjectsPage,
    HarnessProjectSettings,
    HarnessScopedCredentialsComponent,
    HarnessScopedIntegrationsComponent,
  ],
  providers: [{ provide: HarnessUiApi, useValue: createHarnessDemoApi() }],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectsPage {}
