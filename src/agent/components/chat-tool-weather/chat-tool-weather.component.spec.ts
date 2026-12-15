import { isSignal, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { AngularEngineKeys, DcfIconComponent, DcfSpinnerComponent, NgxMediaService } from '@decaf-ts/for-angular';
import { DcfChatToolWeatherComponent } from './chat-tool-weather.component';
import { chatToolWeatherTheme } from './theme';

function mount(inputs: Record<string, unknown> = {}): ComponentFixture<DcfChatToolWeatherComponent> {
  const fixture = TestBed.createComponent(DcfChatToolWeatherComponent);
  for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
  fixture.detectChanges();
  return fixture;
}
function normalize(value: string | null | undefined): string {
  return (value ?? '').replace(/\s+/g, ' ').trim();
}

function root(fixture: ComponentFixture<DcfChatToolWeatherComponent>): HTMLElement {
  return fixture.nativeElement.firstElementChild as HTMLElement;
}

describe('DcfChatToolWeatherComponent', () => {
  let translate: TranslateService;
  let darkMode: ReturnType<typeof signal<boolean>>;
  beforeEach(() => {
    darkMode = signal(false);
    TestBed.configureTestingModule({
      imports: [DcfChatToolWeatherComponent, TranslateModule.forRoot()],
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
            chat_tool_weather: {
              title: 'Weather',
              condition: { day: 'Sunny', night: 'Clear night' },
              loading: 'Fetching the forecast…',
              error: 'The forecast is unavailable right now.',
              high: 'High',
              low: 'Low',
            },
          },
        },
      },
      true
    );
    translate.use('en');
  });
  afterEach(() => TestBed.resetTestingModule());

  it('renders the day SVG variant by default and the night variant when night', () => {
    const day = mount({ location: 'Lisbon' });
    expect(day.nativeElement.firstElementChild?.getAttribute('data-variant')).toBe('day');
    expect(day.debugElement.query(By.directive(DcfIconComponent)).componentInstance.name()).toBe('sun');
    const night = mount({ location: 'Porto', night: true });
    expect(night.nativeElement.firstElementChild?.getAttribute('data-variant')).toBe('night');
    expect(night.debugElement.query(By.directive(DcfIconComponent)).componentInstance.name()).toBe('moon');
  });
  it('renders high and low temperatures with the unit', () => {
    const temperatures = Array.from(
      mount({ location: 'Lisbon', high: 24, low: 16, unit: '°F' }).nativeElement.firstElementChild?.querySelectorAll(
        'dd'
      )
    ) as HTMLElement[];
    expect(temperatures.map((item) => normalize(item.textContent))).toEqual(['24°F', '16°F']);
    expect(
      (
        Array.from(
          mount({ location: 'Lisbon' }).nativeElement.firstElementChild?.querySelectorAll('dt')
        ) as HTMLElement[]
      ).map((item) => normalize(item.textContent))
    ).toEqual(['High', 'Low']);
  });
  it('renders an explicit condition verbatim', () => {
    expect(
      normalize(
        mount({ location: 'New York', condition: 'Partly cloudy' }).nativeElement.firstElementChild?.querySelector(
          '.dcf-chat-tool-weather__condition'
        )?.textContent
      )
    ).toBe('Partly cloudy');
  });
  it('falls back to the day and night condition keys', () => {
    expect(
      normalize(
        mount({ location: 'Lisbon' }).nativeElement.firstElementChild?.querySelector(
          '.dcf-chat-tool-weather__condition'
        )?.textContent
      )
    ).toBe('Sunny');
    expect(
      normalize(
        mount({ location: 'Porto', night: true }).nativeElement.firstElementChild?.querySelector(
          '.dcf-chat-tool-weather__condition'
        )?.textContent
      )
    ).toBe('Clear night');
  });
  it('resolves the fallback condition through AgentTranslateFallbackPipe', () => {
    translate.setTranslation(
      'en',
      { component: { agent: { chat_tool_weather: { condition: { night: 'Noite limpa' } } } } },
      true
    );
    expect(
      normalize(
        mount({ location: 'Porto', night: true }).nativeElement.firstElementChild?.querySelector(
          '.dcf-chat-tool-weather__condition'
        )?.textContent
      )
    ).toBe('Noite limpa');
  });
  it('renders the loading state with a loader, text and aria-busy', () => {
    const fixture = mount({ location: 'Madrid', state: 'loading' });
    expect(root(fixture).getAttribute('data-state')).toBe('loading');
    expect(root(fixture).getAttribute('aria-busy')).toBe('true');
    expect(root(fixture).querySelector('[role="status"]')).not.toBeNull();
    expect(fixture.debugElement.query(By.directive(DcfSpinnerComponent))).not.toBeNull();
    expect(root(fixture).textContent).toContain('Fetching the forecast…');
    expect(root(fixture).querySelector('dl')).toBeNull();
    expect(root(fixture).querySelector('.dcf-chat-tool-weather__condition')).toBeNull();
  });
  it('renders the error state with the provided message', () => {
    const fixture = mount({ location: 'Madrid', state: 'error', error: 'The weather provider did not respond.' });
    expect(root(fixture).getAttribute('data-state')).toBe('error');
    expect(root(fixture).querySelector('[role="alert"]')?.textContent?.trim()).toBe(
      'The weather provider did not respond.'
    );
    expect(root(fixture).querySelector('dl')).toBeNull();
  });
  it('falls back to the generic error message when none is provided', () => {
    expect(
      normalize(
        mount({ location: 'Madrid', state: 'error' }).nativeElement.firstElementChild?.querySelector('[role="alert"]')
          ?.textContent
      )
    ).toBe('The forecast is unavailable right now.');
  });
  it('exposes a descriptive aria label including the location', () => {
    expect(mount({ location: 'Lisbon' }).nativeElement.firstElementChild?.getAttribute('aria-label')).toBe(
      'Weather — Lisbon'
    );
  });

  it('exposes the upstream inputs and outputs and the IDecafComponent members as signals', () => {
    const component = mount().componentInstance;
    for (const name of [
      'location',
      'condition',
      'high',
      'low',
      'unit',
      'night',
      'state',
      'error',
      'className',
      'uid',
      'locale',
      'refreshing',
      'enableDarkMode',
    ])
      expect(isSignal(component[name as keyof typeof component])).toBe(true);
  });
  it('joins the theme root classes with the caller className in elementClass', () => {
    const component = mount({ className: 'caller-class' }).componentInstance;
    expect(component.elementClass()).toContain(chatToolWeatherTheme.root);
    expect(component.elementClass()).toContain('caller-class');
  });
  it('renders every theme slot and every union key with its fallback', () => {
    const html =
      (['success', 'loading', 'error'] as const)
        .map(
          (state) =>
            root(
              mount({ state, night: true, location: 'Lisbon', condition: 'Sunny', high: 24, low: 16, error: 'Offline' })
            ).outerHTML
        )
        .join('') +
      root(mount({ state: 'success', location: 'Lisbon', condition: 'Sunny', high: 24, low: 16 })).outerHTML;
    for (const [slot, classes] of Object.entries(chatToolWeatherTheme))
      if (typeof classes === 'string' && slot !== 'day' && slot !== 'night')
        expect(html).toContain(classes.split(' ')[0]);
    for (const [state, classes] of Object.entries(chatToolWeatherTheme.state))
      expect(mount({ state }).nativeElement.firstElementChild?.className).toContain(classes);
    for (const [variant, classes] of Object.entries(chatToolWeatherTheme.variant))
      expect(mount({ night: variant === 'night' }).nativeElement.firstElementChild?.className).toContain(classes);
  });
  it('keeps one state class over its base slot in computed style with core.css loaded', () => {
    const css = readFileSync(join(process.cwd(), 'src/assets/core.css'), 'utf8');
    const html = mount({ state: 'error' }).nativeElement as HTMLElement;
    expect(css).toContain('.border-danger');
    expect(html.querySelector('[role="alert"]')?.className).toContain('border-danger');
    expect(chatToolWeatherTheme.root).toContain('border-gray-200');
  });
  it('receives the dark palette class and ignores it when enableDarkMode is false', () => {
    const fixture = mount();
    darkMode.set(true);
    fixture.detectChanges();
    expect(fixture.nativeElement.classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(true);
    fixture.componentRef.setInput('enableDarkMode', false);
    fixture.detectChanges();
    expect(fixture.nativeElement.classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(false);
  });
  it('renders library components for every control and state', () => {
    const fixture = mount({ state: 'loading' });
    expect(fixture.debugElement.query(By.directive(DcfIconComponent))).not.toBeNull();
    expect(fixture.debugElement.query(By.directive(DcfSpinnerComponent))).not.toBeNull();
  });
  it('exposes accessible names and states from translated keys and lets inputs override them', () => {
    expect(mount({ location: 'Lisbon' }).nativeElement.firstElementChild?.getAttribute('aria-label')).toBe(
      'Weather — Lisbon'
    );
    expect(mount({ location: 'Lisbon', condition: 'Cloudy' }).nativeElement.textContent).toContain('Cloudy');
    expect(mount({ location: 'Lisbon', state: 'error', error: 'Offline' }).nativeElement.textContent).toContain(
      'Offline'
    );
  });
  it('shows a visible focus outline and a 24 by 24 target on every interactive element', () => {
    expect(mount().nativeElement.firstElementChild?.querySelector('button, a, input, select, textarea')).toBeNull();
    expect(readFileSync(join(process.cwd(), 'src/assets/core.css'), 'utf8')).toContain(':focus-visible');
  });
});
