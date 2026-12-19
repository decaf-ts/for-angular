import { AtFilePickerComponent } from '@decaf-ts/for-angular/files';

import stories, {
  DarkMode,
  Default,
  Disabled,
  Empty,
  Loading,
  Query,
  Truncated,
} from './at-file-picker.stories';

function argsOf(story: unknown): any {
  return ((story as { args?: any })?.args ?? {}) as any;
}

describe('at-file-picker.stories — Storybook contract', () => {
  it('exposes the Files/At File Picker meta and every story', () => {
    expect(stories.title).toBe('Libraries/Files/At File Picker');
    expect(stories.component).toBe(AtFilePickerComponent);
    expect(Default).toBeDefined();
    expect(Query).toBeDefined();
    expect(Loading).toBeDefined();
    expect(Truncated).toBeDefined();
    expect(Disabled).toBeDefined();
    expect(Empty).toBeDefined();
    expect(DarkMode).toBeDefined();
  });

  it('wires the default args and output spy', () => {
    const metaArgs: any = stories.args ?? {};
    expect(metaArgs.files).toHaveLength(5);
    expect(metaArgs.query).toBe('');
    expect(metaArgs.loading).toBe(false);
    expect(metaArgs.truncated).toBe(false);
    expect(metaArgs.disabled).toBe(false);
    expect(typeof metaArgs.pickEvent).toBe('function');
  });

  it('wires the per-story args and interactions', () => {
    expect(argsOf(Query)).toEqual({ query: 'ind' });
    expect(argsOf(Loading)).toEqual({ loading: true });
    expect(argsOf(Truncated)).toEqual({ truncated: true });
    expect(argsOf(Disabled)).toEqual({ disabled: true });
    expect(argsOf(Empty)).toEqual({ files: [], query: 'no-match' });
    expect(typeof (Default as any).play).toBe('function');
  });
});
