import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { builderDashboardTheme } from '../builders/dashboard/theme';
import { calendarTheme } from '../calendar/components/calendar/theme';
import { cronBuilderTheme } from '../cron/components/cron-builder/theme';
import { ganttTheme } from '../gantt/components/gantt/theme';
import { kanbanBoardTheme } from '../kanban/components/kanban-board/theme';
import { scannerTheme } from '../scanner/scanner/theme';
import { scrumBacklogTheme } from '../scrum/components/scrum-backlog/theme';
import { sprintSelectorTheme } from '../scrum/components/sprint-selector/theme';
import { GRAPH_DESIGN_TOKEN_VALUES } from '../diagrams/components/graph/tokens/graph-design.tokens';
import {
  buildApexBarOptions,
  buildApexLineOptions,
  buildApexPieOptions,
  buildApexRadarOptions,
  buildApexRadialOptions,
  type IApexPalette,
} from '../charts/components/apex/apex-options';

const root = process.cwd();
const read = (path: string): string => readFileSync(join(root, path), 'utf8');
const tokens = (value: string): string[] => value.split(/\s+/).filter(Boolean);

describe('entry control slots follow the control token', () => {
  it('calendar nav, today and day cells drop the touch-target class and read --dcf-control-height', () => {
    expect(tokens(calendarTheme.nav)).toContain('size-(--dcf-control-height)');
    expect(tokens(calendarTheme.today)).toContain('min-h-(--dcf-control-height)');
    expect(tokens(calendarTheme.day)).toContain('min-h-(--dcf-control-height)');
    for (const slot of [calendarTheme.nav, calendarTheme.today, calendarTheme.day]) {
      expect(slot).not.toContain('dcf-touch-target');
      expect(tokens(slot)).not.toContain('min-h-11');
      expect(tokens(slot)).not.toContain('min-w-11');
    }
    expect(calendarTheme.day).not.toContain('max-[640px]:min-h-10');
  });

  it('cron raw inputs use the token height with no vertical padding', () => {
    for (const slot of [cronBuilderTheme.presetInput, cronBuilderTheme.fieldInput]) {
      expect(tokens(slot)).toContain('h-(--dcf-control-height)');
      expect(tokens(slot)).not.toContain('py-2');
    }
  });

  it('gantt view buttons are token-sized and toolbarEdit/retry carry no fixed min-h-8', () => {
    expect(tokens(ganttTheme.view)).toContain('min-h-(--dcf-control-height)');
    expect(tokens(ganttTheme.view)).toContain('min-w-(--dcf-control-height)');
    for (const slot of [ganttTheme.toolbarEdit, ganttTheme.retry]) {
      expect(tokens(slot)).not.toContain('min-h-8');
      expect(tokens(slot)).not.toContain('min-w-8');
    }
    expect(tokens(ganttTheme.view)).not.toContain('min-h-8');
    expect(tokens(ganttTheme.view)).not.toContain('min-w-8');
  });

  it('kanban retry drops dcf-touch-target and reads the token min width/height', () => {
    expect(tokens(kanbanBoardTheme.retry)).toContain('min-h-(--dcf-control-height)');
    expect(tokens(kanbanBoardTheme.retry)).toContain('min-w-(--dcf-control-height)');
    expect(kanbanBoardTheme.retry).not.toContain('dcf-touch-target');
    expect(tokens(kanbanBoardTheme.retry)).not.toContain('min-h-11');
    expect(tokens(kanbanBoardTheme.retry)).not.toContain('min-w-11');
  });

  it('scanner controls drop dcf-touch-target and read the token height', () => {
    expect(tokens(scannerTheme.iconButton)).toContain('size-(--dcf-control-height)');
    for (const slot of [scannerTheme.textButton, scannerTheme.primaryButton, scannerTheme.secondaryButton]) {
      expect(tokens(slot)).toContain('min-h-(--dcf-control-height)');
    }
    expect(tokens(scannerTheme.input)).toContain('h-(--dcf-control-height)');
    expect(scannerTheme.input).not.toContain('py-2');
    for (const slot of [
      scannerTheme.iconButton,
      scannerTheme.textButton,
      scannerTheme.primaryButton,
      scannerTheme.secondaryButton,
    ]) {
      expect(slot).not.toContain('dcf-touch-target');
    }
  });

  it('builders edit button reads the token height and its label never wraps', () => {
    expect(tokens(builderDashboardTheme.editButton)).toContain('min-h-(--dcf-control-height)');
    expect(tokens(builderDashboardTheme.editButton)).not.toContain('py-2');
    expect(tokens(builderDashboardTheme.editButtonLabel)).toContain('whitespace-nowrap');
  });

  it('scrum wrapper slots drop the inert min-h-11', () => {
    expect(tokens(sprintSelectorTheme.control)).not.toContain('min-h-11');
    expect(tokens(scrumBacklogTheme.control)).not.toContain('min-h-11');
  });

  it('storyboard bubble action buttons use the small control formula and text-xs', () => {
    const scss = read('src/storyboard/components/storyboard-tutorial/storyboard-tutorial.component.scss');
    const block = /\.dcf-storyboard-tutorial__bubble-button\s*\{([^}]*)\}/.exec(scss)?.[1] ?? '';
    expect(block).toMatch(/min-height:\s*calc\(var\(--dcf-control-height\)\s*-\s*0\.5rem\);/);
    expect(block).toMatch(/font-size:\s*var\(--text-xs\);/);
    expect(block).not.toMatch(/padding:\s*0\.3rem 0\.7rem/);
    const close = /\.dcf-storyboard-tutorial__bubble-button\.dcf-storyboard-tutorial__bubble-close\s*\{([^}]*)\}/.exec(
      scss
    )?.[1];
    expect(close).toMatch(/min-height:\s*0;/);
    expect(close).not.toMatch(/var\(--dcf-control-height\)/);
  });
});

