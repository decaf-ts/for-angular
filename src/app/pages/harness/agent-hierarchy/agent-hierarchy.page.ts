/**
 * @module app/pages/harness/agent-hierarchy/agent-hierarchy.page
 * @description Agent hierarchy demo page for the harness studio hierarchy editor.
 * @summary Hosts `HarnessAgentHierarchyPage` with the deterministic demo API, covering the graph and
 * resolved modes, the node side panel, add/reorder actions and 422 validation issues.
 */
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IonContent } from '@ionic/angular';
import { HarnessUiApi } from '../../../../harness-ui/api/harness-api.service';
import { HarnessAgentHierarchyPage } from '../../../../harness-ui/studio/harness-agent-hierarchy.page';
import { DcfCardComponent, DcfCardTitleComponent } from '../../../../lib/components/card/card.component';
import { DcfContainerComponent } from '../../../../lib/components/container/container.component';
import { createHarnessDemoApi } from '../harness-demo-api';

/** Agent hierarchy demo page. */
@Component({
  selector: 'app-agent-hierarchy-page',
  templateUrl: './agent-hierarchy.page.html',
  styleUrl: './agent-hierarchy.page.scss',
  imports: [IonContent, DcfContainerComponent, DcfCardComponent, DcfCardTitleComponent, HarnessAgentHierarchyPage],
  providers: [{ provide: HarnessUiApi, useValue: createHarnessDemoApi() }],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AgentHierarchyPage {}
