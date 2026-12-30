import { vi } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Component } from '@angular/core';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { firstValueFrom } from 'rxjs';
import { NgxRenderingEngine } from '../../engine/NgxRenderingEngine';
import { NgxMediaService } from '../../services/media/media.service';
import * as PublicApi from '../../public-apis';
import { WindowColorSchemes } from '../../shared/constants';
import * as Components from '../index';
import { DcfTabComponent } from './tab.component';
import { tabTheme, type ITabItem, type TabMode, type TabPosition } from './theme';
import { expectThemeOverrideRendered } from '../../shared/theme-testing';

const tabItems: ITabItem[] = [
  { title: 'Overview' },
  { title: 'Disabled', disabled: true },
  { title: 'Details', icon: 'info', value: 'details', url: '/details' },
];

@Component({
  standalone: true,
  imports: [DcfTabComponent],
  template: `<ngx-decaf-tab [items]="items" [(activeIndex)]="activeIndex"
    ><ng-template dcfTabPanel let-item let-index="index">{{ index }}: {{ item.title }}</ng-template></ngx-decaf-tab
  >`,
})
class TabPanelHost {
  readonly items: ITabItem[] = [{ title: 'One' }, { title: 'Two' }];
  activeIndex = 0;
}

@Component({
  standalone: true,
  imports: [DcfTabComponent],
  template: `<ngx-decaf-tab [items]="items" [(activeIndex)]="activeIndex"
    ><span>Projected stable content</span></ngx-decaf-tab
  >`,
})
class ProjectedContentHost {
  readonly items: ITabItem[] = [{ title: 'One' }, { title: 'Two' }];
  activeIndex = 0;
}

