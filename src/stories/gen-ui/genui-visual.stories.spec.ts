import { GENUI_LIMITS, GenuiVisualComponent } from '@decaf-ts/for-angular/gen-ui';

import stories, {
  DarkMode,
  Default,
  InvalidBlank,
  InvalidType,
  NoTitle,
  Oversized,
  ReportedError,
} from './genui-visual.stories';

function argsOf(story: unknown): any {
  return ((story as { args?: any })?.args ?? {}) as any;
}

describe('genui-visual.stories — Storybook contract', () => {
  it('exposes the Gen UI/Visual meta and every story', () => {
    expect(stories.title).toBe('Components/Gen UI/Visual');
    expect(stories.component).toBe(GenuiVisualComponent);
    expect(Default).toBeDefined();
    expect(NoTitle).toBeDefined();
    expect(InvalidBlank).toBeDefined();
    expect(InvalidType).toBeDefined();
    expect(Oversized).toBeDefined();
    expect(ReportedError).toBeDefined();
    expect(DarkMode).toBeDefined();
  });

  it('wires the default visual document args', () => {
    const metaArgs: any = stories.args ?? {};
    expect(metaArgs.html).toContain('Deployment summary');
    expect(metaArgs.title).toBe('Deployment card');
    expect(typeof (Default as any).play).toBe('function');
  });

  it('wires the title-less, invalid and relayed-error states', () => {
    expect(argsOf(NoTitle).title).toBeNull();
    expect(argsOf(NoTitle).html).toContain('Status: all green');
    expect(argsOf(InvalidBlank).html.trim()).toBe('');
    expect(argsOf(InvalidType).html).toBe(42);
    expect(argsOf(Oversized).html.length).toBe(GENUI_LIMITS.maxCode + 1);
    expect(typeof (ReportedError as any).play).toBe('function');
    expect(typeof (DarkMode as any).render).toBe('function');
  });
});
