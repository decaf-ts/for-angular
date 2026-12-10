import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { AppChartCurveControlsComponent } from './chart-curve-controls.component';

describe('AppChartCurveControlsComponent', () => {
  let fixture: ComponentFixture<AppChartCurveControlsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppChartCurveControlsComponent, TranslateModule.forRoot()],
      providers: [provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(AppChartCurveControlsComponent);
  });

  it('renders the selector, formula field and point-count badge', () => {
    fixture.componentRef.setInput('formula', 'x^2');
    fixture.componentRef.setInput('pointsCount', '7 control points');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('ngx-decaf-select')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('ngx-decaf-input')).toBeTruthy();
    expect(fixture.nativeElement.textContent).toContain('7 control points');
  });
});
