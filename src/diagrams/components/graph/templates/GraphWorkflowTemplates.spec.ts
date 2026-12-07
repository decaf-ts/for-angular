/**
 * @module for-angular/graph/templates/GraphWorkflowTemplates.spec
 * @summary SAA-2889 (P4-09 / SAA-2862) — start-from-template gallery documents (UI6).
 * @description Proves the built-in starter gallery contract:
 *
 * - every `GRAPH_WORKFLOW_TEMPLATES` document passes the canonical validation gate;
 * - the gallery exposes the three onboarding starters (blank / manual-log /
 *   schedule-code-log) and resolves them by stable id;
 * - `graphTemplateDocument` returns a deep clone (mutating it never mutates the
 *   template library) and honours `{id,name}` overrides.
 */
import { assertGraphWorkflowDocumentValid } from '@decaf-ts/as-graph/shared';

import {
  GRAPH_WORKFLOW_TEMPLATES,
  findGraphWorkflowTemplate,
  graphTemplateDocument,
} from './GraphWorkflowTemplates';

describe('GraphWorkflowTemplates (UI6)', () => {
  it('ships the three required starter templates with stable ids', () => {
    expect(GRAPH_WORKFLOW_TEMPLATES.map((template) => template.id)).toEqual([
      'blank',
      'manual-log',
      'schedule-code-log',
    ]);
  });

  it.each(GRAPH_WORKFLOW_TEMPLATES.map((template) => [template.id, template] as const))(
    'template "%s" has a canonical document that passes validation',
    (_id, template) => {
      expect(() => assertGraphWorkflowDocumentValid(template.document)).not.toThrow();
    }
  );

  it('finds a template by id and returns undefined for an unknown id', () => {
    expect(findGraphWorkflowTemplate('manual-log')?.id).toBe('manual-log');
    expect(findGraphWorkflowTemplate('does-not-exist')).toBeUndefined();
  });

  it('returns a deep clone so mutating the clone never mutates the template', () => {
    const template = findGraphWorkflowTemplate('schedule-code-log')!;
    const clone = graphTemplateDocument(template);

    expect(clone).not.toBe(template.document);
    expect(clone.nodes).not.toBe(template.document.nodes);
    expect(clone.edges).not.toBe(template.document.edges);

    clone.nodes[0].label = 'mutated label';
    clone.edges.length = 0;
    clone.metadata!['title'] = 'mutated title';

    expect(template.document.nodes[0].label).toBe('Schedule trigger');
    expect(template.document.edges).toHaveLength(2);
    expect(template.document.metadata!['title']).toBe('Schedule → Code → Log');
    expect(() => assertGraphWorkflowDocumentValid(template.document)).not.toThrow();
  });

  it('defaults the clone to the template identity and honours {id,name} overrides', () => {
    const template = findGraphWorkflowTemplate('manual-log')!;

    const byDefault = graphTemplateDocument(template);
    expect(byDefault.id).toBe(template.document.id);
    expect(byDefault.name).toBe(template.name);
    expect(byDefault.nodes).toEqual(template.document.nodes);

    const overridden = graphTemplateDocument(template, { id: 'workflow-123', name: 'My copy' });
    expect(overridden.id).toBe('workflow-123');
    expect(overridden.name).toBe('My copy');
    expect(overridden.nodes).toEqual(template.document.nodes);
    expect(() => assertGraphWorkflowDocumentValid(overridden)).not.toThrow();
  });
});
