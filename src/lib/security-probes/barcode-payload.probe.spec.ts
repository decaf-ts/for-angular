/**
 * SECURITY-REVIEW PROBE — SAA-1630 (Red Team Web Pentester).
 *
 * Barcode pipeline probes: user-controlled payload -> @bwip-js/browser ->
 * validateBarcodeSvg -> inert SVG / container markup.
 * Demonstrates that hostile payloads cannot survive into the rendered SVG.
 */
import { BarcodeTypes, createBarcodeContainer, renderBarcodeSvg } from '../../barcode/public-api';

const XSS = 'window.__barcodeExecuted=true';

describe('[SAA-1630 PROBE] barcode user payload -> trusted SVG chain', () => {
  beforeAll(() => {
    (window as unknown as Record<string, unknown>)['__barcodeExecuted'] = false;
  });

  it('qr payload containing an img-onerror vector yields no img/handler markup', async () => {
    const svg = await renderBarcodeSvg(`<img src=x onerror="${XSS}">`, { bcid: BarcodeTypes.qrcode });
    const lower = svg.toLowerCase();
    expect(lower).not.toContain('<img');
    expect(lower).not.toContain('onerror');
    expect(lower).not.toContain('<script');
    expect(lower).not.toContain('text'); // no text nodes, glyphs are paths
    const host = document.createElement('div');
    host.innerHTML = svg;
    expect(host.querySelector('img')).toBeNull();
    expect((window as unknown as Record<string, unknown>)['__barcodeExecuted']).toBe(false);
  });

  it('datamatrix payload with angle-bracket script markup is encoded, never emitted as markup', async () => {
    const svg = await renderBarcodeSvg(`<script>${XSS}</script>`, { bcid: BarcodeTypes.datamatrix });
    const lower = svg.toLowerCase();
    expect(lower).not.toContain('<script');
    expect((window as unknown as Record<string, unknown>)['__barcodeExecuted']).toBe(false);
  });

  it('alttext option cannot smuggle markup into the output', async () => {
    const svg = await renderBarcodeSvg('ALT', {
      bcid: BarcodeTypes.qrcode,
      options: { alttext: `" onload="${XSS}` },
    });
    const lower = svg.toLowerCase();
    expect(lower).not.toContain('onload');
    expect(lower).not.toContain('<text');
  });

  it('createBarcodeContainer: hostile payload still yields a validated svg-only container', async () => {
    const container = await createBarcodeContainer(`<svg onload="${XSS}"><rect/></svg>`, {
      bcid: BarcodeTypes.datamatrix,
    });
    if (container) {
      const lower = container.innerHTML.toLowerCase();
      expect(lower).not.toContain('onload');
      expect(lower.startsWith('<svg')).toBe(true);
      expect(container.getAttribute('style')).toMatch(/^width: \d+px; height: \d+px;$/);
    }
    expect((window as unknown as Record<string, unknown>)['__barcodeExecuted']).toBe(false);
  });

  it('outerHTML round-trip serializes without injecting attacker markup', async () => {
    const container = await createBarcodeContainer('(01)09501101530003', { bcid: BarcodeTypes.datamatrix });
    expect(container).toBeTruthy();
    const outer = container!.outerHTML;
    expect(outer.toLowerCase()).not.toContain('onerror');
    expect(outer.toLowerCase()).not.toContain('<script');
  });
});
