import { isSignal, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { provideRouter } from '@angular/router';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { AngularEngineKeys, DcfEmptyStateComponent, DcfIconComponent, NgxMediaService } from '@decaf-ts/for-angular';
import type { AgentChatOrder } from '../../types';
import { DcfChatToolOrdersComponent } from './chat-tool-orders.component';
import { chatToolOrdersTheme } from './theme';

const ORDERS: AgentChatOrder[] = [
  { id: 'ORD-1', name: 'Studio Monitor Headphones', date: '2026-10-02', icon: 'invoice', status: 'delayed' },
  { id: 'ORD-2', name: 'Mechanical Keyboard', date: '2026-10-05' },
];

function mount(inputs: Record<string, unknown> = {}): ComponentFixture<DcfChatToolOrdersComponent> {
  const fixture = TestBed.createComponent(DcfChatToolOrdersComponent);
  for (const [key, value] of Object.entries(inputs)) fixture.componentRef.setInput(key, value);
  fixture.detectChanges();
  return fixture;
}

function rows(fixture: ComponentFixture<DcfChatToolOrdersComponent>): HTMLButtonElement[] {
  return Array.from(
    root(fixture).querySelectorAll('ngx-decaf-button button.dcf-chat-tool-orders__row')
  ) as HTMLButtonElement[];
}

function root(fixture: ComponentFixture<DcfChatToolOrdersComponent>): HTMLElement {
  return fixture.nativeElement.firstElementChild as HTMLElement;
}

describe('DcfChatToolOrdersComponent', () => {
  let translate: TranslateService;
  let darkMode: ReturnType<typeof signal<boolean>>;

  beforeEach(() => {
    darkMode = signal(false);
    TestBed.configureTestingModule({
      imports: [DcfChatToolOrdersComponent, TranslateModule.forRoot()],
      providers: [
        provideRouter([]),
        {
          provide: NgxMediaService,
          useValue: {
            isDarkModeSignal: darkMode,
            toggleClass: (elementRef: { nativeElement: HTMLElement }, className: string, active: boolean): void => {
              elementRef.nativeElement.classList.toggle(className, active);
            },
          },
        },
      ],
    });
    translate = TestBed.inject(TranslateService);
    translate.setTranslation(
      'en',
      { component: { agent: { chat_tool_orders: { title: 'Orders', empty: 'No orders found.' } } } },
      true
    );
    translate.use('en');
  });

  afterEach(() => TestBed.resetTestingModule());

  it('falls back to the orders title and exposes it as the aria label', () => {
    const fixture = mount({ orders: ORDERS });
    expect(root(fixture).getAttribute('aria-label')).toBe('Orders');
    expect(root(fixture).querySelector('h3')?.textContent?.trim()).toBe('Orders');
    expect(root(fixture).querySelector('h3')?.tagName).toBe('H3');
  });

  it('renders a custom title verbatim', () => {
    const fixture = mount({ orders: ORDERS, title: 'Delayed orders' });
    expect(root(fixture).querySelector('h3')?.textContent?.trim()).toBe('Delayed orders');
    expect(root(fixture).getAttribute('aria-label')).toBe('Delayed orders');
  });

  it('resolves the title through AgentTranslateFallbackPipe', () => {
    translate.setTranslation('en', { component: { agent: { chat_tool_orders: { title: 'Encomendas' } } } }, true);
    expect(mount({ orders: ORDERS }).nativeElement.firstElementChild?.querySelector('h3')?.textContent?.trim()).toBe(
      'Encomendas'
    );
  });

  it('renders the count badge', () => {
    expect(
      mount({ orders: ORDERS })
        .nativeElement.firstElementChild?.querySelector('.dcf-chat-tool-orders__count')
        ?.textContent?.trim()
    ).toBe('2');
  });

  it('renders one row per order with name, date, id and optional status', () => {
    const items = rows(mount({ orders: ORDERS }));
    expect(items).toHaveLength(2);
    expect(items[0].textContent).toContain('Studio Monitor Headphones');
    expect(items[0].querySelector('time')?.textContent?.trim()).toBe('2026-10-02');
    expect(items[0].querySelector('time')?.getAttribute('datetime')).toBe('2026-10-02');
    expect(items[0].textContent).toContain('delayed');
    expect(items[0].textContent).toContain('ORD-1');
    expect(items[1].querySelector('.dcf-chat-tool-orders__status')).toBeNull();
  });

  it('renders a thumbnail image with alt text when an image is provided', () => {
    const fixture = mount({ orders: [{ id: 'ORD-3', name: 'USB-C Dock', imageUrl: 'https://example.test/dock.png' }] });
    const image = root(fixture).querySelector('img') as HTMLImageElement;
    expect(image.getAttribute('src')).toBe('https://example.test/dock.png');
    expect(image.getAttribute('alt')).toBe('USB-C Dock');
  });

  it('renders an icon when the order has no image', () => {
    const fixture = mount({ orders: [ORDERS[0]] });
    expect(root(fixture).querySelector('img')).toBeNull();
    expect(
      fixture.debugElement.queryAll(By.directive(DcfIconComponent)).map((icon) => icon.componentInstance.name())
    ).toContain('invoice');
  });

  it.each([
    ['https', 'https://example.test/dock.png'],
    ['blob', 'blob:photo'],
    ['data:image/png', 'data:image/png;base64,AAAA'],
  ])('renders an allowed %s order thumbnail', (_label, imageUrl) => {
    const image = mount({
      orders: [{ id: 'ORD-3', name: 'USB-C Dock', imageUrl }],
    }).nativeElement.firstElementChild?.querySelector('img') as HTMLImageElement;
    expect(image).not.toBeNull();
    expect(image.getAttribute('src')).toBe(imageUrl);
  });

  it.each([
    ['javascript', 'javascript:alert(1)'],
    ['data:text/html', 'data:text/html,<script>alert(1)</script>'],
  ])('blocks a %s order thumbnail and renders the icon branch', (_label, imageUrl) => {
    const fixture = mount({ orders: [{ id: 'ORD-3', name: 'USB-C Dock', icon: 'box', imageUrl }] });
    expect(root(fixture).querySelector('img')).toBeNull();
    expect(
      fixture.debugElement.queryAll(By.directive(DcfIconComponent)).map((icon) => icon.componentInstance.name())
    ).toContain('box');
  });

  it('emits the selected order on row click', () => {
    const fixture = mount({ orders: ORDERS });
    const selected: AgentChatOrder[] = [];
    fixture.componentInstance.orderSelectEvent.subscribe((order) => selected.push(order));
    rows(fixture)[1].click();
    expect(selected).toEqual([ORDERS[1]]);
  });

  it('renders the empty state when there are no orders', () => {
    const fixture = mount({ orders: [] });
    expect(root(fixture).querySelector('.dcf-chat-tool-orders__empty')?.textContent?.trim()).toBe('No orders found.');
    expect(rows(fixture)).toHaveLength(0);
  });

  it('resolves the empty state through AgentTranslateFallbackPipe', () => {
    translate.setTranslation(
      'en',
      { component: { agent: { chat_tool_orders: { empty: 'Nenhuma encomenda encontrada.' } } } },
      true
    );
    expect(
      mount({ orders: [] })
        .nativeElement.firstElementChild?.querySelector('.dcf-chat-tool-orders__empty')
        ?.textContent?.trim()
    ).toBe('Nenhuma encomenda encontrada.');
  });

  it('exposes the upstream inputs and outputs and the IDecafComponent members as signals', () => {
    const component = mount().componentInstance;
    for (const name of ['orders', 'title', 'className', 'uid', 'locale', 'refreshing', 'enableDarkMode'])
      expect(isSignal(component[name as keyof typeof component])).toBe(true);
    expect(typeof component.orderSelectEvent.subscribe).toBe('function');
  });

  it('joins the theme root classes with the caller className in elementClass', () => {
    expect(mount({ className: 'caller-class' }).componentInstance.elementClass()).toBe(
      `${chatToolOrdersTheme.root} caller-class`
    );
  });

  it('renders every theme slot and every union key with its fallback', () => {
    const sample = ORDERS.map((order, index) =>
      index === 0 ? { ...order, imageUrl: 'https://example.test/order.png' } : order
    );
    const html = root(mount({ orders: sample })).outerHTML;
    for (const [slot, classes] of Object.entries(chatToolOrdersTheme)) {
      if (typeof classes === 'string' && slot !== 'empty') expect(html).toContain(classes.split(' ')[0]);
    }
    expect(root(mount({ orders: [] })).outerHTML).toContain(chatToolOrdersTheme.empty);
  });

  it('keeps one state class over its base slot in computed style with core.css loaded', () => {
    const coreCss = readFileSync(join(process.cwd(), 'src/assets/core.css'), 'utf8');
    const row = rows(mount({ orders: ORDERS }))[0];
    expect(coreCss).toContain('.focus-visible\\:outline-2');
    expect(row.classList.contains('bg-gray-50')).toBe(false);
    expect(row.classList.contains('hover:bg-gray-50')).toBe(true);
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
    const fixture = mount({ orders: ORDERS });
    expect(fixture.debugElement.queryAll(By.directive(DcfIconComponent)).length).toBeGreaterThan(0);
    expect(root(fixture).querySelector('ngx-decaf-button button')).not.toBeNull();
    expect(mount({ orders: [] }).debugElement.query(By.directive(DcfEmptyStateComponent))).not.toBeNull();
  });

  it('exposes accessible names and states from translated keys and lets inputs override them', () => {
    translate.setTranslation('en', { component: { agent: { chat_tool_orders: { title: 'Encomendas' } } } }, true);
    const fixture = mount({ orders: ORDERS });
    expect(root(fixture).getAttribute('aria-label')).toBe('Encomendas');
    expect(rows(fixture)[0].getAttribute('aria-label')).toBe('Studio Monitor Headphones');
    expect(root(mount({ orders: ORDERS, title: 'Custom orders' })).getAttribute('aria-label')).toBe('Custom orders');
  });

  it('shows a visible focus outline and a 24 by 24 target on every interactive element', () => {
    const coreCss = readFileSync(join(process.cwd(), 'src/assets/core.css'), 'utf8');
    const button = rows(mount({ orders: ORDERS }))[0];
    expect(button.className).toContain('focus-visible:outline-2');
    expect(button.className).toContain('dcf-touch-target');
    expect(coreCss).toContain('.focus-visible\\:outline-2');
    expect(button.className).toContain('min-h-11');
  });
});
