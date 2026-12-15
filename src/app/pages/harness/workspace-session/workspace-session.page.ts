/**
 * @module app/pages/harness/workspace-session/workspace-session.page
 * @description Workspace session demo page for the harness workspace transcript and inspector.
 * @summary Hosts `HarnessWorkspaceSessionPage` with the deterministic demo API plus rich durable
 * session logs, cost rows and a task graph, so session activities, the mini run graph and the
 * tool/diff/check interactions render without a backend.
 */
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IonContent } from '@ionic/angular';
import { of } from 'rxjs';
import { HarnessUiApi } from '../../../../harness-ui/api/harness-api.service';
import type { AgenticSessionEvent, TaskGraphView } from '../../../../harness-ui/api/types';
import type { HarnessCostRow } from '../../../../harness-ui/ai/types';
import { HarnessWorkspaceSessionPage } from '../../../../harness-ui/workspaces/harness-workspace-session.page';
import {
  agenticSessionEvent,
  graphView,
} from '../../../../harness-ui/testing/harness-fixtures';
import { DcfCardComponent, DcfCardTitleComponent } from '../../../../lib/components/card/card.component';
import { DcfContainerComponent } from '../../../../lib/components/container/container.component';
import { createHarnessDemoApi } from '../harness-demo-api';

const DEMO_NOW = 1_700_000_000_000;
const PATCH = [
  '*** Update File: src/app.ts',
  '@@ -1 +1,2 @@',
  ' const keep = true;',
  '+const fresh = 1;',
  '-const stale = 0;',
].join('\n');
const ADD_FILE_PATCH = ['*** Add File: docs/note.md', '+# Triage note', '+Route billing tickets first.'].join('\n');

/** Durable events of the first workspace session with tools, diff and check results. */
function sessionOneEvents(): AgenticSessionEvent[] {
  return [
    agenticSessionEvent({
      id: 'session-ops-1:1',
      sessionId: 'session-ops-1',
      seq: 1,
      type: 'user/message',
      payload: { content: 'Update the triage page and run the tests.' },
      ts: DEMO_NOW - 5 * 60_000,
    }),
    agenticSessionEvent({
      id: 'session-ops-1:2',
      sessionId: 'session-ops-1',
      seq: 2,
      type: 'assistant/message',
      payload: {
        message: {
          content: [
            { type: 'reasoning', text: 'Inspect the page before patching it.' },
            { type: 'text', text: 'I will patch src/app.ts and run the test suite.' },
          ],
        },
      },
      ts: DEMO_NOW - 4 * 60_000,
    }),
    agenticSessionEvent({
      id: 'session-ops-1:3',
      sessionId: 'session-ops-1',
      seq: 3,
      type: 'tool/call',
      payload: { call: { id: 'call-patch', name: 'apply_patch' }, arguments: PATCH },
      ts: DEMO_NOW - 3 * 60_000,
    }),
    agenticSessionEvent({
      id: 'session-ops-1:4',
      sessionId: 'session-ops-1',
      seq: 4,
      type: 'tool/result',
      payload: {
        call: { id: 'call-patch', name: 'apply_patch' },
        result: { content: 'applied', isError: false },
      },
      ts: DEMO_NOW - 3 * 60_000 + 800,
    }),
    agenticSessionEvent({
      id: 'session-ops-1:5',
      sessionId: 'session-ops-1',
      seq: 5,
      type: 'tool/call',
      payload: { call: { id: 'call-test', name: 'npm test' }, arguments: { command: 'npm test' } },
      ts: DEMO_NOW - 2 * 60_000,
    }),
    agenticSessionEvent({
      id: 'session-ops-1:6',
      sessionId: 'session-ops-1',
      seq: 6,
      type: 'tool/result',
      payload: {
        call: { id: 'call-test', name: 'npm test' },
        result: { content: 'all green', isError: false },
      },
      ts: DEMO_NOW - 2 * 60_000 + 1_200,
    }),
  ];
}

