import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { DcfDropdownComponent } from './dropdown.component';
import { DcfDropdownItemComponent } from './item/dropdown-item.component';
import { Component, signal } from '@angular/core';

@Component({
  standalone: true,
  imports: [DcfDropdownComponent, DcfDropdownItemComponent],
  template: `
    <button id="menu-trigger" class="dropdown-toggle" type="button" (click)="open.set(true)">Open</button>
    <ngx-decaf-dropdown
      [isOpen]="open()"
      ariaLabel="Actions"
      [ariaLabelledBy]="labelledBy()"
      (closeEvent)="open.set(false)"
    >
      <ngx-decaf-dropdown-item [disabled]="disableAll()" (clickEvent)="clicked()">First</ngx-decaf-dropdown-item>
      <ngx-decaf-dropdown-item [disabled]="true">Disabled</ngx-decaf-dropdown-item>
      <ngx-decaf-dropdown-item [disabled]="disableAll()">Last</ngx-decaf-dropdown-item>
    </ngx-decaf-dropdown>
    <button id="second-trigger" class="dropdown-toggle" type="button" (click)="secondOpen.set(true)">Second</button>
    <ngx-decaf-dropdown [isOpen]="secondOpen()" (closeEvent)="secondOpen.set(false)"></ngx-decaf-dropdown>
    <span id="actions-label">Actions</span>
    <button id="after-menu" type="button">After</button>
  `,
})
class DropdownHarnessComponent {
  readonly open = signal(false);
  readonly secondOpen = signal(false);
  readonly disableAll = signal(false);
  readonly labelledBy = signal<string | undefined>(undefined);
  readonly clicked = vi.fn();
}

@Component({
  standalone: true,
  imports: [DcfDropdownComponent],
  template: `
    <div>
      <button id="overlay-menu-trigger" class="dropdown-toggle" type="button" (click)="open.set(true)">Open</button>
      <button id="overlay-other-trigger" class="dropdown-toggle" type="button">Other</button>
    </div>
    <div>
      <ngx-decaf-dropdown [isOpen]="open()" (closeEvent)="open.set(false)"></ngx-decaf-dropdown>
    </div>
    <button id="overlay-outside" type="button">Outside</button>
  `,
})
class DropdownOverlayHarnessComponent {
  readonly open = signal(false);
}

@Component({
  standalone: true,
  imports: [DcfDropdownComponent, DcfDropdownItemComponent],
  template: `
    <button id="controls-trigger" type="button" aria-controls="positions-menu" (click)="open.set(true)">Open</button>
    <ngx-decaf-dropdown id="positions-menu" [isOpen]="open()" ariaLabel="Position" (closeEvent)="open.set(false)">
      <ngx-decaf-dropdown-item [checked]="true" ariaLabel="Top left (current)" (clickEvent)="clicked('top-left')"
        >Top left</ngx-decaf-dropdown-item
      >
      <ngx-decaf-dropdown-item [checked]="false" ariaLabel="Top right" (clickEvent)="clicked('top-right')"
        >Top right</ngx-decaf-dropdown-item
      >
    </ngx-decaf-dropdown>
    <button id="other-controls-trigger" type="button" aria-controls="other-menu">Other</button>
    <button id="outside-button" type="button">Outside</button>
  `,
})
class DropdownAriaControlsHarnessComponent {
  readonly open = signal(false);
  readonly clicked = vi.fn();
}

