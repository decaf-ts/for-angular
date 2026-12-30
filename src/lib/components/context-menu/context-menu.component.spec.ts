/**
 * @module lib/components/context-menu/context-menu.component.spec
 * @description Contract tests for {@link DcfContextMenuComponent}.
 * @summary Proves the area contract (right click inside vs outside, Shift+F10, ContextMenu key,
 * touch long press and its cancellation, nested areas, disabled, native opt-out), data rows that
 * change while open, submenus by pointer and keyboard, submenu placement under a transformed and
 * scaled ancestor, search, shortcut keys, the projected row template, focus return, window edges,
 * destroy cleanup, two menus on a page, the theme slot contract and override, the `@Dynamic`
 * registration, and the WCAG axe checks in both palettes.
 */
import { Component, signal, type Type } from '@angular/core';
import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import axe from 'axe-core';
import { vi } from 'vitest';
import { NgxRenderingEngine } from '../../engine/NgxRenderingEngine';
import * as PublicApi from '../../public-apis';
import { NgxMediaService } from '../../services/media/media.service';
import { WindowColorSchemes } from '../../shared/constants';
import { expectThemeOverrideRendered } from '../../shared/theme-testing';
import { DcfContextMenuComponent, contextMenuPoint } from './context-menu.component';
import { contextMenuTheme } from './theme';
import type { ContextMenuPlacement, IContextMenuItem, IContextMenuPoint } from './theme';

const contextItems: IContextMenuItem[] = [
  {
    id: 'open',
    label: 'Open',
    literal: true,
    icon: 'pin',
    key: 'O',
  },
  {
    id: 'with',
    label: 'Open with',
    literal: true,
    key: 'R',
    children: [
      {
        id: 'code',
        label: 'Code',
        literal: true,
        key: 'C',
        action: { icon: 'pin', label: 'pin', pressed: false },
      },
      { id: 'disabled-child', label: 'Disabled', literal: true, key: 'D', disabled: true },
    ],
  },
  { id: 'pinned', label: 'Pinned', literal: true, icon: 'pin', checked: true, key: 'P' },
  { id: 'radio', label: 'Radio choice', literal: true, radio: true, checked: true },
  { id: 'danger', label: 'Delete', literal: true, danger: true, separatorBefore: true },
];

@Component({
  standalone: true,
  imports: [DcfContextMenuComponent],
  template: `
    <ngx-decaf-context-menu
      [items]="items()"
      [open]="open()"
      [point]="point()"
      [anchor]="anchor()"
      [placement]="placement()"
      [beside]="beside()"
      [searchable]="searchable()"
      [disabled]="disabled()"
      [label]="label()"
      [className]="className()"
      (selectEvent)="handleSelect($event)"
      (actionEvent)="handleAction($event)"
      (closeEvent)="handleClose()"
    >
      <div id="area">
        <button id="area-button" type="button">Trigger</button>
        <span id="area-text">Right click here</span>
        <input id="area-field" type="text" aria-label="Field" />
        <div id="native" data-dcf-native-context-menu>native</div>
      </div>
    </ngx-decaf-context-menu>
  `,
})
class ContextMenuHost {
  readonly items = signal<readonly IContextMenuItem[]>(contextItems);
  readonly open = signal(false);
  readonly point = signal<IContextMenuPoint | null>(null);
  readonly anchor = signal<HTMLElement | null>(null);
  readonly placement = signal<ContextMenuPlacement>('bottom');
  readonly beside = signal(false);
  readonly searchable = signal(false);
  readonly disabled = signal(false);
  readonly label = signal('ctx.label');
  readonly className = signal('');
  readonly events: string[] = [];

  handleSelect(item: IContextMenuItem): void {
    this.events.push(`select:${item.id}`);
  }

  handleAction(item: IContextMenuItem): void {
    this.events.push(`action:${item.id}`);
  }

  handleClose(): void {
    this.events.push('close');
    this.open.set(false);
  }
}

@Component({
  standalone: true,
  imports: [DcfContextMenuComponent],
  template: `
    <ngx-decaf-context-menu [items]="items()" [searchable]="searchable()" (selectEvent)="picked.push($event.id)">
      <div id="row-area">
        <span id="row-text">Row area</span>
      </div>
      <ng-template #row let-item let-state="state">
        <span
          class="custom-row"
          [attr.data-custom-row]="item.id"
          [attr.data-active]="state.active"
          [attr.data-disabled]="state.disabled"
          [attr.data-children]="state.hasChildren"
          [attr.data-level]="state.level"
          >{{ item.label }}</span
        >
      </ng-template>
    </ngx-decaf-context-menu>
  `,
})
class ProjectedRowHost {
  readonly items = signal<readonly IContextMenuItem[]>(contextItems);
  readonly searchable = signal(false);
  readonly picked: string[] = [];
}

@Component({
  standalone: true,
  imports: [DcfContextMenuComponent],
  template: `
    <ngx-decaf-context-menu [items]="outerItems" (selectEvent)="picked.push('outer:' + $event.id)">
      <div id="outer-area">
        <span id="outer-text">outer</span>
        <ngx-decaf-context-menu
          [items]="innerItems"
          [disabled]="innerDisabled()"
          (selectEvent)="picked.push('inner:' + $event.id)"
        >
          <div id="inner-area"><span id="inner-text">inner</span></div>
        </ngx-decaf-context-menu>
      </div>
    </ngx-decaf-context-menu>
  `,
})
class NestedHost {
  readonly outerItems: IContextMenuItem[] = [{ id: 'outer-one', label: 'Outer one', literal: true }];
  readonly innerItems: IContextMenuItem[] = [{ id: 'inner-one', label: 'Inner one', literal: true }];
  readonly innerDisabled = signal(false);
  readonly picked: string[] = [];
}

