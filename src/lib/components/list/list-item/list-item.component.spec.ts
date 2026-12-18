import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter, Router } from '@angular/router';
import { OperationKeys } from '@decaf-ts/db-decorators';
import type { CrudOperations } from '@decaf-ts/db-decorators';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NgxRenderingEngine } from '../../../engine/NgxRenderingEngine';
import libEn from '../../../i18n/data/en.json';
import type { IListItemCustomEvent } from '../../../shared/interfaces';
import { DcfListItemComponent } from './list-item.component';
import { Component } from '@angular/core';

/**
 * @description Host wrapper projecting custom content into a list item without positions.
 * @summary Standalone test host: the projected marker span is the row content, no item/title
 * inputs are set, so the item renders the projection bare (no `ion-item` chrome).
 */
@Component({
  selector: 'test-projected-host',
  template: `
    <ngx-decaf-list-item>
      <span class="projected-marker">Projected row content</span>
    </ngx-decaf-list-item>
  `,
  imports: [DcfListItemComponent],
  standalone: true,
})
class ProjectedHostComponent {}

@Component({
  selector: 'test-titled-projected-host',
  template: `
    <ng-template #t>
      <span class="projected-marker">Projected row content</span>
    </ng-template>
    <ngx-decaf-list-item title="Field label" [content]="t" />
  `,
  imports: [DcfListItemComponent],
  standalone: true,
})
class TitledProjectedHostComponent {}

@Component({
  template: `
    <ngx-decaf-list-item [item]="{ uid: 1, title: 'One' }" [operations]="operations" />
    <ngx-decaf-list-item [item]="{ uid: 2, title: 'Two' }" [operations]="operations" />
    <ngx-decaf-list-item [item]="{ uid: 3, title: 'Three' }" [operations]="operations" />
  `,
  imports: [DcfListItemComponent],
})
class ThreeItemsHostComponent {
  readonly operations: CrudOperations[] = [OperationKeys.UPDATE];
}

