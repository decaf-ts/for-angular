import { ElementRef, isSignal, signal } from '@angular/core';
import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { AngularEngineKeys, NgxMediaService } from '@decaf-ts/for-angular';
import type { AgentChatModel } from '../../types';
import { DcfChatModelSelectorComponent } from './chat-model-selector.component';
import { chatModelSelectorTheme } from './theme';

const MODELS: AgentChatModel[] = [
  {
    id: 'gpt-5',
    name: 'GPT-5',
    provider: 'OpenAI',
    description: 'General model',
    reasoning: {
      efforts: [
        { id: 'low', name: 'Low' },
        { id: 'high', name: 'High' },
      ],
      defaultEffort: 'low',
    },
  },
  {
    id: 'claude-4',
    name: 'Claude 4',
    provider: 'Anthropic',
    description: 'Long context',
    reasoning: {
      efforts: [
        { id: 'balanced', name: 'Balanced' },
        { id: 'deep', name: 'Deep' },
      ],
    },
  },
  { id: 'local', name: 'Local model', provider: 'Decaf', description: 'Offline model' },
  { id: 'community-small', name: 'Community Small', description: 'Community description' },
];
let darkMode: ReturnType<typeof signal<boolean>>;

function mount(inputs: Record<string, unknown> = {}): ComponentFixture<DcfChatModelSelectorComponent> {
  const fixture = TestBed.createComponent(DcfChatModelSelectorComponent);
  for (const [key, value] of Object.entries(inputs)) fixture.componentRef.setInput(key, value);
  fixture.detectChanges();
  return fixture;
}

function element(fixture: ComponentFixture<DcfChatModelSelectorComponent>): HTMLElement {
  return fixture.nativeElement as HTMLElement;
}

function triggerOf(fixture: ComponentFixture<DcfChatModelSelectorComponent>): HTMLButtonElement {
  return element(fixture).querySelector<HTMLButtonElement>('.chat-model-selector__trigger')!;
}

function menuOf(fixture: ComponentFixture<DcfChatModelSelectorComponent>): HTMLElement {
  return element(fixture).querySelector<HTMLElement>('[role="menu"]')!;
}

function normalize(value: string | null | undefined): string {
  return (value ?? '').replace(/\s+/g, ' ').trim();
}

function searchOf(fixture: ComponentFixture<DcfChatModelSelectorComponent>): HTMLInputElement {
  return element(fixture).querySelector<HTMLInputElement>('ngx-decaf-input[data-role="search"] input')!;
}

function modelRowsOf(fixture: ComponentFixture<DcfChatModelSelectorComponent>): HTMLButtonElement[] {
  return Array.from(element(fixture).querySelectorAll<HTMLButtonElement>('button[data-model-id]'));
}

function effortRowsOf(fixture: ComponentFixture<DcfChatModelSelectorComponent>): HTMLButtonElement[] {
  return Array.from(menuOf(fixture).querySelectorAll<HTMLButtonElement>('button[role="menuitem"]'));
}

function open(fixture: ComponentFixture<DcfChatModelSelectorComponent>): void {
  triggerOf(fixture).click();
  fixture.detectChanges();
}

function openPane(fixture: ComponentFixture<DcfChatModelSelectorComponent>, label: string): void {
  const row = Array.from(menuOf(fixture).querySelectorAll<HTMLButtonElement>('button[role="menuitem"]')).find(
    (button) => normalize(button.textContent).startsWith(label)
  );
  row!.click();
  fixture.detectChanges();
}

function enterModelPane(fixture: ComponentFixture<DcfChatModelSelectorComponent>): void {
  open(fixture);
  openPane(fixture, 'Model');
}

function search(fixture: ComponentFixture<DcfChatModelSelectorComponent>, value: string): void {
  const input = searchOf(fixture);
  input.value = value;
  input.dispatchEvent(new Event('input', { bubbles: true }));
  fixture.detectChanges();
}

function expectSlot(scope: ParentNode, slot: string): void {
  const tokens = slot.split(/\s+/).filter(Boolean);
  const found = Array.from(scope.querySelectorAll<HTMLElement>('*')).some((element) =>
    tokens.every((token) => element.classList.contains(token))
  );
  expect(found).toBe(true);
}

