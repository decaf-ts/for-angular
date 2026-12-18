import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { DcfNotFoundComponent } from './not-found.component';
import { expectThemeOverrideRendered } from '../../../shared/theme-testing';

describe('DcfNotFoundComponent', () => {
  let fixture: ComponentFixture<DcfNotFoundComponent>;
  let component: DcfNotFoundComponent;
  let el: HTMLElement;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideRouter([])],
      imports: [DcfNotFoundComponent, TranslateModule.forRoot()],
    }).compileComponents();
    const translate = TestBed.inject(TranslateService);
    translate.setTranslation(
      'en',
      {
        notFound: {
          title: 'ERROR',
          message: 'We can’t seem to find the page you are looking for!',
          back: 'Back to Home Page',
        },
      },
      true
    );
    translate.use('en');
    router = TestBed.inject(Router);
    fixture = TestBed.createComponent(DcfNotFoundComponent);
    component = fixture.componentInstance;
    el = fixture.nativeElement;
    fixture.detectChanges();
  });

  it('creates', () => expect(component).toBeTruthy());

  it('renders the translated heading, danger artwork, message and back button', () => {
    expect(el.querySelector('h1')?.textContent?.trim()).toBe('ERROR');
    const svg = el.querySelector('svg');
    expect(svg).toBeTruthy();
    expect(svg?.classList.contains('text-error-500')).toBe(true);
    expect(svg?.querySelector('rect[fill="currentColor"]')).toBeTruthy();
    expect(el.textContent).toContain('We can’t seem to find the page you are looking for!');
    const button = el.querySelector('button');
    expect(button?.textContent?.trim()).toBe('Back to Home Page');
  });

  it('navigates to the configured home route when the back button is clicked', () => {
    const navigate = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
    fixture.componentRef.setInput('homeRoute', '/dashboard');
    fixture.detectChanges();

    (el.querySelector('button') as HTMLButtonElement).click();

    expect(navigate).toHaveBeenCalledWith('/dashboard');
  });

  it('hides the footer when no app name is set', () => {
    expect(el.textContent).not.toContain('©');
  });

  it('renders the footer with the app name and current year', () => {
    fixture.componentRef.setInput('appName', 'SaasKit');
    fixture.detectChanges();
    expect(el.textContent).toContain(`© ${component.currentYear} - SaasKit`);
  });

  it('DcfNotFoundComponent theme input overrides every theme slot', () => {
    expectThemeOverrideRendered(fixture);
  });
})
