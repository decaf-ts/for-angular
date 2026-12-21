import { FormControl, FormGroup } from '@angular/forms';
import { GanttTaskDetailHandler, type IGanttTaskDetailHost } from './gantt-task-detail.handler';
import { GanttTaskDetailModel, ganttTaskDetailDefinition } from './gantt-task-detail.model';

interface TestHost extends IGanttTaskDetailHost {
  commitDetailDate: ReturnType<typeof vi.fn<IGanttTaskDetailHost['commitDetailDate']>>;
  commitDetailProgress: ReturnType<typeof vi.fn<IGanttTaskDetailHost['commitDetailProgress']>>;
}

function makeHost(): TestHost {
  return {
    commitDetailDate: vi.fn<IGanttTaskDetailHost['commitDetailDate']>(() => ({ accepted: true })),
    commitDetailProgress: vi.fn<IGanttTaskDetailHost['commitDetailProgress']>(() => ({ accepted: true })),
  };
}

function makeModel(host: IGanttTaskDetailHost = makeHost()): GanttTaskDetailModel {
  return new GanttTaskDetailModel({ start: '2024-03-01', end: '2024-03-03', progress: 40 }, host);
}

function makeField(
  name: string,
  model: GanttTaskDetailModel,
  group: FormGroup,
  control?: FormControl
): {
  name: () => string;
  formControl: () => FormControl | undefined;
  session: () => { model: GanttTaskDetailModel; formGroup: FormGroup };
} {
  return {
    name: () => name,
    formControl: () => control,
    session: () => ({ model, formGroup: group }),
  };
}

describe('GanttTaskDetailModel and definition', () => {
  it('decorates the model as a button-less crud-form with the no-op submit handler', () => {
    const definition = ganttTaskDetailDefinition(makeModel(), false);
    expect(definition.tag).toBe('ngx-decaf-crud-form');
    expect(definition.props).toMatchObject({
      buttons: { clear: false },
      theme: { buttonsGrid: 'hidden' },
      handlers: expect.objectContaining({ SubmitEvent: expect.any(Function) }),
    });
  });

  it('prefills the fields and declares the direct-tag element props', () => {
    const definition = ganttTaskDetailDefinition(makeModel(), false);
    const children = definition.children ?? [];
    expect(children.map((child) => child.props?.['name'])).toEqual(['start', 'end', 'progress']);
    expect(children.map((child) => child.tag)).toEqual([
      'ngx-decaf-date-picker',
      'ngx-decaf-date-picker',
      'ngx-decaf-input',
    ]);
    expect(children[0].props).toMatchObject({
      label: 'component.gantt.detail_start',
      errorPrefix: '',
      value: '2024-03-01',
      events: { ChangeEvent: expect.any(Function) },
    });
    expect(children[1].props).toMatchObject({
      label: 'component.gantt.detail_end',
      errorPrefix: '',
      value: '2024-03-03',
      events: { ChangeEvent: expect.any(Function) },
    });
    expect(children[2].props).toMatchObject({
      label: 'component.gantt.detail_progress',
      errorPrefix: '',
      type: 'number',
      min: '0',
      max: '100',
      step: 1,
      value: 40,
      events: { ChangeEvent: expect.any(Function) },
    });
  });

  it('drops the end field for a milestone and keeps a distinct host per model instance', () => {
    const firstHost = makeHost();
    const secondHost = makeHost();
    const first = makeModel(firstHost);
    const second = makeModel(secondHost);
    const milestone = ganttTaskDetailDefinition(first, true);
    expect((milestone.children ?? []).map((child) => child.props?.['name'])).toEqual(['start', 'progress']);
    expect((ganttTaskDetailDefinition(second, false).children ?? []).map((child) => child.props?.['name'])).toEqual([
      'start',
      'end',
      'progress',
    ]);
    expect(first.detailHost).toBe(firstHost);
    expect(second.detailHost).toBe(secondHost);
  });
});

