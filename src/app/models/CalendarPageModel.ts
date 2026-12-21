/**
 * @module app/models/CalendarPageModel
 * @description Route model for the calendar demo: an editor controls section (event title input,
 * color select, add/clear-day/reset buttons, status badge) and a calendar section (the hosted
 * month grid through the `ngx-decaf-calendar` component plus the selected-date and event-count badges),
 * rendered through the default page's renderer with no page class. State and actions live in
 * {@link CalendarHandler}.
 */
import { model, Model, type ModelArg } from '@decaf-ts/decorator-validation';
import {
  HTML5InputTypes,
  uichild,
  uielement,
  uilayout,
  uilayoutprop,
  uionclick,
  uionrender,
} from '@decaf-ts/ui-decorators';

import '../../lib/components/section/section.component';
import { DcfCalendarComponent } from '../../calendar/components/calendar/calendar.component';
import { CalendarHandler } from '../handlers/CalendarHandler';

/** @description Color choices of the event editor, mirroring the handler seed colors. */
const COLOR_OPTIONS = [
  { value: '#2563eb', text: 'calendarPage.colors_blue' },
  { value: '#16a34a', text: 'calendarPage.colors_green' },
  { value: '#d97706', text: 'calendarPage.colors_amber' },
  { value: '#dc2626', text: 'calendarPage.colors_red' },
];

/**
 * Editor controls section of the calendar route: the event title input, the color select, the
 * actions and the status badge. The title initial value is empty on purpose: the handler owns it
 * and resets it after each add.
 */
@uilayout('ngx-decaf-section', true, 1)
@model()
export class CalendarControlsModel extends Model {
  constructor(args: ModelArg<CalendarPageModel> = {}) {
    super(args);
  }

  @uielement('ngx-decaf-input', {
    label: 'calendarPage.event_title_label',
    placeholder: 'calendarPage.event_title_placeholder',
    className: 'w-full',
  })
  @uionrender(() => CalendarHandler)
  @uilayoutprop('full', 1)
  eventTitle!: string;

  @uielement('ngx-decaf-select', {
    label: 'calendarPage.event_color_label',
    type: HTML5InputTypes.SELECT,
    options: COLOR_OPTIONS,
    translatable: true,
    className: 'w-full',
  })
  @uionrender(() => CalendarHandler)
  @uilayoutprop('full', 2)
  eventColor!: string;

  @uielement('ngx-decaf-button', {
    label: 'calendarPage.event_add',
    size: 'small',
    fill: 'outline',
  })
  @uionclick(() => CalendarHandler)
  @uilayoutprop('auto', 3)
  addEvent!: string;

  @uielement('ngx-decaf-button', {
    label: 'calendarPage.clear_date',
    size: 'small',
    fill: 'outline',
  })
  @uionclick(() => CalendarHandler)
  @uilayoutprop('auto', 3)
  clearDateEvents!: string;

  @uielement('ngx-decaf-button', {
    label: 'calendarPage.reset',
    size: 'small',
    fill: 'outline',
  })
  @uionclick(() => CalendarHandler)
  @uilayoutprop('auto', 3)
  reset!: string;

  @uielement('ngx-decaf-badge', {
    color: 'light',
    size: 'small',
    content: 'calendarPage.status_none',
    className: 'dcf-calendar-model__status',
  })
  @uionrender(() => CalendarHandler)
  @uilayoutprop('full')
  status!: string;
}

/**
 * Calendar section of the calendar route: the hosted month grid through the engine-facing host
 * wrapper, with the selected-date and event-count badges below it.
 */
@uilayout('ngx-decaf-section', true)
@model()
export class CalendarOutputModel extends Model {
  constructor(args: ModelArg<CalendarPageModel> = {}) {
    super(args);
    this.selectedDate = '';
  }

  @uielement('ngx-decaf-calendar', {
    label: 'calendarPage.aria_label',
    selectionMode: 'range',
    minDate: CalendarHandler.todayKey(),
    className: 'w-full',
  })
  @uionrender(() => CalendarHandler)
  @uilayoutprop('full', 1)
  grid!: string;

  @uielement('ngx-decaf-badge', {
    color: 'light',
    size: 'small',
    content: '—',
    className: 'dcf-calendar-model__date',
  })
  @uionrender(() => CalendarHandler)
  @uilayoutprop('auto', 2)
  selectedDate!: string;

  @uielement('ngx-decaf-badge', {
    color: 'light',
    size: 'small',
    content: '',
    className: 'dcf-calendar-model__count',
  })
  @uionrender(() => CalendarHandler)
  @uilayoutprop('auto', 2)
  count!: string;
}

/**
 * Root model for the calendar model route.
 * A `@uichild` replaces its linked model's class props wholesale: the section props live here.
 */
@uilayout('ngx-decaf-section', true, 1, { match: true, gap: 'small' })
@model()
export class CalendarPageModel extends Model {
  /**
   * @description Components this route renders by tag that are not served at boot: the
   * `src/calendar` month grid. The rendering engine does not read this property; the reference
   * keeps the component's import alive, so evaluating this module runs its `@Dynamic()` and
   * registers its selector. Removing it lets TypeScript drop the import, and the component never
   * loads.
   */
  static ngxProviders = [DcfCalendarComponent];

  constructor(args: ModelArg<CalendarPageModel> = {}) {
    super(args);
  }

  @uichild(CalendarControlsModel.name, 'ngx-decaf-section', {
    flexMode: true,
    framed: true,
    className: 'w-full',
  })
  @uilayoutprop('full')
  controls?: CalendarControlsModel;

  @uichild(CalendarOutputModel.name, 'ngx-decaf-section', {
    flexMode: true,
    framed: true,
    gap: 'small',
    className: 'w-full',
  })
  @uilayoutprop('full')
  output?: CalendarOutputModel;
}
