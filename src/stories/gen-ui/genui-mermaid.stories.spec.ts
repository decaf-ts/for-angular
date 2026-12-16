import { GenuiMermaidComponent } from '@decaf-ts/for-angular/gen-ui';

import stories, {
  DarkMode,
  Default,
  Failure,
  Loading,
  UnsupportedKind,
} from './genui-mermaid.stories';

function argsOf(story: unknown): any {
  return ((story as { args?: any })?.args ?? {}) as any;
}

describe('genui-mermaid.stories — Storybook contract', () => {
  it('exposes the Gen UI/Mermaid meta and every story', () => {
    expect(stories.title).toBe('Components/Gen UI/Mermaid');
    expect(stories.component).toBe(GenuiMermaidComponent);
    expect(Default).toBeDefined();
    expect(Loading).toBeDefined();
    expect(UnsupportedKind).toBeDefined();
    expect(Failure).toBeDefined();
    expect(DarkMode).toBeDefined();
  });

  it('wires the default mermaid source args', () => {
    const metaArgs: any = stories.args ?? {};
    expect(typeof metaArgs.code).toBe('string');
    expect(metaArgs.code).toContain('flowchart LR');
    expect(metaArgs.code).toContain('Composer');
  });

  it('wires the per-story variant args and engine providers', () => {
    expect(argsOf(UnsupportedKind).code).toContain('unknownKind');
    expect((Loading as any).decorators).toHaveLength(1);
    expect((Failure as any).decorators).toHaveLength(1);
    expect(typeof (Default as any).play).toBe('function');
    expect(typeof (DarkMode as any).render).toBe('function');
  });
});