/** Durable events of the second workspace session with a failing lint and a pending turn. */
function sessionTwoEvents(): AgenticSessionEvent[] {
  return [
    agenticSessionEvent({
      id: 'session-ops-2:1',
      sessionId: 'session-ops-2',
      seq: 1,
      type: 'user/message',
      payload: { content: 'Document the triage rules and run the linter.' },
      ts: DEMO_NOW - 20 * 60_000,
    }),
    agenticSessionEvent({
      id: 'session-ops-2:2',
      sessionId: 'session-ops-2',
      seq: 2,
      type: 'assistant/message',
      payload: { message: { content: 'I will add the triage note and run lint.' } },
      ts: DEMO_NOW - 19 * 60_000,
    }),
    agenticSessionEvent({
      id: 'session-ops-2:3',
      sessionId: 'session-ops-2',
      seq: 3,
      type: 'tool/call',
      payload: { call: { id: 'call-note', name: 'apply_patch' }, arguments: ADD_FILE_PATCH },
      ts: DEMO_NOW - 18 * 60_000,
    }),
    agenticSessionEvent({
      id: 'session-ops-2:4',
      sessionId: 'session-ops-2',
      seq: 4,
      type: 'tool/result',
      payload: {
        call: { id: 'call-note', name: 'apply_patch' },
        result: { content: 'created', isError: false },
      },
      ts: DEMO_NOW - 18 * 60_000 + 500,
    }),
    agenticSessionEvent({
      id: 'session-ops-2:5',
      sessionId: 'session-ops-2',
      seq: 5,
      type: 'tool/call',
      payload: { call: { id: 'call-lint', name: 'npm run lint' }, arguments: { command: 'npm run lint' } },
      ts: DEMO_NOW - 17 * 60_000,
    }),
    agenticSessionEvent({
      id: 'session-ops-2:6',
      sessionId: 'session-ops-2',
      seq: 6,
      type: 'tool/result',
      payload: {
        call: { id: 'call-lint', name: 'npm run lint' },
        result: { content: 'one lint error', isError: true },
      },
      ts: DEMO_NOW - 17 * 60_000 + 900,
    }),
    agenticSessionEvent({
      id: 'session-ops-2:7',
      sessionId: 'session-ops-2',
      seq: 7,
      type: 'turn/start',
      payload: {},
      ts: DEMO_NOW - 16 * 60_000,
    }),
  ];
}

/** Deterministic cost rows for the first workspace session (total 2.43). */
function sessionCostRows(sessionId: string | null | undefined): HarnessCostRow[] {
  if (sessionId === 'session-ops-2') {
    return [
      {
        id: 'cost-ops-4',
        projectId: 'project-ops',
        sessionId: 'session-ops-2',
        provider: 'openai',
        model: 'gpt-5-mini',
        inputTokens: 3100,
        outputTokens: 540,
        totalTokens: 3640,
        totalCost: 0.28,
        currency: 'USD',
        createdAt: '2026-12-15T08:10:00.000Z',
      },
    ];
  }
  return [
    {
      id: 'cost-ops-2',
      projectId: 'project-ops',
      sessionId: 'session-ops-1',
      provider: 'openai',
      model: 'gpt-5',
      inputTokens: 8200,
      outputTokens: 1900,
      totalTokens: 10100,
      reasoningTokens: 600,
      totalCost: 2.15,
      currency: 'USD',
      createdAt: '2026-12-14T10:05:00.000Z',
    },
    {
      id: 'cost-ops-6',
      projectId: 'project-ops',
      sessionId: 'session-ops-1',
      provider: 'openai',
      model: 'gpt-5-mini',
      inputTokens: 1200,
      outputTokens: 300,
      totalTokens: 1500,
      totalCost: 0.28,
      currency: 'USD',
      createdAt: '2026-12-14T10:20:00.000Z',
    },
  ];
}

/** Deterministic task graph rendered by the mini run graph. */
function demoTaskGraph(): TaskGraphView {
  return graphView({
    nodes: [
      { id: 'task-ops-1', title: 'Classify inbound tickets', status: 'todo', priority: 'high' },
      { id: 'task-ops-1-a', title: 'Route billing tickets', status: 'done', parentId: 'task-ops-1' },
      { id: 'task-ops-1-b', title: 'Route shipping tickets', status: 'todo', parentId: 'task-ops-1' },
      { id: 'task-ops-2', title: 'Summarize weekly digest', status: 'in_progress', parentId: 'task-ops-1' },
    ],
    edges: [
      { id: 'e-1', from: 'task-ops-1', to: 'task-ops-1-a', kind: 'decomposes' },
      { id: 'e-2', from: 'task-ops-1', to: 'task-ops-1-b', kind: 'decomposes' },
      { id: 'e-3', from: 'task-ops-1', to: 'task-ops-2', kind: 'decomposes' },
    ],
    order: ['task-ops-1', 'task-ops-1-a', 'task-ops-1-b', 'task-ops-2'],
  });
}

/**
 * Builds the deterministic API backing the workspace-session demo page.
 * @return {HarnessUiApi} Demo API with rich session events, cost rows and task graph.
 */
export function createWorkspaceSessionDemoApi(): HarnessUiApi {
  return createHarnessDemoApi({
    sessionEvents: (sessionId: string) =>
      of(sessionId === 'session-ops-2' ? sessionTwoEvents() : sessionOneEvents()),
    aiCostRows: (sessionId?: string | null) => of(sessionCostRows(sessionId)),
    graph: () => of(demoTaskGraph()),
  });
}

/** Workspace session demo page. */
@Component({
  selector: 'app-workspace-session-page',
  templateUrl: './workspace-session.page.html',
  styleUrl: './workspace-session.page.scss',
  imports: [
    IonContent,
    DcfContainerComponent,
    DcfCardComponent,
    DcfCardTitleComponent,
    HarnessWorkspaceSessionPage,
  ],
  providers: [{ provide: HarnessUiApi, useValue: createWorkspaceSessionDemoApi() }],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkspaceSessionPage {
  /** Workspace id rendered by the hosted session page. */
  protected readonly workspaceId = 'ws-ops';
}
