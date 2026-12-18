import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ElementRef, isSignal, signal } from '@angular/core';
import type { WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { NgxMediaService, NgxRenderingEngine } from '@decaf-ts/for-angular';
import { TranslateModule } from '@ngx-translate/core';
import { GenuiI18nService } from '../../i18n/genui-i18n';
import { provideGenui } from '../../genui.config';
import { GenuiPanelService } from '../../genui-panel.service';
import type { GenuiRenderContext } from '../../render-context';
import { GenuiPanelDockComponent } from './genui-panel-dock.component';
import { genuiPanelDockTheme } from './theme';

const CONTEXT: GenuiRenderContext = {
  sessionId: 'session-1',
  blockId: 'block-1',
  specId: 'spec-1',
};

function mount(context: GenuiRenderContext = CONTEXT): ComponentFixture<GenuiPanelDockComponent> {
  const fixture = TestBed.createComponent(GenuiPanelDockComponent);
  fixture.componentRef.setInput('context', context);
  fixture.detectChanges();
  fixture.detectChanges();
  return fixture;
}

function el(fixture: ComponentFixture<GenuiPanelDockComponent>): HTMLElement {
  return fixture.nativeElement as HTMLElement;
}

let mediaDark: WritableSignal<boolean>;

/** Media-service stub: records the dark signal and toggles the class on the host. */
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

describe('GenuiPanelDockComponent', () => {
  let panels: GenuiPanelService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [GenuiPanelDockComponent, TranslateModule.forRoot()],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideGenui({ autoRelay: false }),
        mediaProvider(),
      ],
    });
    panels = TestBed.inject(GenuiPanelService);
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('renders the empty state when the session has no panel', () => {
    const fixture = mount();

    expect(el(fixture).querySelector('.genui-panel__empty')).not.toBeNull();
    expect(el(fixture).querySelector('ngx-decaf-genui-block')).toBeNull();
  });

  it('renders the published panel title and body', () => {
    panels.publish(CONTEXT.sessionId, {
      title: 'Session panel',
      items: [{ type: 'callout', content: 'panel body' }],
    });
    const fixture = mount();

    expect(el(fixture).querySelector('.genui-panel__title')?.textContent?.trim()).toBe('Session panel');
    expect(el(fixture).querySelector('ngx-decaf-genui-block')).not.toBeNull();
    expect(el(fixture).querySelector('ngx-decaf-alert')?.textContent).toContain('panel body');
  });

  it('clears the panel and emits closed on close', () => {
    panels.publish(CONTEXT.sessionId, { items: [{ type: 'text', content: 'body' }] });
    const fixture = mount();
    let closed = 0;
    fixture.componentInstance.closed.subscribe(() => (closed += 1));

    (el(fixture).querySelector('.genui-panel__close button') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(closed).toBe(1);
    expect(panels.forSession(CONTEXT.sessionId)).toBeNull();
    expect(el(fixture).querySelector('.genui-panel__empty')).not.toBeNull();
  });

  describe('component contract', () => {
    // Independent expected values: a changed theme value must fail the DOM assertions below, not
    // only agree with itself through the constant.
    const EXPECTED_HOOKS = {
      root: 'genui-panel',
      header: 'genui-panel__header',
      badge: 'genui-panel__badge',
      title: 'genui-panel__title',
      close: 'genui-panel__close',
      body: 'genui-panel__body',
      empty: 'genui-panel__empty',
    } as const;

    const SLOTS = [
      ['root', 'aside'],
      ['header', 'header'],
      ['badge', 'ngx-decaf-badge'],
      ['title', 'h3'],
      ['close', 'ngx-decaf-button'],
      ['body', 'div'],
      ['empty', 'p'],
    ] as const;

    it('declares the published hook for every theme slot', () => {
      expect(genuiPanelDockTheme).toEqual(EXPECTED_HOOKS);
    });

    it.each(SLOTS)('renders the %s slot with its literal hook', (slot, tag) => {
      const fixture = mount();
      const node = el(fixture).querySelector(`.${EXPECTED_HOOKS[slot]}`);

      expect(node).not.toBeNull();
      expect(node?.classList.contains(EXPECTED_HOOKS[slot])).toBe(true);
      expect(node?.tagName.toLowerCase()).toBe(tag);
    });

    it('names the close control with the localized close label', () => {
      const fixture = mount();

      expect(el(fixture).querySelector(`.${EXPECTED_HOOKS.close} button`)?.getAttribute('aria-label')).toBe(
        'Close panel'
      );
    });

    it('renders the body slot around the docked block when a panel is published', () => {
      panels.publish(CONTEXT.sessionId, { items: [{ type: 'text', content: 'panel body' }] });
      const fixture = mount();
      const body = el(fixture).querySelector(`.${genuiPanelDockTheme.body}`);

      expect(body).not.toBeNull();
      expect(body?.querySelector('ngx-decaf-genui-block')).not.toBeNull();
      expect(el(fixture).querySelector(`.${genuiPanelDockTheme.empty}`)).toBeNull();
    });

    it('exposes the IDecafComponent surface, a generated uid and the caller class merge', () => {
      const fixture = mount();
      const component = fixture.componentInstance;

      for (const name of ['className', 'uid', 'locale', 'refreshing', 'enableDarkMode'] as const) {
        expect(isSignal(component[name]), name).toBe(true);
      }
      expect(isSignal(component.elementClass)).toBe(true);
      expect(component.uid()).toMatch(/^dcf-genui-panel-dock-/);
      expect(component.elementClass()).toContain(genuiPanelDockTheme.root);

      fixture.componentRef.setInput('className', 'caller-class');
      fixture.detectChanges();
      const root = el(fixture).querySelector(`.${genuiPanelDockTheme.root}`)!;
      expect(root.classList.contains('caller-class')).toBe(true);
      expect(root.classList.contains(genuiPanelDockTheme.root)).toBe(true);
    });

    it('toggles the dark palette class from the media signal', () => {
      const fixture = mount();
      const host = el(fixture);

      expect(host.classList.contains('dcf-palette-dark')).toBe(false);
      mediaDark.set(true);
      fixture.detectChanges();
      expect(host.classList.contains('dcf-palette-dark')).toBe(true);
      fixture.componentRef.setInput('enableDarkMode', false);
      fixture.detectChanges();
      expect(host.classList.contains('dcf-palette-dark')).toBe(false);
    });

    it('registers with the rendering engine under its tag', () => {
      expect(NgxRenderingEngine.components('ngx-decaf-genui-panel-dock').constructor).toBe(
        GenuiPanelDockComponent
      );
    });

    it('renders the Portuguese panel labels after the locale override', () => {
      TestBed.inject(GenuiI18nService).setLocale('pt');
      const fixture = mount();
      const component = fixture.componentInstance;

      expect(component.title).toBe('Painel GenUI');
      expect(component.badge).toBe('Painel');
      expect(component.closeLabel).toBe('Fechar painel');
      expect(component.emptyText).toBe('O painel está vazio.');
      expect(el(fixture).querySelector(`.${genuiPanelDockTheme.badge}`)?.textContent?.trim()).toBe('Painel');
      expect(el(fixture).querySelector(`.${genuiPanelDockTheme.empty}`)?.textContent?.trim()).toBe(
        'O painel está vazio.'
      );
    });
  });
});
