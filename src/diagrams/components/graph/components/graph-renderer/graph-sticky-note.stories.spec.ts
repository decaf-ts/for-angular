/**
 * @module for-angular/stories/graph-sticky-note.stories.spec
 * @summary P4-13 / UI12 Storybook contract for canvas sticky notes.
 * @description Proves the story exposes the canvas-annotation host and both
 * stories, and that the primary story carries a `play` interaction that drives
 * the real "Add sticky note" affordance (the storybook build compiles and renders it).
 */
import stories, { multipleNotes, stickyNote } from './graph-sticky-note.stories';

describe('graph-sticky-note.stories — Storybook contract', () => {
  it('exposes the canvas sticky-note story host and both stories', () => {
    expect(stories.title).toBe('Libraries/Diagrams/Canvas/Sticky note');
    expect(stories.component).toBeDefined();
    expect(typeof stories.component).toBe('function');
    expect(stickyNote).toBeDefined();
    expect(multipleNotes).toBeDefined();
  });

  it('wires the per-story note counts', () => {
    expect(stickyNote.args).toEqual({ noteCount: 1 });
    expect(multipleNotes.args).toEqual({ noteCount: 3 });
  });

  it('gives the primary story a play interaction over the Add sticky note affordance', () => {
    expect(typeof stickyNote.play).toBe('function');
    const source = String(stickyNote.play);
    expect(source).toMatch(/add sticky note/i);
    expect(source).toContain('.graph-annotation');
  });
});
