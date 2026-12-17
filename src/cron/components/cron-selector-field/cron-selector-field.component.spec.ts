import { ComponentFixture, TestBed } from '@angular/core/testing';
import { isSignal } from '@angular/core';
import { By } from '@angular/platform-browser';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { provideRouter } from '@angular/router';
import { OperationKeys } from '@decaf-ts/db-decorators';
import { TranslateModule } from '@ngx-translate/core';
import { DcfCrudFormComponent, NgxRenderingEngine } from '@decaf-ts/for-angular';
import { cronSelectorFieldTheme } from './theme';
import { DcfCronBuilderComponent } from '../cron-builder/cron-builder.component';
import { DcfCronSelectorFieldComponent } from './cron-selector-field.component';

describe('DcfCronSelectorFieldComponent', () => {
  let component: DcfCronSelectorFieldComponent;
  let fixture: ComponentFixture<DcfCronSelectorFieldComponent>;
  let formGroup: FormGroup;

  async function setup(
    overrides: {
      allowEmpty?: boolean;
      required?: boolean;
      value?: string;
      operation?: string;
      collapsable?: boolean;
      describeCron?: boolean;
    } = {}
  ): Promise<void> {
    formGroup = new FormGroup({
      cronExpression: new FormControl<string | undefined>(overrides.value, {
        validators: [Validators.required],
      }),
    });

    fixture = TestBed.createComponent(DcfCronSelectorFieldComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('operation', overrides.operation ?? OperationKeys.CREATE);
    if (overrides.collapsable !== undefined) fixture.componentRef.setInput('collapsable', overrides.collapsable);
    if (overrides.describeCron !== undefined) fixture.componentRef.setInput('describeCron', overrides.describeCron);
    fixture.componentRef.setInput('allowEmpty', overrides.allowEmpty ?? true);
    fixture.componentRef.setInput('name', 'cronExpression');
    fixture.componentRef.setInput('path', 'cronExpression');
    fixture.componentRef.setInput('label', 'medication_schedule.cron_expression.label');
    fixture.componentRef.setInput('type', 'text');
    fixture.componentRef.setInput('required', overrides.required ?? true);
    if (overrides.value !== undefined) fixture.componentRef.setInput('value', overrides.value);
    fixture.componentRef.setInput('parentForm', formGroup);
    fixture.componentRef.setInput('formGroup', formGroup);
    fixture.componentRef.setInput('formControl', formGroup.get('cronExpression'));
    fixture.detectChanges();
    await fixture.whenStable();
    await new Promise((resolve) => setTimeout(resolve, 0));
    fixture.changeDetectorRef.markForCheck();
    fixture.detectChanges();
  }

  function toggle(): void {
    component.handleToggleVisibility();
    fixture.changeDetectorRef.markForCheck();
    fixture.detectChanges();
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DcfCronSelectorFieldComponent, DcfCrudFormComponent, TranslateModule.forRoot()],
      providers: [provideRouter([])],
    }).compileComponents();

    await setup();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('exposes the inherited IDecafComponent surface on the root', () => {
    fixture.componentRef.setInput('className', 'caller-class');
    fixture.componentRef.setInput('baseClassName', 'base-class');
    fixture.detectChanges();

    expect(isSignal(component.className)).toBe(true);
    expect(isSignal(component.uid)).toBe(true);
    expect(isSignal(component.locale)).toBe(true);
    expect(isSignal(component.refreshing)).toBe(true);
    expect(isSignal(component.enableDarkMode)).toBe(true);
    expect(component.uid().length).toBeGreaterThan(0);

    expect(component.elementClass.split(' ')).toEqual(expect.arrayContaining(['base-class', 'caller-class']));

    const root = fixture.nativeElement.querySelector('.dcf-cron-selector-field') as HTMLElement;
    expect(root).toBeTruthy();
    expect(root.classList.contains('base-class')).toBe(true);
    expect(root.classList.contains('caller-class')).toBe(true);
  });

  it('is registered under the selector ngx-decaf-cron-selector-field in NgxRenderingEngine', () => {
    const entry = NgxRenderingEngine.components('ngx-decaf-cron-selector-field');
    expect(entry).toBeDefined();
    expect(entry.constructor).toBe(DcfCronSelectorFieldComponent);
  });

  it('should show the eye button and hide the cron builder when no value is set', () => {
    expect(
      fixture.nativeElement.querySelector('.dcf-cron-selector-toggle button')?.getAttribute('aria-label')
    ).toContain('enable_schedule');
    expect(fixture.nativeElement.querySelector('ngx-decaf-cron-builder')).toBeNull();
    expect(formGroup.get('cronExpression')?.value).toBe(component.defaultCron);
  });

  it('should force the builder open and hide the toggle button when required and not allowEmpty', async () => {
    await setup({ allowEmpty: false, required: true });

    expect(fixture.nativeElement.querySelector('.dcf-cron-selector-toggle')).toBeNull();
    expect(fixture.nativeElement.querySelector('ngx-decaf-cron-builder')).toBeTruthy();
  });

  it('should open the builder and keep a saved value on a non-required field', async () => {
    await setup({ allowEmpty: false, required: false, value: '0 7 * * *' });

    expect(component.effectiveAllowEmpty()).toBe(true);
    expect(fixture.nativeElement.querySelector('ngx-decaf-cron-builder')).toBeTruthy();
    expect(formGroup.get('cronExpression')?.value).toBe('0 7 * * *');
  });

  it('should reveal the cron builder and set the default cron when the eye button is toggled on', () => {
    toggle();

    expect(fixture.nativeElement.querySelector('ngx-decaf-cron-builder')).toBeTruthy();
    expect(
      fixture.nativeElement.querySelector('.dcf-cron-selector-toggle button')?.getAttribute('aria-label')
    ).toContain('close_schedule');
    expect(formGroup.get('cronExpression')?.value).toBe(component.defaultCron);
  });

  it('should hide the cron builder but keep the cron value when toggled off on a required field', () => {
    toggle();
    expect(fixture.nativeElement.querySelector('ngx-decaf-cron-builder')).toBeTruthy();

    toggle();

    expect(fixture.nativeElement.querySelector('ngx-decaf-cron-builder')).toBeNull();
    expect(formGroup.get('cronExpression')?.value).toBe(component.defaultCron);
  });

  it('should name the toggle after what it does', async () => {
    await setup({ allowEmpty: true, required: false });
    expect(component.toggleLabel).toBe('component.cron_selector.enable_schedule');

    toggle();
    component.handleCronChange('0 9 * * *');
    expect(component.toggleLabel).toBe('component.cron_selector.remove_schedule');
  });

  it('should clear the value when toggled off on a non-required field', async () => {
    await setup({ allowEmpty: true, required: false });

    toggle();
    component.handleCronChange('0 9 * * *');
    expect(formGroup.get('cronExpression')?.value).toBe('0 9 * * *');

    toggle();

    expect(fixture.nativeElement.querySelector('ngx-decaf-cron-builder')).toBeNull();
    expect(formGroup.get('cronExpression')?.value).toBe('');
  });

  it('should pass describeCron, hideDaily, hideInterval and hideWeekly through to the cron builder component', () => {
    fixture.componentRef.setInput('describeCron', true);
    fixture.componentRef.setInput('hideDaily', true);
    fixture.componentRef.setInput('hideInterval', true);
    fixture.componentRef.setInput('hideWeekly', true);
    toggle();

    const cronBuilder = fixture.debugElement.query(By.directive(DcfCronBuilderComponent));
    expect(cronBuilder).toBeTruthy();
    expect(cronBuilder.componentInstance.describeCron()).toBe(true);
    expect(cronBuilder.componentInstance.hideDaily()).toBe(true);
    expect(cronBuilder.componentInstance.hideInterval()).toBe(true);
    expect(cronBuilder.componentInstance.hideWeekly()).toBe(true);
  });

  it('should update the form control value through handleCronChange', () => {
    toggle();

    component.handleCronChange('0 8 * * *');

    expect(formGroup.get('cronExpression')?.value).toBe('0 8 * * *');
  });

  it('should not update the value through handleCronChange when read-only', async () => {
    await setup({ allowEmpty: false, required: true });
    fixture.componentRef.setInput('operation', OperationKeys.READ);
    fixture.changeDetectorRef.markForCheck();
    fixture.detectChanges();
    formGroup.get('cronExpression')?.setValue('0 7 * * *');

    component.handleCronChange('0 8 * * *');

    expect(formGroup.get('cronExpression')?.value).toBe('0 7 * * *');
  });

  it('should keep an optional collapsed field empty instead of falling back to defaultCron', async () => {
    await setup({ allowEmpty: true, required: false });

    expect(component.hasCronValue).toBe(false);
    expect(component.cronValue).toBe('');
    expect(formGroup.get('cronExpression')?.value).toBeNull();
    expect(fixture.nativeElement.querySelector('ngx-decaf-cron-builder')).toBeNull();
  });

  it('should expose the current value through cronValue once set', () => {
    component.handleCronChange('0 6 * * *');
    expect(component.hasCronValue).toBe(true);
    expect(component.cronValue).toBe('0 6 * * *');
  });

  it('should compute showSelector based on allowEmpty and hasCronValue', async () => {
    await setup({ allowEmpty: true, required: false });

    fixture.componentRef.setInput('allowEmpty', false);
    expect(component.showSelector).toBe(false);

    fixture.componentRef.setInput('allowEmpty', true);
    expect(component.showSelector).toBe(false);

    component.handleCronChange('0 5 * * *');
    expect(component.showSelector).toBe(true);
  });

  it('should keep required validation visible when the eye button is closed on a non-required field', async () => {
    await setup({ allowEmpty: true, required: false });

    toggle();
    toggle();
    formGroup.get('cronExpression')?.markAsTouched();
    fixture.detectChanges();

    const error = component.getErrors(fixture.nativeElement as HTMLElement);
    expect(error || '').toMatch(/required/i);
    expect(component.errorMessage || '').toMatch(/required/i);
    expect(formGroup.get('cronExpression')?.errors).toHaveProperty('required');
  });

  it('should set a default cron when the builder is opened and allow submission', async () => {
    toggle();

    expect(formGroup.get('cronExpression')?.value).toBe(component.defaultCron);
    expect(fixture.nativeElement.querySelector('ngx-decaf-cron-builder')).toBeTruthy();

    component.handleCronChange('0 8 * * *');
    fixture.detectChanges();

    const formFixture = TestBed.createComponent(DcfCrudFormComponent);
    const form = formFixture.componentInstance;
    form.operation.set(OperationKeys.CREATE);
    form.formGroup = formGroup;
    const emitted: unknown[] = [];
    form.submitEvent.subscribe((event) => emitted.push(event));

    await form.ngOnInit();

    const result = await form.submit({
      preventDefault: () => undefined,
      stopImmediatePropagation: () => undefined,
    } as SubmitEvent);

    expect(result).toBeUndefined();
    expect(emitted).toHaveLength(1);
    expect((emitted[0] as { data: { cronExpression: string } }).data.cronExpression).toBe('0 8 * * *');
  });

  it('should block submission when the eye button is closed on a non-required field', async () => {
    await setup({ allowEmpty: true, required: false });

    toggle();
    toggle();

    const formFixture = TestBed.createComponent(DcfCrudFormComponent);
    const form = formFixture.componentInstance;
    form.operation.set(OperationKeys.CREATE);
    form.formGroup = formGroup;
    const emitted: unknown[] = [];
    form.submitEvent.subscribe((event) => emitted.push(event));

    await form.ngOnInit();

    const result = await form.submit({
      preventDefault: () => undefined,
      stopImmediatePropagation: () => undefined,
    } as SubmitEvent);

    expect(result).toBe(false);
    expect(emitted).toHaveLength(0);
    expect(formGroup.get('cronExpression')?.errors).toHaveProperty('required');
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

    it('renders the field wrapper, header, label and required-mark slots', () => {
      expectSlotRendered(`${cronSelectorFieldTheme.field} ${OperationKeys.CREATE}`);
      expectSlotRendered(cronSelectorFieldTheme.header);
      expectSlotRendered(cronSelectorFieldTheme.label);
      expectSlotRendered(cronSelectorFieldTheme.requiredMark);
    });

    it('renders the body slot when the schedule editor is revealed', () => {
      toggle();
      expectSlotRendered(cronSelectorFieldTheme.body);
    });
  });

  it('should expose an empty cronValue when an optional field has no value', async () => {
    await setup({ required: false });

    expect(component.hasCronValue).toBe(false);
    expect(component.cronValue).toBe('');
  });

  it.each([OperationKeys.READ, OperationKeys.DELETE] as const)(
    'should not show the default cron on %s',
    async (operation) => {
      await setup({ operation, collapsable: false, describeCron: true });

      const builder = fixture.debugElement.query(By.directive(DcfCronBuilderComponent));
      expect(builder.componentInstance.value()).toBe('');
      expect(fixture.nativeElement.textContent).not.toContain('0 9 * * *');
    }
  );

  it('should open the builder blank on create when not required', async () => {
    await setup({ required: false, collapsable: false });

    const builder = fixture.debugElement.query(By.directive(DcfCronBuilderComponent)).componentInstance;
    expect(builder.currentCron()).toBe('');
    expect(formGroup.get('cronExpression')?.value).toBeFalsy();
  });

  it('should complete the untouched fields on the first edit of a blank builder', async () => {
    await setup({ required: false, collapsable: false });
    const builder = fixture.debugElement.query(By.directive(DcfCronBuilderComponent)).componentInstance;

    builder.setFieldValue('hour', '8');

    expect(formGroup.get('cronExpression')?.value).toBe('0 8 * * *');
  });

  it('should not seed the default cron on update', async () => {
    await setup({ operation: OperationKeys.UPDATE, required: true, allowEmpty: false });

    expect(formGroup.get('cronExpression')?.value).toBeFalsy();
  });

  it('should clear an optional value and recreate the builder when not collapsable', async () => {
    await setup({ required: false, collapsable: false, value: '0 7 * * *' });
    expect(fixture.nativeElement.querySelector('.dcf-cron-selector-toggle')).toBeNull();
    const before = fixture.debugElement.query(By.directive(DcfCronBuilderComponent)).componentInstance;

    (fixture.nativeElement.querySelector('.dcf-cron-selector-clear button') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(formGroup.get('cronExpression')?.value).toBe('');
    const after = fixture.debugElement.query(By.directive(DcfCronBuilderComponent)).componentInstance;
    expect(after).not.toBe(before);
    expect(after.currentCron()).toBe('');
  });

  it('C-theme labelFixed is applied to the label only when not collapsable', async () => {
    await setup({ collapsable: false, required: false });
    const label = fixture.nativeElement.querySelector('span') as HTMLElement;
    for (const token of cronSelectorFieldTheme.labelFixed.split(' '))
      expect(label.classList.contains(token)).toBe(true);
  });
});
