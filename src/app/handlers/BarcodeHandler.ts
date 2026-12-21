/**
 * @module app/handlers/BarcodeHandler
 * @description Handler for the barcode model route: payload textarea, symbology select and scale range,
 * live preview and translated character-count text, and reset.
 * @summary The rendering engine resolves handler members unbound and calls them bound to the
 * rendered component, so this class never uses `this`: the captured component instances live in
 * static members. The `render` hook captures the textarea, the two selects (told apart by their
 * translated label keys), the barcode and the count element by their shape and subscribes to the
 * outputs of the first three; every change is applied to the barcode's `model()` signals, which
 * replaces the template bindings the `barcode` page uses. The count is translated from
 * `barcodePage.char_count` and re-synchronized when the active language changes.
 */
import { TranslateService } from '@ngx-translate/core';
import type { BarcodeRenderOptions, BarcodeType } from '@decaf-ts/for-angular/barcode';
import { NgxRenderingEngine } from 'src/lib/engine';
import { NgxEventHandler } from 'src/lib/handlers';

/** @description Writable signal surface used on the captured components. */
interface IWritable<T> {
  (): T;
  set(value: T): void;
}

/** @description Output surface subscribed on the captured components. */
interface IOutput<E> {
  subscribe(fn: (event: E) => void): unknown;
}

/** @description Textarea members the handler uses. */
interface IBarcodeTextArea {
  rows: unknown;
  inputEvent: IOutput<{ value?: unknown }>;
  value: IWritable<unknown>;
  /** Public write path of the field: syncs the reactive form control and the value model. */
  setValue(value: unknown): void;
}

/** @description Select members the handler uses. */
interface IBarcodeSelect {
  label: IWritable<string>;
  changeEvent: IOutput<{ value?: unknown }>;
  value: IWritable<unknown>;
  /**
   * Public write path of the select: updates the form control, the value model and the
   * controlled display mirror. A raw `value.set()` leaves the trigger text stale (README gotcha).
   */
  handleSelect(value: unknown, event?: Event): void;
}

/** @description Range members the handler uses. */
interface IBarcodeScale {
  label: IWritable<string>;
  inputEvent: IOutput<{ value?: unknown }>;
  value: IWritable<unknown>;
  /** Public write path of the field: syncs the reactive form control and the value model. */
  setValue(value: unknown): void;
}

/** @description Barcode members the handler writes. */
interface IBarcodePreview {
  value: IWritable<string>;
  type: IWritable<BarcodeType>;
  options: IWritable<BarcodeRenderOptions['options']>;
}

/** @description Badge members the handler writes. */
interface IBarcodeBadge {
  content: IWritable<string | undefined>;
}

/** @description Payload the demo starts with and resets to. */
const DEFAULT_PAYLOAD = 'DECAF-1234-5678';
/** @description Symbology the demo starts with and resets to. */
const DEFAULT_SYMBOLOGY = 'datamatrix';
/** @description Scale the demo starts with and resets to. */
const DEFAULT_SCALE = 4;
/** @description Translation key of the character-count text, parameterized by `count`. */
const CHAR_COUNT_KEY = 'barcodePage.char_count';
/** @description Select label keys, used to tell the two selects apart when captured. */
const LABEL_KEYS = {
  symbology: 'barcodePage.symbology_label',
  scale: 'barcodePage.scale_label',
} as const;

/**
 * @description Resolves the app translator behind the engine's root injector.
 * @return {TranslateService | undefined} The translator, or `undefined` when none is available.
 */
function translator(): TranslateService | undefined {
  const injector = NgxRenderingEngine.environment;
  if (!injector || injector.destroyed) return undefined;
  return injector.get(TranslateService, { optional: true }) ?? undefined;
}

/**
 * @description Translates the character-count text for a payload length.
 * @param {number} count - Number of characters encoded.
 * @return {string} The translated text, or the English default when no translator is available.
 */
function translateCount(count: number): string {
  const service = translator();
  if (service) return String(service.instant(CHAR_COUNT_KEY, { count }));
  return `${count} characters encoded`;
}

/**
 * @description Applies the barcode toolbar to the preview and resets the demo.
 * @class BarcodeHandler
 * @extends {NgxEventHandler}
 * @memberOf module:app/handlers/BarcodeHandler
 */
export class BarcodeHandler extends NgxEventHandler {
  /** @description Payload textarea captured by the render hook. */
  static textarea?: IBarcodeTextArea;
  /** @description Symbology select captured by the render hook. */
  static symbology?: IBarcodeSelect;
  /** @description Scale range input captured by the render hook. */
  static scale?: IBarcodeScale;
  /** @description Barcode preview captured by the render hook. */
  static barcode?: IBarcodePreview;
  /** @description Character-count element captured by the render hook. */
  static badge?: IBarcodeBadge;

