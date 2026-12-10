import { describe, expect, it, vi } from 'vitest';
import { basicWorkflowFixturesById } from '@decaf-ts/as-graph/workflows';
import { createGraphBackendMockFetch } from './graph-backend-mock';

describe('graph backend story mock', () => {
  it('passes requests outside the graph backend origin through', async () => {
    const realFetch = vi.fn(async () => new Response('asset')) as typeof fetch;
    const fetch = createGraphBackendMockFetch('http://localhost:3000', realFetch);

    const response = await fetch('http://127.0.0.1:6102/assets/story.css');

    expect(await response.text()).toBe('asset');
    expect(realFetch).toHaveBeenCalledOnce();
  });

  it('returns a fixed fixture for a graph route', async () => {
    const realFetch = vi.fn() as typeof fetch;
    const fetch = createGraphBackendMockFetch('http://localhost:3000', realFetch);

    const response = await fetch('http://localhost:3000/graph/workflows/fixture-manual-log');

    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({
      document: { id: 'fixture-manual-log' },
      editor: {},
    });
    expect(realFetch).not.toHaveBeenCalled();
  });

  it('returns the workflow that was submitted with its simulated node results', async () => {
    const fetch = createGraphBackendMockFetch('http://localhost:3000', vi.fn() as typeof globalThis.fetch);
    const createdResponse = await fetch('http://localhost:3000/graph/runs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ workflow: basicWorkflowFixturesById['fixture-schedule-code'].document }),
    });
    const created = (await createdResponse.json()) as { runId: string };

    const statusResponse = await fetch(`http://localhost:3000/graph/runs/${created.runId}`);

    expect(await statusResponse.json()).toMatchObject({
      workflowId: 'fixture-schedule-code',
      status: 'succeeded',
      result: {
        workflowId: 'fixture-schedule-code',
        status: 'succeeded',
        outputs: { computed: 1 },
        nodeResults: { compute: { nodeId: 'compute', status: 'succeeded' } },
      },
    });
  });

  it('passes graph requests through when graphBackend is present', async () => {
    const realFetch = vi.fn(async () => new Response('real backend')) as typeof fetch;
    const fetch = createGraphBackendMockFetch('http://localhost:3000', realFetch, '?graphBackend=http://example.test');

    const response = await fetch('http://localhost:3000/graph/workflows/fixture-manual-log');

    expect(await response.text()).toBe('real backend');
    expect(realFetch).toHaveBeenCalledOnce();
  });
});
