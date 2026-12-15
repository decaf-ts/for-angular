import { GraphCanvas } from '@decaf-ts/for-angular/harness-ui';

import stories, {
  AutoSelected,
  Cycle,
  DarkMode,
  Default,
  Empty,
  Error as ErrorStory,
  Help,
  Keyboard,
  Loading,
  RootSubtree,
  Selection,
  SuppliedGraph,
  TallCanvas,
} from './harness-graph-canvas.stories';

function argsOf(story: unknown): any {
  return ((story as { args?: any })?.args ?? {}) as any;
}

describe('harness-graph-canvas.stories — Storybook contract', () => {
  it('exposes the Harness/Graph Canvas meta and every story', () => {
    expect(stories.title).toBe('Components/Harness/Graph Canvas');
    expect(stories.component).toBe(GraphCanvas);
    expect(Default).toBeDefined();
    expect(AutoSelected).toBeDefined();
    expect(SuppliedGraph).toBeDefined();
    expect(RootSubtree).toBeDefined();
    expect(TallCanvas).toBeDefined();
    expect(Selection).toBeDefined();
    expect(Keyboard).toBeDefined();
    expect(Help).toBeDefined();
    expect(Cycle).toBeDefined();
    expect(Loading).toBeDefined();
    expect(ErrorStory).toBeDefined();
    expect(Empty).toBeDefined();
    expect(DarkMode).toBeDefined();
  });

  it('wires the default args', () => {
    const metaArgs: any = stories.args ?? {};
    expect(metaArgs.projectId).toBe('project-ops');
    expect(metaArgs.rootTaskId).toBeNull();
    expect(metaArgs.graph).toBeNull();
    expect(metaArgs.height).toBe(420);
    expect(metaArgs.autoSelect).toBe(false);
  });

  it('wires the per-story args and interactions', () => {
    expect(argsOf(AutoSelected).autoSelect).toBe(true);
    expect(argsOf(SuppliedGraph).projectId).toBeNull();
    expect(argsOf(SuppliedGraph).graph.nodes).toHaveLength(6);
    expect(argsOf(RootSubtree).rootTaskId).toBe('task-ops-1');
    expect(argsOf(TallCanvas).height).toBe(560);
    expect(typeof (Selection as any).play).toBe('function');
    expect(typeof (Keyboard as any).play).toBe('function');
    expect(typeof (Help as any).play).toBe('function');
    expect((Cycle as any).decorators).toHaveLength(1);
    expect((Loading as any).decorators).toHaveLength(1);
    expect((ErrorStory as any).decorators).toHaveLength(1);
    expect((Empty as any).decorators).toHaveLength(1);
  });
});
