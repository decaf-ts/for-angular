/**
 * @module app/handlers/BarcodeHandler
 * @description Handler for the barcode model route: payload textarea, symbology select and scale range,
 * live preview and character-count badge, and reset.
 * @summary The rendering engine resolves handler members unbound and calls them bound to the
 * rendered component, so this class never uses `this`: the captured component instances live in
 * static members. The `render` hook captures the textarea, the two selects (told apart by their
 * translated label keys), the barcode and the badge by their shape and subscribes to the outputs
 * of the first three; every change is applied to the barcode's `model()` signals, which replaces
 * the template bindings the `barcode` page uses.
 */
import type { BarcodeRenderOptions, BarcodeType } from '@decaf-ts/for-angular/barcode';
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
/** @description Select label keys, used to tell the two selects apart when captured. */
const LABEL_KEYS = {
  symbology: 'barcodePage.symbology_label',
  scale: 'barcodePage.scale_label',
} as const;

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
  static scale?: IBarcodeSelect;
  /** @description Barcode preview captured by the render hook. */
  static barcode?: IBarcodePreview;
  /** @description Character-count badge captured by the render hook. */
  static badge?: IBarcodeBadge;

  /** @description Components already subscribed, so a repeated render hook never subscribes twice. */
  private static readonly wired = new WeakSet<object>();
  /** @description Current payload, mirrored from the textarea. */
  private static payload = DEFAULT_PAYLOAD;

  /**
   * @description Writes the payload character count into the badge; blank payloads clear it.
   * @return {void}
   */
  static sync(): void {
    const payload = BarcodeHandler.payload;
    BarcodeHandler.badge?.content.set(payload.trim() ? `${payload.length} characters` : '');
  }

  /**
   * @description Restores the demo defaults on every captured component.
   * @return {void}
   */
  static reset(): void {
    BarcodeHandler.payload = DEFAULT_PAYLOAD;
    BarcodeHandler.textarea?.value.set(DEFAULT_PAYLOAD);
    BarcodeHandler.symbology?.handleSelect?.(DEFAULT_SYMBOLOGY);
    BarcodeHandler.scale?.value.set(DEFAULT_SCALE);
    BarcodeHandler.barcode?.value.set(DEFAULT_PAYLOAD);
    BarcodeHandler.barcode?.type.set(DEFAULT_SYMBOLOGY as BarcodeType);
    BarcodeHandler.barcode?.options.set({ scale: DEFAULT_SCALE });
    BarcodeHandler.sync();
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
   * two selects from their label keys.
   * @param {unknown} component - Rendered component instance.
   * @return {Promise<void>} Resolves after the capture.
   */
  override async render(component: unknown): Promise<void> {
    const target = component as Partial<IBarcodeTextArea & IBarcodeSelect & IBarcodePreview & IBarcodeBadge>;
    if (target.rows !== undefined && target.inputEvent && target.value) {
      BarcodeHandler.textarea = target as IBarcodeTextArea;
      BarcodeHandler.wire(target, target.inputEvent, (detail) => {
        const value = typeof detail.value === 'string' ? detail.value : '';
        BarcodeHandler.payload = value;
        BarcodeHandler.barcode?.value.set(value);
        BarcodeHandler.sync();
      });
    } else if (target.changeEvent && typeof target.label === 'function') {
      const select = target as IBarcodeSelect;
      if (select.label() === LABEL_KEYS.symbology) {
        BarcodeHandler.symbology = select;
        BarcodeHandler.wire(target, select.changeEvent, (detail) => {
          if (typeof detail.value === 'string') BarcodeHandler.barcode?.type.set(detail.value as BarcodeType);
        });
      } else if (select.label() === LABEL_KEYS.scale) {
        BarcodeHandler.scale = select;
        BarcodeHandler.wire(target, select.changeEvent, (detail) => {
          const scale = Number(detail.value);
          if (Number.isFinite(scale) && scale >= 1) BarcodeHandler.barcode?.options.set({ scale });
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
