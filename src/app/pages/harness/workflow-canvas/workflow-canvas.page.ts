/**
 * @module app/pages/harness/workflow-canvas/workflow-canvas.page
 * @description Workflow canvas demo page for the harness workflow builder.
 * @summary Hosts `HarnessWorkflowCanvas` with the deterministic demo API so the palette, stage
 * inspector, validation, save, run and last-used workflow flows run without a backend.
 */
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IonContent } from '@ionic/angular';
import { HarnessUiApi } from '../../../../harness-ui/api/harness-api.service';
import { HarnessWorkflowCanvas } from '../../../../harness-ui/workflow/harness-workflow-canvas/harness-workflow-canvas.component';
import { DcfCardComponent, DcfCardTitleComponent } from '../../../../lib/components/card/card.component';
import { DcfContainerComponent } from '../../../../lib/components/container/container.component';
import { createHarnessDemoApi } from '../harness-demo-api';

/** Workflow canvas demo page. */
@Component({
  selector: 'app-workflow-canvas-page',
  templateUrl: './workflow-canvas.page.html',
  styleUrl: './workflow-canvas.page.scss',
  imports: [IonContent, DcfContainerComponent, DcfCardComponent, DcfCardTitleComponent, HarnessWorkflowCanvas],
  providers: [{ provide: HarnessUiApi, useValue: createHarnessDemoApi() }],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkflowCanvasPage {}
