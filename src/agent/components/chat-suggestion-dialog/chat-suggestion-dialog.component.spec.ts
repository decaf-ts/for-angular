import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ElementRef, isSignal, signal } from '@angular/core';
import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { AngularEngineKeys, NgxMediaService } from '@decaf-ts/for-angular';
import { DcfChatSuggestionDialogComponent } from './chat-suggestion-dialog.component';
import { chatSuggestionDialogTheme } from './theme';

const coreCss = readFileSync(join(process.cwd(), 'src/assets/core.css'), 'utf8');
let darkMode: ReturnType<typeof signal<boolean>>;

function mount(inputs: Record<string, unknown> = {}): ComponentFixture<DcfChatSuggestionDialogComponent> {
  const fixture = TestBed.createComponent(DcfChatSuggestionDialogComponent);
  for (const [key, value] of Object.entries(inputs)) fixture.componentRef.setInput(key, value);
  fixture.detectChanges();
  return fixture;
}

function element(fixture: ComponentFixture<DcfChatSuggestionDialogComponent>): HTMLElement {
  return fixture.nativeElement as HTMLElement;
}

function panelOf(fixture: ComponentFixture<DcfChatSuggestionDialogComponent>): HTMLElement {
  return element(fixture).querySelector('[role="dialog"]') as HTMLElement;
}

function buttonOf(fixture: ComponentFixture<DcfChatSuggestionDialogComponent>, action: string): HTMLButtonElement {
  return element(fixture).querySelector(`[data-action="${action}"] button`) as HTMLButtonElement;
}

function keydown(target: EventTarget, init: KeyboardEventInit): KeyboardEvent {
  const event = new KeyboardEvent('keydown', { bubbles: true, cancelable: true, ...init });
  target.dispatchEvent(event);
  return event;
}

function expectSlotRendered(root: HTMLElement, classes: string): void {
  const tokens = classes.split(/\s+/).filter(Boolean);
  expect(
    Array.from(root.querySelectorAll<HTMLElement>('*')).some((el) =>
      tokens.every((token) => el.classList.contains(token))
    )
  ).toBe(true);
}

function compiledRule(className: string): string {
  const selector = `.${className.replaceAll(':', '\\:')}`;
  const start = coreCss.indexOf(selector);
  if (start < 0) throw new Error(`Missing compiled utility ${className}`);
  return coreCss.slice(start, coreCss.indexOf('}', start) + 1);
}

function compiledOutline(target: HTMLElement): void {
  target.focus();
  expect(target.className).toContain('focus-visible:outline-2');
  expect(compiledRule('focus-visible:outline-2')).toContain('outline-style:var(--tw-outline-style)');
  expect(coreCss).toContain('--tw-outline-style:solid');
  expect(Number(compiledRule('focus-visible:outline-2').match(/outline-width:(\d+)px/)?.[1])).toBeGreaterThanOrEqual(2);
}

