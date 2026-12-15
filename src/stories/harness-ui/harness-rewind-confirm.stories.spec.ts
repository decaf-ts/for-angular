import { HarnessRewindConfirmComponent } from '@decaf-ts/for-angular/harness-ui';

import stories, {
  Busy,
  Closed,
  CustomText,
  DarkMode,
  Default,
  Error as ErrorStory,
  NoPreview,
  Running,
} from './harness-rewind-confirm.stories';

function argsOf(story: unknown): any {
  return ((story as { args?: any })?.args ?? {}) as any;
}

describe('harness-rewind-confirm.stories — Storybook contract', () => {
  it('exposes the Harness/Rewind Confirm meta and every story', () => {
    expect(stories.title).toBe('Components/Harness/Rewind Confirm');
    expect(stories.component).toBe(HarnessRewindConfirmComponent);
    expect(Default).toBeDefined();
    expect(Running).toBeDefined();
    expect(Busy).toBeDefined();
    expect(ErrorStory).toBeDefined();
    expect(NoPreview).toBeDefined();
    expect(Closed).toBeDefined();
    expect(CustomText).toBeDefined();
    expect(DarkMode).toBeDefined();
  });

  it('wires the default args', () => {
    const metaArgs: any = stories.args ?? {};
    expect(metaArgs.open).toBe(true);
    expect(metaArgs.busy).toBe(false);
    expect(metaArgs.running).toBe(false);
    expect(metaArgs.error).toBeNull();
    expect(metaArgs.messagePreview).toBe('Please revert the last migration and retry with the safe defaults.');
    expect(typeof metaArgs.accept).toBe('function');
    expect(typeof metaArgs.dismiss).toBe('function');
  });

  it('wires the per-story args', () => {
    expect(argsOf(Running).running).toBe(true);
    expect(argsOf(Busy).busy).toBe(true);
    expect(argsOf(ErrorStory).error).toBe('The server could not archive the source session.');
    expect(argsOf(NoPreview).messagePreview).toBe('');
    expect(argsOf(Closed).open).toBe(false);
    expect(argsOf(CustomText).titleFallback).toBe('Discard this draft?');
    expect(argsOf(CustomText).confirmFallback).toBe('Discard');
  });
});
