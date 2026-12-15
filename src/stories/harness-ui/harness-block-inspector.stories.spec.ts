import { HarnessBlockInspector } from '@decaf-ts/for-angular/harness-ui';

import stories, {
  AgentBlock,
  BlockKinds,
  BranchBlock,
  CommandBlock,
  DarkMode,
  Default,
  Empty,
  HumanBlock,
  NotifyBlock,
} from './harness-block-inspector.stories';

function argsOf(story: unknown): any {
  return ((story as { args?: any })?.args ?? {}) as any;
}

describe('harness-block-inspector.stories — Storybook contract', () => {
  it('exposes the Harness/Block Inspector meta and every story', () => {
    expect(stories.title).toBe('Components/Harness/Block Inspector');
    expect(stories.component).toBe(HarnessBlockInspector);
    expect(Default).toBeDefined();
    expect(Empty).toBeDefined();
    expect(AgentBlock).toBeDefined();
    expect(CommandBlock).toBeDefined();
    expect(BranchBlock).toBeDefined();
    expect(HumanBlock).toBeDefined();
    expect(NotifyBlock).toBeDefined();
    expect(BlockKinds).toBeDefined();
    expect(DarkMode).toBeDefined();
  });

  it('wires the default args', () => {
    const metaArgs: any = stories.args ?? {};
    expect(metaArgs.block.id).toBe('llm-summarise');
    expect(metaArgs.block.kind).toBe('llm');
    expect(metaArgs.agents).toHaveLength(2);
    expect(typeof metaArgs.change).toBe('function');
    expect(typeof metaArgs.remove).toBe('function');
  });

  it('wires the per-story args', () => {
    expect(argsOf(Empty).block).toBeUndefined();
    expect(argsOf(AgentBlock).block.kind).toBe('agent');
    expect(argsOf(AgentBlock).block.agentId).toBe('agent-2');
    expect(argsOf(CommandBlock).block.kind).toBe('command');
    expect(argsOf(BranchBlock).block.kind).toBe('branch');
    expect(argsOf(HumanBlock).block.kind).toBe('human');
    expect(argsOf(NotifyBlock).block.kind).toBe('notify');
    expect(typeof (BlockKinds as any).render).toBe('function');
  });
});
