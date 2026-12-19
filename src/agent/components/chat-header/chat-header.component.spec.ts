import { ElementRef, isSignal, signal } from '@angular/core';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { By } from '@angular/platform-browser';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';
import { Subject, of } from 'rxjs';
import { AngularEngineKeys, DcfButtonComponent, NgxMediaService } from '@decaf-ts/for-angular';

import { DcfChatHeaderComponent } from './chat-header.component';
import { chatHeaderTheme } from './theme';

class FakeTranslateService {
  readonly dictionary: Record<string, string> = {
    'component.agent.header.title': 'Agent chat',
    'component.agent.header.title_fallback': 'Agent chat',
    'component.agent.header.namespaces': 'Namespaces',
    'component.agent.header.namespaces_label': 'Required namespaces',
    'component.agent.header.history': 'Chat history',
    'component.agent.header.knowledge': 'Knowledge base',
    'component.agent.header.telemetry_show': 'Telemetry',
    'component.agent.header.telemetry_hide': 'Hide telemetry',
  };
  readonly onLangChange = new Subject<unknown>();
  readonly onTranslationChange = new Subject<unknown>();
  readonly onDefaultLangChange = new Subject<unknown>();
  readonly onFallbackLangChange = new Subject<unknown>();

  instant(key: string): string {
    return this.dictionary[key] ?? key;
  }
  get(key: string) {
    return of(this.instant(key));
  }
}

let translate: FakeTranslateService;

