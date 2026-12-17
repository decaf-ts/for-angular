import { readFileSync } from 'fs';
import { join } from 'path';

import { ElementRef, isSignal, signal } from '@angular/core';
import type { WritableSignal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import type { ComponentFixture } from '@angular/core/testing';
import { NgxMediaService, NgxRenderingEngine } from '@decaf-ts/for-angular';
import { GenuiI18nService } from '../../i18n/genui-i18n';
import type { GenuiNode, GenuiPlot } from '../../types';
import { GenuiPlotComponent } from './genui-plot.component';
import { genuiPlotTheme } from './theme';

/** The documented surface-aware default series token chains, index for index. */
const PALETTE = [
  'var(--dsl-g-chart-1, var(--dsw-alias-chart-1, var(--decaf-accent-color, var(--dcf-color-secondary))))',
  'var(--dsl-g-chart-2, var(--dsw-alias-chart-2, var(--dcf-color-success-shade)))',
  'var(--dsl-g-chart-3, var(--dsw-alias-chart-3, color-mix(in srgb, var(--dcf-color-warning-shade) 85%, var(--dcf-color-contrast-black))))',
  'var(--dsl-g-chart-4, var(--dsw-alias-chart-4, var(--genui-plot-chart-4, var(--dcf-color-primary))))',
  'var(--dsl-g-chart-5, var(--dsw-alias-chart-5, var(--dcf-color-tertiary)))',
  'var(--dsl-g-chart-6, var(--dsw-alias-chart-6, var(--dcf-color-danger)))',
];

/** The dark-surface lift of the primary ink, keeping WCAG 2.2 SC 1.4.11 3:1. */
const DARK_OVERRIDE =
  '--genui-plot-chart-4: color-mix(in srgb, var(--dcf-color-primary) 55%, var(--dcf-color-contrast-white));';

const WAVES: GenuiPlot = {
  type: 'plot',
  title: 'Waveforms',
  series: [
    { expr: 'sin(x)', label: 'sin(x)', kind: 'line' },
    { expr: 'cos(x)', label: 'cos(x)', kind: 'area' },
    { expr: '0.5 * sin(2 * x)', label: 'half wave', kind: 'scatter' },
  ],
};

function root(fixture: ComponentFixture<GenuiPlotComponent>): HTMLElement {
  return fixture.nativeElement as HTMLElement;
}

function figure(fixture: ComponentFixture<GenuiPlotComponent>): HTMLElement | null {
  return root(fixture).querySelector(`figure.${genuiPlotTheme.root}`);
}

function paragraph(fixture: ComponentFixture<GenuiPlotComponent>): HTMLElement | null {
  return root(fixture).querySelector(`p.${genuiPlotTheme.empty}`);
}

function mount(node: GenuiPlot): ComponentFixture<GenuiPlotComponent> {
  const fixture = TestBed.createComponent(GenuiPlotComponent);
  fixture.componentRef.setInput('node', node as unknown as GenuiNode);
  fixture.detectChanges();
  return fixture;
}

function expectSlotRendered(fixture: ComponentFixture<GenuiPlotComponent>, slot: string, label: string): void {
  const tokens = slot.split(' ').filter(Boolean);
  const match = Array.from(root(fixture).querySelectorAll('*')).find((node) =>
    tokens.every((token) => node.classList.contains(token))
  );
  expect(match, `slot ${label} (${slot}) is not rendered`).not.toBeUndefined();
}

function stylesheetText(): string {
  return readFileSync(
    join(process.cwd(), 'src/gen-ui/components/genui-plot/genui-plot.component.scss'),
    'utf8'
  );
}

let mediaDark: WritableSignal<boolean>;

describe('GenuiPlotComponent', () => {
  beforeEach(() => {
    mediaDark = signal(false);
    TestBed.configureTestingModule({
      imports: [GenuiPlotComponent],
      providers: [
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

  describe('fallback states', () => {
    it('renders the localized plot.failed fallback for an empty series list', () => {
      const fixture = mount({ type: 'plot', title: 'Empty', series: [] });

      expect(figure(fixture)).toBeNull();
      expect(paragraph(fixture)?.textContent?.trim()).toBe(
        TestBed.inject(GenuiI18nService).t('plot.failed')
      );
      expect(paragraph(fixture)?.classList.contains(genuiPlotTheme.empty)).toBe(true);
    });

    it('renders the localized fallback when every expression fails to compile', () => {
      const fixture = mount({ type: 'plot', series: [{ expr: 'sin(' }] });

      expect(fixture.componentInstance.series()).toEqual([]);
      expect(paragraph(fixture)?.textContent?.trim()).toBe(
        TestBed.inject(GenuiI18nService).t('plot.failed')
      );
    });
  });

  describe('figure rendering', () => {
    it('renders the figure, title, accessible SVG and legend', () => {
      const fixture = mount(WAVES);
      const fig = figure(fixture);

      expect(fig).not.toBeNull();
      expect(fig?.querySelector('figcaption')?.textContent?.trim()).toBe('Waveforms');
      const svg = fig?.querySelector('svg[role="img"]');
      expect(svg?.getAttribute('viewBox')).toBe('0 0 100 60');
      expect(svg?.getAttribute('preserveAspectRatio')).toBe('none');
      expect(svg?.getAttribute('aria-label')).toBe('Waveforms');
      const items = fig?.querySelectorAll(`ul.${genuiPlotTheme.legend} li`);
      expect(items).toHaveLength(3);
      expect(Array.from(items ?? []).map((item) => item.textContent?.trim())).toEqual([
        'sin(x)',
        'cos(x)',
        'half wave',
      ]);
    });

    it('falls back to the plot aria label without a title and to the expression label', () => {
      const fixture = mount({ type: 'plot', series: [{ expr: 'x * 2' }] });

      expect(figure(fixture)?.querySelector('figcaption')).toBeNull();
      expect(figure(fixture)?.querySelector('svg[role="img"]')?.getAttribute('aria-label')).toBe('plot');
      expect(figure(fixture)?.querySelector(`ul.${genuiPlotTheme.legend} li`)?.textContent?.trim()).toBe(
        'x * 2'
      );
    });
  });

  describe('sampling and projection', () => {
    it('samples 160 points per series inside the default projection box', () => {
      const fixture = mount(WAVES);

      const series = fixture.componentInstance.series();
      expect(series).toHaveLength(3);
      for (const entry of series) {
        expect(entry.points).toHaveLength(160);
        for (const [x, y] of entry.points) {
          expect(x).toBeGreaterThanOrEqual(0);
          expect(x).toBeLessThanOrEqual(100);
          expect(y).toBeGreaterThanOrEqual(2);
          expect(y).toBeLessThanOrEqual(58);
        }
      }
      expect(series[0]!.points[0]![0]).toBeCloseTo(0, 5);
      expect(series[0]!.points[159]![0]).toBeCloseTo(100, 5);
      expect(series[0]!.path.startsWith('M ')).toBe(true);
      expect(series[0]!.path).toContain('L ');
    });

    it('honours custom x and y bounds', () => {
      const fixture = mount({
        type: 'plot',
        xMin: -3,
        xMax: 3,
        yMin: 0,
        yMax: 9,
        series: [{ expr: 'x * x' }],
      });

      const entry = fixture.componentInstance.series()[0]!;
      expect(entry.points[0]![0]).toBeCloseTo(0, 5);
      expect(entry.points[0]![1]).toBeCloseTo(2, 5);
      expect(entry.points[79]![1]).toBeCloseTo(58, 1);
      expect(entry.points[159]![0]).toBeCloseTo(100, 5);
      expect(entry.points[159]![1]).toBeCloseTo(2, 5);
    });

    it('binds series parameters into the sampled expression', () => {
      const fixture = mount({
        type: 'plot',
        series: [{ expr: 'a * sin(x)', params: [{ name: 'a', value: 2 }] }],
      });

      const ys = fixture.componentInstance.series()[0]!.points.map(([, y]) => y);
      // The SVG y axis is inverted: the sampled maximum paints at the top (2) and the minimum at the bottom (58).
      expect(Math.min(...ys)).toBeCloseTo(2, 1);
      expect(Math.max(...ys)).toBeCloseTo(58, 1);
    });
  });

  describe('series kinds and colors', () => {
    it('renders line and area as open paths and scatter as circles', () => {
      const fixture = mount(WAVES);
      const fig = figure(fixture)!;

      const paths = Array.from(fig.querySelectorAll('svg path'));
      expect(paths).toHaveLength(2);
      for (const path of paths) {
        expect(path.getAttribute('fill')).toBe('none');
        expect(path.getAttribute('stroke-width')).toBe('1.2');
        expect(path.getAttribute('vector-effect')).toBe('non-scaling-stroke');
        expect((path.getAttribute('d') ?? '').toLowerCase()).not.toContain('z');
      }
      const circles = fig.querySelectorAll('svg circle');
      expect(circles).toHaveLength(160);
      expect(circles[0]?.getAttribute('r')).toBe('0.7');
    });

    it('keeps an explicit color over the default token palette cycle', () => {
      const fixture = mount({
        type: 'plot',
        series: [{ expr: 'sin(x)', color: '#abcdef' }, { expr: 'cos(x)' }],
      });

      const series = fixture.componentInstance.series();
      expect(series[0]!.color).toBe('#abcdef');
      expect(series[1]!.color).toBe(PALETTE[1]);
      const path = figure(fixture)?.querySelector('svg path');
      expect((path?.getAttribute('style') ?? '').toLowerCase()).toMatch(
        /stroke[^;]*(#abcdef|rgb\(171,\s*205,\s*239\))/
      );
      const swatch = figure(fixture)?.querySelector(`span.${genuiPlotTheme.swatch}`);
      expect((swatch?.getAttribute('style') ?? '').toLowerCase()).toMatch(
        /background[^;]*(#abcdef|rgb\(171,\s*205,\s*239\))/
      );
    });

    it('cycles the six documented token chains and wraps at index six', () => {
      const fixture = mount({
        type: 'plot',
        series: [
          { expr: 'sin(x) + 0.1' },
          { expr: 'sin(x) + 0.2' },
          { expr: 'sin(x) + 0.3' },
          { expr: 'sin(x) + 0.4' },
          { expr: 'sin(x) + 0.5' },
          { expr: 'sin(x) + 0.6' },
          { expr: 'sin(x) + 0.7' },
        ],
      });

      const colors = fixture.componentInstance.series().map((entry) => entry.color);
      expect(colors).toEqual([...PALETTE, PALETTE[0]]);
    });
  });

  describe('locale and stylesheet', () => {
    it('resolves the Portuguese locale for the fallback', () => {
      TestBed.inject(GenuiI18nService).setLocale('pt');

      const fixture = mount({ type: 'plot', series: [] });

      expect(paragraph(fixture)?.textContent?.trim()).toBe('Não foi possível desenhar o gráfico');
    });

    it('compiles the palette mixin and carries no off-palette literal in the stylesheet', () => {
      const scss = stylesheetText();
      expect(scss).toContain('@use "../genui-palette"');
      expect(scss).toContain('genui-palette.dark-palette');
      expect(scss).toContain('height: 220px');
      const offPalette = (scss.match(/#[0-9a-fA-F]{3,8}\b/g) ?? []).filter(
        (hex) => !['#fff', '#ffffff', '#000', '#000000'].includes(hex.toLowerCase())
      );
      expect(offPalette).toEqual([]);
      expect(scss).not.toMatch(/(?:rgba?|hsla?)\(/);
    });

    it('ships the --genui-plot-chart-4 dark override between the palette mixin and the svg rule', () => {
      const scss = stylesheetText();

      expect(scss).toContain(':host-context(.dcf-palette-dark)');
      expect(scss).toContain(DARK_OVERRIDE);
      expect(scss.indexOf('genui-palette.dark-palette')).toBeLessThan(
        scss.indexOf(DARK_OVERRIDE)
      );
      expect(scss.indexOf(DARK_OVERRIDE)).toBeLessThan(scss.indexOf('.genui-plot svg'));
    });
  });

  describe('theme slots', () => {
    it('renders every slot through the rendered DOM', () => {
      const empty = mount({ type: 'plot', series: [] });
      expectSlotRendered(empty, genuiPlotTheme.empty, 'empty');

      const fixture = mount(WAVES);
      expectSlotRendered(fixture, genuiPlotTheme.root, 'root');
      expectSlotRendered(fixture, genuiPlotTheme.legend, 'legend');
      expectSlotRendered(fixture, genuiPlotTheme.swatch, 'swatch');
    });
  });

  describe('component contract', () => {
    it('exposes the IDecafComponent surface and follows the media service dark palette', () => {
      const fixture = mount(WAVES);
      const component = fixture.componentInstance;

      for (const name of ['className', 'uid', 'locale', 'refreshing', 'enableDarkMode'] as const) {
        expect(isSignal(component[name]), name).toBe(true);
      }
      expect(isSignal(component.elementClass)).toBe(true);
      expect(component.uid()).toMatch(/^dcf-genui-plot-/);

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
      expect(NgxRenderingEngine.components('ngx-decaf-genui-plot').constructor).toBe(GenuiPlotComponent);
    });
  });
});
