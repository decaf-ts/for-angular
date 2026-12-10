import { Component, input, output } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { ComponentEventNames } from '@decaf-ts/ui-decorators';
import { TranslateModule } from '@ngx-translate/core';
import { vi } from 'vitest';
import { Dynamic } from '../../../lib/engine/decorators';
import { NgxRenderingEngine } from '../../../lib/engine/NgxRenderingEngine';
import type { RenderDefinition } from '../../../lib/engine/types';
import { DcfRendererComponent } from '../../../lib/components/renderer/renderer.component';
import { provideTestEngine } from '../../../tests/TestEngine';
import { AppSwitcherComponent } from './switcher.component';
import { appSwitcherTheme } from './theme';

@Dynamic()
@Component({
  selector: 'app-switcher-spec-child',
  standalone: true,
  template:
    '<p class="dcf-switcher-spec-child">{{ value() }}:{{ operation() }}</p><button class="dcf-switcher-spec-event" (click)="emitEvent()">Emit</button>',
})
class SwitcherSpecChildComponent {
  readonly name = input('');
  readonly title = input('');
  readonly value = input('');
  readonly operation = input('');
  readonly childEvent = output<unknown>();

  emitEvent(): void {
    this.childEvent.emit({ name: 'updated', data: { id: 2 } });
  }
}