describe('DcfListItemComponent', () => {
  let fixture: ComponentFixture<DcfListItemComponent>;
  let component: DcfListItemComponent;

  /**
   * @description Creates the item fixture with the given inputs rendered.
   * @param {Record<string, unknown>} inputs - Inputs applied through `setInput`.
   * @return {Promise<void>} Resolves after the first change detection.
   */
  async function renderItem(inputs: Record<string, unknown>): Promise<void> {
    fixture = TestBed.createComponent(DcfListItemComponent);
    component = fixture.componentInstance;
    for (const [key, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(key, value);
    }
    fixture.detectChanges();
    await fixture.whenStable();
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DcfListItemComponent, TranslateModule.forRoot()],
      providers: [provideRouter([])],
    }).compileComponents();
    const translate = TestBed.inject(TranslateService);
    translate.setTranslation('en', libEn, true);
    translate.use('en');
  });

  it('renders three action wrappers without duplicate ids', async () => {
    const host = TestBed.createComponent(ThreeItemsHostComponent);
    host.detectChanges();
    await host.whenStable();
    const root = host.nativeElement as HTMLElement;
    const ids = Array.from(root.querySelectorAll('[id]'), (element) => element.id);
    expect(ids.length).toBe(new Set(ids).size);
    expect(root.querySelectorAll('.dcf-actions').length).toBe(3);
    expect(root.querySelector('#dcf-actions')).toBeNull();
  });

  it('registers under the ngx-decaf-list-item selector in the rendering engine', () => {
    const entry = NgxRenderingEngine.components('ngx-decaf-list-item');
    expect(entry).toBeDefined();
    expect(entry.constructor).toBe(DcfListItemComponent);
  });

  it('renders the mapped entry positions', async () => {
    await renderItem({
      item: {
        uid: 7,
        title: 'First item',
        description: 'A description',
        info: 'info-value',
        subinfo: 'sub-info-value',
      },
      pk: 'id',
    });

    const native = fixture.nativeElement as HTMLElement;
    expect(native.textContent).toContain('First item');
    expect(native.textContent).toContain('A description');
    expect(native.textContent).toContain('info-value');
    expect(native.textContent).toContain('sub-info-value');
    expect(component.resolvedUid()).toBe(7);
  });

  it('LRM-C15: renders a parser result stored in the slot for an object mapper entry', async () => {
    await renderItem({
      item: { title: 'Row title', info: 'formatted date' },
      mapper: { info: { property: 'createdAt', valueParserFn: (): string => 'formatted date' } },
      pk: 'id',
    });

    expect((fixture.nativeElement as HTMLElement).textContent).toContain('formatted date');
  });

  it('formats Date values for the current language and re-renders on a language switch', async () => {
    const day = new Date(2026, 11, 4);
    await renderItem({
      model: { createdAt: day, name: '2026-12-04', count: 1796 },
      mapper: { info: 'createdAt', title: 'name', description: 'count' },
      item: { subinfo: day },
      pk: 'id',
    });
    const text = (): string => (fixture.nativeElement as HTMLElement).textContent ?? '';

    expect(component['resolved']()).toMatchObject({
      info: '12/04/2026',
      subinfo: '12/04/2026',
      title: '2026-12-04',
      description: '1796',
    });
    expect(text()).toContain('12/04/2026');

    TestBed.inject(TranslateService).use('pt');

    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(text()).toContain('04/12/2026');
    });
    expect(text()).not.toContain('12/04/2026');
    expect(component['resolved']()).toMatchObject({
      info: '04/12/2026',
      subinfo: '04/12/2026',
      title: '2026-12-04',
      description: '1796',
    });
  });

  it('derives positions from the mapper input over the model', async () => {
    await renderItem({
      model: { value: '54154144219178', text: 'Option label' },
      mapper: { title: 'text', uid: 'value' },
      item: { value: '54154144219178', text: 'Option label' },
      pk: 'value',
    });

    expect(component['resolved']().title).toBe('Option label');
    expect(component.resolvedUid()).toBe('54154144219178');
  });

  it('falls back to a mapper nested in the mapped entry when the mapper input is empty', async () => {
    await renderItem({
      model: { value: 'v1', text: 'Nested mapper option' },
      mapper: {},
      item: { value: 'v1', text: 'Nested mapper option', mapper: { title: 'text', uid: 'value' } },
      pk: 'value',
    });

    expect(component['resolved']().title).toBe('Nested mapper option');
    expect(component.resolvedUid()).toBe('v1');
  });

  it('prefers explicit title inputs over the mapper', async () => {
    await renderItem({
      model: { value: 'v1', text: 'Mapped label' },
      mapper: { title: 'text' },
      item: { value: 'v1', text: 'Mapped label' },
      title: 'Explicit title',
      pk: 'value',
    });

    expect(component['resolved']().title).toBe('Explicit title');
  });

  it('renders the parsed option with its description when set', async () => {
    await renderItem({
      option: { title: 'Option title', description: 'Option description' },
      model: { value: 'opt-1' },
      pk: 'id',
    });

    const native = fixture.nativeElement as HTMLElement;
    expect(native.textContent).toContain('Option title');
    expect(native.textContent).toContain('Option description');
    expect(component.resolvedUid()).toBe('opt-1');
  });

  it('emits a read action with the item uid on click and broadcasts the window event', async () => {
    await renderItem({
      item: { uid: 7, title: 'Clickable' },
      pk: 'id',
      operations: [OperationKeys.READ],
    });

    const emitted: IListItemCustomEvent[] = [];
    component.clickEvent.subscribe((event) => emitted.push(event));
    const broadcast = vi.fn();
    window.addEventListener('ListItemClickEvent', broadcast);

    const item = fixture.debugElement.query(By.css('ion-item'));
    item.triggerEventHandler('click', new Event('click'));
    await fixture.whenStable();

    window.removeEventListener('ListItemClickEvent', broadcast);
    expect(emitted.length).toBe(1);
    expect(emitted[0].action).toBe(OperationKeys.READ);
    expect(emitted[0].data).toBe(7);
    expect(emitted[0].pk).toBe('id');
    expect(emitted[0].name).toBe('ClickEvent');
    expect(broadcast).toHaveBeenCalled();
  });

  it('does not open a row when READ is not an allowed operation', async () => {
    await renderItem({
      item: { uid: 7, title: 'Create only' },
      pk: 'id',
      operations: [OperationKeys.CREATE],
    });

    const emitted: unknown[] = [];
    component.clickEvent.subscribe((event) => emitted.push(event));
    const item = fixture.debugElement.query(By.css('ion-item'));
    expect(item.nativeElement.button).toBe(false);
    item.triggerEventHandler('click', new Event('click'));
    await fixture.whenStable();

    expect(emitted).toHaveLength(0);
  });

  it('navigates instead of emitting when a route is configured', async () => {
    await renderItem({
      item: { uid: 7, title: 'Navigating' },
      pk: 'id',
      operations: [OperationKeys.READ],
      route: 'product',
    });

    const router = TestBed.inject(Router);
    const navigate = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
    const emitted: unknown[] = [];
    component.clickEvent.subscribe((event) => emitted.push(event));

    const item = fixture.debugElement.query(By.css('ion-item'));
    item.triggerEventHandler('click', new Event('click'));
    await fixture.whenStable();

    expect(navigate).toHaveBeenCalledWith('/product/read/7');
    expect(emitted.length).toBe(0);
  });

  it('always emits for modal children even with a route', async () => {
    await renderItem({
      item: { uid: 7, title: 'Modal child' },
      pk: 'id',
      operations: [OperationKeys.READ],
      route: 'product',
      isModalChild: true,
    });

    const router = TestBed.inject(Router);
    const navigate = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
    const emitted: IListItemCustomEvent[] = [];
    component.clickEvent.subscribe((event) => emitted.push(event));

    const item = fixture.debugElement.query(By.css('ion-item'));
    item.triggerEventHandler('click', new Event('click'));
    await fixture.whenStable();

    expect(navigate).not.toHaveBeenCalled();
    expect(emitted.length).toBe(1);
  });

  it('renders inline update and delete actions for mutable operations', async () => {
    await renderItem({
      item: { uid: 7, title: 'Mutable' },
      pk: 'id',
      operations: [OperationKeys.READ, OperationKeys.UPDATE, OperationKeys.DELETE],
    });

    const native = fixture.nativeElement as HTMLElement;
    const update = native.querySelector('ngx-decaf-button button[aria-label="Update"]');
    const remove = native.querySelector('ngx-decaf-button button[aria-label="Delete"]');
    expect(update).toBeTruthy();
    expect(remove).toBeTruthy();

    const emitted: IListItemCustomEvent[] = [];
    component.clickEvent.subscribe((event) => emitted.push(event));
    (remove as HTMLButtonElement).click();
    await fixture.whenStable();

    expect(emitted.length).toBe(1);
    expect(emitted[0].action).toBe(OperationKeys.DELETE);
    expect(emitted[0].data).toBe(7);
  });

  it('does not emit when the resolved uid is empty', async () => {
    await renderItem({
      item: { title: 'No identity' },
      pk: 'id',
      operations: [OperationKeys.READ],
    });

    // Force the generated host id out of the resolution to simulate an unidentifiable item.
    vi.spyOn(component, 'resolvedUid').mockReturnValue(undefined);
    const emitted: unknown[] = [];
    component.clickEvent.subscribe((event) => emitted.push(event));

    await component.handleAction(new Event('click'), OperationKeys.READ);
    expect(emitted.length).toBe(0);
  });

  it('opens the popover action menu when actions is popover', async () => {
    await renderItem({
      item: { uid: 7, title: 'Popover actions' },
      pk: 'id',
      operations: [OperationKeys.READ, OperationKeys.UPDATE, OperationKeys.DELETE],
      actions: 'popover',
    });

    const dots = fixture.nativeElement.querySelector('.dcf-actions ngx-decaf-button') as HTMLElement;
    expect(dots).toBeTruthy();
    expect(fixture.nativeElement.querySelector('.dcf-actions .dcf-actions-inline')).toBeNull();

    component.presentActionsMenu(new Event('click'));
    fixture.detectChanges();
    expect(component.actionMenuOpen()).toBe(true);

    const popover = fixture.debugElement.query(By.css('ion-popover'));
    expect((popover.nativeElement as unknown as Record<string, unknown>)['isOpen']).toBe(true);
  });

  it('removes the popover action menu when the item is destroyed while it is open', async () => {
    await renderItem({
      item: { uid: 8, title: 'Popover teardown' },
      pk: 'id',
      operations: [OperationKeys.READ, OperationKeys.UPDATE, OperationKeys.DELETE],
      actions: 'popover',
    });

    component.presentActionsMenu(new Event('click'));
    fixture.detectChanges();
    // Ionic moves a presented inline overlay to the document body: it is no longer part of the fixture DOM.
    const presented = fixture.debugElement.query(By.css('ion-popover')).nativeElement as HTMLElement;
    await vi.waitFor(() => expect(presented.parentElement).toBe(document.body));

    fixture.destroy();
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

    expect(presented.isConnected).toBe(false);
    // A leftover overlay keeps an active focus trap: focus on a fresh element must not be pulled away.
    const probe = document.createElement('button');
    document.body.appendChild(probe);
    probe.focus();
    expect(document.activeElement).toBe(probe);
    probe.remove();
  });

  it('does not bring the popover action menu back when the item is destroyed while it is opening', async () => {
    await renderItem({
      item: { uid: 9, title: 'Popover opening teardown' },
      pk: 'id',
      operations: [OperationKeys.READ, OperationKeys.UPDATE, OperationKeys.DELETE],
      actions: 'popover',
    });

    const nextFrame = (): Promise<void> => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
    component.presentActionsMenu(new Event('click'));
    fixture.detectChanges();
    const presented = fixture.debugElement.query(By.css('ion-popover')).nativeElement as HTMLElement;
    // Ionic attaches the overlay to the body on an animation frame and completes the presentation on
    // a later one: destroy as soon as the overlay is attached, before that later frame runs.
    for (let frames = 0; presented.parentElement !== document.body && frames < 30; frames++) {
      await nextFrame();
    }
    expect(presented.parentElement).toBe(document.body);

    fixture.destroy();
    await nextFrame();
    await nextFrame();

    // The overlay must not come back to the document body, where its focus trap would be active again.
    expect(document.querySelector('body > ion-popover')).toBeNull();
    const probe = document.createElement('button');
    document.body.appendChild(probe);
    probe.focus();
    expect(document.activeElement).toBe(probe);
    probe.remove();
  });

  it('does not reject when the item is destroyed in the same tick as opening its popover', async () => {
    await renderItem({
      item: { uid: 10, title: 'Popover same-tick teardown' },
      pk: 'id',
      operations: [OperationKeys.READ, OperationKeys.UPDATE, OperationKeys.DELETE],
      actions: 'popover',
    });

    component.presentActionsMenu(new Event('click'));
    fixture.detectChanges();
    const presented = fixture.debugElement.query(By.css('ion-popover')).nativeElement as HTMLElement;
    fixture.destroy();

    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

    expect(presented.isConnected).toBe(false);
  });

  it('shows slide options only within the responsive breakpoint with mutable operations', async () => {
    await renderItem({
      item: { uid: 7, title: 'Responsive' },
      pk: 'id',
      operations: [OperationKeys.READ, OperationKeys.UPDATE, OperationKeys.DELETE],
    });

    // jsdom reports a desktop viewport: no slide options, inline actions instead.
    expect(component['showSlideItems']()).toBe(false);
    expect(fixture.nativeElement.querySelector('ion-item-options')).toBeNull();

    Object.defineProperty(window, 'innerWidth', { value: 400, configurable: true });
    try {
      window.dispatchEvent(new Event('resize'));
      fixture.detectChanges();

      expect(component['showSlideItems']()).toBe(true);
      expect(fixture.nativeElement.querySelector('ion-item-options')).toBeTruthy();
    } finally {
      Object.defineProperty(window, 'innerWidth', { value: 1024, configurable: true });
      window.dispatchEvent(new Event('resize'));
    }
  });

  it('hides slide options for read-only items regardless of viewport', async () => {
    await renderItem({
      item: { uid: 7, title: 'Read only' },
      pk: 'id',
      operations: [OperationKeys.READ],
    });

    Object.defineProperty(window, 'innerWidth', { value: 400, configurable: true });
    try {
      window.dispatchEvent(new Event('resize'));
      expect(component['showSlideItems']()).toBe(false);
    } finally {
      Object.defineProperty(window, 'innerWidth', { value: 1024, configurable: true });
      window.dispatchEvent(new Event('resize'));
    }
  });

  it('renders nothing when there is no projected content, title or description', async () => {
    await renderItem({});
    expect(fixture.nativeElement.querySelector('ion-item')).toBeNull();
  });

  describe('projected content', () => {
    beforeEach(async () => {
      TestBed.resetTestingModule();
      await TestBed.configureTestingModule({
        imports: [ProjectedHostComponent, TranslateModule.forRoot()],
        providers: [provideRouter([])],
      }).compileComponents();
      const translate = TestBed.inject(TranslateService);
      translate.setTranslation('en', libEn, true);
      translate.use('en');
    });

    /**
     * @description Creates the projected host fixture.
     * @return {Promise<ComponentFixture<ProjectedHostComponent>>} The host fixture.
     */
    async function renderHost(): Promise<ComponentFixture<ProjectedHostComponent>> {
      const hostFixture = TestBed.createComponent(ProjectedHostComponent);
      hostFixture.detectChanges();
      await hostFixture.whenStable();
      return hostFixture;
    }

    it('renders projected content inside titled item chrome when projectContent is enabled', async () => {
      TestBed.resetTestingModule();
      await TestBed.configureTestingModule({
        imports: [TitledProjectedHostComponent, TranslateModule.forRoot()],
        providers: [provideRouter([])],
      }).compileComponents();

      const hostFixture = TestBed.createComponent(TitledProjectedHostComponent);
      hostFixture.detectChanges();
      await hostFixture.whenStable();

      const native = hostFixture.nativeElement as HTMLElement;
      expect(native.querySelector('ion-item')).toBeTruthy();
      expect(native.textContent).toContain('Projected row content');
    });

    it('renders the projected content bare when no positions resolve', async () => {
      const hostFixture = await renderHost();
      const native = hostFixture.nativeElement as HTMLElement;

      // no title/description: the item renders nothing of its own and the projection
      // shows bare — no ion-item chrome
      const ionItem = native.querySelector('ion-item');
      expect(ionItem).toBeNull();
      const marker = native.querySelector('.projected-marker');
      expect(marker).toBeTruthy();
      expect(native.textContent).toContain('Projected row content');
    });
  });

  it('slide actions named: icon-only ion-item-option buttons carry a translated aria-label (C27)', async () => {
    await renderItem({
      item: { uid: 7, title: 'Slide me' },
      pk: 'id',
      operations: ['read', 'update', 'delete'],
    });
    // The slide options only render within the mobile breakpoint (<= 639px).
    component.windowWidth.set(400);
    fixture.detectChanges();

    const options = Array.from(fixture.nativeElement.querySelectorAll('ion-item-option')) as HTMLElement[];
    expect(options.length).toBeGreaterThanOrEqual(2);
    for (const option of options) {
      expect((option.getAttribute('aria-label') ?? '').length).toBeGreaterThan(0);
    }
  });

  it('DcfListItemComponent theme input overrides every theme slot one level deep', () => {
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
