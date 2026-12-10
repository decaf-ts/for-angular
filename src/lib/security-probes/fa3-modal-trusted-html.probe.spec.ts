/**
 * SECURITY-REVIEW PROBE — SAA-1630 (Red Team Web Pentester).
 *
 * FA-3 runtime re-verification: modal inline content trusted-HTML rendering.
 * - string inline content is sanitized by Angular (`[innerHTML]`)
 * - HTMLElement inline content uses the R2-9 images-only channel
 * - SafeHtml bypass renders verbatim (documented trust boundary)
 * - DcfModalConfirmComponent mirrors string sanitization
 */
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { DomSanitizer } from '@angular/platform-browser';
import { NavController } from '@ionic/angular';
import { TranslateLoader, TranslateModule, TranslateParser } from '@ngx-translate/core';
import { ForAngularCommonModule } from '../for-angular-common.module';
import { I18nFakeLoader, I18nParser } from '../i18n';
import { DcfModalComponent } from '../components/modal/modal.component';
import { DcfModalConfirmComponent } from '../components/modal/modal-confirm.component';

const navControllerMock = {
  navigateRoot: vi.fn(),
  navigateForward: vi.fn(),
  navigateBack: vi.fn(),
};

const imports = [
  ForAngularCommonModule,
  DcfModalComponent,
  DcfModalConfirmComponent,
  TranslateModule.forRoot({
    loader: { provide: TranslateLoader, useClass: I18nFakeLoader },
    parser: { provide: TranslateParser, useClass: I18nParser },
  }),
];

describe('[SAA-1630 PROBE] FA-3 modal inline content re-verification', () => {
  let component: DcfModalComponent;
  let fixture: ComponentFixture<DcfModalComponent>;
  let sanitizer: DomSanitizer;

  beforeAll(() => {
    (window as unknown as Record<string, unknown>)['__fa3Executed'] = false;
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports,
      providers: [provideRouter([]), { provide: NavController, useValue: navControllerMock }],
    }).compileComponents();
    fixture = TestBed.createComponent(DcfModalComponent);
    component = fixture.componentInstance;
    sanitizer = TestBed.inject(DomSanitizer);
    fixture.detectChanges();
    (fixture.nativeElement as HTMLElement).querySelector('ion-modal')?.dispatchEvent(new CustomEvent('ionMount'));
    await fixture.whenStable();
    fixture.detectChanges();
  });

  afterEach(() => {
    fixture.destroy();
  });

  function inlineHost(): HTMLElement | null {
    return (fixture.nativeElement as HTMLElement).querySelector('.dcf-modal-content');
  }

  it('string inline content: script and onerror are stripped, structure survives (content spoofing possible)', async () => {
    const XSS = 'window.__fa3Executed=true';
    fixture.componentRef.setInput(
      'inlineContent',
      `<img src=x onerror="${XSS}"><script>${XSS}</script><b>spoofed-content</b>`
    );
    await component.present();
    fixture.detectChanges();

    const host = inlineHost();
    expect(host).toBeTruthy();
    expect(host!.querySelector('script')).toBeNull();
    const img = host!.querySelector('img');
    if (img) expect(img.getAttribute('onerror')).toBeNull();
    expect(host!.querySelector('b')?.textContent).toBe('spoofed-content');
    expect((window as unknown as Record<string, unknown>)['__fa3Executed']).toBe(false);
  });

  it('SafeHtml bypass IS honored verbatim (documented trust boundary — caller responsibility)', async () => {
    const XSS = 'window.__fa3Executed=true';
    fixture.componentRef.setInput(
      'inlineContent',
      sanitizer.bypassSecurityTrustHtml(`<span class="probe-bypass"><img src=x onerror="${XSS}"></span>`)
    );
    await component.present();
    fixture.detectChanges();

    const host = inlineHost();
    const img = host?.querySelector('.probe-bypass img');
    expect(img).toBeTruthy();
    expect(img?.getAttribute('onerror')).toContain('__fa3Executed');
  });

  it('R2-9: live non-image HTMLElement inline content fails closed (images-only element path)', async () => {
    const el = document.createElement('span');
    el.className = 'probe-live';
    el.innerHTML = '<b>live-node</b>';
    fixture.componentRef.setInput('inlineContent', el);
    await component.present();
    fixture.detectChanges();

    const host = inlineHost();
    expect(host?.querySelector('.probe-live')).toBeNull();
    expect(host?.querySelector('.probe-live b')).toBeNull();
  });
});

describe('[SAA-1630 PROBE] FA-3 modal-confirm title/message path', () => {
  let fixture: ComponentFixture<DcfModalConfirmComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports,
      providers: [provideRouter([]), { provide: NavController, useValue: navControllerMock }],
    }).compileComponents();
    fixture = TestBed.createComponent(DcfModalConfirmComponent);
  });

  afterEach(() => {
    fixture.destroy();
  });

  it('non-translatable title/message payloads are sanitized (no execution)', () => {
    const XSS = 'window.__fa3Executed=true';
    fixture.componentRef.setInput('title', `<img src=x onerror="${XSS}">`);
    fixture.componentRef.setInput('message', `<script>${XSS}</script><b>msg</b>`);
    fixture.componentRef.setInput('translatable', false);
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    expect(host.querySelector('script')).toBeNull();
    const imgs = Array.from(host.querySelectorAll('img'));
    expect(imgs.every((i) => i.getAttribute('onerror') === null)).toBe(true);
    expect(host.querySelector('b')?.textContent).toBe('msg');
    expect((window as unknown as Record<string, unknown>)['__fa3Executed']).toBe(false);
  });
});
