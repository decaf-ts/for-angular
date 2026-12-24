import { TerminalSurfaceComponent } from '@decaf-ts/for-angular/terminal';

import stories, {
  Approval,
  DarkMode,
  Default,
  Empty,
  MultiAndSecret,
  Question,
  QueueSelection,
} from './terminal.stories';

function argsOf(story: unknown): any {
  return ((story as { args?: any })?.args ?? {}) as any;
}

describe('terminal.stories — Storybook contract', () => {
  it('exposes the Terminal/Surface meta and every story', () => {
    expect(stories.title).toBe('Libraries/Terminal/Surface');
    expect(stories.component).toBe(TerminalSurfaceComponent);
    expect(Default).toBeDefined();
    expect(Question).toBeDefined();
    expect(MultiAndSecret).toBeDefined();
    expect(Approval).toBeDefined();
    expect(QueueSelection).toBeDefined();
    expect(Empty).toBeDefined();
    expect(DarkMode).toBeDefined();
  });

  it('wires the default args and output spies', () => {
    const metaArgs: any = stories.args ?? {};
    expect(metaArgs.interactions[0].id).toBe('i-1');
    expect(metaArgs.title).toBe('');
    expect(metaArgs.disabled).toBe(false);
    expect(metaArgs.activeId).toBeNull();
    expect(typeof metaArgs.selectEvent).toBe('function');
    expect(typeof metaArgs.answerEvent).toBe('function');
    expect(typeof metaArgs.cancelEvent).toBe('function');
  });

  it('wires the per-story args and interactions', () => {
    expect(argsOf(Question).interactions[0].id).toBe('i-1');
    expect(argsOf(MultiAndSecret).interactions[0].id).toBe('i-2');
    expect(argsOf(Approval).interactions[0].kind).toBe('approval');
    expect(argsOf(QueueSelection).interactions).toHaveLength(2);
    expect(argsOf(QueueSelection).activeId).toBe('i-1');
    expect(argsOf(Empty).interactions).toEqual([]);
    expect(typeof (Default as any).play).toBe('function');
    expect((DarkMode as any).decorators).toHaveLength(1);
  });
});
