import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ElementRef, isSignal, signal } from '@angular/core';
import type { WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { NgxMediaService, NgxRenderingEngine } from '@decaf-ts/for-angular';
import { TranslateModule } from '@ngx-translate/core';
import { GenuiPanelService } from '../../genui-panel.service';
import { provideGenui } from '../../genui.config';
import type { GenuiRenderContext } from '../../render-context';
import { GenuiFenceComponent } from './genui-fence.component';
import { genuiFenceTheme } from './theme';

const CONTEXT: GenuiRenderContext = {
  sessionId: 'session-1',
  blockId: 'block-1',
  specId: 'spec-1',
};

function mount(value: string, context: GenuiRenderContext = CONTEXT): ComponentFixture<GenuiFenceComponent> {
  const fixture = TestBed.createComponent(GenuiFenceComponent);
  fixture.componentRef.setInput('text', value);
  fixture.componentRef.setInput('context', context);
  fixture.detectChanges();
  fixture.detectChanges();
  return fixture;
}

function el(fixture: ComponentFixture<GenuiFenceComponent>): HTMLElement {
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

describe('GenuiFenceComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [GenuiFenceComponent, TranslateModule.forRoot()],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideGenui({ autoRelay: false }),
        mediaProvider(),
      ],
    });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('renders plain text without a block', () => {
    const fixture = mount('just some text');

    expect(el(fixture).querySelector('.genui-fence__text')?.textContent?.trim()).toBe('just some text');
    expect(el(fixture).querySelector('ngx-decaf-genui-block')).toBeNull();
  });

  it('renders a GenUI spec found inside a dsh-ui fence', () => {
    const fixture = mount(
      ['Before', '```dsh-ui', '{"items":[{"type":"callout","content":"from the fence"}]}', '```'].join('\n')
    );

    expect(el(fixture).querySelector('ngx-decaf-genui-block')).not.toBeNull();
    expect(el(fixture).querySelector('ngx-decaf-alert')?.textContent).toContain('from the fence');
  });

  it('renders a non-genui fence as text', () => {
    const value = '```json\n{"a":1}\n```';
    const fixture = mount(value);

    expect(el(fixture).querySelector('ngx-decaf-genui-block')).toBeNull();
    expect(el(fixture).querySelector('.genui-fence__text')?.textContent).toContain('```json');
  });

  it('falls back to a visible <pre> for an unresolved genui spec instead of crashing', () => {
    const fixture = mount(['```dsh-ui', 'definitely not json', '```'].join('\n'));

    const fallback = el(fixture).querySelector('.genui-fence__fallback');
    expect(fallback).not.toBeNull();
    expect(fallback?.tagName.toLowerCase()).toBe('pre');
    expect(fallback?.textContent).toContain('definitely not json');
    expect(el(fixture).querySelector('ngx-decaf-genui-block')).toBeNull();
  });

  it('publishes a panel spec to the session panel and shows the panel hint', () => {
    const panels = TestBed.inject(GenuiPanelService);
    const fixture = mount(
      [
        '```dsh-ui',
        '{"panel":true,"title":"Session panel","items":[{"type":"text","content":"panel body"}]}',
        '```',
      ].join('\n')
    );

    expect(el(fixture).querySelector('.genui-fence__panel')).not.toBeNull();
    expect(el(fixture).querySelector('ngx-decaf-genui-block')).toBeNull();
    expect(panels.forSession(CONTEXT.sessionId)).toMatchObject({
      title: 'Session panel',
      items: [{ type: 'text', content: 'panel body' }],
    });
  });

  it('forwards block actions through the fence action output', () => {
    const fixture = mount(['```dsh-ui', '{"items":[{"type":"button","label":"Go","action":"go"}]}', '```'].join('\n'));
    const emitted: string[] = [];
    fixture.componentInstance.action.subscribe((event) => emitted.push(event.name));

    (el(fixture).querySelector('.genui-button') as HTMLButtonElement).click();

    expect(emitted).toEqual(['go']);
  });

  it('renders multiple segments in document order', () => {
    const fixture = mount(
      ['lead-in', '```dsh-ui', '{"items":[{"type":"text","content":"segment"}]}', '```', 'tail'].join('\n')
    );

    const textSegments = Array.from(el(fixture).querySelectorAll('.genui-fence__text')).map((node) =>
      node.textContent?.trim()
    );
    expect(textSegments).toEqual(['lead-in', 'tail']);
    expect(el(fixture).querySelector('ngx-decaf-genui-block')).not.toBeNull();
  });

  describe('component contract', () => {
    it('renders the root slot on the wrapper from the theme constant', () => {
      const fixture = mount('just some text');

      const root = el(fixture).querySelector(`.${genuiFenceTheme.root}`);
      expect(root).not.toBeNull();
      expect(root?.tagName.toLowerCase()).toBe('div');
    });

    it('renders the text slot from the theme constant', () => {
      const fixture = mount('just some text');

      expect(el(fixture).querySelector(`.${genuiFenceTheme.text}`)?.textContent?.trim()).toBe('just some text');
    });

    it('renders the panel slot from the theme constant', () => {
      const fixture = mount(
        ['```dsh-ui', '{"panel":true,"items":[{"type":"text","content":"panel body"}]}', '```'].join('\n')
      );

      expect(el(fixture).querySelector(`.${genuiFenceTheme.panel}`)).not.toBeNull();
    });

    it('renders the fallback slot from the theme constant', () => {
      const fixture = mount(['```dsh-ui', 'definitely not json', '```'].join('\n'));

      expect(el(fixture).querySelector(`.${genuiFenceTheme.fallback}`)?.tagName.toLowerCase()).toBe('pre');
    });

    it('exposes the IDecafComponent surface, a generated uid and the caller class merge', () => {
      const fixture = mount('just some text');
      const component = fixture.componentInstance;

      for (const name of ['className', 'uid', 'locale', 'refreshing', 'enableDarkMode'] as const) {
        expect(isSignal(component[name]), name).toBe(true);
      }
      expect(isSignal(component.elementClass)).toBe(true);
      expect(component.uid()).toMatch(/^dcf-genui-fence-/);
      expect(component.elementClass()).toContain(genuiFenceTheme.root);

      fixture.componentRef.setInput('className', 'caller-class');
      fixture.detectChanges();
      const root = el(fixture).querySelector(`.${genuiFenceTheme.root}`)!;
      expect(root.classList.contains('caller-class')).toBe(true);
      expect(root.classList.contains(genuiFenceTheme.root)).toBe(true);
    });

    it('toggles the dark palette class from the media signal', () => {
      const fixture = mount('just some text');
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
      expect(NgxRenderingEngine.components('ngx-decaf-genui-fence').constructor).toBe(GenuiFenceComponent);
    });
  });
});
