import { CommonModule } from '@angular/common';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { OperationKeys } from '@decaf-ts/db-decorators';
import { CrudFormComponent, ForAngularCommonModule } from '@decaf-ts/for-angular';
import { NavController } from '@ionic/angular/standalone';
import { TranslateLoader, TranslateModule, TranslateService } from '@ngx-translate/core';
import { IconComponent } from '../../../lib/components/icon/icon.component';
import { I18nFakeLoader } from '../../../lib/i18n';
import { CronBuilderComponent } from '../cron-builder/cron-builder.component';
import { CronSelectorFieldComponent } from './cron-selector-field.component';

const navControllerMock = {
  navigateRoot: jest.fn(),
  navigateForward: jest.fn(),
  navigateBack: jest.fn(),
};

describe('CronSelectorFieldComponent', () => {
  let component: CronSelectorFieldComponent;
  let fixture: ComponentFixture<CronSelectorFieldComponent>;
  let formGroup: FormGroup;

  async function setup(overrides: Partial<CronSelectorFieldComponent> = {}): Promise<void> {
    formGroup = new FormGroup({
      cronExpression: new FormControl<string | undefined>(undefined, {
        validators: [Validators.required],
      }),
    });

    fixture = TestBed.createComponent(CronSelectorFieldComponent);
    component = fixture.componentInstance;
    component.operation = OperationKeys.CREATE;
    component.allowEmpty = true;
    component.name = 'cronExpression';
    component.path = 'cronExpression';
    component.label = 'medication_schedule.cron_expression.label';
    component.type = 'text';
    component.required = true;
    component.formGroup = formGroup;
    component.formControl = formGroup.get('cronExpression') as FormControl<string | undefined>;
    Object.assign(component, overrides);
    fixture.detectChanges();
    await fixture.whenStable();
    await new Promise((resolve) => setTimeout(resolve, 0));
    fixture.changeDetectorRef.markForCheck();
    fixture.detectChanges();
  }

  function toggle(): void {
    component.toggleVisibility();
    (component as unknown as { changeDetectorRef: { markForCheck(): void } }).changeDetectorRef.markForCheck();
    fixture.detectChanges();
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        CommonModule,
        ForAngularCommonModule,
        CronSelectorFieldComponent,
        CrudFormComponent,
        TranslateModule.forRoot({
          loader: {
            provide: TranslateLoader,
            useClass: I18nFakeLoader,
          },
        }),
      ],
      providers: [provideRouter([]), { provide: NavController, useValue: navControllerMock }],
    }).compileComponents();

    await setup();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should default to collapsable and show a titled eye toggle when no value is set', () => {
    const toggleButton: HTMLElement = fixture.nativeElement.querySelector('.dcf-cron-selector-toggle');

    expect(component.collapsable).toBe(true);
    expect(toggleButton).toBeTruthy();
    expect(fixture.debugElement.query(By.directive(IconComponent)).componentInstance.name).toBe('ti-eye');
    expect(toggleButton.getAttribute('title')).toBe('component.cron_selector.enable_schedule');
    expect(component.open).toBe(false);
  });

  it('should open the builder and keep the saved value on a non-required field', async () => {
    await setup({ required: false, value: '0 7 * * *' });

    expect(component.open).toBe(true);
    expect(component.value).toBe('0 7 * * *');
    expect(fixture.nativeElement.querySelector('ngx-decaf-cron-builder')).toBeTruthy();
  });

  it('should force open and hide the toggle when required and not allowEmpty', async () => {
    await setup({ allowEmpty: false, required: true });

    expect(component.open).toBe(true);
    expect(fixture.nativeElement.querySelector('.dcf-cron-selector-toggle')).toBeNull();
    expect(fixture.nativeElement.querySelector('ngx-decaf-cron-builder')).toBeTruthy();
  });

  it('should stay open without the eye toggle when not collapsable', async () => {
    await setup({ required: false, collapsable: false });

    expect(component.open).toBe(true);
    expect(fixture.nativeElement.querySelector('.dcf-cron-selector-toggle')).toBeNull();
    expect(fixture.nativeElement.querySelector('ngx-decaf-cron-builder')).toBeTruthy();
    expect(formGroup.get('cronExpression')?.value).toBeFalsy();
  });

  it('should hide the clear button when the optional non-collapsable field has no value', async () => {
    await setup({ required: false, collapsable: false });

    expect(fixture.nativeElement.querySelector('.dcf-cron-selector-clear')).toBeNull();
    expect(fixture.nativeElement.querySelector('.dcf-cron-selector-toggle')).toBeNull();
    expect(fixture.nativeElement.querySelector('ngx-decaf-cron-builder')).toBeTruthy();
  });

  it('should not show a clear button for a required non-collapsable field', async () => {
    await setup({ required: true, collapsable: false, value: '0 7 * * *' });

    expect(fixture.nativeElement.querySelector('.dcf-cron-selector-clear')).toBeNull();
    expect(fixture.nativeElement.querySelector('.dcf-cron-selector-toggle')).toBeNull();
    expect(fixture.nativeElement.querySelector('ngx-decaf-cron-builder')).toBeTruthy();
  });

  it('should clear the value and stay open through the clear button when not collapsable', async () => {
    await setup({ required: false, collapsable: false, value: '0 7 * * *' });

    const button: HTMLElement = fixture.nativeElement.querySelector('.dcf-cron-selector-clear');
    const builderBeforeClear = fixture.debugElement.query(By.directive(CronBuilderComponent)).componentInstance;
    const builderKeyBeforeClear = component.builderKey;
    // Ionic moves aria-label to its inner button, so only the tooltip stays on the host.
    expect(button.getAttribute('title')).toBe('component.cron_selector.clear_schedule');
    const clearIcon = fixture.debugElement
      .query(By.css('.dcf-cron-selector-clear'))
      .query(By.directive(IconComponent));
    expect(clearIcon.componentInstance.name).toBe('ti-trash');

    button.click();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(component.formControl.value).toBe('');
    expect(formGroup.value.cronExpression).toBe('');
    expect(component.open).toBe(true);
    expect(component.builderKey).toBe(builderKeyBeforeClear + 1);
    const builderAfterClear = fixture.debugElement.query(By.directive(CronBuilderComponent)).componentInstance;
    expect(builderAfterClear).not.toBe(builderBeforeClear);
    expect(builderAfterClear.currentCron()).toBe('');
    expect(fixture.nativeElement.querySelector('.dcf-cron-selector-clear')).toBeNull();
  });

  it('should reveal the cron builder and set the default cron when the eye button is toggled on', () => {
    toggle();

    expect(component.open).toBe(true);
    expect(fixture.nativeElement.querySelector('ngx-decaf-cron-builder')).toBeTruthy();
    expect(component.toggleLabel).toBe('component.cron_selector.close_schedule');
  });

  it('should hide the cron selector but keep the cron value when toggled off on a required field', () => {
    toggle();
    expect(component.open).toBe(true);

    toggle();

    expect(component.open).toBe(false);
    expect(component.formControl.value).toBe(component.defaultCron);
  });

  it('should name the toggle after what it does', async () => {
    await setup({ required: false });
    expect(component.toggleLabel).toBe('component.cron_selector.enable_schedule');

    toggle();
    component.handleCronChange('0 9 * * *');
    expect(component.toggleLabel).toBe('component.cron_selector.remove_schedule');
  });

  it('should clear the value when toggled off on a non-required field', async () => {
    await setup({ required: false });

    toggle();
    component.handleCronChange('0 9 * * *');
    expect(component.formControl.value).toBe('0 9 * * *');

    toggle();

    expect(component.open).toBe(false);
    expect(component.formControl.value).toBe('');
  });

  it('should pass describeCron, hideDaily, hideInterval and hideWeekly through to the cron builder component', () => {
    component.describeCron = true;
    component.hideDaily = true;
    component.hideInterval = true;
    component.hideWeekly = true;
    toggle();

    const cronBuilder = fixture.debugElement.query(By.directive(CronBuilderComponent));
    expect(cronBuilder).toBeTruthy();
    expect(cronBuilder.componentInstance.describeCron()).toBe(true);
    expect(cronBuilder.componentInstance.hideDaily()).toBe(true);
    expect(cronBuilder.componentInstance.hideInterval()).toBe(true);
    expect(cronBuilder.componentInstance.hideWeekly()).toBe(true);
  });

  it('should pass multiple through to the cron builder component', async () => {
    await setup({ multiple: false, collapsable: false });

    const cronBuilder = fixture.debugElement.query(By.directive(CronBuilderComponent));
    expect(cronBuilder.componentInstance.multiple()).toBe(false);
  });

  it('should update the form control value through handleCronChange', () => {
    toggle();

    component.handleCronChange('0 8 * * *');

    expect(component.formControl.value).toBe('0 8 * * *');
  });

  it('should not update the value through handleCronChange when read-only', () => {
    component.operation = OperationKeys.READ;
    toggle();
    component.formControl.setValue('0 7 * * *');

    component.handleCronChange('0 8 * * *');

    expect(component.formControl.value).toBe('0 7 * * *');
  });

  it('should hide both icon buttons and disable the builder when read-only', async () => {
    await setup({ operation: OperationKeys.READ, value: '0 7 * * *', collapsable: false });
    component.formControl.setValue('0 7 * * *');
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.dcf-cron-selector-toggle')).toBeNull();
    expect(fixture.nativeElement.querySelector('.dcf-cron-selector-clear')).toBeNull();
    expect(fixture.debugElement.query(By.directive(CronBuilderComponent)).componentInstance.disabled()).toBe(true);
    expect(component.formControl.value).toBe('0 7 * * *');
  });

  it('should expose an empty cronValue when no value is set', async () => {
    await setup({ required: false });

    expect(component.hasCronValue).toBe(false);
    expect(component.cronValue).toBe('');
  });

  it('should expose the current value through cronValue once set', () => {
    component.handleCronChange('0 6 * * *');
    expect(component.hasCronValue).toBe(true);
    expect(component.cronValue).toBe('0 6 * * *');
  });

  it('should compute showSelector based on allowEmpty and hasCronValue', async () => {
    await setup({ required: false });

    component.allowEmpty = false;
    expect(component.showSelector).toBe(true);

    component.allowEmpty = true;
    expect(component.showSelector).toBe(false);

    component.handleCronChange('0 5 * * *');
    expect(component.showSelector).toBe(true);
  });

  it('should keep required validation visible when the eye toggle is closed on a non-required field', async () => {
    await setup({ required: false });

    toggle();
    toggle();
    component.formControl.markAsTouched();
    fixture.detectChanges();

    const error = component.getErrors(fixture.nativeElement as HTMLElement);
    expect(error || '').toMatch(/required/i);
    expect(component.errorMessage || '').toMatch(/required/i);
    expect(component.formControl.errors).toHaveProperty('required');
  });

  it('should set a default cron when the builder is opened and allow submission', async () => {
    toggle();

    expect(component.formControl.value).toBe(component.defaultCron);
    expect(fixture.nativeElement.querySelector('ngx-decaf-cron-builder')).toBeTruthy();

    component.handleCronChange('0 8 * * *');
    fixture.detectChanges();

    const form = TestBed.createComponent(CrudFormComponent).componentInstance;
    form.operation = OperationKeys.CREATE;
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

  it('should block submission when the eye toggle is closed on a non-required field', async () => {
    await setup({ required: false });

    toggle();
    toggle();

    const form = TestBed.createComponent(CrudFormComponent).componentInstance;
    form.operation = OperationKeys.CREATE;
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
    expect(component.formControl.errors).toHaveProperty('required');
  });

  it.each([OperationKeys.READ, OperationKeys.DELETE] as const)('should not show the default cron on %s', async (operation) => {
    await setup({ operation, collapsable: false, describeCron: true });

    const builder = fixture.debugElement.query(By.directive(CronBuilderComponent));
    expect(builder.componentInstance.value()).toBe('');
    expect(fixture.nativeElement.textContent).not.toContain('0 9 * * *');
  });

  it('should open the builder blank on create', async () => {
    await setup({ required: false, collapsable: false });

    const builder = fixture.debugElement.query(By.directive(CronBuilderComponent)).componentInstance;
    expect(builder.currentCron()).toBe('');
    expect(formGroup.get('cronExpression')?.value).toBeFalsy();
  });

  it('should complete the untouched fields on the first edit of a blank builder', async () => {
    await setup({ required: false, collapsable: false });
    const builder = fixture.debugElement.query(By.directive(CronBuilderComponent)).componentInstance;

    builder.setFieldValue('hour', '8');

    expect(formGroup.get('cronExpression')?.value).toBe('0 8 * * *');
  });

  it('should not seed the default cron on update', async () => {
    await setup({ operation: OperationKeys.UPDATE, required: true, allowEmpty: false });

    expect(formGroup.get('cronExpression')?.value).toBeFalsy();
  });

  it('should describe the stored cron on read', async () => {
    TestBed.inject(TranslateService).use('en');
    await setup({ operation: OperationKeys.READ, collapsable: false, describeCron: true, value: '0 8,20 * * *' });

    expect(fixture.nativeElement.textContent).toContain('At 08:00 and 20:00');
  });
});
