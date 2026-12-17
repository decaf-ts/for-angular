import { DcfCronBuilderComponent } from '../../cron/components/cron-builder/cron-builder.component';

import stories, { DarkMode, Default, Disabled, LimitedPresets, MultipleExpressions, ReadOnly } from './cron-builder.stories';

function argsOf(story: unknown): any {
  return ((story as { args?: any })?.args ?? {}) as any;
}

describe('cron-builder.stories — Storybook contract', () => {
  it('exposes the Cron Builder meta and every story', () => {
    expect(stories.title).toBe('Libraries/Cron/Cron Builder');
    expect(stories.component).toBe(DcfCronBuilderComponent);
    expect(Default).toBeDefined();
    expect(MultipleExpressions).toBeDefined();
    expect(LimitedPresets).toBeDefined();
    expect(Disabled).toBeDefined();
    expect(ReadOnly).toBeDefined();
    expect(DarkMode).toBeDefined();
  });

  it('wires the default args and the changeEvent spy', () => {
    const metaArgs: any = stories.args ?? {};
    expect(metaArgs.cron).toBe('0 9 * * *');
    expect(metaArgs.label).toBe('Schedule');
    expect(metaArgs.isReadOnlyOperation).toBe(false);
    expect(metaArgs.describeCron).toBe(true);
    expect(metaArgs.disabled).toBe(false);
    expect(metaArgs.multiple).toBe(false);
    expect(typeof metaArgs.changeEvent).toBe('function');
  });

  it('wires the per-story args and the dark-mode decorator', () => {
    expect(argsOf(MultipleExpressions).multiple).toBe(true);
    expect(argsOf(LimitedPresets).hideDaily).toBe(true);
    expect(argsOf(LimitedPresets).hideInterval).toBe(true);
    expect(argsOf(Disabled).disabled).toBe(true);
    expect(argsOf(ReadOnly).isReadOnlyOperation).toBe(true);
    expect((DarkMode as any).decorators).toHaveLength(1);
  });
});
