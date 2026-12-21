/**
 * @module app/models/ScrumPageModel.spec
 * @description Guards for the scrum route model controls: boolean checkbox fields (so the
 * checkbox value passes model type validation) and the searchbar placeholder left unbound so the
 * component resolves its translated fallback instead of rendering a raw catalog key.
 */
import { type Constructor, Metadata } from '@decaf-ts/decoration';
import { Model } from '@decaf-ts/decorator-validation';
import { describe, expect, it } from 'vitest';
import en from '../../assets/i18n/en.json';
import pt from '../../assets/i18n/pt.json';
import { ScrumControlsModel } from './ScrumPageModel';

const meta = Model as unknown as {
  uiElementOf: (c: Constructor, prop: string) => { tag?: string; props?: Record<string, unknown> } | undefined;
};

describe('ScrumPageModel controls', () => {
  it('declares the state checkboxes as boolean so the checkbox value passes type validation', () => {
    for (const field of ['readOnly', 'loading', 'error'] as const) {
      expect(Metadata.type(ScrumControlsModel, field)).toBe(Boolean);
    }
  });

  it('leaves the searchbar placeholder unbound so it resolves the translated fallback', () => {
    const element = meta.uiElementOf(ScrumControlsModel, 'search');
    expect(element?.tag).toBe('ngx-decaf-searchbar');
    expect(element?.props?.['placeholder']).toBeUndefined();
  });

  it('defines errors.type in both catalogs', () => {
    expect((en as { errors?: Record<string, string> }).errors?.['type']).toBeTruthy();
    expect((pt as { errors?: Record<string, string> }).errors?.['type']).toBeTruthy();
  });
});
