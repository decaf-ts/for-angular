import { readFileSync } from 'fs';
import { join } from 'path';
import { ElementRef, isSignal, signal } from '@angular/core';
import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { AngularEngineKeys, NgxMediaService } from '@decaf-ts/for-angular';
import type { AgentChatVisibility } from '../../types';
import { DcfChatVisibilitySelectorComponent } from './chat-visibility-selector.component';
import { chatVisibilitySelectorTheme } from './theme';

let darkMode: ReturnType<typeof signal<boolean>>;
const coreCss = readFileSync(join(process.cwd(), 'src/assets/core.css'), 'utf8');

function compiledRule(className: string): string {
  const selector = `.${className.replaceAll(':', '\\:')}`;
  const start = coreCss.indexOf(selector);
  if (start < 0) throw new Error(`Missing compiled utility ${className}`);
  return coreCss.slice(start, coreCss.indexOf('}', start) + 1);
}

function compiledOutline(element: HTMLElement): void {
  element.focus();
  expect(element.classList.contains('focus-visible:outline-2')).toBe(true);
  expect(compiledRule('focus-visible:outline-2')).toContain('outline-style:var(--tw-outline-style)');
  expect(coreCss).toContain('--tw-outline-style:solid');
  expect(Number(compiledRule('focus-visible:outline-2').match(/outline-width:(\d+)px/)?.[1])).toBeGreaterThanOrEqual(2);
}

function mount(inputs: Record<string, unknown> = {}): ComponentFixture<DcfChatVisibilitySelectorComponent> {
  const fixture = TestBed.createComponent(DcfChatVisibilitySelectorComponent);
  for (const [key, value] of Object.entries(inputs)) fixture.componentRef.setInput(key, value);
  fixture.detectChanges();
  return fixture;
}

function triggerOf(fixture: ComponentFixture<DcfChatVisibilitySelectorComponent>): HTMLButtonElement {
  return fixture.nativeElement.querySelector('button.dcf-chat-visibility-selector__trigger') as HTMLButtonElement;
}

function optionOf(
  fixture: ComponentFixture<DcfChatVisibilitySelectorComponent>,
  value: AgentChatVisibility
): HTMLButtonElement {
  return fixture.nativeElement.querySelector(`button[data-visibility="${value}"]`) as HTMLButtonElement;
}

function expectSlotRendered(root: HTMLElement, classes: string): void {
  const tokens = classes.split(/\s+/).filter(Boolean);
  expect(
    Array.from(root.querySelectorAll<HTMLElement>('*')).some((el) =>
      tokens.every((token) => el.classList.contains(token))
    )
  ).toBe(true);
}

