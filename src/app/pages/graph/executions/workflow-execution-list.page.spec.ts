import type { Mock, Mocked } from 'vitest';
import { vi } from 'vitest';
/**
 * @module for-angular/app/pages/graph/executions/workflow-execution-list.page.spec
 * @summary SAA-68 D2 execution list page contract.
 * @description Proves the execution list page loads
 * `GET /graph/workflows/:workflowId/runs`, maps each run row, and replays a run
 * through mastra time travel (SAA-836 U1 AC3) by navigating to the editor with
 * the `replayRun` query param.
 */
import type { ActivatedRoute, Router } from '@angular/router';
import type { GraphListService, GraphRunRow } from 'src/app/services/graph-list/graph-list.service';
import { WorkflowExecutionListPage } from './workflow-execution-list.page';

const rows: GraphRunRow[] = [
  { runId: 'run-1', workflowId: 'wf-1', status: 'completed', createdAt: '2026-01-02T00:00:00.000Z' },
  { runId: 'run-2', workflowId: 'wf-1', status: 'failed' },
];

/** Builds the page with a mocked route, router, and list service. */
function createPage(
  options: {
    workflowId?: string;
    listRuns?: Mock;
    deleteRun?: Mock;
    navigate?: Mock;
  } = {}
): {
  page: WorkflowExecutionListPage;
  service: { listRuns: Mock; deleteRun: Mock };
  router: { navigate: Mock };
} {
  const route = {
    snapshot: {
      paramMap: {
        get: vi.fn().mockReturnValue(options.workflowId ?? 'wf-1'),
      },
    },
  };
  const router = {
    navigate: options.navigate ?? vi.fn().mockResolvedValue(true),
  };
  const service = {
    listRuns: options.listRuns ?? vi.fn().mockResolvedValue(rows),
    deleteRun: options.deleteRun ?? vi.fn().mockResolvedValue(undefined),
  };
  const page = new WorkflowExecutionListPage(
    route as unknown as ActivatedRoute,
    router as unknown as Router,
    service as unknown as GraphListService
  );
  return { page, service, router };
}

describe('WorkflowExecutionListPage — execution list (SAA-68 D2)', () => {
  it('loads the workflow runs on init using the route workflow id', async () => {
    const { page, service } = createPage({ workflowId: 'wf-1' });

    await page.ngOnInit();

    expect(service.listRuns).toHaveBeenCalledWith('wf-1');
    expect(page.runs()).toEqual(rows);
  });

  it('does not load runs when the route has no workflow id', async () => {
    const { page, service } = createPage({ workflowId: '' });

    await page.ngOnInit();

    expect(service.listRuns).not.toHaveBeenCalled();
    expect(page.runs()).toEqual([]);
  });

  it('refreshes the workflow runs on page entry', async () => {
    const { page, service } = createPage();
    await page.ngOnInit();
    service.listRuns.mockClear();

    await page.ionViewWillEnter();

    expect(service.listRuns).toHaveBeenCalledWith('wf-1');
  });

  it('maps the run id to the list text and the status to the value', () => {
    const { page } = createPage();

    expect(page.mapper(rows[0])).toEqual({
      ...rows[0],
      text: 'run-1',
      value: 'completed',
    });
  });

  it('replays a run through mastra time travel on a replay event', async () => {
    const { page, router } = createPage();
    await page.ngOnInit();

    await page.onListEvent({ action: 'replay', data: 'run-1' } as never);

    expect(router.navigate).toHaveBeenCalledWith(['/features/graph/read/wf-1'], {
      queryParams: { replayRun: 'run-1' },
    });
    expect(page.replayError()).toBeNull();
  });

  it('ignores a list event that is not a replay', async () => {
    const { page, router } = createPage();
    await page.ngOnInit();

    await page.onListEvent({ action: 'open', data: 'run-1' } as never);

    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('ignores a replay event without a run id', async () => {
    const { page, router } = createPage();
    await page.ngOnInit();

    await page.onListEvent({ action: 'replay', data: '' } as never);

    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('surfaces a replay failure without throwing', async () => {
    const { page } = createPage({
      navigate: vi.fn().mockRejectedValue(new Error('backend down')),
    });
    await page.ngOnInit();

    await page.onListEvent({ action: 'replay', data: 'run-1' } as never);

    expect(page.replayError()).toBe('backend down');
  });

  it('does not replay before the workflow id is known', async () => {
    const { page, router } = createPage({ workflowId: '' });

    await page.onListEvent({ action: 'replay', data: 'run-1' } as never);

    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('deletes a run on a delete event and reloads the list', async () => {
    const listRuns = vi.fn().mockResolvedValueOnce(rows).mockResolvedValueOnce([rows[1]]);
    const { page, service } = createPage({ listRuns });
    await page.ngOnInit();

    await page.onListEvent({ action: 'delete', data: 'run-1' } as never);

    expect(service.deleteRun).toHaveBeenCalledWith('run-1');
    expect(page.runs()).toEqual([rows[1]]);
    expect(page.deleteError()).toBeNull();
  });

  it('surfaces a failed delete without dropping the list', async () => {
    const deleteRun = vi.fn().mockRejectedValue(new Error('409 still running'));
    const { page } = createPage({ deleteRun });
    await page.ngOnInit();

    await page.onListEvent({ action: 'delete', data: 'run-1' } as never);

    expect(page.deleteError()).toBe('409 still running');
    expect(page.runs()).toEqual(rows);
  });
});
