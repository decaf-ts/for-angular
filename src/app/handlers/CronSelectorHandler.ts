/**
 * @module app/handlers/CronSelectorHandler
 * @description Handler for the cron selector model route.
 * @summary Captures the cron builder and mirrors its emitted expression into the current-cron line.
 */
import { NgxEventHandler } from 'src/lib/handlers';

/** @description Writable signal surface used on the captured components. */
interface IWritable<T> {
  (): T;
  set(value: T): void;
}

/** @description Output surface subscribed on the captured component. */
interface IOutput<E> {
  subscribe(fn: (event: E) => void): unknown;
}

/** @description Cron builder members used by the handler. */
interface ICronBuilder {
  changeEvent: IOutput<string>;
}

/** @description Current-cron members updated with the latest expression. */
interface ICronCurrentLine {
  cron: IWritable<string>;
}

/** @description Initial cron expression shown by the reference page. */
const DEFAULT_CRON = '0 9 * * *';

/**
 * @description Mirrors cron builder changes into the current-cron line.
 * @class CronSelectorHandler
 * @extends {NgxEventHandler}
 * @memberOf module:app/handlers/CronSelectorHandler
 */
export class CronSelectorHandler extends NgxEventHandler {
  /** @description Current cron builder captured by its render hook. */
  static builder?: ICronBuilder;
  /** @description Current-cron line captured by its render hook. */
  static currentLine?: ICronCurrentLine;
  /** @description Current expression, reset when a new builder instance renders. */
  static currentCron = DEFAULT_CRON;

  /** @description Builder instances already subscribed by the render hook. */
  private static readonly wired = new WeakSet<object>();

  /**
   * @description Captures a builder or current-cron line and subscribes once to builder changes.
   * @param {unknown} component - Rendered component instance.
   * @return {void}
   */
  override async render(component: unknown): Promise<void> {
    const target = component as Partial<ICronBuilder & ICronCurrentLine>;
    if (target.changeEvent) {
      if (CronSelectorHandler.builder !== target) {
        CronSelectorHandler.builder = target as ICronBuilder;
        CronSelectorHandler.currentLine = undefined;
        CronSelectorHandler.currentCron = DEFAULT_CRON;
      }
      if (!CronSelectorHandler.wired.has(target)) {
        CronSelectorHandler.wired.add(target);
        target.changeEvent.subscribe((cron) => {
          CronSelectorHandler.currentCron = cron;
          CronSelectorHandler.currentLine?.cron.set(cron);
        });
      }
    } else if (target.cron && typeof target.cron === 'function' && 'set' in target.cron) {
      CronSelectorHandler.currentLine = target as ICronCurrentLine;
      CronSelectorHandler.currentLine.cron.set(CronSelectorHandler.currentCron);
    }
  }
}
