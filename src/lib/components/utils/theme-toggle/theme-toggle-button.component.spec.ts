import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { TranslateModule } from '@ngx-translate/core';
import { NgxMediaService } from '../../../services/media/media.service';
import { DcfThemeToggleButtonComponent } from './theme-toggle-button.component';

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

  it('DcfThemeToggleButtonComponent theme input overrides every theme slot one level deep', () => {
    const read = (): Record<string, unknown> =>
      (component as unknown as { resolvedTheme: () => Record<string, unknown> }).resolvedTheme();
    expect(typeof (component as unknown as { theme: unknown }).theme).toBe('function');
    const defaults = read();
    const leaves: string[][] = [];
    const walk = (value: unknown, path: string[]): void => {
      if (typeof value === 'string') {
        leaves.push(path);
        return;
      }
      if (value && typeof value === 'object' && !Array.isArray(value)) {
        for (const [key, child] of Object.entries(value)) walk(child, [...path, key]);
      }
    };
    walk(defaults, []);
    expect(leaves.length).toBeGreaterThan(0);
    const valueAt = (source: unknown, path: string[]): unknown =>
      path.reduce<unknown>((acc, key) => (acc as Record<string, unknown>)[key], source);
    for (const path of leaves) {
      const override: Record<string, unknown> = {};
      let cursor = override;
      path.forEach((key, index) => {
        if (index === path.length - 1) {
          cursor[key] = 'theme-probe-slot';
        } else {
          cursor[key] = {};
          cursor = cursor[key] as Record<string, unknown>;
        }
      });
      fixture.componentRef.setInput('theme', override);
      fixture.detectChanges();
      expect(valueAt(read(), path), path.join('.')).toBe('theme-probe-slot');
      for (const other of leaves.filter((p) => p.join('.') !== path.join('.') && !(path.length > 2 && p.slice(0, 2).join('.') === path.slice(0, 2).join('.')))) {
        expect(valueAt(read(), other), `sibling ${other.join('.')}`).toBe(valueAt(defaults, other));
      }
    }
    fixture.componentRef.setInput('theme', undefined);
    fixture.detectChanges();
    expect(read()).toEqual(defaults);
  });
})