describe('entry typography follows the derived scale', () => {
  it('builders dashboard uses text-sm/text-xs instead of the fixed text-theme levels', () => {
    for (const slot of [
      builderDashboardTheme.paletteHeading,
      builderDashboardTheme.paletteEmpty,
      builderDashboardTheme.settingsLabel,
      builderDashboardTheme.tile,
      builderDashboardTheme.editButton,
      builderDashboardTheme.confirmText,
    ]) {
      expect(tokens(slot)).toContain('text-sm');
      expect(slot).not.toContain('text-theme-sm');
    }
    expect(tokens(builderDashboardTheme.configSummary)).toContain('text-xs');
    expect(builderDashboardTheme.configSummary).not.toContain('text-theme-xs');
  });

  it('calendar title, weekday and markerMore read text-lg/text-xs', () => {
    expect(tokens(calendarTheme.title)).toContain('text-lg');
    expect(calendarTheme.title).not.toContain('text-[1.05rem]');
    expect(calendarTheme.title).not.toContain('max-[640px]:text-base');
    expect(tokens(calendarTheme.weekday)).toContain('text-xs');
    expect(calendarTheme.weekday).not.toContain('max-[640px]:text-[0.65rem]');
    expect(tokens(calendarTheme.markerMore)).toContain('text-xs');
    expect(calendarTheme.markerMore).not.toContain('text-[10px]');
  });

  it('gantt text slots read the derived scale and carry no rem literals', () => {
    expect(tokens(ganttTheme.title)).toContain('text-base');
    expect(tokens(ganttTheme.view)).toContain('text-sm');
    expect(tokens(ganttTheme.issues)).toContain('text-sm');
    expect(tokens(ganttTheme.help)).toContain('text-sm');
    for (const slot of [
      ganttTheme.tableRange,
      ganttTheme.groupCount,
      ganttTheme.barDuration,
      ganttTheme.barMilestoneDate,
    ]) {
      expect(tokens(slot)).toContain('text-xs');
    }
    for (const slot of Object.values(ganttTheme)) {
      if (typeof slot === 'string') expect(slot).not.toMatch(/text-\[0\./);
    }
  });

  it('storyboard tutorial stylesheet reads var(--text-base/sm/xs) and keeps badge boxes', () => {
    const scss = read('src/storyboard/components/storyboard-tutorial/storyboard-tutorial.component.scss');
    const block = (selector: string): string =>
      new RegExp(`${selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*\\{([^}]*)\\}`).exec(scss)?.[1] ?? '';
    expect(block('.dcf-storyboard-tutorial__bubble-title')).toMatch(/font-size:\s*var\(--text-base\);/);
    expect(block('.dcf-storyboard-tutorial__bubble-close')).toMatch(/font-size:\s*var\(--text-base\);/);
    expect(
      block('.dcf-storyboard-tutorial__bubble-button.dcf-storyboard-tutorial__bubble-close')
    ).toMatch(/font-size:\s*var\(--text-base\);/);
    expect(block('.dcf-storyboard-tutorial__bubble-content')).toMatch(/font-size:\s*var\(--text-sm\);/);
    for (const selector of [
      '.dcf-storyboard-tutorial__bubble-progress',
      '.dcf-storyboard-tutorial__bubble-button',
      '.dcf-storyboard-tutorial__spotlight-badge',
      '.dcf-storyboard-tutorial__spotlight-hint',
      '.dcf-storyboard-tutorial__callout-badge',
      '.dcf-storyboard-tutorial__callout-hint',
    ]) {
      expect(block(selector), selector).toMatch(/font-size:\s*var\(--text-xs\);/);
    }
    expect(block('.dcf-storyboard-tutorial__spotlight-badge')).toMatch(/height:\s*1\.5rem;/);
    expect(block('.dcf-storyboard-tutorial__callout-badge')).toMatch(/height:\s*22px;/);
  });

  it('code-editor reads var(--text-sm) and the small control formula height', () => {
    const scss = read('src/code-editor/components/code-editor/code-editor.component.scss');
    expect(scss).toMatch(/\.dcf-code-editor-host \.cm-editor\s*\{[^}]*font-size:\s*var\(--text-sm\);/);
    expect(scss).toMatch(
      /\.dcf-code-editor-host--formula \.cm-editor\s*\{[^}]*min-height:\s*calc\(var\(--dcf-control-height\) - 0\.5rem\);/
    );
    const theme = read('src/code-editor/components/code-editor/theme.ts');
    expect(theme).toContain('min-h-[calc(var(--dcf-control-height)-0.5rem)]');
    expect(theme).not.toContain('min-h-7');
    expect(theme).toContain('h-[var(--code-editor-height,160px)]');
    expect(theme).toContain('min-h-[var(--code-editor-min-height,160px)]');
  });

  it('math input binds --ui-font-size to var(--text-sm)/var(--text-base) and drops the stale comment', () => {
    const scss = read('src/math/components/math-input/math-input.component.scss');
    expect(scss).toMatch(/&\[data-size="small"\],\s*&\[data-size="default"\]\s*\{[^}]*--ui-font-size:\s*var\(--text-sm\);/);
    expect(scss).toMatch(/&\[data-size="large"\]\s*\{[^}]*--ui-font-size:\s*var\(--text-base\);/);
    expect(scss).not.toContain('small h-9, default h-11, large h-14');
    expect(scss).not.toContain('--ui-font-size: 0.875rem');
    expect(scss).not.toContain('--ui-font-size: 1rem');
  });

  it('apex option builders read palette.fontSizes and keep desktop fallbacks', () => {
    const rows = [{ x: 'Jan', y: 10, name: 'A', value: 10 }];
    const sizes = { xs: '12px', sm: '14px', base: '16px', lg: '17px', xl: '21px' };
    const palette: IApexPalette = {
      colors: ['rgb(1, 2, 3)'],
      text: 'rgb(0, 0, 0)',
      grid: 'rgb(9, 9, 9)',
      mode: 'light',
      fontFamily: 'Inter',
      fontSizes: sizes,
    };
    const bare: IApexPalette = { ...palette, fontSizes: undefined };

    expect(buildApexBarOptions({}, rows, palette, 300).legend?.fontSize).toBe(sizes.sm);
    expect((buildApexBarOptions({}, rows, palette, 300).yaxis as { labels?: { style?: { fontSize?: string } } }).labels?.style?.fontSize).toBe(sizes.xs);
    expect(buildApexBarOptions({}, rows, palette, 300).xaxis?.labels?.style?.fontSize).toBe(sizes.xs);
    expect(buildApexBarOptions({ horizontal: true }, rows, palette, 300).xaxis?.labels?.style?.fontSize).toBe(sizes.xs);
    expect((buildApexLineOptions({}, rows, palette, 300).yaxis as { labels?: { style?: { fontSize?: string } } }).labels?.style?.fontSize).toBe(sizes.xs);
    expect(buildApexLineOptions({}, rows, palette, 300).xaxis?.labels?.style?.fontSize).toBe(sizes.xs);
    const pie = buildApexPieOptions({}, rows, palette, 300);
    expect(pie.plotOptions?.pie?.donut?.labels?.name?.fontSize).toBe(sizes.sm);
    expect(pie.plotOptions?.pie?.donut?.labels?.total?.fontSize).toBe(sizes.sm);
    expect(pie.plotOptions?.pie?.donut?.labels?.value?.fontSize).toBe('24px');
    const radar = buildApexRadarOptions({}, rows, palette, 300);
    expect((radar.yaxis as { labels?: { style?: { fontSize?: string } } }).labels?.style?.fontSize).toBe(sizes.xs);
    expect((radar.xaxis as { labels?: { style?: { fontSize?: string } } }).labels?.style?.fontSize).toBe(sizes.xs);
    const full = buildApexRadialOptions({}, rows, palette, 300).plotOptions?.radialBar?.dataLabels;
    expect(full?.name?.fontSize).toBe(sizes.base);
    expect(full?.value?.fontSize).toBe(sizes.base);
    const semi = buildApexRadialOptions({ semi: true }, rows, palette, 300).plotOptions?.radialBar?.dataLabels;
    expect(semi?.value?.fontSize).toBe('40px');

    expect(buildApexBarOptions({}, rows, bare, 300).legend?.fontSize).toBe('14px');
    expect((buildApexBarOptions({}, rows, bare, 300).yaxis as { labels?: { style?: { fontSize?: string } } }).labels?.style?.fontSize).toBe('12px');
    expect(buildApexBarOptions({}, rows, bare, 300).xaxis?.labels?.style?.fontSize).toBe('12px');
    expect(buildApexBarOptions({ horizontal: true }, rows, bare, 300).xaxis?.labels?.style?.fontSize).toBe('12px');
    expect(buildApexLineOptions({}, rows, bare, 300).xaxis?.labels?.style?.fontSize).toBe('12px');
    expect(buildApexPieOptions({}, rows, bare, 300).plotOptions?.pie?.donut?.labels?.value?.fontSize).toBe('24px');
    expect(buildApexRadialOptions({}, rows, bare, 300).plotOptions?.radialBar?.dataLabels?.value?.fontSize).toBe('16px');
    expect(buildApexRadialOptions({ semi: true }, rows, bare, 300).plotOptions?.radialBar?.dataLabels?.value?.fontSize).toBe('40px');

    const source = read('src/charts/components/apex/apex-options.ts');
    expect(source).not.toMatch(/fontSize:\s*'\d+px'/);
    expect(source).toContain("const APEX_RADIAL_SEMI_FONT_SIZE = '40px';");
  });
});

describe('graph foundation tokens bind to the library tokens', () => {
  it('declares the library token aliases and inherits the library touch token', () => {
    const scss = read('src/diagrams/components/graph/tokens/graph-design.tokens.scss');
    expect(scss).toContain('--gx-font-size-body-sm: var(--text-sm);');
    expect(scss).toContain('--gx-font-size-body: var(--text-base);');
    expect(scss).toContain('--gx-font-size-label: var(--text-xs);');
    expect(scss).toContain('--gx-control-height: var(--dcf-control-height);');
    expect(scss).toContain('--gx-control-height-lg: calc(var(--dcf-control-height) + 0.75rem);');
    expect(scss).toContain('--gx-touch-target: var(--dcf-size-touch, 44px);');
    expect(scss).not.toContain('@media (max-width: 640px)');
    expect(scss).not.toMatch(/--gx-font-size-[\w-]+:\s*\d/);
    expect(scss).not.toMatch(/--gx-control-height(?:-lg)?:\s*\d/);
  });

  it('holds the desktop reference values in GRAPH_DESIGN_TOKEN_VALUES', () => {
    expect(GRAPH_DESIGN_TOKEN_VALUES.typography).toMatchObject({ bodySmall: 14, body: 16, label: 12 });
    expect(GRAPH_DESIGN_TOKEN_VALUES.density).toMatchObject({
      compactControlHeight: 36,
      comfortableControlHeight: 48,
      touchTarget: 42,
    });
  });

  it('graph component stylesheets read the graph sizing and type tokens', () => {
    const files = [
      'boundary-node-template/boundary-node-template.component.scss',
      'graph-condition-editor/graph-condition-editor.component.scss',
      'graph-engine-workflow-picker/graph-engine-workflow-picker.component.scss',
      'graph-ghost-node-template/graph-ghost-node-template.component.scss',
      'graph-headerbar/graph-headerbar.component.scss',
      'graph-io-viewer/graph-io-viewer.component.scss',
      'graph-logs-widget/graph-logs-widget.component.scss',
      'graph-node-edit-modal/graph-node-edit-modal.component.scss',
      'graph-node-inspection/graph-node-inline-editor.component.scss',
      'graph-node-inspection/graph-workflow-input-editor.component.scss',
      'graph-node-template/graph-node-template.component.scss',
      'graph-port-field/graph-port-field.component.scss',
      'graph-renderer/graph-renderer.component.scss',
      'graph-switch-edit-modal/graph-switch-edit-modal.component.scss',
      'graph-templates-gallery/graph-templates-gallery.component.scss',
      'graph-toolbar/graph-toolbar.component.scss',
      'home/home.component.scss',
      'sidebar-menu/sidebar-menu.component.scss',
      'graph-node-inspection/graph-node-inspection.component.scss',
    ];
    for (const file of files) {
      const scss = read(`src/diagrams/components/graph/components/${file}`);
      expect(scss, file).toMatch(/var\(--gx-(font-size-|control-height)/);
      const scope = file.includes('graph-renderer')
        ? /\.graph-renderer\s*\{([^}]*)\}/.exec(scss)?.[1] ?? ''
        : /:host\s*\{([^}]*)\}/.exec(scss)?.[1] ?? '';
      expect(scope, file).toContain('--gx-control-height: var(--gx-density-control-height, var(--dcf-control-height));');
      expect(scope, file).toContain('--gx-control-height-lg: calc(var(--dcf-control-height) + 0.75rem);');
      expect(scope, file).toContain('--gx-font-size-body-sm: var(--text-sm);');
      expect(scope, file).toContain('--gx-font-size-body: var(--text-base);');
      expect(scope, file).toContain('--gx-font-size-label: var(--text-xs);');
    }
  });

  it('publishes the comfortable density signal so graph hosts keep the density contract', () => {
    const scss = read('src/diagrams/components/graph/tokens/graph-design.tokens.scss');
    expect(scss).toMatch(
      /\[data-gx-density="comfortable"\],\s*\.gx-density--comfortable\s*\{[^}]*--gx-density-control-height:\s*calc\(var\(--dcf-control-height\) \+ 0\.75rem\);/
    );
    expect(scss).toContain('--gx-touch-target: var(--dcf-size-touch, 44px);');
  });

  it('graph Ionic fields read the control token height instead of the Ionic 44px default', () => {
    const base = 'src/diagrams/components/graph/components/';
    const rules: Array<[string, RegExp]> = [
      [
        'graph-condition-editor/graph-condition-editor.component.scss',
        /\.condition-editor__select\s*\{[^}]*min-height:\s*var\(--gx-control-height\);/,
      ],
      [
        'graph-condition-editor/graph-condition-editor.component.scss',
        /\.condition-editor__input\s*\{[^}]*min-height:\s*var\(--gx-control-height\);/,
      ],
      [
        'graph-port-field/graph-port-field.component.scss',
        /\.graph-port-field__input,\s*\.graph-port-field__textarea\s*\{[^}]*min-height:\s*var\(--gx-control-height\);/,
      ],
      [
        'graph-node-edit-modal/graph-node-edit-modal.component.scss',
        /\.graph-node-edit-modal__field-row ion-input\s*\{[^}]*min-height:\s*var\(--gx-control-height\);/,
      ],
      [
        'graph-node-edit-modal/graph-node-edit-modal.component.scss',
        /\.graph-node-edit-modal__param-row ion-input,\s*\.graph-node-edit-modal__param-row ion-textarea\s*\{[^}]*min-height:\s*var\(--gx-control-height\);/,
      ],
      [
        'graph-switch-edit-modal/graph-switch-edit-modal.component.scss',
        /\.graph-switch-edit-modal__case-label\s*\{[^}]*min-height:\s*var\(--gx-control-height\);/,
      ],
      [
        'graph-engine-workflow-picker/graph-engine-workflow-picker.component.scss',
        /&__engine\s*\{[\s\S]*?ion-select\s*\{[^}]*min-height:\s*var\(--gx-control-height\);/,
      ],
      [
        'graph-node-inspection/graph-node-inline-editor.component.scss',
        /\.graph-node-inline-editor__param-row ion-input\s*\{[^}]*min-height:\s*var\(--gx-control-height\);/,
      ],
    ];
    for (const [file, pattern] of rules) {
      expect(read(`${base}${file}`), file).toMatch(pattern);
    }
    expect(read('src/app/pages/graph/graph-breadcrumbs.component.scss')).toMatch(
      /\.graph-breadcrumbs__rename-input\s*\{[^}]*min-height:\s*var\(--dcf-control-height\);/
    );
  });

  it('reconciles the diagrams variables copy with the library tokens', () => {
    const scss = read('src/diagrams/variables.scss');
    expect(scss).toContain('$dcf-size-button-height: var(--dcf-control-height);');
    expect(scss).toContain('$dcf-size-field-height: var(--dcf-control-height);');
    expect(scss).toContain('$dcf-form-field-height: var(--dcf-control-height);');
    expect(scss).toContain('$dcf-font-size-base: var(--text-base);');
    expect(scss).toContain('$dcf-font-size-sm: var(--text-sm);');
    expect(scss).toContain('$dcf-font-size-caption: var(--text-xs);');
    expect(scss).not.toMatch(/\$dcf-(?:size|form-field)-(?:button|field|form-field)?height:\s*42px/);
    expect(scss).not.toMatch(/\$dcf-font-size-[\w-]+:\s*\d+(?:\.\d+)?(?:px|rem);/);
  });
});

describe('entry source scan rejects fixed sizes outside the documented exceptions', () => {
  const roots = [
    'src/builders',
    'src/calendar',
    'src/cron',
    'src/gantt',
    'src/kanban',
    'src/scanner',
    'src/scrum',
    'src/storyboard',
    'src/code-editor',
    'src/math',
    'src/charts',
    'src/diagrams',
  ];
  const walk = (dir: string, extensions: readonly string[]): string[] =>
    readdirSync(join(root, dir), { withFileTypes: true }).flatMap((entry) => {
      const full = `${dir}/${entry.name}`;
      if (entry.isDirectory()) return walk(full, extensions);
      if (entry.name.endsWith('.spec.ts')) return [];
      return extensions.some((extension) => entry.name.endsWith(extension)) ? [full] : [];
    });
  const sourceFiles = (extensions: readonly string[]): string[] =>
    roots.flatMap((dir) => walk(dir, extensions)).sort();
  const stripComments = (text: string): string =>
    text
      .split('\n')
      .filter((line) => !/^\s*(\/\/|\*|\/\*)/.test(line))
      .join('\n');

  it('entry theme sources carry no fixed text utilities and no dcf-touch-target on token controls', () => {
    const fixedUtilities: string[] = [];
    const touchTargets: string[] = [];
    for (const file of sourceFiles(['.ts', '.html', '.scss', '.css'])) {
      const text = read(file);
      if (text.includes('dcf-touch-target')) touchTargets.push(file);
      if (!/\.(ts|html)$/.test(file)) continue;
      for (const match of text.matchAll(/text-theme-(?:xs|sm)|text-\[\d+(?:\.\d+)?(?:px|rem)\]/g)) {
        fixedUtilities.push(`${file}: ${match[0]}`);
      }
    }
    expect(fixedUtilities).toEqual([]);
    expect(touchTargets).toEqual([]);
  });

  it('rejects literal font-size declarations outside icon-glyph and port/badge geometry exceptions', () => {
    const findings: string[] = [];
    for (const file of sourceFiles(['.scss', '.css'])) {
      const text = stripComments(read(file));
      for (const match of text.matchAll(/(?<![-\w])font-size:\s*([^;]+);/g)) {
        const value = match[1].trim();
        if (
          value.includes('var(--text-') ||
          value.includes('var(--gx-font-size-') ||
          value.includes('var(--_dcf-math-font-size)')
        )
          continue;
        findings.push(`${file} :: font-size: ${value}`);
      }
    }
    // Exceptions: 19 icon-glyph/port/badge-geometry literals across the graph components and the
    // vendor timeline reset in gantt (font-size: 0 !important hides the vendor pill text).
    expect(findings.sort()).toEqual([
    'src/diagrams/components/graph/components/boundary-node-template/boundary-node-template.component.scss :: font-size: 0.5rem',
    'src/diagrams/components/graph/components/boundary-node-template/boundary-node-template.component.scss :: font-size: 0.7rem',
    'src/diagrams/components/graph/components/boundary-node-template/boundary-node-template.component.scss :: font-size: 1rem',
    'src/diagrams/components/graph/components/graph-engine-workflow-picker/graph-engine-workflow-picker.component.scss :: font-size: 1.25rem',
    'src/diagrams/components/graph/components/graph-ghost-node-template/graph-ghost-node-template.component.scss :: font-size: 1.1rem',
    'src/diagrams/components/graph/components/graph-io-viewer/graph-io-viewer.component.scss :: font-size: 0.85rem',
    'src/diagrams/components/graph/components/graph-io-viewer/graph-io-viewer.component.scss :: font-size: 0.85rem',
    'src/diagrams/components/graph/components/graph-node-inspection/graph-node-inspection.component.scss :: font-size: 1.4rem',
    'src/diagrams/components/graph/components/graph-node-template/graph-node-template.component.scss :: font-size: 0.55rem',
    'src/diagrams/components/graph/components/graph-node-template/graph-node-template.component.scss :: font-size: 0.55rem',
    'src/diagrams/components/graph/components/graph-node-template/graph-node-template.component.scss :: font-size: 0.5rem',
    'src/diagrams/components/graph/components/graph-node-template/graph-node-template.component.scss :: font-size: 0.6rem',
    'src/diagrams/components/graph/components/graph-node-template/graph-node-template.component.scss :: font-size: 0.85rem',
    'src/diagrams/components/graph/components/graph-node-template/graph-node-template.component.scss :: font-size: 0.8rem',
    'src/diagrams/components/graph/components/graph-node-template/graph-node-template.component.scss :: font-size: 1.1rem',
    'src/diagrams/components/graph/components/graph-node-template/graph-node-template.component.scss :: font-size: 1.3rem',
    'src/diagrams/components/graph/components/graph-node-template/graph-node-template.component.scss :: font-size: 1rem',
    'src/diagrams/components/graph/components/graph-port-field/graph-port-field.component.scss :: font-size: 0.8rem',
    'src/diagrams/components/graph/components/graph-renderer/graph-renderer.component.scss :: font-size: 1rem',
    'src/gantt/components/gantt/gantt.component.scss :: font-size: 0 !important',
  ]);
  });

  it('rejects fixed control-height declarations outside canvas/media/node/edge/port/badge geometry exceptions', () => {
    const findings: string[] = [];
    for (const file of sourceFiles(['.scss', '.css'])) {
      const text = stripComments(read(file));
      for (const match of text.matchAll(/(?<![-\w])(min-)?height:\s*([^;]+);/g)) {
        const property = match[1] ? 'min-height' : 'height';
        const value = match[2].trim();
        if (value.includes('var(') || value.startsWith('calc(')) continue;
        if (!/^-?\d*\.?\d+(?:px|rem)$/.test(value)) continue;
        findings.push(`${file} :: ${property}: ${value}`);
      }
    }
    // Exceptions: canvas/media/node/edge/port/badge/icon geometry and header/toolbar layout heights.
    expect(findings.sort()).toEqual([
    'src/diagrams/components/graph/components/boundary-node-template/boundary-node-template.component.scss :: height: 1rem',
    'src/diagrams/components/graph/components/graph-ghost-node-template/graph-ghost-node-template.component.scss :: height: 1.5rem',
    'src/diagrams/components/graph/components/graph-ghost-node-template/graph-ghost-node-template.component.scss :: height: 56px',
    'src/diagrams/components/graph/components/graph-headerbar/graph-headerbar.component.scss :: height: 14px',
    'src/diagrams/components/graph/components/graph-headerbar/graph-headerbar.component.scss :: height: 16px',
    'src/diagrams/components/graph/components/graph-headerbar/graph-headerbar.component.scss :: height: 16px',
    'src/diagrams/components/graph/components/graph-headerbar/graph-headerbar.component.scss :: height: 1px',
    'src/diagrams/components/graph/components/graph-headerbar/graph-headerbar.component.scss :: height: 22px',
    'src/diagrams/components/graph/components/graph-headerbar/graph-headerbar.component.scss :: height: 65px',
    'src/diagrams/components/graph/components/graph-headerbar/graph-headerbar.component.scss :: min-height: 64px',
    'src/diagrams/components/graph/components/graph-headerbar/graph-headerbar.component.scss :: min-height: 65px',
    'src/diagrams/components/graph/components/graph-io-viewer/graph-io-viewer.component.scss :: height: 1.15rem',
    'src/diagrams/components/graph/components/graph-node-inspection/graph-node-inspection.component.scss :: min-height: 10rem',
    'src/diagrams/components/graph/components/graph-node-inspection/graph-node-inspection.component.scss :: min-height: 10rem',
    'src/diagrams/components/graph/components/graph-node-template/graph-node-template.component.scss :: height: 0.45rem',
    'src/diagrams/components/graph/components/graph-node-template/graph-node-template.component.scss :: height: 1.25rem',
    'src/diagrams/components/graph/components/graph-node-template/graph-node-template.component.scss :: height: 1.3rem',
    'src/diagrams/components/graph/components/graph-node-template/graph-node-template.component.scss :: height: 1.3rem',
    'src/diagrams/components/graph/components/graph-node-template/graph-node-template.component.scss :: height: 2.4rem',
    'src/diagrams/components/graph/components/graph-port-field/graph-port-field.component.scss :: height: 14px',
    'src/diagrams/components/graph/components/graph-port-field/graph-port-field.component.scss :: height: 18px',
    'src/diagrams/components/graph/components/graph-port-field/graph-port-field.component.scss :: height: 18px',
    'src/diagrams/components/graph/components/graph-port-field/graph-port-field.component.scss :: height: 20px',
    'src/diagrams/components/graph/components/graph-port-field/graph-port-field.component.scss :: min-height: 24px',
    'src/diagrams/components/graph/components/graph-renderer/graph-renderer.component.scss :: height: 0.85rem',
    'src/diagrams/components/graph/components/graph-renderer/graph-renderer.component.scss :: height: 1rem',
    'src/diagrams/components/graph/components/graph-renderer/graph-renderer.component.scss :: height: 3rem',
    'src/diagrams/components/graph/components/graph-renderer/graph-renderer.component.scss :: min-height: 110px',
    'src/diagrams/components/graph/components/graph-renderer/graph-renderer.component.scss :: min-height: 220px',
    'src/diagrams/components/graph/components/graph-renderer/graph-renderer.component.scss :: min-height: 240px',
    'src/diagrams/components/graph/components/graph-renderer/graph-renderer.component.scss :: min-height: 560px',
    'src/diagrams/components/graph/components/graph-renderer/graph-renderer.component.scss :: min-height: 560px',
    'src/diagrams/components/graph/components/graph-renderer/graph-renderer.component.scss :: min-height: 96px',
    'src/diagrams/components/graph/components/graph-switch-edit-modal/graph-switch-edit-modal.component.scss :: height: 3px',
    'src/diagrams/components/graph/components/graph-templates-gallery/graph-templates-gallery.component.scss :: height: 18px',
    'src/diagrams/components/graph/components/graph-toolbar/graph-toolbar.component.scss :: height: 1.4rem',
    'src/diagrams/components/graph/components/graph-toolbar/graph-toolbar.component.scss :: height: 14px',
    'src/diagrams/components/graph/components/sidebar-menu/sidebar-menu.component.scss :: height: 16px',
    'src/diagrams/components/graph/components/sidebar-menu/sidebar-menu.component.scss :: height: 16px',
    'src/gantt/components/gantt/gantt.component.scss :: height: 6px',
    'src/gantt/components/gantt/gantt.component.scss :: height: 6px',
    'src/storyboard/components/storyboard-tutorial/storyboard-tutorial.component.scss :: height: 1.5rem',
    'src/storyboard/components/storyboard-tutorial/storyboard-tutorial.component.scss :: height: 22px',
  ]);
  });
});