function mount(inputs: Record<string, unknown> = {}): ComponentFixture<DcfChatHeaderComponent> {
  const fixture = TestBed.createComponent(DcfChatHeaderComponent);
  for (const [key, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(key, value);
  }
  fixture.detectChanges();
  fixture.detectChanges();
  return fixture;
}

function element(fixture: ComponentFixture<DcfChatHeaderComponent>): HTMLElement {
  return fixture.nativeElement as HTMLElement;
}

function normalize(value: string | null | undefined): string {
  return (value ?? '').replace(/\s+/g, ' ').trim();
}

function actions(fixture: ComponentFixture<DcfChatHeaderComponent>): HTMLButtonElement[] {
  return Array.from(element(fixture).querySelectorAll('.dcf-chat-header__action')) as HTMLButtonElement[];
}

function action(fixture: ComponentFixture<DcfChatHeaderComponent>, label: string): HTMLButtonElement {
  const button = actions(fixture).find((candidate) => normalize(candidate.textContent).includes(label));
  expect(button).toBeDefined();
  return button as HTMLButtonElement;
}

describe('DcfChatHeaderComponent', () => {
  beforeEach(() => {
    translate = new FakeTranslateService();
    TestBed.configureTestingModule({
      imports: [DcfChatHeaderComponent],
      providers: [
        { provide: TranslateService, useValue: translate },
        {
          provide: NgxMediaService,
          useValue: {
            isDarkModeSignal: signal(false),
            toggleClass: (element: ElementRef<HTMLElement>, className: string, enabled: boolean) =>
              element.nativeElement.classList.toggle(className, enabled),
          },
        },
      ],
    });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('renders the h2 title from the fallback when the key is missing', () => {
    const fixture = mount();

    const title = element(fixture).querySelector('.dcf-chat-header__title');
    expect(title?.tagName).toBe('H2');
    expect(title?.textContent?.trim()).toBe('Agent chat');
  });

  it('resolves a custom title key through AgentTranslateFallbackPipe', () => {
    translate.dictionary['agent.chat.custom'] = 'Assistente';
    const fixture = mount({
      titleKey: 'agent.chat.custom',
      titleFallback: 'Custom chat',
    });

    expect(element(fixture).querySelector('.dcf-chat-header__title')?.textContent?.trim()).toBe('Assistente');
  });

  it('renders a custom fallback when the key is missing', () => {
    const fixture = mount({
      titleKey: 'agent.chat.missing',
      titleFallback: 'Support chat',
    });

    expect(element(fixture).querySelector('.dcf-chat-header__title')?.textContent?.trim()).toBe('Support chat');
  });

  it('renders no namespace chips when the namespace list is empty', () => {
    const fixture = mount({ namespaces: [] });

    expect(element(fixture).querySelector('.dcf-chat-header__namespaces')).toBeNull();
    expect(element(fixture).querySelectorAll('.dcf-chat-header__namespace-chip')).toHaveLength(0);
  });

  it('renders one chip per namespace with the namespaces label', () => {
    const fixture = mount({
      namespaces: ['tenant:acme', 'role:analyst'],
    });
    const region = element(fixture).querySelector('.dcf-chat-header__namespaces') as HTMLElement;

    expect(region).not.toBeNull();
    expect(region.getAttribute('role')).toBe('note');
    expect(region.getAttribute('aria-label')).toBe('Required namespaces');
    expect(normalize(element(fixture).querySelector('.dcf-chat-header__namespaces-label')?.textContent)).toBe(
      'Namespaces'
    );
    expect(
      Array.from(element(fixture).querySelectorAll('.dcf-chat-header__namespace-chip')).map((chip) =>
        chip.textContent?.trim()
      )
    ).toEqual(['tenant:acme', 'role:analyst']);
  });

  it('resolves the namespaces label through AgentTranslateFallbackPipe', () => {
    translate.dictionary['component.agent.header.namespaces'] = 'Namespaces necessários';
    const fixture = mount({ namespaces: ['ns-a'] });

    expect(normalize(element(fixture).querySelector('.dcf-chat-header__namespaces-label')?.textContent)).toBe(
      'Namespaces necessários'
    );
    expect(element(fixture).querySelector('.dcf-chat-header__namespaces')?.getAttribute('aria-label')).toBe(
      'Required namespaces'
    );
  });

  it('always renders the telemetry action', () => {
    const fixture = mount({ showHistory: false, showKnowledgeBase: false });

    expect(actions(fixture)).toHaveLength(1);
    expect(normalize(action(fixture, 'Telemetry').textContent)).toBe('Telemetry');
  });

  it('gates the history action on showHistory', () => {
    const shown = mount({ showHistory: true });
    expect(actions(shown).some((button) => normalize(button.textContent).includes('Chat history'))).toBe(true);

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      imports: [DcfChatHeaderComponent],
      providers: [
        { provide: TranslateService, useValue: translate },
        {
          provide: NgxMediaService,
          useValue: {
            isDarkModeSignal: signal(false),
            toggleClass: (element: ElementRef<HTMLElement>, className: string, enabled: boolean) =>
              element.nativeElement.classList.toggle(className, enabled),
          },
        },
      ],
    });
    const hidden = mount({ showHistory: false });
    expect(actions(hidden).some((button) => normalize(button.textContent).includes('Chat history'))).toBe(false);
  });

  it('gates the knowledge action on showKnowledgeBase', () => {
    const shown = mount({ showKnowledgeBase: true });
    expect(actions(shown).some((button) => normalize(button.textContent).includes('Knowledge base'))).toBe(true);

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      imports: [DcfChatHeaderComponent],
      providers: [
        { provide: TranslateService, useValue: translate },
        {
          provide: NgxMediaService,
          useValue: {
            isDarkModeSignal: signal(false),
            toggleClass: (element: ElementRef<HTMLElement>, className: string, enabled: boolean) =>
              element.nativeElement.classList.toggle(className, enabled),
          },
        },
      ],
    });
    const hidden = mount({ showKnowledgeBase: false });
    expect(actions(hidden).some((button) => normalize(button.textContent).includes('Knowledge base'))).toBe(false);
  });

  it('reflects the history open state through aria-expanded and aria-pressed', () => {
    const fixture = mount({ historyOpen: true });
    const history = action(fixture, 'Chat history');

    expect(history.getAttribute('aria-expanded')).toBe('true');
    expect(history.getAttribute('aria-pressed')).toBe('true');

    fixture.componentRef.setInput('historyOpen', false);
    fixture.detectChanges();

    expect(history.getAttribute('aria-expanded')).toBe('false');
    expect(history.getAttribute('aria-pressed')).toBe('false');
  });

  it('reflects the telemetry open state through aria-expanded and aria-pressed', () => {
    const fixture = mount({ telemetryOpen: false });
    const telemetry = action(fixture, 'Telemetry');

    expect(telemetry.getAttribute('aria-expanded')).toBe('false');
    expect(telemetry.getAttribute('aria-pressed')).toBe('false');
    expect(normalize(telemetry.textContent)).toBe('Telemetry');
    expect(telemetry.getAttribute('aria-label')).toBe('Telemetry');

    fixture.componentRef.setInput('telemetryOpen', true);
    fixture.detectChanges();

    expect(telemetry.getAttribute('aria-expanded')).toBe('true');
    expect(telemetry.getAttribute('aria-pressed')).toBe('true');
    expect(normalize(telemetry.textContent)).toBe('Hide telemetry');
    expect(telemetry.getAttribute('aria-label')).toBe('Hide telemetry');
  });

  it('reflects the knowledge open state through aria-expanded', () => {
    const fixture = mount({ knowledgeOpen: false });
    const knowledge = action(fixture, 'Knowledge base');

    expect(knowledge.getAttribute('aria-expanded')).toBe('false');

    fixture.componentRef.setInput('knowledgeOpen', true);
    fixture.detectChanges();

    expect(knowledge.getAttribute('aria-expanded')).toBe('true');
  });

  it('renders the knowledge badge only when a selection exists', () => {
    const fixture = mount({ selectedKnowledgeCount: 0 });

    expect(element(fixture).querySelector('.dcf-chat-header__badge')).toBeNull();

    fixture.componentRef.setInput('selectedKnowledgeCount', 3);
    fixture.detectChanges();

    expect(element(fixture).querySelector('.dcf-chat-header__badge')?.textContent?.trim()).toBe('3');
  });

  it('emits historyToggle when the history action is clicked', () => {
    const fixture = mount();
    const emitted: void[] = [];
    fixture.componentInstance.historyToggleEvent.subscribe((value) => emitted.push(value));

    action(fixture, 'Chat history').click();

    expect(emitted).toHaveLength(1);
  });

  it('emits knowledgeBaseOpen when the knowledge action is clicked', () => {
    const fixture = mount();
    const emitted: void[] = [];
    fixture.componentInstance.knowledgeBaseOpenEvent.subscribe((value) => emitted.push(value));

    action(fixture, 'Knowledge base').click();

    expect(emitted).toHaveLength(1);
  });

  it('emits telemetryToggle when the telemetry action is clicked', () => {
    const fixture = mount();
    const emitted: void[] = [];
    fixture.componentInstance.telemetryToggleEvent.subscribe((value) => emitted.push(value));

    action(fixture, 'Telemetry').click();

    expect(emitted).toHaveLength(1);
  });

  it('exposes the upstream inputs and outputs and the IDecafComponent members as signals', () => {
    const component = mount().componentInstance;
    for (const name of [
      'titleKey',
      'titleFallback',
      'namespaces',
      'showHistory',
      'showKnowledgeBase',
      'historyOpen',
      'knowledgeOpen',
      'telemetryOpen',
      'selectedKnowledgeCount',
      'className',
      'uid',
      'locale',
      'refreshing',
      'enableDarkMode',
    ])
      expect(isSignal(component[name as keyof typeof component])).toBe(true);
    for (const name of ['historyToggleEvent', 'knowledgeBaseOpenEvent', 'telemetryToggleEvent'] as const)
      expect(typeof component[name].subscribe).toBe('function');
  });

  it('joins the theme root classes with the caller className in elementClass', () => {
    const fixture = mount({ className: 'caller-class' });
    expect(fixture.componentInstance.elementClass()).toContain(chatHeaderTheme.root);
    expect(fixture.componentInstance.elementClass()).toContain('caller-class');
  });

  it('renders every theme slot and every union key with its fallback', () => {
    const fixture = mount({ namespaces: ['tenant:a'], selectedKnowledgeCount: 2 });
    const root = element(fixture);
    for (const classes of Object.values(chatHeaderTheme)) {
      const tokens = classes.split(/\s+/).filter(Boolean);
      expect(
        Array.from(root.querySelectorAll<HTMLElement>('*')).some((node) =>
          tokens.every((token) => node.classList.contains(token))
        ),
        classes
      ).toBe(true);
    }
  });

  it('keeps one state class over its base slot in computed style with core.css loaded', () => {
    const core = readFileSync(join(process.cwd(), 'src/assets/core.css'), 'utf8');
    const fixture = mount({ historyOpen: true, telemetryOpen: true });
    const buttons = actions(fixture);
    for (const button of buttons) {
      expect(button.className).toContain('focus-visible:outline-2');
      expect(core).toContain('.focus-visible\\:outline-2');
      expect(
        button.className.split(/\s+/).filter((token) => /^text-(?:gray-|white$|primary-)/.test(token))
      ).toHaveLength(1);
    }
  });

  it('receives the dark palette class and ignores it when enableDarkMode is false', async () => {
    const fixture = mount();
    const media = TestBed.inject(NgxMediaService) as unknown as {
      isDarkModeSignal: ReturnType<typeof signal<boolean>>;
    };
    media.isDarkModeSignal.set(true);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(fixture.nativeElement.classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(true);
    fixture.componentRef.setInput('enableDarkMode', false);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(fixture.nativeElement.classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(false);
  });

  it('renders library components for every control and state', () => {
    const fixture = mount({ namespaces: ['tenant:a'] });
    expect(fixture.debugElement.queryAll(By.directive(DcfButtonComponent))).toHaveLength(3);
  });

  it('exposes accessible names and states from translated keys and lets inputs override them', () => {
    const fixture = mount({ historyOpen: true, telemetryOpen: true });
    expect(action(fixture, 'Chat history').getAttribute('aria-expanded')).toBe('true');
    expect(action(fixture, 'Hide telemetry').getAttribute('aria-label')).toBe('Hide telemetry');
    expect(action(fixture, 'Hide telemetry').textContent).toContain('Hide telemetry');
    fixture.componentRef.setInput('titleFallback', 'Caller title');
    fixture.componentRef.setInput('titleKey', 'missing.key');
    fixture.detectChanges();
    expect(element(fixture).querySelector('.dcf-chat-header__title')?.textContent?.trim()).toBe('Caller title');
  });

  it('shows a visible focus outline and a 24 by 24 target on every interactive element', () => {
    const controls = actions(mount());
    expect(controls.length).toBe(3);
    for (const control of controls) {
      expect(control.className).toContain('focus-visible:outline-2');
      expect(control.className).toContain('min-h-11');
      expect(control.className).toContain('min-w-11');
      expect(normalize(control.textContent)).toBeTruthy();
    }
  });
});
