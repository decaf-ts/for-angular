import { isSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NgxMediaService } from '../../services/media/media.service';
import { WindowColorSchemes } from '../../shared/constants';
import { DcfProgressComponent } from './progress.component';
import { progressTheme } from './theme';

describe('DcfProgressComponent', () => {
  let fixture: ComponentFixture<DcfProgressComponent>;
  let component: DcfProgressComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [DcfProgressComponent] }).compileComponents();
    fixture = TestBed.createComponent(DcfProgressComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  function progressbar(): HTMLElement {
    return fixture.nativeElement.querySelector('[role="progressbar"]') as HTMLElement;
  }

  function expectSlotRendered(classes: string): void {
    const tokens = classes.split(' ').filter(Boolean);
    const elements = Array.from(fixture.nativeElement.querySelectorAll('*')) as HTMLElement[];
    const element = elements.find((candidate) => tokens.every((token) => candidate.classList.contains(token)));
    expect(element, `slot not rendered: "${classes}"`).toBeTruthy();
    for (const token of tokens) expect(element?.classList.contains(token)).toBe(true);
  }

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('accessibility', () => {
    it('exposes the progressbar role with min, max and now when determinate', () => {
      fixture.componentRef.setInput('value', 5);
      fixture.componentRef.setInput('max', 10);
      fixture.detectChanges();

      expect(progressbar().getAttribute('aria-valuemin')).toBe('0');
      expect(progressbar().getAttribute('aria-valuemax')).toBe('10');
      expect(progressbar().getAttribute('aria-valuenow')).toBe('5');
      expect(progressbar().getAttribute('role')).toBe('progressbar');
    });

    it('omits aria-valuenow when indeterminate', () => {
      fixture.componentRef.setInput('indeterminate', true);
      fixture.detectChanges();
      expect(progressbar().hasAttribute('aria-valuenow')).toBe(false);
    });

    it('names the progressbar from ariaLabel or ariaLabelledBy', () => {
      fixture.componentRef.setInput('ariaLabel', 'Upload progress');
      fixture.detectChanges();
      expect(progressbar().getAttribute('aria-label')).toBe('Upload progress');

      fixture.componentRef.setInput('ariaLabel', undefined);
      fixture.componentRef.setInput('ariaLabelledBy', 'progress-heading');
      const heading = document.createElement('span');
      heading.id = 'progress-heading';
      document.body.append(heading);
      fixture.detectChanges();
      expect(progressbar().getAttribute('aria-labelledby')).toBe('progress-heading');
      expect(progressbar().hasAttribute('aria-label')).toBe(false);
      expect(document.getElementById(progressbar().getAttribute('aria-labelledby')!)).toBe(heading);
      heading.remove();
    });
  });

  describe('value', () => {
    it('clamps the value into the range and ignores a non numeric value', () => {
      fixture.componentRef.setInput('max', 10);
      fixture.componentRef.setInput('value', 15);
      fixture.detectChanges();
      expect(progressbar().getAttribute('aria-valuenow')).toBe('10');
      expect((fixture.nativeElement.querySelector('[aria-hidden="true"]') as HTMLElement).style.width).toBe('100%');

      fixture.componentRef.setInput('value', -2);
      fixture.detectChanges();
      expect(progressbar().getAttribute('aria-valuenow')).toBe('0');

      fixture.componentRef.setInput('value', 'invalid');
      fixture.detectChanges();
      expect(progressbar().getAttribute('aria-valuenow')).toBe('0');
    });
  });

  describe('contract', () => {
    it('exposes the inputs as signals and the IDecafComponent members', () => {
      for (const value of [
        component.value,
        component.max,
        component.indeterminate,
        component.label,
        component.ariaLabel,
        component.ariaLabelledBy,
        component.className,
        component.enableDarkMode,
        component.uid,
        component.locale,
        component.refreshing,
      ]) {
        expect(isSignal(value)).toBe(true);
      }
      expect(isSignal(component.elementClass)).toBe(true);
    });

    it('renders every theme slot and every union key with its fallback', () => {
      fixture.componentRef.setInput('label', 'Upload progress');
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('span').textContent).toBe('Upload progress');
      expectSlotRendered(progressTheme.base);
      expectSlotRendered(progressTheme.label);
      expectSlotRendered(progressTheme.track);
      expectSlotRendered(progressTheme.fill);

      fixture.componentRef.setInput('indeterminate', true);
      fixture.detectChanges();
      expectSlotRendered(progressTheme.indeterminate);
    });

    it('is exported from the components and public API barrels', async () => {
      const components = await import('../index');
      const publicApis = await import('../../public-apis');
      expect(components.DcfProgressComponent).toBe(DcfProgressComponent);
      expect(publicApis.DcfProgressComponent).toBe(DcfProgressComponent);
    });
  });

  describe('dark mode', () => {
    it('receives the dark palette class and ignores it when enableDarkMode is false', () => {
      const mediaService = TestBed.inject(NgxMediaService);
      const host = fixture.nativeElement as HTMLElement;
      mediaService.setColorScheme(WindowColorSchemes.light);
      fixture.detectChanges();
      expect(host.classList.contains('dcf-palette-dark')).toBe(false);

      fixture.componentRef.setInput('enableDarkMode', false);
      mediaService.setColorScheme(WindowColorSchemes.dark);
      fixture.detectChanges();
      expect(host.classList.contains('dcf-palette-dark')).toBe(false);

      fixture.componentRef.setInput('enableDarkMode', true);
      fixture.detectChanges();
      expect(host.classList.contains('dcf-palette-dark')).toBe(true);
    });
  });
});