describe('DcfChatSuggestionDialogComponent', () => {
  beforeEach(() => {
    darkMode = signal(false);
    TestBed.configureTestingModule({
      imports: [DcfChatSuggestionDialogComponent, TranslateModule.forRoot()],
      providers: [
        {
          provide: NgxMediaService,
          useValue: {
            isDarkModeSignal: darkMode,
            toggleClass: (elementRef: ElementRef<HTMLElement>, className: string, enabled: boolean) =>
              elementRef.nativeElement.classList.toggle(className, enabled),
          },
        },
      ],
    });
    const translate = TestBed.inject(TranslateService);
    translate.setTranslation('en', {
      component: {
        agent: {
          suggestion_dialog: {
            title: 'Suggested change',
            description: 'Review the AI-generated suggestion before applying it.',
            close: 'Close',
            ignore: 'Ignore',
            apply: 'Apply',
          },
        },
      },
    });
    translate.setDefaultLang('en');
    translate.use('en');
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    document.head.querySelector('[data-suggestion-dialog-core-css]')?.remove();
  });

  it('renders nothing while closed', () => {
    const fixture = mount({ suggestion: 'Rename the chat' });
    expect(panelOf(fixture)).toBeNull();
  });

  it('renders a labelled modal with the suggestion and actions', async () => {
    const fixture = mount({ open: true, suggestion: 'Rename the chat to Q4 review' });
    await Promise.resolve();
    await Promise.resolve();
    fixture.detectChanges();
    const panel = panelOf(fixture);
    expect(panel.getAttribute('role')).toBe('dialog');
    expect(panel.getAttribute('aria-modal')).toBe('true');
    const titleId = panel.getAttribute('aria-labelledby');
    const descriptionId = panel.getAttribute('aria-describedby');
    expect(titleId).toBe(fixture.componentInstance.titleId);
    expect(descriptionId).toBe(fixture.componentInstance.descriptionId);
    expect(element(fixture).querySelector(`#${titleId}`)?.textContent).toContain('Suggested change');
    expect(element(fixture).querySelector(`#${descriptionId}`)?.textContent).toContain(
      'Review the AI-generated suggestion'
    );
    expect(element(fixture).querySelector('.dcf-chat-suggestion-dialog__suggestion')?.textContent).toContain(
      'Rename the chat to Q4 review'
    );
    expect(buttonOf(fixture, 'apply').textContent).toContain('Apply');
    expect(buttonOf(fixture, 'ignore').textContent).toContain('Ignore');
    expect(document.activeElement).toBe(panel);
  });

  it('uses a custom title and description', () => {
    const fixture = mount({
      open: true,
      suggestion: 'Rewrite',
      title: 'Rewrite title?',
      description: 'This will update the conversation title.',
    });
    expect(element(fixture).querySelector('.dcf-chat-suggestion-dialog__title')?.textContent).toContain(
      'Rewrite title?'
    );
    expect(element(fixture).querySelector('.dcf-chat-suggestion-dialog__description')?.textContent).toContain(
      'This will update the conversation title.'
    );
  });

  it('emits the suggestion when applied', () => {
    const fixture = mount({ open: true, suggestion: 'A better title' });
    const applied: string[] = [];
    fixture.componentInstance.applyEvent.subscribe((value) => applied.push(value));
    buttonOf(fixture, 'apply').click();
    expect(applied).toEqual(['A better title']);
  });

  it('disables apply when the suggestion is blank', () => {
    const fixture = mount({ open: true, suggestion: '   ' });
    const applied: string[] = [];
    fixture.componentInstance.applyEvent.subscribe((value) => applied.push(value));
    expect(buttonOf(fixture, 'apply').disabled).toBe(true);
    fixture.componentInstance.applySuggestion();
    expect(applied).toEqual([]);
  });

  it('emits ignore from the button, close button, and backdrop', () => {
    const fixture = mount({ open: true, suggestion: 'Suggestion' });
    let ignored = 0;
    fixture.componentInstance.ignoreEvent.subscribe(() => ignored++);
    buttonOf(fixture, 'ignore').click();
    buttonOf(fixture, 'close').click();
    element(fixture)
      .querySelector('[data-role="overlay"]')!
      .dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(ignored).toBe(3);
  });

  it('does not ignore when the dialog panel itself is clicked', () => {
    const fixture = mount({ open: true, suggestion: 'Suggestion' });
    let ignored = 0;
    fixture.componentInstance.ignoreEvent.subscribe(() => ignored++);
    panelOf(fixture).click();
    expect(ignored).toBe(0);
  });

  it('ignores on Escape', () => {
    const fixture = mount({ open: true, suggestion: 'Suggestion' });
    let ignored = 0;
    fixture.componentInstance.ignoreEvent.subscribe(() => ignored++);
    const event = keydown(document, { key: 'Escape' });
    expect(event.defaultPrevented).toBe(true);
    expect(ignored).toBe(1);
  });

  it('applies on Enter when the dialog is focused', () => {
    const fixture = mount({ open: true, suggestion: 'Apply me' });
    const applied: string[] = [];
    fixture.componentInstance.applyEvent.subscribe((value) => applied.push(value));
    keydown(panelOf(fixture), { key: 'Enter' });
    expect(applied).toEqual(['Apply me']);
  });

  it('applies on Ctrl/Cmd+Enter from anywhere', () => {
    const fixture = mount({ open: true, suggestion: 'Apply me' });
    const applied: string[] = [];
    fixture.componentInstance.applyEvent.subscribe((value) => applied.push(value));
    keydown(buttonOf(fixture, 'apply'), { key: 'Enter', ctrlKey: true });
    keydown(buttonOf(fixture, 'ignore'), { key: 'Enter', metaKey: true });
    expect(applied).toEqual(['Apply me', 'Apply me']);
  });

  it('does not emit apply or ignore directly while closed', () => {
    const fixture = mount({ open: false, suggestion: 'Apply me' });
    let ignored = 0;
    const applied: string[] = [];
    fixture.componentInstance.ignoreEvent.subscribe(() => ignored++);
    fixture.componentInstance.applyEvent.subscribe((value) => applied.push(value));
    fixture.componentInstance.ignoreSuggestion();
    fixture.componentInstance.applySuggestion();
    expect(ignored).toBe(0);
    expect(applied).toEqual([]);
  });

  it('ignores a plain Enter outside the dialog', () => {
    const fixture = mount({ open: true, suggestion: 'Apply me' });
    const applied: string[] = [];
    fixture.componentInstance.applyEvent.subscribe((value) => applied.push(value));
    const event = keydown(buttonOf(fixture, 'ignore'), { key: 'Enter' });
    expect(event.defaultPrevented).toBe(false);
    expect(applied).toEqual([]);
  });

  it('ignores keyboard events while closed', () => {
    const fixture = mount({ open: false, suggestion: 'Apply me' });
    let ignored = 0;
    const applied: string[] = [];
    fixture.componentInstance.ignoreEvent.subscribe(() => ignored++);
    fixture.componentInstance.applyEvent.subscribe((value) => applied.push(value));
    keydown(document, { key: 'Escape' });
    keydown(document, { key: 'Enter', ctrlKey: true });
    expect(ignored).toBe(0);
    expect(applied).toEqual([]);
  });

  it('exposes the upstream inputs and outputs and the IDecafComponent members as signals', () => {
    const component = mount().componentInstance;
    for (const member of [
      'open',
      'suggestion',
      'title',
      'description',
      'className',
      'uid',
      'locale',
      'refreshing',
      'enableDarkMode',
    ])
      expect(isSignal(component[member as keyof typeof component])).toBe(true);
    expect(typeof component.applyEvent.subscribe).toBe('function');
    expect(typeof component.ignoreEvent.subscribe).toBe('function');
    expect(isSignal(component.elementClass)).toBe(true);
    expect(isSignal(component.locale)).toBe(true);
  });

  it('joins the theme root classes with the caller className in elementClass', () => {
    const fixture = mount({ open: true, className: 'caller-suggestion-dialog custom-width' });
    expect(fixture.componentInstance.elementClass()).toContain(chatSuggestionDialogTheme.root);
    expect(fixture.componentInstance.elementClass()).toContain('caller-suggestion-dialog custom-width');
    expect(element(fixture).querySelector('.caller-suggestion-dialog')).not.toBeNull();
  });

  it('renders every theme slot and every union key with its fallback', () => {
    const fixture = mount({ open: true, suggestion: 'Suggested content' });
    for (const slot of [
      'root',
      'panel',
      'header',
      'title',
      'closeButton',
      'description',
      'suggestion',
      'actions',
      'secondaryAction',
      'primaryAction',
      'primaryActionDisabled',
    ] as const) {
      if (slot === 'primaryActionDisabled') fixture.componentRef.setInput('suggestion', ' ');
      else fixture.componentRef.setInput('suggestion', 'Suggested content');
      fixture.detectChanges();
      expectSlotRendered(element(fixture), chatSuggestionDialogTheme[slot]);
    }
    expect(element(fixture).textContent).toContain('Suggested change');
  });

  it('keeps one state class over its base slot in computed style with core.css loaded', () => {
    const style = document.createElement('style');
    style.dataset['suggestionDialogCoreCss'] = 'true';
    style.textContent = coreCss;
    document.head.append(style);
    const fixture = mount({ open: true, suggestion: 'A suggestion' });
    const enabled = buttonOf(fixture, 'apply');
    const hasEnabledClass = enabled.classList.contains('bg-cyan-700');
    const enabledBackground = compiledRule('bg-cyan-700');
    fixture.componentRef.setInput('suggestion', ' ');
    fixture.detectChanges();
    const disabled = buttonOf(fixture, 'apply');
    expect(hasEnabledClass).toBe(true);
    expect(disabled.classList.contains('bg-gray-400')).toBe(true);
    expect(enabledBackground).toContain('background-color:var(--color-cyan-700)');
    expect(compiledRule('bg-gray-400')).toContain('background-color:var(--color-gray-400)');
  });

  it('receives the dark palette class and ignores it when enableDarkMode is false', () => {
    const fixture = mount({ open: true });
    darkMode.set(true);
    fixture.detectChanges();
    expect(element(fixture).classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(true);
    fixture.componentRef.setInput('enableDarkMode', false);
    fixture.detectChanges();
    expect(element(fixture).classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(false);
  });

  it('renders library components for every control and state', () => {
    const fixture = mount({ open: true, suggestion: 'A suggestion' });
    expect(element(fixture).querySelectorAll('ngx-decaf-button')).toHaveLength(3);
    expect(element(fixture).querySelector('ngx-decaf-chat-icon')).not.toBeNull();
    expect(element(fixture).querySelectorAll('button, select, input, textarea')).toHaveLength(3);
  });

  it('exposes accessible names and states from translated keys and lets inputs override them', () => {
    const fixture = mount({ open: true, suggestion: 'A suggestion' });
    expect(panelOf(fixture).getAttribute('aria-labelledby')).toBe(fixture.componentInstance.titleId);
    expect(panelOf(fixture).getAttribute('aria-describedby')).toBe(fixture.componentInstance.descriptionId);
    expect(element(fixture).querySelector(`#${fixture.componentInstance.titleId}`)?.textContent).toContain(
      'Suggested change'
    );
    fixture.componentRef.setInput('title', 'Custom title');
    fixture.componentRef.setInput('description', 'Custom explanation');
    fixture.detectChanges();
    expect(element(fixture).querySelector(`#${fixture.componentInstance.titleId}`)?.textContent).toContain(
      'Custom title'
    );
    expect(element(fixture).querySelector(`#${fixture.componentInstance.descriptionId}`)?.textContent).toContain(
      'Custom explanation'
    );
    expect(buttonOf(fixture, 'close').getAttribute('aria-label')).toBe('Close');
  });

  it('shows a visible focus outline and a 24 by 24 target on every interactive element', () => {
    const fixture = mount({ open: true, suggestion: 'A suggestion' });
    compiledOutline(panelOf(fixture));
    for (const action of ['close', 'ignore', 'apply']) {
      const button = buttonOf(fixture, action);
      compiledOutline(button);
      expect(button.classList.contains('min-h-6')).toBe(true);
      if (action === 'close') expect(button.classList.contains('min-w-6')).toBe(true);
    }
    expect(compiledRule('min-h-6')).toContain('min-height:calc(var(--spacing) * 6)');
    expect(coreCss).toContain('--spacing:.25rem');
  });
});
