import { isSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { NgxMediaService, WindowColorSchemes } from '@decaf-ts/for-angular';
import { vi } from 'vitest';
import { DcfMathInputComponent } from './math-input.component';
import { mathInputTheme } from './theme';

describe('DcfMathInputComponent', () => {
  let fixture: ComponentFixture<DcfMathInputComponent>;
  let component: DcfMathInputComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DcfMathInputComponent, TranslateModule.forRoot()],
      providers: [provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(DcfMathInputComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('creates', () => expect(component).toBeTruthy());

  it('renders the MathLive custom element', () => {
    const field = fixture.nativeElement.querySelector('math-field');
    expect(field).toBeTruthy();
  });

  it('emits the LaTeX value on input', () => {
    const values: string[] = [];
    component.value.subscribe((value) => values.push(value as string));

    component.handleInput({ target: { value: '\\frac{1}{2}' } } as unknown as Event);

    expect(component.value()).toBe('\\frac{1}{2}');
    expect(values).toEqual(['\\frac{1}{2}']);
  });

  it('writes an empty string when the event target has no value', () => {
    component.value.set('x^{2}');
    component.handleInput({ target: null } as unknown as Event);
    expect(component.value()).toBe('');
  });

  it('accepts a two-way bound value', () => {
    component.value.set('x^{2}');
    fixture.detectChanges();

    expect(component.value()).toBe('x^{2}');
  });

  it('renders the initial value even when MathLive already holds the same value', async () => {
    const initial = '\\frac{1}{2} x^{2} + 3';
    fixture.componentRef.setInput('value', initial);
    fixture.detectChanges();
    const field = fixture.nativeElement.querySelector('math-field') as HTMLElement & {
      value: string;
      executeCommand: (command: string | [string, ...string[]]) => unknown;
    };
    const executeCommand = vi.fn();
    field.value = initial;
    field.executeCommand = executeCommand;
    component['loadMathlive'] = async () => undefined;

    await component.ngAfterViewInit();

    expect(executeCommand).toHaveBeenNthCalledWith(1, 'selectAll');
    expect(executeCommand).toHaveBeenNthCalledWith(2, ['insert', initial]);
  });

  it('applies the placeholder and disabled state to the field', () => {
    fixture.componentRef.setInput('placeholder', 'Type here');
    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();

    const field = fixture.nativeElement.querySelector('math-field') as unknown as {
      placeholder: string;
      readOnly: boolean;
    };
    expect(field.placeholder).toBe('Type here');
    expect(field.readOnly).toBe(true);
  });

  it('translates a placeholder key on the field and keeps plain text as-is', () => {
    const translate = fixture.debugElement.injector.get(TranslateService);
    translate.setTranslation('en', { mathPage: { placeholder: 'Type a formula' } }, true);
    translate.use('en');
    expect(translate.instant('mathPage.placeholder')).toBe('Type a formula');
    // Model routes pass translation keys as props; the field renders them resolved.
    fixture.componentRef.setInput('placeholder', 'mathPage.placeholder');
    fixture.detectChanges();
    const field = fixture.nativeElement.querySelector('math-field') as unknown as { placeholder: string };
    expect(field.placeholder).toBe('Type a formula');
    fixture.componentRef.setInput('placeholder', 'Plain hint');
    fixture.detectChanges();
    expect(field.placeholder).toBe('Plain hint');
  });

  it('joins the theme field classes with the caller className in elementClass', () => {
    fixture.componentRef.setInput('className', 'my-extra-class');
    fixture.detectChanges();

    const field = fixture.nativeElement.querySelector('math-field') as HTMLElement;
    const tokens = component.elementClass.split(/\s+/).filter(Boolean);
    for (const token of tokens) {
      expect(field.classList.contains(token)).toBe(true);
    }
    expect(component.elementClass).toContain(mathInputTheme.field);
    expect(component.elementClass).toContain('my-extra-class');
  });

  it('gives the field a translated accessible name', () => {
    const field = fixture.nativeElement.querySelector('math-field');
    expect(field.getAttribute('aria-label')).toBe('component.math_input.field');
  });

  it('exposes the IDecafComponent contract members as signals', () => {
    for (const member of [
      'value',
      'placeholder',
      'disabled',
      'className',
      'uid',
      'locale',
      'refreshing',
      'enableDarkMode',
    ] as const) {
      expect(isSignal(component[member]), member).toBe(true);
    }
  });

  it('receives the dark palette class from NgxMediaService', () => {
    const mediaService = TestBed.inject(NgxMediaService);
    const host = fixture.nativeElement as HTMLElement;
    mediaService.setColorScheme(WindowColorSchemes.light);
    fixture.detectChanges();
    expect(host.classList.contains('dcf-palette-dark')).toBe(false);
    mediaService.setColorScheme(WindowColorSchemes.dark);
    fixture.detectChanges();
    expect(host.classList.contains('dcf-palette-dark')).toBe(true);
    mediaService.setColorScheme(WindowColorSchemes.light);
    fixture.detectChanges();
    expect(host.classList.contains('dcf-palette-dark')).toBe(false);
  });

  it('ignores the media service color scheme when enableDarkMode is false', () => {
    const mediaService = TestBed.inject(NgxMediaService);
    const host = fixture.nativeElement as HTMLElement;
    fixture.componentRef.setInput('enableDarkMode', false);
    mediaService.setColorScheme(WindowColorSchemes.dark);
    fixture.detectChanges();
    expect(host.classList.contains('dcf-palette-dark')).toBe(false);
  });
});
