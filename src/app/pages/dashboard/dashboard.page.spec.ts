import { TestBed } from '@angular/core/testing';
import { FormGroup } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { DcfCrudFormComponent } from '../../../lib/components/crud-form/crud-form.component';
import { DashboardPage } from './dashboard.page';

describe('DashboardPage', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DashboardPage, TranslateModule.forRoot()],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('C26: renders the dashboard model as three titled grid rows with expected widths', async () => {
    const fixture = TestBed.createComponent(DashboardPage);
    await fixture.whenStable();
    const layout = fixture.nativeElement.querySelector('ngx-decaf-layout');
    const rows = layout.querySelectorAll(':scope > section > ngx-decaf-grid');
    expect(rows.length).toBe(3);
    expect(
      Array.from<Element>(rows).map((row) => row.querySelectorAll(':scope > ngx-decaf-col.dcf-grid-title').length)
    ).toEqual([1, 1, 1]);
    expect(
      Array.from<Element>(rows[0].querySelectorAll(':scope > ngx-decaf-col:not(.dcf-grid-title)')).map(
        (col) => col.className
      )
    ).toEqual(['dcf-width-1-1@m']);
    expect(
      Array.from<Element>(rows[1].querySelectorAll(':scope > ngx-decaf-col:not(.dcf-grid-title)')).map(
        (col) => col.className
      )
    ).toEqual(['dcf-width-1-1@m']);
    expect(
      Array.from<Element>(rows[2].querySelectorAll(':scope > ngx-decaf-col:not(.dcf-grid-title)')).map(
        (col) => col.className
      )
    ).toEqual(['dcf-width-1-3@m', 'dcf-width-1-3@m', 'dcf-width-1-3@m']);
  });

  it('renders the title and layout in the page container', async () => {
    const fixture = TestBed.createComponent(DashboardPage);
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('ion-content main')).toBeNull();
    expect(
      fixture.nativeElement.querySelector(
        'ion-content > div ngx-decaf-container ngx-decaf-card-title[data-testid="dashboard-title"] + ngx-decaf-layout'
      )
    ).toBeTruthy();
  });

  it('C27: keeps the dashboard title browser-gate hook', async () => {
    const fixture = TestBed.createComponent(DashboardPage);
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('[data-testid="dashboard-title"]')).toBeTruthy();
  });

  it('child forms own registered controls', async () => {
    const fixture = TestBed.createComponent(DashboardPage);
    await fixture.whenStable();
    fixture.detectChanges();
    const forms = fixture.debugElement.queryAll(By.directive(DcfCrudFormComponent));
    expect(forms).toHaveLength(2);
    const [employee, category] = forms.map((form) => form.injector.get(DcfCrudFormComponent));
    const employeeGroup = employee.formGroup as FormGroup;
    const categoryGroup = category.formGroup as FormGroup;
    expect(employeeGroup).toBeInstanceOf(FormGroup);
    expect(categoryGroup).toBeInstanceOf(FormGroup);
    expect(employeeGroup).not.toBe(categoryGroup);
    expect(employeeGroup.get('employee.name')).toBeTruthy();
    expect(employeeGroup.get('employee.occupation')).toBeTruthy();
    expect(categoryGroup.get('category.name')).toBeTruthy();
    expect(categoryGroup.get('category.description')).toBeTruthy();
  });
});