describe('DcfDropdownComponent', () => {
  let fixture: ComponentFixture<DcfDropdownComponent>;
  let component: DcfDropdownComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DcfDropdownComponent],
      providers: [provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(DcfDropdownComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should not render dropdown when isOpen is false', () => {
    const div = fixture.nativeElement.querySelector('div');
    expect(div).toBeNull();
  });

  it('should render dropdown when isOpen is true', () => {
    fixture.componentRef.setInput('isOpen', true);
    fixture.detectChanges();
    const div = fixture.nativeElement.querySelector('div');
    expect(div).toBeTruthy();
  });

  it('should apply className to dropdown', () => {
    fixture.componentRef.setInput('isOpen', true);
    fixture.componentRef.setInput('className', 'extra-class');
    fixture.detectChanges();
    const div = fixture.nativeElement.querySelector('div');
    expect(div.className).toContain('extra-class');
  });

  it('exposes the id input on the menu panel and omits it by default', () => {
    fixture.componentRef.setInput('isOpen', true);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="menu"]').hasAttribute('id')).toBe(false);

    fixture.componentRef.setInput('id', 'actions-menu');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="menu"]').getAttribute('id')).toBe('actions-menu');

    fixture.componentRef.setInput('isOpen', false);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[id="actions-menu"]')).toBeNull();
  });

  describe('menu semantics and keyboard (C33/A16)', () => {
    it('dropdown semantics and escape: panel is a menu, items are menuitems, Escape emits closeEvent', async () => {
      const closeEvents: void[] = [];
      fixture.componentRef.setInput('isOpen', true);
      fixture.componentInstance.closeEvent.subscribe(() => closeEvents.push(undefined));
      await fixture.whenStable();
      fixture.detectChanges();

      const panel = fixture.nativeElement.querySelector('[role="menu"]');
      expect(panel).toBeTruthy();
      for (const item of fixture.nativeElement.querySelectorAll('[role="menuitem"] button')) {
        expect(item).toBeTruthy();
      }

      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      expect(closeEvents.length).toBe(1);
      // The parent closes the panel by flipping the input; a second Escape while closed
      // must not emit again.
      fixture.componentRef.setInput('isOpen', false);
      await fixture.whenStable();
      fixture.detectChanges();
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      expect(closeEvents.length).toBe(1);
    });
  });
});