describe('DcfTabComponent', () => {
  let fixture: ComponentFixture<DcfTabComponent>;
  let component: DcfTabComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DcfTabComponent, TabPanelHost, ProjectedContentHost, TranslateModule.forRoot()],
    }).compileComponents();
    fixture = TestBed.createComponent(DcfTabComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('items', tabItems);
    fixture.detectChanges();
  });

  afterEach(() => {
    TestBed.inject(NgxMediaService).setColorScheme(WindowColorSchemes.light);
  });

  it('registers ngx-decaf-tab', () => {
    expect(NgxRenderingEngine.components('ngx-decaf-tab').constructor).toBe(DcfTabComponent);
    expect(Components.DcfTabComponent).toBe(DcfTabComponent);
    expect(PublicApi.DcfTabComponent).toBe(DcfTabComponent);
  });

  it('tab ARIA contract', () => {
    const tabList = fixture.nativeElement.querySelector('[role="tablist"]') as HTMLElement;
    const tabs = Array.from(fixture.nativeElement.querySelectorAll('[role="tab"]')) as HTMLElement[];
    const panels = Array.from(fixture.nativeElement.querySelectorAll('[role="tabpanel"]')) as HTMLElement[];
    expect(tabList.getAttribute('aria-orientation')).toBe('horizontal');
    expect(tabs).toHaveLength(3);
    expect(tabs.map((tab) => tab.getAttribute('aria-selected'))).toEqual(['true', 'false', 'false']);
    expect(tabs.map((tab) => tab.getAttribute('tabindex'))).toEqual(['0', '-1', '-1']);
    expect(tabs[1].getAttribute('aria-disabled')).toBe('true');
    expect(panels).toHaveLength(3);
    panels.forEach((panel, index) => {
      expect(panel.id).toBe(tabs[index].getAttribute('aria-controls'));
      expect(panel.getAttribute('aria-labelledby')).toBe(tabs[index].id);
    });
    const ids = new Set(
      Array.from(fixture.nativeElement.querySelectorAll('[id]') as NodeListOf<HTMLElement>).map((element) => element.id)
    );
    tabs.forEach((tab) => expect(ids.has(tab.getAttribute('aria-controls') ?? '')).toBe(true));
    panels.forEach((panel) => expect(ids.has(panel.getAttribute('aria-labelledby') ?? '')).toBe(true));
  });

  it('tab ARIA contract renders a projected template for every item', async () => {
    const host = TestBed.createComponent(TabPanelHost);
    host.detectChanges();
    const panels = host.nativeElement.querySelectorAll('[role="tabpanel"]') as NodeListOf<HTMLElement>;
    expect(panels).toHaveLength(2);
    expect(panels[0].textContent).toContain('0: One');
    expect(panels[1].textContent).toContain('1: Two');
    host.destroy();
  });

  describe('no selection', () => {
    const elements = <T extends Element>(root: HTMLElement, selector: string): T[] =>
      Array.from(root.querySelectorAll(selector)) as T[];

    it('keeps one tab stop on the first enabled tab and announces no selection', () => {
      for (const index of [-1, 9]) {
        fixture.componentRef.setInput('activeIndex', index);
        fixture.detectChanges();
        const tabs = elements<HTMLElement>(fixture.nativeElement, '[role="tab"]');
        const panels = elements<HTMLElement>(fixture.nativeElement, '[role="tabpanel"]');
        expect(tabs.map((tab) => tab.getAttribute('tabindex'))).toEqual(['0', '-1', '-1']);
        expect(tabs.map((tab) => tab.getAttribute('aria-selected'))).toEqual(['false', 'false', 'false']);
        const ids = new Set(elements<HTMLElement>(fixture.nativeElement, '[id]').map((element) => element.id));
        tabs.forEach((tab) => expect(ids.has(tab.getAttribute('aria-controls') ?? '')).toBe(true));
        panels.forEach((panel) => {
          const labelledBy = panel.getAttribute('aria-labelledby');
          if (labelledBy !== null) expect(ids.has(labelledBy)).toBe(true);
        });
        panels.forEach((panel) => expect(panel.hidden).toBe(true));
        expect(panels.filter((panel) => !panel.hidden || panel.tabIndex >= 0)).toEqual([]);
      }
    });

    it('skips a disabled first tab for the tab stop', () => {
      fixture.componentRef.setInput('items', [
        { title: 'First', disabled: true },
        { title: 'Second' },
        { title: 'Third' },
      ]);
      fixture.componentRef.setInput('activeIndex', -1);
      fixture.detectChanges();
      const tabs = elements<HTMLElement>(fixture.nativeElement, '[role="tab"]');
      expect(tabs.map((tab) => tab.getAttribute('tabindex'))).toEqual(['-1', '0', '-1']);
      expect(tabs.map((tab) => tab.getAttribute('aria-selected'))).toEqual(['false', 'false', 'false']);
    });

    it('renders no tab stop or selection for an empty list', () => {
      fixture.componentRef.setInput('items', []);
      fixture.detectChanges();
      expect(elements<HTMLElement>(fixture.nativeElement, '[role="tab"]')).toHaveLength(0);
      const panels = elements<HTMLElement>(fixture.nativeElement, '[role="tabpanel"]');
      panels.forEach((panel) => expect(panel.hidden).toBe(true));
    });

    it('navigates with arrows and activates from the fallback tab stop', async () => {
      fixture.componentRef.setInput('activeIndex', -1);
      fixture.detectChanges();
      const tabs = fixture.nativeElement.querySelectorAll('[role="tab"]') as NodeListOf<HTMLButtonElement>;
      const press = async (index: number, key: string) => {
        tabs[index].dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
        await fixture.whenStable();
        fixture.detectChanges();
      };
      tabs[0].focus();
      await press(0, 'ArrowRight');
      expect(document.activeElement).toBe(tabs[2]);
      expect(tabs[2].getAttribute('tabindex')).toBe('0');
      expect(tabs[0].getAttribute('tabindex')).toBe('-1');
      await press(2, 'Home');
      expect(document.activeElement).toBe(tabs[0]);
      await press(0, 'End');
      expect(document.activeElement).toBe(tabs[2]);
      const changes: Array<{ index: number; item: ITabItem }> = [];
      component.tabChangeEvent.subscribe((event) => changes.push(event));
      await press(2, 'Enter');
      expect(component.activeIndex()).toBe(2);
      expect(changes).toEqual([{ index: 2, item: tabItems[2] }]);
      const rendered = Array.from(tabs);
      expect(rendered.map((tab) => tab.getAttribute('aria-selected'))).toEqual(['false', 'false', 'true']);
      expect(rendered.map((tab) => tab.getAttribute('tabindex'))).toEqual(['-1', '-1', '0']);
    });

    it('selects the fallback tab when it is clicked', () => {
      fixture.componentRef.setInput('activeIndex', -1);
      fixture.detectChanges();
      const changes: Array<{ index: number; item: ITabItem }> = [];
      component.tabChangeEvent.subscribe((event) => changes.push(event));
      const tabs = fixture.nativeElement.querySelectorAll('[role="tab"]') as NodeListOf<HTMLButtonElement>;
      tabs[0].click();
      fixture.detectChanges();
      expect(component.activeIndex()).toBe(0);
      expect(tabs[0].getAttribute('aria-selected')).toBe('true');
      expect(tabs[0].getAttribute('tabindex')).toBe('0');
      expect(changes).toEqual([{ index: 0, item: tabItems[0] }]);
    });

    it('hides every template panel and keeps its associations', () => {
      const host = TestBed.createComponent(TabPanelHost);
      host.componentInstance.activeIndex = -1;
      host.detectChanges();
      const tabs = elements<HTMLElement>(host.nativeElement, '[role="tab"]');
      const panels = elements<HTMLElement>(host.nativeElement, '[role="tabpanel"]');
      expect(tabs.map((tab) => tab.getAttribute('aria-selected'))).toEqual(['false', 'false']);
      expect(tabs.map((tab) => tab.getAttribute('tabindex'))).toEqual(['0', '-1']);
      expect(panels).toHaveLength(2);
      panels.forEach((panel) => expect(panel.hidden).toBe(true));
      const ids = new Set(elements<HTMLElement>(host.nativeElement, '[id]').map((element) => element.id));
      tabs.forEach((tab) => expect(ids.has(tab.getAttribute('aria-controls') ?? '')).toBe(true));
      panels.forEach((panel) => expect(ids.has(panel.getAttribute('aria-labelledby') ?? '')).toBe(true));
      host.destroy();
    });
  });

  it('applies ariaLabel to the tab list only when given', async () => {
    const tabList = fixture.nativeElement.querySelector('[role="tablist"]') as HTMLElement;
    expect(tabList.getAttribute('aria-label')).toBeNull();
    fixture.componentRef.setInput('ariaLabel', 'Content sections');
    fixture.detectChanges();
    expect(tabList.getAttribute('aria-label')).toBe('Content sections');
    const translate = TestBed.inject(TranslateService);
    translate.setTranslation('en', { 'test.tab.list': 'Tab sections' }, true);
    await firstValueFrom(translate.use('en'));
    fixture.componentRef.setInput('ariaLabel', 'test.tab.list');
    fixture.detectChanges();
    expect(tabList.getAttribute('aria-label')).toBe('Tab sections');
    fixture.componentRef.setInput('ariaLabel', undefined);
    fixture.detectChanges();
    expect(tabList.getAttribute('aria-label')).toBeNull();
  });

  it('keeps the selected tab as the single tab stop for a valid selection', () => {
    fixture.componentRef.setInput('activeIndex', 2);
    fixture.detectChanges();
    const tabs = Array.from(fixture.nativeElement.querySelectorAll('[role="tab"]')) as HTMLElement[];
    expect(tabs.map((tab) => tab.getAttribute('tabindex'))).toEqual(['-1', '-1', '0']);
    expect(tabs.map((tab) => tab.getAttribute('aria-selected'))).toEqual(['false', 'false', 'true']);
  });

  it('keeps projected content visible after switching tabs', () => {
    const host = TestBed.createComponent(ProjectedContentHost);
    host.detectChanges();
    const tabs = host.nativeElement.querySelectorAll('[role="tab"]') as NodeListOf<HTMLButtonElement>;
    tabs[1].click();
    host.detectChanges();
    expect(host.componentInstance.activeIndex).toBe(1);
    expect(tabs[1].getAttribute('aria-selected')).toBe('true');
    expect(tabs[0].getAttribute('aria-selected')).toBe('false');
    const activeTab = host.nativeElement.querySelector('[aria-selected="true"]') as HTMLElement;
    const panels = host.nativeElement.querySelectorAll('[role="tabpanel"]') as NodeListOf<HTMLElement>;
    const activePanel = Array.from(panels).find((panel) => !panel.hidden);
    expect(host.nativeElement.textContent).toContain('Projected stable content');
    expect(activePanel?.id).toBe(activeTab.getAttribute('aria-controls'));
    expect(activePanel?.getAttribute('aria-labelledby')).toBe(activeTab.id);
    expect(activePanel?.textContent).toContain('Projected stable content');
    host.destroy();
  });

  it('translates tab title keys', async () => {
    const translate = TestBed.inject(TranslateService);
    translate.setTranslation('en', { 'test.tab.overview': 'Translated overview' }, true);
    await firstValueFrom(translate.use('en'));
    fixture.componentRef.setInput('items', [{ title: 'test.tab.overview' }]);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="tab"] span').textContent.trim()).toBe('Translated overview');
  });

  it('tab keyboard navigation', async () => {
    const tabs = fixture.nativeElement.querySelectorAll('[role="tab"]') as NodeListOf<HTMLButtonElement>;
    const press = async (index: number, key: string) => {
      tabs[index].dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
      await fixture.whenStable();
      fixture.detectChanges();
    };
    tabs[0].focus();
    await press(0, 'ArrowRight');
    expect(document.activeElement).toBe(tabs[2]);
    expect(tabs[0].getAttribute('tabindex')).toBe('-1');
    expect(tabs[2].getAttribute('tabindex')).toBe('0');
    expect(tabs[2].getAttribute('aria-selected')).toBe('false');
    await press(2, 'ArrowRight');
    expect(document.activeElement).toBe(tabs[0]);
    await press(0, 'End');
    expect(document.activeElement).toBe(tabs[2]);
    await press(2, 'Home');
    expect(document.activeElement).toBe(tabs[0]);

    fixture.componentRef.setInput('position', 'left');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="tablist"]').getAttribute('aria-orientation')).toBe('vertical');
    await press(0, 'ArrowDown');
    expect(document.activeElement).toBe(tabs[2]);
    await press(2, 'ArrowUp');
    expect(document.activeElement).toBe(tabs[0]);
  });

  it('tab activation', () => {
    const changes: Array<{ index: number; item: ITabItem }> = [];
    component.tabChangeEvent.subscribe((event) => changes.push(event));
    const tabs = fixture.nativeElement.querySelectorAll('[role="tab"]') as NodeListOf<HTMLButtonElement>;
    tabs[2].dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    fixture.detectChanges();
    expect(component.activeIndex()).toBe(2);
    expect(changes).toEqual([{ index: 2, item: tabItems[2] }]);
    tabs[0].dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true }));
    fixture.detectChanges();
    expect(component.activeIndex()).toBe(0);
    expect(changes).toEqual([
      { index: 2, item: tabItems[2] },
      { index: 0, item: tabItems[0] },
    ]);
    tabs[1].click();
    expect(changes).toHaveLength(2);
  });

  it('activates a tab from a DOM click and updates its rendered selection', () => {
    const changes: Array<{ index: number; item: ITabItem }> = [];
    component.tabChangeEvent.subscribe((event) => changes.push(event));
    const tabs = fixture.nativeElement.querySelectorAll('[role="tab"]') as NodeListOf<HTMLButtonElement>;

    tabs[2].focus();
    tabs[2].click();
    fixture.detectChanges();

    expect(component.activeIndex()).toBe(2);
    expect(changes).toEqual([{ index: 2, item: tabItems[2] }]);
    expect(tabs[2].getAttribute('aria-selected')).toBe('true');
    expect(tabs[0].getAttribute('aria-selected')).toBe('false');
    tabTheme
      .active('top', 'default')
      .split(' ')
      .filter(Boolean)
      .forEach((token) => expect(tabs[2].classList.contains(token)).toBe(true));
  });

  describe('click handler', () => {
    const tabsOf = (): NodeListOf<HTMLButtonElement> =>
      fixture.nativeElement.querySelectorAll('[role="tab"]') as NodeListOf<HTMLButtonElement>;

    it('calls the handler with the clicked index and item', () => {
      const calls: unknown[] = [];
      const handler = vi.fn((index: number, item: ITabItem): void => {
        calls.push(['handler', index, item]);
      });
      component.tabChangeEvent.subscribe((event) => calls.push(['tabChange', event.index, event.item]));
      fixture.componentRef.setInput('handler', handler);
      fixture.detectChanges();

      tabsOf()[2].click();
      fixture.detectChanges();

      expect(handler).toHaveBeenCalledTimes(1);
      expect(handler).toHaveBeenCalledWith(2, tabItems[2]);
      expect(component.activeIndex()).toBe(2);
      expect(calls).toEqual([
        ['tabChange', 2, tabItems[2]],
        ['handler', 2, tabItems[2]],
      ]);
    });

    it('without a handler selects and emits tabChange exactly once', () => {
      const changes: Array<{ index: number; item: ITabItem }> = [];
      component.tabChangeEvent.subscribe((event) => changes.push(event));

      tabsOf()[2].click();
      fixture.detectChanges();

      expect(component.activeIndex()).toBe(2);
      expect(changes).toEqual([{ index: 2, item: tabItems[2] }]);
    });

    it('neither selects, emits nor calls the handler for a disabled tab', () => {
      const handler = vi.fn();
      const changes: unknown[] = [];
      component.tabChangeEvent.subscribe((event) => changes.push(event));
      fixture.componentRef.setInput('handler', handler);
      fixture.detectChanges();

      tabsOf()[1].click();
      component.handleClick(1);
      fixture.detectChanges();

      expect(component.activeIndex()).toBe(0);
      expect(changes).toHaveLength(0);
      expect(handler).not.toHaveBeenCalled();
    });

    it('neither emits nor calls the handler for the already selected tab', () => {
      const handler = vi.fn();
      const changes: unknown[] = [];
      component.tabChangeEvent.subscribe((event) => changes.push(event));
      fixture.componentRef.setInput('handler', handler);
      fixture.detectChanges();

      tabsOf()[0].click();

      expect(component.activeIndex()).toBe(0);
      expect(changes).toHaveLength(0);
      expect(handler).not.toHaveBeenCalled();
    });

    it('passes the focused tab item to the handler on Enter and Space', () => {
      const handler = vi.fn();
      fixture.componentRef.setInput('handler', handler);
      fixture.detectChanges();
      const tabs = tabsOf();

      tabs[2].focus();
      tabs[2].dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
      fixture.detectChanges();
      tabs[0].focus();
      tabs[0].dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true }));

      expect(handler).toHaveBeenNthCalledWith(1, 2, tabItems[2]);
      expect(handler).toHaveBeenNthCalledWith(2, 0, tabItems[0]);
    });

    it('keyboard activation without a handler selects the focused tab and emits once', () => {
      const changes: Array<{ index: number; item: ITabItem }> = [];
      component.tabChangeEvent.subscribe((event) => changes.push(event));
      const tabs = tabsOf();

      tabs[2].focus();
      tabs[2].dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
      fixture.detectChanges();

      expect(component.activeIndex()).toBe(2);
      expect(changes).toEqual([{ index: 2, item: tabItems[2] }]);
    });
  });

  it('tab theme contract', () => {
    const positions: TabPosition[] = ['top', 'left'];
    const modes: TabMode[] = ['default', 'toggle', 'button'];
    const expectSlotRendered = (classes: string): void => {
      const tokens = classes.split(' ').filter(Boolean);
      const found = Array.from(fixture.nativeElement.querySelectorAll('*') as NodeListOf<HTMLElement>).some((element) =>
        tokens.every((token) => element.classList.contains(token))
      );
      expect(found, `theme slot not rendered: ${classes}`).toBe(true);
    };

    for (const position of positions) {
      for (const mode of modes) {
        fixture.componentRef.setInput('position', position);
        fixture.componentRef.setInput('mode', mode);
        fixture.detectChanges();
        expectSlotRendered(tabTheme.root(position));
        expectSlotRendered(tabTheme.tabList(position, mode));
        expectSlotRendered(`${tabTheme.tab(position, mode)} ${tabTheme.active(position, mode)}`);
        expectSlotRendered(`${tabTheme.tab(position, mode)} ${tabTheme.inactive(position, mode)}`);
        expectSlotRendered(tabTheme.panel);
        expectSlotRendered(tabTheme.disabled);
        const tabs = fixture.nativeElement.querySelectorAll('[role="tab"]') as NodeListOf<HTMLElement>;
        const expectElementHas = (element: HTMLElement, classes: string): void => {
          classes
            .split(' ')
            .filter(Boolean)
            .forEach((token) => expect(element.classList.contains(token), `missing ${token}`).toBe(true));
        };
        expectElementHas(tabs[0], `${tabTheme.tab(position, mode)} ${tabTheme.active(position, mode)}`);
        expectElementHas(tabs[2], `${tabTheme.tab(position, mode)} ${tabTheme.inactive(position, mode)}`);
        expectElementHas(tabs[1], `${tabTheme.tab(position, mode)} ${tabTheme.disabled}`);
      }
    }
  });

  it('hides the empty fallback panel and gives each tab mode its focus indicator', () => {
    const positions: TabPosition[] = ['top', 'left'];
    const modes: TabMode[] = ['default', 'toggle', 'button'];
    const tokensOf = (classes: string): string[] => classes.split(' ').filter(Boolean);
    const ringToken = /(^|:)(inset-)?ring-/;

    for (const position of positions) {
      for (const mode of modes) {
        const tab = tokensOf(tabTheme.tab(position, mode));
        expect(tokensOf(tabTheme.panel)).toContain('empty:hidden');
        if (mode === 'default') {
          expect(tab).toContain('focus-visible:border-gray-900');
          expect(tab).toContain('dark:focus-visible:border-white');
          expect(tab.filter((token) => ringToken.test(token))).toEqual([]);
        } else {
          expect(tab).toContain('focus-visible:inset-ring-2');
          expect(tab).toContain('focus-visible:inset-ring-primary-500');
          expect(tab).not.toContain('focus-visible:ring-2');
        }

        fixture.componentRef.setInput('position', position);
        fixture.componentRef.setInput('mode', mode);
        fixture.detectChanges();
        const tabs = fixture.nativeElement.querySelectorAll('[role="tab"]') as NodeListOf<HTMLElement>;
        const rendered = tokensOf(tabs[0].className);
        if (mode === 'default') {
          expect(rendered).toContain('focus-visible:border-gray-900');
          expect(rendered).toContain('dark:focus-visible:border-white');
          expect(rendered.filter((token) => ringToken.test(token))).toEqual([]);
        } else {
          expect(tabs[0].classList.contains('focus-visible:inset-ring-2')).toBe(true);
          expect(tabs[0].classList.contains('focus-visible:ring-2')).toBe(false);
        }
      }
    }

    fixture.componentRef.setInput('position', 'top');
    fixture.componentRef.setInput('mode', 'default');
    fixture.detectChanges();
    const emptyPanel = fixture.nativeElement.querySelector('[role="tabpanel"]') as HTMLElement;
    expect(emptyPanel.classList.contains('empty:hidden')).toBe(true);
    expect(emptyPanel.matches(':empty')).toBe(true);
  });

  it('keeps a projected panel with content out of the :empty state', () => {
    const host = TestBed.createComponent(ProjectedContentHost);
    host.detectChanges();
    const activePanel = host.nativeElement.querySelector('[role="tabpanel"]:not([hidden])') as HTMLElement;
    expect(activePanel.textContent).toContain('Projected stable content');
    expect(activePanel.matches(':empty')).toBe(false);
    host.destroy();
  });

  it('applies the dark palette from NgxMediaService', () => {
    TestBed.inject(NgxMediaService).setColorScheme(WindowColorSchemes.dark);
    fixture.detectChanges();
    expect(fixture.nativeElement.classList.contains('dcf-palette-dark')).toBe(true);
    expect(fixture.nativeElement.querySelector('[role="tabpanel"]').className).toContain('dark:text-gray-100');
  });

  it('DcfTabComponent theme input overrides every theme slot', () => {
    expectThemeOverrideRendered(fixture);
  });
});
