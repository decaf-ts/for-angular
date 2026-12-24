import { TerminalEmulatorComponent } from '@decaf-ts/for-angular/terminal';

import stories, { CustomLimits, DarkMode, Default, ReadOnly, StreamedOutput } from './terminal-emulator.stories';

function argsOf(story: unknown): any {
  return ((story as { args?: any })?.args ?? {}) as any;
}

describe('terminal-emulator.stories — Storybook contract', () => {
  it('exposes the Terminal/Emulator meta and every story', () => {
    expect(stories.title).toBe('Libraries/Terminal/Emulator');
    expect(stories.component).toBe(TerminalEmulatorComponent);
    expect(Default).toBeDefined();
    expect(ReadOnly).toBeDefined();
    expect(CustomLimits).toBeDefined();
    expect(StreamedOutput).toBeDefined();
    expect(DarkMode).toBeDefined();
  });

  it('wires the default args and output spies', () => {
    const metaArgs: any = stories.args ?? {};
    expect(metaArgs.writable).toBe(true);
    expect(metaArgs.scrollback).toBe(1000);
    expect(metaArgs.maxCols).toBeUndefined();
    expect(metaArgs.maxRows).toBeUndefined();
    expect(metaArgs.ariaLabel).toBe('');
    expect(metaArgs.fontFamily).toBe('');
    expect(metaArgs.fontSize).toBeUndefined();
    expect(metaArgs.enableDarkMode).toBe(true);
    expect(typeof metaArgs.dataEvent).toBe('function');
    expect(typeof metaArgs.resizeEvent).toBe('function');
  });

  it('wires the per-story args', () => {
    expect(argsOf(ReadOnly).writable).toBe(false);
    expect(argsOf(CustomLimits).scrollback).toBe(200);
    expect(argsOf(CustomLimits).maxCols).toBe(80);
    expect(argsOf(CustomLimits).maxRows).toBe(20);
    expect(argsOf(CustomLimits).ariaLabel).toBe('Build shell');
    expect(argsOf(CustomLimits).fontSize).toBe(15);
    expect(argsOf(StreamedOutput).ariaLabel).toBe('Build shell');
    expect(typeof (Default as any).play).toBe('function');
    expect(typeof (StreamedOutput as any).play).toBe('function');
    expect((DarkMode as any).decorators).toHaveLength(1);
  });
});
