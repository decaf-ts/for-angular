import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { AppCronCurrentComponent } from './cron-current.component';
import { appCronCurrentTheme } from './theme';

describe('AppCronCurrentComponent', () => {
  let fixture: ComponentFixture<AppCronCurrentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppCronCurrentComponent, TranslateModule.forRoot()],
      providers: [provideRouter([])],
    }).compileComponents();
    const translate = TestBed.inject(TranslateService);
    translate.setTranslation('en', { cron_selector: { current_cron: 'Current cron:' } });
    translate.use('en');
    fixture = TestBed.createComponent(AppCronCurrentComponent);
    fixture.componentRef.setInput('labelKey', 'cron_selector.current_cron');
    fixture.detectChanges();
  });

  it('renders the translated label and live expression as one bold line', () => {
    const paragraph = fixture.nativeElement.querySelector('p') as HTMLParagraphElement;
    expect(paragraph.textContent?.replace(/\s+/g, ' ').trim()).toBe('Current cron: 0 9 * * *');
    expect(paragraph.querySelector('code')?.textContent).toBe('0 9 * * *');

    fixture.componentInstance.cron.set('30 8 * * 1');
    fixture.detectChanges();
    expect(paragraph.querySelector('code')?.textContent).toBe('30 8 * * 1');
  });

  it('renders the paragraph theme slot', () => {
    const lineClasses = appCronCurrentTheme.line.split(' ').filter(Boolean);
    const paragraph = fixture.nativeElement.querySelector('p') as HTMLParagraphElement;
    for (const className of lineClasses) expect(paragraph.classList).toContain(className);
  });
});
