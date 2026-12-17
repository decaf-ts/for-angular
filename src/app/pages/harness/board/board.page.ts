/**
 * @module app/pages/harness/board/board.page
 * @description Harness board demo page.
 * @summary Hosts `HarnessBoardPage` with the deterministic demo API, covering the kanban columns,
 * the task drawer with subtask breakdown, and source intake.
 */
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IonContent } from '@ionic/angular';
import { HarnessUiApi } from '../../../../harness-ui/api/harness-api.service';
import { HarnessBoardPage } from '../../../../harness-ui/board/harness-board-page/harness-board-page.component';
import { DcfCardComponent, DcfCardTitleComponent } from '../../../../lib/components/card/card.component';
import { DcfContainerComponent } from '../../../../lib/components/container/container.component';
import { createHarnessDemoApi } from '../harness-demo-api';

/** Harness board demo page. */
@Component({
  selector: 'app-board-page',
  templateUrl: './board.page.html',
  styleUrl: './board.page.scss',
  imports: [IonContent, DcfContainerComponent, DcfCardComponent, DcfCardTitleComponent, HarnessBoardPage],
  providers: [{ provide: HarnessUiApi, useValue: createHarnessDemoApi() }],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BoardPage {}
