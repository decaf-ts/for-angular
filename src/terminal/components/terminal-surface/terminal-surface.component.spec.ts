/**
 * Regression tests for DECAF-895 (G15 / SAA-3830) — terminal surface
 * undefined interactions payload.
 *
 * `TerminalSurfaceComponent` used to call `.filter` directly on
 * `this.interactions()`. When the host page handed it a non-array value
 * (`undefined`, `null`, or a malformed payload) the computed threw a
 * `TypeError` during change detection and the surface failed to render.
 *
 * The guard normalizes a non-array input to `[]` inside `pending`, so mounting
 * with `interactions = undefined` must not throw, `pending()`/`pendingCount()`
 * stay empty, and the empty state renders.
 */
import { TestBed } from '@angular/core/testing';
import type { ComponentFixture } from '@angular/core/testing';

import { TerminalSurfaceComponent } from '@decaf-ts/for-angular/terminal';
import type { TerminalInteractionSnapshot } from '@decaf-ts/for-angular/terminal';

function mount(inputs: Record<string, unknown> = {}): ComponentFixture<TerminalSurfaceComponent> {
  const fixture = TestBed.createComponent(TerminalSurfaceComponent);
  for (const [key, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(key, value);
  }
  fixture.detectChanges();
  return fixture;
}

function root(fixture: ComponentFixture<TerminalSurfaceComponent>): HTMLElement {
  return fixture.nativeElement as HTMLElement;
}

function normalize(value: string | null | undefined): string {
  return (value ?? '').replace(/\s+/g, ' ').trim();
}

function pendingInMemory(): TerminalInteractionSnapshot {
  return {
    id: 'interaction-1',
    sessionId: 'session-1',
    kind: 'question',
    status: 'pending',
    payload: { questions: [{ question: 'Continue?' }] },
    createdAt: 1,
    updatedAt: 1,
  } as TerminalInteractionSnapshot;
}

describe('TerminalSurfaceComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TerminalSurfaceComponent],
    });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('mounts with interactions = undefined without throwing', () => {
    expect(() => mount({ interactions: undefined })).not.toThrow();
  });

  it('renders the empty state when interactions = undefined', () => {
    const fixture = mount({ interactions: undefined });

    expect(fixture.componentInstance.pending()).toEqual([]);
    expect(fixture.componentInstance.pendingCount()).toBe(0);

    const empty = root(fixture).querySelector('.terminal-surface__empty');
    expect(empty).not.toBeNull();
    expect(normalize(empty?.textContent)).toContain('No pending questions or approvals.');
    expect(root(fixture).querySelector('.terminal-surface__list')).toBeNull();
  });

  it('treats a non-array payload as empty without throwing', () => {
    const fixture = mount({ interactions: null });

    expect(fixture.componentInstance.pending()).toEqual([]);
    expect(fixture.componentInstance.pendingCount()).toBe(0);
    expect(root(fixture).querySelector('.terminal-surface__empty')).not.toBeNull();
  });

  it('still filters settled interactions out of a real array', () => {
    const pending = pendingInMemory();
    const settled = {
      ...pendingInMemory(),
      id: 'interaction-2',
      status: 'answered',
    } as TerminalInteractionSnapshot;

    const fixture = mount({ interactions: [pending, settled] });

    expect(fixture.componentInstance.pending()).toEqual([pending]);
    expect(fixture.componentInstance.pendingCount()).toBe(1);
    expect(root(fixture).querySelector('.terminal-surface__empty')).toBeNull();
  });
});
