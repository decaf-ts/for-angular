import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, Validators } from '@angular/forms';
import { provideRouter } from '@angular/router';
import { DcfMultiSelectComponent } from './multi-select.component';
import { multiSelectTheme } from './theme';
import { badgeTheme } from '../../badge/theme';
import { TranslateModule, TranslateParser, TranslateService } from '@ngx-translate/core';
import { I18nParser } from '../../../i18n/Loader';
import libEn from '../../../i18n/data/en.json';
import libPt from '../../../i18n/data/pt.json';
import { expectThemeOverrideRendered } from '../../../shared/theme-testing';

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
      imports: [
        DcfMultiSelectComponent,
        TranslateModule.forRoot({ parser: { provide: TranslateParser, useClass: I18nParser } }),
      ],
    }).compileComponents();
    // the real component catalog through the real parser: chip names interpolate `{option}`
    const translate = TestBed.inject(TranslateService);
    translate.setTranslation('en', libEn, true);
    translate.setTranslation('pt', libPt, true);
    translate.use('en');
    fixture = TestBed.createComponent(DcfMultiSelectComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('name', 'opts');
    fixture.componentRef.setInput('options', options);
    fixture.detectChanges();
  });

  it('creates', () => expect(component).toBeTruthy());

  it('announces required on the combobox trigger only', () => {
    const combobox = () => fixture.nativeElement.querySelector('[role="combobox"]') as HTMLElement;
    expect(combobox().hasAttribute('aria-required')).toBe(false);
    fixture.componentRef.setInput('required', true);
    fixture.componentRef.setInput('options', Array.from({ length: 8 }, (_, i) => ({ value: `v${i}`, text: `V${i}` })));
    fixture.detectChanges();
    expect(combobox().getAttribute('aria-required')).toBe('true');
    expect(combobox().hasAttribute('required')).toBe(false);
    combobox().click();
    fixture.detectChanges();
    const search = fixture.nativeElement.querySelector('input[type="text"]') as HTMLInputElement;
    expect(search).toBeTruthy();
    expect(search.hasAttribute('aria-required')).toBe(false);
    expect(search.hasAttribute('required')).toBe(false);
    fixture.componentRef.setInput('required', false);
    fixture.detectChanges();
    expect(combobox().hasAttribute('aria-required')).toBe(false);
  });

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

  it('default-prevented Escape when it closes an open panel so a hosting dialog stays open', () => {
    component.isOpen.set(true);
    fixture.detectChanges();
    const closing = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    (fixture.nativeElement.querySelector('[tabindex="0"]') as HTMLElement).dispatchEvent(closing);
    fixture.detectChanges();
    expect(component.isOpen()).toBe(false);
    expect(closing.defaultPrevented).toBe(true);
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
      expect(component.triggerClasses).toContain('focus:border-error-500');
      expect(component.triggerClasses).toContain('dark:focus:border-error-400');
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

    it('derives the chevron wrap and button size from --dcf-control-height', () => {
      expect(multiSelectTheme.chevronWrap).toContain('w-[calc(var(--dcf-control-height)*7/9)]');
      expect(multiSelectTheme.chevronWrap.split(' ')).not.toContain('w-7');
      const box = 'max(1.5rem,calc(var(--dcf-control-height)*2/3))';
      expect(multiSelectTheme.chevronButton).toContain(`h-[${box}]`);
      expect(multiSelectTheme.chevronButton).toContain(`w-[${box}]`);
      expect(multiSelectTheme.chevronButton.split(' ')).not.toContain('h-6');
      expect(multiSelectTheme.chevronButton.split(' ')).not.toContain('w-6');
      const btn = fixture.nativeElement.querySelector('button[aria-expanded]') as HTMLElement;
      for (const t of multiSelectTheme.chevronButton.split(' ')) expect(btn.classList.contains(t), t).toBe(true);
      expect((btn.parentElement as HTMLElement).className).toContain('w-[calc(var(--dcf-control-height)*7/9)]');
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

    it('appends the disabled text palette to the placeholder only while disabled', () => {
      const tokens = multiSelectTheme.placeholderDisabled.split(' ').filter(Boolean);
      fixture.componentRef.setInput('disabled', true);
      fixture.detectChanges();
      const placeholder = fixture.nativeElement.querySelector('span.select-none') as HTMLElement;
      expect(placeholder).toBeTruthy();
      for (const token of tokens) expect(placeholder.classList.contains(token)).toBe(true);
      fixture.componentRef.setInput('disabled', false);
      fixture.detectChanges();
      for (const token of tokens) expect(placeholder.classList.contains(token)).toBe(false);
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

  it('renders the field error through ngx-decaf-field-error and keeps the hint visible', () => {
    const ctrl = new FormControl('', { validators: Validators.required });
    fixture.componentRef.setInput('formControl', ctrl);
    fixture.componentRef.setInput('hint', 'This field is invalid');
    ctrl.markAsTouched();
    fixture.detectChanges();
    const alertEl = fixture.nativeElement.querySelector('ngx-decaf-field-error [role="alert"]');
    expect(alertEl).toBeTruthy();
    expect(alertEl.id).toBe(component.errorDomId());
    expect(alertEl.textContent).toContain('required');
    expect(fixture.nativeElement.querySelector(`[id="${component.helperDomId()}"]`)).toBeTruthy();
    const control = fixture.nativeElement.querySelector('[role="combobox"]');
    expect(control.getAttribute('aria-invalid')).toBe('true');
    expect(control.getAttribute('aria-describedby')).toBe(`${component.errorDomId()} ${component.helperDomId()}`);
  });

  it('exposes aria-multiselectable="true" on the open listbox', () => {
    const trigger = fixture.nativeElement.querySelector('[role="combobox"]') as HTMLElement;
    trigger.click();
    fixture.detectChanges();
    const listbox = fixture.nativeElement.querySelector('[role="listbox"]');
    expect(listbox).toBeTruthy();
    expect(listbox.getAttribute('aria-multiselectable')).toBe('true');
  });

  it('names every chip remove button after its own option label', () => {
    fixture.componentRef.setInput('selected', ['a', 'b']);
    component.ngOnInit();
    fixture.detectChanges();
    const buttons = Array.from(fixture.nativeElement.querySelectorAll('[role="button"][aria-label]')) as HTMLElement[];
    expect(buttons.length, 'one remove button per chip').toBe(2);
    const names = buttons.map((button) => button.getAttribute('aria-label'));
    expect(names[0]).toContain('Alpha');
    expect(names[1]).toContain('Beta');
    expect(new Set(names).size, 'the two names must differ').toBe(2);
  });

  it('closes on focusout to an element outside the wrapper and stays open for focus inside', () => {
    const wrapper = fixture.nativeElement.querySelector('.z-20') as HTMLElement;
    const trigger = fixture.nativeElement.querySelector('[role="combobox"]') as HTMLElement;
    trigger.click();
    fixture.detectChanges();
    expect(component.isOpen()).toBe(true);

    // Focus moves to an option row inside the wrapper: the dropdown stays open (multi selection).
    wrapper.dispatchEvent(new FocusEvent('focusout', { relatedTarget: wrapper.querySelector('[role="option"]') }));
    fixture.detectChanges();
    expect(component.isOpen()).toBe(true);

    // Focus leaves the wrapper entirely (click on a non-focusable area outside): it closes.
    wrapper.dispatchEvent(new FocusEvent('focusout', { relatedTarget: null }));
    fixture.detectChanges();
    expect(component.isOpen()).toBe(false);
  });

  it('keeps the dropdown open when selecting an option', () => {
    component.isOpen.set(true);
    fixture.detectChanges();
    const option = fixture.nativeElement.querySelector('[role="option"]') as HTMLElement;
    option.click();
    fixture.detectChanges();
    expect(component.isOpen()).toBe(true);
    expect(component.selectedOptions()).toContain('a');
  });

  it('paints the chips in the badge light primary palette (contrast proven in tokens.spec)', () => {
    const badgePalette = badgeTheme.color.light.primary.split(' ');
    // Same four class tokens as badgeTheme.color.light.primary; the WCAG 4.5:1 math over that
    // pairing (light text-primary-500 on bg-primary-50, dark text-primary-300 over
    // bg-primary-500/15 on the dark surface) is computed and locked by src/lib/tokens.spec.ts.
    for (const slot of [multiSelectTheme.chip, multiSelectTheme.chipStatic]) {
      for (const token of badgePalette) expect(slot.split(' '), slot).toContain(token);
    }
    for (const token of [
      'text-primary-500',
      'hover:text-primary-600',
      'dark:text-primary-300',
      'dark:hover:text-primary-200',
    ]) {
      expect(multiSelectTheme.chipRemove.split(' '), 'chipRemove').toContain(token);
    }

    component.selectedOptions.set(['a']);
    fixture.detectChanges();
    const chip = fixture.nativeElement.querySelector('[role="combobox"] .group') as HTMLElement;
    expect(chip).toBeTruthy();
    for (const token of badgePalette) expect(chip.classList.contains(token), token).toBe(true);

    // The read-only branch renders chipStatic with the same palette.
    fixture.componentRef.setInput('readonly', true);
    fixture.detectChanges();
    const staticChip = fixture.nativeElement.querySelector('.rounded-full') as HTMLElement;
    expect(staticChip).toBeTruthy();
    for (const token of badgePalette) expect(staticChip.classList.contains(token), token).toBe(true);
  });

  describe('search box (same rule as the single select)', () => {
    const manyOptions = ['Alpha', 'Bravo', 'Charlie', 'Delta', 'Echo', 'Foxtrot', 'Golf'].map((text, index) => ({
      value: `o${index + 1}`,
      text,
    }));

    function openAndRender(): void {
      const trigger = fixture.nativeElement.querySelector('[role="combobox"]') as HTMLElement;
      trigger.click();
      fixture.detectChanges();
    }

    it('renders no search box at or below the threshold', () => {
      openAndRender();
      expect(fixture.nativeElement.querySelector('input[type="text"]')).toBeNull();
    });

    it('renders the search box above the threshold, focused on open, with the theme slots', () => {
      fixture.componentRef.setInput('options', manyOptions);
      openAndRender();
      const search = fixture.nativeElement.querySelector('input[type="text"]') as HTMLInputElement;
      expect(search).toBeTruthy();
      expect(document.activeElement).toBe(search);
      const searchWrap = search.parentElement as HTMLElement;
      for (const token of multiSelectTheme.search.split(' ')) {
        expect(searchWrap.classList.contains(token), token).toBe(true);
      }
      for (const token of multiSelectTheme.searchInput.split(' ')) {
        expect(search.classList.contains(token), token).toBe(true);
      }
      expect(search.classList.contains('min-h-[calc(var(--dcf-control-height)*8/9)]')).toBe(true);
      expect(search.classList.contains('text-[length:calc(var(--dcf-control-height)*7/18)]')).toBe(true);
      // While searchable, the search input carries activedescendant and the trigger does not.
      const trigger = fixture.nativeElement.querySelector('[role="combobox"]') as HTMLElement;
      expect(trigger.getAttribute('aria-activedescendant')).toBeNull();
      expect(search.getAttribute('aria-activedescendant')).toBe(`${trigger.id}-option-0`);
    });

    it('filters the option rows case-insensitively by rendered text', () => {
      fixture.componentRef.setInput('options', manyOptions);
      openAndRender();
      const search = fixture.nativeElement.querySelector('input[type="text"]') as HTMLInputElement;
      search.value = 'AL';
      search.dispatchEvent(new Event('input'));
      fixture.detectChanges();
      const texts = Array.from(fixture.nativeElement.querySelectorAll('[role="option"] span')).map((span) =>
        (span as HTMLElement).textContent?.trim()
      );
      expect(texts).toEqual(['Alpha']);
    });

    it('keeps keyboard navigation over the filtered list and selects through handleSelect', () => {
      const emitted: unknown[] = [];
      component.selectionChangeEvent.subscribe((event) => emitted.push(event));
      const selectSpy = vi.spyOn(component, 'handleSelect');
      fixture.componentRef.setInput('options', manyOptions);
      openAndRender();
      const trigger = fixture.nativeElement.querySelector('[role="combobox"]') as HTMLElement;
      const search = fixture.nativeElement.querySelector('input[type="text"]') as HTMLInputElement;

      // 'a' matches Alpha, Bravo, Charlie, Delta — the list shrinks to four rows.
      search.value = 'a';
      search.dispatchEvent(new Event('input'));
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelectorAll('[role="option"]').length).toBe(4);
      expect(search.getAttribute('aria-activedescendant')).toBe(`${trigger.id}-option-0`);

      // End jumps to the last row OF THE FILTERED LIST.
      trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }));
      fixture.detectChanges();
      expect(search.getAttribute('aria-activedescendant')).toBe(`${trigger.id}-option-3`);

      // Enter on the search box selects exactly once through the click path; the dropdown stays open.
      search.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
      fixture.detectChanges();
      expect(selectSpy).toHaveBeenCalledTimes(1);
      expect(component.selectedOptions()).toContain('o4'); // Delta
      expect(component.isOpen()).toBe(true);
      expect(emitted.length).toBe(1);

      // Escape closes and clears the term; reopening shows the full list with an empty box.
      search.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      fixture.detectChanges();
      expect(component.isOpen()).toBe(false);
      openAndRender();
      const reopened = fixture.nativeElement.querySelector('input[type="text"]') as HTMLInputElement;
      expect(reopened.value).toBe('');
      expect(fixture.nativeElement.querySelectorAll('[role="option"]').length).toBe(7);
    });

    it('renders the no-results row when the term matches nothing', () => {
      fixture.componentRef.setInput('options', manyOptions);
      openAndRender();
      const search = fixture.nativeElement.querySelector('input[type="text"]') as HTMLInputElement;
      search.value = 'zzz';
      search.dispatchEvent(new Event('input'));
      fixture.detectChanges();
      const empty = fixture.nativeElement.querySelector('[role="status"]') as HTMLElement;
      expect(empty).toBeTruthy();
      for (const token of multiSelectTheme.empty.split(' ')) {
        expect(empty.classList.contains(token), token).toBe(true);
      }
      expect(fixture.nativeElement.querySelectorAll('[role="option"]').length).toBe(0);
    });

    it('keeps already-selected options in the filtered list with their selected accent', () => {
      fixture.componentRef.setInput('options', manyOptions);
      component.handleSelect('o1'); // Alpha
      openAndRender();
      const search = fixture.nativeElement.querySelector('input[type="text"]') as HTMLInputElement;
      search.value = 'alpha';
      search.dispatchEvent(new Event('input'));
      fixture.detectChanges();
      const rows = fixture.nativeElement.querySelectorAll('[role="option"]');
      expect(rows.length).toBe(1);
      expect(rows[0].getAttribute('aria-selected')).toBe('true');
      // A second click on the selected option deselects it without closing the dropdown.
      (rows[0] as HTMLElement).click();
      fixture.detectChanges();
      expect(component.selectedOptions()).toEqual([]);
      expect(component.isOpen()).toBe(true);
    });
  });

  it('inherits the generic label for a blank empty option', () => {
    fixture.componentRef.setInput('options', [{ value: '', text: '' }, ...options]);
    component.selectedOptions.set(['']);
    fixture.detectChanges();
    expect(component.selectedValuesText).toEqual(['No selection']);
    expect(component.resolvedOptions()).toHaveLength(3);
  });

  it('DcfMultiSelectComponent theme input overrides every theme slot', () => {
    expectThemeOverrideRendered(fixture);
  });

  describe('top-layer panel', () => {
    const proto = HTMLElement.prototype as unknown as Record<string, unknown>;
    afterEach(() => {
      delete proto['showPopover'];
      delete proto['hidePopover'];
    });
    const panel = (): HTMLElement => fixture.nativeElement.querySelector('[role="listbox"]').parentElement;

    it('promotes the open panel to the top layer, anchored to the trigger', () => {
      const showPopover = vi.fn();
      proto['showPopover'] = showPopover;
      proto['hidePopover'] = vi.fn();
      component.toggleDropdown();
      fixture.detectChanges();
      expect(showPopover).toHaveBeenCalled();
      expect(panel().getAttribute('popover')).toBe('manual');
      expect(panel().style.position).toBe('fixed');
      expect(panel().contains(fixture.nativeElement.querySelector('[role="option"]'))).toBe(true);
    });

    it('falls back to the in-flow panel without the Popover API', () => {
      component.toggleDropdown();
      fixture.detectChanges();
      expect(component.isOpen()).toBe(true);
      expect(panel().hasAttribute('popover')).toBe(false);
      expect(panel().getAttribute('style')).toBeNull();
    });

    it('removes the popover state when the panel closes', () => {
      proto['showPopover'] = vi.fn();
      const hidePopover = vi.fn();
      proto['hidePopover'] = hidePopover;
      component.toggleDropdown();
      fixture.detectChanges();
      component.toggleDropdown();
      fixture.detectChanges();
      expect(hidePopover).toHaveBeenCalled();
      expect(fixture.nativeElement.querySelector('[role="listbox"]')).toBeNull();
    });
  });
});