describe('DcfDropdownComponent', () => {
  let fixture: ComponentFixture<DropdownHarnessComponent>;
  let trigger: HTMLButtonElement;
  let items: HTMLButtonElement[];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DropdownHarnessComponent],
      providers: [provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(DropdownHarnessComponent);
    fixture.detectChanges();
    trigger = fixture.nativeElement.querySelector('#menu-trigger');
  });

  async function openMenu(): Promise<void> {
    trigger.focus();
    trigger.click();
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    items = Array.from(fixture.nativeElement.querySelectorAll('[role="menuitem"]'));
  }

  describe('accessibility', () => {
    it('renders each item with role menuitem inside the role menu container', async () => {
      await openMenu();
      expect(fixture.nativeElement.querySelectorAll('[role="menu"] [role="menuitem"]').length).toBe(3);
    });

    it('applies the ariaLabel or ariaLabelledBy input to the menu', async () => {
      await openMenu();
      const menu = fixture.nativeElement.querySelector('[role="menu"]');
      expect(menu.getAttribute('aria-label')).toBe('Actions');
      expect(menu.getAttribute('aria-labelledby')).toBeNull();
    });

    it('forwards ariaLabelledBy to the menu', async () => {
      fixture.componentInstance.labelledBy.set('actions-label');
      await openMenu();
      expect(fixture.nativeElement.querySelector('[role="menu"]').getAttribute('aria-labelledby')).toBe(
        'actions-label'
      );
    });
  });

  it('opens on isOpen, closes on choice and emits the item click', async () => {
    await openMenu();
    expect(fixture.nativeElement.querySelector('[role="menu"]')).toBeTruthy();
    items[0].click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="menu"]')).toBeNull();
    expect(fixture.componentInstance.clicked).toHaveBeenCalledTimes(1);
  });

  it('keeps the existing open, close and item click behaviour', async () => {
    await openMenu();
    expect(fixture.nativeElement.querySelector('[role="menu"]')).toBeTruthy();
    fixture.nativeElement.querySelector('#after-menu').dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="menu"]')).toBeNull();

    await openMenu();
    items[0].click();
    fixture.detectChanges();
    expect(fixture.componentInstance.clicked).toHaveBeenCalledTimes(1);
    expect(fixture.nativeElement.querySelector('[role="menu"]')).toBeNull();
  });

  describe('keyboard', () => {
    it('focuses the menu container when every item is disabled', async () => {
      fixture.componentInstance.disableAll.set(true);
      await openMenu();
      expect(document.activeElement).toBe(fixture.nativeElement.querySelector('[role="menu"]'));
    });

    it('focuses the first enabled item when the menu opens', async () => {
      await openMenu();
      expect(document.activeElement).toBe(items[0]);
    });

    it('moves focus with ArrowDown, ArrowUp, Home and End, wrapping and skipping disabled items', async () => {
      await openMenu();
      items[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
      expect(document.activeElement).toBe(items[2]);
      items[2].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
      expect(document.activeElement).toBe(items[0]);
      items[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }));
      expect(document.activeElement).toBe(items[2]);
      items[2].dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
      expect(document.activeElement).toBe(items[0]);
      items[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }));
      expect(document.activeElement).toBe(items[2]);
    });

    it('moves to the last item with ArrowUp and the first with ArrowDown when the container has focus', async () => {
      await openMenu();
      const menu = fixture.nativeElement.querySelector('[role="menu"]') as HTMLDivElement;
      menu.focus();
      menu.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }));
      expect(document.activeElement).toBe(items[2]);
      menu.focus();
      menu.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
      expect(document.activeElement).toBe(items[0]);
    });

    it('keeps a roving tabindex with only the focused item at tabindex 0', async () => {
      await openMenu();
      expect(items.map((item) => item.getAttribute('tabindex'))).toEqual(['0', '-1', '-1']);
      items[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
      expect(items.map((item) => item.getAttribute('tabindex'))).toEqual(['-1', '-1', '0']);
    });
  });

  describe('closing', () => {
    it('closes the open menu when another dropdown trigger is pressed and keeps its own toggle exempt', async () => {
      await openMenu();
      const otherToggle = fixture.nativeElement.querySelector('#second-trigger') as HTMLButtonElement;
      otherToggle.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelectorAll('[role="menu"]')).toHaveLength(0);

      otherToggle.focus();
      otherToggle.click();
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelectorAll('[role="menu"]')).toHaveLength(1);
      otherToggle.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelectorAll('[role="menu"]')).toHaveLength(1);

      trigger.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelectorAll('[role="menu"]')).toHaveLength(0);
    });

    it('closes on an outside mousedown when the toggle is not the previous sibling', async () => {
      const overlayFixture = TestBed.createComponent(DropdownOverlayHarnessComponent);
      overlayFixture.detectChanges();
      const ownToggle = overlayFixture.nativeElement.querySelector('#overlay-menu-trigger') as HTMLButtonElement;
      ownToggle.focus();
      ownToggle.click();
      overlayFixture.detectChanges();
      await overlayFixture.whenStable();
      overlayFixture.detectChanges();

      overlayFixture.nativeElement
        .querySelector('#overlay-outside')
        .dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
      overlayFixture.detectChanges();

      expect(overlayFixture.nativeElement.querySelector('[role="menu"]')).toBeNull();
      overlayFixture.destroy();
    });

    it('keeps its own toggle exempt and closes on another toggle when the host is elsewhere', async () => {
      const overlayFixture = TestBed.createComponent(DropdownOverlayHarnessComponent);
      overlayFixture.detectChanges();
      const ownToggle = overlayFixture.nativeElement.querySelector('#overlay-menu-trigger') as HTMLButtonElement;
      ownToggle.focus();
      ownToggle.click();
      overlayFixture.detectChanges();
      await overlayFixture.whenStable();
      overlayFixture.detectChanges();

      ownToggle.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
      overlayFixture.detectChanges();
      expect(overlayFixture.nativeElement.querySelector('[role="menu"]')).toBeTruthy();

      overlayFixture.nativeElement
        .querySelector('#overlay-other-trigger')
        .dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
      overlayFixture.detectChanges();

      expect(overlayFixture.nativeElement.querySelector('[role="menu"]')).toBeNull();
      overlayFixture.destroy();
    });

    it('returns focus to the trigger after a choice, Escape or outside click', async () => {
      await openMenu();
      items[0].click();
      fixture.detectChanges();
      expect(document.activeElement).toBe(trigger);

      trigger.click();
      fixture.detectChanges();
      await fixture.whenStable();
      fixture.detectChanges();
      items = Array.from(fixture.nativeElement.querySelectorAll('[role="menuitem"]'));
      items[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      fixture.detectChanges();
      expect(document.activeElement).toBe(trigger);

      trigger.click();
      fixture.detectChanges();
      await fixture.whenStable();
      fixture.detectChanges();
      fixture.nativeElement.querySelector('#after-menu').dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
      fixture.detectChanges();
      expect(document.activeElement).toBe(trigger);
    });

    it('closes on Tab and lets focus move on', async () => {
      await openMenu();
      const tab = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true });
      items[0].dispatchEvent(tab);
      fixture.detectChanges();
      expect(tab.defaultPrevented).toBe(false);
      expect(fixture.nativeElement.querySelector('[role="menu"]')).toBeNull();
      const next = fixture.nativeElement.querySelector('#after-menu') as HTMLButtonElement;
      next.focus();
      expect(document.activeElement).toBe(next);
    });
  });
});

