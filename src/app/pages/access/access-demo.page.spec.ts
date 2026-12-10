import { TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideRouter } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { AccessDemoPage } from './access-demo.page';
import { provideDecafAccessRules } from '../../../lib/directives/visible-when/visible-when.directive';

describe('AccessDemoPage', () => {
  it('re-renders translated labels once translations arrive (pipe marks CD)', async () => {
    TestBed.configureTestingModule({
      imports: [AccessDemoPage, TranslateModule.forRoot()],
      providers: [
        provideRouter([{ path: 'access/reports', component: AccessDemoPage }]),
        provideDecafAccessRules({ default: () => true }),
        provideNoopAnimations(),
      ],
    });
    const translate = TestBed.inject(TranslateService);
    translate.setTranslation('en', {
      access: {
        title: 'Reports (guarded route)',
        requirement: 'Visible through the route requirement',
        allowed: 'Export allowed',
        denied: 'Export not allowed',
      },
    });

    const fixture = TestBed.createComponent(AccessDemoPage);
    fixture.autoDetectChanges();
    await fixture.whenStable();

    // First render happens before the catalog arrives: the keys show raw.
    translate.use('en');
    await fixture.whenStable();
    fixture.detectChanges();

    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('Reports (guarded route)');
    expect(text).toContain('Export allowed');
    expect(text).not.toContain('access.title');
  });
});
