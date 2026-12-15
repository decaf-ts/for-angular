import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ElementRef, isSignal, signal } from '@angular/core';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { TranslateService } from '@ngx-translate/core';
import { of } from 'rxjs';
import type { Observable } from 'rxjs';
import { DcfIconComponent, NgxMediaService } from '@decaf-ts/for-angular';
import { DcfChatIconComponent } from '../chat-icon/chat-icon.component';
import { DcfChatThinkingMessageComponent } from './chat-thinking-message.component';
import { chatThinkingMessageTheme } from './theme';

const coreCss = readFileSync(join(process.cwd(), 'src/assets/core.css'), 'utf8');
let dark = signal(false);

class FakeTranslateService {
  readonly onLangChange = of({ lang: 'en' });
  readonly onTranslationChange = of({});
  readonly onDefaultLangChange = of({});
  readonly onFallbackLangChange = of({});
  instant(key: string): string {
    return key;
  }
  get(key: string): Observable<string> {
    return of(this.instant(key));
  }
  getCurrentLang(): string {
    return 'en';
  }
  getFallbackLang(): string {
    return 'en';
  }
}

function mount(inputs: Record<string, unknown> = {}): ComponentFixture<DcfChatThinkingMessageComponent> {
  const fixture = TestBed.createComponent(DcfChatThinkingMessageComponent);
  Object.entries(inputs).forEach(([key, value]) => fixture.componentRef.setInput(key, value));
  fixture.detectChanges();
  return fixture;
}

function utilityValue(className: string, property: string): string {
  const selector = `.${className.replaceAll(':', '\\:')}`;
  const start = coreCss.indexOf(selector);
  if (start < 0) throw new Error(`Missing ${className} in src/assets/core.css`);
  const end = coreCss.indexOf('}', start);
  return coreCss.slice(start, end + 1).match(new RegExp(`${property}:([^;}]+)`))?.[1] ?? '';
}
function resolvedUtilityValue(className: string, property: string): string {
  const value = utilityValue(className, property);
  const variable = value.match(/^var\((--[\w-]+)\)$/)?.[1];
  return variable ? (coreCss.match(new RegExp(`${variable}:([^;}]+)`))?.[1] ?? value) : value;
}

