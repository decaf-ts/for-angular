import { isSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { NgxMediaService, WindowColorSchemes } from '@decaf-ts/for-angular';
import { BarcodeTypes } from '../../barcode-renderer/constants';
import { DcfBarcodeComponent } from './barcode.component';
import { barcodeTheme } from './theme';

describe('DcfBarcodeComponent', () => {
  let fixture: ComponentFixture<DcfBarcodeComponent>;
  let component: DcfBarcodeComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DcfBarcodeComponent, TranslateModule.forRoot()],
      providers: [provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(DcfBarcodeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  async function setInputs(inputs: Record<string, unknown>): Promise<void> {
    for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }

  function expectSlotRendered(classes: string, slot: string): void {
    const tokens = classes.split(/\s+/).filter(Boolean);
    const rendered = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('*')).some((element) =>
      tokens.every((token) => element.classList.contains(token))
    );
    expect(rendered, `${slot} theme slot renders all of its tokens on one element`).toBe(true);
  }

  it('renders one validated svg for every supported symbology', async () => {
    for (const type of Object.values(BarcodeTypes)) {
      const value = type === BarcodeTypes.gs1datamatrix ? '(01)09501101530003(17)261231' : 'DECAF-1234-5678';
      await setInputs({ value, type });
      expect(fixture.nativeElement.querySelectorAll('svg')).toHaveLength(1);
    }
  });

  it('re-renders and replaces the previous svg when value, type or options change', async () => {
    await setInputs({ value: 'FIRST-CODE' });
    let previous = fixture.nativeElement.querySelector('svg')?.outerHTML;
    for (const inputs of [{ value: 'SECOND-CODE' }, { type: BarcodeTypes.qrcode }, { options: { scale: 3 } }]) {
      await setInputs(inputs);
      const next = fixture.nativeElement.querySelector('svg')?.outerHTML;
      expect(next).toBeTruthy();
      expect(next).not.toBe(previous);
      expect(fixture.nativeElement.querySelector('[role="img"]').children).toHaveLength(1);
      expect(fixture.nativeElement.querySelectorAll('svg')).toHaveLength(1);
      previous = next;
    }
  });

  it('renders the empty state for empty or whitespace-only values', async () => {
    for (const value of ['', '  \n  ']) {
      await setInputs({ value });
      expect(fixture.nativeElement.querySelector('ngx-decaf-empty-state')).toBeTruthy();
      expect(fixture.nativeElement.querySelector('svg')).toBeNull();
    }
  });

  it('fails closed and emits on a payload over 4096 characters', async () => {
    const errors: string[] = [];
    component.renderErrorEvent.subscribe((message) => errors.push(message));
    await setInputs({ value: 'x'.repeat(4097) });
    expect(fixture.nativeElement.querySelector('[role="alert"]')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('svg')).toBeNull();
    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain('4096');
  });

  it('fails closed for an invalid symbology and invalid option value', async () => {
    await setInputs({ value: 'CODE', type: 'invalid' as never });
    expect(fixture.nativeElement.querySelector('[role="alert"]')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('svg')).toBeNull();
    await setInputs({ value: 'CODE', type: BarcodeTypes.datamatrix, options: { scale: 101 } });
    expect(fixture.nativeElement.querySelector('[role="alert"]')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('svg')).toBeNull();
  });

  it('recovers from an error when the inputs become valid', async () => {
    await setInputs({ value: 'CODE', type: 'invalid' as never });
    expect(fixture.nativeElement.querySelector('[role="alert"]')).toBeTruthy();
    await setInputs({ type: BarcodeTypes.datamatrix });
    expect(fixture.nativeElement.querySelector('[role="alert"]')).toBeNull();
    expect(fixture.nativeElement.querySelectorAll('svg')).toHaveLength(1);
  });

  it('renders no scripts, foreign objects, event attributes or scheme links', async () => {
    await setInputs({ value: 'SECURE-CODE' });
    const root = fixture.nativeElement.querySelector('svg') as SVGElement;
    expect(root).toBeTruthy();
    for (const element of [root, ...Array.from(root.querySelectorAll('*'))]) {
      expect(['script', 'foreignobject']).not.toContain(element.localName.toLowerCase());
      for (const attribute of Array.from(element.attributes)) {
        expect(attribute.name.toLowerCase()).not.toMatch(/^on/);
        if (['href', 'xlink:href'].includes(attribute.name.toLowerCase())) {
          expect(attribute.value).not.toMatch(/^(?:javascript|vbscript|data):/i);
        }
      }
    }
  });

  it('drops the result of superseded inputs', async () => {
    const errors: string[] = [];
    component.renderErrorEvent.subscribe((message) => errors.push(message));
    fixture.componentRef.setInput('value', 'x'.repeat(4097));
    fixture.detectChanges();
    await setInputs({ value: 'CODE' });
    expect(errors).toHaveLength(0);
    expect(fixture.nativeElement.querySelectorAll('svg')).toHaveLength(1);
  });

  it('exposes all theme slots and merges className into elementClass', async () => {
    await setInputs({ className: 'caller-class' });
    expectSlotRendered(barcodeTheme.root, 'root');
    expect(component.elementClass()).toContain('caller-class');
    await setInputs({ value: 'CODE' });
    expectSlotRendered(barcodeTheme.container, 'container');
    await setInputs({ value: '' });
    expectSlotRendered(barcodeTheme.empty, 'empty');
    await setInputs({ value: 'CODE', type: 'invalid' as never });
    expectSlotRendered(barcodeTheme.error, 'error');
  });

  it('exposes the IDecafComponent members as signals', async () => {
    for (const member of ['className', 'uid', 'locale', 'refreshing', 'enableDarkMode']) {
      expect(isSignal(component[member as keyof DcfBarcodeComponent]), member).toBe(true);
    }
  });

  it('exposes value, type, options and the handler registries as writable model signals', async () => {
    // Model signals keep template bindings working and let an event handler holding the
    // instance drive the barcode (handler-driven state on model routes).
    for (const member of ['value', 'type', 'options', 'handlers', 'events']) {
      const member_ = component[member as keyof DcfBarcodeComponent];
      expect(isSignal(member_), member).toBe(true);
      expect(typeof (member_ as { set: unknown }).set, `${member} is writable`).toBe('function');
    }
    component.value.set('MODEL-WRITTEN');
    expect(component.value()).toBe('MODEL-WRITTEN');
  });

  it('toggles the dark palette class through NgxMediaService', async () => {
    const mediaService = TestBed.inject(NgxMediaService);
    const host = fixture.nativeElement as HTMLElement;
    mediaService.setColorScheme(WindowColorSchemes.light);
    fixture.detectChanges();
    expect(host.classList.contains('dcf-palette-dark')).toBe(false);
    mediaService.setColorScheme(WindowColorSchemes.dark);
    fixture.detectChanges();
    expect(host.classList.contains('dcf-palette-dark')).toBe(true);
  });
});
