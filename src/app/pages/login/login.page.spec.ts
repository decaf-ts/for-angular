/**
 * @module app/pages/login/login.page.spec
 * @description Integration and validation tests for the production LoginPage.
 * @summary Validates dynamic form rendering through the unified engine, field baseline values,
 * input types, placeholders, accessible labels, validation constraints, event dispatching,
 * toast and navigation side-effects, and leak-free session teardown.
 */
import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter, Router } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { DcfCrudFieldComponent } from '../../../lib/components/crud-field/crud-field.component';
import { DcfCrudFormComponent } from '../../../lib/components/crud-form/crud-form.component';
import { DcfRendererComponent } from '../../../lib/components/renderer/renderer.component';
import { DcfPageComponent } from '../../../lib/components/page/page.component';
import type { IDcfRenderSession } from '../../../lib/engine/interfaces';
import { getWindow } from '../../../lib/shared/helpers';
import {
  provideTestEngine,
  registerProductionRendererComponents,
  resetLoggedUser,
  spyTestToast,
} from '../../../tests/TestEngine';
import { LoginForm } from '../../forms/LoginForm';
import { LoginPage } from './login.page';

@Component({
  selector: 'app-dummy-dashboard',
  template: '<div data-testid="dashboard-title">Dashboard</div>',
  standalone: true,
})
class DummyDashboardComponent {}

