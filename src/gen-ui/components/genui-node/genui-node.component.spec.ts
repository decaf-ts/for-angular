import { signal, type WritableSignal } from '@angular/core';
import { GenuiBlockState } from '../../render-context';
import { GenuiNodeComponent } from './genui-node.component';

type StepState = 'done' | 'current' | 'todo';

interface NodeProto {
  isGroupedMulti: (this: Harness) => boolean;
  hasGroup: (this: Harness) => boolean;
  selectedChoiceLabels: (this: Harness) => string[];
  selectedChoiceCount: (this: Harness) => number;
  toggleChoice: (this: Harness, label: string, disabled?: boolean, max?: number) => void;
  isChosen: (this: Harness, label: string) => boolean;
  stepState: (this: Harness, index: number, current: number | undefined) => StepState;
}

interface Harness {
  node: () => unknown;
  state: () => GenuiBlockState;
  selectedChoices: WritableSignal<string[]>;
  isGroupedMulti: NodeProto['isGroupedMulti'];
  selectedChoiceLabels: NodeProto['selectedChoiceLabels'];
}

const proto = GenuiNodeComponent.prototype as unknown as NodeProto;

function makeHarness(node: unknown): { harness: Harness; state: GenuiBlockState; selected: WritableSignal<string[]> } {
  const state = new GenuiBlockState();
  const selected = signal<string[]>([]);
  const harness: Harness = {
    node: () => node,
    state: () => state,
    selectedChoices: selected,
    isGroupedMulti: proto.isGroupedMulti,
    selectedChoiceLabels: proto.selectedChoiceLabels,
  };
  return { harness, state, selected };
}

const MULTI_GROUP = {
  type: 'choices',
  group: 'tags',
  mode: 'multi',
  items: [{ label: 'Alpha' }, { label: 'Beta' }],
};

const SINGLE_GROUP = {
  type: 'choices',
  group: 'plan',
  items: [{ label: 'Free' }, { label: 'Pro' }],
};

describe('GenuiNodeComponent grouped choices', () => {
  it('writes an ungraded multi group into multiAnswers', () => {
    const { harness, state } = makeHarness(MULTI_GROUP);
    expect(proto.isGroupedMulti.call(harness)).toBe(true);

    proto.toggleChoice.call(harness, 'Alpha');
    expect(state.multiAnswers()).toEqual({ tags: ['Alpha'] });
    expect(state.answers()).toEqual({});

    proto.toggleChoice.call(harness, 'Beta');
    expect(state.multiAnswers()).toEqual({ tags: ['Alpha', 'Beta'] });
    expect(proto.selectedChoiceLabels.call(harness)).toEqual(['Alpha', 'Beta']);
    expect(proto.selectedChoiceCount.call(harness)).toBe(2);
    expect(proto.isChosen.call(harness, 'Beta')).toBe(true);

    proto.toggleChoice.call(harness, 'Alpha');
    expect(state.multiAnswers()).toEqual({ tags: ['Beta'] });
    expect(proto.isChosen.call(harness, 'Alpha')).toBe(false);
  });

  it('enforces the multi-select maximum', () => {
    const { harness, state } = makeHarness(MULTI_GROUP);
    proto.toggleChoice.call(harness, 'Alpha');
    proto.toggleChoice.call(harness, 'Beta', undefined, 1);
    expect(state.multiAnswers()).toEqual({ tags: ['Alpha'] });
  });

  it('writes a grouped single choice into answers', () => {
    const { harness, state } = makeHarness(SINGLE_GROUP);
    expect(proto.isGroupedMulti.call(harness)).toBe(false);

    proto.toggleChoice.call(harness, 'Pro');
    expect(state.answers()).toEqual({ plan: 'Pro' });
    expect(state.multiAnswers()).toEqual({});
    expect(proto.selectedChoiceLabels.call(harness)).toEqual(['Pro']);

    proto.toggleChoice.call(harness, 'Free');
    expect(state.answers()).toEqual({ plan: 'Free' });
    expect(proto.selectedChoiceCount.call(harness)).toBe(1);
  });

  it('treats a graded multi group as single-select into answers', () => {
    const { harness, state } = makeHarness({
      type: 'choices',
      group: 'quiz',
      mode: 'multi',
      answer: 0,
      items: [{ label: 'A' }, { label: 'B' }],
    });
    expect(proto.isGroupedMulti.call(harness)).toBe(false);

    proto.toggleChoice.call(harness, 'B');
    expect(state.answers()).toEqual({ quiz: 'B' });
    expect(state.multiAnswers()).toEqual({});
  });

  it('keeps an ungrouped node in local state, never the shared stores', () => {
    const { harness, state, selected } = makeHarness({
      type: 'choices',
      mode: 'multi',
      items: [{ label: 'A' }, { label: 'B' }],
    });
    expect(proto.hasGroup.call(harness)).toBe(false);

    proto.toggleChoice.call(harness, 'A');
    proto.toggleChoice.call(harness, 'B');
    expect(selected()).toEqual(['A', 'B']);
    expect(state.answers()).toEqual({});
    expect(state.multiAnswers()).toEqual({});
  });

  it('lets an ungrouped single choice replace the previous selection', () => {
    const { harness, selected } = makeHarness({
      type: 'choices',
      mode: 'single',
      items: [{ label: 'A' }, { label: 'B' }],
    });

    proto.toggleChoice.call(harness, 'A');
    proto.toggleChoice.call(harness, 'B');
    expect(selected()).toEqual(['B']);
  });

  it('ignores disabled options', () => {
    const { harness, state } = makeHarness(MULTI_GROUP);
    proto.toggleChoice.call(harness, 'Alpha', true);
    expect(state.multiAnswers()).toEqual({});
  });

  it('reports group presence from the node', () => {
    expect(proto.hasGroup.call(makeHarness(MULTI_GROUP).harness)).toBe(true);
    expect(proto.hasGroup.call(makeHarness({ type: 'choices', items: [] }).harness)).toBe(false);
  });
});

describe('GenuiNodeComponent stepState', () => {
  it('keeps every step neutral when `current` is omitted', () => {
    const { harness } = makeHarness({ type: 'steps', steps: [{ title: 'a' }, { title: 'b' }, { title: 'c' }] });
    for (const index of [0, 1, 2]) {
      expect(proto.stepState.call(harness, index, undefined)).toBe('todo');
    }
  });

  it('marks done/current/todo when `current` is provided', () => {
    const { harness } = makeHarness({ type: 'steps', steps: [] });
    expect(proto.stepState.call(harness, 0, 2)).toBe('done');
    expect(proto.stepState.call(harness, 1, 2)).toBe('done');
    expect(proto.stepState.call(harness, 2, 2)).toBe('current');
    expect(proto.stepState.call(harness, 3, 2)).toBe('todo');
  });
});
