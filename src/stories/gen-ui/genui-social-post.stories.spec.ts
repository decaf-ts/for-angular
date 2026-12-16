import { GenuiBlockState, GenuiSocialPostComponent } from '@decaf-ts/for-angular/gen-ui';

import stories, {
  DarkMode,
  Default,
  LinkedIn,
  Single,
} from './genui-social-post.stories';

function argsOf(story: unknown): any {
  return ((story as { args?: any })?.args ?? {}) as any;
}

describe('genui-social-post.stories — Storybook contract', () => {
  it('exposes the Gen UI/Social Post meta and every story', () => {
    expect(stories.title).toBe('Components/Gen UI/Social Post');
    expect(stories.component).toBe(GenuiSocialPostComponent);
    expect(Default).toBeDefined();
    expect(Single).toBeDefined();
    expect(LinkedIn).toBeDefined();
    expect(DarkMode).toBeDefined();
  });

  it('wires the X thread node and the shared block state args', () => {
    const metaArgs: any = stories.args ?? {};
    expect(metaArgs.node.type).toBe('x-post');
    expect(metaArgs.node.posts).toHaveLength(3);
    expect(metaArgs.node.posts[2].quote.text).toBe('The original post.');
    expect(metaArgs.state).toBeInstanceOf(GenuiBlockState);
    expect(typeof (Default as any).play).toBe('function');
  });

  it('wires the single X post, the LinkedIn fold play and the dark renderer', () => {
    expect(argsOf(Single).node.type).toBe('x-post');
    expect(argsOf(Single).node.posts).toHaveLength(1);
    expect(argsOf(LinkedIn).node.type).toBe('linkedin-post');
    expect(argsOf(LinkedIn).node.device).toBe('desktop');
    expect(typeof (LinkedIn as any).play).toBe('function');
    expect(typeof (DarkMode as any).render).toBe('function');
  });
});
