import { RunGraphMini } from '@decaf-ts/for-angular/harness-ui';

import stories, {
  CustomLabel,
  DarkMode,
  Default,
  Empty,
  Error as ErrorStory,
  Loading,
  RootSubtree,
  SuppliedGraph,
} from './harness-run-graph-mini.stories';

function argsOf(story: unknown): any {
  return ((story as { args?: any })?.args ?? {}) as any;
}

describe('harness-run-graph-mini.stories — Storybook contract', () => {
  it('exposes the Harness/Run Graph Mini meta and every story', () => {
    expect(stories.title).toBe('Components/Harness/Run Graph Mini');
    expect(stories.component).toBe(RunGraphMini);
    expect(Default).toBeDefined();
    expect(SuppliedGraph).toBeDefined();
    expect(RootSubtree).toBeDefined();
    expect(CustomLabel).toBeDefined();
    expect(Loading).toBeDefined();
    expect(ErrorStory).toBeDefined();
    expect(Empty).toBeDefined();
    expect(DarkMode).toBeDefined();
  });

  it('wires the default args', () => {
    const metaArgs: any = stories.args ?? {};
    expect(metaArgs.graph).toBeNull();
    expect(metaArgs.projectId).toBe('project-ops');
    expect(metaArgs.rootTaskId).toBeNull();
    expect(metaArgs.label).toBe('');
  });

  it('wires the per-story args', () => {
    expect(argsOf(SuppliedGraph).projectId).toBeNull();
    expect(argsOf(SuppliedGraph).graph.nodes).toHaveLength(6);
    expect(argsOf(RootSubtree).rootTaskId).toBe('task-ops-1');
    expect(argsOf(CustomLabel).label).toBe('Digest run graph');
    expect((Loading as any).decorators).toHaveLength(1);
    expect((ErrorStory as any).decorators).toHaveLength(1);
    expect((Empty as any).decorators).toHaveLength(1);
  });
});
