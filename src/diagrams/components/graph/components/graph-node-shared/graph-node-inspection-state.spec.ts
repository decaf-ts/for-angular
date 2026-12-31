/**
 * @module for-angular/graph/components/graph-node-shared/graph-node-inspection-state.spec
 * @summary Contract coverage for the shared run-view projections of the node surfaces.
 * @description Proves the pure projections both the node inspection dock and the three-column
 * node view read: document traversal, loop body nodes and derived break payloads, node identity
 * meta, run-view state and empty reasons, status pill colour/icon/label, the inline-save patch
 * and the debug workflow inputs.
 */
import { describe, expect, it } from 'vitest';
import { FormControl, FormGroup } from '@angular/forms';
import { GraphVisualState, type GraphNodeInspectionPayload } from '@decaf-ts/as-graph/shared';
import type { Node } from 'ng-diagram';

import type { GraphNodeInstance, GraphWorkflowDocument } from '@decaf-ts/as-graph/shared';
import { normalizeWorkflowInputValues, type WorkflowInputFieldDefinition } from '../../workflow-inputs';
import type { GraphNodeEditResult } from '../graph-node-edit-modal/graph-node-edit-modal.component';
import type { GraphNodeStatusPillState } from '../graph-node-template/graph-node-status';
import {
  graphDocumentNodesDepthFirst,
  graphLoopBodyNodesOf,
  graphNestedBodyNodesOf,
  graphNestedBreakPayloadOf,
  graphNodeEmptyReasonOf,
  graphNodeInlineSavePatchOf,
  graphNodeMetaOf,
  graphNodeRunViewOf,
  graphNodeStatusBadgeColorOf,
  graphNodeStatusBadgeIconOf,
  graphNodeStatusPillViewOf,
  graphNodeWorkflowInputsForDebug,
} from './graph-node-inspection-state';

const node = (id: string, kind = 'core.utility.code', extra: Record<string, unknown> = {}): GraphNodeInstance =>
  ({ id, kind, parameters: {}, ...extra }) as unknown as GraphNodeInstance;

const doc = (nodes: GraphNodeInstance[]): GraphWorkflowDocument =>
  ({ id: 'wf', name: 'wf', inputs: [], outputs: [], nodes, edges: [] }) as unknown as GraphWorkflowDocument;

const payload = (nodeId: string, extra: Partial<GraphNodeInspectionPayload> = {}): GraphNodeInspectionPayload =>
  ({
    runId: 'run-1',
    workflowId: 'wf',
    nodeId,
    state: GraphVisualState.SUCCEEDED,
    inputs: { in: 1 },
    outputs: { out: 2 },
    ...extra,
  }) as GraphNodeInspectionPayload;

