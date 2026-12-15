import { GRAPH_WORKFLOW_TEMPLATES, GraphTemplatesGalleryComponent } from '@decaf-ts/for-angular/diagrams';

import stories, {
  Closed,
  CustomTemplates,
  DarkMode,
  Default,
  Dismissed,
  ImportRequested,
} from './graph-templates-gallery.stories';

function argsOf(story: unknown): any {
  return ((story as { args?: any })?.args ?? {}) as any;
}

describe('graph-templates-gallery.stories — Storybook contract', () => {
  it('exposes the Diagrams/Graph Templates Gallery meta and every story', () => {
    expect(stories.title).toBe('Components/Diagrams/Graph Templates Gallery');
    expect(stories.component).toBe(GraphTemplatesGalleryComponent);
    expect(Default).toBeDefined();
    expect(Closed).toBeDefined();
    expect(CustomTemplates).toBeDefined();
    expect(ImportRequested).toBeDefined();
    expect(Dismissed).toBeDefined();
    expect(DarkMode).toBeDefined();
  });

  it('wires the default args and output spies', () => {
    const metaArgs: any = stories.args ?? {};
    expect(metaArgs.open).toBe(true);
    expect(metaArgs.templates).toBe(GRAPH_WORKFLOW_TEMPLATES);
    expect(typeof metaArgs.templateSelected).toBe('function');
    expect(typeof metaArgs.importRequested).toBe('function');
    expect(typeof metaArgs.dismissed).toBe('function');
  });

  it('wires the per-story args and interactions', () => {
    expect(argsOf(Closed)).toEqual({ open: false });
    expect(argsOf(CustomTemplates).templates).toEqual(GRAPH_WORKFLOW_TEMPLATES.slice(0, 1));
    expect(typeof (Default as any).play).toBe('function');
    expect(typeof (ImportRequested as any).play).toBe('function');
    expect(typeof (Dismissed as any).play).toBe('function');
  });
});
