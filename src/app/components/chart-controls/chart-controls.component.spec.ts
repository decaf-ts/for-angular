import { ComponentFixture, TestBed } from '@angular/core/testing';
import { isSignal } from '@angular/core';
import { provideRouter } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { AppChartControlsComponent } from './chart-controls.component';

describe('AppChartControlsComponent', () => {
  let fixture: ComponentFixture<AppChartControlsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppChartControlsComponent, TranslateModule.forRoot()],
      providers: [provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(AppChartControlsComponent);
    fixture.detectChanges();
  });

  it('renders only the option switches supported by the active family', () => {
    expect(fixture.nativeElement.textContent).toContain('chartsPage.smooth_label');
    expect(fixture.nativeElement.textContent).toContain('chartsPage.area_label');
    expect(fixture.nativeElement.textContent).not.toContain('chartsPage.stack_label');

    fixture.componentInstance.family.set('bar');
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).not.toContain('chartsPage.smooth_label');
    expect(fixture.nativeElement.textContent).not.toContain('chartsPage.area_label');
    expect(fixture.nativeElement.textContent).toContain('chartsPage.stack_label');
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