describe('DcfDropdownComponent aria-controls and radio items', () => {
  let fixture: ComponentFixture<DropdownAriaControlsHarnessComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DropdownAriaControlsHarnessComponent],
      providers: [provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(DropdownAriaControlsHarnessComponent);
    fixture.detectChanges();
  });

  async function openMenu(): Promise<void> {
    const trigger = fixture.nativeElement.querySelector('#controls-trigger') as HTMLButtonElement;
    trigger.focus();
    trigger.click();
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }

  it('exposes the panel id so a trigger can reference it with aria-controls', async () => {
    await openMenu();
    const trigger = fixture.nativeElement.querySelector('#controls-trigger') as HTMLButtonElement;
    const panel = fixture.nativeElement.querySelector('[role="menu"]') as HTMLElement;
    expect(panel.getAttribute('id')).toBe('positions-menu');
    expect(trigger.getAttribute('aria-controls')).toBe('positions-menu');
    expect(fixture.nativeElement.querySelector('[id="positions-menu"]')).toBe(panel);
  });

  it('renders checked items as menuitemradio with aria-checked and aria-label', async () => {
    await openMenu();
    const panel = fixture.nativeElement.querySelector('[role="menu"]') as HTMLElement;
    const items = Array.from(panel.querySelectorAll<HTMLButtonElement>('[role="menuitemradio"]'));
    expect(items).toHaveLength(2);
    expect(items[0].getAttribute('aria-checked')).toBe('true');
    expect(items[0].getAttribute('aria-label')).toBe('Top left (current)');
    expect(items[1].getAttribute('aria-checked')).toBe('false');
    expect(items[1].getAttribute('aria-label')).toBe('Top right');
    expect(panel.querySelector('[role="menuitem"]')).toBeNull();
  });

  it('keeps the menu open on the aria-controls trigger and closes on another trigger', async () => {
    await openMenu();
    const trigger = fixture.nativeElement.querySelector('#controls-trigger') as HTMLButtonElement;
    trigger.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="menu"]')).toBeTruthy();

    const other = fixture.nativeElement.querySelector('#other-controls-trigger') as HTMLButtonElement;
    other.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="menu"]')).toBeNull();
  });

  it('navigates radio items with the keyboard, closes on choice and returns focus', async () => {
    await openMenu();
    const trigger = fixture.nativeElement.querySelector('#controls-trigger') as HTMLButtonElement;
    const items = Array.from(fixture.nativeElement.querySelectorAll('[role="menuitemradio"]')) as HTMLButtonElement[];
    expect(document.activeElement).toBe(items[0]);
    items[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    expect(document.activeElement).toBe(items[1]);
    items[1].click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="menu"]')).toBeNull();
    expect(fixture.componentInstance.clicked).toHaveBeenCalledWith('top-right');
    expect(document.activeElement).toBe(trigger);
  });
});

