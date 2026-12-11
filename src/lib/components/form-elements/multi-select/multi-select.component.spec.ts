import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { DcfMultiSelectComponent } from './multi-select.component';
import { multiSelectTheme } from './theme';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

describe('DcfMultiSelectComponent', () => {
  let fixture: ComponentFixture<DcfMultiSelectComponent>;
  let component: DcfMultiSelectComponent;

  const options = [
    { value: 'a', text: 'Alpha' },
    { value: 'b', text: 'Beta' },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideRouter([])],
      imports: [DcfMultiSelectComponent, TranslateModule.forRoot()],
    }).compileComponents();
    fixture = TestBed.createComponent(DcfMultiSelectComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('name', 'opts');
    fixture.componentRef.setInput('options', options);
    fixture.detectChanges();
  });

  it('creates', () => expect(component).toBeTruthy());

  it('renders ngx-decaf-label when label is provided', () => {
    fixture.componentRef.setInput('label', 'Categories');
    fixture.detectChanges();
    const labelEl = fixture.nativeElement.querySelector('ngx-decaf-label');
    expect(labelEl).toBeTruthy();
    expect(labelEl.textContent).toContain('Categories');
  });

  it('initialises with defaultSelected', () => {
    fixture.componentRef.setInput('selected', ['a']);
    component.ngOnInit();
    expect(component.selectedOptions()).toContain('a');
  });

  it('toggles option on handleSelect', () => {
    component.handleSelect('b');
    expect(component.selectedOptions()).toContain('b');
    component.handleSelect('b');
    expect(component.selectedOptions()).not.toContain('b');
  });

  it('opens dropdown on Enter key on trigger', () => {
    const trigger = fixture.nativeElement.querySelector('[tabindex="0"]') as HTMLElement;
    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    fixture.detectChanges();
    expect(component.isOpen()).toBe(true);
  });

  it('opens dropdown on Space key on trigger', () => {
    const trigger = fixture.nativeElement.querySelector('[tabindex="0"]') as HTMLElement;
    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
    fixture.detectChanges();
    expect(component.isOpen()).toBe(true);
  });

  it('closes dropdown on Escape key in dropdown', () => {
    component.isOpen.set(true);
    fixture.detectChanges();
    // tabindex elements when open (no selections): [0]=trigger, [1]=dropdown container, [2+]=option rows
    const allTabbed = fixture.nativeElement.querySelectorAll('[tabindex="0"]') as NodeListOf<HTMLElement>;
    const dropdownContainer = allTabbed[1];
    dropdownContainer?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();
    expect(component.isOpen()).toBe(false);
  });

  it('selects option on Enter key on option row', () => {
    component.isOpen.set(true);
    fixture.detectChanges();
    // Options are activedescendant targets (tabindex=-1); the first row carries role=option.
    const firstOptionRow = fixture.nativeElement.querySelector('[role="option"]') as HTMLElement | null;
    firstOptionRow?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    fixture.detectChanges();
    expect(component.selectedOptions().length).toBeGreaterThan(0);
  });

  it('maps selected values to their texts (Preselected story)', () => {
    fixture.componentRef.setInput('selected', ['a']);
    component.ngOnInit();
    expect(component.selectedValuesText).toEqual(['Alpha']);
  });

  it('omits unknown values and empty labels when translatable', () => {
    fixture.componentRef.setInput('translatable', true);
    fixture.componentRef.setInput('options', [{ value: 'empty', text: '' }]);
    component.selectedOptions.set(['unknown', 'empty']);
    fixture.detectChanges();
    expect(component.selectedValuesText).toEqual([]);
  });

  it('updates selected chips on language switch when translatable and preserves literal labels otherwise', async () => {
    const translate = TestBed.inject(TranslateService);
    const key = 'date.weekdays.monday';
    translate.setTranslation('en', { [key]: 'Monday' });
    translate.setTranslation('pt', { [key]: 'Segunda-feira' });
    translate.use('en');
    fixture.componentRef.setInput('options', [{ value: '1', text: key }]);
    fixture.componentRef.setInput('translatable', true);
    component.handleSelect('1');
    fixture.autoDetectChanges();

    const host = fixture.nativeElement as HTMLElement;
    const chipText = () => host.querySelector('[role="combobox"] span.flex-initial')?.textContent?.trim();
    expect(chipText()).toBe('Monday');

    translate.use('pt');
    await fixture.whenStable();
    expect(chipText()).toBe('Segunda-feira');

    fixture.componentRef.setInput('readonly', true);
    await fixture.whenStable();
    translate.use('en');
    await fixture.whenStable();
    expect(host.textContent?.trim()).toBe('Monday');

    fixture.componentRef.setInput('translatable', false);
    await fixture.whenStable();
    translate.use('pt');
    await fixture.whenStable();
    expect(host.textContent?.trim()).toBe(key);
    fixture.componentRef.setInput('readonly', false);
    await fixture.whenStable();
    expect(chipText()).toBe(key);
  });

  it('does not open the dropdown when disabled (Disabled story)', () => {
    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();
    component.toggleDropdown();
    expect(component.isOpen()).toBe(false);
  });

  it('removes a selected option and emits the new selection', () => {
    fixture.componentRef.setInput('selected', ['a', 'b']);
    component.ngOnInit();
    const emitted: (string | number)[][] = [];
    component.selectionChangeEvent.subscribe((next) => emitted.push(next));
    component.removeOption('a');
    expect(component.selectedOptions()).toEqual(['b']);
    expect(emitted).toEqual([['b']]);
  });

  describe('multiSelectTheme contract', () => {
    it('should resolve the trigger classes from the theme for the default and disabled states', () => {
      fixture.detectChanges();
      for (const token of multiSelectTheme.trigger.base.split(' ')) {
        expect(component.triggerClasses).toContain(token);
      }
      for (const token of multiSelectTheme.trigger.default.split(' ')) {
        expect(component.triggerClasses).toContain(token);
      }

      fixture.componentRef.setInput('disabled', true);
      fixture.detectChanges();
      for (const token of multiSelectTheme.trigger.disabled.split(' ')) {
        expect(component.triggerClasses).toContain(token);
      }
    });

    it('should resolve the error trigger classes from the theme when the control is invalid', () => {
      fixture.componentRef.setInput('error', true);
      fixture.detectChanges();
      for (const token of multiSelectTheme.trigger.error.split(' ')) {
        expect(component.triggerClasses).toContain(token);
      }
    });

    it('keeps a single focus indicator on the bordered trigger: browser outline suppressed, strong border and ring width', () => {
      fixture.detectChanges();
      expect(component.triggerClasses).toContain('focus:outline-hidden');
      expect(component.triggerClasses).toContain('focus:ring-3');
      expect(component.triggerClasses).toContain('focus:ring-primary-500/20');
      expect(component.triggerClasses).toContain('focus:border-primary-500');
      expect(component.triggerClasses).toContain('dark:focus:border-primary-300');
      fixture.componentRef.setInput('error', true);
      fixture.detectChanges();
      expect(component.triggerClasses).toContain('focus:outline-hidden');
      expect(component.triggerClasses).toContain('focus:ring-3');
      expect(component.triggerClasses).toContain('focus:ring-error-500/20');
      expect(component.triggerClasses).toContain('focus:border-error-300');
    });

    it('paints the trigger classes on the element that actually receives focus', () => {
      fixture.detectChanges();
      const combobox = fixture.nativeElement.querySelector('[role="combobox"]') as HTMLElement;
      expect(combobox).toBeTruthy();
      expect(combobox.getAttribute('tabindex')).toBe('0');
      for (const token of multiSelectTheme.trigger.base.split(' ')) {
        expect(combobox.classList.contains(token)).toBe(true);
      }
      expect(combobox.classList.contains('focus:ring-3')).toBe(true);
      expect(combobox.classList.contains('focus:border-primary-500')).toBe(true);
      // The old markup nested the focusable wrapper around an unfocusable box; the ring never matched.
      expect(combobox.querySelector('[role="combobox"]')).toBeNull();

      fixture.componentRef.setInput('disabled', true);
      fixture.detectChanges();
      expect(combobox.getAttribute('tabindex')).toBe('-1');
    });

    it('should append the open rotation to the chevron while the dropdown is open', () => {
      component.toggleDropdown();
      expect(component.chevronClasses).toContain(multiSelectTheme.chevron);
      expect(component.chevronClasses).toContain(multiSelectTheme.chevronOpen);
    });

    it('should render the AA placeholder palette and normalise the chip and chevron glyph sizes', () => {
      const placeholder = fixture.nativeElement.querySelector('span.select-none') as HTMLElement;
      expect(placeholder).toBeTruthy();
      for (const token of ['text-gray-500', 'dark:text-white/50'])
        expect(placeholder.classList.contains(token)).toBe(true);
      expect(placeholder.className).not.toContain('text-gray-400');
      expect(placeholder.className).not.toContain('dark:text-gray-100');

      const chevron = fixture.nativeElement.querySelector('button[aria-expanded] svg') as SVGElement;
      expect(chevron.getAttribute('width')).toBe('18');

      component.selectedOptions.set(['a']);
      fixture.detectChanges();
      const chipRemove = fixture.nativeElement.querySelector('[role="button"]') as HTMLElement;
      expect(chipRemove).toBeTruthy();
      for (const token of multiSelectTheme.chipRemove.split(' ')) {
        expect(chipRemove.classList.contains(token), `missing ${token}`).toBe(true);
      }
      expect(chipRemove.classList.contains('focus-visible:outline-2')).toBe(true);
      const chipSvg = chipRemove.querySelector('svg') as SVGElement;
      expect(chipSvg.getAttribute('width')).toBe('14');
    });

    it('should resolve option accents from the theme for selected and unselected values', () => {
      component.selectedOptions.set(['a']);
      expect(component.optionStateClasses('a')).toBe(multiSelectTheme.optionSelected);
      expect(component.optionStateClasses('b')).toBe(multiSelectTheme.optionUnselected);
    });

    it('should render the dropdown panel and option rows with the theme classes', async () => {
      component.toggleDropdown();
      fixture.detectChanges();
      await Promise.resolve();
      fixture.detectChanges();
      const panel = fixture.nativeElement.querySelector('[class*="z-40"]');
      expect(panel).toBeTruthy();
      for (const token of multiSelectTheme.dropdown.split(' ')) {
        expect(panel.className).toContain(token);
      }
      const option = panel.querySelector('[class*="cursor-pointer"]');
      expect(option).toBeTruthy();
      for (const token of multiSelectTheme.option.split(' ')) {
        expect(option.className).toContain(token);
      }
    });
  });

  it('option semantics: role=option, aria-selected, per-option ids and activedescendant (C13)', async () => {
    fixture.componentRef.setInput('label', 'Tags');
    fixture.componentRef.setInput('selected', ['a']);
    component.ngOnInit();
    fixture.detectChanges();
    fixture.detectChanges();

    const trigger = fixture.nativeElement.querySelector('[role="combobox"]') as HTMLElement;
    expect(trigger).toBeTruthy();
    trigger.click();
    fixture.detectChanges();
    fixture.detectChanges();

    const opts = Array.from(fixture.nativeElement.querySelectorAll('[role="option"]')) as HTMLElement[];
    expect(opts.length).toBe(2);
    const inputId = trigger.getAttribute('id') ?? '';
    for (let i = 0; i < opts.length; i++) {
      expect(opts[i].id).toBe(`${inputId}-option-${i}`);
    }
    expect(opts[0].getAttribute('aria-selected')).toBe('true');
    expect(opts[1].getAttribute('aria-selected')).toBe('false');
    expect(trigger.getAttribute('aria-activedescendant')).toBe(`${inputId}-option-0`);
  });

  it('keyboard model: arrows wrap, home/end jump, escape closes and refocuses (C14)', () => {
    const trigger = fixture.nativeElement.querySelector('[role="combobox"]') as HTMLElement;
    trigger.click();
    fixture.detectChanges();

    const openOptions = () => Array.from(fixture.nativeElement.querySelectorAll('[role="option"]')) as HTMLElement[];
    expect(openOptions().length).toBe(2);
    expect(trigger.getAttribute('aria-activedescendant')).toBe(`${trigger.id}-option-0`);

    // ArrowDown wraps: 0 -> 1 -> 0
    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    fixture.detectChanges();
    expect(trigger.getAttribute('aria-activedescendant')).toBe(`${trigger.id}-option-1`);
    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    fixture.detectChanges();
    expect(trigger.getAttribute('aria-activedescendant')).toBe(`${trigger.id}-option-0`);

    // ArrowUp wraps backwards: 0 -> 1
    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }));
    fixture.detectChanges();
    expect(trigger.getAttribute('aria-activedescendant')).toBe(`${trigger.id}-option-1`);

    // Home / End jump to first / last
    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
    fixture.detectChanges();
    expect(trigger.getAttribute('aria-activedescendant')).toBe(`${trigger.id}-option-0`);
    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }));
    fixture.detectChanges();
    expect(trigger.getAttribute('aria-activedescendant')).toBe(`${trigger.id}-option-1`);

    // Escape closes and returns focus to the combobox input
    (openOptions()[1] as HTMLElement).dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();
    expect(component.isOpen()).toBe(false);
    expect(document.activeElement).toBe(trigger);
  });

  it('enter selects once through the same path as click (C15)', () => {
    const emitted: unknown[] = [];
    component.selectionChangeEvent.subscribe((event) => emitted.push(event));
    const selectSpy = vi.spyOn(component, 'handleSelect');

    const trigger = fixture.nativeElement.querySelector('[role="combobox"]') as HTMLElement;
    trigger.click();
    fixture.detectChanges();
    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    fixture.detectChanges();
    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    fixture.detectChanges();

    expect(selectSpy).toHaveBeenCalledTimes(1);
    expect(component.selectedOptions()).toContain('b');
    expect(emitted.length).toBe(1);
  });

  it('raises the dropdown wrapper above sibling fields only while open', () => {
    const wrapper = fixture.nativeElement.querySelector('.z-20') as HTMLElement;
    expect(wrapper).toBeTruthy();
    expect(wrapper.classList.contains('z-30')).toBe(false);
    const trigger = fixture.nativeElement.querySelector('[role="combobox"]') as HTMLElement;
    trigger.click();
    fixture.detectChanges();
    expect(wrapper.classList.contains('z-30')).toBe(true);
  });

  it('renders the field error through ngx-decaf-field-error while standalone and error is set', () => {
    fixture.componentRef.setInput('hint', 'This field is invalid');
    fixture.componentRef.setInput('error', true);
    fixture.detectChanges();
    const alertEl = fixture.nativeElement.querySelector('ngx-decaf-field-error [role="alert"]');
    expect(alertEl).toBeTruthy();
    expect(alertEl.id).toBe('opts-error');
    const control = fixture.nativeElement.querySelector('[role="combobox"]');
    expect(control.getAttribute('aria-invalid')).toBe('true');
    expect(control.getAttribute('aria-describedby')).toBe('opts-error');
  });
});