describe('AppSwitcherComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppSwitcherComponent, TranslateModule.forRoot()],
      providers: provideTestEngine(),
    }).compileComponents();
    NgxRenderingEngine.registerComponent('app-switcher-spec-child', SwitcherSpecChildComponent, true);
  });

  it('leaves empty items stable when there are no child definitions', async () => {
    const fixture = TestBed.createComponent(AppSwitcherComponent);
    const initialItems = fixture.componentInstance.items();

    fixture.detectChanges();
    await fixture.whenStable();

    expect(fixture.componentInstance.items()).toBe(initialItems);
    fixture.destroy();
  });

  it('switcher type renders active child through the renderer and switches it on tab activation', async () => {
    const fixture = TestBed.createComponent(AppSwitcherComponent);
    fixture.componentRef.setInput('children', [child('First', 'first'), child('Second', 'second')]);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelectorAll('ngx-decaf-renderer')).toHaveLength(1);
    expect(fixture.nativeElement.textContent).toContain('first:create');
    expectNoDanglingTabReferences(fixture.nativeElement as HTMLElement);
    expectSlotRendered(fixture.nativeElement, appSwitcherTheme.content);
    const tabs = fixture.nativeElement.querySelectorAll('[role="tab"]') as NodeListOf<HTMLButtonElement>;
    tabs[1].click();
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelectorAll('ngx-decaf-renderer')).toHaveLength(1);
    expect(fixture.nativeElement.textContent).toContain('second:create');
    expect(fixture.nativeElement.textContent).not.toContain('first:create');
    expectNoDanglingTabReferences(fixture.nativeElement as HTMLElement);
    fixture.destroy();
  });

  it('tabs type navigates and marks the item matching the current router URL active', async () => {
    const fixture = TestBed.createComponent(AppSwitcherComponent);
    const router = TestBed.inject(Router);
    const navigate = mockNavigation(router, '/first');
    fixture.componentRef.setInput('type', 'tabs');
    fixture.componentRef.setInput('items', [
      { title: 'First', url: '/first' },
      { title: 'Second', url: '/second' },
    ]);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('[role="tab"]')[0].getAttribute('aria-selected')).toBe('true');
    expectNoDanglingTabReferences(fixture.nativeElement as HTMLElement);

    (fixture.nativeElement.querySelectorAll('[role="tab"]')[1] as HTMLButtonElement).click();
    await fixture.whenStable();
    await Promise.resolve();
    fixture.detectChanges();

    expect(router.url).toBe('/second');
    expect(navigate).toHaveBeenCalledWith('/second');
    expect(fixture.nativeElement.querySelectorAll('[role="tab"]')[1].getAttribute('aria-selected')).toBe('true');
    expectNoDanglingTabReferences(fixture.nativeElement as HTMLElement);
    fixture.destroy();
  });

  it('column type stacks children with their optional titles and dividers', async () => {
    const fixture = TestBed.createComponent(AppSwitcherComponent);
    fixture.componentRef.setInput('type', 'column');
    fixture.componentRef.setInput('children', [child('First title', 'first'), child('Hidden title', 'second')]);
    fixture.componentRef.setInput('items', [
      { title: 'First title', showTitle: true },
      { title: 'Hidden title', showTitle: false },
    ]);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelectorAll('.dcf-app-switcher__column-item')).toHaveLength(2);
    expect(fixture.nativeElement.querySelectorAll('.dcf-app-switcher__title')).toHaveLength(1);
    expect(
      fixture.nativeElement.querySelector('.dcf-app-switcher__column-item + .dcf-app-switcher__column-item')
    ).toBeTruthy();
    expect(fixture.nativeElement.querySelectorAll('ngx-decaf-renderer')).toHaveLength(2);
    expectSlotRendered(fixture.nativeElement, appSwitcherTheme.root);
    expectSlotRendered(fixture.nativeElement, appSwitcherTheme.column);
    expectSlotRendered(fixture.nativeElement, appSwitcherTheme.columnItem);
    expectSlotRendered(fixture.nativeElement, appSwitcherTheme.title);
    fixture.destroy();
  });

  it('derives items from children props and defaults showTitle to true', async () => {
    const fixture = TestBed.createComponent(AppSwitcherComponent);
    fixture.componentRef.setInput('type', 'column');
    fixture.componentRef.setInput('children', [
      child('One', 'one', { description: 'First description', url: '/one', value: 'one-value' }),
      child('Two', 'two', { showTitle: false }),
    ]);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(fixture.componentInstance.items()).toEqual([
      expect.objectContaining({
        title: 'One',
        description: 'First description',
        url: '/one',
        value: 'one-value',
        showTitle: true,
        index: 0,
      }),
      expect.objectContaining({ title: 'Two', showTitle: false, index: 1 }),
    ]);
    expect(fixture.nativeElement.querySelectorAll('.dcf-app-switcher__title')).toHaveLength(1);
    expect(fixture.nativeElement.querySelector('.dcf-app-switcher__title')?.textContent).toContain('One');
    fixture.destroy();
  });

  it('emits change with item value once and emits nothing for the current selection', () => {
    const fixture = TestBed.createComponent(AppSwitcherComponent);
    fixture.componentRef.setInput('items', [
      { title: 'Current', value: 'current' },
      { title: 'Next', value: 'next' },
    ]);
    fixture.detectChanges();
    const events: unknown[] = [];
    fixture.componentInstance.listenEvent.subscribe((event) => events.push(event));
    const tabs = fixture.nativeElement.querySelectorAll('[role="tab"]') as NodeListOf<HTMLButtonElement>;

    tabs[0].click();
    expect(events).toHaveLength(0);
    tabs[1].click();
    tabs[1].click();

    expect(events).toEqual([{ name: ComponentEventNames.Change, data: 'next', component: 'AppSwitcherComponent' }]);
    fixture.destroy();
  });

  it('Enter on a switcher tab emits Change once', () => {
    const fixture = TestBed.createComponent(AppSwitcherComponent);
    fixture.componentRef.setInput('items', [
      { title: 'Current', value: 'current' },
      { title: 'Next', value: 'next' },
    ]);
    fixture.detectChanges();
    const events: unknown[] = [];
    fixture.componentInstance.listenEvent.subscribe((event) => events.push(event));
    const nextTab = fixture.nativeElement.querySelectorAll('[role="tab"]')[1] as HTMLButtonElement;

    nextTab.focus();
    nextTab.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));

    expect(events).toEqual([{ name: ComponentEventNames.Change, data: 'next', component: 'AppSwitcherComponent' }]);
    fixture.destroy();
  });

  it('Enter on a tabs item navigates to its URL', async () => {
    const fixture = TestBed.createComponent(AppSwitcherComponent);
    const router = TestBed.inject(Router);
    const navigate = mockNavigation(router, '/first');
    fixture.componentRef.setInput('type', 'tabs');
    fixture.componentRef.setInput('items', [
      { title: 'First', url: '/first' },
      { title: 'Second', url: '/second' },
    ]);
    fixture.detectChanges();
    const nextTab = fixture.nativeElement.querySelectorAll('[role="tab"]')[1] as HTMLButtonElement;

    nextTab.focus();
    nextTab.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    await fixture.whenStable();
    await Promise.resolve();
    fixture.detectChanges();

    expect(router.url).toBe('/second');
    expect(navigate).toHaveBeenCalledWith('/second');
    expect(nextTab.getAttribute('aria-selected')).toBe('true');
    fixture.destroy();
  });

  it('routes tab clicks through the tab click API: handleClick runs, handleActivate is gone, selection and tabChange follow the base behaviour', () => {
    const fixture = TestBed.createComponent(AppSwitcherComponent);
    const component = fixture.componentInstance;
    fixture.componentRef.setInput('items', [
      { title: 'Current', value: 'current' },
      { title: 'Next', value: 'next' },
    ]);
    fixture.detectChanges();
    const handleClick = vi.spyOn(component, 'handleClick');
    const changes: unknown[] = [];
    component.tabChange.subscribe((event) => changes.push(event));
    const tabs = fixture.nativeElement.querySelectorAll('[role="tab"]') as NodeListOf<HTMLButtonElement>;

    tabs[1].click();
    fixture.detectChanges();

    expect('handleActivate' in component).toBe(false);
    expect(handleClick).toHaveBeenCalledTimes(1);
    expect(handleClick).toHaveBeenCalledWith(1);
    expect(component.activeIndex()).toBe(1);
    expect(tabs[1].getAttribute('aria-selected')).toBe('true');
    expect(changes).toEqual([{ index: 1, item: expect.objectContaining({ title: 'Next', value: 'next' }) }]);
    fixture.destroy();
  });

  it('forwards events form and operation to every rendered child', async () => {
    const fixture = TestBed.createComponent(AppSwitcherComponent);
    const parentForm = new FormGroup({});
    fixture.componentRef.setInput('type', 'column');
    fixture.componentRef.setInput('operation', 'read');
    fixture.componentRef.setInput('parentForm', parentForm);
    fixture.componentRef.setInput('children', [child('First', 'first'), child('Second', 'second')]);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const renderers = fixture.debugElement.queryAll(
      (element) => element.componentInstance instanceof DcfRendererComponent
    );
    expect(renderers).toHaveLength(2);
    for (const renderer of renderers) {
      expect((renderer.componentInstance as DcfRendererComponent).parentForm()).toBe(parentForm);
      expect((renderer.componentInstance as DcfRendererComponent).operation()).toBe('read');
    }
    const events: unknown[] = [];
    fixture.componentInstance.listenEvent.subscribe((event) => events.push(event));
    (fixture.nativeElement.querySelector('.dcf-switcher-spec-event') as HTMLButtonElement).click();
    expect(events).toEqual([expect.objectContaining({ name: 'updated', data: { id: 2 } })]);
    fixture.destroy();
  });
});

