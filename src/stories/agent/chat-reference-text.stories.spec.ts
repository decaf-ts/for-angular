import { DcfChatReferenceTextComponent } from '@decaf-ts/for-angular/agent';

import stories, {
  DarkMode,
  Default,
  Empty,
  LongContent,
  PlainText,
  References,
} from './chat-reference-text.stories';

function argsOf(story: unknown): any {
  return ((story as { args?: any })?.args ?? {}) as any;
}

describe('chat-reference-text.stories — Storybook contract', () => {
  it('exposes the Agent/Chat Reference Text meta and every story', () => {
    expect(stories.title).toBe('Components/Agent/Chat Reference Text');
    expect(stories.component).toBe(DcfChatReferenceTextComponent);
    expect(Default).toBeDefined();
    expect(References).toBeDefined();
    expect(PlainText).toBeDefined();
    expect(LongContent).toBeDefined();
    expect(Empty).toBeDefined();
    expect(DarkMode).toBeDefined();
  });

  it('wires the default args', () => {
    const metaArgs: any = stories.args ?? {};
    expect(typeof metaArgs.text).toBe('string');
    expect(metaArgs.text).toContain('@src/index.ts');
    expect(metaArgs.className).toBe('');
    expect(metaArgs.uid).toBe('chat-reference-text-story');
    expect(metaArgs.locale).toBe('');
    expect(metaArgs.refreshing).toBe(false);
    expect(metaArgs.enableDarkMode).toBe(true);
  });

  it('wires the per-story args', () => {
    expect(argsOf(Default)).toEqual({});
    expect(argsOf(PlainText).text).toBe('No workspace references are mentioned in this message.');
    expect(argsOf(LongContent).text).toContain('@src/agent/components/dsw-settings-drawer/');
    expect(argsOf(LongContent).text).toContain('/summarize-component');
    expect(argsOf(Empty).text).toBe('');
  });
});
