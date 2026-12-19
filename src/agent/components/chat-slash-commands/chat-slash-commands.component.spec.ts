import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ElementRef, isSignal, signal } from '@angular/core';
import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { AngularEngineKeys, NgxMediaService } from '@decaf-ts/for-angular';
import { vi } from 'vitest';
import type { AgentChatSlashCommand } from '../../types';
import { DcfChatSlashCommandsComponent } from './chat-slash-commands.component';
import { chatSlashCommandsTheme } from './theme';

const COMMANDS: AgentChatSlashCommand[] = [
  { name: 'summarise', description: 'Summarise the conversation' },
  { name: 'search', description: 'Search the knowledge base' },
  { name: 'sum', aliases: ['total'], description: 'Sum a column' },
];
const coreCss = readFileSync(join(process.cwd(), 'src/assets/core.css'), 'utf8');
let darkMode: ReturnType<typeof signal<boolean>>;

function mount(inputs: Record<string, unknown> = {}): ComponentFixture<DcfChatSlashCommandsComponent> {
  const fixture = TestBed.createComponent(DcfChatSlashCommandsComponent);
  for (const [key, value] of Object.entries(inputs)) fixture.componentRef.setInput(key, value);
  fixture.detectChanges();
  return fixture;
}

function element(fixture: ComponentFixture<DcfChatSlashCommandsComponent>): HTMLElement {
  return fixture.nativeElement as HTMLElement;
}

function listboxOf(fixture: ComponentFixture<DcfChatSlashCommandsComponent>): HTMLElement {
  return element(fixture).querySelector('.dcf-chat-slash-commands__list') as HTMLElement;
}

function optionsOf(fixture: ComponentFixture<DcfChatSlashCommandsComponent>): HTMLElement[] {
  return Array.from(element(fixture).querySelectorAll('[data-command-index]')) as HTMLElement[];
}

function optionButton(option: HTMLElement): HTMLButtonElement {
  return option as HTMLButtonElement;
}

