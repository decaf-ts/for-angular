import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { TranslateModule } from '@ngx-translate/core';
import { NgxMediaService } from '../../../services/media/media.service';
import { DcfThemeToggleButtonComponent } from './theme-toggle-button.component';
import { expectThemeOverrideRendered } from '../../../shared/theme-testing';
import { themeToggleTheme } from './theme';

describe('DcfThemeToggleButtonComponent', () => {
  let component: DcfThemeToggleButtonComponent;
  let fixture: ComponentFixture<DcfThemeToggleButtonComponent>;
  let mediaService: NgxMediaService;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [TranslateModule.forRoot(), DcfThemeToggleButtonComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DcfThemeToggleButtonComponent);
    component = fixture.componentInstance;
    mediaService = TestBed.inject(NgxMediaService);
    fixture.detectChanges();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('creates the theme toggle button component', () => {
    expect(component).toBeTruthy();
  });

  it('renders the configured light and dark icon names for each theme', () => {
    mediaService.setColorScheme('light');
    fixture.componentRef.setInput('lightIcon', 'sun');
    fixture.detectChanges();

    const lightIcon = fixture.debugElement.query(By.css('ngx-decaf-icon'));
    expect(lightIcon).toBeTruthy();
    expect(lightIcon.componentInstance.name()).toBe('sun');

    mediaService.setColorScheme('dark');
    fixture.componentRef.setInput('darkIcon', 'moon');
    fixture.detectChanges();

    const darkIcon = fixture.debugElement.query(By.css('ngx-decaf-icon'));
    expect(darkIcon.componentInstance.name()).toBe('moon');
  });

  it('toggles theme when button is clicked', () => {
    mediaService.setColorScheme('light');
    fixture.detectChanges();
    expect(mediaService.getColorScheme()).toBe('light');

    const button = fixture.debugElement.query(By.css('ngx-decaf-button'));
    button.nativeElement.querySelector('button').click();
    fixture.detectChanges();

    expect(mediaService.getColorScheme()).toBe('dark');
  });

  it('applies border styling when border input is true', () => {
    fixture.componentRef.setInput('borders', true);
    fixture.detectChanges();

    const button = fixture.debugElement.query(By.css('ngx-decaf-button'));
    expect(button.componentInstance.fill()).toBe('outline');
    expect(component.elementClass).toContain('border');
  });

  it('uses a clear fill without a border', () => {
    const button = fixture.debugElement.query(By.css('ngx-decaf-button'));
    expect(button.componentInstance.fill()).toBe('clear');
  });

  it('lets the fill input override the border-driven default', () => {
    fixture.componentRef.setInput('borders', true);
    fixture.componentRef.setInput('fill', 'solid');
    fixture.detectChanges();

    const button = fixture.debugElement.query(By.css('ngx-decaf-button'));
    expect(button.componentInstance.fill()).toBe('solid');
  });

  it('sizes the toggle from --dcf-control-height instead of fixed pins', () => {
    expect(themeToggleTheme.base).not.toMatch(/(^|\s)!?[wh]-10(\s|$)/);
    const button = fixture.nativeElement.querySelector('ngx-decaf-button button') as HTMLButtonElement;
    expect(button.classList.contains('w-(--dcf-control-height)')).toBe(true);
    expect(button.classList.contains('h-(--dcf-control-height)')).toBe(true);
  });

  it('DcfThemeToggleButtonComponent theme input overrides every theme slot', () => {
    expectThemeOverrideRendered(fixture);
  });
})