@Component({
  standalone: true,
  imports: [DcfContextMenuComponent],
  template: `
    <div id="clip">
      <ngx-decaf-context-menu [items]="items" [className]="'first-menu'">
        <div id="first-area"><span id="first-text">first</span></div>
      </ngx-decaf-context-menu>
    </div>
    <div>
      <ngx-decaf-context-menu [items]="items" [className]="'second-menu'">
        <div id="second-area"><span id="second-text">second</span></div>
      </ngx-decaf-context-menu>
    </div>
  `,
})
class TwoMenusHost {
  readonly items: IContextMenuItem[] = [{ id: 'item', label: 'Item', literal: true }];
}

/** Asserts the mounted host has no WCAG A/AA axe violation; jsdom cannot compute colours, so contrast is off. */
async function expectNoAxeViolations(host: HTMLElement): Promise<void> {
  const attached = !document.body.contains(host);
  if (attached) document.body.appendChild(host);
  try {
    const results = await axe.run(host, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
      rules: { 'color-contrast': { enabled: false } },
    });
    expect(results.violations.map(({ id, nodes }) => ({ id, nodes: nodes.map((node) => node.target) }))).toEqual([]);
  } finally {
    if (attached) host.remove();
  }
}

const settle = async (fixture: ComponentFixture<unknown>): Promise<void> => {
  fixture.detectChanges();
  await new Promise((resolve) => setTimeout(resolve));
  fixture.detectChanges();
};

const pointerEvent = (type: string, init: { pointerType?: string; clientX?: number; clientY?: number } = {}): Event => {
  const PointerCtor = (globalThis as unknown as { PointerEvent?: typeof MouseEvent }).PointerEvent ?? MouseEvent;
  const event = new PointerCtor(type, {
    bubbles: true,
    cancelable: true,
    clientX: init.clientX ?? 0,
    clientY: init.clientY ?? 0,
  });
  if (init.pointerType && (event as unknown as { pointerType?: string }).pointerType !== init.pointerType) {
    Object.defineProperty(event, 'pointerType', { value: init.pointerType });
  }
  return event;
};

