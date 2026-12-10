import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { MathPage } from './math.page';

const pageTemplate = readFileSync(join(process.cwd(), 'src/app/pages/math/math.page.html'), 'utf8');
const pageStyles = readFileSync(join(process.cwd(), 'src/app/pages/math/math.page.scss'), 'utf8');

describe('MathPage', () => {
  it('uses the accessible muted-text pairing for the intro', () => {
    expect(pageTemplate).toContain('class="text-gray-500 dark:text-gray-100"');
    expect(pageStyles).not.toMatch(/\bcolor\s*:\s*var\(--dcf-color-gray-6/);
  });

  it('keeps the integral example as valid LaTeX and evaluates it to one third', () => {
    const page = new MathPage() as unknown as {
      examples: { id: string; latex: string }[];
      value: () => string;
      evaluation: () => { state: string; result?: string };
      handleApplyExample(example: { id: string; latex: string }): void;
    };
    const integral = page.examples.find(({ id }) => id === 'integral');

    expect(integral).toBeDefined();
    page.handleApplyExample(integral!);

    expect(page.value()).toBe('\\int_0^1 x^{2} \\, dx');
    expect(page.evaluation()).toEqual({ state: 'ok', result: '0.3333333333333333' });
  });
});