describe('graph-node-inspection-state', () => {
  describe('document traversal', () => {
    it('visits outer nodes before their nested loop bodies, depth first', () => {
      const inner = node('inner');
      const loop = node('loop', 'core.loop.for-each', { loop: { body: doc([inner]) } });
      const outer = node('outer');
      const visited: string[] = [];
      graphDocumentNodesDepthFirst(doc([outer, loop]), (member) => visited.push(member.id));
      expect(visited).toEqual(['outer', 'loop', 'inner']);
    });

    it('collects direct loop body nodes and flattens deeper loops depth first', () => {
      const deep = node('deep');
      const nestedLoop = node('nested-loop', 'core.loop.for-each', { loop: { body: doc([deep]) } });
      const member = node('member');
      const openLoop = node('loop', 'core.loop.for-each', { loop: { body: doc([member, nestedLoop]) } });
      expect(graphLoopBodyNodesOf(null)).toEqual([]);
      expect(graphLoopBodyNodesOf(node('plain'))).toEqual([]);
      expect(graphLoopBodyNodesOf(openLoop).map((entry) => entry.id)).toEqual(['member', 'nested-loop', 'deep']);
    });
  });

  describe('nested loop payloads', () => {
    const loopPayload = (outputs: Record<string, unknown>) =>
      payload('loop', { outputs }) as GraphNodeInspectionPayload;

    it('derives a break payload from the enclosing loop broken output', () => {
      const breakNode = node('brk', 'core.flow.break');
      expect(graphNestedBreakPayloadOf(node('x'), loopPayload({ broken: true }))).toBeNull();
      expect(graphNestedBreakPayloadOf(breakNode, null)).toBeNull();
      expect(graphNestedBreakPayloadOf(breakNode, loopPayload({ broken: false }))).toBeNull();
      expect(graphNestedBreakPayloadOf(breakNode, loopPayload({ broken: true, results: [1, 7] }))).toEqual({
        runId: 'run-1',
        workflowId: 'wf',
        nodeId: 'brk',
        state: GraphVisualState.SUCCEEDED,
        inputs: { value: 7 },
      });
      expect(graphNestedBreakPayloadOf(breakNode, loopPayload({ broken: true, completed: 'done' }))?.inputs).toEqual({
        value: 'done',
      });
      expect(graphNestedBreakPayloadOf(breakNode, loopPayload({ broken: true, computed: [] }))?.inputs).toEqual({
        value: undefined,
      });
    });

    it('maps body nodes onto direct, derived, break and nested states', () => {
      const direct = node('direct');
      const directPayload = payload('direct');
      const brk = node('brk', 'core.flow.break');
      const leaf = node('leaf');
      const views = graphNestedBodyNodesOf(
        [direct, brk, leaf],
        { direct: directPayload },
        loopPayload({ broken: true, results: [42] })
      );
      expect(views.map((entry) => [entry.node.id, entry.state, entry.derived, entry.payload !== null])).toEqual([
        ['direct', GraphVisualState.SUCCEEDED, false, true],
        ['brk', 'break', true, true],
        ['leaf', 'nested', false, false],
      ]);
      expect(views[1].payload?.inputs).toEqual({ value: 42 });
    });
  });

  describe('identity meta', () => {
    it('reads the canvas node data and falls back to the node id', () => {
      const canvas = {
        id: 'n1',
        data: { title: 'Log', sourceClass: 'LogNode', kind: 'core.flow.log', description: 'Writes a log' },
      } as unknown as Node;
      expect(graphNodeMetaOf(canvas, 'n1')).toEqual({
        title: 'Log',
        sourceClass: 'LogNode',
        kind: 'core.flow.log',
        description: 'Writes a log',
      });
      expect(graphNodeMetaOf(undefined, 'n2')).toEqual({
        title: 'n2',
        sourceClass: 'n2',
        kind: 'node',
        description: '',
      });
    });
  });

  describe('run view', () => {
    it('resolves each empty reason key and fallback', () => {
      expect(graphNodeEmptyReasonOf('pending')).toEqual({
        key: 'graph.editor.node.empty.pending',
        fallback: 'Fetching the run result…',
      });
      expect(graphNodeEmptyReasonOf('failed')).toEqual({
        key: 'graph.editor.node.empty.failed',
        fallback: 'The run result could not be fetched.',
      });
      expect(graphNodeEmptyReasonOf('idle').key).toBe('graph.editor.node.empty.idle');
      expect(graphNodeEmptyReasonOf('ready').key).toBe('graph.editor.node.empty.idle');
    });

    it('shows run panes when a payload landed or a fetch is not idle', () => {
      expect(graphNodeRunViewOf(null, 'idle')).toMatchObject({
        hasPayload: false,
        showRunPanes: false,
        runFailed: false,
        state: 'idle',
      });
      expect(graphNodeRunViewOf(null, 'pending')).toMatchObject({
        hasPayload: false,
        showRunPanes: true,
        runFailed: false,
        state: 'pending',
      });
      expect(graphNodeRunViewOf(null, 'ready')).toMatchObject({
        hasPayload: false,
        showRunPanes: true,
        state: 'succeeded',
      });
      expect(graphNodeRunViewOf(null, 'failed')).toMatchObject({
        hasPayload: false,
        showRunPanes: true,
        runFailed: true,
        state: 'failed',
      });
      const withPayload = graphNodeRunViewOf(payload('n1', { state: GraphVisualState.FAILED }), 'failed');
      expect(withPayload).toMatchObject({
        hasPayload: true,
        showRunPanes: true,
        runFailed: true,
        state: GraphVisualState.FAILED,
      });
      expect(graphNodeRunViewOf({ ...payload('n1'), state: undefined } as unknown as GraphNodeInspectionPayload, 'ready').state).toBe('');
    });

    it('derives the pill view with the localized label', () => {
      const resolve = (key: string, fallback: string): string => `${key}=${fallback}`;
      expect(graphNodeStatusPillViewOf('succeeded', false, resolve)).toEqual({
        state: 'success',
        label: 'graph.editor.node.status.success=Success',
      });
      expect(graphNodeStatusPillViewOf('', true, resolve).state).toBe('pinned');
      expect(graphNodeStatusPillViewOf('failed', false, resolve)).toEqual({
        state: 'error',
        label: 'graph.editor.node.status.error=Error',
      });
      expect(graphNodeStatusPillViewOf('running', false, resolve).state).toBe('running');
      expect(graphNodeStatusPillViewOf('skipped', false, resolve).state).toBe('skipped');
      expect(graphNodeStatusPillViewOf('blocked', false, resolve).state).toBe('idle');
    });

    it('maps every pill state to its badge colour and icon', () => {
      const colors: Record<GraphNodeStatusPillState, string> = {
        idle: 'light',
        running: 'info',
        success: 'success',
        error: 'error',
        skipped: 'light',
        pinned: 'primary',
      };
      const icons: Record<GraphNodeStatusPillState, string> = {
        idle: 'circle-dot',
        running: 'loader-2',
        success: 'check',
        error: 'x',
        skipped: 'minus',
        pinned: 'pin',
      };
      for (const state of Object.keys(colors) as GraphNodeStatusPillState[]) {
        expect(graphNodeStatusBadgeColorOf(state)).toBe(colors[state]);
        expect(graphNodeStatusBadgeIconOf(state)).toBe(icons[state]);
      }
    });
  });

  describe('document patches and debug inputs', () => {
    const result = (extra: Partial<GraphNodeEditResult> = {}): GraphNodeEditResult => ({
      nodeId: 'n1',
      inputBindings: { value: { mode: 'value', value: 1 } as never },
      outputBindings: { out: { mode: 'value', value: 2 } as never },
      parameters: { code: 'x' },
      ...extra,
    });

    it('patches only the fields the inline editor produced', () => {
      expect(graphNodeInlineSavePatchOf(result())).toEqual({
        inputBindings: { value: { mode: 'value', value: 1 } },
        parameters: { code: 'x' },
      });
      expect(graphNodeInlineSavePatchOf(result({ disabled: false, metadata: { note: 'n' } }))).toEqual({
        inputBindings: { value: { mode: 'value', value: 1 } },
        parameters: { code: 'x' },
        disabled: false,
        metadata: { note: 'n' },
      });
      expect(graphNodeInlineSavePatchOf(result({ metadata: {} }))).not.toHaveProperty('metadata');
    });

    const field = (overrides: Partial<WorkflowInputFieldDefinition> = {}): WorkflowInputFieldDefinition => ({
      property: 'name',
      path: 'name',
      controlName: 'name',
      label: 'Name',
      controlType: 'text',
      value: '',
      validators: [],
      required: false,
      ...overrides,
    });

    it('submits the bound workflow-input form when present', () => {
      const fields = [field({ valueType: 'number' })];
      const form = new FormGroup({ name: new FormControl('42') });
      const values = graphNodeWorkflowInputsForDebug(doc([]), form, fields);
      expect(values).toEqual(normalizeWorkflowInputValues(fields, form.getRawValue()));
      expect(values).toEqual({ name: 42 });
    });

    it('falls back to the document input defaults when no form is bound', () => {
      const document = {
        id: 'wf',
        name: 'wf',
        inputs: [
          { id: 'text', defaultValue: 'hello' },
          { id: 'bare' },
        ],
        outputs: [],
        nodes: [],
        edges: [],
      } as unknown as GraphWorkflowDocument;
      expect(graphNodeWorkflowInputsForDebug(document, null, [field()])).toEqual({ text: 'hello' });
      expect(graphNodeWorkflowInputsForDebug(document, new FormGroup({}), [])).toEqual({ text: 'hello' });
    });
  });
});
