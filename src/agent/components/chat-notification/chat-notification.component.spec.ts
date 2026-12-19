import { ElementRef, isSignal, signal } from '@angular/core';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { TranslateService } from '@ngx-translate/core';
import { Subject, of } from 'rxjs';
import { AngularEngineKeys, DcfButtonComponent, DcfIconComponent, NgxMediaService } from '@decaf-ts/for-angular';

import type { AgentChatNotification } from '../../types';
import { DcfChatNotificationComponent } from './chat-notification.component';
import { chatNotificationTheme } from './theme';

function mount(inputs: Record<string, unknown> = {}): ComponentFixture<DcfChatNotificationComponent> {
  const fixture = TestBed.createComponent(DcfChatNotificationComponent);
  for (const [key, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(key, value);
  }
  fixture.detectChanges();
  return fixture;
}

function element(fixture: ComponentFixture<DcfChatNotificationComponent>): HTMLElement {
  return fixture.nativeElement as HTMLElement;
}

const NOTIFICATIONS: AgentChatNotification[] = [
  {
    id: 'rate-limit',
    severity: 'warning',
    title: 'Slow down',
    message: 'Too many requests. Retry in a moment.',
    autoDismissMs: 0,
  },
  {
    id: 'stream-error',
    severity: 'error',
    message: 'The stream ended unexpectedly.',
    autoDismissMs: 0,
    actionLabel: 'Retry',
  },
];

describe('DcfChatNotificationComponent', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    TestBed.configureTestingModule({
      imports: [DcfChatNotificationComponent],
      providers: [
        {
          provide: TranslateService,
          useValue: {
            currentLang: 'en',
            onLangChange: new Subject(),
            onTranslationChange: new Subject(),
            onDefaultLangChange: new Subject(),
            onFallbackLangChange: new Subject(),
            get: (key: string) =>
              of(
                key === 'component.agent.notification.label'
                  ? 'Notifications'
                  : key === 'component.agent.notification.dismiss'
                    ? 'Dismiss notification'
                    : key
              ),
            instant: (key: string) =>
              key === 'component.agent.notification.label' ? 'Notifications' : 'Dismiss notification',
          },
        },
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
    vi.runOnlyPendingTimers();
    vi.useRealTimers();
    TestBed.resetTestingModule();
  });

  it('renders a polite live region with stacked notifications', () => {
    const fixture = mount({ notifications: NOTIFICATIONS });
    const region = element(fixture).querySelector('.dcf-chat-notification__list') as HTMLElement;

    expect(region.getAttribute('role')).toBe('status');
    expect(region.getAttribute('aria-live')).toBe('polite');
    expect(region.getAttribute('aria-atomic')).toBe('false');
    expect(element(fixture).querySelectorAll('.dcf-chat-notification__item').length).toBe(2);
  });

  it('renders severity, title, message, and action affordances', () => {
    const fixture = mount({ notifications: NOTIFICATIONS });
    const items = element(fixture).querySelectorAll('.dcf-chat-notification__item');

    expect(items[0].getAttribute('data-severity')).toBe('warning');
    expect(items[0].querySelector('.dcf-chat-notification__title')?.textContent).toContain('Slow down');
    expect(items[1].getAttribute('data-severity')).toBe('error');
    expect(items[1].querySelector('.dcf-chat-notification__message')?.textContent).toContain(
      'The stream ended unexpectedly.'
    );
    expect(items[1].querySelector('.dcf-chat-notification__action')?.textContent).toContain('Retry');
  });

  it('emits the action id when the action button is clicked', () => {
    const fixture = mount({ notifications: NOTIFICATIONS });
    const actions: string[] = [];
    fixture.componentInstance.actionEvent.subscribe((id) => actions.push(id));

    (element(fixture).querySelector('.dcf-chat-notification__action') as HTMLButtonElement).click();

    expect(actions).toEqual(['stream-error']);
  });

  it('dismisses on close and emits the id', () => {
    const fixture = mount({ notifications: NOTIFICATIONS });
    const dismissed: string[] = [];
    fixture.componentInstance.dismissedEvent.subscribe((id) => dismissed.push(id));

    (element(fixture).querySelector('.dcf-chat-notification__close') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(dismissed).toEqual(['rate-limit']);
    expect(element(fixture).querySelectorAll('.dcf-chat-notification__item').length).toBe(1);
  });

  it('auto-dismisses after the per-notification delay', () => {
    const fixture = mount({
      notifications: [
        {
          id: 'auto',
          severity: 'info',
          message: 'Auto dismiss me',
          autoDismissMs: 500,
        },
      ],
    });
    const dismissed: string[] = [];
    fixture.componentInstance.dismissedEvent.subscribe((id) => dismissed.push(id));

    vi.advanceTimersByTime(499);
    fixture.detectChanges();
    expect(dismissed).toEqual([]);

    vi.advanceTimersByTime(1);
    fixture.detectChanges();
    expect(dismissed).toEqual(['auto']);
    expect(element(fixture).querySelectorAll('.dcf-chat-notification__item').length).toBe(0);
  });

  it('falls back to the component auto-dismiss delay', () => {
    const fixture = mount({
      autoDismissMs: 300,
      notifications: [{ id: 'fallback', message: 'Using default' }],
    });
    const dismissed: string[] = [];
    fixture.componentInstance.dismissedEvent.subscribe((id) => dismissed.push(id));

    vi.advanceTimersByTime(300);
    fixture.detectChanges();

    expect(dismissed).toEqual(['fallback']);
  });

  it('does not auto-dismiss when the delay is zero', () => {
    const fixture = mount({
      autoDismissMs: 0,
      notifications: [{ id: 'sticky', message: 'Stay' }],
    });
    const dismissed: string[] = [];
    fixture.componentInstance.dismissedEvent.subscribe((id) => dismissed.push(id));

    vi.advanceTimersByTime(10000);
    fixture.detectChanges();

    expect(dismissed).toEqual([]);
    expect(element(fixture).querySelectorAll('.dcf-chat-notification__item').length).toBe(1);
  });

  it('hides the close affordance when not dismissible', () => {
    const fixture = mount({
      dismissible: false,
      notifications: [{ id: 'fixed', message: 'No close' }],
    });

    expect(element(fixture).querySelector('.dcf-chat-notification__close')).toBeNull();
  });

  it('clears pending timers when a notification leaves the input', () => {
    const fixture = mount({
      notifications: [{ id: 'gone', message: 'Removed', autoDismissMs: 100 }],
    });
    fixture.componentRef.setInput('notifications', []);
    fixture.detectChanges();
    const dismissed: string[] = [];
    fixture.componentInstance.dismissedEvent.subscribe((id) => dismissed.push(id));

    vi.advanceTimersByTime(1000);

    expect(dismissed).toEqual([]);
  });

  it('exposes the upstream inputs and outputs and the IDecafComponent members as signals', () => {
    const component = mount().componentInstance;
    for (const name of [
      'notifications',
      'autoDismissMs',
      'dismissible',
      'className',
      'uid',
      'locale',
      'refreshing',
      'enableDarkMode',
    ])
      expect(isSignal(component[name as keyof typeof component])).toBe(true);
    expect(typeof component.dismissedEvent.subscribe).toBe('function');
    expect(typeof component.actionEvent.subscribe).toBe('function');
  });

  it('joins the theme root classes with the caller className in elementClass', () => {
    const fixture = mount({ className: 'caller-class' });
    expect(fixture.componentInstance.elementClass()).toContain(chatNotificationTheme.root);
    expect(fixture.componentInstance.elementClass()).toContain('caller-class');
  });

  it('renders every theme slot and every union key with its fallback', () => {
    const fixture = mount({ notifications: NOTIFICATIONS });
    const root = element(fixture);
    for (const classes of [
      chatNotificationTheme.root,
      chatNotificationTheme.list,
      chatNotificationTheme.notification,
      chatNotificationTheme.icon,
      chatNotificationTheme.body,
      chatNotificationTheme.title,
      chatNotificationTheme.message,
      chatNotificationTheme.action,
      chatNotificationTheme.close,
    ]) {
      const tokens = classes.split(/\s+/).filter(Boolean);
      expect(
        Array.from(root.querySelectorAll<HTMLElement>('*')).some((node) =>
          tokens.every((token) => node.classList.contains(token))
        ),
        classes
      ).toBe(true);
    }
    for (const severity of ['info', 'success', 'warning', 'error'] as const) {
      fixture.componentRef.setInput('notifications', [{ id: severity, severity, message: severity, autoDismissMs: 0 }]);
      fixture.detectChanges();
      expect(root.querySelector(`[data-severity="${severity}"]`)).toBeTruthy();
      const tokens = chatNotificationTheme.severity[severity].split(/\s+/).filter(Boolean);
      const item = root.querySelector(`[data-severity="${severity}"]`)!;
      expect(tokens.every((token) => item.classList.contains(token))).toBe(true);
    }
    expect(fixture.componentInstance.severityOf({ id: 'fallback', message: 'default' })).toBe('info');
  });

  it('keeps one state class over its base slot in computed style with core.css loaded', () => {
    const core = readFileSync(join(process.cwd(), 'src/assets/core.css'), 'utf8');
    const fixture = mount({ notifications: NOTIFICATIONS });
    const items = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>('[data-severity]'));
    for (const item of items) {
      const colors = item.className
        .split(/\s+/)
        .filter((token: string) => token.startsWith('border-') && !['border', 'border-l-4'].includes(token));
      expect(colors).toHaveLength(1);
      expect(core).toContain(`.${colors[0]}`);
    }
    expect(chatNotificationTheme.notification).not.toMatch(/(?:^|\s)text-(?:gray|white)/);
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
    const fixture = mount({ notifications: NOTIFICATIONS });
    expect(fixture.debugElement.queryAll(By.directive(DcfButtonComponent)).length).toBe(3);
    expect(fixture.debugElement.query(By.directive(DcfIconComponent))).toBeTruthy();
  });

  it('exposes accessible names and states from translated keys and lets inputs override them', () => {
    const fixture = mount({ notifications: NOTIFICATIONS });
    expect(element(fixture).querySelector('section')?.getAttribute('aria-label')).toBe('Notifications');
    const close = element(fixture).querySelector('.dcf-chat-notification__close') as HTMLButtonElement;
    expect(close.getAttribute('aria-label')).toBe('Dismiss notification');
    fixture.componentRef.setInput('dismissible', false);
    fixture.detectChanges();
    expect(element(fixture).querySelector('.dcf-chat-notification__close')).toBeNull();
  });

  it('shows a visible focus outline and a 24 by 24 target on every interactive element', () => {
    const fixture = mount({ notifications: NOTIFICATIONS });
    const controls = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll<HTMLButtonElement>('button'));
    expect(controls.length).toBeGreaterThan(0);
    for (const control of controls) {
      expect(control.className).toContain('focus-visible:outline-2');
      expect(control.getAttribute('aria-label') || control.textContent?.trim()).toBeTruthy();
      expect(control.className).toContain('min-h-11');
      expect(control.className).toContain('min-w-11');
    }
  });
});
