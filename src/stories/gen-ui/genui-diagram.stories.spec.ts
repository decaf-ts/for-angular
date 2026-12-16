import { GenuiDiagramComponent } from '@decaf-ts/for-angular/gen-ui';

import stories, {
  DarkMode,
  Default,
  Empty,
  LongLabels,
  NodeTypes,
  Variants,
} from './genui-diagram.stories';

function argsOf(story: unknown): any {
  return ((story as { args?: any })?.args ?? {}) as any;
}

describe('genui-diagram.stories — Storybook contract', () => {
  it('exposes the Gen UI/Diagram meta and every story', () => {
    expect(stories.title).toBe('Components/Gen UI/Diagram');
    expect(stories.component).toBe(GenuiDiagramComponent);
    expect(Default).toBeDefined();
    expect(Empty).toBeDefined();
    expect(Variants).toBeDefined();
    expect(NodeTypes).toBeDefined();
    expect(LongLabels).toBeDefined();
    expect(DarkMode).toBeDefined();
  });

  it('wires the default node args', () => {
    const metaArgs: any = stories.args ?? {};
    expect(metaArgs.node.type).toBe('diagram');
    expect(metaArgs.node.title).toBe('Release pipeline');
    expect(metaArgs.node.nodes).toHaveLength(7);
    expect(metaArgs.node.edges).toHaveLength(5);
    expect(metaArgs.node.zones).toHaveLength(1);
  });

  it('wires the per-story args and gallery renderers', () => {
    expect(argsOf(Empty).node.type).toBe('diagram');
    expect(argsOf(Empty).node.nodes).toEqual([]);
    expect(argsOf(NodeTypes).node.nodes.map((node: { type: string }) => node.type)).toEqual([
      'focal',
      'backend',
      'store',
      'external',
      'input',
      'optional',
      'security',
    ]);
    expect(argsOf(LongLabels).node.title).toBe('Long labels and bilingual text');
    expect(typeof (Default as any).play).toBe('function');
    expect(typeof (Variants as any).render).toBe('function');
    expect(typeof (DarkMode as any).render).toBe('function');
  });
});