describe('GanttTaskDetailHandler', () => {
  it('routes start, end and progress changes to the host commit and leaves the control valid', () => {
    const host = makeHost();
    const model = makeModel(host);
    const start = new FormControl('2024-03-01');
    const end = new FormControl('2024-03-03');
    const progress = new FormControl('40');
    const group = new FormGroup({ start, end, progress });
    const handler = new GanttTaskDetailHandler();

    handler.ChangeEvent(makeField('start', model, group, start), { value: '2024-03-02' }, 'start');
    handler.ChangeEvent(makeField('end', model, group, end), { value: '2024-03-04' }, 'end');
    handler.ChangeEvent(makeField('progress', model, group, progress), { value: '60' }, 'progress');

    expect(host.commitDetailDate).toHaveBeenNthCalledWith(1, 'start', '2024-03-02');
    expect(host.commitDetailDate).toHaveBeenNthCalledWith(2, 'end', '2024-03-04');
    expect(host.commitDetailProgress).toHaveBeenCalledWith('60');
    for (const control of [start, end, progress]) {
      expect(control.errors).toBeNull();
      expect(control.dirty).toBe(true);
      expect(control.touched).toBe(true);
    }
  });

  it('falls back to the session form group control when the field does not expose one', () => {
    const host = makeHost();
    const model = makeModel(host);
    const control = new FormControl('2024-03-01');
    const group = new FormGroup({ start: control });
    const handler = new GanttTaskDetailHandler();

    handler.ChangeEvent(makeField('start', model, group, undefined), { value: '2024-03-02' }, 'start');

    expect(host.commitDetailDate).toHaveBeenCalledWith('start', '2024-03-02');
    expect(control.dirty).toBe(true);
  });

  it('writes the rejection message on the changed control and clears only that field on its next valid change', () => {
    const host = makeHost();
    host.commitDetailDate.mockReturnValueOnce({
      accepted: false,
      message: 'Change rejected: Dependency violation',
    });
    const model = makeModel(host);
    const start = new FormControl('2024-03-01');
    const end = new FormControl('2024-03-03');
    const group = new FormGroup({ start, end });
    const handler = new GanttTaskDetailHandler();

    handler.ChangeEvent(makeField('start', model, group, start), { value: '2024-03-02' }, 'start');
    expect(start.errors).toEqual({ ganttRejection: 'Change rejected: Dependency violation' });
    expect(start.invalid).toBe(true);
    expect(end.errors).toBeNull();
    // a later value-accessor or form validation recomputation keeps the rejection
    start.updateValueAndValidity();
    expect(start.errors).toEqual({ ganttRejection: 'Change rejected: Dependency violation' });

    handler.ChangeEvent(makeField('end', model, group, end), { value: '2024-03-04' }, 'end');
    expect(end.errors).toBeNull();
    expect(start.errors).toEqual({ ganttRejection: 'Change rejected: Dependency violation' });

    handler.ChangeEvent(makeField('start', model, group, start), { value: '2024-03-05' }, 'start');
    expect(start.errors).toBeNull();
    expect(start.valid).toBe(true);
  });

  it('writes a progress rejection on the progress control', () => {
    const host = makeHost();
    host.commitDetailProgress.mockReturnValueOnce({ accepted: false, message: 'Change rejected: Invalid progress' });
    const model = makeModel(host);
    const progress = new FormControl('40');
    const group = new FormGroup({ progress });
    const handler = new GanttTaskDetailHandler();

    handler.ChangeEvent(makeField('progress', model, group, progress), { value: '150' }, 'progress');

    expect(host.commitDetailProgress).toHaveBeenCalledWith('150');
    expect(progress.errors).toEqual({ ganttRejection: 'Change rejected: Invalid progress' });
  });

  it('ignores fields without a chart host, an unknown field name or a missing control', () => {
    const host = makeHost();
    const model = makeModel(host);
    const control = new FormControl('2024-03-01');
    const group = new FormGroup({ start: control });
    const handler = new GanttTaskDetailHandler();
    const orphan = {
      name: () => 'start',
      formControl: () => control,
      session: () => ({ model: {}, formGroup: group }),
    };

    handler.ChangeEvent(orphan, { value: '2024-03-02' }, 'start');
    handler.ChangeEvent(makeField('other', model, group, undefined), { value: 'x' }, 'other');
    handler.ChangeEvent(
      { name: () => 'start', session: () => ({ model, formGroup: new FormGroup({}) }) },
      { value: '2024-03-02' },
      'start'
    );

    expect(host.commitDetailDate).not.toHaveBeenCalled();
    expect(host.commitDetailProgress).not.toHaveBeenCalled();
  });

  it('consumes the implicit submit as a no-op', () => {
    const host = makeHost();
    const handler = new GanttTaskDetailHandler();
    expect(handler.SubmitEvent()).toBeUndefined();
    expect(host.commitDetailDate).not.toHaveBeenCalled();
    expect(host.commitDetailProgress).not.toHaveBeenCalled();
  });
});