describe('LoginPage integration and flow', () => {
  let fixture: ComponentFixture<LoginPage>;
  let component: LoginPage;
  let router: Router;
  let toastCreateSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(async () => {
    registerProductionRendererComponents();
    resetLoggedUser();

    const { create: toastCreate } = spyTestToast();
    toastCreateSpy = toastCreate;

    await TestBed.configureTestingModule({
      imports: [LoginPage, DummyDashboardComponent, TranslateModule.forRoot()],
      providers: [
        provideTestEngine(),
        provideRouter([
          { path: 'login', component: LoginPage },
          { path: 'dashboard', component: DummyDashboardComponent },
        ]),
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate');

    fixture = TestBed.createComponent(LoginPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  const getNative = (): HTMLElement => fixture.nativeElement as HTMLElement;

  it('renders production form root and recursive child components without test fixtures', () => {
    const el = getNative();

    // Production form root
    const formEl = el.querySelector('ngx-decaf-crud-form');
    expect(formEl).toBeTruthy();

    // Production field children
    const fieldEls = el.querySelectorAll('ngx-decaf-crud-field');
    expect(fieldEls.length).toBe(2);

    // Verify zero test fixture elements appear in the tree
    expect(el.querySelector('ngx-decaf-fixture-plain')).toBeNull();
    expect(el.querySelector('ngx-decaf-fixture-leaf')).toBeNull();
    expect(el.querySelector('[data-testid="field-input"]')).toBeNull();
  });

  it('login route renders a valid CREATE form without list props', async () => {
    const pageFixture = TestBed.createComponent(DcfPageComponent);
    pageFixture.componentRef.setInput('modelName', LoginForm.name);

    for (let round = 0; round < 8; round++) {
      pageFixture.detectChanges();
      await pageFixture.whenStable();
    }
    pageFixture.detectChanges();

    const usernameDebug = pageFixture.debugElement
      .queryAll(By.directive(DcfCrudFieldComponent))
      .find((debugElement) => debugElement.injector.get(DcfCrudFieldComponent).name() === 'username');
    expect(usernameDebug).toBeTruthy();
    const usernameField = usernameDebug!.injector.get(DcfCrudFieldComponent);
    const usernameControl = usernameField.formControl()!;

    expect(usernameField.type()).not.toBe('infinite');
    expect(usernameControl.errors).not.toHaveProperty('type');
    usernameControl.setValue('abcd');
    expect(usernameControl.valid).toBe(true);
    pageFixture.destroy();
  });

  it('renders username and password inputs empty, with correct types, placeholders and labels', () => {
    const el = getNative();

    const usernameInput = el.querySelector('input[name="username"]') as HTMLInputElement;
    const passwordInput = el.querySelector('input[name="password"]') as HTMLInputElement;

    expect(usernameInput).toBeTruthy();
    expect(passwordInput).toBeTruthy();

    // The LoginForm model carries no data by design: the rendered form starts empty and the
    // specs own the mocked credentials.
    expect(usernameInput.value).toBe('');
    expect(passwordInput.value).toBe('');

    // Input types
    expect(usernameInput.type).toBe('text');
    expect(passwordInput.type).toBe('password');

    // Placeholders
    expect(usernameInput.placeholder).toBe('Type your username');
    expect(passwordInput.placeholder).toBe('Type your password');

    // Accessible labels
    expect(el.textContent).toContain('Username');
    expect(el.textContent).toContain('Password');

    // Explicit action text is rendered as given.
    const submitBtn = el.querySelector('[data-testid="submit-btn"]') as HTMLElement;
    expect(submitBtn).toBeTruthy();
    expect(submitBtn.textContent?.trim()).toBe('login');
  });

  it('validates required and minlength constraints for username and required for password', async () => {
    const formDebug = fixture.debugElement.query(By.directive(DcfCrudFormComponent));
    expect(formDebug).toBeTruthy();
    const crudForm = formDebug.componentInstance as DcfCrudFormComponent;
    const formGroup = crudForm.resolvedFormGroup;

    expect(formGroup).toBeTruthy();
    // No data ships on the model: the form starts empty and therefore invalid.
    expect(formGroup.valid).toBe(false);

    // Empty username invalid
    formGroup.get('username')?.setValue('');
    expect(formGroup.get('username')?.valid).toBe(false);
    expect(formGroup.get('username')?.errors?.['required']).toBeTruthy();

    // Username shorter than 4 invalid
    formGroup.get('username')?.setValue('abc');
    expect(formGroup.get('username')?.valid).toBe(false);
    expect(formGroup.get('username')?.errors?.['minlength']).toBeTruthy();

    // Valid username
    formGroup.get('username')?.setValue('User');
    expect(formGroup.get('username')?.valid).toBe(true);

    // Empty password invalid
    formGroup.get('password')?.setValue('');
    expect(formGroup.get('password')?.valid).toBe(false);
    expect(formGroup.get('password')?.errors?.['required']).toBeTruthy();

    // Restoring valid password
    formGroup.get('password')?.setValue('Passd-123');
    expect(formGroup.get('password')?.valid).toBe(true);
    expect(formGroup.valid).toBe(true);
  });

  it('blocks invalid submissions from producing success effects', async () => {
    const formDebug = fixture.debugElement.query(By.directive(DcfCrudFormComponent));
    const crudForm = formDebug.componentInstance as DcfCrudFormComponent;
    crudForm.resolvedFormGroup.get('username')?.setValue('');
    fixture.detectChanges();

    const submitBtn = getNative().querySelector('[data-testid="submit-btn"]') as HTMLElement;
    submitBtn.click();
    fixture.detectChanges();
    await fixture.whenStable();

    const win = getWindow() as Record<string, unknown> | undefined;
    expect(win?.['loggedUser']).toBeUndefined();
    expect(router.navigate).not.toHaveBeenCalled();
    expect(toastCreateSpy).not.toHaveBeenCalledWith(expect.objectContaining({ message: 'Login successful!' }));
  });

  it('submits valid credentials, produces exact payload, shows success toast, and navigates to /dashboard', async () => {
    // Mocked credentials live in the spec: fill the rendered form before submitting.
    const formDebug = fixture.debugElement.query(By.directive(DcfCrudFormComponent));
    expect(formDebug).toBeTruthy();
    const crudForm = formDebug.componentInstance as DcfCrudFormComponent;
    crudForm.resolvedFormGroup.setValue({ username: 'User', password: 'Passd-123' });
    fixture.detectChanges();
    await fixture.whenStable();

    const submitBtn = getNative().querySelector('[data-testid="submit-btn"]') as HTMLElement;
    submitBtn.click();
    fixture.detectChanges();
    await fixture.whenStable();

    // Successful login records user on window
    const win = getWindow() as Record<string, unknown> | undefined;
    expect(win?.['loggedUser']).toBe('User');

    // Requests success toast
    expect(toastCreateSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        message: 'Login successful!',
        color: 'dark',
      })
    );

    await vi.waitFor(() => expect(router.navigate).toHaveBeenCalledWith(['/dashboard']));
  });

  it('tears down cleanly and releases renderer session form references and subscriptions', () => {
    const rendererDebug = fixture.debugElement.query(By.directive(DcfRendererComponent));
    expect(rendererDebug).toBeTruthy();
    const rendererInstance = rendererDebug.componentInstance as DcfRendererComponent;

    const session = (rendererInstance as unknown as { ownedSession?: IDcfRenderSession }).ownedSession;
    expect(session).toBeDefined();
    const formGroup = session?.formGroup;
    expect(formGroup).toBeDefined();

    // Before teardown: session carries the rendered tree's form and remains active.
    expect(session?.formGroup).toBe(formGroup);
    expect(session?.destroyed).toBe(false);

    // Destroy the page fixture
    fixture.destroy();

    // Session destroyed
    expect(session?.destroyed).toBe(true);

    // Session no longer retains the form group.
    expect(session?.formGroup).toBeUndefined();

    // Subscriptions cleared
    expect(session?.subscriptions.length).toBe(0);

    // All tracked component refs destroyed
    const refs = session?.componentRefs ?? [];
    expect(refs.every((ref) => (ref as unknown as { destroyed?: boolean }).destroyed !== false)).toBe(true);
  });
});