function press(fixture: ComponentFixture<DcfChatSlashCommandsComponent>, key: string): KeyboardEvent {
  const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
  listboxOf(fixture).dispatchEvent(event);
  fixture.detectChanges();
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

describe('DcfChatSlashCommandsComponent', () => {
  beforeEach(() => {
    darkMode = signal(false);
    TestBed.configureTestingModule({
      imports: [DcfChatSlashCommandsComponent, TranslateModule.forRoot()],
      providers: [
        provideRouter([]),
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
      component: { agent: { slash_commands: { label: 'Slash commands', empty: 'No matching commands' } } },
    });
    translate.setDefaultLang('en');
    translate.use('en');
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    document.head.querySelector('[data-slash-commands-core-css]')?.remove();
  });

  it('renders every command with its slash name and description', () => {
    const fixture = mount({ commands: COMMANDS });
    const listbox = listboxOf(fixture);
    expect(listbox.getAttribute('role')).toBe('listbox');
    expect(listbox.getAttribute('aria-label')).toBe('Slash commands');
    const options = optionsOf(fixture);
    expect(options).toHaveLength(3);
    expect(options[0].textContent).toContain('/summarise');
    expect(options[0].textContent).toContain('Summarise the conversation');
    expect(options[0].getAttribute('role')).toBe('option');
    expect(options[0].getAttribute('aria-selected')).toBe('true');
  });

  it('renders the plugin owner and the stable per-command test id', () => {
    const pluginCommand: AgentChatSlashCommand = {
      name: 'dummy.echo',
      description: 'Echo the trailing arguments back from the dummy plugin.',
      pluginId: 'dummy',
    };
    const fixture = mount({
      commands: [{ name: 'help', description: 'Show commands', builtin: true }, pluginCommand],
    });

    const echo = element(fixture).querySelector('[data-testid="chat-slash-command-dummy.echo"]') as HTMLElement | null;
    expect(echo).not.toBeNull();
    expect(echo?.getAttribute('data-command')).toBe('dummy.echo');
    const owner = echo?.querySelector('[data-plugin]');
    expect(owner?.textContent?.trim()).toBe('dummy');
    expect(owner?.getAttribute('data-plugin')).toBe('dummy');
    expect(element(fixture).querySelector('[data-testid="chat-slash-command-help"]')).not.toBeNull();
  });

  it('only renders the commands it is given, so a disabled plugin command is absent', () => {
    const fixture = mount({ commands: [{ name: 'dummy.echo', pluginId: 'dummy' }] });

    expect(element(fixture).querySelector('[data-testid="chat-slash-command-terminal.hidden"]')).toBeNull();
    expect(optionsOf(fixture)).toHaveLength(1);
  });

  it('filters by prefix, with or without the leading slash', () => {
    const withoutSlash = mount({ commands: COMMANDS, query: 'sum' });
    expect(optionsOf(withoutSlash).map((option) => option.getAttribute('data-command'))).toEqual(['summarise', 'sum']);
    const withSlash = mount({ commands: COMMANDS, query: '/sea' });
    expect(optionsOf(withSlash).map((option) => option.getAttribute('data-command'))).toEqual(['search']);
  });

  it('matches aliases', () => {
    const fixture = mount({ commands: COMMANDS, query: 'tot' });
    expect(optionsOf(fixture).map((option) => option.getAttribute('data-command'))).toEqual(['sum']);
  });

  it('renders the empty state when nothing matches', () => {
    const fixture = mount({ commands: COMMANDS, query: 'zzz' });
    expect(optionsOf(fixture)).toHaveLength(0);
    const empty = element(fixture).querySelector('[data-testid="chat-slash-empty"]');
    expect(empty?.textContent).toContain('No matching commands');
    expect(fixture.componentInstance.activeDescendant()).toBeNull();
  });

  it('does not render while closed', () => {
    const fixture = mount({ commands: COMMANDS, open: false });
    expect(element(fixture).querySelector('.dcf-chat-slash-commands__list')).toBeNull();
  });

  it('moves the highlight with arrow keys and wraps', () => {
    const fixture = mount({ commands: COMMANDS });
    const down = press(fixture, 'ArrowDown');
    expect(down.defaultPrevented).toBe(true);
    expect(fixture.componentInstance.activeIndex()).toBe(1);
    expect(optionsOf(fixture)[1].getAttribute('aria-selected')).toBe('true');
    press(fixture, 'ArrowDown');
    press(fixture, 'ArrowDown');
    expect(fixture.componentInstance.activeIndex()).toBe(0);
    press(fixture, 'ArrowUp');
    expect(fixture.componentInstance.activeIndex()).toBe(2);
  });

  it('jumps to the first and last command with Home/End', () => {
    const fixture = mount({ commands: COMMANDS });
    press(fixture, 'End');
    expect(fixture.componentInstance.activeIndex()).toBe(2);
    press(fixture, 'Home');
    expect(fixture.componentInstance.activeIndex()).toBe(0);
  });

  it('selects the highlighted command with Enter and closes', () => {
    const fixture = mount({ commands: COMMANDS });
    const selected: AgentChatSlashCommand[] = [];
    let closed = 0;
    fixture.componentInstance.selectEvent.subscribe((command) => selected.push(command));
    fixture.componentInstance.closeEvent.subscribe(() => closed++);
    press(fixture, 'ArrowDown');
    press(fixture, 'Enter');
    expect(selected).toEqual([COMMANDS[1]]);
    expect(closed).toBe(1);
  });

  it('does not select on Enter when nothing matches', () => {
    const fixture = mount({ commands: COMMANDS, query: 'zzz' });
    const selected: AgentChatSlashCommand[] = [];
    fixture.componentInstance.selectEvent.subscribe((command) => selected.push(command));
    press(fixture, 'Enter');
    expect(selected).toEqual([]);
  });

  it('ignores unmapped keys', () => {
    const fixture = mount({ commands: COMMANDS });
    const event = press(fixture, 'a');
    expect(event.defaultPrevented).toBe(false);
    expect(fixture.componentInstance.activeIndex()).toBe(0);
  });

  it('closes on Escape', () => {
    const fixture = mount({ commands: COMMANDS });
    let closed = 0;
    fixture.componentInstance.closeEvent.subscribe(() => closed++);
    const event = press(fixture, 'Escape');
    expect(event.defaultPrevented).toBe(true);
    expect(closed).toBe(1);
  });

  it('selects a clicked command', () => {
    const fixture = mount({ commands: COMMANDS });
    const selected: AgentChatSlashCommand[] = [];
    let closed = 0;
    fixture.componentInstance.selectEvent.subscribe((command) => selected.push(command));
    fixture.componentInstance.closeEvent.subscribe(() => closed++);
    optionButton(optionsOf(fixture)[2]).click();
    expect(selected).toEqual([COMMANDS[2]]);
    expect(closed).toBe(1);
  });

  it('scrolls the active option into view', async () => {
    const fixture = mount({ commands: COMMANDS });
    const option = optionsOf(fixture)[1];
    const scrollIntoView = vi.fn();
    option.scrollIntoView = scrollIntoView;
    press(fixture, 'ArrowDown');
    await Promise.resolve();
    await Promise.resolve();
    expect(scrollIntoView).toHaveBeenCalledWith({ block: 'nearest' });
  });

  it('resets the highlight when the query changes', () => {
    const fixture = mount({ commands: COMMANDS });
    press(fixture, 'End');
    fixture.componentRef.setInput('query', 'sea');
    fixture.detectChanges();
    expect(fixture.componentInstance.activeIndex()).toBe(0);
  });

  it('highlights an option on mouse move', () => {
    const fixture = mount({ commands: COMMANDS });
    optionsOf(fixture)[2].dispatchEvent(new MouseEvent('mousemove'));
    fixture.detectChanges();
    expect(fixture.componentInstance.activeIndex()).toBe(2);
  });

  it('exposes the upstream inputs and outputs and the IDecafComponent members as signals', () => {
    const component = mount().componentInstance;
    for (const member of [
      'commands',
      'query',
      'open',
      'ariaLabel',
      'className',
      'uid',
      'locale',
      'refreshing',
      'enableDarkMode',
    ])
      expect(isSignal(component[member as keyof typeof component])).toBe(true);
    expect(typeof component.selectEvent.subscribe).toBe('function');
    expect(typeof component.closeEvent.subscribe).toBe('function');
    expect(isSignal(component.elementClass)).toBe(true);
    expect(isSignal(component.locale)).toBe(true);
  });

  it('joins the theme root classes with the caller className in elementClass', () => {
    const fixture = mount({ className: 'caller-slash-commands custom-width' });
    expect(fixture.componentInstance.elementClass()).toContain(chatSlashCommandsTheme.root);
    expect(fixture.componentInstance.elementClass()).toContain('caller-slash-commands custom-width');
    expect(element(fixture).querySelector('.caller-slash-commands')).not.toBeNull();
  });

  it('renders every theme slot and every union key with its fallback', () => {
    const themedCommands: AgentChatSlashCommand[] = [...COMMANDS, { name: 'dummy.echo', pluginId: 'dummy' }];
    const fixture = mount({ commands: themedCommands });
    for (const slot of [
      'root',
      'list',
      'emptyList',
      'option',
      'optionActive',
      'name',
      'description',
      'plugin',
      'empty',
      'emptyState',
    ] as const) {
      if (slot === 'emptyList' || slot === 'empty' || slot === 'emptyState')
        fixture.componentRef.setInput('query', 'zzz');
      else fixture.componentRef.setInput('query', '');
      fixture.detectChanges();
      expectSlotRendered(element(fixture), chatSlashCommandsTheme[slot]);
    }
    fixture.componentRef.setInput('query', '');
    fixture.detectChanges();
    expect(fixture.componentInstance.filtered().map((command) => command.name)).toEqual(
      themedCommands.map((command) => command.name)
    );
    fixture.componentRef.setInput('query', 'zzz');
    fixture.detectChanges();
    expect(element(fixture).textContent).toContain('No matching commands');
  });

  it('keeps one state class over its base slot in computed style with core.css loaded', () => {
    const style = document.createElement('style');
    style.dataset['slashCommandsCoreCss'] = 'true';
    style.textContent = coreCss;
    document.head.append(style);
    const fixture = mount({ commands: COMMANDS });
    fixture.componentInstance.setActive(1);
    fixture.detectChanges();
    const active = optionButton(optionsOf(fixture)[1]);
    const inactive = optionButton(optionsOf(fixture)[0]);
    expect(active.classList.contains('bg-gray-100')).toBe(true);
    expect(inactive.classList.contains('bg-transparent')).toBe(true);
    expect(compiledRule('bg-gray-100')).toContain('background-color:var(--color-gray-100)');
    expect(compiledRule('bg-transparent')).toContain('background-color:#0000');
  });

  it('receives the dark palette class and ignores it when enableDarkMode is false', () => {
    const fixture = mount();
    darkMode.set(true);
    fixture.detectChanges();
    expect(element(fixture).classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(true);
    fixture.componentRef.setInput('enableDarkMode', false);
    fixture.detectChanges();
    expect(element(fixture).classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(false);
  });

  it('renders library components for every control and state', () => {
    const fixture = mount({ commands: COMMANDS });
    expect(element(fixture).querySelectorAll('ngx-decaf-button')).toHaveLength(0);
    expect(element(fixture).querySelectorAll('button')).toHaveLength(3);
    expect(element(fixture).querySelectorAll('button, select, input, textarea')).toHaveLength(3);
    fixture.componentRef.setInput('query', 'zzz');
    fixture.detectChanges();
    expect(element(fixture).querySelector('ngx-decaf-empty-state')).not.toBeNull();
    expect(element(fixture).querySelectorAll('button, select, input, textarea')).toHaveLength(0);
  });

  it('exposes accessible names and states from translated keys and lets inputs override them', () => {
    const fixture = mount({ commands: COMMANDS });
    expect(listboxOf(fixture).getAttribute('aria-label')).toBe('Slash commands');
    expect(optionsOf(fixture)[0].getAttribute('aria-selected')).toBe('true');
    expect(listboxOf(fixture).getAttribute('aria-activedescendant')).toBe(fixture.componentInstance.optionId(0));
    fixture.componentInstance.setActive(1);
    fixture.detectChanges();
    expect(optionsOf(fixture)[1].getAttribute('aria-selected')).toBe('true');
    fixture.componentRef.setInput('ariaLabel', 'Available commands');
    fixture.detectChanges();
    expect(listboxOf(fixture).getAttribute('aria-label')).toBe('Available commands');
  });

  it('shows a visible focus outline and a 24 by 24 target on every interactive element', () => {
    const fixture = mount({ commands: COMMANDS });
    compiledOutline(listboxOf(fixture));
    for (const option of optionsOf(fixture)) {
      const button = optionButton(option);
      compiledOutline(button);
      expect(button.classList.contains('min-h-6')).toBe(true);
    }
    expect(compiledRule('min-h-6')).toContain('min-height:calc(var(--spacing) * 6)');
    expect(coreCss).toContain('--spacing:.25rem');
  });

  it('renders upstream listbox option semantics and resolves the compiled option focus outline', () => {
    const style = document.createElement('style');
    style.dataset['slashCommandsCoreCss'] = 'true';
    style.textContent = coreCss;
    document.head.append(style);
    const fixture = mount({ commands: COMMANDS });
    const listbox = listboxOf(fixture);
    const option = optionsOf(fixture)[0];
    expect(listbox.getAttribute('role')).toBe('listbox');
    expect(option.tagName).toBe('BUTTON');
    expect(option.getAttribute('role')).toBe('option');
    expect(option.getAttribute('aria-selected')).toBe('true');
    compiledOutline(option);
    expect(compiledRule('focus-visible:outline-2')).toContain('outline-width:2px');
  });
});
