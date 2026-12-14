/**
 * @module for-angular/graph/n8n/GraphN8nImport.spec
 * @summary SAA-2889 (P4-09 / SAA-2862) — best-effort n8n JSON import (OD8).
 * @description Proves the documented mapping + best-effort import contract:
 *
 * - a 4-node n8n export (manualTrigger, httpRequest, code, slack) with 3 connections
 *   maps exactly 3 nodes, reports `Slack` as skipped, creates 2 edges and drops the
 *   connection whose target was skipped;
 * - the mapped kinds are the documented decaf kinds and the resulting document passes
 *   the canonical validation gate;
 * - the original n8n identity/parameters are carried under `node.metadata.n8n`;
 * - a payload that is not an n8n workflow (no `nodes` array) is rejected with
 *   `ValidationError` instead of fabricating an import.
 */
import { ValidationError } from '@decaf-ts/db-decorators';
import { assertGraphWorkflowDocumentValid } from '@decaf-ts/as-graph/shared';

import { graphDocumentFromN8nWorkflow, type GraphN8nWorkflow } from './GraphN8nImport';

/** A representative n8n export: 4 nodes, 3 connections, the last node unmapped. */
function n8nWorkflow(): GraphN8nWorkflow {
  return {
    name: 'Support triage',
    nodes: [
      {
        id: 'n1',
        name: 'Manual Trigger',
        type: 'n8n-nodes-base.manualTrigger',
        typeVersion: 1,
        position: [0, 0],
        parameters: {},
      },
      {
        id: 'n2',
        name: 'HTTP Request',
        type: 'n8n-nodes-base.httpRequest',
        typeVersion: 4,
        position: [200, 0],
        parameters: { url: 'https://example.test/tickets' },
      },
      {
        id: 'n3',
        name: 'Code',
        type: 'n8n-nodes-base.code',
        typeVersion: 2,
        position: [400, 0],
        parameters: { jsCode: 'return items;' },
      },
      {
        id: 'n4',
        name: 'Slack',
        type: 'n8n-nodes-base.slack',
        typeVersion: 2,
        position: [600, 0],
        parameters: { channel: '#support' },
      },
    ],
    connections: {
      'Manual Trigger': { main: [[{ node: 'HTTP Request', type: 'main', index: 0 }]] },
      'HTTP Request': { main: [[{ node: 'Code', type: 'main', index: 0 }]] },
      Code: { main: [[{ node: 'Slack', type: 'main', index: 0 }]] },
    },
  };
}

describe('graphDocumentFromN8nWorkflow — best-effort n8n import (OD8)', () => {
  it('maps the 3 supported nodes and reports the skipped Slack node', () => {
    const { document, report } = graphDocumentFromN8nWorkflow(n8nWorkflow());

    expect(report.totalNodes).toBe(4);
    expect(report.mappedNodes).toBe(3);
    expect(report.skippedNodes).toHaveLength(1);
    expect(report.skippedNodes[0]).toMatchObject({ name: 'Slack', type: 'n8n-nodes-base.slack' });
    expect(report.skippedNodes[0].reason).toMatch(/no decaf node kind/i);

    expect(document.nodes.map((node) => node.kind)).toEqual([
      'core.trigger.manual',
      'core.io.httpRequest',
      'core.utility.code',
    ]);
    expect(document.nodes.map((node) => node.id)).toEqual(['manual_trigger', 'http_request', 'code']);
  });

  it('creates the 2 edges between mapped nodes and drops the edge into the skipped node', () => {
    const { document, report } = graphDocumentFromN8nWorkflow(n8nWorkflow());

    expect(report.totalConnections).toBe(3);
    expect(report.mappedEdges).toBe(2);
    expect(report.droppedEdges).toBe(1);
    expect(document.edges).toHaveLength(2);

    const [triggerToHttp, httpToCode] = document.edges;
    expect(triggerToHttp.source).toEqual({ scope: 'node', nodeId: 'manual_trigger', port: 'payload' });
    expect(triggerToHttp.target).toEqual({ scope: 'node', nodeId: 'http_request', port: 'value' });
    expect(httpToCode.source).toEqual({ scope: 'node', nodeId: 'http_request', port: 'result' });
    expect(httpToCode.target).toEqual({ scope: 'node', nodeId: 'code', port: 'code' });
  });

  it('produces a document that passes the canonical validation gate', () => {
    const { document } = graphDocumentFromN8nWorkflow(n8nWorkflow());

    expect(() => assertGraphWorkflowDocumentValid(document)).not.toThrow();
  });

  it('carries the original n8n identity and parameters under node.metadata.n8n', () => {
    const { document } = graphDocumentFromN8nWorkflow(n8nWorkflow());
    const http = document.nodes.find((node) => node.id === 'http_request');

    expect(http?.metadata?.['n8n']).toMatchObject({
      name: 'HTTP Request',
      type: 'n8n-nodes-base.httpRequest',
      typeVersion: 4,
      parameters: { url: 'https://example.test/tickets' },
    });
    // Parameters are copied, never reinterpreted as decaf parameters.
    expect(http?.parameters).toEqual({});
  });

  it('honours id/name overrides', () => {
    const { document } = graphDocumentFromN8nWorkflow(n8nWorkflow(), { id: 'custom', name: 'Custom n8n' });

    expect(document.id).toBe('custom');
    expect(document.name).toBe('Custom n8n');
  });

  it('derives a deterministic document id from the workflow name', () => {
    const { document } = graphDocumentFromN8nWorkflow(n8nWorkflow());

    expect(document.id).toBe('n8n-import-support-triage');
  });

  it.each([null, [], 'not a workflow', { foo: 'bar' }, { nodes: 'not-an-array' }])(
    'rejects a payload that is not an n8n workflow (%p) with ValidationError',
    (value) => {
      expect(() => graphDocumentFromN8nWorkflow(value as unknown)).toThrow(ValidationError);
    }
  );
});
