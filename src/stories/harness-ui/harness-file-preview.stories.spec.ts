import { HarnessFilePreviewComponent } from '@decaf-ts/for-angular/harness-ui';

import stories, {
  CallerClasses,
  Code,
  DarkMode,
  Default,
  Empty,
  Image,
  ImageLoading,
  LongContent,
  Markdown,
  SafeLinks,
  Text,
} from './harness-file-preview.stories';

function argsOf(story: unknown): any {
  return ((story as { args?: any })?.args ?? {}) as any;
}

describe('harness-file-preview.stories — Storybook contract', () => {
  it('exposes the Harness/File Preview meta and every story', () => {
    expect(stories.title).toBe('Components/Harness/File Preview');
    expect(stories.component).toBe(HarnessFilePreviewComponent);
    expect(Default).toBeDefined();
    expect(Markdown).toBeDefined();
    expect(Image).toBeDefined();
    expect(ImageLoading).toBeDefined();
    expect(Text).toBeDefined();
    expect(Code).toBeDefined();
    expect(SafeLinks).toBeDefined();
    expect(Empty).toBeDefined();
    expect(LongContent).toBeDefined();
    expect(CallerClasses).toBeDefined();
    expect(DarkMode).toBeDefined();
  });

  it('wires the default args', () => {
    const metaArgs: any = stories.args ?? {};
    expect(metaArgs.path).toBe('README.md');
    expect(metaArgs.kind).toBe('markdown');
    expect(typeof metaArgs.text).toBe('string');
    expect(metaArgs.text).toContain('Workspace notes');
    expect(metaArgs.imageUrl).toBeNull();
    expect(metaArgs.className).toBe('');
    expect(metaArgs.enableDarkMode).toBe(true);
  });

  it('wires the per-story args', () => {
    expect(argsOf(Markdown).kind).toBe('markdown');
    expect(argsOf(Image).kind).toBe('image');
    expect(argsOf(Image).imageUrl).toBe('/assets/images/favicon.png');
    expect(argsOf(ImageLoading).imageUrl).toBeNull();
    expect(argsOf(Text).kind).toBe('text');
    expect(argsOf(Code).kind).toBe('code');
    expect(argsOf(SafeLinks).text).toContain('/assets/README.md');
    expect(argsOf(SafeLinks).text).toContain('javascript:alert(1)');
    expect(argsOf(Empty).text).toBe('');
    expect(argsOf(LongContent).text.split('\n').length).toBeGreaterThan(40);
    expect(argsOf(CallerClasses).className).toBe('max-w-xl');
  });
});