function child(title: string, value: string, props: Record<string, unknown> = {}): RenderDefinition {
  return {
    tag: 'app-switcher-spec-child',
    props: { name: title, title, value, ...props },
    children: [],
  } as unknown as RenderDefinition;
}

function expectNoDanglingTabReferences(root: HTMLElement): void {
  const ids = new Set(Array.from(root.querySelectorAll<HTMLElement>('[id]'), (element) => element.id));
  for (const element of Array.from(root.querySelectorAll<HTMLElement>('[aria-controls], [aria-labelledby]'))) {
    const references = [element.getAttribute('aria-controls'), element.getAttribute('aria-labelledby')]
      .filter((value): value is string => value !== null)
      .flatMap((value) => value.split(/\s+/))
      .filter(Boolean);
    for (const id of references) expect(ids.has(id), `referenced id exists: ${id}`).toBe(true);
  }
}

function mockNavigation(router: Router, initialUrl: string): ReturnType<typeof vi.spyOn> {
  let currentUrl = initialUrl;
  vi.spyOn(router, 'url', 'get').mockImplementation(() => currentUrl);
  return vi.spyOn(router, 'navigateByUrl').mockImplementation(async (url) => {
    currentUrl = String(url);
    return true;
  });
}

function expectSlotRendered(root: HTMLElement, classes: string): void {
  const tokens = classes.split(' ').filter(Boolean);
  const element = Array.from(root.querySelectorAll<HTMLElement>('*')).find((candidate) =>
    tokens.every((token) => candidate.classList.contains(token))
  );
  expect(element, `theme slot rendered: ${classes}`).toBeTruthy();
  for (const token of tokens) expect(element?.classList.contains(token), `theme token: ${token}`).toBe(true);
}
