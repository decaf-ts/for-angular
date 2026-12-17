/**
 * @module app/pages/harness/workspaces/workspaces.page
 * @description Workspaces demo page for the harness workspace browser.
 * @summary Hosts `HarnessWorkspacesPage` with the deterministic demo API and pending terminal
 * interaction snapshots, so the workspace list, files pane, file preview and session/terminal flow
 * render without a backend.
 */
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IonContent } from '@ionic/angular';
import { HarnessUiApi } from '../../../../harness-ui/api/harness-api.service';
import { HarnessWorkspacesPage } from '../../../../harness-ui/workspaces/harness-workspaces-page/harness-workspaces-page.component';
import { DcfCardComponent, DcfCardTitleComponent } from '../../../../lib/components/card/card.component';
import { DcfContainerComponent } from '../../../../lib/components/container/container.component';
import type { TerminalInteractionSnapshot } from '../../../../terminal/types';
import { createHarnessDemoApi } from '../harness-demo-api';

/** Pending terminal interactions shown in the embedded terminal surface. */
const TERMINAL_INTERACTIONS: TerminalInteractionSnapshot[] = [
  {
    id: 'term-1',
    sessionId: 'session-ops-1',
    kind: 'approval',
    status: 'pending',
    payload: {
      toolName: 'npm test',
      toolDescription: 'Run the operations workspace test suite.',
      arguments: { command: 'npm test -- --run' },
    },
    createdAt: 1_700_000_000_000,
    updatedAt: 1_700_000_000_000,
  },
];

/** Workspaces demo page. */
@Component({
  selector: 'app-workspaces-page',
  templateUrl: './workspaces.page.html',
  styleUrl: './workspaces.page.scss',
  imports: [IonContent, DcfContainerComponent, DcfCardComponent, DcfCardTitleComponent, HarnessWorkspacesPage],
  providers: [{ provide: HarnessUiApi, useValue: createHarnessDemoApi() }],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkspacesPage {
  /** Pending terminal interactions forwarded to the hosted workspaces page. */
  protected readonly terminalInteractions = TERMINAL_INTERACTIONS;
}
