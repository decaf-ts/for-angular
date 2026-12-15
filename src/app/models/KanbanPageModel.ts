/**
 * @module app/models/KanbanPageModel
 * @description Route model for the kanban board: a bare root carrying the board's component tag and
 * its inputs as `@uimodel` props, so the default page's renderer materializes the board through the
 * normal model pipeline (no local page), the same way {@link ModelBuilderPageModel} does.
 * @summary The board is a controlled component: the host owns `items` and commits moves. A model
 * route has no host, so this version renders the board and its events only.
 */
import { model, Model, type type ModelArg } from '@decaf-ts/decorator-validation';

import { DcfKanbanBoardComponent } from '../../kanban/components/kanban-board/kanban-board.component';
import { uichild, uielement, uilayout, uilayoutprop, uionclick, uionrender } from '@decaf-ts/ui-decorators';
import { DcfSectionComponent } from '../../lib/components/section/section.component';
import { KanbanHandler } from '../handlers/KanbanHandler';

interface KanbanTask {
  id: string;
  title: string;
  status: string;
}

const FILTER_OPTIONS = [
  { text: 'Read', value: 'read' },
  { text: 'Error', value: 'error' },
  { text: 'Loading', value: 'loading' },
];

const TASKS: KanbanTask[] = [
  { id: '1', title: 'Write project brief', status: 'todo' },
  { id: '2', title: 'Review requirements', status: 'todo' },
  { id: '3', title: 'Build navigation', status: 'doing' },
  { id: '4', title: 'Add keyboard support', status: 'doing' },
  { id: '5', title: 'Check contrast', status: 'review' },
  { id: '6', title: 'Update documentation', status: 'review' },
  { id: '7', title: 'Publish release', status: 'done' },
];

@uilayout('ngx-decaf-section', true)
@model()
export class KanbanFilterModel extends Model {
  constructor(args: ModelArg<KanbanPageModel> = {}) {
    super(args);
  }

  @uielement('ngx-decaf-button', {
    label: 'kanbanPage.reset',
    size: 'small',
    fill: 'outline',
  })
  @uionclick(() => KanbanHandler)
  @uilayoutprop('auto')
  reset!: string;

  @uielement('ngx-decaf-searchbar', {
    label: 'kanbanPage.search',
    debounce: 200,
    size: 'small',
    className: 'w-full md:w-[330px]',
  })
  @uionrender(() => KanbanHandler)
  @uilayoutprop('auto')
  search!: string;

  @uielement('ngx-decaf-radio', {
    inline: true,
    options: FILTER_OPTIONS,
    translatable: false,
    mode: 'switcher',
  })
  @uionrender(() => KanbanHandler)
  @uilayoutprop('expand')
  filter!: string;

  @uielement('ngx-decaf-badge', {
    color: 'light',
    size: 'small',
    content: 'Read-only Off',
  })
  @uionrender(() => KanbanHandler)
  @uilayoutprop('auto')
  badge!: string;
}

/**
 * Root model for the kanban route.
 * @uimodel tag selects `ngx-decaf-kanban-board`; props reach the board as inputs.
 */
@uilayout('ngx-decaf-section', true)
@model()
export class KanbanPageModel extends Model {
  /**
   * @description Components this route renders by tag that are not served at boot: the board and
   * `section`, both outside the boot barrel. The rendering engine does not read this property; the
   * reference keeps each component's import alive, so evaluating this module runs its `@Dynamic()`
   * and registers its selector.
   */
  static ngxProviders = [DcfSectionComponent, DcfKanbanBoardComponent];

  constructor(args: ModelArg<KanbanPageModel> = {}) {
    super(args);
  }

  // A @uichild replaces the linked model's class props wholesale: the section props live here.
  @uichild(KanbanFilterModel.name, 'ngx-decaf-section', { flexMode: true, framed: true })
  @uilayoutprop(1)
  sidebar?: KanbanFilterModel;

  @uielement('ngx-decaf-kanban-board', {
    items: TASKS,
    config: {
      id: (task: KanbanTask) => task.id,
      title: (task: KanbanTask) => task.title,
      status: (task: KanbanTask) => task.status,
      columns: [
        { id: 'todo', title: 'To do' },
        { id: 'doing', title: 'In progress', wipLimit: 2 },
        { id: 'review', title: 'Review' },
        { id: 'done', title: 'Done' },
      ],
    },
  })
  @uionrender(() => KanbanHandler)
  @uilayoutprop('full')
  main?: KanbanFilterModel;
}