  /** @description Components already subscribed, so a repeated render hook never subscribes twice. */
  private static readonly wired = new WeakSet<object>();
  /** @description Current payload, mirrored from the textarea. */
  private static payload = DEFAULT_PAYLOAD;
  /** @description Language-change subscription, kept for the whole app. */
  private static langChange?: { unsubscribe(): void };

  /**
   * @description Writes the translated payload character count into the count element; blank
   * payloads clear it.
   * @return {void}
   */
  static sync(): void {
    const payload = BarcodeHandler.payload;
    BarcodeHandler.badge?.content.set(payload.trim() ? translateCount(payload.length) : '');
  }

  /**
   * @description Restores the demo defaults on every captured component through the fields'
   * public write paths, so the reactive form controls and rendered values stay aligned.
   * @return {void}
   */
  static reset(): void {
    BarcodeHandler.payload = DEFAULT_PAYLOAD;
    BarcodeHandler.textarea?.setValue(DEFAULT_PAYLOAD);
    BarcodeHandler.symbology?.handleSelect?.(DEFAULT_SYMBOLOGY);
    BarcodeHandler.scale?.setValue(DEFAULT_SCALE);
    BarcodeHandler.barcode?.value.set(DEFAULT_PAYLOAD);
    BarcodeHandler.barcode?.type.set(DEFAULT_SYMBOLOGY as BarcodeType);
    BarcodeHandler.barcode?.options.set({ scale: DEFAULT_SCALE });
    BarcodeHandler.sync();
  }

  /**
   * @description Re-translates the count when the active language changes (subscribed once).
   * @return {void}
   */
  private static wireLanguage(): void {
    if (BarcodeHandler.langChange) return;
    const service = translator();
    if (service?.onLangChange) BarcodeHandler.langChange = service.onLangChange.subscribe(() => BarcodeHandler.sync());
  }

  /**
   * @description Subscribes once to an output of a captured component.
   * @param {object} component - Component owning the output.
   * @param {IOutput<E>} output - Output to subscribe to.
   * @param {Function} fn - Listener.
   * @template E
   * @return {void}
   */
  private static wire<E>(component: object, output: IOutput<E>, fn: (event: E) => void): void {
    if (BarcodeHandler.wired.has(component)) return;
    BarcodeHandler.wired.add(component);
    output.subscribe(fn);
  }

  /**
   * @description Captures the rendered textarea, selects, barcode or badge and wires their changes.
   * @summary Called bound to the component. The kind is read from the component's shape, and the
   * two selects from their label keys. The range listens to `inputEvent` so dragging updates the
   * preview live, as the hand-written barcode page does.
   * @param {unknown} component - Rendered component instance.
   * @return {Promise<void>} Resolves after the capture.
   */
  override async render(component: unknown): Promise<void> {
    BarcodeHandler.wireLanguage();
    const target = component as Partial<
      IBarcodeTextArea & IBarcodeSelect & IBarcodeScale & IBarcodePreview & IBarcodeBadge
    >;
    if (target.rows !== undefined && target.inputEvent && target.value) {
      BarcodeHandler.textarea = target as IBarcodeTextArea;
      BarcodeHandler.wire(target, target.inputEvent, (detail) => {
        const value = typeof detail.value === 'string' ? detail.value : '';
        BarcodeHandler.payload = value;
        BarcodeHandler.barcode?.value.set(value);
        BarcodeHandler.sync();
      });
    } else if (target.changeEvent && typeof target.label === 'function') {
      if (target.label() === LABEL_KEYS.symbology) {
        const select = target as IBarcodeSelect;
        BarcodeHandler.symbology = select;
        BarcodeHandler.wire(target, select.changeEvent, (detail) => {
          if (typeof detail.value === 'string') BarcodeHandler.barcode?.type.set(detail.value as BarcodeType);
        });
      } else if (target.label() === LABEL_KEYS.scale) {
        const scale = target as IBarcodeScale;
        BarcodeHandler.scale = scale;
        BarcodeHandler.wire(target, scale.inputEvent, (detail) => {
          const value = Number(detail.value);
          if (Number.isFinite(value) && value >= 1) BarcodeHandler.barcode?.options.set({ scale: value });
        });
      }
    } else if (target.value && target.type && target.options) {
      BarcodeHandler.barcode = target as IBarcodePreview;
      BarcodeHandler.sync();
    } else if (typeof target.content === 'function' && 'set' in target.content) {
      BarcodeHandler.badge = target as IBarcodeBadge;
      BarcodeHandler.sync();
    }
  }

  /**
   * @description Resets the demo when the reset button is clicked.
   * @param {unknown} _component - Component that emitted the click.
   * @param {unknown} _event - Original click event.
   * @param {unknown} prop - Property that owns the click.
   * @return {Promise<void>} Resolves after the reset.
   */
  override async handleClick(_component: unknown, _event: unknown, prop: unknown): Promise<void> {
    if (prop === 'reset') BarcodeHandler.reset();
  }
}
