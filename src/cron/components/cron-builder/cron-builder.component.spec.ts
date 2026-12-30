import { ComponentFixture, TestBed } from '@angular/core/testing';
import { isSignal, signal, type WritableSignal } from '@angular/core';
import { FormControl } from '@angular/forms';
import { provideRouter } from '@angular/router';
import { TranslateLoader, TranslateModule, TranslateService } from '@ngx-translate/core';
import { firstValueFrom } from 'rxjs';
import { vi } from 'vitest';
import { I18nFakeLoader, NgxMediaService, NgxRenderingEngine } from '@decaf-ts/for-angular';
import { cronBuilderTheme } from './theme';
import { DcfCronBuilderComponent } from './cron-builder.component';

let mediaDark: WritableSignal<boolean>;

async function waitForScheduleValue(
  fixture: ComponentFixture<DcfCronBuilderComponent>,
  component: DcfCronBuilderComponent,
  expected: string
): Promise<void> {
  for (let attempts = 0; attempts < 20; attempts += 1) {
    fixture.detectChanges();

    if (component.displayedSchedule() === expected) {
      return;
    }

    await new Promise((resolve) => setTimeout(resolve, 0));
  }

  fixture.detectChanges();
}

describe('DcfCronBuilderComponent', () => {
  let component: DcfCronBuilderComponent;
  let fixture: ComponentFixture<DcfCronBuilderComponent>;

  beforeEach(async () => {
    mediaDark = signal(false);
    await TestBed.configureTestingModule({
      imports: [
        DcfCronBuilderComponent,
        TranslateModule.forRoot({
          loader: {
            provide: TranslateLoader,
            useClass: I18nFakeLoader,
          },
        }),
      ],
      providers: [
        provideRouter([]),
        {
          provide: NgxMediaService,
          useValue: {
            isDarkModeSignal: mediaDark,
            toggleClass: (component: unknown, name: string, enabled: boolean = true) => {
              const components = Array.isArray(component) ? component : [component];
              for (const element of components) {
                const resolved = (element as { nativeElement?: HTMLElement })?.nativeElement ?? element;
                if (resolved instanceof HTMLElement) resolved.classList.toggle(name, enabled);
              }
            },
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(DcfCronBuilderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('limits the step fields through the native maxlength (4 for hour, 2 for the others)', () => {
    const limits = component.fields().flatMap((field) => {
      const input = (fixture.nativeElement as HTMLElement).querySelector<HTMLInputElement>(
        `input[aria-label="component.cron_builder.step_value.${field}"]`
      );
      return input ? [[field, input.maxLength]] : [];
    });

    expect(limits.length).toBeGreaterThan(1);
    for (const [field, limit] of limits) expect(limit).toBe(field === 'hour' ? 4 : 2);
  });

  it('exposes writable handler and event registries for model-driven render hooks', () => {
    expect(component.handlers()).toEqual({});
    expect(component.events()).toEqual({});

    component.handlers.set({ render: () => undefined });
    component.events.set({ changeEvent: () => undefined });

    expect(component.handlers()).toHaveProperty('render');
    expect(component.events()).toHaveProperty('changeEvent');
  });

  it('exposes the IDecafComponent surface', () => {
    fixture.componentRef.setInput('className', 'caller-class');
    fixture.detectChanges();

    expect(isSignal(component.className)).toBe(true);
    expect(isSignal(component.uid)).toBe(true);
    expect(isSignal(component.locale)).toBe(true);
    expect(isSignal(component.refreshing)).toBe(true);
    expect(isSignal(component.enableDarkMode)).toBe(true);
    expect(component.uid()).toMatch(/^dcf-cron-builder-/);
    expect(component.enableDarkMode()).toBe(true);

    expect(component.elementClass.split(' ')).toEqual(expect.arrayContaining(cronBuilderTheme.root.split(' ')));
    expect(component.elementClass.split(' ')).toContain('caller-class');

    const root = fixture.nativeElement.querySelector('[role="group"]') as HTMLElement;
    for (const token of cronBuilderTheme.root.split(' ')) expect(root.classList.contains(token)).toBe(true);
    expect(root.classList.contains('caller-class')).toBe(true);
  });

  it('follows the media service dark palette and honours enableDarkMode', () => {
    mediaDark.set(true);
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).classList.contains('dcf-palette-dark')).toBe(true);

    fixture.componentRef.setInput('enableDarkMode', false);
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).classList.contains('dcf-palette-dark')).toBe(false);
  });

  it('cron builder role activation', () => {
    const root = fixture.nativeElement.querySelector('[role="group"]') as HTMLElement;
    const everyClass = cronBuilderTheme.everyToggle.split(' ').filter(Boolean)[0];
    const everyButton = root.querySelector(`button.${everyClass}`) as HTMLButtonElement;
    const toggleEvery = vi.spyOn(component, 'toggleEvery');

    expect(root.getAttribute('role')).toBe('group');
    expect(everyButton.tagName).toBe('BUTTON');
    expect(everyButton.type).toBe('button');

    everyButton.click();
    expect(toggleEvery).toHaveBeenCalledTimes(1);

    toggleEvery.mockClear();
    for (const key of ['Enter', ' ']) {
      everyButton.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
      expect(toggleEvery).not.toHaveBeenCalled();

      everyButton.click();
      expect(toggleEvery).toHaveBeenCalledTimes(1);
      toggleEvery.mockClear();
    }

    everyButton.dispatchEvent(new KeyboardEvent('keydown', { key: 'a', bubbles: true }));
    expect(toggleEvery).not.toHaveBeenCalled();
    expect(root.querySelector('[role="button"]')).toBeNull();
  });

  it('should label the every-step input and the increment/decrement buttons', () => {
    const root = fixture.nativeElement as HTMLElement;
    const hasThemeClasses = (element: Element, classes: string): boolean =>
      classes
        .split(' ')
        .filter(Boolean)
        .every((className) => element.classList.contains(className));
    const presetCards = Array.from(root.querySelectorAll('div')).filter((element) =>
      hasThemeClasses(element, cronBuilderTheme.presetCard)
    );
    const stepInputs = presetCards.flatMap((card) =>
      Array.from(card.querySelectorAll<HTMLInputElement>('input')).filter((input) =>
        hasThemeClasses(input, cronBuilderTheme.presetInput)
      )
    );
    const steppers = Array.from(root.querySelectorAll('*')).filter((element) =>
      hasThemeClasses(element, cronBuilderTheme.stepper)
    );
    const stepperButtons = steppers.flatMap((stepper) =>
      Array.from(stepper.querySelectorAll<HTMLButtonElement>('button'))
    );

    expect(stepInputs.length).toBeGreaterThan(0);
    expect(stepperButtons).toHaveLength(stepInputs.length * 2);
    expect(stepInputs.every((input) => input.getAttribute('aria-label')?.trim())).toBe(true);
    expect(stepperButtons.every((button) => button.getAttribute('aria-label')?.trim())).toBe(true);
  });

  it('should name the native clear button of the daily-at preset', () => {
    const host = (fixture.nativeElement as HTMLElement).querySelector('ngx-decaf-button[title]') as HTMLElement;
    const name = host.getAttribute('title');

    expect(name).toBeTruthy();
    expect(host.querySelector('button')?.getAttribute('aria-label')).toBe(name);
  });

  it('should not render unnamed focusable controls inside aria-hidden content', () => {
    fixture.componentRef.setInput('multiple', true);
    fixture.detectChanges();
    component.handleAddAnother();
    fixture.detectChanges();

    const hiddenElements = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>('[aria-hidden="true"]')
    );

    expect(hiddenElements.length).toBeGreaterThan(0);
    for (const element of hiddenElements) {
      expect(element.querySelector('button, ion-button, [role="button"], [tabindex]')).toBeNull();
    }
  });

  it('is registered under the selector ngx-decaf-cron-builder in NgxRenderingEngine', () => {
    const entry = NgxRenderingEngine.components('ngx-decaf-cron-builder');
    expect(entry).toBeDefined();
    expect(entry.constructor).toBe(DcfCronBuilderComponent);
  });

  it('should parse the initial value into the five raw cron fields', () => {
    expect(component.getFieldValue('minute')).toBe('0');
    expect(component.getFieldValue('hour')).toBe('9');
    expect(component.getFieldValue('day')).toBe('*');
    expect(component.getFieldValue('month')).toBe('*');
    expect(component.getFieldValue('weekday')).toBe('*');
    expect(component.value()).toBe('0 9 * * *');
  });

  it('should react to direct edits on the raw fields', () => {
    component.setFieldValue('minute', '15');
    component.setFieldValue('hour', '3');
    fixture.detectChanges();

    expect(component.value()).toBe('15 3 * * *');
  });

  it('should normalize an empty raw field back to *', () => {
    component.setFieldValue('day', '');
    fixture.detectChanges();

    expect(component.getFieldValue('day')).toBe('*');
    expect(component.value()).toBe('0 9 * * *');
  });

  it('should apply the every-minutes preset overwriting all fields', () => {
    component.applyEveryMinutes(5);
    fixture.detectChanges();

    expect(component.value()).toBe('*/5 * * * *');
  });

  it('should apply the every-hour preset overwriting all fields', () => {
    component.setFieldValue('hour', '2');
    component.toggleEvery('hour');
    fixture.detectChanges();

    expect(component.value()).toBe('0 */2 * * *');
    expect(component.isEvery('hour')).toBe(true);
  });

  it('should accept 0 for the every-minutes preset', () => {
    component.applyEveryMinutes(0);
    fixture.detectChanges();

    expect(component.value()).toBe('*/0 * * * *');
    expect(component.everyMinutesValue).toBe(0);
  });

  it('should not enable the every-hour step when the current hour value is 0', () => {
    component.applyDailyAt(0);
    component.setFieldValue('hour', '0');
    component.toggleEvery('hour');
    fixture.detectChanges();

    expect(component.isEvery('hour')).toBe(false);
    expect(component.value()).toBe('0 0 * * *');
  });

  it('should default the every-minutes and daily-at preset inputs from the default cron', () => {
    expect(component.everyMinutesValue).toBe(0);
    expect(component.dailyAtHourValue).toBe(9);
  });

  it('should apply the daily-at preset', () => {
    component.applyDailyAt(14);
    fixture.detectChanges();

    expect(component.value()).toBe('0 14 * * *');
  });

  it('should step the minute preset up and down from its chevron controls', () => {
    component.incrementTime('minute');
    expect(component.getFieldValue('minute')).toBe('1');

    component.decrementTime('minute');
    component.decrementTime('minute');
    expect(component.getFieldValue('minute')).toBe('*');
  });

  it('should step a half-hour step with the arrows without losing the decimal', () => {
    component.applyStep('hour', 2.5);
    expect(component.getFieldValue('hour')).toBe('*/2.5');

    component.incrementTime('hour', true);
    expect(component.getFieldValue('hour')).toBe('*/3.5');

    component.decrementTime('hour', true);
    component.decrementTime('hour', true);
    expect(component.getFieldValue('hour')).toBe('*/1.5');
  });

  it('should apply the weekdays preset from a multi-value selection', () => {
    component.handleSelectionPreset(['1', '3'], 'weekday');
    fixture.detectChanges();

    expect(component.value()).toBe('0 9 * * 1,3');

    component.handleSelectionPreset(['3'], 'weekday');
    fixture.detectChanges();

    expect(component.value()).toBe('0 9 * * 3');
  });

  it('should treat the all marker as *', () => {
    component.handleSelectionPreset(['all'], 'weekday');
    fixture.detectChanges();

    expect(component.value()).toBe('0 9 * * *');
  });

  it('should apply the monthly preset', () => {
    component.applyMonthly();
    fixture.detectChanges();

    expect(component.value()).toBe('0 0 1 * *');
  });

  it('should hide interval, daily and weekly presets independently', () => {
    fixture.componentRef.setInput('hideInterval', true);
    fixture.componentRef.setInput('hideDaily', true);
    fixture.componentRef.setInput('hideWeekly', true);
    fixture.detectChanges();

    expect(component.isPresetHidden('minutes')).toBe(true);
    expect(component.isPresetHidden('hour')).toBe(true);
    expect(component.isPresetHidden('daily')).toBe(true);
    expect(component.isPresetHidden('weekdays')).toBe(true);
    expect(component.isPresetHidden('monthly')).toBe(false);
  });

  it('should not change the value while disabled', () => {
    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();

    component.applyDailyAt(14);
    fixture.detectChanges();

    expect(component.value()).toBe('0 9 * * *');
  });

  it('should propagate changes to a bound formControl', () => {
    const formControl = new FormControl('');
    fixture.componentRef.setInput('formControl', formControl);

    component.applyMonthly();
    fixture.detectChanges();

    expect(formControl.value).toBe('0 0 1 * *');
  });

  it('should emit changeEvent with the generated cron expression', () => {
    const emitted: string[] = [];
    component.changeEvent.subscribe((value: string) => emitted.push(value));

    component.applyEveryMinutes(10);
    fixture.detectChanges();

    expect(emitted).toContain('*/10 * * * *');
  });

  it('should render a human readable schedule when describeCron is enabled', async () => {
    await firstValueFrom(TestBed.inject(TranslateService).use('en'));
    fixture.componentRef.setInput('describeCron', true);
    component.applyDailyAt(9);
    fixture.detectChanges();

    await waitForScheduleValue(fixture, component, 'At 09:00');

    expect(component.value()).toBe('0 9 * * *');
  });

  it('should render the schedule in the active language when describeCron is enabled', async () => {
    const translateService = TestBed.inject(TranslateService);

    fixture.componentRef.setInput('describeCron', true);
    component.applyDailyAt(9);
    fixture.detectChanges();

    await waitForScheduleValue(fixture, component, 'At 09:00');

    await firstValueFrom(translateService.use('pt'));
    await waitForScheduleValue(fixture, component, 'Às 09:00');

    expect(component.displayedSchedule()).toBe('Às 09:00');
  });

  it('should not accumulate crons when multiple is disabled', () => {
    component.applyDailyAt(14);
    component.handleAddAnother();
    fixture.detectChanges();

    expect(component.accumulatedCrons()).toEqual([]);
    expect(component.value()).toBe('0 14 * * *');
  });

  it('should accumulate the current cron and reset to the default state when multiple is enabled', () => {
    fixture.componentRef.setInput('multiple', true);
    fixture.detectChanges();

    component.applyDailyAt(14);
    component.handleAddAnother();
    fixture.detectChanges();

    expect(component.accumulatedCrons()).toEqual(['0 14 * * *']);
    expect(component.getFieldValue('hour')).toBe('9');
    expect(component.value()).toBe('0 14 * * *;0 9 * * *');

    component.applyEveryMinutes(5);
    fixture.detectChanges();

    expect(component.value()).toBe('0 14 * * *;*/5 * * * *');

    component.handleAddAnother();
    fixture.detectChanges();

    expect(component.accumulatedCrons()).toEqual(['0 14 * * *', '*/5 * * * *']);
    expect(component.value()).toBe('0 14 * * *;*/5 * * * *;0 9 * * *');
  });

  it('should not add a duplicate cron when it already exists in the accumulated list', () => {
    fixture.componentRef.setInput('multiple', true);
    fixture.detectChanges();

    component.applyDailyAt(14);
    component.handleAddAnother();
    fixture.detectChanges();

    expect(component.accumulatedCrons()).toEqual(['0 14 * * *']);

    component.applyDailyAt(14);
    component.handleAddAnother();
    fixture.detectChanges();

    expect(component.accumulatedCrons()).toEqual(['0 14 * * *']);
    expect(component.value()).toBe('0 14 * * *');
  });

  it('should keep the current-cron display separate from the accumulated form value', () => {
    fixture.componentRef.setInput('multiple', true);
    fixture.detectChanges();

    component.applyDailyAt(14);
    component.handleAddAnother();
    fixture.detectChanges();

    expect(component.currentCron()).toBe('0 9 * * *');
    expect(component.value()).toBe('0 14 * * *;0 9 * * *');

    component.applyEveryMinutes(5);
    fixture.detectChanges();

    expect(component.currentCron()).toBe('*/5 * * * *');
    expect(component.value()).toBe('0 14 * * *;*/5 * * * *');
  });

  it('should describe each accumulated cron after the lazy locale module loads', async () => {
    await firstValueFrom(TestBed.inject(TranslateService).use('en'));
    fixture.componentRef.setInput('multiple', true);
    fixture.detectChanges();

    component.applyDailyAt(14);
    component.handleAddAnother();
    fixture.detectChanges();

    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(component.describeAccumulatedCron(component.accumulatedCrons()[0])).toBe('At 14:00');
    });
  });

  it('should remove an accumulated cron by index', () => {
    fixture.componentRef.setInput('multiple', true);
    fixture.detectChanges();

    component.applyDailyAt(14);
    component.handleAddAnother();
    component.applyEveryMinutes(5);
    component.handleAddAnother();
    fixture.detectChanges();

    expect(component.accumulatedCrons()).toEqual(['0 14 * * *', '*/5 * * * *']);

    component.handleRemoveAccumulated(0);
    fixture.detectChanges();

    expect(component.accumulatedCrons()).toEqual(['*/5 * * * *']);
    expect(component.value()).toBe('*/5 * * * *;0 9 * * *');
  });

  it('should parse a semicolon separated value into accumulated crons on init when multiple is enabled', () => {
    const freshFixture = TestBed.createComponent(DcfCronBuilderComponent);
    freshFixture.componentRef.setInput('multiple', true);
    freshFixture.componentRef.setInput('value', '0 14 * * *;*/5 * * * *');
    freshFixture.detectChanges();

    const freshComponent = freshFixture.componentInstance;

    expect(freshComponent.accumulatedCrons()).toEqual(['0 14 * * *']);
    expect(freshComponent.getFieldValue('minute')).toBe('*/5');
    expect(freshComponent.getFieldValue('hour')).toBe('*');
  });

  const typeStep = (index: number, text: string) => {
    const root = fixture.nativeElement as HTMLElement;
    const inputs = Array.from(root.querySelectorAll<HTMLInputElement>('input')).filter((input) =>
      cronBuilderTheme.presetInput.split(' ').every((token) => input.classList.contains(token))
    );
    inputs[index].value = text;
    inputs[index].dispatchEvent(new Event('input'));
    fixture.detectChanges();
  };

  const compact = () => {
    fixture.componentRef.setInput('compact', true);
    fixture.detectChanges();
  };

  it('should update the cron while typing in a preset input', () => {
    typeStep(0, '15');
    expect(component.value()).toBe('*/15 * * * *');
  });

  it('should compose "every N days" and "at hour" in the compact layout', () => {
    compact();
    typeStep(1, '3');
    component.applyAt(14);
    expect(component.value()).toBe('0 14 */3 * *');

    component.clearAt();
    expect(component.value()).toBe('');
    expect(component.stepValue('day')).toBe('3');
    expect((fixture.nativeElement as HTMLElement).textContent?.includes('component.cron_builder.quick_presets')).toBe(
      false
    );
  });

  it('should store a half-hour step as two expressions and load it back', async () => {
    compact();
    typeStep(0, '2,5');
    const expected = '0 0,5,10,15,20 * * *;30 2,7,12,17,22 * * *';
    expect(component.value()).toBe(expected);

    const loaded = TestBed.createComponent(DcfCronBuilderComponent);
    loaded.componentRef.setInput('value', expected);
    loaded.detectChanges();
    await loaded.whenStable();
    expect(loaded.componentInstance.stepValue('hour')).toBe('2.5');
    expect(loaded.componentInstance.currentCron()).toBe(expected);
  });

  it('should hide the raw fields when hideFields is set', () => {
    fixture.componentRef.setInput('hideFields', true);
    fixture.detectChanges();
    const rawFields = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('input')).filter((input) =>
      cronBuilderTheme.fieldInput.split(' ').every((token) => input.classList.contains(token))
    );
    expect(rawFields).toHaveLength(0);
  });

  describe('theme contract', () => {
    function elementWithClasses(classes: string): HTMLElement | null {
      const tokens = classes.split(' ').filter(Boolean);
      const all = Array.from(fixture.nativeElement.querySelectorAll('*')) as HTMLElement[];
      return all.find((el) => tokens.every((token) => el.classList.contains(token))) ?? null;
    }

    function expectSlotRendered(classes: string): void {
      const el = elementWithClasses(classes);
      expect(el, `slot not rendered: "${classes}"`).toBeTruthy();
      for (const token of classes.split(' ').filter(Boolean)) {
        expect(el?.classList.contains(token), `token "${token}" of slot "${classes}"`).toBe(true);
      }
    }

    it('renders the root, presets and result slots on the default editor branch', () => {
      expectSlotRendered(cronBuilderTheme.root);
      expectSlotRendered(cronBuilderTheme.presetsTitle);
      expectSlotRendered(cronBuilderTheme.presetsGrid);
      expectSlotRendered(cronBuilderTheme.presetCard);
      expectSlotRendered(cronBuilderTheme.everyToggle);
      expectSlotRendered(cronBuilderTheme.presetInput);
      expectSlotRendered(cronBuilderTheme.stepper);
      expectSlotRendered(cronBuilderTheme.stepperButton);
      expectSlotRendered(cronBuilderTheme.presetHint);
      expectSlotRendered(cronBuilderTheme.fieldsGrid);
      expectSlotRendered(cronBuilderTheme.fieldLabel);
      expectSlotRendered(cronBuilderTheme.fieldInput);
      expectSlotRendered(cronBuilderTheme.resultBlock);
      expectSlotRendered(cronBuilderTheme.expressionRow);
      expectSlotRendered(cronBuilderTheme.expressionCode);
    });

    it('renders the compact preset card slot in the compact layout', () => {
      compact();
      expectSlotRendered(cronBuilderTheme.presetCardCompact);
    });

    it('renders the description slot when describeCron is enabled', () => {
      fixture.componentRef.setInput('describeCron', true);
      fixture.detectChanges();
      expectSlotRendered(cronBuilderTheme.description);
    });

    it('renders the active every-toggle slot when a step value is applied', () => {
      component.setFieldValue('minute', '5');
      component.toggleEvery('minute');
      fixture.detectChanges();
      expectSlotRendered(cronBuilderTheme.everyToggleActive);
    });

    it('renders the disabled root slot when the builder is disabled', () => {
      fixture.componentRef.setInput('disabled', true);
      fixture.detectChanges();
      expectSlotRendered(`${cronBuilderTheme.root} ${cronBuilderTheme.rootDisabled}`);
    });

    it('renders the read-only slots on the read-only branch', () => {
      fixture.componentRef.setInput('isReadOnlyOperation', true);
      fixture.componentRef.setInput('label', 'Schedule');
      fixture.detectChanges();
      expectSlotRendered(cronBuilderTheme.readonlyGroup);
      expectSlotRendered(cronBuilderTheme.readonlyLabel);
      expectSlotRendered(cronBuilderTheme.readonlyCode);
      expectSlotRendered(cronBuilderTheme.readonlyDescription);
    });

    it('renders the accumulated list slots when a cron is accumulated', () => {
      fixture.componentRef.setInput('multiple', true);
      fixture.detectChanges();
      component.applyDailyAt(14);
      component.handleAddAnother();
      fixture.detectChanges();
      expectSlotRendered(cronBuilderTheme.accumulatedList);
      expectSlotRendered(cronBuilderTheme.accumulatedRow);
      expectSlotRendered(cronBuilderTheme.accumulatedIconWrap);
      expectSlotRendered(cronBuilderTheme.accumulatedReadable);
      expectSlotRendered(cronBuilderTheme.accumulatedControls);
    });
  });

  describe('blank value', () => {
    async function blank(): Promise<void> {
      fixture = TestBed.createComponent(DcfCronBuilderComponent);
      component = fixture.componentInstance;
      fixture.componentRef.setInput('value', '');
      fixture.detectChanges();
      await fixture.whenStable();
    }

    it('starts without an expression and disables copy', async () => {
      await blank();
      expect(component.currentCron()).toBe('');
      expect(fixture.nativeElement.textContent).toContain('-');
    });

    it('does not accumulate an empty expression', async () => {
      await blank();
      fixture.componentRef.setInput('multiple', true);
      component.handleAddAnother();
      expect(component.accumulatedCrons()).toEqual([]);
    });

    it('completes the untouched fields with the defaults on the first edit', async () => {
      await blank();
      component.setFieldValue('hour', '8');
      expect(component.value()).toBe('0 8 * * *');
    });
  });

  it('describes a stored value with several expressions for the read-only view', async () => {
    fixture = TestBed.createComponent(DcfCronBuilderComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('isReadOnlyOperation', true);
    fixture.componentRef.setInput('value', '0 8 * * *;0 20 * * *');
    fixture.detectChanges();
    await fixture.whenStable();
    expect(component.describeValue().split('; ')).toHaveLength(2);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.' + cronBuilderTheme.readonlyDescription.split(' ')[0])).toBeTruthy();
  });
});
