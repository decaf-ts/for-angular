import { Component, ElementRef, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AngularEngineKeys, NgxMediaService } from '@decaf-ts/for-angular';
import { provideTranslateService, TranslateService } from '@ngx-translate/core';

import { DcfDswSessionHeaderComponent, DswSessionStatus } from './dsw-session-header.component';
import { dswSessionHeaderTheme } from './theme';

const TRANSLATIONS: Record<string, string> = {
  'agent.dsw.session.title': 'Sessão de análise',
  'agent.dsw.session.menu': 'Ações da sessão',
  'agent.dsw.session.status.idle': 'Ocioso',
  'agent.dsw.session.status.running': 'Em execução',
  'agent.dsw.session.status.done': 'Concluído',
  'agent.dsw.session.status.error': 'Erro',
};

@Component({
  standalone: true,
  imports: [DcfDswSessionHeaderComponent],
  template: `
    <ngx-decaf-dsw-session-header>
      <span dswSessionHeaderLeading>Leading slot</span>
      <span dswSessionHeaderActions>Actions slot</span>
    </ngx-decaf-dsw-session-header>
  `,
})
class SessionHeaderProjectionHostComponent {}

const MEDIA_SERVICE_PROVIDER = {
  provide: NgxMediaService,
  useValue: {
    isDarkModeSignal: signal(false),
    toggleClass: (element: ElementRef<HTMLElement>, className: string, enabled: boolean) =>
      element.nativeElement.classList.toggle(className, enabled),
  },
};

function setupTranslations(translations: Record<string, string> = TRANSLATIONS): TranslateService {
  const translate = TestBed.inject(TranslateService);
  translate.setDefaultLang('en');
  translate.use('en');
  translate.setTranslation('en', translations, true);
  return translate;
}

