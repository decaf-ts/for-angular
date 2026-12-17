import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { type Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideGenui } from '../genui.config';
import { GenuiActionProvenanceComponent } from './genui-action-provenance/genui-action-provenance.component';
import { GenuiBlockComponent } from './genui-block/genui-block.component';
import { GenuiFenceComponent } from './genui-fence/genui-fence.component';
import { GenuiNodeComponent } from './genui-node/genui-node.component';
import { GenuiPanelDockComponent } from './genui-panel-dock/genui-panel-dock.component';
import { GenuiVisualComponent } from './genui-visual/genui-visual.component';
import { GenuiDiagramComponent } from './genui-diagram/genui-diagram.component';
import { GenuiEchartComponent } from './genui-echart/genui-echart.component';
import { GenuiMapComponent } from './genui-map/genui-map.component';
import { GenuiMermaidComponent } from './genui-mermaid/genui-mermaid.component';
import { GenuiPlotComponent } from './genui-plot/genui-plot.component';
import { GenuiGanttComponent } from './genui-gantt/genui-gantt.component';
import { GenuiScheduleComponent } from './genui-schedule/genui-schedule.component';
import { GenuiSocialPostComponent } from './genui-social-post/genui-social-post.component';
import { GenuiScene3dComponent } from './genui-scene3d/genui-scene3d.component';
import { GenuiSvgComponent } from './genui-svg/genui-svg.component';

/**
 * Contract of `_genui-palette.scss` (BUG-10-12-2026-01): every gen-ui stylesheet carries the dark
 * `--decaf-*` vocabulary under `.dcf-palette-dark`, so a consumer of the published package gets dark
 * renderers without adding a global stylesheet.
 */
const DARK_TOKENS = [
  '--decaf-surface-color',
  '--decaf-surface-alt',
  '--decaf-border-color',
  '--decaf-text-color',
  '--decaf-muted-color',
  '--decaf-accent-color',
  '--decaf-on-accent-color',
  '--decaf-hover-color',
  '--decaf-tint-color',
  '--decaf-muted-strong-color',
  '--decaf-device-switch-active',
  '--decaf-device-switch-active-ink',
];

const COMPONENTS: Array<[string, Type<unknown>]> = [
  ['GenuiActionProvenanceComponent', GenuiActionProvenanceComponent],
  ['GenuiBlockComponent', GenuiBlockComponent],
  ['GenuiFenceComponent', GenuiFenceComponent],
  ['GenuiNodeComponent', GenuiNodeComponent],
  ['GenuiPanelDockComponent', GenuiPanelDockComponent],
  ['GenuiVisualComponent', GenuiVisualComponent],
  ['GenuiGanttComponent', GenuiGanttComponent],
  ['GenuiDiagramComponent', GenuiDiagramComponent],
  ['GenuiEchartComponent', GenuiEchartComponent],
  ['GenuiMapComponent', GenuiMapComponent],
  ['GenuiScheduleComponent', GenuiScheduleComponent],
  ['GenuiSocialPostComponent', GenuiSocialPostComponent],
  ['GenuiMermaidComponent', GenuiMermaidComponent],
  ['GenuiPlotComponent', GenuiPlotComponent],
  ['GenuiScene3dComponent', GenuiScene3dComponent],
  ['GenuiSvgComponent', GenuiSvgComponent],
];

function compiledStyles(component: Type<unknown>): string {
  const def = (component as unknown as { ɵcmp?: { styles?: string[] } }).ɵcmp;
  return (def?.styles ?? []).join('\n');
}

describe('gen-ui dark palette', () => {
  afterEach(() => {
    document.documentElement.classList.remove('dcf-palette-dark');
  });

  it.each(COMPONENTS)('%s stylesheet defines every dark token under .dcf-palette-dark', (_name, component) => {
    const css = compiledStyles(component);
    const darkRule = css.match(/\.dcf-palette-dark[^{]*\{([^}]*)\}/);
    expect(darkRule, `${_name} has no .dcf-palette-dark rule`).not.toBeNull();
    for (const token of DARK_TOKENS) {
      expect(darkRule![1], `${_name} misses ${token}`).toContain(`${token}:`);
    }
  });

  it('the light palette defines no --decaf-* token, so the light fallbacks stay in charge', () => {
    for (const [name, component] of COMPONENTS) {
      const withoutDark = compiledStyles(component).replace(/[^{}]*\.dcf-palette-dark[^{]*\{[^}]*\}/g, '');
      expect(withoutDark, `${name} defines a --decaf-* token outside the dark rule`).not.toMatch(/--decaf-[a-z-]+\s*:/);
    }
  });

  it('the block host resolves the dark surface only when <html> carries dcf-palette-dark', async () => {
    TestBed.configureTestingModule({
      imports: [GenuiBlockComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideGenui({ autoRelay: false })],
    });
    const fixture = TestBed.createComponent(GenuiBlockComponent);
    fixture.componentRef.setInput('spec', { items: [] });
    fixture.componentRef.setInput('context', { sessionId: 's', blockId: 'b', specId: 'p' });
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;

    expect(getComputedStyle(host).getPropertyValue('--decaf-surface-color').trim()).toBe('');

    document.documentElement.classList.add('dcf-palette-dark');
    expect(getComputedStyle(host).getPropertyValue('--decaf-surface-color').trim()).toBe('var(--dcf-color-gray-8)');
    fixture.destroy();
  });
});
