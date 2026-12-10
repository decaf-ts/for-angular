import { signal } from '@angular/core';
import { Subject } from 'rxjs';
import { BarcodeTypes } from '@decaf-ts/for-angular/barcode';
import { BarcodeHandler } from './BarcodeHandler';

function fakeTextarea() {
  return {
    rows: 3,
    inputEvent: new Subject<{ value?: unknown }>(),
    value: signal<unknown>('DECAF-1234-5678'),
  };
}

function fakeSelect(label: string) {
  const changeEvent = new Subject<{ value?: unknown }>();
  const value = signal<unknown>('datamatrix');
  return {
    label: signal(label),
    changeEvent,
    value,
    // Mirrors the real write path: updates the value and emits the change.
    handleSelect: (next: unknown) => {
      value.set(next);
      changeEvent.next({ value: next });
    },
  };
}

function fakeRange(label: string) {
  const changeEvent = new Subject<{ value?: unknown }>();
  const value = signal<unknown>(4);
  return { label: signal(label), changeEvent, value };
}

function fakeBarcode() {
  return {
    value: signal('DECAF-1234-5678'),
    type: signal<string>(BarcodeTypes.datamatrix),
    options: signal<{ scale?: number }>({ scale: 4 }),
  };
}

function setup() {
  const textarea = fakeTextarea();
  const symbology = fakeSelect('barcodePage.symbology_label');
  const scale = fakeRange('barcodePage.scale_label');
  const barcode = fakeBarcode();
  const badge = { content: signal<string | undefined>('') };
  const handler = new BarcodeHandler();
  // The engine calls the resolved member bound to the rendered component.
  void handler.render.call(textarea, textarea);
  void handler.render.call(symbology, symbology);
  void handler.render.call(scale, scale);
  void handler.render.call(barcode, barcode);
  void handler.render.call(badge, badge);
  return { textarea, symbology, scale, barcode, badge, handler };
}

describe('BarcodeHandler', () => {
  it('mirrors the payload into the barcode and counts its characters', async () => {
    const { textarea, barcode, badge } = setup();
    await Promise.resolve();
    textarea.inputEvent.next({ value: 'NEW-PAYLOAD' });
    expect(barcode.value()).toBe('NEW-PAYLOAD');
    expect(badge.content()).toBe('11 characters');
    textarea.inputEvent.next({ value: '   ' });
    expect(badge.content()).toBe('');
  });

  it('applies the symbology and scale selections to the preview options', async () => {
    const { symbology, scale, barcode } = setup();
    await Promise.resolve();
    symbology.changeEvent.next({ value: BarcodeTypes.qrcode });
    expect(barcode.type()).toBe(BarcodeTypes.qrcode);
    scale.changeEvent.next({ value: '7' });
    expect(barcode.options()).toEqual({ scale: 7 });
    scale.changeEvent.next({ value: '0' });
    expect(barcode.options()).toEqual({ scale: 7 });
  });

  it('subscribes once even when the render hook runs again', async () => {
    const { textarea, handler } = setup();
    const spy = vi.spyOn(BarcodeHandler, 'sync');
    await handler.render.call(textarea, textarea);
    textarea.inputEvent.next({ value: 'a' });
    expect(spy).toHaveBeenCalledTimes(1);
    spy.mockRestore();
  });

  it('restores defaults on every control through the reset click', async () => {
    const { textarea, symbology, scale, barcode, badge, handler } = setup();
    await Promise.resolve();
    textarea.inputEvent.next({ value: 'CHANGED' });
    symbology.changeEvent.next({ value: BarcodeTypes.qrcode });
    scale.changeEvent.next({ value: '9' });
    await handler.handleClick(undefined, undefined, 'other');
    expect(barcode.value()).toBe('CHANGED');
    await handler.handleClick(undefined, undefined, 'reset');
    expect(textarea.value()).toBe('DECAF-1234-5678');
    expect(symbology.value()).toBe(BarcodeTypes.datamatrix);
    expect(scale.value()).toBe(4);
    expect(barcode.value()).toBe('DECAF-1234-5678');
    expect(barcode.type()).toBe(BarcodeTypes.datamatrix);
    expect(barcode.options()).toEqual({ scale: 4 });
    expect(badge.content()).toBe('15 characters');
  });
});
