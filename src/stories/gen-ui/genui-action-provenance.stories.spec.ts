import { GenuiActionProvenanceComponent } from '@decaf-ts/for-angular/gen-ui';

import stories, {
  DarkMode,
  Default,
  Empty,
  Failed,
  Pending,
} from './genui-action-provenance.stories';

describe('genui-action-provenance.stories — Storybook contract', () => {
  it('exposes the Gen UI/Action provenance meta and every story', () => {
    expect(stories.title).toBe('Components/Gen UI/Action provenance');
    expect(stories.component).toBe(GenuiActionProvenanceComponent);
    expect(Default).toBeDefined();
    expect(Pending).toBeDefined();
    expect(Failed).toBeDefined();
    expect(Empty).toBeDefined();
    expect(DarkMode).toBeDefined();
  });

  it('pins the sent record, its play and the deterministic service stub', () => {
    const metaParameters = ((stories as any).parameters ?? {}) as any;
    expect(metaParameters.provenance).toMatchObject({ name: 'approve', status: 'sent' });
    expect(metaParameters.provenance.payload).toEqual({ label: 'Approve', note: 'Release 4.2' });
    expect(typeof (Default as any).play).toBe('function');
    expect(Array.isArray((stories as any).decorators)).toBe(true);
  });

  it('wires the pending, failed, empty and dark states with their plays', () => {
    expect(((Pending as any).parameters ?? {}).provenance.status).toBe('pending');
    expect(((Failed as any).parameters ?? {}).provenance.status).toBe('failed');
    expect(((Failed as any).parameters ?? {}).provenance.error).toBe('Network unavailable');
    expect(((Empty as any).parameters ?? {}).provenance).toBeNull();
    expect(typeof (Pending as any).play).toBe('function');
    expect(typeof (Failed as any).play).toBe('function');
    expect(typeof (Empty as any).play).toBe('function');
    expect(Array.isArray((Pending as any).decorators)).toBe(true);
    expect(Array.isArray((Failed as any).decorators)).toBe(true);
    expect(Array.isArray((Empty as any).decorators)).toBe(true);
    expect(typeof (DarkMode as any).render).toBe('function');
  });
});
