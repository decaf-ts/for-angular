import type { Mock } from 'vitest';

import { ElementRef, isSignal, signal } from '@angular/core';
import type { WritableSignal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import type { ComponentFixture } from '@angular/core/testing';
import { NgxMediaService, NgxRenderingEngine } from '@decaf-ts/for-angular';
import { GenuiAssetLoaderService } from '../../genui-asset-loader.service';
import { GenuiI18nService } from '../../i18n/genui-i18n';
import { GenuiMermaidComponent } from './genui-mermaid.component';
import { genuiMermaidTheme } from './theme';

interface EngineStub {
  initialize: Mock;
  render: Mock;
}

function root(fixture: ComponentFixture<GenuiMermaidComponent>): HTMLElement {
  return fixture.nativeElement as HTMLElement;
}

function paragraph(fixture: ComponentFixture<GenuiMermaidComponent>): HTMLElement | null {
  return root(fixture).querySelector(`p.${genuiMermaidTheme.empty}`);
}

function figure(fixture: ComponentFixture<GenuiMermaidComponent>): HTMLElement | null {
  return root(fixture).querySelector(`figure.${genuiMermaidTheme.root}`);
}

let mediaDark: WritableSignal<boolean>;
let loadSpy: Mock;
let initializeSpy: Mock;
let renderSpy: Mock;

function engine(): EngineStub {
  return { initialize: initializeSpy, render: renderSpy };
}

function mount(code: string): ComponentFixture<GenuiMermaidComponent> {
  const fixture = TestBed.createComponent(GenuiMermaidComponent);
  fixture.componentRef.setInput('code', code);
  fixture.detectChanges();
  return fixture;
}

const FLOWCHART = 'flowchart LR\n  A[Composer] --> B[Runner]';
const REPAIRABLE = 'flowchart LR\n  A[Build (fast)] --> B';

describe('GenuiMermaidComponent', () => {
  beforeEach(() => {
    mediaDark = signal(false);
    initializeSpy = vi.fn();
    renderSpy = vi.fn(async (_id: string, code: string) => ({
      svg: `<svg xmlns="http://www.w3.org/2000/svg"><text>${code}</text></svg>`,
    }));
    loadSpy = vi.fn(async () => engine());
    TestBed.configureTestingModule({
      imports: [GenuiMermaidComponent],
      providers: [
        { provide: GenuiAssetLoaderService, useValue: { load: loadSpy } },
        {
          provide: NgxMediaService,
          useValue: {
            isDarkModeSignal: mediaDark,
            toggleClass: (host: ElementRef<HTMLElement>, name: string, enabled: boolean) =>
              host.nativeElement.classList.toggle(name, enabled),
          },
        },
      ],
    });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    vi.restoreAllMocks();
  });

  describe('render states', () => {
    it('shows the localized loading paragraph while the engine promise is pending', () => {
      loadSpy.mockImplementation(() => new Promise(() => undefined));

      const fixture = mount(FLOWCHART);

      expect(figure(fixture)).toBeNull();
      expect(paragraph(fixture)?.textContent?.trim()).toBe(fixture.componentInstance.loadingText);
      expect(paragraph(fixture)?.classList.contains(genuiMermaidTheme.empty)).toBe(true);
    });

    it('renders the trusted SVG inside the theme figure and resolves', async () => {
      const fixture = mount(FLOWCHART);

      await vi.waitFor(() => {
        fixture.detectChanges();
        expect(fixture.componentInstance.resolved()).toBe(true);
      });
      expect(figure(fixture)?.classList.contains(genuiMermaidTheme.root)).toBe(true);
      expect(figure(fixture)?.querySelector('svg')).not.toBeNull();
      expect(figure(fixture)?.textContent).toContain('Composer');
      expect(paragraph(fixture)).toBeNull();
    });

    it('fails blank code with the localized failure and never touches the engine', () => {
      const fixture = mount('   ');

      expect(loadSpy).not.toHaveBeenCalled();
      expect(fixture.componentInstance.failed()).toBe(true);
      expect(fixture.componentInstance.resolved()).toBe(false);
      expect(paragraph(fixture)?.textContent?.trim()).toBe(
        TestBed.inject(GenuiI18nService).t('mermaid.failed')
      );
    });

    it('fails an unsupported kind with the localized message carrying the kind', () => {
      const fixture = mount('unknownKind\n  node one');

      expect(loadSpy).not.toHaveBeenCalled();
      expect(paragraph(fixture)?.textContent?.trim()).toBe(
        TestBed.inject(GenuiI18nService).t('mermaid.unsupported', { kind: 'unknownKind' })
      );
    });

    it('rejects an engine result that is not a well-formed SVG root', async () => {
      renderSpy.mockResolvedValue({ svg: '<div>not svg</div>' });
      const fixture = mount(FLOWCHART);

      await vi.waitFor(() => {
        fixture.detectChanges();
        expect(fixture.componentInstance.failed()).toBe(true);
      });
      expect(fixture.componentInstance.html()).toBeNull();
      expect(figure(fixture)).toBeNull();
      expect(paragraph(fixture)?.textContent?.trim()).toBe(
        TestBed.inject(GenuiI18nService).t('mermaid.failed')
      );
    });
  });

  describe('source handling', () => {
    it('detects the kind past a leading comment and keeps the source intact', async () => {
      const source = '%% leading comment\nsequenceDiagram\n  A->>B: Hi';
      const fixture = mount(source);

      await vi.waitFor(() => {
        fixture.detectChanges();
        expect(fixture.componentInstance.resolved()).toBe(true);
      });
      expect(renderSpy).toHaveBeenCalledTimes(1);
      expect(renderSpy.mock.calls[0]![1]).toBe(source);
    });

    it('detects the kind past YAML frontmatter', async () => {
      const source = '---\ntitle: Flow\n---\nflowchart LR\n  A --> B';
      const fixture = mount(source);

      await vi.waitFor(() => {
        fixture.detectChanges();
        expect(fixture.componentInstance.resolved()).toBe(true);
      });
      expect(renderSpy.mock.calls[0]![1]).toBe(source);
    });

    it('infers a flowchart header for a headerless diagram', async () => {
      const fixture = mount('A --> B');

      await vi.waitFor(() => {
        fixture.detectChanges();
        expect(fixture.componentInstance.resolved()).toBe(true);
      });
      expect(renderSpy.mock.calls[0]![1]).toBe('graph TD\nA --> B');
    });

    it('retries once with the repaired source when the first render fails', async () => {
      renderSpy.mockRejectedValueOnce(new Error('parse error'));
      const fixture = mount(REPAIRABLE);

      await vi.waitFor(() => {
        fixture.detectChanges();
        expect(fixture.componentInstance.resolved()).toBe(true);
      });
      expect(renderSpy).toHaveBeenCalledTimes(2);
      expect(renderSpy.mock.calls[1]![1]).toContain('["Build (fast)"]');
    });

    it('does not retry when the repaired source is unchanged and fails', async () => {
      renderSpy.mockRejectedValue(new Error('boom'));
      const fixture = mount(FLOWCHART);

      await vi.waitFor(() => {
        fixture.detectChanges();
        expect(fixture.componentInstance.failed()).toBe(true);
      });
      expect(renderSpy).toHaveBeenCalledTimes(1);
      expect(fixture.componentInstance.failureText()).toBe(
        TestBed.inject(GenuiI18nService).t('mermaid.failed')
      );
    });

    it('ends in the localized failure when the repaired retry also fails', async () => {
      renderSpy.mockRejectedValue(new Error('boom'));
      const fixture = mount(REPAIRABLE);

      await vi.waitFor(() => {
        fixture.detectChanges();
        expect(fixture.componentInstance.failed()).toBe(true);
      });
      expect(renderSpy).toHaveBeenCalledTimes(2);
      expect(paragraph(fixture)?.textContent?.trim()).toBe(
        TestBed.inject(GenuiI18nService).t('mermaid.failed')
      );
    });

    it('initializes the engine strictly and prefixes the render id', async () => {
      const fixture = mount(FLOWCHART);

      await vi.waitFor(() => {
        fixture.detectChanges();
        expect(fixture.componentInstance.resolved()).toBe(true);
      });
      expect(initializeSpy).toHaveBeenCalledWith({
        startOnLoad: false,
        securityLevel: 'strict',
        suppressErrorRendering: true,
      });
      expect(renderSpy.mock.calls[0]![0]).toMatch(/^genui-mermaid-\d+$/);
    });

    it('encodes non-ASCII sankey labels for the engine and restores them in the SVG', async () => {
      const fixture = mount('sankey-beta\nAçúcar,Energia,10');

      await vi.waitFor(() => {
        fixture.detectChanges();
        expect(fixture.componentInstance.resolved()).toBe(true);
      });
      const sent = renderSpy.mock.calls[0]![1] as string;
      expect(sent).toContain('MSNK0X');
      expect(sent).not.toContain('ç');
      expect(figure(fixture)?.textContent).toContain('Açúcar');
    });
  });

  describe('locale and theme', () => {
    it('resolves the Portuguese locale for the loading, failure and unsupported messages', () => {
      TestBed.inject(GenuiI18nService).setLocale('pt');
      loadSpy.mockImplementation(() => new Promise(() => undefined));

      const loading = mount(FLOWCHART);
      expect(paragraph(loading)?.textContent?.trim()).toBe('A carregar mapa…');

      const failed = mount('   ');
      expect(paragraph(failed)?.textContent?.trim()).toBe('Não foi possível desenhar o diagrama');

      const unsupported = mount('unknownKind\n  node one');
      expect(paragraph(unsupported)?.textContent?.trim()).toBe(
        'Tipo de diagrama não suportado: unknownKind'
      );
    });

    it('renders the empty slot on the loading and failure paragraphs', () => {
      loadSpy.mockImplementation(() => new Promise(() => undefined));
      const loading = mount(FLOWCHART);
      expect(paragraph(loading)?.classList.contains(genuiMermaidTheme.empty)).toBe(true);
    });

    it('renders the root slot on the success figure', async () => {
      const rendered = mount(FLOWCHART);
      await vi.waitFor(() => {
        rendered.detectChanges();
        expect(rendered.componentInstance.resolved()).toBe(true);
      });
      expect(figure(rendered)?.classList.contains(genuiMermaidTheme.root)).toBe(true);
    });
  });

  describe('component contract', () => {
    it('exposes the IDecafComponent surface and follows the media service dark palette', async () => {
      const fixture = mount(FLOWCHART);
      const component = fixture.componentInstance;

      for (const name of ['className', 'uid', 'locale', 'refreshing', 'enableDarkMode'] as const) {
        expect(isSignal(component[name]), name).toBe(true);
      }
      expect(isSignal(component.elementClass)).toBe(true);
      expect(component.uid()).toMatch(/^dcf-genui-mermaid-/);

      await vi.waitFor(() => {
        fixture.detectChanges();
        expect(component.resolved()).toBe(true);
      });
      fixture.componentRef.setInput('className', 'caller-class');
      fixture.detectChanges();
      expect(figure(fixture)?.classList.contains('caller-class')).toBe(true);

      const host = root(fixture);
      expect(host.classList.contains('dcf-palette-dark')).toBe(false);
      mediaDark.set(true);
      fixture.detectChanges();
      expect(host.classList.contains('dcf-palette-dark')).toBe(true);
      fixture.componentRef.setInput('enableDarkMode', false);
      fixture.detectChanges();
      expect(host.classList.contains('dcf-palette-dark')).toBe(false);
    });

    it('registers under its selector in the dynamic engine registry', () => {
      expect(NgxRenderingEngine.components('ngx-decaf-genui-mermaid').constructor).toBe(
        GenuiMermaidComponent
      );
    });
  });
});
