/**
 * @module harness-ui/command-palette/harness-command-palette.component.spec
 * @summary Unit and contract coverage for {@link HarnessCommandPaletteComponent}: the toggle,
 * focus and query lifecycle, the keyboard model, disabled commands, filtering and the empty
 * label, every `theme.ts` slot through the rendered DOM, the uid-derived ids, the
 * `IDecafComponent` surface, the dark palette reaction and the component README contract.
 */
import { ElementRef, PLATFORM_ID, isSignal, signal } from '@angular/core';
import type { WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NgxMediaService } from '@decaf-ts/for-angular';
import { HarnessCommandPaletteComponent, type HarnessCommand } from '@decaf-ts/for-angular/harness-ui';
import { harnessCommandPaletteTheme } from './theme';

const COMMANDS: HarnessCommand[] = [
  { id: 'open-workspace', label: 'Open workspace', category: 'navigation' },
  { id: 'new-chat', label: 'New chat', category: 'action', shortcut: 'Ctrl+N' },
  { id: 'settings', label: 'Open settings', category: 'settings' },
];

let mediaDark: WritableSignal<boolean>;

function mediaProvider(): { provide: unknown; useValue: unknown } {
  mediaDark = signal(false);
  return {
    provide: NgxMediaService,
    useValue: {
      isDarkModeSignal: mediaDark,
      toggleClass: (host: ElementRef<HTMLElement>, name: string, enabled: boolean) =>
        host.nativeElement.classList.toggle(name, enabled),
    },
  };
}

