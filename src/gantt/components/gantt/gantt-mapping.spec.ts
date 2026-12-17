import { GanttViewType } from '@worktile/gantt';
import type { GanttConfig } from './theme';
import { GANTT_UNGROUPED_GROUP_ID, buildGanttMapping, ganttViewScale, ganttViewType } from './gantt-mapping';

describe('gantt-mapping', () => {
  describe('buildGanttMapping', () => {
    it('maps tasks, parents, milestones, dependencies and editability', () => {
      interface Task {
        id: string;
        title: string;
        start: string;
        end: string;
        parent?: string;
        dependency?: string;
        milestone?: boolean;
        locked?: boolean;
      }
      const parent: Task = { id: 'parent', title: 'Parent', start: '2024-01-01', end: '2024-01-05' };
      const child: Task = {
        id: 'child',
        title: 'Child',
        start: '2024-01-02',
        end: '2024-01-03',
        parent: 'parent',
        dependency: 'parent',
        locked: true,
      };
      const milestone: Task = {
        id: 'release',
        title: 'Release',
        start: '2024-01-08',
        end: '2024-01-09',
        milestone: true,
      };
      const config: GanttConfig<Task> = {
        id: (task) => task.id,
        title: (task) => task.title,
        start: (task) => task.start,
        end: (task) => task.end,
        parent: (task) => task.parent,
        dependencies: (task) => (task.dependency ? [task.dependency] : []),
        milestone: (task) => Boolean(task.milestone),
        editable: (task) => !task.locked,
      };
      const result = buildGanttMapping([parent, child, milestone], config, { draggable: true });
      expect(result.items).toHaveLength(2);
      expect(result.items[0].children?.[0].id).toBe('child');
      expect(result.byId.get('child')?.task).toBe(child);
      expect(result.byId.get('child')?.editable).toBe(false);
      expect(result.dependencies.get('child')).toEqual([{ id: 'parent', type: 'fs' }]);
      expect(result.byId.get('release')?.milestone).toBe(true);
      expect(result.byId.get('release')?.end?.getTime()).toBe(result.byId.get('release')?.start?.getTime());
      expect(result.hasValidTasks).toBe(true);
    });
  });

  describe('groups', () => {
    it('maps declared groups in first-appearance order, assigns group_id and keeps the tree without groups', () => {
      interface GroupTask {
        id: string;
        title: string;
        start: string;
        end: string;
        group?: string;
      }
      const rows: GroupTask[] = [
        { id: 'a', title: 'A', start: '2024-01-01', end: '2024-01-02', group: 'design' },
        { id: 'b', title: 'B', start: '2024-01-02', end: '2024-01-03', group: 'build' },
        { id: 'c', title: 'C', start: '2024-01-03', end: '2024-01-04', group: 'design' },
        { id: 'd', title: 'D', start: '2024-01-04', end: '2024-01-05' },
      ];
      const config: GanttConfig<GroupTask> = {
        id: (task) => task.id,
        title: (task) => task.title,
        start: (task) => task.start,
        end: (task) => task.end,
        group: (task) => task.group,
      };
      const grouped = buildGanttMapping(rows, config, { draggable: true });
      expect(grouped.groups.map((group) => group.id)).toEqual([
        'design',
        'build',
        GANTT_UNGROUPED_GROUP_ID,
      ]);
      expect(grouped.groups.map((group) => group.title)).toEqual(['design', 'build', '']);
      expect(grouped.groupCounts.get('design')).toBe(2);
      expect(grouped.groupCounts.get(GANTT_UNGROUPED_GROUP_ID)).toBe(1);
      expect(grouped.items.map((item) => item.group_id)).toEqual([
        'design',
        'build',
        'design',
        GANTT_UNGROUPED_GROUP_ID,
      ]);
      expect(grouped.items.every((item) => (item.children?.length ?? 0) === 0)).toBe(true);

      const plain = buildGanttMapping(
        rows,
        { ...config, group: undefined },
        { draggable: true }
      );
      expect(plain.groups).toEqual([]);
      expect(plain.groupCounts.size).toBe(0);
      expect(plain.items.every((item) => item.group_id === undefined)).toBe(true);
    });
  });

  describe('view scales', () => {
    it('converts between our scales and the vendor view types', () => {
      expect(ganttViewType('day')).toBe(GanttViewType.day);
      expect(ganttViewType('week')).toBe(GanttViewType.week);
      expect(ganttViewType('month')).toBe(GanttViewType.month);
      expect(ganttViewType('quarter')).toBe(GanttViewType.quarter);
      expect(ganttViewType('year')).toBe(GanttViewType.year);
      expect(ganttViewType('hour')).toBe(GanttViewType.hour);
      expect(ganttViewScale(GanttViewType.month)).toBe('month');
      expect(ganttViewScale(GanttViewType.hour)).toBe('hour');
    });
  });
});