function mount(inputs: Record<string, unknown> = {}): ComponentFixture<DcfDswSessionHeaderComponent> {
  const fixture = TestBed.createComponent(DcfDswSessionHeaderComponent);
  for (const [key, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(key, value);
  }
  fixture.detectChanges();
  return fixture;
}

function element(fixture: ComponentFixture<DcfDswSessionHeaderComponent>): HTMLElement {
  return fixture.nativeElement as HTMLElement;
}

function normalize(value: string | null | undefined): string {
  return (value ?? '').replace(/\s+/g, ' ').trim();
}

function query<T extends HTMLElement>(
  fixture: ComponentFixture<DcfDswSessionHeaderComponent>,
  selector: string
): T | null {
  return element(fixture).querySelector(selector) as T | null;
}

describe('DcfDswSessionHeaderComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [DcfDswSessionHeaderComponent, SessionHeaderProjectionHostComponent],
      providers: [provideTranslateService(), MEDIA_SERVICE_PROVIDER],
    });
    setupTranslations();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('renders the default title fallback when no key or title is supplied', () => {
    const fixture = mount();

    expect(normalize(query(fixture, '.dcf-dsw-session-header__title')?.textContent)).toBe('Session');
  });

  it('resolves the title key through the real TranslateService', () => {
    const fixture = mount({
      titleKey: 'agent.dsw.session.title',
      titleFallback: 'Fallback session',
    });

    expect(normalize(query(fixture, '.dcf-dsw-session-header__title')?.textContent)).toBe('Sessão de análise');
  });

  it('falls back when the title key is missing', () => {
    const fixture = mount({
      titleKey: 'agent.dsw.session.unknown',
      titleFallback: 'Fallback session',
    });

    expect(normalize(query(fixture, '.dcf-dsw-session-header__title')?.textContent)).toBe('Fallback session');
  });

  it('prefers the explicit title input over the fallback when the key is missing', () => {
    const fixture = mount({
      titleKey: 'agent.dsw.session.unknown',
      title: 'Explicit session',
      titleFallback: 'Fallback session',
    });

    expect(normalize(query(fixture, '.dcf-dsw-session-header__title')?.textContent)).toBe('Explicit session');
  });

  it('renders the subtitle only when one is supplied', () => {
    const without = mount();
    expect(query(without, '.dcf-dsw-session-header__subtitle')).toBeNull();

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      imports: [DcfDswSessionHeaderComponent, SessionHeaderProjectionHostComponent],
      providers: [provideTranslateService(), MEDIA_SERVICE_PROVIDER],
    });
    setupTranslations();

    const withSubtitle = mount({ subtitle: '3 messages' });
    expect(normalize(query(withSubtitle, '.dcf-dsw-session-header__subtitle')?.textContent)).toBe('3 messages');
  });

  it('renders the translated status label and per-state class', () => {
    const cases: Array<[DswSessionStatus, string, string]> = [
      ['idle', 'Ocioso', 'dcf-dsw-session-header__status--idle'],
      ['running', 'Em execução', 'dcf-dsw-session-header__status--running'],
      ['done', 'Concluído', 'dcf-dsw-session-header__status--done'],
      ['error', 'Erro', 'dcf-dsw-session-header__status--error'],
    ];

    for (const [status, label, modifier] of cases) {
      const fixture = mount({ status });
      const chip = query(fixture, '.dcf-dsw-session-header__status');

      expect(chip).not.toBeNull();
      expect(chip?.getAttribute('role')).toBe('status');
      expect(normalize(query(fixture, '.dcf-dsw-session-header__status-label')?.textContent)).toBe(label);
      if (status === 'idle') {
        expect(element(fixture).querySelector('.dcf-dsw-session-header__status--idle')).toBeNull();
      } else {
        expect(element(fixture).querySelector(`.${modifier}`)).not.toBeNull();
      }

      fixture.destroy();
    }
  });

  it('hides the status chip when showStatus is false', () => {
    const fixture = mount({ showStatus: false, status: 'running' });

    expect(query(fixture, '.dcf-dsw-session-header__status')).toBeNull();
  });

  it('gates the menu button on showMenu and emits menu on click', () => {
    const hidden = mount({ showMenu: false });
    expect(query(hidden, '.dcf-dsw-session-header__menu')).toBeNull();

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      imports: [DcfDswSessionHeaderComponent, SessionHeaderProjectionHostComponent],
      providers: [provideTranslateService(), MEDIA_SERVICE_PROVIDER],
    });
    setupTranslations();

    const shown = mount({ showMenu: true });
    const emitted: void[] = [];
    shown.componentInstance.menuEvent.subscribe((value) => emitted.push(value));
    const button = query<HTMLButtonElement>(shown, '.dcf-dsw-session-header__menu');
    expect(button).not.toBeNull();
    expect(button?.getAttribute('aria-label')).toBe('Ações da sessão');

    button?.click();
    expect(emitted).toHaveLength(1);
  });

  it('renders both projection slots in their own regions', () => {
    const fixture = TestBed.createComponent(SessionHeaderProjectionHostComponent);
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;

    expect(normalize(host.querySelector('.dcf-dsw-session-header__leading')?.textContent)).toContain('Leading slot');
    expect(normalize(host.querySelector('.dcf-dsw-session-header__actions')?.textContent)).toContain('Actions slot');
  });

  it('proves the theme root slot, the elementClass join and the dark palette toggle', async () => {
    const fixture = mount({ className: 'caller-class' });
    const header = element(fixture).querySelector(`.${dswSessionHeaderTheme.root}`) as HTMLElement | null;

    expect(header).not.toBeNull();
    expect(header?.classList.contains('caller-class')).toBe(true);
    expect(fixture.componentInstance.elementClass()).toContain(dswSessionHeaderTheme.root);

    const media = TestBed.inject(NgxMediaService) as unknown as {
      isDarkModeSignal: { set(value: boolean): void };
    };
    media.isDarkModeSignal.set(true);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(element(fixture).classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(true);

    fixture.componentRef.setInput('enableDarkMode', false);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(element(fixture).classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(false);
  });
});
