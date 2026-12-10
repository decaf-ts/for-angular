import { applyFilter, applyPreview, groupByStatus, resolveMoveIndices } from './kanban-board.utils';
import type { KanbanConfig } from '../../interfaces';
interface Task {
  id: string;
  status: string;
}
const config: KanbanConfig<Task> = {
  id: (x) => x.id,
  title: (x) => x.id,
  status: (x) => x.status,
  columns: [
    { id: 'a', title: 'A' },
    { id: 'b', title: 'B' },
  ],
};
describe('kanban-board.utils', () => {
  describe('groupByStatus', () => {
    it('keeps host order inside each column and drops unknown statuses', () => {
      const grouped = groupByStatus(
        [
          { id: '1', status: 'a' },
          { id: 'x', status: 'unknown' },
          { id: '2', status: 'a' },
          { id: '3', status: 'b' },
        ],
        config
      );
      expect(grouped.get('a')?.map((x) => x.id)).toEqual(['1', '2']);
      expect(grouped.get('b')?.map((x) => x.id)).toEqual(['3']);
    });
  });
  describe('resolveMoveIndices', () => {
    it('maps visible indices to full-list indices across columns', () => {
      const source = [
        { id: 'a', status: 'a' },
        { id: 'hidden', status: 'a' },
        { id: 'b', status: 'a' },
      ];
      const target = [{ id: 'c', status: 'b' }];
      const resolved = resolveMoveIndices(
        source[0],
        'a',
        'b',
        0,
        1,
        source,
        target,
        [source[0], source[2]],
        target,
        (x) => x.id
      );
      expect(resolved).toEqual({ previousIndex: 0, currentIndex: 1 });
    });
  });
  it('filters into new arrays without mutating host lists', () => {
    const groups = groupByStatus(
      [
        { id: '1', status: 'a' },
        { id: '2', status: 'a' },
      ],
      config
    );
    expect(
      applyFilter(groups, (x) => x.id === '1')
        .get('a')
        ?.map((x) => x.id)
    ).toEqual(['1']);
    expect(groups.get('a')).toHaveLength(2);
  });
  it('shows a preview without changing the input groups', () => {
    const task = { id: '1', status: 'a' },
      groups = new Map([
        ['a', [task]],
        ['b', []],
      ]);
    const view = applyPreview(
      groups,
      { task, taskId: '1', fromColumn: 'a', toColumn: 'b', fromVisibleIndex: 0, toVisibleIndex: 0 },
      (x) => x.id
    );
    expect(view.get('b')).toEqual([task]);
    expect(groups.get('a')).toEqual([task]);
  });
});
