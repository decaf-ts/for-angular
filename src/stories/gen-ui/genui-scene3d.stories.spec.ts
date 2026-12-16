import { GenuiScene3dComponent } from '@decaf-ts/for-angular/gen-ui';

import stories, {
  DarkMode,
  Default,
  Dispose,
  Error as ErrorStory,
  MinimalScene,
} from './genui-scene3d.stories';

function argsOf(story: unknown): any {
  return ((story as { args?: any })?.args ?? {}) as any;
}

describe('genui-scene3d.stories — Storybook contract', () => {
  it('exposes the Gen UI/Scene 3D meta and every story', () => {
    expect(stories.title).toBe('Components/Gen UI/Scene 3D');
    expect(stories.component).toBe(GenuiScene3dComponent);
    expect(Default).toBeDefined();
    expect(MinimalScene).toBeDefined();
    expect(ErrorStory).toBeDefined();
    expect(Dispose).toBeDefined();
    expect(DarkMode).toBeDefined();
    expect(typeof (Default as any).play).toBe('function');
  });

  it('wires the default scene node args', () => {
    const metaArgs: any = stories.args ?? {};
    expect(metaArgs.node.type).toBe('scene3d');
    expect(metaArgs.node.title).toBe('Primitive showcase');
    expect(metaArgs.node.background).toBe('#eef2ff');
    expect(metaArgs.node.ambient).toBe(0.7);
    expect(metaArgs.node.meshes.map((mesh: { shape: string }) => mesh.shape)).toEqual([
      'box',
      'sphere',
      'cone',
      'cylinder',
      'torus',
    ]);
  });

  it('wires the minimal scene and the error, dispose and dark states', () => {
    expect(argsOf(MinimalScene).node.meshes).toHaveLength(2);
    expect(argsOf(MinimalScene).node.title).toBeUndefined();
    expect((ErrorStory as any).decorators).toHaveLength(1);
    expect(typeof (Dispose as any).render).toBe('function');
    expect(typeof (Dispose as any).play).toBe('function');
    expect(typeof (DarkMode as any).render).toBe('function');
  });
});
