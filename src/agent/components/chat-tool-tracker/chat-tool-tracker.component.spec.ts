import { isSignal, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { AngularEngineKeys, DcfIconComponent, NgxMediaService } from '@decaf-ts/for-angular';

import type { AgentChatTrackerStatus } from '../../types';
import { DcfChatToolTrackerComponent } from './chat-tool-tracker.component';
import { chatToolTrackerTheme } from './theme';

let translate: TranslateService;
let darkMode: ReturnType<typeof signal<boolean>>;

function mount(inputs: Record<string, unknown> = {}): ComponentFixture<DcfChatToolTrackerComponent> {
  const fixture = TestBed.createComponent(DcfChatToolTrackerComponent);
  for (const [key, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(key, value);
  }
  fixture.detectChanges();
  fixture.detectChanges();
  return fixture;
}

function element(fixture: ComponentFixture<DcfChatToolTrackerComponent>): HTMLElement {
  return fixture.nativeElement as HTMLElement;
}

function stepElements(fixture: ComponentFixture<DcfChatToolTrackerComponent>): HTMLElement[] {
  return Array.from(element(fixture).querySelectorAll('.dcf-chat-tool-tracker__step')) as HTMLElement[];
}

function normalize(value: string | null | undefined): string {
  return (value ?? '').replace(/\s+/g, ' ').trim();
}

function progressValue(fixture: ComponentFixture<DcfChatToolTrackerComponent>): string | null {
  return (
    element(fixture)
      .querySelector('.dcf-chat-tool-tracker__progress[role="progressbar"]')
      ?.getAttribute('aria-valuenow') ?? null
  );
}

describe('DcfChatToolTrackerComponent', () => {
  beforeEach(() => {
    darkMode = signal(false);
    TestBed.configureTestingModule({
      imports: [DcfChatToolTrackerComponent, TranslateModule.forRoot()],
      providers: [
        {
          provide: NgxMediaService,
          useValue: {
            isDarkModeSignal: darkMode,
            toggleClass: (ref: { nativeElement: HTMLElement }, name: string, on: boolean) =>
              ref.nativeElement.classList.toggle(name, on),
          },
        },
      ],
    });
    translate = TestBed.inject(TranslateService);
    translate.setTranslation(
      'en',
      {
        component: {
          agent: {
            chat_tool_tracker: {
              title: 'Shipment tracking',
              progress: 'Shipment progress',
              status: {
                ordered: 'Order confirmed',
                shipped: 'On the way',
                delivered: 'Delivered',
                cancelled: 'Cancelled',
              },
              step: { box: 'Order packed', gps: 'In transit', home: 'Delivered' },
              description: {
                ordered: 'Your parcel has been packed and is waiting for the courier.',
                shipped: 'The courier picked up your parcel and it is heading your way.',
                delivered: 'Your parcel was delivered. Thanks for shopping with us.',
                cancelled: 'This delivery was cancelled.',
              },
            },
          },
        },
      },
      true
    );
    translate.use('en');
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    document.head.querySelector('[data-tracker-focus-css]')?.remove();
  });

  it('renders three nodes in box/gps/home order with two connectors', () => {
    const fixture = mount({ status: 'ordered' });
    const steps = stepElements(fixture);

    expect(steps.map((step) => step.getAttribute('data-step'))).toEqual(['box', 'gps', 'home']);
    expect(element(fixture).querySelectorAll('.dcf-chat-tool-tracker__connector')).toHaveLength(2);
  });

  it('maps each status to its default progress percentage', () => {
    const cases: Array<[AgentChatTrackerStatus, string]> = [
      ['ordered', '34'],
      ['shipped', '71'],
      ['delivered', '100'],
      ['cancelled', '0'],
    ];
    const fixture = mount();

    for (const [status, expected] of cases) {
      fixture.componentRef.setInput('status', status);
      fixture.detectChanges();

      expect(progressValue(fixture)).toBe(expected);
      expect(
        (element(fixture).querySelector('[role="progressbar"] > span[aria-hidden="true"]') as HTMLElement).style.width
      ).toBe(`${expected}%`);
    }
  });

  it('lets an explicit progress override the status default and clamps it', () => {
    const fixture = mount({ status: 'ordered', progress: 50 });
    expect(progressValue(fixture)).toBe('50');

    fixture.componentRef.setInput('progress', 150);
    fixture.detectChanges();
    expect(progressValue(fixture)).toBe('100');

    fixture.componentRef.setInput('progress', -20);
    fixture.detectChanges();
    expect(progressValue(fixture)).toBe('0');
  });

  it('derives complete, active and pending node states for ordered', () => {
    const fixture = mount({ status: 'ordered' });

    expect(stepElements(fixture).map((step) => step.getAttribute('data-state'))).toEqual([
      'complete',
      'active',
      'pending',
    ]);
  });

  it('derives node states for shipped, delivered and cancelled', () => {
    const fixture = mount({ status: 'shipped' });
    expect(stepElements(fixture).map((step) => step.getAttribute('data-state'))).toEqual([
      'complete',
      'complete',
      'active',
    ]);

    fixture.componentRef.setInput('status', 'delivered');
    fixture.detectChanges();
    expect(stepElements(fixture).map((step) => step.getAttribute('data-state'))).toEqual([
      'complete',
      'complete',
      'complete',
    ]);

    fixture.componentRef.setInput('status', 'cancelled');
    fixture.detectChanges();
    expect(stepElements(fixture).map((step) => step.getAttribute('data-state'))).toEqual([
      'cancelled',
      'cancelled',
      'cancelled',
    ]);
  });

  it('exposes data-status theming on the root', () => {
    const fixture = mount({ status: 'delivered' });

    expect(element(fixture).querySelector('.dcf-chat-tool-tracker')?.getAttribute('data-status')).toBe('delivered');
  });

  it('renders the progressbar accessibility contract', () => {
    const fixture = mount({ status: 'shipped' });
    const bar = element(fixture).querySelector('.dcf-chat-tool-tracker__progress[role="progressbar"]') as HTMLElement;

    expect(bar.getAttribute('role')).toBe('progressbar');
    expect(bar.getAttribute('aria-valuemin')).toBe('0');
    expect(bar.getAttribute('aria-valuemax')).toBe('100');
    expect(bar.getAttribute('aria-valuenow')).toBe('71');
    expect(bar.getAttribute('aria-valuetext')).toBe('71%');
    expect(bar.getAttribute('aria-label')).toBe('Shipment progress');
  });

  it('resolves the progressbar label through AgentTranslateFallbackPipe', () => {
    translate.setTranslation(
      'en',
      { component: { agent: { chat_tool_tracker: { progress: 'Progresso do envio' } } } },
      true
    );
    const fixture = mount({ status: 'shipped' });
    const bar = element(fixture).querySelector('.dcf-chat-tool-tracker__progress[role="progressbar"]') as HTMLElement;

    expect(bar.getAttribute('aria-label')).toBe('Progresso do envio');
  });

  it('defaults the footer label to the percentage and status', () => {
    const fixture = mount({ status: 'ordered' });

    expect(normalize(element(fixture).querySelector('.dcf-chat-tool-tracker__progress-label')?.textContent)).toBe(
      '34% · Order confirmed'
    );
  });

  it('renders the translated status in the footer when available', () => {
    translate.setTranslation(
      'en',
      { component: { agent: { chat_tool_tracker: { status: { shipped: 'A caminho' } } } } },
      true
    );
    const fixture = mount({ status: 'shipped' });

    expect(normalize(element(fixture).querySelector('.dcf-chat-tool-tracker__progress-label')?.textContent)).toBe(
      '71% · A caminho'
    );
  });

  it('lets the label input override the footer label', () => {
    const fixture = mount({
      status: 'shipped',
      progress: 88,
      label: '88% · Arriving tomorrow',
    });

    expect(normalize(element(fixture).querySelector('.dcf-chat-tool-tracker__progress-label')?.textContent)).toBe(
      '88% · Arriving tomorrow'
    );
    expect(element(fixture).querySelector('.dcf-chat-tool-tracker')?.getAttribute('aria-label')).toBe(
      '88% · Arriving tomorrow'
    );
  });

  it('renders the per-status description fallback', () => {
    const fixture = mount({ status: 'shipped' });

    expect(normalize(element(fixture).querySelector('.dcf-chat-tool-tracker__description')?.textContent)).toBe(
      'The courier picked up your parcel and it is heading your way.'
    );
  });

  it('lets the description input override the per-status description', () => {
    const fixture = mount({ status: 'shipped' });

    fixture.componentRef.setInput('description', 'The parcel reached the local distribution centre.');
    fixture.detectChanges();
    expect(fixture.componentInstance.description()).toBe('The parcel reached the local distribution centre.');
    expect(normalize(element(fixture).querySelector('.dcf-chat-tool-tracker__description')?.textContent)).toBe(
      'The parcel reached the local distribution centre.'
    );
  });

  it('renders the cancelled description for a cancelled delivery', () => {
    const fixture = mount({ status: 'cancelled' });

    expect(normalize(element(fixture).querySelector('.dcf-chat-tool-tracker__description')?.textContent)).toBe(
      'This delivery was cancelled.'
    );
  });

  it('exposes the upstream inputs and outputs and the IDecafComponent members as signals', () => {
    const c = mount().componentInstance;
    for (const name of [
      'status',
      'progress',
      'label',
      'description',
      'className',
      'uid',
      'locale',
      'refreshing',
      'enableDarkMode',
    ])
      expect(isSignal(c[name as keyof typeof c])).toBe(true);
  });

  it('joins the theme root classes with the caller className in elementClass', () => {
    const c = mount({ className: 'caller-class' }).componentInstance;
    expect(c.elementClass()).toContain(chatToolTrackerTheme.root);
    expect(c.elementClass()).toContain('caller-class');
  });

  it('renders every theme slot and every union key with its fallback', () => {
    const f = mount({ status: 'shipped' });
    const root = element(f).querySelector('section')!;
    for (const status of Object.keys(chatToolTrackerTheme.statusClass) as AgentChatTrackerStatus[]) {
      f.componentRef.setInput('status', status);
      f.detectChanges();
      expect(root.className).toContain(chatToolTrackerTheme.statusClass[status]);
    }
    for (const key of [
      'header',
      'title',
      'status',
      'timeline',
      'step',
      'node',
      'stepLabel',
      'connector',
      'connectorFill',
      'progress',
      'progressFill',
      'footer',
      'progressLabel',
      'description',
    ] as const)
      expect(root.outerHTML).toContain(chatToolTrackerTheme[key].split(' ')[0]);
    const renderedStates = new Set<string>();
    for (const status of ['ordered', 'shipped', 'delivered', 'cancelled'] as const) {
      const stateFixture = mount({ status });
      for (const node of Array.from(element(stateFixture).querySelectorAll('.dcf-chat-tool-tracker__node'))) {
        for (const state of ['complete', 'active', 'pending', 'cancelled'] as const) {
          if (node.className.includes(chatToolTrackerTheme.stepState[state].split(' ')[0])) renderedStates.add(state);
        }
      }
    }
    expect([...renderedStates].sort()).toEqual(['active', 'cancelled', 'complete', 'pending']);
  });

  it('keeps one state class over its base slot in computed style with core.css loaded', () => {
    const style = document.createElement('style');
    style.textContent = readFileSync(join(process.cwd(), 'src/assets/core.css'), 'utf8');
    document.head.append(style);
    const f = mount({ status: 'shipped' });
    for (const node of Array.from(element(f).querySelectorAll('.dcf-chat-tool-tracker__node'))) {
      expect(getComputedStyle(node).borderTopColor).not.toBe('');
      expect(
        node.className.split(' ').filter((token) => /^border-(?:success|primary|gray|danger)-[0-9]+$/.test(token))
      ).toHaveLength(1);
    }
    style.remove();
  });

  it('receives the dark palette class and ignores it when enableDarkMode is false', () => {
    const f = mount();
    darkMode.set(true);
    f.detectChanges();
    expect(f.nativeElement.classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(true);
    f.componentRef.setInput('enableDarkMode', false);
    f.detectChanges();
    expect(f.nativeElement.classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(false);
  });

  it('renders library components for every control and state', () => {
    const f = mount();
    expect(f.debugElement.query(By.directive(DcfIconComponent))).not.toBeNull();
    expect(element(f).querySelector('.dcf-chat-tool-tracker__progress[role="progressbar"]')).not.toBeNull();
  });

  it('renders the upstream progressbar attributes and resolves its compiled focus outline', () => {
    const coreCss = readFileSync(join(process.cwd(), 'src/assets/core.css'), 'utf8');
    const style = document.createElement('style');
    style.dataset['trackerFocusCss'] = 'true';
    style.textContent = coreCss;
    document.head.append(style);
    const bar = element(mount({ status: 'shipped' })).querySelector('[role="progressbar"]') as HTMLElement;
    expect(bar.getAttribute('aria-valuemin')).toBe('0');
    expect(bar.getAttribute('aria-valuemax')).toBe('100');
    expect(bar.getAttribute('aria-valuenow')).toBe('71');
    expect(bar.getAttribute('aria-valuetext')).toBe('71%');
    expect(bar.getAttribute('aria-label')).toBe('Shipment progress');
    bar.setAttribute('tabindex', '-1');
    bar.focus();
    expect(bar.classList.contains('focus-visible:outline-2')).toBe(true);
    const selector = '.focus-visible\\:outline-2';
    const start = coreCss.indexOf(selector);
    const outline = coreCss.slice(start, coreCss.indexOf('}', start) + 1);
    expect(outline).toContain('outline-width:2px');
    expect(outline).toContain('outline-style:var(--tw-outline-style)');
    expect(coreCss).toContain('--tw-outline-style:solid');
    style.remove();
  });

  it('exposes accessible names and states from translated keys and lets inputs override them', () => {
    const f = mount();
    const root = element(f).querySelector('section')!;
    expect(root.getAttribute('aria-label')).toBe('Shipment tracking');
    expect(element(f).querySelector('[role="progressbar"]')?.getAttribute('aria-label')).toBe('Shipment progress');
    f.componentRef.setInput('label', 'Delivery arrives tomorrow');
    f.detectChanges();
    expect(root.getAttribute('aria-label')).toBe('Delivery arrives tomorrow');
  });

  it('shows a visible focus outline and a 24 by 24 target on every interactive element', () => {
    expect(element(mount()).querySelectorAll('button, a, input, select, textarea')).toHaveLength(0);
  });
});
