/**
 * @module for-angular/graph/i18n/graph-translate.service.spec
 * @summary Graph locale resolver contract.
 * @description Proves the resolver falls back to the supplied default when
 * `@ngx-translate` is absent, while a loaded translation wins and an empty
 * value (missing key during loading) still returns the fallback.
 */
import { TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';

import { GraphTranslateService } from './graph-translate.service';

describe('GraphTranslateService', () => {
  afterEach(() => TestBed.resetTestingModule());

  it('returns the fallback when no translate service is provided', () => {
    TestBed.configureTestingModule({ providers: [GraphTranslateService] });
    const service = TestBed.inject(GraphTranslateService);
    expect(service.key('graph.editor.rail.note', 'Add sticky note')).toBe('Add sticky note');
  });

  it('returns the loaded translation when the key resolves', () => {
    TestBed.configureTestingModule({
      providers: [
        GraphTranslateService,
        {
          provide: TranslateService,
          useValue: { instant: (key: string) => (key === 'graph.editor.rail.note' ? 'Nota adesiva' : key) },
        },
      ],
    });
    const service = TestBed.inject(GraphTranslateService);
    expect(service.key('graph.editor.rail.note', 'Add sticky note')).toBe('Nota adesiva');
  });

  it('returns the fallback when the translation resolves empty', () => {
    TestBed.configureTestingModule({
      providers: [GraphTranslateService, { provide: TranslateService, useValue: { instant: () => '' } }],
    });
    const service = TestBed.inject(GraphTranslateService);
    expect(service.key('graph.editor.rail.note', 'Add sticky note')).toBe('Add sticky note');
  });
});
