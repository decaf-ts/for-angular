import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { FormControl, FormGroup } from '@angular/forms';
import { DcfTextAreaComponent } from './text-area.component';
import { textAreaTheme } from './theme';
import { TranslateModule } from '@ngx-translate/core';
import type {
  InputInputEventDetail,
  InputChangeEventDetail,
} from '../../../directives/form-field/form-field.directive';

describe('DcfTextAreaComponent', () => {
  let fixture: ComponentFixture<DcfTextAreaComponent>;
  let component: DcfTextAreaComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideRouter([])],
      imports: [DcfTextAreaComponent, TranslateModule.forRoot()],
    }).compileComponents();
    fixture = TestBed.createComponent(DcfTextAreaComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('name', 'bio');
    fixture.detectChanges();
  });

  it('creates', () => expect(component).toBeTruthy());

  it('renders ngx-decaf-label when label is provided', () => {
    fixture.componentRef.setInput('label', 'Biography');
    fixture.detectChanges();
    const labelEl = fixture.nativeElement.querySelector('ngx-decaf-label');
    expect(labelEl).toBeTruthy();
    expect(labelEl.textContent).toContain('Biography');
  });

  it('updates value on input and emits inputEvent', () => {
    let emittedDetail: InputInputEventDetail | undefined;
    component.inputEvent.subscribe((d) => (emittedDetail = d));

    const ta = fixture.nativeElement.querySelector('textarea');
    ta.value = 'hello';
    ta.dispatchEvent(new Event('input'));
    expect(component.value()).toBe('hello');
    expect(emittedDetail?.value).toBe('hello');
  });

  it('handles change event and emits changeEvent', () => {
    let emittedDetail: InputChangeEventDetail | { value: Array<string | number> } | undefined;
    component.changeEvent.subscribe((d) => (emittedDetail = d));

    const ta = fixture.nativeElement.querySelector('textarea');
    ta.value = 'updated';
    ta.dispatchEvent(new Event('change'));
    expect(component.value()).toBe('updated');
    expect(emittedDetail?.value).toBe('updated');
  });

  it('handles blur and focus events', () => {
    let blurred = false;
    let focused = false;
    component.blurEvent.subscribe(() => (blurred = true));
    component.focusEvent.subscribe(() => (focused = true));

    const ta = fixture.nativeElement.querySelector('textarea');
    ta.dispatchEvent(new FocusEvent('focus'));
    expect(focused).toBe(true);
    ta.dispatchEvent(new FocusEvent('blur'));
    expect(blurred).toBe(true);
  });

  it('shows hint', () => {
    fixture.componentRef.setInput('hint', 'Max 200 chars');
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Max 200 chars');
  });

  it('keeps the hint and renders no field error when invalid', () => {
    fixture.componentRef.setInput('error', true);
    fixture.componentRef.setInput('hint', 'Max 200 chars');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('ngx-decaf-field-error')).toBeNull();
    expect(fixture.nativeElement.textContent).toContain('Max 200 chars');
  });

  it('applies disabled classes via elementClass', () => {
    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();
    expect(component.elementClass).toContain('cursor-not-allowed');
  });

  it('clears value when handleClearValue is called', () => {
    fixture.componentRef.setInput('value', 'some text');
    fixture.detectChanges();
    component.handleClearValue();
    expect(component.value()).toBeUndefined();
  });

  it('reflects cols, rows, and autoGrow inputs', () => {
    fixture.componentRef.setInput('cols', 10);
    fixture.componentRef.setInput('rows', 5);
    fixture.componentRef.setInput('autoGrow', true);
    fixture.detectChanges();
    expect(component.cols()).toBe(10);
    expect(component.rows()).toBe(5);
    expect(component.autoGrow()).toBe(true);
  });

  it('focuses the control when autofocus is true and leaves it unfocused when false', async () => {
    const control = fixture.nativeElement.querySelector('textarea') as HTMLTextAreaElement;
    fixture.componentRef.setInput('autofocus', false);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(document.activeElement).not.toBe(control);
    fixture.componentRef.setInput('autofocus', true);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(document.activeElement).toBe(control);
  });

  it('handles blur and focus', () => {
    vi.spyOn(component.blurEvent, 'emit');
    vi.spyOn(component.focusEvent, 'emit');
    component.handleBlur(new FocusEvent('blur'));
    expect(component.blurEvent.emit).toHaveBeenCalled();
    component.handleFocus(new FocusEvent('focus'));
    expect(component.focusEvent.emit).toHaveBeenCalled();
  });

  describe('textAreaTheme contract', () => {
    /**
     * @description Finds the rendered element carrying every class token of a theme slot.
     * @summary Scans the fixture subtree for an element whose class list contains all tokens
     * of the given class string, proving the slot renders token-complete through the DOM.
     * @param {string} classes - The theme slot class string.
     * @return {HTMLElement | null} The matching element, or null when absent.
     */
    function elementWithClasses(classes: string): HTMLElement | null {
      const tokens = classes.split(' ');
      const all = Array.from(fixture.nativeElement.querySelectorAll('*')) as HTMLElement[];
      return all.find((el) => tokens.every((token) => el.classList.contains(token))) ?? null;
    }

    /**
     * @description Asserts a theme slot renders token-complete on a single element.
     * @param {string} classes - The theme slot class string.
     * @return {void} Throws when no element carries every token.
     */
    function expectSlotRendered(classes: string): void {
      const el = elementWithClasses(classes);
      expect(el, `slot not rendered: "${classes}"`).toBeTruthy();
      for (const token of classes.split(' ')) {
        expect(el?.classList.contains(token)).toBe(true);
      }
    }

    it('renders the readonly branch slots', () => {
      fixture.componentRef.setInput('readonly', true);
      fixture.detectChanges();
      expectSlotRendered(textAreaTheme.readonlyGroup);
      expectSlotRendered(textAreaTheme.readonlyText);
    });

    it('renders the standalone branch slots: group wrapper, clear button and icon', () => {
      fixture.componentRef.setInput('value', 'some text');
      fixture.detectChanges();
      expectSlotRendered(textAreaTheme.group.standalone);
      expectSlotRendered(textAreaTheme.clearButton);
      expectSlotRendered(textAreaTheme.clearIcon);
    });

    it('renders the form-group branch slots: group wrapper, clear button and icon', () => {
      fixture.componentRef.setInput('formGroup', new FormGroup({ bio: new FormControl('') }));
      fixture.componentRef.setInput('value', 'some text');
      fixture.detectChanges();
      expectSlotRendered(textAreaTheme.group.form);
      expectSlotRendered(textAreaTheme.clearButton);
      expectSlotRendered(textAreaTheme.clearIcon);
    });

    it('keeps the neutral hint slot and renders no field error when invalid', () => {
      fixture.componentRef.setInput('hint', 'Max 200 chars');
      fixture.detectChanges();
      expectSlotRendered(textAreaTheme.hint);
      expect(fixture.nativeElement.querySelector('ngx-decaf-field-error')).toBeNull();

      fixture.componentRef.setInput('error', true);
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('ngx-decaf-field-error')).toBeNull();
      expectSlotRendered(textAreaTheme.hint);
    });
  });

  it('standalone invalid field has no aria-describedby pointing to a missing id', () => {
    fixture.componentRef.setInput('label', 'Bio');
    fixture.componentRef.setInput('error', true);
    fixture.detectChanges();
    const described = Array.from(fixture.nativeElement.querySelectorAll('[aria-describedby]')) as HTMLElement[];
    const renderedIds = new Set(
      Array.from(fixture.nativeElement.querySelectorAll('[id]')).map((el) => (el as HTMLElement).id)
    );
    // Standalone (no crud-field host) no error element renders, so the `<name>-error` id
    // must not exist and no aria-describedby reference may dangle.
    expect(fixture.nativeElement.querySelector('#bio-error')).toBeNull();
    const invalid = Array.from(fixture.nativeElement.querySelectorAll('[aria-invalid="true"]'));
    expect(invalid.length, 'error state did not render on any element').toBeGreaterThan(0);
    for (const el of described) {
      for (const id of (el.getAttribute('aria-describedby') ?? '').split(/\s+/).filter(Boolean)) {
        expect(renderedIds.has(id), `dangling aria-describedby reference: ${id}`).toBe(true);
      }
    }
  });
});
