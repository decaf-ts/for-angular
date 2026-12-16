import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { HarnessRewindConfirmComponent } from '@decaf-ts/for-angular/harness-ui';

import stories, {
  Busy,
  CallerClasses,
  Closed,
  CustomText,
  DarkMode,
  Default,
  Error as ErrorStory,
  FocusAndKeyboard,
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
    expect(FocusAndKeyboard).toBeDefined();
    expect(CallerClasses).toBeDefined();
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
    expect(metaArgs.className).toBe('');
    expect(metaArgs.enableDarkMode).toBe(true);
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
    expect(argsOf(CallerClasses).className).toBe('border-primary-500');
  });

  it('covers the focus and keyboard contract through a play interaction', () => {
    const story = FocusAndKeyboard as { name?: string; play?: unknown; args?: any };
    expect(story.name).toBe('Focus and keyboard');
    expect(typeof story.play).toBe('function');
    expect(typeof story.args?.accept).toBe('function');
    expect(typeof story.args?.dismiss).toBe('function');

    const source = readFileSync(
      join(process.cwd(), 'src/stories/harness-ui/harness-rewind-confirm.stories.ts'),
      'utf8'
    );
    expect(source).toContain('data-testid="rewind-confirm-cancel"');
    expect(source).toContain('data-testid="rewind-confirm-accept"');
    expect(source).toContain('document.activeElement');
    expect(source).toContain('userEvent.tab');
    expect(source).toContain('{Enter}');
    expect(source).toContain('{Escape}');
  });
});
