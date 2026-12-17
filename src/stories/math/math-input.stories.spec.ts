import { DcfMathInputComponent } from '@decaf-ts/for-angular/math';

import stories, {
  CallerClasses,
  DarkMode,
  Default,
  Disabled,
  Empty,
  Sizes,
  States,
} from './math-input.stories';

function argsOf(story: unknown): Record<string, unknown> {
  return ((story as { args?: Record<string, unknown> })?.args ?? {}) as Record<string, unknown>;
}

describe('math-input.stories — Storybook contract', () => {
  it('exposes the Libraries/Math/Math Input meta and every story', () => {
    expect(stories.title).toBe('Libraries/Math/Math Input');
    expect(stories.component).toBe(DcfMathInputComponent);
    expect(Default).toBeDefined();
    expect(Empty).toBeDefined();
    expect(Disabled).toBeDefined();
    expect(Sizes).toBeDefined();
    expect(States).toBeDefined();
    expect(CallerClasses).toBeDefined();
    expect(DarkMode).toBeDefined();
  });

  it('wires the default args and the valueChange spy', () => {
    const metaArgs = (stories.args ?? {}) as Record<string, unknown>;
    expect(metaArgs['value']).toBe('\\frac{1}{2} x^{2}');
    expect(metaArgs['placeholder']).toBe('Type a formula');
    expect(metaArgs['disabled']).toBe(false);
    expect(typeof metaArgs['valueChange']).toBe('function');
  });

  it('wires the per-story args, the dark decorator and the galleries', () => {
    expect(argsOf(Empty)).toEqual({ value: '' });
    expect(argsOf(Disabled)).toEqual({ disabled: true });
    expect(String(argsOf(CallerClasses)['className'])).toContain('max-w-md');
    expect(typeof (Sizes as { render?: unknown }).render).toBe('function');
    expect(typeof (States as { render?: unknown }).render).toBe('function');
    expect((DarkMode as { decorators?: unknown[] }).decorators).toHaveLength(1);
  });
});
