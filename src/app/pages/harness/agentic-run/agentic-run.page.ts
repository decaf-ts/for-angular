/**
 * @module app/pages/harness/agentic-run/agentic-run.page
 * @description Agentic run demo page for the harness Studio team-run surface.
 * @summary Hosts `HarnessAgenticRunPage` with the deterministic demo API, streamed run frames,
 * budget/usage state, cancel action and session/hierarchy wiring, so the full team-run surface
 * renders without a backend.
 */
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IonContent } from '@ionic/angular';
import { HarnessUiApi } from '../../../../harness-ui/api/harness-api.service';
import { HarnessAgenticRunPage } from '../../../../harness-ui/studio/harness-agentic-run.page';
import { DcfCardComponent, DcfCardTitleComponent } from '../../../../lib/components/card/card.component';
import { DcfContainerComponent } from '../../../../lib/components/container/container.component';
import { createHarnessDemoApi } from '../harness-demo-api';

/** Agentic run demo page. */
@Component({
  selector: 'app-agentic-run-page',
  templateUrl: './agentic-run.page.html',
  styleUrl: './agentic-run.page.scss',
  imports: [IonContent, DcfContainerComponent, DcfCardComponent, DcfCardTitleComponent, HarnessAgenticRunPage],
  providers: [{ provide: HarnessUiApi, useValue: createHarnessDemoApi() }],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AgenticRunPage {}