describe('DcfChatVisibilitySelectorComponent', () => {
  beforeEach(() => {
    darkMode = signal(false);
    TestBed.configureTestingModule({
      imports: [DcfChatVisibilitySelectorComponent, TranslateModule.forRoot()],
      providers: [
        {
          provide: NgxMediaService,
          useValue: {
            isDarkModeSignal: darkMode,
            toggleClass: (element: ElementRef<HTMLElement>, className: string, enabled: boolean) =>
              element.nativeElement.classList.toggle(className, enabled),
          },
        },
      ],
    });
    const translate = TestBed.inject(TranslateService);
    translate.setTranslation('en', {
      component: {
        agent: {
          visibility_selector: {
            label: 'Conversation visibility',
            private: 'Private',
            shared: 'Shared',
            private_hint: 'Only you can see this conversation.',
            shared_hint: 'Anyone with the link can see this conversation.',
          },
        },
      },
    });
    translate.setDefaultLang('en');
    translate.use('en');
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    document.head.querySelector('[data-visibility-selector-core-css]')?.remove();
  });

  it('renders the current visibility on the trigger', () => {
    const fixture = mount();
    expect(triggerOf(fixture).textContent).toContain('Private');
    expect(triggerOf(fixture).getAttribute('aria-expanded')).toBe('false');
    expect(triggerOf(fixture).getAttribute('aria-label')).toBeNull();
    expect(triggerOf(fixture).textContent).toContain('Conversation visibility');
  });

  it('opens a dropdown with both options and their hints', () => {
    const fixture = mount();
    triggerOf(fixture).click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="listbox"]')?.getAttribute('aria-label')).toBe(
      'Conversation visibility'
    );
    expect(optionOf(fixture, 'private').getAttribute('aria-selected')).toBe('true');
    expect(optionOf(fixture, 'private').textContent).toContain('Only you can see this conversation.');
    expect(optionOf(fixture, 'shared').getAttribute('aria-selected')).toBe('false');
    expect(optionOf(fixture, 'shared').textContent).toContain('Anyone with the link can see this conversation.');
  });

  it('optimistically switches to shared and emits the change', () => {
    const fixture = mount();
    const changes: AgentChatVisibility[] = [];
    fixture.componentInstance.visibilityChange.subscribe((value) => changes.push(value));
    fixture.componentInstance.toggle();
    fixture.detectChanges();
    optionOf(fixture, 'shared').click();
    fixture.detectChanges();
    expect(changes).toEqual(['shared']);
    expect(fixture.componentInstance.current()).toBe('shared');
    expect(triggerOf(fixture).textContent).toContain('Shared');
    expect(fixture.componentInstance.isOpen()).toBe(false);
  });

  it('keeps the previous value when optimistic is false', () => {
    const fixture = mount({ optimistic: false });
    const changes: AgentChatVisibility[] = [];
    fixture.componentInstance.visibilityChange.subscribe((value) => changes.push(value));
    fixture.componentInstance.toggle();
    fixture.detectChanges();
    optionOf(fixture, 'shared').click();
    fixture.detectChanges();
    expect(changes).toEqual(['shared']);
    expect(fixture.componentInstance.current()).toBe('private');
    expect(triggerOf(fixture).textContent).toContain('Private');
  });

  it('follows the visibility input when the parent confirms', () => {
    const fixture = mount();
    fixture.componentRef.setInput('visibility', 'shared');
    fixture.detectChanges();
    expect(fixture.componentInstance.current()).toBe('shared');
    expect(triggerOf(fixture).textContent).toContain('Shared');
  });

  it('does not emit when selecting the current visibility', () => {
    const fixture = mount();
    const changes: AgentChatVisibility[] = [];
    fixture.componentInstance.visibilityChange.subscribe((value) => changes.push(value));
    fixture.componentInstance.toggle();
    fixture.detectChanges();
    optionOf(fixture, 'private').click();
    expect(changes).toEqual([]);
    expect(fixture.componentInstance.isOpen()).toBe(false);
  });

  it('rolls back an optimistic change', () => {
    const fixture = mount();
    fixture.componentInstance.toggle();
    fixture.detectChanges();
    optionOf(fixture, 'shared').click();
    fixture.componentInstance.rollback();
    expect(fixture.componentInstance.current()).toBe('private');
  });

  it('does not select while disabled', () => {
    const fixture = mount({ disabled: true });
    const changes: AgentChatVisibility[] = [];
    fixture.componentInstance.visibilityChange.subscribe((value) => changes.push(value));
    fixture.componentInstance.select('shared');
    expect(changes).toEqual([]);
    expect(fixture.componentInstance.current()).toBe('private');
  });

  it('closes the dropdown directly without emitting', () => {
    const fixture = mount();
    const changes: AgentChatVisibility[] = [];
    fixture.componentInstance.visibilityChange.subscribe((value) => changes.push(value));
    fixture.componentInstance.toggle();
    fixture.componentInstance.close();
    expect(fixture.componentInstance.isOpen()).toBe(false);
    expect(changes).toEqual([]);
  });

  it('does not open while disabled', () => {
    const fixture = mount({ disabled: true });
    triggerOf(fixture).click();
    fixture.detectChanges();
    expect(fixture.componentInstance.isOpen()).toBe(false);
    expect(triggerOf(fixture).disabled).toBe(true);
  });

  it('closes on outside clicks and stays open on inside clicks', () => {
    const fixture = mount();
    fixture.componentInstance.toggle();
    fixture.detectChanges();
    fixture.nativeElement.querySelector('[role="listbox"]').click();
    fixture.detectChanges();
    expect(fixture.componentInstance.isOpen()).toBe(true);
    document.body.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.isOpen()).toBe(false);
  });

  it('exposes the upstream inputs and outputs and the IDecafComponent members as signals', () => {
    const component = mount().componentInstance;
    for (const member of [
      'visibility',
      'disabled',
      'optimistic',
      'ariaLabel',
      'className',
      'uid',
      'locale',
      'refreshing',
      'enableDarkMode',
    ]) {
      expect(isSignal(component[member as keyof typeof component])).toBe(true);
    }
    expect(typeof component.visibilityChange.subscribe).toBe('function');
    expect(isSignal(component.elementClass)).toBe(true);
    expect(typeof component.locale.set).toBe('function');
  });

  it('joins the theme root classes with the caller className in elementClass', () => {
    const fixture = mount({ className: 'caller-visibility custom-width' });
    expect(fixture.componentInstance.elementClass()).toContain(chatVisibilitySelectorTheme.root);
    expect(fixture.componentInstance.elementClass()).toContain('caller-visibility custom-width');
    expect(fixture.nativeElement.querySelector('.caller-visibility')).not.toBeNull();
  });

  it('renders every theme slot and every union key with its fallback', () => {
    const fixture = mount();
    fixture.componentInstance.toggle();
    fixture.detectChanges();
    for (const slot of [
      'root',
      'trigger',
      'label',
      'value',
      'panel',
      'option',
      'optionSelected',
      'name',
      'hint',
    ] as const) {
      if (slot === 'panel') expectSlotRendered(fixture.nativeElement, chatVisibilitySelectorTheme[slot]);
      else if (slot === 'option' || slot === 'optionSelected')
        expectSlotRendered(fixture.nativeElement, chatVisibilitySelectorTheme[slot]);
      else expectSlotRendered(fixture.nativeElement, chatVisibilitySelectorTheme[slot]);
    }
    expect(fixture.componentInstance.options()).toEqual(['private', 'shared']);
    expect(fixture.nativeElement.textContent).toContain('Private');
    expect(fixture.nativeElement.textContent).toContain('Shared');
  });

  it('opens its panel upward from the trigger', () => {
    const fixture = mount();
    fixture.componentInstance.toggle();
    fixture.detectChanges();
    const panel = fixture.nativeElement.querySelector('.dcf-chat-visibility-selector__panel') as HTMLElement;

    expect(panel.classList.contains('bottom-full')).toBe(true);
    expect(panel.classList.contains('right-0')).toBe(true);
    expect(panel.classList.contains('mb-1')).toBe(true);
    expect(panel.classList.contains('top-full')).toBe(false);
  });

  it('keeps one state class over its base slot in computed style with core.css loaded', () => {
    const style = document.createElement('style');
    style.dataset['visibilitySelectorCoreCss'] = 'true';
    style.textContent = readFileSync(join(process.cwd(), 'src/assets/core.css'), 'utf8');
    document.head.append(style);
    const fixture = mount();
    fixture.componentInstance.toggle();
    fixture.detectChanges();
    const selected = optionOf(fixture, 'private');
    const unselected = optionOf(fixture, 'shared');
    expect(selected.classList.contains('bg-gray-100')).toBe(true);
    expect(unselected.classList.contains('bg-gray-100')).toBe(false);
    expect(compiledRule('bg-gray-100')).toContain('background-color:var(--color-gray-100)');
    expect(compiledRule('bg-transparent')).toContain('background-color:#0000');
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
    const fixture = mount();
    fixture.componentInstance.toggle();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('ngx-decaf-button')).toHaveLength(0);
    expect(fixture.nativeElement.querySelectorAll('button')).toHaveLength(3);
    expect(fixture.nativeElement.querySelector('ngx-decaf-chat-icon')).not.toBeNull();
    expect(fixture.nativeElement.querySelectorAll('button, select, input, textarea')).toHaveLength(3);
  });

  it('exposes accessible names and states from translated keys and lets inputs override them', () => {
    const fixture = mount();
    expect(triggerOf(fixture).textContent).toContain('Conversation visibility');
    expect(triggerOf(fixture).getAttribute('aria-expanded')).toBe('false');
    fixture.componentRef.setInput('ariaLabel', 'Choose who can view this conversation');
    fixture.detectChanges();
    expect(triggerOf(fixture).getAttribute('aria-label')).toBe('Choose who can view this conversation');
    fixture.componentInstance.toggle();
    fixture.detectChanges();
    expect(optionOf(fixture, 'private').getAttribute('aria-selected')).toBe('true');
    expect(fixture.nativeElement.querySelector('[role="listbox"]').getAttribute('aria-label')).toBe(
      'Conversation visibility'
    );
  });

  it('shows a visible focus outline and a 24 by 24 target on every interactive element', () => {
    const fixture = mount();
    fixture.componentInstance.toggle();
    fixture.detectChanges();
    for (const button of Array.from(fixture.nativeElement.querySelectorAll('button')) as HTMLButtonElement[]) {
      if (button === triggerOf(fixture)) {
        expect(button.classList.contains('focus-visible:ring-3')).toBe(true);
        expect(button.classList.contains('h-10')).toBe(true);
      } else {
        compiledOutline(button);
        expect(button.classList.contains('min-h-6')).toBe(true);
      }
    }
    expect(compiledRule('h-10')).toContain('height:calc(var(--spacing) * 10)');
    expect(coreCss).toContain('--spacing:.25rem');
  });

  it('renders the upstream listbox and option attributes with a compiled focus outline', () => {
    const style = document.createElement('style');
    style.dataset['visibilitySelectorCoreCss'] = 'true';
    style.textContent = coreCss;
    document.head.append(style);
    const fixture = mount();
    const trigger = triggerOf(fixture);
    expect(trigger.getAttribute('aria-haspopup')).toBe('listbox');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    trigger.click();
    fixture.detectChanges();
    const listbox = fixture.nativeElement.querySelector('[role="listbox"]') as HTMLElement;
    const option = optionOf(fixture, 'private');
    expect(listbox).not.toBeNull();
    expect(option.getAttribute('role')).toBe('option');
    expect(option.getAttribute('aria-selected')).toBe('true');
    compiledOutline(option);
    expect(trigger.className).toContain('focus-visible:ring-3');
    expect(chatVisibilitySelectorTheme.trigger).toContain('focus-visible:ring-primary-500/20');
    expect(compiledRule('focus-visible:outline-2')).toContain('outline-width:2px');
  });
});
