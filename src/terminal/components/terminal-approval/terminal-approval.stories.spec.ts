import { TerminalApprovalComponent } from '@decaf-ts/for-angular/terminal';

import stories, {
  DarkMode,
  Default,
  Disabled,
  LongContent,
  NoArguments,
  OperationChoices,
  WithoutAlways,
} from './terminal-approval.stories';

function argsOf(story: unknown): any {
  return ((story as { args?: any })?.args ?? {}) as any;
}

describe('terminal-approval.stories — Storybook contract', () => {
  it('exposes the Terminal/Approval meta and every story', () => {
    expect(stories.title).toBe('Libraries/Terminal/Approval');
    expect(stories.component).toBe(TerminalApprovalComponent);
    expect(Default).toBeDefined();
    expect(NoArguments).toBeDefined();
    expect(OperationChoices).toBeDefined();
    expect(WithoutAlways).toBeDefined();
    expect(Disabled).toBeDefined();
    expect(LongContent).toBeDefined();
    expect(DarkMode).toBeDefined();
  });

  it('wires the default args and output spies', () => {
    const metaArgs: any = stories.args ?? {};
    expect(metaArgs.payload.toolName).toBe('shell.exec');
    expect(metaArgs.reason).toBeNull();
    expect(metaArgs.disabled).toBe(false);
    expect(typeof metaArgs.decideEvent).toBe('function');
    expect(typeof metaArgs.cancelEvent).toBe('function');
  });

  it('wires the per-story args and interactions', () => {
    expect(argsOf(NoArguments).payload).toEqual({ toolName: 'shell.exec' });
    expect(argsOf(OperationChoices).payload.choices).toHaveLength(4);
    expect(argsOf(OperationChoices).payload.defaultChoice).toBe('plan');
    expect(argsOf(WithoutAlways).payload.disableAlways).toBe(true);
    expect(argsOf(Disabled)).toEqual({ disabled: true });
    expect(argsOf(LongContent).payload.arguments.files).toHaveLength(2);
    expect(typeof (Default as any).play).toBe('function');
    expect((DarkMode as any).decorators).toHaveLength(1);
  });
});
