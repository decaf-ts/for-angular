import { TerminalQuestionComponent } from '@decaf-ts/for-angular/terminal';

import stories, {
  DarkMode,
  Default,
  Disabled,
  FreeText,
  LongContent,
  MultiSelect,
  Secret,
} from './terminal-question.stories';

function argsOf(story: unknown): any {
  return ((story as { args?: any })?.args ?? {}) as any;
}

describe('terminal-question.stories — Storybook contract', () => {
  it('exposes the Terminal/Question meta and every story', () => {
    expect(stories.title).toBe('Libraries/Terminal/Question');
    expect(stories.component).toBe(TerminalQuestionComponent);
    expect(Default).toBeDefined();
    expect(MultiSelect).toBeDefined();
    expect(LongContent).toBeDefined();
    expect(FreeText).toBeDefined();
    expect(Secret).toBeDefined();
    expect(Disabled).toBeDefined();
    expect(DarkMode).toBeDefined();
  });

  it('wires the default args and output spies', () => {
    const metaArgs: any = stories.args ?? {};
    expect(metaArgs.questions[0].options).toHaveLength(2);
    expect(metaArgs.disabled).toBe(false);
    expect(typeof metaArgs.answeredEvent).toBe('function');
    expect(typeof metaArgs.cancelEvent).toBe('function');
  });

  it('wires the per-story args and interactions', () => {
    expect(argsOf(MultiSelect).questions[0].multiSelect).toBe(true);
    expect(argsOf(FreeText).questions[0].options).toBeUndefined();
    expect(argsOf(Secret).questions[0].secret).toBe(true);
    expect(argsOf(Disabled)).toEqual({ disabled: true });
    expect(typeof (Default as any).play).toBe('function');
    expect((DarkMode as any).decorators).toHaveLength(1);
  });
});
