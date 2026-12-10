import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const pageTemplate = readFileSync(join(process.cwd(), 'src/app/pages/barcode/barcode.page.html'), 'utf8');

function luminance(hex: string): number {
  const channels = [0, 2, 4].map((offset) => {
    const value = parseInt(hex.slice(1 + offset, 3 + offset), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function contrast(foreground: string, background: string): number {
  const text = luminance(foreground);
  const surface = luminance(background);
  return (Math.max(text, surface) + 0.05) / (Math.min(text, surface) + 0.05);
}

describe('BarcodePage contrast', () => {
  it('uses the muted-text palette pairing for intro, scale output, and character count', () => {
    expect(pageTemplate.match(/text-gray-500 dark:text-gray-100/g)).toHaveLength(3);
    expect(pageTemplate).not.toContain('dcf-color-gray-6');
  });

  it('keeps those texts at WCAG AA on their light and dark surfaces', () => {
    const pairings = [
      ['#6b7280', '#ffffff'], // Intro on the light card.
      ['#6b7280', '#f9fafb'], // Caption/output on the light gray-50 surface.
      ['#f3f4f6', '#181f2d'], // Intro on the white 3% card over gray-900.
      ['#f3f4f6', '#1f2937'], // Caption/output on the dark gray-800 surface.
    ];

    for (const [foreground, background] of pairings) {
      expect(contrast(foreground, background)).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('keeps the card title pairing above AA on the card surface', () => {
    expect(contrast('#111827', '#ffffff')).toBeGreaterThanOrEqual(4.5);
    expect(contrast('#ffffff', '#181f2d')).toBeGreaterThanOrEqual(4.5);
  });
});
