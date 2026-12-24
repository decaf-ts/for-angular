import { OperationKeys } from '@decaf-ts/db-decorators';
import { DcfCronSelectorFieldComponent } from '@decaf-ts/for-angular/cron';

import stories, {
  AlwaysOpen,
  DarkMode,
  Default,
  DescribeCronEnabled,
  LimitedOptions,
  Optional,
  ReadOnly,
  States,
  WithValue,
} from './cron-selector-field.stories';

function argsOf(story: unknown): any {
  return ((story as { args?: any })?.args ?? {}) as any;
}

describe('cron-selector-field.stories — Storybook contract', () => {
  it('exposes the Cron Selector Field meta and every story', () => {
    expect(stories.title).toBe('Libraries/Cron/Cron Selector Field');
    expect(stories.component).toBe(DcfCronSelectorFieldComponent);
    expect(Default).toBeDefined();
    expect(WithValue).toBeDefined();
    expect(DescribeCronEnabled).toBeDefined();
    expect(Optional).toBeDefined();
    expect(ReadOnly).toBeDefined();
    expect(LimitedOptions).toBeDefined();
    expect(States).toBeDefined();
    expect(AlwaysOpen).toBeDefined();
    expect(DarkMode).toBeDefined();
  });

  it('wires the default args', () => {
    const metaArgs: any = stories.args ?? {};
    expect(metaArgs.operation).toBe(OperationKeys.CREATE);
    expect(metaArgs.name).toBe('cronExpression');
    expect(metaArgs.label).toBe('Schedule');
    expect(metaArgs.value).toBe('');
    expect(metaArgs.allowEmpty).toBe(false);
    expect(metaArgs.collapsable).toBe(true);
    expect(metaArgs.describeCron).toBe(false);
    expect(metaArgs.required).toBe(true);
    expect(metaArgs.multiple).toBe(true);
  });

  it('wires the per-story args and the dark-mode decorator', () => {
    expect(argsOf(WithValue).value).toBe('0 9 * * *');
    expect(argsOf(DescribeCronEnabled).describeCron).toBe(true);
    expect(argsOf(Optional).allowEmpty).toBe(true);
    expect(argsOf(Optional).required).toBe(false);
    expect(argsOf(ReadOnly).operation).toBe(OperationKeys.READ);
    expect(argsOf(LimitedOptions).hideDaily).toBe(true);
    expect(argsOf(LimitedOptions).hideInterval).toBe(true);
    expect(argsOf(AlwaysOpen).collapsable).toBe(false);
    expect(argsOf(AlwaysOpen).value).toBe('0 9 * * *');
    expect((DarkMode as any).decorators).toHaveLength(1);
  });
});
