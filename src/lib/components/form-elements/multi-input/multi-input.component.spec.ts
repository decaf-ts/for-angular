import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, Validators } from '@angular/forms';
import { provideRouter } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { DCF_CRUD_FIELD_HOST } from '../../../shared/tokens';
import { DcfMultiInputComponent } from './multi-input.component';
import { multiInputTheme } from './theme';

describe('DcfMultiInputComponent', () => {
  let fixture: ComponentFixture<DcfMultiInputComponent>;
  let component: DcfMultiInputComponent;

  /**
   * Asserts one theme slot through the rendered DOM: ONE element must carry every
   * token of the slot string (decaf-angular-testing theme contract helper).
   */
  function expectSlotRendered(slot: string): void {
    const tokens = slot.split(/\s+/).filter(Boolean);
    const matches = Array.from(fixture.nativeElement.querySelectorAll('*') as NodeListOf<Element>).filter((el) =>
      tokens.every((token) => el.classList.contains(token))
    );
    expect(matches.length, `no element carries every token of: ${slot}`).toBeGreaterThan(0);
  }

  /**
   * Finds the element carrying every class token of a theme slot, or null when absent.
   */
  function elementWithClasses(slot: string): HTMLElement | null {
    const tokens = slot.split(/\s+/).filter(Boolean);
    const all = Array.from(fixture.nativeElement.querySelectorAll('*')) as HTMLElement[];
    return all.find((el) => tokens.every((token) => el.classList.contains(token))) ?? null;
  }

  /** Returns the rendered row inputs in order. */
  function rowInputs(): HTMLInputElement[] {
    return Array.from(fixture.nativeElement.querySelectorAll('input')) as HTMLInputElement[];
  }

  /** Types a value into one row and flushes change detection. */
  function typeRow(index: number, value: string): void {
    const input = rowInputs()[index];
    input.value = value;
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideRouter([])],
      imports: [DcfMultiInputComponent, TranslateModule.forRoot()],
    }).compileComponents();
    fixture = TestBed.createComponent(DcfMultiInputComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('name', 'tags');
    fixture.detectChanges();
  });

  it('creates', () => expect(component).toBeTruthy());

  it('carries the AA placeholder palette on the row input and a focusable 16px row action', () => {
    const input = rowInputs()[0];
    for (const token of ['placeholder:text-gray-500', 'dark:placeholder:text-white/50'])
      expect(input.classList.contains(token)).toBe(true);
    expect(input.className).not.toContain('placeholder:text-gray-400');
    expect(input.className).not.toContain('placeholder:text-white/30');

    // The remove affordance only renders past the last-row invariant (one row stays undeletable).
    fixture.componentRef.setInput('value', ['alpha', 'beta']);
    fixture.detectChanges();
    const remove = fixture.nativeElement.querySelector('button.dcf-multi-input-remove') as HTMLElement;
    expect(remove).toBeTruthy();
    for (const token of multiInputTheme.removeButton.split(' ')) {
      expect(remove.classList.contains(token), `missing ${token}`).toBe(true);
    }
    // The icon-as-button reset must not cancel the slot's focus-visible outline.
    expect(remove.classList.contains('outline-none')).toBe(false);
    expect((remove.querySelector('svg') as SVGElement).getAttribute('width')).toBe('16');
  });

  /** Returns the rendered row surfaces in order (direct children of the reorder group). */
  function rowSurfaces(): HTMLElement[] {
    return Array.from(fixture.nativeElement.querySelectorAll('ion-reorder-group > div')) as HTMLElement[];
  }

  it('keeps a single focus indicator per row: the surface owns the ring, the inner input has no outline', () => {
    const input = rowInputs()[0];
    input.focus();
    fixture.detectChanges();
    expect(multiInputTheme.row).toContain('focus-within:ring-3');
    expect(multiInputTheme.row).toContain('focus-within:outline-hidden');
    expect(component.rowStateClasses).toContain('focus-within:border-primary-500');
    expect(component.rowStateClasses).toContain('dark:focus-within:border-primary-300');
    expect(input.className).toContain('outline-hidden');
    expect(input.className).not.toContain('focus:ring-3');
  });

  it('keeps the outline suppressed and the state borders in the error and success focus states', () => {
    fixture.componentRef.setInput('error', true);
    fixture.detectChanges();
    expect(multiInputTheme.row).toContain('focus-within:outline-hidden');
    expect(component.rowStateClasses).toContain('focus-within:border-error-300');

    fixture.componentRef.setInput('error', false);
    fixture.componentRef.setInput('success', true);
    fixture.detectChanges();
    expect(component.rowStateClasses).toContain('focus-within:border-success-300');
  });

  it('paints the reference dark surface from the state entries, never from the base list', () => {
    // Rows share the text input reference: gray-900 enabled, gray-800 disabled.
    expect(component.rowStateClasses).toContain('dark:bg-gray-900');
    expect(multiInputTheme.rowStates.default).not.toContain('dark:bg-gray-950');

    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();
    expect(component.rowStateClasses).toContain('dark:bg-gray-800');
    expect(component.rowStateClasses).not.toContain('dark:bg-gray-900');
  });

  it('renders a 44px row surface that matches the text input height', () => {
    expect(multiInputTheme.row).toContain('h-11');
    expect(multiInputTheme.row).toContain('rounded-lg');
    expect(multiInputTheme.row).toContain('border');
    expect(multiInputTheme.reorderGroup).toContain('gap-2');
    expect(rowSurfaces().length).toBe(1);
    expect(rowSurfaces()[0].querySelector('input')).toBe(rowInputs()[0]);
  });

  it('renders one row per bound value', () => {
    fixture.componentRef.setInput('value', ['alpha', 'beta']);
    fixture.detectChanges();
    expect(rowInputs().length).toBe(2);
    expect(rowInputs()[0].value).toBe('alpha');
    expect(rowInputs()[1].value).toBe('beta');
  });

  it('commits the payload into the value model on every keystroke', () => {
    typeRow(0, 'alpha');
    expect(component.value()).toEqual(['alpha']);
  });

  it('filters blank rows out of the committed payload', () => {
    fixture.componentRef.setInput('value', ['alpha']);
    fixture.detectChanges();
    (fixture.nativeElement.querySelector('.dcf-button-add') as HTMLButtonElement).click();
    fixture.detectChanges();
    typeRow(1, 'beta');
    expect(component.value()).toEqual(['alpha', 'beta']);
    // clearing a row drops it from the payload but keeps the editing surface
    typeRow(1, '');
    expect(component.value()).toEqual(['alpha']);
    expect(rowInputs().length).toBe(2);
  });

  it('parses numbers when type is number', () => {
    fixture.componentRef.setInput('type', 'number');
    fixture.detectChanges();
    typeRow(0, '42');
    expect(component.value()).toEqual([42]);
  });

  it('emits inputEvent with the raw row value while typing', () => {
    const seen: string[] = [];
    component.inputEvent.subscribe((detail) => seen.push(detail.value as string));
    typeRow(0, 'abc');
    expect(seen).toEqual(['abc']);
  });

  it('adds an empty row through the add button and emits changeEvent', () => {
    typeRow(0, 'alpha');
    const changes: unknown[] = [];
    component.changeEvent.subscribe((detail) => changes.push((detail as { value: unknown }).value));
    const add = fixture.nativeElement.querySelector('.dcf-button-add') as HTMLButtonElement;
    add.click();
    fixture.detectChanges();
    expect(rowInputs().length).toBe(2);
    expect(rowInputs()[1].value).toBe('');
    expect(changes[changes.length - 1]).toEqual(['alpha']);
  });

  it('hides the add button at max and flips the counter to the reached palette', () => {
    fixture.componentRef.setInput('maxItems', 2);
    fixture.componentRef.setInput('value', ['alpha']);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.dcf-button-add')).toBeTruthy();
    expect(fixture.nativeElement.textContent).toContain('max_items');
    (fixture.nativeElement.querySelector('.dcf-button-add') as HTMLButtonElement).click();
    fixture.detectChanges();
    typeRow(1, 'beta');
    expect(fixture.nativeElement.querySelector('.dcf-button-add')).toBeNull();
    expect(fixture.nativeElement.textContent).toContain('max_items_reached');
    expectSlotRendered(multiInputTheme.maxMessage.reached);
  });

  it('renders a single row without an add button at max=1', () => {
    fixture.componentRef.setInput('maxItems', 1);
    fixture.detectChanges();
    expect(rowInputs().length).toBe(1);
    expect(fixture.nativeElement.querySelector('.dcf-button-add')).toBeNull();
  });

  it('removes a row through the trash affordance and keeps the last-row invariant', () => {
    fixture.componentRef.setInput('value', ['alpha', 'beta']);
    fixture.detectChanges();
    let changes = 0;
    component.changeEvent.subscribe(() => changes++);
    // the icon applies the removeButton class to its inner <button>
    let removeButtons = fixture.nativeElement.querySelectorAll('button.dcf-multi-input-remove');
    expect(removeButtons.length).toBe(2);
    removeButtons[0].click();
    fixture.detectChanges();
    expect(component.value()).toEqual(['beta']);
    expect(changes).toBe(1);

    // a single row hides its remove button; the last-row invariant runs through the handler
    expect(fixture.nativeElement.querySelectorAll('button.dcf-multi-input-remove').length).toBe(0);
    component.handleRemoveRow(0);
    fixture.detectChanges();
    // last-row invariant: the surface resets to one empty row with an empty payload
    expect(component.value()).toEqual([]);
    expect(rowInputs().length).toBe(1);
  });

  it('reorders rows through the ionReorderEnd event and commits the new order', () => {
    fixture.componentRef.setInput('value', ['alpha', 'beta', 'gamma']);
    fixture.detectChanges();
    let ordered: unknown;
    component.changeEvent.subscribe((detail) => (ordered = (detail as { value: unknown }).value));
    const group = fixture.nativeElement.querySelector('ion-reorder-group');
    group.dispatchEvent(new CustomEvent('ionReorderEnd', { detail: { from: 0, to: 2, complete: () => undefined } }));
    fixture.detectChanges();
    expect(component.value()).toEqual(['beta', 'gamma', 'alpha']);
    expect(ordered).toEqual(['beta', 'gamma', 'alpha']);
    expect(rowInputs().map((input) => input.value)).toEqual(['beta', 'gamma', 'alpha']);
  });

  it('moves a row through the keyboard path and focuses the landed handle', async () => {
    fixture.componentRef.setInput('value', ['alpha', 'beta']);
    fixture.detectChanges();
    const group = fixture.nativeElement.querySelector('ion-reorder-group');
    component.handleKeyReorder(
      { preventDefault: () => undefined, currentTarget: group } as unknown as KeyboardEvent,
      0,
      1
    );
    fixture.detectChanges();
    expect(component.value()).toEqual(['beta', 'alpha']);
    await new Promise((resolve) => setTimeout(resolve, 0));
    const handles = group.querySelectorAll('[data-multi-input-handle] button') as NodeListOf<HTMLButtonElement>;
    expect(document.activeElement).toBe(handles[1]);
  });

  it('renders the read branch as one line per value and - when empty', () => {
    fixture.componentRef.setInput('value', ['alpha', 'beta']);
    fixture.componentRef.setInput('operation', 'read');
    fixture.detectChanges();
    expect(rowInputs().length).toBe(0);
    expect(fixture.nativeElement.textContent).toContain('alpha');
    expect(fixture.nativeElement.textContent).toContain('beta');
    expectSlotRendered(multiInputTheme.readonlyGroup);

    fixture.componentRef.setInput('value', []);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('-');
  });

  it('renders the read branch for the readonly input regardless of operation', () => {
    fixture.componentRef.setInput('readonly', true);
    fixture.detectChanges();
    expect(rowInputs().length).toBe(0);
  });

  it('hides add, remove and reorder affordances when disabled', () => {
    fixture.componentRef.setInput('value', ['alpha', 'beta']);
    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.dcf-button-add')).toBeNull();
    expect(fixture.nativeElement.querySelector('.dcf-multi-input-remove')).toBeNull();
    expect(fixture.nativeElement.querySelector('[data-multi-input-handle]')).toBeNull();
    expect(rowInputs().every((input) => input.disabled)).toBe(true);
    expect(component.rowStateClasses).toContain('cursor-not-allowed');
  });

  it('omits the drag handles when ordenable is false', () => {
    fixture.componentRef.setInput('ordenable', false);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[data-multi-input-handle]')).toBeNull();
  });

  it('names every row input for accessibility and resolves the label for', () => {
    fixture.componentRef.setInput('label', 'Tags');
    fixture.componentRef.setInput('value', ['alpha', 'beta']);
    fixture.detectChanges();
    const inputs = rowInputs();
    inputs.forEach((input, index) => {
      expect(input.getAttribute('aria-label'), `row ${index} has no aria-label`).toContain(`${index + 1}`);
    });
    const labelFor = (fixture.nativeElement.querySelector('ngx-decaf-label label') as HTMLLabelElement)?.getAttribute(
      'for'
    );
    expect(labelFor).toBeTruthy();
    // no dangling associations: every `for` target must exist in the rendered DOM
    expect(fixture.nativeElement.querySelector(`#${labelFor}`)).toBe(inputs[0]);
    expect(fixture.nativeElement.querySelectorAll(`#${labelFor}`).length).toBe(1);
  });

  it('exposes the error state on the rows through aria-invalid and aria-describedby, with no dangling reference', () => {
    const ctrl = new FormControl('', { validators: Validators.required });
    fixture.componentRef.setInput('formControl', ctrl);
    fixture.componentRef.setInput('hint', 'One per line');
    ctrl.markAsTouched();
    fixture.detectChanges();
    const input = rowInputs()[0];
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('aria-describedby')).toBe(`${component.errorDomId()} ${component.helperDomId()}`);
    const renderedIds = new Set(
      Array.from(fixture.nativeElement.querySelectorAll('[id]')).map((el) => (el as HTMLElement).id)
    );
    expect(renderedIds.has(component.errorDomId()), 'own error element must carry the error id').toBe(true);
    expect(renderedIds.has(component.helperDomId()), 'the helper element must carry the helper id').toBe(true);
    expect(component.rowStateClasses).toContain('border-error-500');
  });

  it('keeps the hint visible next to the shared field error when invalid', () => {
    const ctrl = new FormControl('', { validators: Validators.required });
    fixture.componentRef.setInput('formControl', ctrl);
    fixture.componentRef.setInput('hint', 'One per line');
    ctrl.markAsTouched();
    fixture.detectChanges();
    expectSlotRendered(multiInputTheme.hint);
    const error = fixture.nativeElement.querySelector('ngx-decaf-field-error');
    expect(error).toBeTruthy();
    // real validation message: never a fallback to the helper text
    expect(error.textContent).toContain('required');
    expectSlotRendered(multiInputTheme.hint);
    expect(fixture.nativeElement.textContent).toContain('One per line');
  });

  it('inside a crud-field host renders no own error and the rows still point at the shared error id', () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: DCF_CRUD_FIELD_HOST, useValue: { inputId: () => 'tags-host' } }],
      imports: [DcfMultiInputComponent, TranslateModule.forRoot()],
    }).compileComponents();
    fixture = TestBed.createComponent(DcfMultiInputComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('name', 'tags');
    fixture.componentRef.setInput('hint', 'One per line');
    fixture.componentRef.setInput('error', true);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('ngx-decaf-field-error')).toBeNull();
    const input = rowInputs()[0];
    expect(input.getAttribute('aria-describedby')).toContain('tags-host-error');
  });

  it('carries every ungated theme slot in the edit-branch DOM', () => {
    fixture.componentRef.setInput('value', ['alpha', 'beta']);
    fixture.componentRef.setInput('maxItems', 5);
    fixture.detectChanges();
    [
      multiInputTheme.component,
      multiInputTheme.rowsList,
      multiInputTheme.reorderGroup,
      multiInputTheme.row,
      multiInputTheme.rowStates.default,
      multiInputTheme.rowInput,
      multiInputTheme.dragHandle,
      multiInputTheme.dragHandleButton,
      multiInputTheme.removeButton,
      multiInputTheme.buttonsRow,
      multiInputTheme.addButton,
      multiInputTheme.maxMessage.pending,
      multiInputTheme.maxMessageText,
      multiInputTheme.maxMessageContainer,
    ].forEach((slot) => expectSlotRendered(slot));
  });

  it('covers every row state palette through the component', () => {
    const expectState = (slot: string): void => {
      const row = rowSurfaces()[0];
      slot
        .split(/\s+/)
        .filter(Boolean)
        .forEach((token) => expect(row.classList.contains(token), `row is missing ${token}`).toBe(true));
    };
    expectState(multiInputTheme.rowStates.default);

    fixture.componentRef.setInput('error', true);
    fixture.detectChanges();
    expectState(multiInputTheme.rowStates.error);

    fixture.componentRef.setInput('error', false);
    fixture.componentRef.setInput('success', true);
    fixture.detectChanges();
    expectState(multiInputTheme.rowStates.success);

    fixture.componentRef.setInput('success', false);
    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();
    expectState(multiInputTheme.rowStates.disabled);
  });

  it('keeps the add button label on the add_first key while empty', () => {
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('add_first');
    typeRow(0, 'alpha');
    expect(fixture.nativeElement.textContent).not.toContain('add_first');
  });

  it('DcfMultiInputComponent theme input overrides every theme slot one level deep', () => {
    const read = (): Record<string, unknown> =>
      (component as unknown as { resolvedTheme: () => Record<string, unknown> }).resolvedTheme();
    expect(typeof (component as unknown as { theme: unknown }).theme).toBe('function');
    const defaults = read();
    const leaves: string[][] = [];
    const walk = (value: unknown, path: string[]): void => {
      if (typeof value === 'string') {
        leaves.push(path);
        return;
      }
      if (value && typeof value === 'object' && !Array.isArray(value)) {
        for (const [key, child] of Object.entries(value)) walk(child, [...path, key]);
      }
    };
    walk(defaults, []);
    expect(leaves.length).toBeGreaterThan(0);
    const valueAt = (source: unknown, path: string[]): unknown =>
      path.reduce<unknown>((acc, key) => (acc as Record<string, unknown>)[key], source);
    for (const path of leaves) {
      const override: Record<string, unknown> = {};
      let cursor = override;
      path.forEach((key, index) => {
        if (index === path.length - 1) {
          cursor[key] = 'theme-probe-slot';
        } else {
          cursor[key] = {};
          cursor = cursor[key] as Record<string, unknown>;
        }
      });
      fixture.componentRef.setInput('theme', override);
      fixture.detectChanges();
      expect(valueAt(read(), path), path.join('.')).toBe('theme-probe-slot');
      for (const other of leaves.filter((p) => p.join('.') !== path.join('.') && !(path.length > 2 && p.slice(0, 2).join('.') === path.slice(0, 2).join('.')))) {
        expect(valueAt(read(), other), `sibling ${other.join('.')}`).toBe(valueAt(defaults, other));
      }
    }
    fixture.componentRef.setInput('theme', undefined);
    fixture.detectChanges();
    expect(read()).toEqual(defaults);
  });
})