describe('DcfChatModelSelectorComponent', () => {
  beforeEach(() => {
    darkMode = signal(false);
    TestBed.configureTestingModule({
      imports: [DcfChatModelSelectorComponent, TranslateModule.forRoot()],
      providers: [
        provideRouter([]),
        {
          provide: NgxMediaService,
          useValue: {
            isDarkModeSignal: darkMode,
            toggleClass: (ref: ElementRef<HTMLElement>, className: string, enabled: boolean) =>
              ref.nativeElement.classList.toggle(className, enabled),
          },
        },
      ],
    });
    TestBed.inject(TranslateService).setTranslation('en', {
      component: {
        agent: {
          model_selector: {
            label: 'Model',
            trigger: 'Select model',
            search: 'Search models',
            empty: 'No models match your search.',
            model: 'Model',
            effort: 'Effort',
            provider_default: 'Provider default',
            other: 'Other',
            no_matching: 'No models found',
          },
        },
      },
    });
    const translate = TestBed.inject(TranslateService);
    translate.setDefaultLang('en');
    translate.use('en');
  });

  afterEach(() => TestBed.resetTestingModule());

  describe('trigger', () => {
    it('shows the model name and the placeholder without a selection', () => {
      const selected = mount({ models: MODELS, model: 'gpt-5' });
      expect(normalize(triggerOf(selected).textContent)).toContain('GPT-5');
      expect(triggerOf(selected).querySelector('ngx-decaf-chat-icon[name="bolt"]')).not.toBeNull();
      expect(normalize(triggerOf(selected).textContent)).not.toContain('OpenAI');
      const empty = mount({ models: MODELS });
      expect(normalize(triggerOf(empty).textContent)).toContain('Select model');
      expect(triggerOf(empty).getAttribute('aria-haspopup')).toBe('menu');
      expect(triggerOf(empty).getAttribute('aria-expanded')).toBe('false');
    });

    it('opens upward and ignores clicks while disabled', () => {
      const fixture = mount({ models: MODELS });
      open(fixture);
      expect(menuOf(fixture).classList.contains('bottom-full')).toBe(true);
      expect(menuOf(fixture).classList.contains('mb-1')).toBe(true);
      fixture.componentInstance.closePanel();
      fixture.componentRef.setInput('disabled', true);
      fixture.detectChanges();
      triggerOf(fixture).click();
      fixture.detectChanges();
      expect(fixture.componentInstance.isOpen()).toBe(false);
    });
  });

  describe('root pane', () => {
    it('shows the model row and the effort row only for models with reasoning', () => {
      const fixture = mount({ models: MODELS, model: 'gpt-5' });
      open(fixture);
      const rows = Array.from(menuOf(fixture).querySelectorAll<HTMLButtonElement>('button[role="menuitem"]'));
      expect(normalize(rows[0].textContent)).toContain('Model');
      expect(normalize(rows[0].textContent)).toContain('GPT-5');
      expect(normalize(rows[1].textContent)).toContain('Effort');
      expect(normalize(rows[1].textContent)).toContain('Low');
      fixture.componentRef.setInput('model', 'local');
      fixture.detectChanges();
      expect(menuOf(fixture).querySelectorAll('button[role="menuitem"]')).toHaveLength(1);
    });

    it('shows the provider default label when no effort is set', () => {
      const fixture = mount({ models: MODELS, model: 'claude-4' });
      open(fixture);
      expect(normalize(menuOf(fixture).textContent)).toContain('Provider default');
    });
  });

  describe('model pane', () => {
    it('groups by provider with an Other group last and marks the selected model', () => {
      const fixture = mount({ models: MODELS, model: 'claude-4' });
      enterModelPane(fixture);
      const groups = Array.from(menuOf(fixture).querySelectorAll<HTMLElement>('[role="group"]'));
      expect(groups.map((group) => group.getAttribute('aria-label'))).toEqual([
        'OpenAI',
        'Anthropic',
        'Decaf',
        'Other',
      ]);
      expect(groups[0].querySelector('[role="menuitem"]')).not.toBeNull();
      expect(groups[0].querySelector('.chat-model-selector__group-title')?.tagName).toBe('DIV');
      expect(modelRowsOf(fixture).map((row) => row.dataset['modelId'])).toEqual(MODELS.map((item) => item.id));
      expect(modelRowsOf(fixture)[1].getAttribute('aria-current')).toBe('true');
      const checks = modelRowsOf(fixture).map((row) =>
        row.querySelector<HTMLElement>('.chat-model-selector__row-check')
      );
      const labels = modelRowsOf(fixture).map((row) =>
        row.querySelector<HTMLElement>('.chat-model-selector__option-label')
      );
      expect(checks.every(Boolean)).toBe(true);
      expect(checks[1]?.querySelector('ngx-decaf-chat-icon[name="check"]')).not.toBeNull();
      expect(checks[0]?.children).toHaveLength(0);
      expect(labels.every((label) => label?.classList.contains('text-left'))).toBe(true);
      expect(labels.every((label) => !label?.classList.contains('text-right'))).toBe(true);
      expect(groups[0].querySelector('.chat-model-selector__group-title')?.classList.contains('pl-9')).toBe(true);
      expect(menuOf(fixture).querySelector('.chat-model-selector__pane-title')?.classList.contains('text-left')).toBe(
        true
      );
      expect(menuOf(fixture).querySelector('.chat-model-selector__back-icon')?.classList.contains('w-5')).toBe(true);
    });

    it('focuses the search field on open', async () => {
      const fixture = mount({ models: MODELS });
      enterModelPane(fixture);
      await new Promise((resolve) => setTimeout(resolve, 0));
      expect(document.activeElement).toBe(searchOf(fixture));
    });
  });

  describe('model pane', () => {
    it('filters across groups and hides empty groups', () => {
      const fixture = mount({ models: MODELS });
      enterModelPane(fixture);
      search(fixture, 'community description');
      expect(modelRowsOf(fixture).map((row) => row.dataset['modelId'])).toEqual(['community-small']);
      expect(
        Array.from(menuOf(fixture).querySelectorAll('[role="group"]')).map((group) => group.getAttribute('aria-label'))
      ).toEqual(['Other']);
      search(fixture, 'gpt-5');
      expect(modelRowsOf(fixture).map((row) => row.dataset['modelId'])).toEqual(['gpt-5']);
      search(fixture, 'offline');
      expect(modelRowsOf(fixture).map((row) => row.dataset['modelId'])).toEqual(['local']);
      search(fixture, 'anthropic');
      expect(modelRowsOf(fixture).map((row) => row.dataset['modelId'])).toEqual(['claude-4']);
      search(fixture, 'openai');
      expect(modelRowsOf(fixture).map((row) => row.dataset['modelId'])).toEqual(['gpt-5']);
      search(fixture, '');
      expect(modelRowsOf(fixture)).toHaveLength(MODELS.length);
    });

    it('shows the empty state when nothing matches', () => {
      const fixture = mount({ models: [] });
      enterModelPane(fixture);
      expect(menuOf(fixture).querySelector('[role="status"]')?.textContent).toContain('No models found');
      search(fixture, 'missing');
      expect(menuOf(fixture).querySelector('[role="status"]')?.textContent).toContain('No models found');
    });
  });

  describe('effort pane', () => {
    it('lists the efforts of the current model and marks the effective one', () => {
      const fixture = mount({ models: MODELS, model: 'claude-4', effort: 'deep' });
      open(fixture);
      openPane(fixture, 'Effort');
      const rows = effortRowsOf(fixture);
      expect(normalize(rows[0].textContent)).toContain('Provider default');
      expect(normalize(rows[1].textContent)).toContain('Balanced');
      expect(normalize(rows[2].textContent)).toContain('Deep');
      expect(rows[2].getAttribute('aria-current')).toBe('true');
      const checks = rows.map((row) => row.querySelector<HTMLElement>('.chat-model-selector__row-check'));
      const labels = rows.map((row) => row.querySelector<HTMLElement>('.chat-model-selector__option-label'));
      expect(checks.every(Boolean)).toBe(true);
      expect(checks[0]?.children).toHaveLength(0);
      expect(checks[1]?.children).toHaveLength(0);
      expect(checks[2]?.querySelector('ngx-decaf-chat-icon[name="check"]')).not.toBeNull();
      expect(labels.every((label) => label?.classList.contains('text-left'))).toBe(true);
      expect(labels.every((label) => !label?.classList.contains('text-right'))).toBe(true);
    });
  });

  describe('choosing', () => {
    it('emits the model and closes with focus on the trigger', async () => {
      const fixture = mount({ models: MODELS });
      const changed: AgentChatModel[] = [];
      fixture.componentInstance.modelChange.subscribe((item) => changed.push(item));
      enterModelPane(fixture);
      modelRowsOf(fixture)[1].click();
      fixture.detectChanges();
      await Promise.resolve();
      expect(changed).toEqual([MODELS[1]]);
      expect(fixture.componentInstance.isOpen()).toBe(false);
      expect(document.activeElement).toBe(triggerOf(fixture));
    });

    it('emits the effort and closes with focus on the trigger', async () => {
      const fixture = mount({ models: MODELS, model: 'claude-4' });
      const changed: Array<string | undefined> = [];
      fixture.componentInstance.effortChange.subscribe((item) => changed.push(item));
      open(fixture);
      openPane(fixture, 'Effort');
      effortRowsOf(fixture)[0].click();
      fixture.detectChanges();
      await Promise.resolve();
      expect(changed).toEqual([undefined]);
      expect(fixture.componentInstance.isOpen()).toBe(false);
      expect(document.activeElement).toBe(triggerOf(fixture));
    });
  });

  describe('keyboard', () => {
    it('goes back one level with Escape and closes at the root', async () => {
      const fixture = mount({ models: MODELS, model: 'gpt-5' });
      enterModelPane(fixture);
      searchOf(fixture).dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
      fixture.detectChanges();
      await new Promise((resolve) => setTimeout(resolve, 0));
      expect(fixture.componentInstance.pane()).toBe('root');
      expect(document.activeElement).toBe(menuOf(fixture).querySelector('button[role="menuitem"]'));
      const escape = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
      menuOf(fixture).dispatchEvent(escape);
      fixture.detectChanges();
      await Promise.resolve();
      expect(fixture.componentInstance.isOpen()).toBe(false);
      expect(document.activeElement).toBe(triggerOf(fixture));
      expect(escape.defaultPrevented).toBe(true);
    });

    it('moves focus with the arrow keys and leaves Home End and Space to the search field', () => {
      const fixture = mount({ models: MODELS });
      enterModelPane(fixture);
      const input = searchOf(fixture);
      input.focus();
      input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true }));
      expect(document.activeElement).toBe(modelRowsOf(fixture)[0]);
      modelRowsOf(fixture)[0].dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true, cancelable: true })
      );
      expect(document.activeElement).toBe(input);
      for (const key of ['Home', 'End', ' ']) {
        const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
        input.dispatchEvent(event);
        expect(event.defaultPrevented).toBe(false);
      }
    });

    it('closes on Tab and on an outside click', () => {
      const tabFixture = mount({ models: MODELS });
      open(tabFixture);
      menuOf(tabFixture).dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }));
      tabFixture.detectChanges();
      expect(tabFixture.componentInstance.isOpen()).toBe(false);
      const clickFixture = mount({ models: MODELS });
      open(clickFixture);
      document.body.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      clickFixture.detectChanges();
      expect(clickFixture.componentInstance.isOpen()).toBe(false);
    });
  });

  describe('component contract', () => {
    it('exposes signals, outputs and every theme slot', () => {
      const fixture = mount({ models: MODELS, model: 'gpt-5' });
      const component = fixture.componentInstance;
      for (const key of [
        'models',
        'model',
        'effort',
        'disabled',
        'ariaLabel',
        'className',
        'uid',
        'locale',
        'refreshing',
        'enableDarkMode',
      ]) {
        expect(isSignal(component[key as keyof typeof component])).toBe(true);
      }
      expect(typeof component.modelChange.subscribe).toBe('function');
      expect(typeof component.effortChange.subscribe).toBe('function');
      expect(typeof component.openChangeEvent.subscribe).toBe('function');
      open(fixture);
      expectSlot(element(fixture), chatModelSelectorTheme.root);
      expectSlot(element(fixture), chatModelSelectorTheme.trigger);
      expectSlot(element(fixture), chatModelSelectorTheme.label);
      expectSlot(element(fixture), chatModelSelectorTheme.panel);
      expectSlot(element(fixture), chatModelSelectorTheme.row);
      expectSlot(element(fixture), chatModelSelectorTheme.rowLabel);
      expectSlot(element(fixture), chatModelSelectorTheme.rowValue);
      openPane(fixture, 'Model');
      expectSlot(element(fixture), chatModelSelectorTheme.header);
      expectSlot(element(fixture), chatModelSelectorTheme.back);
      expectSlot(element(fixture), chatModelSelectorTheme.backIcon);
      expectSlot(element(fixture), chatModelSelectorTheme.paneTitle);
      expectSlot(element(fixture), chatModelSelectorTheme.searchField);
      expectSlot(element(fixture), chatModelSelectorTheme.list);
      expectSlot(element(fixture), chatModelSelectorTheme.group);
      expectSlot(element(fixture), chatModelSelectorTheme.groupTitle);
      expectSlot(element(fixture), chatModelSelectorTheme.rowCheck);
      expectSlot(element(fixture), chatModelSelectorTheme.optionLabel);
      fixture.componentRef.setInput('models', []);
      fixture.detectChanges();
      expectSlot(element(fixture), chatModelSelectorTheme.empty);
      expectSlot(element(fixture), chatModelSelectorTheme.emptyState);
      expect(chatModelSelectorTheme.root).toContain('dcf-chat-model-selector');
      expect(element(fixture).classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(false);
      darkMode.set(true);
      fixture.detectChanges();
      expect(element(fixture).classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(true);
    });
  });
});
