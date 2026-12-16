import { GenuiSvgComponent } from '@decaf-ts/for-angular/gen-ui';

import stories, {
  DarkMode,
  Default,
  Empty,
  InvalidMarkup,
  Malformed,
  NoTitle,
  Sanitized,
} from './genui-svg.stories';

function argsOf(story: unknown): any {
  return ((story as { args?: any })?.args ?? {}) as any;
}

describe('genui-svg.stories — Storybook contract', () => {
  it('exposes the Gen UI/Svg meta and every story', () => {
    expect(stories.title).toBe('Components/Gen UI/Svg');
    expect(stories.component).toBe(GenuiSvgComponent);
    expect(Default).toBeDefined();
    expect(Sanitized).toBeDefined();
    expect(NoTitle).toBeDefined();
    expect(Empty).toBeDefined();
    expect(InvalidMarkup).toBeDefined();
    expect(Malformed).toBeDefined();
    expect(DarkMode).toBeDefined();
    expect(typeof (Default as any).play).toBe('function');
  });

  it('wires the default svg code, title and height args', () => {
    const metaArgs: any = stories.args ?? {};
    expect(metaArgs.code).toContain('<svg');
    expect(metaArgs.code).toContain('linearGradient');
    expect(metaArgs.title).toBe('Quarterly revenue');
    expect(metaArgs.height).toBe(220);
  });

  it('wires the sanitized and fallback states', () => {
    expect(argsOf(Sanitized).code).toContain('<script>');
    expect(typeof (Sanitized as any).play).toBe('function');
    expect(argsOf(NoTitle).title).toBeNull();
    expect(argsOf(NoTitle).height).toBe(160);
    expect(argsOf(Empty).code).toBe('');
    expect(argsOf(InvalidMarkup).code).toContain('<div>');
    expect(argsOf(Malformed).code).not.toContain('</svg>');
    expect(typeof (DarkMode as any).render).toBe('function');
  });
});
