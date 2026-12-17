import { DcfCodeEditorComponent } from '@decaf-ts/for-angular/code-editor';

import stories, {
  CallerClasses,
  CodeWithSyntaxError,
  CustomHeight,
  DarkMode,
  Default,
  Empty,
  Formula,
} from './code-editor.stories';

function argsOf(story: unknown): Record<string, unknown> {
  return ((story as { args?: Record<string, unknown> })?.args ?? {}) as Record<string, unknown>;
}

describe('code-editor.stories — Storybook contract', () => {
  it('exposes the Libraries/Code Editor meta and every story', () => {
    expect(stories.title).toBe('Libraries/Code Editor');
    expect(stories.component).toBe(DcfCodeEditorComponent);
    expect(Default).toBeDefined();
    expect(CodeWithSyntaxError).toBeDefined();
    expect(Formula).toBeDefined();
    expect(Empty).toBeDefined();
    expect(CallerClasses).toBeDefined();
    expect(CustomHeight).toBeDefined();
    expect(DarkMode).toBeDefined();
  });

  it('wires the default args and the codeChange spy', () => {
    const metaArgs = (stories.args ?? {}) as Record<string, unknown>;
    expect(metaArgs['mode']).toBe('code');
    expect(String(metaArgs['code'])).toContain('return value * 2;');
    expect(metaArgs['enableDarkMode']).toBe(true);
    expect(typeof metaArgs['codeChange']).toBe('function');
  });

  it('wires the per-story args, the dark decorator and the default play', () => {
    expect(argsOf(CodeWithSyntaxError)).toEqual({
      mode: 'code',
      placeholder: 'return ...',
      code: 'return $input.value * ;',
    });
    expect(argsOf(Formula)['mode']).toBe('formula');
    expect(argsOf(Empty)['code']).toBe('');
    expect(String(argsOf(CallerClasses)['className'])).toContain('max-w-md');
    expect(argsOf(CustomHeight)).toEqual({ height: '240px', minHeight: '120px' });
    expect((DarkMode as { decorators?: unknown[] }).decorators).toHaveLength(1);
    expect(typeof (Default as { play?: unknown }).play).toBe('function');
  });
});
