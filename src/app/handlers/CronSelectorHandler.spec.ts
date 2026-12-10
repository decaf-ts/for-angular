import { signal } from '@angular/core';
import { Subject } from 'rxjs';
import { CronSelectorHandler } from './CronSelectorHandler';

function builder() {
  return { changeEvent: new Subject<string>() };
}

function currentLine() {
  return { cron: signal('') };
}

function render(...components: object[]): void {
  const handler = new CronSelectorHandler();
  for (const component of components) void handler.render.call(component, component);
}

describe('CronSelectorHandler', () => {
  it('updates the display when the builder emits a cron expression', () => {
    const cronBuilder = builder();
    const currentCron = currentLine();
    render(cronBuilder, currentCron);

    expect(currentCron.cron()).toBe('0 9 * * *');
    cronBuilder.changeEvent.next('30 8 * * 1');

    expect(currentCron.cron()).toBe('30 8 * * 1');
  });

  it('subscribes once when the same builder render hook runs again', () => {
    const cronBuilder = builder();
    const currentCron = currentLine();
    render(cronBuilder, currentCron);
    render(cronBuilder);

    cronBuilder.changeEvent.next('15 7 * * *');

    expect(cronBuilder.changeEvent.observers).toHaveLength(1);
    expect(currentCron.cron()).toBe('15 7 * * *');
  });

  it('resets captured state when a new route instance renders', () => {
    const handler = new CronSelectorHandler();
    const firstBuilder = builder();
    const firstLine = currentLine();
    void handler.render.call(firstBuilder, firstBuilder);
    void handler.render.call(firstLine, firstLine);
    firstBuilder.changeEvent.next('15 7 * * *');

    const nextBuilder = builder();
    const nextLine = currentLine();
    void handler.render.call(nextBuilder, nextBuilder);
    void handler.render.call(nextLine, nextLine);

    expect(CronSelectorHandler.currentCron).toBe('0 9 * * *');
    expect(nextLine.cron()).toBe('0 9 * * *');
  });
});