describe('DcfDropdownItemComponent', () => {
  let fixture: ComponentFixture<DcfDropdownItemComponent>;
  let component: DcfDropdownItemComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DcfDropdownItemComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(DcfDropdownItemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render a button', () => {
    const btn = fixture.nativeElement.querySelector('button');
    expect(btn).toBeTruthy();
  });

  it('should emit clickEvent on click', () => {
    const spy = vitest.fn();
    component.clickEvent.subscribe(spy);
    fixture.nativeElement.querySelector('button').click();
    expect(spy).toHaveBeenCalled();
  });

  it('should apply className to button', () => {
    fixture.componentRef.setInput('className', 'my-class');
    fixture.detectChanges();
    const btn = fixture.nativeElement.querySelector('button');
    expect(btn.className).toContain('my-class');
  });

  it('renders ariaLabel as aria-label on the item button and omits it when unset', () => {
    const btn = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    expect(btn.hasAttribute('aria-label')).toBe(false);
    fixture.componentRef.setInput('ariaLabel', 'Top left');
    fixture.detectChanges();
    expect(btn.getAttribute('aria-label')).toBe('Top left');
  });

  it('keeps a plain menuitem role without aria-checked when checked is unset', () => {
    const btn = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    expect(btn.getAttribute('role')).toBe('menuitem');
    expect(btn.hasAttribute('aria-checked')).toBe(false);
  });

  it('exposes menuitemradio and aria-checked when checked is set', () => {
    fixture.componentRef.setInput('checked', true);
    fixture.detectChanges();
    const btn = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    expect(btn.getAttribute('role')).toBe('menuitemradio');
    expect(btn.getAttribute('aria-checked')).toBe('true');

    fixture.componentRef.setInput('checked', false);
    fixture.detectChanges();
    expect(btn.getAttribute('role')).toBe('menuitemradio');
    expect(btn.getAttribute('aria-checked')).toBe('false');
  });

  it('DcfDropdownComponent theme input overrides every theme slot one level deep', () => {
    const read = (): Record<string, unknown> =>
      (component as unknown as { resolvedTheme: () => Record<string, unknown> }).resolvedTheme();
    expect(typeof (component as unknown as { theme: unknown }).theme).toBe('function');
    const defaults = read();
    const leaves: string[][] = [];
    const walk = (value: unknown, path: string[]): void => {
      if (typeof value === 'string') {
        leaves.push(path);
        return;
      }
      if (value && typeof value === 'object' && !Array.isArray(value)) {
        for (const [key, child] of Object.entries(value)) walk(child, [...path, key]);
      }
    };
    walk(defaults, []);
    expect(leaves.length).toBeGreaterThan(0);
    const valueAt = (source: unknown, path: string[]): unknown =>
      path.reduce<unknown>((acc, key) => (acc as Record<string, unknown>)[key], source);
    for (const path of leaves) {
      const override: Record<string, unknown> = {};
      let cursor = override;
      path.forEach((key, index) => {
        if (index === path.length - 1) {
          cursor[key] = 'theme-probe-slot';
        } else {
          cursor[key] = {};
          cursor = cursor[key] as Record<string, unknown>;
        }
      });
      fixture.componentRef.setInput('theme', override);
      fixture.detectChanges();
      expect(valueAt(read(), path), path.join('.')).toBe('theme-probe-slot');
      for (const other of leaves.filter((p) => p.join('.') !== path.join('.') && !(path.length > 2 && p.slice(0, 2).join('.') === path.slice(0, 2).join('.')))) {
        expect(valueAt(read(), other), `sibling ${other.join('.')}`).toBe(valueAt(defaults, other));
      }
    }
    fixture.componentRef.setInput('theme', undefined);
    fixture.detectChanges();
    expect(read()).toEqual(defaults);
  });
})
