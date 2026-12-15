import { GenuiFenceComponent } from '@decaf-ts/for-angular/gen-ui';

import stories, {
  DarkMode,
  Default,
  MultipleFences,
  PanelRouted,
  PlainText,
  Unresolved,
} from './genui-fence.stories';

function argsOf(story: unknown): any {
  return ((story as { args?: any })?.args ?? {}) as any;
}

describe('genui-fence.stories — Storybook contract', () => {
  it('exposes the Gen UI/Fence meta and every story', () => {
    expect(stories.title).toBe('Components/Gen UI/Fence');
    expect(stories.component).toBe(GenuiFenceComponent);
    expect(Default).toBeDefined();
    expect(PlainText).toBeDefined();
    expect(MultipleFences).toBeDefined();
    expect(PanelRouted).toBeDefined();
    expect(Unresolved).toBeDefined();
    expect(DarkMode).toBeDefined();
  });

  it('wires the default text, context and outputs', () => {
    const metaArgs: any = stories.args ?? {};
    expect(metaArgs.text).toContain('```dsh-ui');
    expect(metaArgs.text).toContain('Release checklist');
    expect(metaArgs.context).toEqual({ sessionId: 'fence-story', blockId: 'block-1', specId: 'spec-1' });
    expect(typeof metaArgs.action).toBe('function');
    expect(typeof metaArgs.openLink).toBe('function');
    expect(typeof (Default as any).play).toBe('function');
  });

  it('wires the plain, multiple, panel and unresolved splitting states', () => {
    expect(argsOf(PlainText).text).not.toContain('dsh-ui');
    expect(argsOf(PlainText).text).toContain('```json');
    expect(argsOf(MultipleFences).text.match(/```dsh-ui/g)).toHaveLength(2);
    expect(argsOf(PanelRouted).text).toContain('"panel":true');
    expect(typeof (PanelRouted as any).play).toBe('function');
    expect(argsOf(Unresolved).text).toContain('not json');
    expect(typeof (Unresolved as any).play).toBe('function');
    expect(typeof (DarkMode as any).render).toBe('function');
  });
});