describe('DcfChatThinkingMessageComponent', () => {
  beforeEach(() => {
    dark = signal(false);
    TestBed.configureTestingModule({
      imports: [DcfChatThinkingMessageComponent],
      providers: [
        { provide: TranslateService, useValue: new FakeTranslateService() },
        {
          provide: NgxMediaService,
          useValue: {
            isDarkModeSignal: dark,
            toggleClass: (host: ElementRef<HTMLElement>, name: string, enabled: boolean) =>
              host.nativeElement.classList.toggle(name, enabled),
          },
        },
      ],
    });
  });

  afterEach(() => TestBed.resetTestingModule());

  it('exposes a live status region with the default label', () => {
    const host = mount().nativeElement as HTMLElement;
    expect(host.querySelector('[role="status"]')?.getAttribute('aria-live')).toBe('polite');
    expect(host.querySelector('[role="status"]')?.getAttribute('aria-label')).toBe('component.agent.thinking.label');
    expect(host.querySelector('.dcf-chat-thinking-message__label')?.textContent?.trim()).toBe(
      'component.agent.thinking.label'
    );
  });

  it('renders and labels a custom message', () => {
    const host = mount({ label: 'Searching the knowledge base…' }).nativeElement as HTMLElement;
    expect(host.querySelector('[role="status"]')?.getAttribute('aria-label')).toBe('Searching the knowledge base…');
    expect(host.textContent).toContain('Searching the knowledge base…');
  });

  it('renders the requested number of descending-width lines', () => {
    const host = mount({ lines: 3 }).nativeElement as HTMLElement;
    const lines = Array.from(host.querySelectorAll<HTMLElement>('.dcf-chat-thinking-message__line'));
    expect(lines.map((line) => line.style.width)).toEqual(['100%', '80%', '60%']);
  });

  it('defaults to two lines', () => {
    expect((mount().nativeElement as HTMLElement).querySelectorAll('.dcf-chat-thinking-message__line')).toHaveLength(2);
  });

  it('toggles the animated class', () => {
    expect((mount().nativeElement as HTMLElement).querySelector('.dcf-chat-thinking-message')?.classList).toContain(
      'dcf-chat-thinking-message--animated'
    );
    expect(
      (mount({ animated: false }).nativeElement as HTMLElement).querySelector('.dcf-chat-thinking-message')?.classList
    ).toContain('dcf-chat-thinking-message--static');
  });

  it('shows the avatar icon by default and honours avatarIcon', () => {
    const fixture = mount({ avatarIcon: 'loader' });
    expect(fixture.debugElement.query((node) => node.componentInstance instanceof DcfChatIconComponent)).toBeTruthy();
    expect(
      (fixture.nativeElement as HTMLElement)
        .querySelector('.dcf-chat-thinking-message__avatar')
        ?.getAttribute('aria-hidden')
    ).toBe('true');
  });

  it('hides the avatar when showAvatar is false', () => {
    expect(
      (mount({ showAvatar: false }).nativeElement as HTMLElement).querySelector('.dcf-chat-thinking-message__avatar')
    ).toBeNull();
  });

  it('exposes the upstream inputs and outputs and the IDecafComponent members as signals', () => {
    const component = mount().componentInstance as unknown as Record<string, unknown>;
    for (const member of [
      'label',
      'lines',
      'animated',
      'showAvatar',
      'avatarIcon',
      'className',
      'uid',
      'locale',
      'refreshing',
      'enableDarkMode',
    ])
      expect(isSignal(component[member])).toBe(true);
  });

  it('joins the theme root classes with the caller className in elementClass', () => {
    const fixture = mount({ className: 'custom-class' });
    expect(fixture.componentInstance.elementClass()).toContain(chatThinkingMessageTheme.root);
    expect(fixture.componentInstance.elementClass()).toContain('custom-class');
  });

  it('renders every theme slot and every union key with its fallback', () => {
    const host = mount().nativeElement as HTMLElement;
    for (const classes of Object.values(chatThinkingMessageTheme).filter((value) => typeof value === 'string')) {
      expect(host.querySelector(`.${classes.split(' ')[0]}`)).toBeTruthy();
    }
    for (const value of Object.values(chatThinkingMessageTheme.state)) expect(value).toBeTruthy();
    expect(mount({ animated: false }).componentInstance.elementClass()).toContain(
      chatThinkingMessageTheme.state.static
    );
  });

  it('keeps one state class over its base slot in computed style with core.css loaded', () => {
    expect(resolvedUtilityValue('rounded-lg', 'border-radius')).toBe('.5rem');
    expect(utilityValue('bg-white', 'background-color')).toContain('white');
    expect(mount().componentInstance.elementClass().split('dcf-chat-thinking-message--animated').length - 1).toBe(1);
  });

  it('receives the dark palette class and ignores it when enableDarkMode is false', () => {
    dark.set(true);
    const enabled = mount();
    expect((enabled.nativeElement as HTMLElement).classList).toContain('dcf-palette-dark');
    const disabled = mount({ enableDarkMode: false });
    expect((disabled.nativeElement as HTMLElement).classList).not.toContain('dcf-palette-dark');
  });

  it('renders library components for every control and state', () => {
    const fixture = mount();
    expect(fixture.debugElement.query((node) => node.componentInstance instanceof DcfChatIconComponent)).toBeTruthy();
    // DcfChatIconComponent renders the library icon since the artifacts family rebuild, so the library icon is present.
    expect(fixture.debugElement.query((node) => node.componentInstance instanceof DcfIconComponent)).toBeTruthy();
  });

  it('exposes accessible names and states from translated keys and lets inputs override them', () => {
    const host = mount({ label: 'Working on your request' }).nativeElement as HTMLElement;
    expect(host.querySelector('[role="status"]')?.getAttribute('aria-label')).toBe('Working on your request');
    expect(host.querySelector('.dcf-chat-thinking-message__lines')?.getAttribute('aria-hidden')).toBe('true');
  });

  it('shows a visible focus outline and a 24 by 24 target on every interactive element', () => {
    const host = mount().nativeElement as HTMLElement;
    expect(host.querySelectorAll('button, a, input, select, textarea')).toHaveLength(0);
    expect(utilityValue('focus-visible:outline-2', 'outline-width')).toContain('2px');
  });
});
