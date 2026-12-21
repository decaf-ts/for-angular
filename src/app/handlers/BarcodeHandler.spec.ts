import { EnvironmentInjector, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';
import { Subject } from 'rxjs';
import { BarcodeTypes } from '@decaf-ts/for-angular/barcode';
import { NgxRenderingEngine } from 'src/lib/engine';
import { BarcodeHandler } from './BarcodeHandler';

function fakeTextarea() {
  const value = signal<unknown>('DECAF-1234-5678');
  return {
    rows: 3,
    inputEvent: new Subject<{ value?: unknown }>(),
    value,
    setValue: vi.fn((next: unknown) => value.set(next)),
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
  const inputEvent = new Subject<{ value?: unknown }>();
  const changeEvent = new Subject<{ value?: unknown }>();
  const value = signal<unknown>(4);
  return {
    label: signal(label),
    inputEvent,
    changeEvent,
    value,
    setValue: vi.fn((next: unknown) => value.set(next)),
  };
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

function stubTranslator(catalogs: Record<string, Record<string, string>>, state: { lang: string }) {
  const onLangChange = new Subject<{ lang: string }>();
  TestBed.configureTestingModule({
    providers: [
      {
        provide: TranslateService,
        useValue: {
          instant: (key: string, params?: Record<string, unknown>) =>
            (catalogs[state.lang]?.[key] ?? key).split('{count}').join(String(params?.['count'] ?? '')),
          onLangChange,
        },
      },
    ],
  });
  NgxRenderingEngine.environment = TestBed.inject(EnvironmentInjector);
  return onLangChange;
}

describe('BarcodeHandler', () => {
  let originalEnvironment: EnvironmentInjector;

  beforeEach(() => {
    originalEnvironment = NgxRenderingEngine.environment;
    NgxRenderingEngine.environment = undefined as unknown as EnvironmentInjector;
    const handler = BarcodeHandler as unknown as Record<string, unknown>;
    handler['langChange'] = undefined;
    handler['payload'] = 'DECAF-1234-5678';
    for (const key of ['textarea', 'symbology', 'scale', 'barcode', 'badge']) handler[key] = undefined;
  });

  afterEach(() => {
    NgxRenderingEngine.environment = originalEnvironment;
    TestBed.resetTestingModule();
  });

  it('mirrors the payload into the barcode and counts its characters', async () => {
    const { textarea, barcode, badge } = setup();
    await Promise.resolve();
    textarea.inputEvent.next({ value: 'NEW-PAYLOAD' });
    expect(barcode.value()).toBe('NEW-PAYLOAD');
    expect(badge.content()).toBe('11 characters encoded');
    textarea.inputEvent.next({ value: '   ' });
    expect(badge.content()).toBe('');
  });

  it('applies the symbology and scale selections while the slider moves', async () => {
    const { symbology, scale, barcode } = setup();
    await Promise.resolve();
    symbology.changeEvent.next({ value: BarcodeTypes.qrcode });
    expect(barcode.type()).toBe(BarcodeTypes.qrcode);
    scale.inputEvent.next({ value: '7' });
    expect(barcode.options()).toEqual({ scale: 7 });
    scale.inputEvent.next({ value: '0' });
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

  it('resets the textarea and slider through their setValue path', async () => {
    const { textarea, scale, handler } = setup();
    await Promise.resolve();
    textarea.inputEvent.next({ value: 'CHANGED' });
    scale.inputEvent.next({ value: '9' });
    await handler.handleClick(undefined, undefined, 'reset');
    expect(textarea.setValue).toHaveBeenCalledWith('DECAF-1234-5678');
    expect(scale.setValue).toHaveBeenCalledWith(4);
    expect(textarea.value()).toBe('DECAF-1234-5678');
    expect(scale.value()).toBe(4);
  });

  it('restores defaults on every control through the reset click', async () => {
    const { textarea, symbology, scale, barcode, badge, handler } = setup();
    await Promise.resolve();
    textarea.inputEvent.next({ value: 'CHANGED' });
    symbology.changeEvent.next({ value: BarcodeTypes.qrcode });
    scale.inputEvent.next({ value: '9' });
    await handler.handleClick(undefined, undefined, 'other');
    expect(barcode.value()).toBe('CHANGED');
    await handler.handleClick(undefined, undefined, 'reset');
    expect(textarea.value()).toBe('DECAF-1234-5678');
    expect(symbology.value()).toBe(BarcodeTypes.datamatrix);
    expect(scale.value()).toBe(4);
    expect(barcode.value()).toBe('DECAF-1234-5678');
    expect(barcode.type()).toBe(BarcodeTypes.datamatrix);
    expect(barcode.options()).toEqual({ scale: 4 });
    expect(badge.content()).toBe('15 characters encoded');
  });

  it('translates the character count and re-syncs on language changes', async () => {
    const state = { lang: 'en' };
    const onLangChange = stubTranslator(
      {
        en: { 'barcodePage.char_count': '{count} characters encoded' },
        pt: { 'barcodePage.char_count': '{count} caracteres codificados' },
      },
      state
    );
    const { textarea, badge } = setup();
    await Promise.resolve();
    textarea.inputEvent.next({ value: 'NEW-PAYLOAD' });
    expect(badge.content()).toBe('11 characters encoded');
    state.lang = 'pt';
    onLangChange.next({ lang: 'pt' });
    expect(badge.content()).toBe('11 caracteres codificados');
    textarea.inputEvent.next({ value: '   ' });
    expect(badge.content()).toBe('');
  });
});
