/**
 * @module app/models/MathPageModel.spec
 * @description Accessibility contract for the math model route: the evaluation result badge is a
 * polite live region, mirroring the barcode and code-editor result badges.
 */
import { describe, expect, it } from 'vitest';
import { NgxRenderingEngine } from 'src/lib/engine/NgxRenderingEngine';
import { MathPageModel } from './MathPageModel';

describe('MathPageModel', () => {
  it('marks the evaluation result badge as a polite live region', () => {
    const engine = NgxRenderingEngine.instance();
    const rootDef = engine.getDecorators(new MathPageModel(), {});
    const badges = (rootDef.children ?? [])
      .flatMap((section) => section.children ?? [])
      .filter((child) => child.tag === 'ngx-decaf-badge');
    const result = badges.find((badge) => badge.props?.['className'] === 'w-full');

    expect(result).toBeDefined();
    expect(result?.props?.['ariaLive']).toBe('polite');
  });
});
