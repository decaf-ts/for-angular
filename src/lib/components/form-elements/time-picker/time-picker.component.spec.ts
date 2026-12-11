import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { FormControl, FormGroup } from '@angular/forms';
import { DcfTimePickerComponent } from './time-picker.component';
import { timePickerTheme } from './theme';
import { TranslateModule } from '@ngx-translate/core';

describe('DcfTimePickerComponent', () => {
  let fixture: ComponentFixture<DcfTimePickerComponent>;
  let component: DcfTimePickerComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideRouter([])],
      imports: [DcfTimePickerComponent, TranslateModule.forRoot()],
    }).compileComponents();
    fixture = TestBed.createComponent(DcfTimePickerComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('name', 'meeting-time');
    fixture.detectChanges();
  });

  afterEach(() => fixture.destroy());

  it('creates', () => expect(component).toBeTruthy());

  it('renders ngx-decaf-label when label is provided', () => {
    fixture.componentRef.setInput('label', 'Meeting Time');
    fixture.detectChanges();
    const labelEl = fixture.nativeElement.querySelector('ngx-decaf-label');
    expect(labelEl).toBeTruthy();
    expect(labelEl.textContent).toContain('Meeting Time');
  });

  it('renders input element', () => {
    expect(fixture.nativeElement.querySelector('input')).toBeTruthy();
  });

  it('accepts a default time (WithDefault story)', () => {
    fixture.componentRef.setInput('defaultTime', '14:30');
    expect(component.defaultTime()).toBe('14:30');
  });

  describe('timePickerTheme contract', () => {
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
      expectSlotRendered(timePickerTheme.readonlyGroup);
      expectSlotRendered(timePickerTheme.readonlyText);
    });

    it('renders the standalone branch slots: group wrapper, clear button, icons and hint', () => {
      fixture.componentRef.setInput('value', '14:30');
      fixture.componentRef.setInput('hint', 'Pick a time');
      fixture.detectChanges();
      expectSlotRendered(timePickerTheme.group.standalone);
      expectSlotRendered(timePickerTheme.clearButton);
      expectSlotRendered(timePickerTheme.clearIcon);
      expectSlotRendered(timePickerTheme.iconWrap);
      expectSlotRendered(timePickerTheme.icon);
      expectSlotRendered(timePickerTheme.hint);
    });

    it('renders the form-group branch slots: group wrapper, clear button, icons and hint', () => {
      fixture.componentRef.setInput(
        'formGroup',
        new FormGroup({ 'meeting-time': new FormControl('') })
      );
      fixture.componentRef.setInput('value', '14:30');
      fixture.componentRef.setInput('hint', 'Pick a time');
      fixture.detectChanges();
      expectSlotRendered(timePickerTheme.group.form);
      expectSlotRendered(timePickerTheme.clearButton);
      expectSlotRendered(timePickerTheme.clearIcon);
      expectSlotRendered(timePickerTheme.iconWrap);
      expectSlotRendered(timePickerTheme.icon);
      expectSlotRendered(timePickerTheme.hint);
    });
  });

  it('standalone invalid field has no aria-describedby pointing to a missing id', () => {
    fixture.componentRef.setInput('error', true);
    fixture.detectChanges();
    const described = Array.from(fixture.nativeElement.querySelectorAll('[aria-describedby]')) as HTMLElement[];
    const renderedIds = new Set(
      Array.from(fixture.nativeElement.querySelectorAll('[id]')).map((el) => (el as HTMLElement).id)
    );
    // Standalone (no crud-field host) no error element renders, so the `<name>-error` id
    // must not exist and no aria-describedby reference may dangle.
    expect(fixture.nativeElement.querySelector('#meeting-time-error')).toBeNull();
    const invalid = Array.from(fixture.nativeElement.querySelectorAll('[aria-invalid="true"]'));
    expect(invalid.length, 'error state did not render on any element').toBeGreaterThan(0);
    for (const el of described) {
      for (const id of (el.getAttribute('aria-describedby') ?? '').split(/\s+/).filter(Boolean)) {
        expect(renderedIds.has(id), `dangling aria-describedby reference: ${id}`).toBe(true);
      }
    }
  });
});
