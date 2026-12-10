import { isSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { provideRouter } from '@angular/router';
import { AppChartFamilyComponent } from './chart-family.component';

describe('AppChartFamilyComponent', () => {
  let fixture: ComponentFixture<AppChartFamilyComponent>;

  beforeEach(async () => {
    TestBed.configureTestingModule({ imports: [AppChartFamilyComponent], providers: [provideRouter([])] });
    TestBed.overrideComponent(AppChartFamilyComponent, { set: { imports: [], schemas: [NO_ERRORS_SCHEMA] } });
    await TestBed.compileComponents();
    fixture = TestBed.createComponent(AppChartFamilyComponent);
    fixture.detectChanges();
  });

  it('renders only the selected concrete family tag', () => {
    expect(fixture.nativeElement.querySelector('ngx-decaf-line-chart')).toBeTruthy();
    for (const family of ['bar', 'pie', 'scatter'] as const) {
      fixture.componentInstance.family.set(family);
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector(`ngx-decaf-${family}-chart`)).toBeTruthy();
      expect(fixture.nativeElement.querySelector('ngx-decaf-line-chart')).toBeNull();
    }
  });

  it('exposes writable handler registries for model render hooks', () => {
    const component = fixture.componentInstance;
    expect(isSignal(component.handlers)).toBe(true);
    expect(isSignal(component.events)).toBe(true);
    component.handlers.set({ render: () => undefined });
    component.events.set({ change: () => undefined });
    expect(component.handlers()).toHaveProperty('render');
    expect(component.events()).toHaveProperty('change');
  });
});