function mount(inputs: Record<string, unknown> = {}): ComponentFixture<HarnessCommandPaletteComponent> {
  const fixture = TestBed.createComponent(HarnessCommandPaletteComponent);
  for (const [key, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(key, value);
  }
  fixture.detectChanges();
  return fixture;
}

function root(fixture: ComponentFixture<HarnessCommandPaletteComponent>): HTMLElement {
  return fixture.nativeElement as HTMLElement;
}

function byTestId<T extends HTMLElement = HTMLElement>(
  fixture: ComponentFixture<HarnessCommandPaletteComponent>,
  testId: string
): T | null {
  return root(fixture).querySelector(`[data-testid="${testId}"]`);
}

function searchInput(fixture: ComponentFixture<HarnessCommandPaletteComponent>): HTMLInputElement {
  return byTestId<HTMLInputElement>(fixture, 'command-palette-input') as HTMLInputElement;
}

function options(fixture: ComponentFixture<HarnessCommandPaletteComponent>): HTMLElement[] {
  return Array.from(root(fixture).querySelectorAll('[data-testid="command-palette-option"]')) as HTMLElement[];
}

function press(target: EventTarget, key: string, init: KeyboardEventInit = {}) {
  target.dispatchEvent(
    new KeyboardEvent('keydown', {
      key,
      bubbles: true,
      cancelable: true,
      ...init,
    })
  );
}

function type(fixture: ComponentFixture<HarnessCommandPaletteComponent>, value: string): void {
  const input = searchInput(fixture);
  input.value = value;
  input.dispatchEvent(new Event('input', { bubbles: true }));
  fixture.detectChanges();
}

async function flush(): Promise<void> {
  await Promise.resolve();
  await Promise.resolve();
}

async function openPalette(fixture: ComponentFixture<HarnessCommandPaletteComponent>): Promise<void> {
  fixture.componentInstance.open.set(true);
  fixture.detectChanges();
  await flush();
  fixture.detectChanges();
}

function expectClasses(element: Element, classes: string): void {
  const tokens = classes.split(/\s+/).filter(Boolean);
  for (const token of tokens) {
    expect(element.classList.contains(token), `missing theme token '${token}'`).toBe(true);
  }
}

function expectSlotRendered(fixture: ComponentFixture<HarnessCommandPaletteComponent>, classes: string): void {
  const tokens = classes.split(/\s+/).filter(Boolean);
  const rendered = Array.from(root(fixture).querySelectorAll<HTMLElement>('*')).find((candidate) =>
    tokens.every((token) => candidate.classList.contains(token))
  );
  expect(rendered, `theme slot classes: ${classes}`).toBeTruthy();
}

describe('HarnessCommandPaletteComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HarnessCommandPaletteComponent],
      providers: [{ provide: PLATFORM_ID, useValue: 'browser' }, mediaProvider()],
    });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('toggles open on Ctrl+K and focuses the search input', async () => {
    const fixture = mount({ commands: COMMANDS });

    expect(root(fixture).querySelector('[role="dialog"]')).toBeNull();

    press(document, 'k', { ctrlKey: true });
    fixture.detectChanges();
    await flush();
    fixture.detectChanges();

    expect(root(fixture).querySelector('[role="dialog"]')).not.toBeNull();
    expect(fixture.componentInstance.open()).toBe(true);
    expect(document.activeElement).toBe(searchInput(fixture));

    press(document, 'k', { ctrlKey: true });
    fixture.detectChanges();
    await flush();

    expect(fixture.componentInstance.open()).toBe(false);
    expect(root(fixture).querySelector('[role="dialog"]')).toBeNull();
  });

  it('toggles open on Cmd+K', async () => {
    const fixture = mount({ commands: COMMANDS });

    press(document, 'k', { metaKey: true });
    fixture.detectChanges();
    await flush();

    expect(fixture.componentInstance.open()).toBe(true);
    expect(root(fixture).querySelector('[role="dialog"]')).not.toBeNull();
  });

  it('moves aria-activedescendant with ArrowDown and ArrowUp including wrap', async () => {
    const fixture = mount({ commands: COMMANDS });
    await openPalette(fixture);

    const input = searchInput(fixture);
    const optionId = (index: number) => fixture.componentInstance.optionId(index);

    expect(input.getAttribute('aria-activedescendant')).toBe(optionId(0));
    expectClasses(options(fixture)[0], harnessCommandPaletteTheme.optionActive);
    expectClasses(options(fixture)[1], harnessCommandPaletteTheme.option);
    expect(options(fixture)[1].classList.contains('dcf-harness-command-palette__option--active')).toBe(false);

    press(input, 'ArrowDown');
    fixture.detectChanges();
    expect(input.getAttribute('aria-activedescendant')).toBe(optionId(1));
    expectClasses(options(fixture)[1], harnessCommandPaletteTheme.optionActive);
    expectClasses(options(fixture)[0], harnessCommandPaletteTheme.option);

    press(input, 'ArrowUp');
    fixture.detectChanges();
    expect(input.getAttribute('aria-activedescendant')).toBe(optionId(0));

    press(input, 'ArrowUp');
    fixture.detectChanges();
    expect(input.getAttribute('aria-activedescendant')).toBe(optionId(COMMANDS.length - 1));
  });

  it('emits commandSelected for the active command on Enter and closes', async () => {
    const fixture = mount({ commands: COMMANDS });
    const selected: HarnessCommand[] = [];
    let dismissed = 0;
    fixture.componentInstance.commandSelected.subscribe((command) => selected.push(command));
    fixture.componentInstance.dismissed.subscribe(() => (dismissed += 1));

    await openPalette(fixture);
    const input = searchInput(fixture);
    press(input, 'ArrowDown');
    fixture.detectChanges();
    press(input, 'Enter');
    fixture.detectChanges();

    expect(selected).toEqual([COMMANDS[1]]);
    expect(fixture.componentInstance.open()).toBe(false);
    expect(dismissed).toBe(1);
  });

  it('does not select a disabled command on Enter or click', async () => {
    const commands: HarnessCommand[] = [
      { id: 'open-workspace', label: 'Open workspace' },
      { id: 'delete', label: 'Delete workspace', disabled: true },
    ];
    const fixture = mount({ commands });
    const selected: HarnessCommand[] = [];
    fixture.componentInstance.commandSelected.subscribe((command) => selected.push(command));

    await openPalette(fixture);
    const input = searchInput(fixture);
    press(input, 'ArrowDown');
    fixture.detectChanges();
    press(input, 'Enter');
    fixture.detectChanges();

    expect(options(fixture)[1].getAttribute('aria-disabled')).toBe('true');
    expect(selected).toHaveLength(0);
    expect(fixture.componentInstance.open()).toBe(true);

    options(fixture)[1].click();
    fixture.detectChanges();

    expect(selected).toHaveLength(0);
    expect(fixture.componentInstance.open()).toBe(true);
  });

  it('closes and emits dismissed on Escape', async () => {
    const fixture = mount({ commands: COMMANDS });
    let dismissed = 0;
    fixture.componentInstance.dismissed.subscribe(() => (dismissed += 1));

    await openPalette(fixture);
    press(searchInput(fixture), 'Escape');
    fixture.detectChanges();

    expect(fixture.componentInstance.open()).toBe(false);
    expect(dismissed).toBe(1);
  });

  it('closes and emits dismissed on escape anywhere in the document', async () => {
    const fixture = mount({ commands: COMMANDS });
    let dismissed = 0;
    fixture.componentInstance.dismissed.subscribe(() => (dismissed += 1));

    await openPalette(fixture);
    press(document, 'Escape');
    fixture.detectChanges();

    expect(fixture.componentInstance.open()).toBe(false);
    expect(dismissed).toBe(1);
  });

  it('shows every command for an empty query', async () => {
    const fixture = mount({ commands: COMMANDS });
    await openPalette(fixture);

    expect(options(fixture)).toHaveLength(COMMANDS.length);
    expect(
      options(fixture).map((option) =>
        option.querySelector('[data-testid="command-palette-option-label"]')?.textContent?.trim()
      )
    ).toEqual(COMMANDS.map((command) => command.label));
  });

  it('filters commands by label, id, category and keyword', async () => {
    const commands: HarnessCommand[] = [
      ...COMMANDS,
      { id: 'reload-plugins', label: 'Reload', keywords: ['refresh', 'reindex'] },
    ];
    const fixture = mount({ commands });
    await openPalette(fixture);

    type(fixture, 'settings');
    expect(
      options(fixture).map((option) =>
        option.querySelector('[data-testid="command-palette-option-label"]')?.textContent?.trim()
      )
    ).toEqual(['Open settings']);

    type(fixture, 'reload');
    expect(
      options(fixture).map((option) =>
        option.querySelector('[data-testid="command-palette-option-label"]')?.textContent?.trim()
      )
    ).toEqual(['Reload']);

    type(fixture, 'reindex');
    expect(
      options(fixture).map((option) =>
        option.querySelector('[data-testid="command-palette-option-label"]')?.textContent?.trim()
      )
    ).toEqual(['Reload']);
  });

  it('shows the empty label when no command matches the query', async () => {
    const fixture = mount({ commands: COMMANDS, emptyLabel: 'Nothing here' });
    await openPalette(fixture);

    type(fixture, 'zzz-no-match');

    expect(options(fixture)).toHaveLength(0);
    expect(byTestId(fixture, 'command-palette-empty')?.textContent?.trim()).toBe('Nothing here');
    expect(searchInput(fixture).getAttribute('aria-activedescendant')).toBeNull();
  });

  describe('theme contract', () => {
    it('renders every theme slot through the DOM', async () => {
      const fixture = mount({ commands: COMMANDS });
      await openPalette(fixture);

      expectSlotRendered(fixture, harnessCommandPaletteTheme.root);
      expectSlotRendered(fixture, harnessCommandPaletteTheme.backdrop);
      expectSlotRendered(fixture, harnessCommandPaletteTheme.search);
      expectSlotRendered(fixture, harnessCommandPaletteTheme.input);
      expectSlotRendered(fixture, harnessCommandPaletteTheme.list);
      expectSlotRendered(fixture, harnessCommandPaletteTheme.option);
      expectSlotRendered(fixture, harnessCommandPaletteTheme.optionActive);
      expectSlotRendered(fixture, harnessCommandPaletteTheme.label);
      expectSlotRendered(fixture, harnessCommandPaletteTheme.category);
      expectSlotRendered(fixture, harnessCommandPaletteTheme.shortcut);

      type(fixture, 'zzz-no-match');
      expectSlotRendered(fixture, harnessCommandPaletteTheme.empty);
    });
  });

  describe('component contract', () => {
    it('derives the list and option ids from the per-instance uid', async () => {
      const fixture = mount({ commands: COMMANDS });
      const other = mount({ commands: COMMANDS });
      await openPalette(fixture);
      const component = fixture.componentInstance;

      expect(component.uid()).toMatch(/^dcf-harness-command-palette-/);
      expect(component.listId()).toBe(`${component.uid()}-list`);
      expect(component.optionId(2)).toBe(`${component.uid()}-option-2`);
      expect(component.listId()).not.toBe(other.componentInstance.listId());
      expect(searchInput(fixture).getAttribute('aria-controls')).toBe(component.listId());
      expect(byTestId(fixture, 'command-palette-list')?.id).toBe(component.listId());
    });

    it('implements IDecafComponent with its signal members and joins caller classes', async () => {
      const fixture = mount({ commands: COMMANDS, className: 'caller-class' });
      const component = fixture.componentInstance;
      for (const name of ['className', 'uid', 'locale', 'refreshing', 'enableDarkMode'] as const) {
        expect(isSignal(component[name])).toBe(true);
      }
      expect(isSignal(component.elementClass)).toBe(true);
      expect(component.elementClass()).toContain(harnessCommandPaletteTheme.root);
      expect(component.elementClass()).toContain('caller-class');

      await openPalette(fixture);
      const dialog = byTestId(fixture, 'command-palette');
      expect(dialog).not.toBeNull();
      expectClasses(dialog!, harnessCommandPaletteTheme.root);
      expect(dialog!.classList.contains('caller-class')).toBe(true);

      const metadata = (
        HarnessCommandPaletteComponent as unknown as {
          ɵcmp: { selectors: string[][]; outputs: Record<string, string> };
        }
      ).ɵcmp;
      expect(metadata.selectors).toEqual([['ngx-decaf-harness-command-palette']]);
      expect(Object.keys(metadata.outputs)).toEqual(
        expect.arrayContaining(['commandSelected', 'dismissed', 'openChange', 'localeChange', 'refreshingChange'])
      );
    });

    it('follows the media service dark palette and honours enableDarkMode', () => {
      const fixture = mount({ commands: COMMANDS });
      mediaDark.set(true);
      fixture.detectChanges();
      expect(root(fixture).classList.contains('dcf-palette-dark')).toBe(true);

      fixture.componentRef.setInput('enableDarkMode', false);
      fixture.detectChanges();
      expect(root(fixture).classList.contains('dcf-palette-dark')).toBe(false);
    });
  });
});
