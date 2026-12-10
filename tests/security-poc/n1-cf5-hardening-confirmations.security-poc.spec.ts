import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { NavController } from '@ionic/angular';
import { TranslateLoader, TranslateModule, TranslateParser, TranslateService, Translation } from '@ngx-translate/core';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as ts from 'typescript';
import { firstValueFrom, Observable, of } from 'rxjs';
import { vi } from 'vitest';
import { DcfCardDescriptionComponent } from '../../src/lib/components/card/card.component';
import { I18nParser } from '../../src/lib/i18n';
import realEnTranslations from '../../src/lib/i18n/data/en.json';

class RealTranslationLoader implements TranslateLoader {
  getTranslation(): Observable<Translation> {
    return of(realEnTranslations as Translation);
  }
}

const navControllerMock = {
  navigateRoot: vi.fn(),
  navigateForward: vi.fn(),
  navigateBack: vi.fn(),
};

@Component({
  standalone: true,
  imports: [DcfCardDescriptionComponent],
  template: `<ngx-decaf-card-description [content]="value"></ngx-decaf-card-description>`,
})
class CardContentHost {
  value = '';
}

describe('[SECURITY-POC] N-1 data-driven [innerHTML] renders stored markup (content spoofing, no execution)', () => {
  let fixture: ComponentFixture<CardContentHost>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        CardContentHost,
        TranslateModule.forRoot({
          loader: { provide: TranslateLoader, useClass: RealTranslationLoader },
          parser: { provide: TranslateParser, useClass: I18nParser },
        }),
      ],
      providers: [provideRouter([]), { provide: NavController, useValue: navControllerMock }],
    }).compileComponents();
    const translateService = TestBed.inject(TranslateService);
    translateService.setDefaultLang('en');
    await firstValueFrom(translateService.use('en'));
    fixture = TestBed.createComponent(CardContentHost);
  });

  it('stored value markup survives the default sanitizer as a spoofable element (no script, no handlers, no style attrs)', () => {
    fixture.componentInstance.value =
      '<div data-poc="n1" style="position:fixed;inset:0;background:#fff;z-index:9999">' +
      '<h1>Session expired — re-enter your password</h1></div><script>window.__POC_N1__=1</script>';
    fixture.detectChanges();

    const hostEl: HTMLElement = fixture.nativeElement;
    const content = hostEl.querySelector('p');
    expect(content).toBeTruthy();
    const spoofedHeading = content?.querySelector('h1');
    expect(spoofedHeading).toBeTruthy();
    expect(spoofedHeading?.textContent).toContain('re-enter your password');
    expect(hostEl.querySelector('[style]')).toBeNull();
    expect(hostEl.querySelector('[data-poc]')).toBeNull();
    expect(hostEl.querySelector('script')).toBeNull();
    expect(hostEl.querySelector('[onclick], [onerror], [onload]')).toBeNull();
    expect((window as unknown as Record<string, unknown>)['__POC_N1__']).toBeUndefined();
  });

  it('CONTROL: plain text value renders as text only (no element injection)', () => {
    fixture.componentInstance.value = 'just a normal value';
    fixture.detectChanges();
    const hostEl: HTMLElement = fixture.nativeElement;
    expect(hostEl.querySelector('div[data-poc="n1"]')).toBeNull();
    expect(hostEl.textContent).toContain('just a normal value');
  });
});

describe('[SECURITY-POC] CF-5 build ships library/CLI TypeScript sources as static assets — R2-6 REMEDIATED', () => {
  const repoRoot = process.cwd();

  it('R2-6 FIXED: angular.json build/test assets no longer ship library/CLI TypeScript sources', () => {
    const raw = fs.readFileSync(path.join(repoRoot, 'angular.json'), 'utf8');
    const parsed = ts.parseConfigFileTextToJson(path.join(repoRoot, 'angular.json'), raw);
    expect(parsed.error).toBeUndefined();
    const angularJson = parsed.config as {
      projects: Record<string, { architect: Record<string, { options?: { assets?: unknown[] } }> }>;
    };
    for (const target of ['build', 'test']) {
      const assets = angularJson.projects['for-angular-app'].architect[target].options?.assets ?? [];
      expect(assets).not.toContain('src/cli-module.ts');
      expect(assets).not.toContain('src/lib/**/*');
      const flat = JSON.stringify(assets);
      expect(flat).not.toContain('cli-module.ts');
      expect(flat).not.toContain('src/lib/**');
    }
  });
});
