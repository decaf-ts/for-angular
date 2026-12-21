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
