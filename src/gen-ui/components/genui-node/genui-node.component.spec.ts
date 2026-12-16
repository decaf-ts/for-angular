import { ElementRef, isSignal, signal, type WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NgxMediaService, NgxRenderingEngine } from '@decaf-ts/for-angular';
import { TranslateModule } from '@ngx-translate/core';
import { GenuiBlockState } from '../../render-context';
import type { GenuiNode } from '../../types';
import { GenuiNodeComponent } from './genui-node.component';
import { genuiNodeTheme } from './theme';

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

let mediaDark: WritableSignal<boolean>;

/** Media-service stub: records the dark signal and toggles the class on the host. */
function mediaProvider(): { provide: unknown; useValue: unknown } {
  mediaDark = signal(false);
  return {
    provide: NgxMediaService,
    useValue: {
      isDarkModeSignal: mediaDark,
      toggleClass: (host: ElementRef<HTMLElement>, name: string, enabled: boolean) =>
        host.nativeElement.classList.toggle(name, enabled),
    },
  };
}

function mountNode(
  node: GenuiNode,
  state: GenuiBlockState = new GenuiBlockState()
): ComponentFixture<GenuiNodeComponent> {
  const fixture = TestBed.createComponent(GenuiNodeComponent);
  fixture.componentRef.setInput('node', node);
  fixture.componentRef.setInput('state', state);
  fixture.componentRef.setInput('depth', 0);
  fixture.detectChanges();
  return fixture;
}

function el(fixture: ComponentFixture<GenuiNodeComponent>): HTMLElement {
  return fixture.nativeElement as HTMLElement;
}

describe('GenuiNodeComponent render contract', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [GenuiNodeComponent, TranslateModule.forRoot()],
      providers: [mediaProvider()],
    });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('renders the root slot from the theme constant around a text node', () => {
    const fixture = mountNode({ type: 'text', content: 'Hello node' } as GenuiNode);

    const root = el(fixture).querySelector(`.${genuiNodeTheme.root}`);
    expect(root).not.toBeNull();
    expect(root?.tagName.toLowerCase()).toBe('div');
    expect(el(fixture).querySelector('.genui-text')?.textContent?.trim()).toBe('Hello node');
  });

  it('renders tabs through ngx-decaf-tab, activates the first panel and switches on click', () => {
    const fixture = mountNode({
      type: 'tabs',
      tabs: [
        { label: 'One', items: [{ type: 'text', content: 'Tab one' }] },
        { label: 'Two', items: [{ type: 'text', content: 'Tab two' }] },
      ],
    } as GenuiNode);

    const tabs = el(fixture).querySelectorAll('[role="tablist"] [role="tab"]');
    expect(el(fixture).querySelector('ngx-decaf-tab')).not.toBeNull();
    expect(Array.from(tabs).map((node) => node.textContent?.trim())).toEqual(['One', 'Two']);
    expect(el(fixture).querySelector('[role="tabpanel"]:not([hidden])')?.textContent).toContain('Tab one');

    (tabs[1] as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(el(fixture).querySelector('[role="tabpanel"]:not([hidden])')?.textContent).toContain('Tab two');
  });

  it('renders a card container and recurses into its children', () => {
    const fixture = mountNode({
      type: 'card',
      title: 'Card title',
      items: [{ type: 'text', content: 'child leaf' }],
    } as GenuiNode);

    expect(el(fixture).querySelector('.genui-card')).not.toBeNull();
    expect(el(fixture).querySelector('.genui-card .genui-text')?.textContent?.trim()).toBe('child leaf');
    expect(el(fixture).querySelector('.genui-card ngx-decaf-genui-node')).not.toBeNull();
  });

  it('renders the gate slot and aria-disabled for an unmet enableWhen', () => {
    const fixture = mountNode({
      type: 'text',
      content: 'locked',
      enableWhen: { field: 'plan', op: 'eq', value: 'pro' },
    } as GenuiNode);

    const gate = el(fixture).querySelector(`.${genuiNodeTheme.gate}`);
    expect(gate).not.toBeNull();
    expect(gate?.textContent).toContain('Not available yet');
    expect(el(fixture).querySelector(`.${genuiNodeTheme.root}`)?.getAttribute('aria-disabled')).toBe('true');
  });

  it('renders the given disabledReason on a gated node', () => {
    const fixture = mountNode({
      type: 'text',
      content: 'locked',
      enableWhen: { field: 'plan', op: 'eq', value: 'pro' },
      disabledReason: 'Choose the Pro plan first',
    } as GenuiNode);

    expect(el(fixture).querySelector(`.${genuiNodeTheme.gate}`)?.textContent).toContain(
      'Choose the Pro plan first'
    );
  });

  it('renders the fallback slot for an unknown node type', () => {
    const fixture = mountNode({ type: 'not-a-vocabulary-type' } as unknown as GenuiNode);

    const fallback = el(fixture).querySelector(`.${genuiNodeTheme.fallback}`);
    expect(fallback).not.toBeNull();
    expect(fallback?.textContent).toContain('Unsupported component: not-a-vocabulary-type');
  });

  it('exposes the IDecafComponent surface, a generated uid and the caller class merge', () => {
    const fixture = mountNode({ type: 'text', content: 'Hello' } as GenuiNode);
    const component = fixture.componentInstance;

    for (const name of ['className', 'uid', 'locale', 'refreshing', 'enableDarkMode'] as const) {
      expect(isSignal(component[name]), name).toBe(true);
    }
    expect(isSignal(component.elementClass)).toBe(true);
    expect(component.uid()).toMatch(/^dcf-genui-node-/);
    expect(component.elementClass()).toContain(genuiNodeTheme.root);

    fixture.componentRef.setInput('className', 'caller-class');
    fixture.detectChanges();
    const root = el(fixture).querySelector(`.${genuiNodeTheme.root}`)!;
    expect(root.classList.contains('caller-class')).toBe(true);
    expect(root.classList.contains(genuiNodeTheme.root)).toBe(true);
  });

  it('toggles the dark palette class from the media signal', () => {
    const fixture = mountNode({ type: 'text', content: 'Hello' } as GenuiNode);
    const host = el(fixture);

    expect(host.classList.contains('dcf-palette-dark')).toBe(false);
    mediaDark.set(true);
    fixture.detectChanges();
    expect(host.classList.contains('dcf-palette-dark')).toBe(true);
    fixture.componentRef.setInput('enableDarkMode', false);
    fixture.detectChanges();
    expect(host.classList.contains('dcf-palette-dark')).toBe(false);
  });

  it('registers with the rendering engine under its tag', () => {
    expect(NgxRenderingEngine.components('ngx-decaf-genui-node').constructor).toBe(GenuiNodeComponent);
  });
});
