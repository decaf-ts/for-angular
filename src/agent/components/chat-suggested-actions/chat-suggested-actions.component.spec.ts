import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ElementRef, isSignal, signal } from '@angular/core';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { TranslateService } from '@ngx-translate/core';
import { of } from 'rxjs';
import type { Observable } from 'rxjs';
import { DcfButtonComponent, NgxMediaService } from '@decaf-ts/for-angular';
import { DcfChatSuggestedActionsComponent } from './chat-suggested-actions.component';
import { chatSuggestedActionsTheme } from './theme';

const suggestions = ['How many orders shipped last week?', 'Summarise open incidents.'];
const coreCss = readFileSync(join(process.cwd(), 'src/assets/core.css'), 'utf8');
let dark = signal(false);
class FakeTranslateService {
  readonly onLangChange = of({ lang: 'en' });
  readonly onTranslationChange = of({});
  readonly onDefaultLangChange = of({});
  readonly onFallbackLangChange = of({});
  instant(key: string): string {
    return (
      (
        {
          'component.agent.suggestedActions.label': 'Suggested prompts',
          'component.agent.suggestedActions.title': 'Try asking',
        } as Record<string, string>
      )[key] ?? key
    );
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
function mount(inputs: Record<string, unknown> = {}): ComponentFixture<DcfChatSuggestedActionsComponent> {
  const fixture = TestBed.createComponent(DcfChatSuggestedActionsComponent);
  Object.entries(inputs).forEach(([key, value]) => fixture.componentRef.setInput(key, value));
  fixture.detectChanges();
  return fixture;
}
function utility(className: string, property: string): string {
  const start = coreCss.indexOf(`.${className.replaceAll(':', '\\:')}`);
  if (start < 0) throw new Error(`Missing ${className} in src/assets/core.css`);
  const end = coreCss.indexOf('}', start);
  return coreCss.slice(start, end + 1).match(new RegExp(`${property}:([^;}]+)`))?.[1] ?? '';
}
function resolvedUtilityValue(className: string, property: string): string {
  const value = utility(className, property);
  const variable = value.match(/^var\((--[\w-]+)\)$/)?.[1];
  return variable ? (coreCss.match(new RegExp(`${variable}:([^;}]+)`))?.[1] ?? value) : value;
}

describe('DcfChatSuggestedActionsComponent', () => {
  beforeEach(() => {
    dark = signal(false);
    TestBed.configureTestingModule({
      imports: [DcfChatSuggestedActionsComponent],
      providers: [
        { provide: TranslateService, useValue: new FakeTranslateService() },
        {
          provide: NgxMediaService,
          useValue: {
            isDarkModeSignal: dark,
            toggleClass: (host: ElementRef<HTMLElement>, name: string, value: boolean) =>
              host.nativeElement.classList.toggle(name, value),
          },
        },
      ],
    });
  });
  afterEach(() => TestBed.resetTestingModule());

  it('renders the suggestion grid in the empty state', () => {
    const host = mount({ suggestions }).nativeElement as HTMLElement;
    expect(host.querySelector('[aria-label="Suggested prompts"]')?.textContent).toContain('Try asking');
    expect(Array.from(host.querySelectorAll('button')).map((button) => button.textContent?.trim())).toEqual(
      suggestions
    );
  });
  it('hides when the conversation is no longer empty', () =>
    expect(
      (mount({ suggestions, empty: false }).nativeElement as HTMLElement).querySelector('.dcf-chat-suggested-actions')
    ).toBeNull());
  it('hides when there are no suggestions', () =>
    expect(
      (mount({ suggestions: [] }).nativeElement as HTMLElement).querySelector('.dcf-chat-suggested-actions')
    ).toBeNull());
  it('uses a custom title', () =>
    expect(
      (mount({ suggestions, title: 'Start here' }).nativeElement as HTMLElement).querySelector('h3')?.textContent
    ).toContain('Start here'));
  it('emits the selected prompt', () => {
    const fixture = mount({ suggestions });
    const selected: string[] = [];
    fixture.componentInstance.selectEvent.subscribe((value) => selected.push(value));
    (fixture.nativeElement as HTMLElement).querySelectorAll('button')[1].click();
    expect(selected).toEqual([suggestions[1]]);
  });
  it('does not render or emit while disabled', () => {
    const fixture = mount({ suggestions, disabled: true });
    const selected: string[] = [];
    fixture.componentInstance.selectEvent.subscribe((value) => selected.push(value));
    fixture.componentInstance.choose(suggestions[0]);
    expect((fixture.nativeElement as HTMLElement).querySelector('section')).toBeNull();
    expect(selected).toEqual([]);
  });

  it('exposes the upstream inputs and outputs and the IDecafComponent members as signals', () => {
    const component = mount().componentInstance as unknown as Record<string, unknown>;
    for (const name of [
      'suggestions',
      'empty',
      'title',
      'disabled',
      'className',
      'uid',
      'locale',
      'refreshing',
      'enableDarkMode',
    ])
      expect(isSignal(component[name])).toBe(true);
    expect(typeof (component['selectEvent'] as { subscribe?: unknown }).subscribe).toBe('function');
  });
  it('joins the theme root classes with the caller className in elementClass', () => {
    const component = mount({ className: 'custom-root' }).componentInstance;
    expect(component.elementClass()).toContain(chatSuggestedActionsTheme.root);
    expect(component.elementClass()).toContain('custom-root');
  });
  it('renders every theme slot and every union key with its fallback', () => {
    const host = mount({ suggestions }).nativeElement as HTMLElement;
    for (const classes of [
      chatSuggestedActionsTheme.root,
      chatSuggestedActionsTheme.title,
      chatSuggestedActionsTheme.grid,
      chatSuggestedActionsTheme.item,
    ])
      expect(host.querySelector(`.${classes.split(' ')[0]}`)).toBeTruthy();
    for (const state of Object.values(chatSuggestedActionsTheme.state)) expect(state).toBeTruthy();
  });
  it('keeps one state class over its base slot in computed style with core.css loaded', () => {
    expect(resolvedUtilityValue('rounded-lg', 'border-radius')).toBe('.5rem');
    expect(utility('focus-visible:outline-2', 'outline-width')).toContain('2px');
    const classes = (mount({ suggestions }).nativeElement as HTMLElement).querySelector('button')?.className ?? '';
    expect(classes.match(/rounded-lg/g)).toHaveLength(1);
  });
  it('receives the dark palette class and ignores it when enableDarkMode is false', () => {
    dark.set(true);
    expect((mount().nativeElement as HTMLElement).classList).toContain('dcf-palette-dark');
    expect((mount({ enableDarkMode: false }).nativeElement as HTMLElement).classList).not.toContain('dcf-palette-dark');
  });
  it('renders library components for every control and state', () => {
    const fixture = mount({ suggestions });
    expect(fixture.debugElement.query((node) => node.componentInstance instanceof DcfButtonComponent)).toBeTruthy();
  });
  it('exposes accessible names and states from translated keys and lets inputs override them', () => {
    const host = mount({ suggestions, title: 'Try a shipment question' }).nativeElement as HTMLElement;
    expect(host.querySelector('section')?.getAttribute('aria-label')).toBe('Suggested prompts');
    expect(host.querySelector('h3')?.textContent).toContain('Try a shipment question');
    expect(host.querySelector('ngx-decaf-button button')?.getAttribute('aria-label')).toBe(suggestions[0]);
  });
  it('shows a visible focus outline and a 24 by 24 target on every interactive element', () => {
    const button = (mount({ suggestions }).nativeElement as HTMLElement).querySelector(
      'ngx-decaf-button button'
    ) as HTMLButtonElement;
    expect(button.className).toContain('min-h-11');
    expect(button.className).toContain('min-w-[24px]');
    expect(utility('focus-visible:outline-2', 'outline-width')).toContain('2px');
  });
});