describe('DcfContextMenuComponent', () => {
  const fixtures: ComponentFixture<unknown>[] = [];

  const mount = async <T>(component: Type<T>): Promise<ComponentFixture<T>> => {
    const fixture = TestBed.createComponent(component);
    fixtures.push(fixture as ComponentFixture<unknown>);
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    return fixture;
  };

  const createHost = async (): Promise<ComponentFixture<ContextMenuHost>> => mount(ContextMenuHost);

  const row = (fixture: ComponentFixture<unknown>, id: string): HTMLElement | null =>
    fixture.nativeElement.querySelector(`[data-row="${id}"]`);

  const contextmenu = (target: Element, x = 40, y = 50): MouseEvent => {
    const event = new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: x, clientY: y });
    target.dispatchEvent(event);
    return event;
  };

  const keydown = (target: Element, init: KeyboardEventInit): KeyboardEvent => {
    const event = new KeyboardEvent('keydown', { bubbles: true, cancelable: true, ...init });
    target.dispatchEvent(event);
    return event;
  };

  beforeEach(async () => {
    const translate = TestBed.configureTestingModule({
      imports: [ContextMenuHost, ProjectedRowHost, NestedHost, TwoMenusHost, TranslateModule.forRoot()],
      providers: [provideRouter([])],
    });
    await translate.compileComponents();
    const service = TestBed.inject(TranslateService);
    service.setTranslation('en', {
      ctx: { label: 'Menu', one: 'One', two: 'Two', tree: 'Tree', menu: 'Menu' },
      component: { context_menu: { label: 'Options', search: 'Search options', empty: 'No matches' } },
    });
    service.setDefaultLang('en');
    service.use('en');
  });

  afterEach(() => {
    while (fixtures.length) {
      const fixture = fixtures.pop()!;
      fixture.destroy();
      fixture.nativeElement.remove();
    }
    vi.useRealTimers();
    vi.restoreAllMocks();
    TestBed.inject(NgxMediaService).setColorScheme(WindowColorSchemes.light);
  });

  it('opens on a right click inside the area and leaves the browser menu outside it', async () => {
    const fixture = await createHost();
    const inside = contextmenu(fixture.nativeElement.querySelector('#area-text')!, 120, 80);
    expect(inside.defaultPrevented).toBe(true);
    await settle(fixture);
    expect(row(fixture, 'open')).not.toBeNull();
    expect(row(fixture, 'danger')).not.toBeNull();

    const outside = contextmenu(document.body, 300, 300);
    expect(outside.defaultPrevented).toBe(false);
  });

  it('opens on the right click of a form field and leaves the browser menu on the opt-out element', async () => {
    const fieldFixture = await createHost();
    const fieldEvent = contextmenu(fieldFixture.nativeElement.querySelector('#area-field')!, 10, 10);
    expect(fieldEvent.defaultPrevented).toBe(true);
    await settle(fieldFixture);
    expect(row(fieldFixture, 'open')).not.toBeNull();

    const nativeFixture = await createHost();
    const nativeEvent = contextmenu(nativeFixture.nativeElement.querySelector('#native')!, 10, 10);
    expect(nativeEvent.defaultPrevented).toBe(false);
    await settle(nativeFixture);
    expect(row(nativeFixture, 'open')).toBeNull();
  });

  it('opens on Shift+F10 and the ContextMenu key and gives the focus back on Escape', async () => {
    const fixture = await createHost();
    const host = fixture.componentInstance;
    const button = fixture.nativeElement.querySelector('#area-button') as HTMLElement;
    button.focus();
    const f10 = keydown(button, { key: 'F10', shiftKey: true });
    expect(f10.defaultPrevented).toBe(true);
    await settle(fixture);
    expect(row(fixture, 'open')).not.toBeNull();
    expect(document.activeElement).toBe(row(fixture, 'open'));

    await keydown(document.activeElement as HTMLElement, { key: 'Escape' });
    await settle(fixture);
    expect(row(fixture, 'open')).toBeNull();
    expect(host.events).toEqual(['close']);
    expect(document.activeElement).toBe(button);

    const menuKey = keydown(button, { key: 'ContextMenu' });
    expect(menuKey.defaultPrevented).toBe(true);
    await settle(fixture);
    expect(row(fixture, 'open')).not.toBeNull();
  });

  it('opens on a touch long press and cancels it when the finger lifts or moves early', async () => {
    vi.useFakeTimers();
    const fixture = await createHost();
    const area = fixture.nativeElement.querySelector('#area-text') as HTMLElement;

    area.dispatchEvent(pointerEvent('pointerdown', { pointerType: 'touch', clientX: 30, clientY: 40 }));
    vi.advanceTimersByTime(499);
    fixture.detectChanges();
    expect(row(fixture, 'open')).toBeNull();
    vi.advanceTimersByTime(1);
    fixture.detectChanges();
    expect(row(fixture, 'open')).not.toBeNull();
    vi.advanceTimersByTime(1);
    fixture.detectChanges();
    expect(document.activeElement).toBe(row(fixture, 'open'));

    const second = await createHost();
    const secondArea = second.nativeElement.querySelector('#area-text') as HTMLElement;
    secondArea.dispatchEvent(pointerEvent('pointerdown', { pointerType: 'touch', clientX: 30, clientY: 40 }));
    secondArea.dispatchEvent(pointerEvent('pointermove', { pointerType: 'touch', clientX: 90, clientY: 90 }));
    vi.advanceTimersByTime(600);
    second.detectChanges();
    expect(row(second, 'open')).toBeNull();

    secondArea.dispatchEvent(pointerEvent('pointerdown', { pointerType: 'touch', clientX: 30, clientY: 40 }));
    vi.advanceTimersByTime(300);
    secondArea.dispatchEvent(pointerEvent('pointerup', { pointerType: 'touch' }));
    vi.advanceTimersByTime(300);
    second.detectChanges();
    expect(row(second, 'open')).toBeNull();
  });

  it('lets the innermost nested area win and keeps the browser menu when the inner menu is disabled', async () => {
    const fixture = await mount(NestedHost);
    const host = fixture.componentInstance;
    const inner = contextmenu(fixture.nativeElement.querySelector('#inner-text')!, 20, 30);
    expect(inner.defaultPrevented).toBe(true);
    await settle(fixture);
    expect(row(fixture, 'inner-one')).not.toBeNull();
    expect(row(fixture, 'outer-one')).toBeNull();

    fixture.destroy();
    fixture.nativeElement.remove();
    fixtures.length = 0;

    const disabledFixture = await mount(NestedHost);
    const disabledHost = disabledFixture.componentInstance;
    disabledHost.innerDisabled.set(true);
    disabledFixture.detectChanges();
    const event = contextmenu(disabledFixture.nativeElement.querySelector('#inner-text')!, 20, 30);
    expect(event.defaultPrevented).toBe(false);
    await settle(disabledFixture);
    expect(row(disabledFixture, 'inner-one')).toBeNull();
    expect(row(disabledFixture, 'outer-one')).toBeNull();

    const outerEvent = contextmenu(disabledFixture.nativeElement.querySelector('#outer-text')!, 20, 30);
    expect(outerEvent.defaultPrevented).toBe(true);
    await settle(disabledFixture);
    expect(row(disabledFixture, 'outer-one')).not.toBeNull();
  });

  it('leaves the browser menu alone when the menu is disabled', async () => {
    const fixture = await createHost();
    const host = fixture.componentInstance;
    host.disabled.set(true);
    fixture.detectChanges();
    const event = contextmenu(fixture.nativeElement.querySelector('#area-text')!, 20, 20);
    expect(event.defaultPrevented).toBe(false);
    const f10 = keydown(fixture.nativeElement.querySelector('#area-button')!, { key: 'F10', shiftKey: true });
    expect(f10.defaultPrevented).toBe(false);
    await settle(fixture);
    expect(row(fixture, 'open')).toBeNull();
  });

  it('re-renders rows that change while the menu is open', async () => {
    const fixture = await createHost();
    const host = fixture.componentInstance;
    contextmenu(fixture.nativeElement.querySelector('#area-text')!, 20, 20);
    await settle(fixture);
    expect(row(fixture, 'extra')).toBeNull();
    host.items.set([...contextItems, { id: 'extra', label: 'Extra', literal: true }]);
    await settle(fixture);
    expect(row(fixture, 'extra')).not.toBeNull();
    host.items.set([{ id: 'only', label: 'Only', literal: true }]);
    await settle(fixture);
    expect(row(fixture, 'only')).not.toBeNull();
    expect(row(fixture, 'open')).toBeNull();
  });

  it('opens a submenu by pointer and closes it after the hover leave delay, keeping the first box', async () => {
    const fixture = await createHost();
    contextmenu(fixture.nativeElement.querySelector('#area-text')!, 20, 20);
    await settle(fixture);
    const withRow = row(fixture, 'with')!;
    withRow.dispatchEvent(pointerEvent('pointerenter', { pointerType: 'mouse' }));
    await settle(fixture);
    expect(row(fixture, 'code')).not.toBeNull();
    expect(row(fixture, 'open')).not.toBeNull();
    expect(withRow.getAttribute('aria-expanded')).toBe('true');

    vi.useFakeTimers();
    row(fixture, 'open')!.dispatchEvent(pointerEvent('pointerenter', { pointerType: 'mouse' }));
    vi.advanceTimersByTime(249);
    fixture.detectChanges();
    expect(row(fixture, 'code')).not.toBeNull();
    vi.advanceTimersByTime(1);
    fixture.detectChanges();
    expect(row(fixture, 'code')).toBeNull();
    expect(row(fixture, 'open')).not.toBeNull();
  });

  it('opens a submenu by keyboard and keeps the first box open', async () => {
    const fixture = await createHost();
    contextmenu(fixture.nativeElement.querySelector('#area-text')!, 20, 20);
    await settle(fixture);
    expect(document.activeElement).toBe(row(fixture, 'open'));
    await keydown(document.activeElement as HTMLElement, { key: 'ArrowDown' });
    expect(document.activeElement).toBe(row(fixture, 'with'));
    await keydown(document.activeElement as HTMLElement, { key: 'ArrowRight' });
    await settle(fixture);
    expect(row(fixture, 'open')).not.toBeNull();
    expect(row(fixture, 'with')?.getAttribute('aria-expanded')).toBe('true');
    expect(document.activeElement).toBe(row(fixture, 'code'));
    await keydown(document.activeElement as HTMLElement, { key: 'ArrowRight' });
    expect(document.activeElement).toBe(
      fixture.nativeElement
        .querySelector('[data-row="code"]')
        ?.parentElement?.querySelector('[data-context-menu-action]')
    );
    await keydown(document.activeElement as HTMLElement, { key: 'ArrowLeft' });
    expect(document.activeElement).toBe(row(fixture, 'code'));
    await keydown(document.activeElement as HTMLElement, { key: 'ArrowLeft' });
    await settle(fixture);
    expect(row(fixture, 'code')).toBeNull();
    expect(document.activeElement).toBe(row(fixture, 'with'));
  });

  it('tells the row and the second action, and only a row closes the menu', async () => {
    const fixture = await createHost();
    const host = fixture.componentInstance;
    contextmenu(fixture.nativeElement.querySelector('#area-text')!, 20, 20);
    await settle(fixture);
    row(fixture, 'with')!.click();
    await settle(fixture);
    fixture.nativeElement.querySelector('[data-context-menu-action]')?.click();
    expect(row(fixture, 'code')).not.toBeNull();
    row(fixture, 'code')!.click();
    await settle(fixture);
    expect(host.events).toEqual(['action:code', 'close', 'select:code']);
    expect(row(fixture, 'code')).toBeNull();
  });

  it('filters the same list, chooses by mouse and keys, says when empty and gives the focus back', async () => {
    const fixture = await createHost();
    const host = fixture.componentInstance;
    const anchor = document.createElement('div');
    const trigger = anchor.appendChild(document.createElement('button'));
    document.body.appendChild(anchor);
    try {
      trigger.focus();
      host.items.set([
        { id: 'one', label: 'ctx.one', checked: true },
        { id: 'two', label: 'ctx.two' },
        { id: 'tree', label: 'ctx.tree' },
      ]);
      host.anchor.set(anchor);
      host.searchable.set(true);
      host.open.set(true);
      await settle(fixture);
      const field = (): HTMLInputElement => fixture.nativeElement.querySelector('input[role="combobox"]');
      expect(document.activeElement).toBe(field());
      expect(field().getAttribute('placeholder')).toBe('Menu');

      field().value = 'TWO';
      field().dispatchEvent(new Event('input'));
      await settle(fixture);
      expect(row(fixture, 'one')).toBeNull();
      expect(row(fixture, 'two')?.getAttribute('role')).toBe('option');
      expect(row(fixture, 'two')?.getAttribute('aria-selected')).toBe('false');

      row(fixture, 'two')!.click();
      await settle(fixture);
      expect(host.events).toEqual(['close', 'select:two']);
      expect(document.activeElement).toBe(trigger);

      host.open.set(true);
      await settle(fixture);
      const current = field();
      current.value = 't';
      current.dispatchEvent(new Event('input'));
      await settle(fixture);
      expect(field().getAttribute('aria-activedescendant')).toBe(row(fixture, 'two')?.id);
      keydown(field(), { key: 'ArrowDown' });
      await settle(fixture);
      expect(field().getAttribute('aria-activedescendant')).toBe(row(fixture, 'tree')?.id);
      for (const token of contextMenuTheme.active.split(/\s+/).filter(Boolean)) {
        expect(row(fixture, 'tree')!.classList.contains(token), token).toBe(true);
      }
      await keydown(field(), { key: 'Enter' });
      await settle(fixture);
      expect(host.events).toEqual(['close', 'select:two', 'close', 'select:tree']);
      expect(document.activeElement).toBe(trigger);

      host.open.set(true);
      await settle(fixture);
      const empty = field();
      empty.value = 'zzz';
      empty.dispatchEvent(new Event('input'));
      await settle(fixture);
      expect(fixture.nativeElement.querySelector('p[role="status"]')?.textContent).toContain('No matches');
      const escape = keydown(field(), { key: 'Escape' });
      expect(escape.defaultPrevented).toBe(true);
      await settle(fixture);
      expect(document.activeElement).toBe(trigger);
    } finally {
      anchor.remove();
    }
  });

  it('draws the shortcut key, says it with aria-keyshortcuts and runs the row of its level in small letters', async () => {
    const fixture = await createHost();
    const host = fixture.componentInstance;
    contextmenu(fixture.nativeElement.querySelector('#area-text')!, 20, 20);
    await settle(fixture);
    const withRow = row(fixture, 'with')!;
    expect(withRow.getAttribute('aria-keyshortcuts')).toBe('R');
    const keySpan = Array.from(withRow.querySelectorAll(':scope > span')).find(
      (span) => span.textContent?.trim() === 'R'
    )!;
    expect(keySpan.getAttribute('aria-hidden')).toBe('true');
    for (const token of contextMenuTheme.key.split(/\s+/).filter(Boolean)) {
      expect(keySpan.classList.contains(token), token).toBe(true);
    }
    expect(row(fixture, 'pinned')?.getAttribute('role')).toBe('menuitemcheckbox');
    expect(row(fixture, 'radio')?.getAttribute('role')).toBe('menuitemradio');
    expect(row(fixture, 'radio')?.getAttribute('aria-checked')).toBe('true');

    row(fixture, 'open')!.focus();
    await keydown(row(fixture, 'open')!, { key: 'o' });
    await settle(fixture);
    expect(host.events).toEqual(['close', 'select:open']);

    host.open.set(true);
    contextmenu(fixture.nativeElement.querySelector('#area-text')!, 20, 20);
    await settle(fixture);
    row(fixture, 'with')!.focus();
    await keydown(row(fixture, 'with')!, { key: 'r' });
    await settle(fixture);
    expect(row(fixture, 'with')?.getAttribute('aria-expanded')).toBe('true');
    expect(document.activeElement).toBe(row(fixture, 'code'));

    // A key of the first box does nothing while the focus is in the box beside it.
    await keydown(row(fixture, 'code')!, { key: 'o' });
    expect(host.events).toEqual(['close', 'select:open']);
    expect(row(fixture, 'code')).not.toBeNull();

    // A disabled row of that level does nothing.
    await keydown(row(fixture, 'code')!, { key: 'd' });
    expect(host.events).toEqual(['close', 'select:open']);
    expect(row(fixture, 'code')).not.toBeNull();

    await keydown(row(fixture, 'code')!, { key: 'C' });
    await settle(fixture);
    expect(host.events).toEqual(['close', 'select:open', 'close', 'select:code']);
  });

  it('leaves the letter alone with Ctrl, Alt or Meta and in a searchable menu', async () => {
    const fixture = await createHost();
    const host = fixture.componentInstance;
    contextmenu(fixture.nativeElement.querySelector('#area-text')!, 20, 20);
    await settle(fixture);
    row(fixture, 'open')!.focus();
    for (const modifier of ['ctrlKey', 'altKey', 'metaKey']) {
      row(fixture, 'open')!.dispatchEvent(new KeyboardEvent('keydown', { key: 'o', bubbles: true, [modifier]: true }));
    }
    await settle(fixture);
    expect(host.events).toEqual([]);

    const second = await createHost();
    const secondHost = second.componentInstance;
    secondHost.searchable.set(true);
    second.detectChanges();
    contextmenu(second.nativeElement.querySelector('#area-text')!, 20, 20);
    await settle(second);
    const field = second.nativeElement.querySelector('input[role="combobox"]') as HTMLInputElement;
    expect(document.activeElement).toBe(field);
    const press = keydown(field, { key: 'o' });
    expect(press.defaultPrevented).toBe(false);
    expect(secondHost.events).toEqual([]);
    expect(row(second, 'open')).not.toBeNull();
  });

  it('draws the projected row template and keeps the roles, the shortcuts and the keyboard', async () => {
    const fixture = await mount(ProjectedRowHost);
    const host = fixture.componentInstance;
    contextmenu(fixture.nativeElement.querySelector('#row-text')!, 20, 20);
    await settle(fixture);
    const custom = (id: string): HTMLElement | null => fixture.nativeElement.querySelector(`[data-custom-row="${id}"]`);
    expect(custom('open')).not.toBeNull();
    expect(row(fixture, 'open')?.getAttribute('role')).toBe('menuitem');
    expect(row(fixture, 'with')?.getAttribute('aria-keyshortcuts')).toBe('R');
    expect(custom('open')?.getAttribute('data-level')).toBe('0');
    expect(custom('with')?.getAttribute('data-children')).toBe('true');
    expect(custom('open')?.getAttribute('data-active')).toBe('false');

    await keydown(document.activeElement as HTMLElement, { key: 'ArrowDown' });
    expect(document.activeElement).toBe(row(fixture, 'with'));
    await keydown(row(fixture, 'with')!, { key: 'ArrowRight' });
    await settle(fixture);
    expect(document.activeElement).toBe(row(fixture, 'code'));
    expect(custom('code')?.getAttribute('data-level')).toBe('1');
    expect(custom('with')?.getAttribute('data-active')).toBe('true');
    await keydown(row(fixture, 'code')!, { key: 'C' });
    await settle(fixture);
    expect(host.picked).toEqual(['code']);
  });

  it('moves the point up near the bottom edge and keeps the box width inside 320px', async () => {
    const fixture = await createHost();
    const host = fixture.componentInstance;
    host.anchor.set(null);
    host.point.set({ x: window.innerWidth - 5, y: window.innerHeight - 2 });
    host.open.set(true);
    await settle(fixture);
    const marks = Array.from<HTMLElement>(fixture.nativeElement.querySelectorAll('span')).filter(
      (element) => element.style.top !== '' && element.style.left !== ''
    );
    expect(marks).toHaveLength(1);
    const top = parseFloat(marks[0].style.top);
    expect(top).toBeGreaterThanOrEqual(4);
    expect(top).toBeLessThan(window.innerHeight - 2);
    for (const token of ['w-64', 'max-w-[calc(100vw-1rem)]']) {
      expect(contextMenuTheme.panel.split(/\s+/)).toContain(token);
    }
    expect(contextMenuTheme.label).not.toContain('truncate');
    expect(contextMenuTheme.label).toContain('break-words');
  });

  it('opens under the trigger by default, above with placement top, and a point ignores it', async () => {
    const fixture = await createHost();
    const host = fixture.componentInstance;
    const anchor = document.createElement('div');
    document.body.appendChild(anchor);
    try {
      host.anchor.set(anchor);
      host.open.set(true);
      await settle(fixture);
      const box = (): HTMLElement => fixture.nativeElement.querySelector('ngx-decaf-dropdown [role="menu"]');
      expect(box().classList.contains('top-full')).toBe(true);
      expect(box().classList.contains('bottom-full')).toBe(false);
      host.placement.set('top');
      await settle(fixture);
      expect(box().classList.contains('bottom-full')).toBe(true);
      expect(box().classList.contains('mb-1')).toBe(true);
      host.point.set({ x: 10, y: 10 });
      await settle(fixture);
      expect(box().classList.contains('top-full')).toBe(true);
      expect(box().classList.contains('bottom-full')).toBe(false);
    } finally {
      anchor.remove();
    }
  });

  it('places the fixed marker on its trigger inside a translated and zoomed ancestor', async () => {
    const fixture = await createHost();
    const host = fixture.componentInstance;
    const anchor = document.createElement('div');
    const original = HTMLElement.prototype.getBoundingClientRect;
    const rect = (left: number, top: number, width = 0, height = 0): DOMRect =>
      ({
        left,
        top,
        width,
        height,
        right: left + width,
        bottom: top + height,
        x: left,
        y: top,
        toJSON: () => ({}),
      }) as DOMRect;
    const spy = vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
      if (this.style.position === 'fixed' && this.style.left !== '' && this.style.top !== '') {
        return rect(100 + parseFloat(this.style.left) * 0.5, 50 + parseFloat(this.style.top) * 0.5);
      }
      if (this === anchor) return rect(300, 200, 100, 40);
      return original.call(this);
    });
    try {
      host.anchor.set(anchor);
      host.open.set(true);
      await settle(fixture);
      const marks = Array.from<HTMLElement>(fixture.nativeElement.querySelectorAll('span')).filter(
        (element) => element.style.top !== '' && element.style.left !== ''
      );
      expect(marks).toHaveLength(1);
      expect(parseFloat(marks[0].style.left)).toBe(400);
      expect(parseFloat(marks[0].style.top)).toBe(300);
      expect(parseFloat(marks[0].style.width)).toBe(200);
      expect(parseFloat(marks[0].style.height)).toBe(80);
    } finally {
      spy.mockRestore();
    }
  });

  it('places a submenu box beside its row inside a translated and zoomed ancestor', async () => {
    const fixture = await createHost();
    const original = HTMLElement.prototype.getBoundingClientRect;
    const rect = (left: number, top: number, width = 0, height = 0): DOMRect =>
      ({
        left,
        top,
        width,
        height,
        right: left + width,
        bottom: top + height,
        x: left,
        y: top,
        toJSON: () => ({}),
      }) as DOMRect;
    const spy = vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
      // A containing block transformed by scale 0.5 and translated by (100, 50): a fixed probe at
      // 0,0 lands at (100, 50), 1000px away at 1000 * 0.5, and stretched it fills the 800x600
      // layout block at 400x300 viewport pixels.
      if (this.style.position === 'fixed' && this.style.left !== '' && this.style.top !== '') {
        if (this.style.right !== '') return rect(100, 50, 400, 300);
        return rect(100 + parseFloat(this.style.left) * 0.5, 50 + parseFloat(this.style.top) * 0.5);
      }
      if (this.getAttribute('role') === 'none' && this.querySelector(':scope > button[data-row="with"]')) {
        return rect(130, 330, 120, 20);
      }
      return original.call(this);
    });
    const widthSpy = vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(200);
    const heightSpy = vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(150);
    try {
      contextmenu(fixture.nativeElement.querySelector('#area-text')!, 20, 20);
      await settle(fixture);
      row(fixture, 'with')!.dispatchEvent(pointerEvent('pointerenter', { pointerType: 'mouse' }));
      await settle(fixture);
      const box = Array.from<HTMLElement>(fixture.nativeElement.querySelectorAll('[role="menu"]')).find(
        (element) => element.querySelector('[data-row="code"]') !== null && element.querySelector('[data-row="open"]') === null
      );
      expect(box).toBeTruthy();
      // Layout row: left 60, top 560, width 240, height 40. Beside right at 60 + 240 + 8 = 308;
      // top clamped inside the 600px tall containing block: 600 - 150 - 4 = 446.
      expect(parseFloat(box!.style.left)).toBe(308);
      expect(parseFloat(box!.style.top)).toBe(446);
    } finally {
      spy.mockRestore();
      widthSpy.mockRestore();
      heightSpy.mockRestore();
    }
  });

  it('opens its first box beside an anchor, without the focus, and closes on the keys and outside', async () => {
    const fixture = await createHost();
    const host = fixture.componentInstance;
    const anchor = document.createElement('div');
    const trigger = anchor.appendChild(document.createElement('button'));
    document.body.appendChild(anchor);
    try {
      trigger.focus();
      host.anchor.set(anchor);
      host.beside.set(true);
      host.placement.set('top');
      host.open.set(true);
      await settle(fixture);
      const box: HTMLElement = fixture.nativeElement.querySelector('[role="menu"]');
      expect(box.getAttribute('popover')).toBe('manual');
      expect(fixture.nativeElement.querySelector('ngx-decaf-dropdown')).toBeNull();
      expect(box.classList.contains('bottom-full')).toBe(false);
      expect(box.classList.contains('top-full')).toBe(false);
      expect(document.activeElement).toBe(trigger);

      box.dispatchEvent(new Event('pointerdown', { bubbles: true }));
      trigger.dispatchEvent(new Event('pointerdown', { bubbles: true }));
      expect(host.events).toEqual([]);
      row(fixture, 'open')!.focus();
      await keydown(row(fixture, 'open')!, { key: 'ArrowLeft' });
      await settle(fixture);
      expect(host.events).toEqual(['close']);
      expect(document.activeElement).toBe(trigger);
      host.open.set(true);
      await settle(fixture);
      document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }));
      expect(host.events).toEqual(['close', 'close']);
      anchor.remove();
    } finally {
      anchor.remove();
    }
  });

  it('returns context menu points from a mouse event and from the menu keys', () => {
    expect(contextMenuPoint(new MouseEvent('contextmenu', { clientX: 3, clientY: 4 }))).toEqual({ x: 3, y: 4 });
    expect(contextMenuPoint(new KeyboardEvent('keydown', { key: 'a' }))).toBeNull();
    const target = document.createElement('span');
    document.body.appendChild(target);
    const rect = vi.spyOn(target, 'getBoundingClientRect').mockReturnValue({
      left: 10,
      top: 20,
      bottom: 44,
      right: 60,
      width: 50,
      height: 24,
      x: 10,
      y: 20,
      toJSON: () => ({}),
    } as DOMRect);
    try {
      const event = new KeyboardEvent('keydown', { key: 'F10', shiftKey: true });
      Object.defineProperty(event, 'target', { value: target });
      expect(contextMenuPoint(event)).toEqual({ x: 18, y: 44 });
      expect(rect).toHaveBeenCalled();
    } finally {
      target.remove();
    }
  });

  it('leaves no timer behind when destroyed while open', async () => {
    const fixture = await createHost();
    contextmenu(fixture.nativeElement.querySelector('#area-text')!, 20, 20);
    await settle(fixture);
    row(fixture, 'with')!.dispatchEvent(pointerEvent('pointerenter', { pointerType: 'mouse' }));
    await settle(fixture);
    row(fixture, 'open')!.dispatchEvent(pointerEvent('pointerenter', { pointerType: 'mouse' }));
    const area = fixture.nativeElement.querySelector('#area-text') as HTMLElement;
    area.dispatchEvent(pointerEvent('pointerdown', { pointerType: 'touch', clientX: 10, clientY: 10 }));
    vi.useFakeTimers();
    fixture.destroy();
    fixture.nativeElement.remove();
    fixtures.length = 0;
    expect(vi.getTimerCount()).toBe(0);
    vi.advanceTimersByTime(1000);
    expect(vi.getTimerCount()).toBe(0);
    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }));
  });

  it('keeps two menus on the page independent', async () => {
    const fixture = await mount(TwoMenusHost);
    contextmenu(fixture.nativeElement.querySelector('#first-text')!, 20, 20);
    await settle(fixture);
    expect(row(fixture, 'item')).not.toBeNull();
    const second = contextmenu(fixture.nativeElement.querySelector('#second-text')!, 30, 30);
    expect(second.defaultPrevented).toBe(true);
    await settle(fixture);
    expect(fixture.nativeElement.querySelectorAll('[data-row="item"]').length).toBe(2);
    const focused = document.activeElement as HTMLElement;
    await keydown(focused, { key: 'Escape' });
    await settle(fixture);
    expect(fixture.nativeElement.querySelectorAll('[data-row="item"]').length).toBe(1);
  });

  it('renders every theme slot and applies the theme override', async () => {
    const fixture = TestBed.createComponent(DcfContextMenuComponent);
    fixtures.push(fixture as ComponentFixture<unknown>);
    document.body.appendChild(fixture.nativeElement);
    fixture.componentRef.setInput('items', [
      ...contextItems,
      { id: 'image', label: 'Image', literal: true, icon: '/assets/icons/search.svg' },
      { id: 'with-action', label: 'Row', literal: true, action: { icon: 'pin', label: 'ctx.label' } },
    ]);
    fixture.componentRef.setInput('searchable', true);
    fixture.componentRef.setInput('open', true);
    fixture.componentRef.setInput('point', { x: 20, y: 20 });
    fixture.detectChanges();
    await settle(fixture);

    const elementWithClasses = (classes: string): HTMLElement | null => {
      const tokens = classes.split(/\s+/).filter(Boolean);
      return (
        Array.from<HTMLElement>(fixture.nativeElement.querySelectorAll('*')).find((element) =>
          tokens.every((token) => element.classList.contains(token))
        ) ?? null
      );
    };
    const expectSlotRendered = (classes: string): void => {
      expect(elementWithClasses(classes), `slot not rendered: "${classes}"`).toBeTruthy();
    };
    expectSlotRendered(contextMenuTheme.mark);
    expectSlotRendered(contextMenuTheme.panel);
    expectSlotRendered(contextMenuTheme.row);
    expectSlotRendered(contextMenuTheme.item);
    expectSlotRendered(contextMenuTheme.text);
    expectSlotRendered(contextMenuTheme.danger);
    expectSlotRendered(contextMenuTheme.idle);
    expectSlotRendered(contextMenuTheme.active);
    expectSlotRendered(contextMenuTheme.icon);
    expectSlotRendered(contextMenuTheme.image);
    expectSlotRendered(contextMenuTheme.label);
    expectSlotRendered(contextMenuTheme.trail);
    expectSlotRendered(contextMenuTheme.key);
    expectSlotRendered(contextMenuTheme.action);
    expectSlotRendered(contextMenuTheme.actionSpace);
    expectSlotRendered(contextMenuTheme.divider);
    expectSlotRendered(contextMenuTheme.searchWrap);
    expectSlotRendered(contextMenuTheme.searchGlyph);
    expectSlotRendered(contextMenuTheme.search);
    expectSlotRendered(contextMenuTheme.list);

    const field = fixture.nativeElement.querySelector('input[role="combobox"]') as HTMLInputElement;
    field.value = 'zzz';
    field.dispatchEvent(new Event('input'));
    await settle(fixture);
    expectSlotRendered(contextMenuTheme.empty);

    fixture.componentRef.setInput('searchable', false);
    fixture.componentRef.setInput('beside', true);
    const anchor = document.createElement('div');
    document.body.appendChild(anchor);
    try {
      fixture.componentRef.setInput('anchor', anchor);
      fixture.detectChanges();
      await settle(fixture);
      expectSlotRendered(contextMenuTheme.submenu);
      expectSlotRendered(contextMenuTheme.side);
      fixture.componentRef.setInput('beside', false);
      fixture.componentRef.setInput('point', null);
      fixture.componentRef.setInput('anchor', anchor);
      fixture.componentRef.setInput('placement', 'top');
      fixture.detectChanges();
      await settle(fixture);
      expectSlotRendered(contextMenuTheme.panelTop);
      expectThemeOverrideRendered(fixture);
    } finally {
      anchor.remove();
    }
  });

  it('registers through @Dynamic and exports through the public API barrel', () => {
    expect(NgxRenderingEngine.components('ngx-decaf-context-menu').constructor).toBe(DcfContextMenuComponent);
    expect(PublicApi.DcfContextMenuComponent).toBe(DcfContextMenuComponent);
  });

  it('has no serious axe violation in light or dark, default or searchable', async () => {
    const fixture = await createHost();
    const host = fixture.componentInstance;
    host.items.set([
      ...contextItems,
      { id: 'image', label: 'Image', literal: true, icon: '/assets/icons/search.svg' },
      { id: 'with-action', label: 'Row', literal: true, action: { icon: 'pin', label: 'ctx.label' } },
      { id: 'switch', label: 'Switch', literal: true, action: { icon: 'pin', label: 'ctx.label', pressed: true } },
    ]);
    contextmenu(fixture.nativeElement.querySelector('#area-text')!, 20, 20);
    await settle(fixture);
    await expectNoAxeViolations(fixture.nativeElement);
    TestBed.inject(NgxMediaService).setColorScheme(WindowColorSchemes.dark);
    await settle(fixture);
    await expectNoAxeViolations(fixture.nativeElement);

    const searchable = await createHost();
    searchable.componentInstance.searchable.set(true);
    searchable.componentInstance.items.set([
      { id: 'one', label: 'ctx.one', checked: true, action: { icon: 'pin', label: 'ctx.label', pressed: false } },
      { id: 'two', label: 'ctx.two', radio: true, checked: false, separatorBefore: true },
    ]);
    searchable.detectChanges();
    contextmenu(searchable.nativeElement.querySelector('#area-text')!, 20, 20);
    await settle(searchable);
    await expectNoAxeViolations(searchable.nativeElement);
    TestBed.inject(NgxMediaService).setColorScheme(WindowColorSchemes.dark);
    await settle(searchable);
    await expectNoAxeViolations(searchable.nativeElement);
  });
});
