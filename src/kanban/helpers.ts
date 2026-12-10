import type { KanbanColumnConfig, KanbanConfig, KanbanFieldMap } from './interfaces';

function fieldToString(value: unknown): string {
  return value === null || value === undefined ? '' : String(value);
}

/**
 * @description Builds a board configuration from task property names.
 * @param fields - Property mapping for id, title, status and optional swimlane.
 * @param columns - Ordered column definitions.
 * @returns Accessors that read and stringify the mapped task values.
 * @typeParam T - Host task type rendered by the board.
 * @function kanbanConfigFromFields
 * @memberOf module:kanban/helpers
 */
export function kanbanConfigFromFields<T extends object>(
  fields: KanbanFieldMap<T>,
  columns: readonly KanbanColumnConfig[]
): KanbanConfig<T> {
  const config: KanbanConfig<T> = {
    id: (item: T) => fieldToString(item[fields.id]),
    title: (item: T) => fieldToString(item[fields.title]),
    status: (item: T) => fieldToString(item[fields.status]),
    columns,
  };
  if (fields.swimlane) {
    const swimlane = fields.swimlane;
    return {
      ...config,
      swimlane: (item: T) => {
        const value = item[swimlane];
        return value === null || value === undefined ? undefined : String(value);
      },
    };
  }
  return config;
}
