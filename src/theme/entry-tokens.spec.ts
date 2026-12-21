import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { builderDashboardTheme } from '../builders/dashboard/theme';
import { calendarTheme } from '../calendar/components/calendar/theme';
import { cronBuilderTheme } from '../cron/components/cron-builder/theme';
import { ganttTheme } from '../gantt/components/gantt/theme';
import { kanbanBoardTheme } from '../kanban/components/kanban-board/theme';
import { scannerTheme } from '../scanner/scanner/theme';
import { scrumBacklogTheme } from '../scrum/components/scrum-backlog/theme';
import { sprintSelectorTheme } from '../scrum/components/sprint-selector/theme';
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
    expect((buildApexLineOptions({}, rows, palette, 300).yaxis as { labels?: { style?: { fontSize?: string } } }).labels?.style?.fontSize).toBe(sizes.xs);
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
    expect(buildApexPieOptions({}, rows, bare, 300).plotOptions?.pie?.donut?.labels?.value?.fontSize).toBe('24px');
    expect(buildApexRadialOptions({}, rows, bare, 300).plotOptions?.radialBar?.dataLabels?.value?.fontSize).toBe('16px');
    expect(buildApexRadialOptions({ semi: true }, rows, bare, 300).plotOptions?.radialBar?.dataLabels?.value?.fontSize).toBe('40px');

    const source = read('src/charts/components/apex/apex-options.ts');
    expect(source).not.toMatch(/fontSize:\s*'\d+px'/);
    expect(source).toContain("const APEX_RADIAL_SEMI_FONT_SIZE = '40px';");
  });
});
