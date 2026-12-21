import { isSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { NgxMediaService, WindowColorSchemes } from '@decaf-ts/for-angular';
import type { IInputFieldTheme } from '@decaf-ts/for-angular';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { firstValueFrom } from 'rxjs';
import { vi } from 'vitest';
import libEn from '../../../lib/i18n/data/en.json';
import libPt from '../../../lib/i18n/data/pt.json';
import { DcfMathInputComponent } from './math-input.component';
import { mathInputTheme } from './theme';
import { MATH_KEYBOARD_CLOSE_CLASS, type IMathVirtualKeyboard } from './virtual-keyboard';

class FakeVirtualKeyboard implements IMathVirtualKeyboard {
  visible = false;
  boundingRect = { x: 0, y: 500, width: 1024, height: 250 };
  element?: HTMLElement;
  readonly listeners = new Map<string, Set<EventListenerOrEventListenerObject>>();
  readonly hide = vi.fn((): void => {
    this.visible = false;
    this.element?.remove();
    this.element = undefined;
    this.dispatch('virtual-keyboard-toggle');
  });

  addEventListener(type: string, listener: EventListenerOrEventListenerObject): void {
    const listeners = this.listeners.get(type) ?? new Set<EventListenerOrEventListenerObject>();
    listeners.add(listener);
    this.listeners.set(type, listeners);
  }

  removeEventListener(type: string, listener: EventListenerOrEventListenerObject): void {
    this.listeners.get(type)?.delete(listener);
  }

  listenerCount(type: string): number {
    return this.listeners.get(type)?.size ?? 0;
  }

  open(): void {
    this.dispatch('before-virtual-keyboard-toggle', { visible: true });
    const element = document.createElement('div');
    element.className = 'ML__keyboard is-visible';
    const backdrop = document.createElement('div');
    backdrop.className = 'MLK__backdrop';
    const toolbar = document.createElement('div');
    toolbar.className = 'MLK__toolbar';
    backdrop.appendChild(toolbar);
    element.appendChild(backdrop);
    document.body.appendChild(element);
    this.element = element;
    this.visible = true;
    this.dispatch('virtual-keyboard-toggle');
  }

  private dispatch(type: string, detail?: unknown): void {
    const event = detail === undefined ? new Event(type) : new CustomEvent(type, { detail });
    for (const listener of [...(this.listeners.get(type) ?? [])]) {
      if (typeof listener === 'function') {
        listener(event);
      } else {
        listener.handleEvent(event);
      }
    }
  }
}

function installVirtualKeyboard(keyboard: FakeVirtualKeyboard | undefined): void {
  const target = window as unknown as { mathVirtualKeyboard?: FakeVirtualKeyboard };
  if (keyboard) {
    target.mathVirtualKeyboard = keyboard;
  } else {
    delete target.mathVirtualKeyboard;
  }
}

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

  afterEach(() => {
    fixture.destroy();
    installVirtualKeyboard(undefined);
    document.querySelectorAll('.ML__keyboard').forEach((element) => element.remove());
    vi.restoreAllMocks();
  });

  async function bindVirtualKeyboard(keyboard: FakeVirtualKeyboard): Promise<void> {
    installVirtualKeyboard(keyboard);
    component['loadMathlive'] = async () => undefined;
    await component.ngAfterViewInit();
  }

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

  it('sizes the field with math min-height floors and no fixed control height for every size', () => {
    const floors: Record<'small' | 'default' | 'large', string> = {
      small: 'min-h-[calc(var(--dcf-control-height)-0.25rem)]',
      default: 'min-h-[calc(var(--dcf-control-height)+0.25rem)]',
      large: 'min-h-[calc(var(--dcf-control-height)+0.75rem)]',
    };
    for (const [size, floor] of Object.entries(floors)) {
      fixture.componentRef.setInput('size', size);
      fixture.detectChanges();
      const field = fixture.nativeElement.querySelector('math-field') as HTMLElement;
      const tokens = component.elementClass.split(/\s+/).filter(Boolean);
      expect(tokens, size).toContain(floor);
      expect(field.classList.contains(floor), `${size} renders ${floor}`).toBe(true);
      for (const token of tokens) {
        expect(token, `${size}: fixed height token`).not.toMatch(
          /^h-(?:\(--dcf-control-height\)|\[calc\(var\(--dcf-control-height\))/
        );
      }
    }
  });

  it('keeps the single inherited text-field focus contract on the field', () => {
    const tokens = component.elementClass.split(/\s+/).filter(Boolean);
    for (const token of [
      'focus:outline-hidden',
      'focus:ring-3',
      'focus:ring-primary-500/20',
      'focus:border-primary-500',
      'dark:focus:border-primary-300',
    ]) {
      expect(tokens, token).toContain(token);
    }
  });

  it('exposes the size slot through the theme input: override renders, siblings keep defaults, undefined restores defaults', () => {
    const override = 'custom-size-override';
    fixture.componentRef.setInput('size', 'default');
    fixture.componentRef.setInput('theme', { size: { small: override } } as unknown as Partial<IInputFieldTheme>);
    fixture.detectChanges();
    expect(component.elementClass.split(/\s+/).filter(Boolean)).toContain(
      'min-h-[calc(var(--dcf-control-height)+0.25rem)]'
    );

    fixture.componentRef.setInput('size', 'small');
    fixture.detectChanges();
    const field = fixture.nativeElement.querySelector('math-field') as HTMLElement;
    expect(component.elementClass.split(/\s+/).filter(Boolean)).toContain(override);
    expect(field.classList.contains(override)).toBe(true);

    fixture.componentRef.setInput('theme', undefined);
    fixture.detectChanges();
    const restored = component.elementClass.split(/\s+/).filter(Boolean);
    expect(restored).toContain('min-h-[calc(var(--dcf-control-height)-0.25rem)]');
    expect(restored).not.toContain(override);
  });

  it('tunes formula typography, padding and toggles through overridable math custom properties', () => {
    const scss = readFileSync(join(process.cwd(), 'src/math/components/math-input/math-input.component.scss'), 'utf8');
    expect(scss).toMatch(/--_dcf-math-font-size:\s*var\(--dcf-math-font-size-default,\s*var\(--text-base\)\);/);
    expect(scss).toMatch(/font-size:\s*var\(--_dcf-math-font-size\);/);
    expect(scss).toMatch(
      /&\[data-size="small"\]\s*\{\s*--_dcf-math-font-size:\s*var\(--dcf-math-font-size-small,\s*var\(--text-sm\)\);\s*\}/
    );
    expect(scss).toMatch(
      /&\[data-size="large"\]\s*\{\s*--_dcf-math-font-size:\s*var\(--dcf-math-font-size-large,\s*calc\(var\(--text-lg\) \+ 0\.125rem\)\);\s*\}/
    );
    expect(scss).toMatch(
      /padding:\s*var\(--dcf-math-padding-block,\s*calc\(var\(--dcf-control-height\) \* 0\.125\)\)\s+var\(--dcf-math-padding-inline,\s*calc\(var\(--dcf-font-size\) \+ 0\.125rem\)\);/
    );
    expect(scss).toMatch(
      /&::part\(container\)\s*\{[^}]*position:\s*relative;[^}]*padding:\s*0 calc\(2 \* var\(--_dcf-math-toggle\) \+ 2 \* var\(--_dcf-math-toggle-gap\)\) 0 0;[^}]*min-height:\s*0;[^}]*\}/
    );
    expect(scss).toMatch(
      /--_dcf-math-toggle:\s*var\(\s*--dcf-math-toggle-size,\s*max\(1\.5rem,\s*calc\(var\(--_dcf-math-font-size\) \* 1\.75\)\)\s*\);/
    );
    expect(scss).toMatch(
      /&::part\(virtual-keyboard-toggle\),\s*&::part\(menu-toggle\)\s*\{[^}]*width:\s*var\(--_dcf-math-toggle\);[^}]*height:\s*var\(--_dcf-math-toggle\);[^}]*min-width:\s*var\(--_dcf-math-toggle\);[^}]*min-height:\s*var\(--_dcf-math-toggle\);[^}]*margin-right:\s*var\(--_dcf-math-toggle-gap\);/
    );
    for (const property of [
      '--dcf-math-font-size-small',
      '--dcf-math-font-size-default',
      '--dcf-math-font-size-large',
      '--dcf-math-padding-block',
      '--dcf-math-padding-inline',
      '--dcf-math-toggle-size',
      '--dcf-math-toggle-gap',
    ]) {
      expect(scss, `${property} is read as an overridable custom property with a default`).toMatch(
        new RegExp(`var\\(\\s*${property},`)
      );
    }
  });

  it('centers the keyboard and menu toggles vertically in the field at every size', () => {
    const scss = readFileSync(join(process.cwd(), 'src/math/components/math-input/math-input.component.scss'), 'utf8');
    expect(scss).toMatch(
      /math-field\s*\{[^}]*display:\s*flex;[^}]*flex-direction:\s*column;[^}]*justify-content:\s*center;/
    );
    expect(scss).toMatch(
      /&::part\(virtual-keyboard-toggle\),\s*&::part\(menu-toggle\)\s*\{[^}]*position:\s*absolute;[^}]*top:\s*50%;[^}]*transform:\s*translateY\(-50%\);/
    );
    expect(scss).toMatch(/&::part\(menu-toggle\)\s*\{\s*right:\s*0;\s*\}/);
    expect(scss).toMatch(
      /&::part\(virtual-keyboard-toggle\)\s*\{\s*right:\s*calc\(var\(--_dcf-math-toggle\) \+ var\(--_dcf-math-toggle-gap\)\);\s*\}/
    );
  });

  it('keeps no second focus indicator in the math stylesheet', () => {
    const scss = readFileSync(join(process.cwd(), 'src/math/components/math-input/math-input.component.scss'), 'utf8');
    expect(scss).not.toMatch(/:focus-within/);
    expect(scss).not.toMatch(/outline\s*:/);
    expect(scss).not.toMatch(/box-shadow\s*:/);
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

  it('adds a translated, keyboard-accessible close button to the virtual keyboard and returns focus to the field', async () => {
    const translate = fixture.debugElement.injector.get(TranslateService);
    translate.setTranslation('en', libEn, true);
    translate.setTranslation('pt', libPt, true);
    await firstValueFrom(translate.use('en'));
    const keyboard = new FakeVirtualKeyboard();
    await bindVirtualKeyboard(keyboard);
    const field = fixture.nativeElement.querySelector('math-field') as HTMLElement;
    field.tabIndex = 0;
    field.focus();
    keyboard.open();
    await Promise.resolve();

    const buttons = document.querySelectorAll<HTMLButtonElement>(`.${MATH_KEYBOARD_CLOSE_CLASS}`);
    expect(buttons).toHaveLength(1);
    const button = buttons[0];
    expect(button.parentElement).toBe(document.body);
    expect(button.tagName).toBe('BUTTON');
    expect(button.type).toBe('button');
    expect(button.getAttribute('aria-label')).toBe('Close virtual keyboard');
    expect(button.title).toBe('Close virtual keyboard');
    expect(button.getAttribute('aria-keyshortcuts')).toBe('Escape');
    expect(button.textContent?.trim().length).toBeGreaterThan(0);

    button.focus();
    expect(document.activeElement).toBe(button);
    await firstValueFrom(translate.use('pt'));
    await vi.waitFor(() => expect(button.getAttribute('aria-label')).toBe('Fechar teclado virtual'));
    expect(button.title).toBe('Fechar teclado virtual');

    button.click();
    expect(keyboard.hide).toHaveBeenCalledTimes(1);
    expect(keyboard.visible).toBe(false);
    expect(document.activeElement).toBe(field);
    expect(document.querySelector(`.${MATH_KEYBOARD_CLOSE_CLASS}`)).toBeNull();
  });

  it('closes the virtual keyboard on Escape and returns focus to the field', async () => {
    const keyboard = new FakeVirtualKeyboard();
    await bindVirtualKeyboard(keyboard);
    const field = fixture.nativeElement.querySelector('math-field') as HTMLElement;
    field.tabIndex = 0;
    field.focus();
    keyboard.open();

    const escape = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    field.dispatchEvent(escape);
    expect(escape.defaultPrevented).toBe(true);
    expect(keyboard.hide).toHaveBeenCalledTimes(1);
    expect(keyboard.visible).toBe(false);
    expect(document.activeElement).toBe(field);

    keyboard.open();
    field.dispatchEvent(new KeyboardEvent('keydown', { key: 'a', bubbles: true, cancelable: true }));
    expect(keyboard.visible).toBe(true);
    expect(keyboard.hide).toHaveBeenCalledTimes(1);
  });

  it('closes the virtual keyboard and detaches its listeners when the component is destroyed', async () => {
    const keyboard = new FakeVirtualKeyboard();
    await bindVirtualKeyboard(keyboard);
    keyboard.open();
    expect(keyboard.visible).toBe(true);
    expect(keyboard.listenerCount('virtual-keyboard-toggle')).toBe(1);
    expect(keyboard.listenerCount('before-virtual-keyboard-toggle')).toBe(1);
    expect(keyboard.listenerCount('geometrychange')).toBe(1);

    await component.ngOnDestroy();

    expect(keyboard.hide).toHaveBeenCalledTimes(1);
    expect(keyboard.visible).toBe(false);
    expect(keyboard.listenerCount('virtual-keyboard-toggle')).toBe(0);
    expect(keyboard.listenerCount('before-virtual-keyboard-toggle')).toBe(0);
    expect(keyboard.listenerCount('geometrychange')).toBe(0);
    expect(document.querySelector('.ML__keyboard')).toBeNull();
    expect(document.querySelector('.dcf-math-keyboard-close')).toBeNull();
  });

  it('closes the global virtual keyboard when the router starts leaving the page', async () => {
    const keyboard = new FakeVirtualKeyboard();
    await bindVirtualKeyboard(keyboard);
    keyboard.open();
    expect(keyboard.visible).toBe(true);

    void TestBed.inject(Router)
      .navigateByUrl('/leaving-math-page')
      .catch(() => undefined);

    await vi.waitFor(() => expect(keyboard.hide).toHaveBeenCalledTimes(1));
    expect(keyboard.visible).toBe(false);
    expect(document.querySelector('.dcf-math-keyboard-close')).toBeNull();
  });
});
