import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const pageTemplate = readFileSync(join(process.cwd(), 'src/app/pages/code-editor/code-editor.page.html'), 'utf8');
const pageStyles = readFileSync(join(process.cwd(), 'src/app/pages/code-editor/code-editor.page.scss'), 'utf8');

describe('CodeEditorPage muted text', () => {
  it('uses the light/dark pairing for page text', () => {
    expect(pageTemplate.match(/text-gray-500 dark:text-gray-100/g)?.length).toBe(8);
    expect(pageStyles).not.toMatch(/\bcolor\s*:\s*var\(--dcf-color-gray-6/);
  });
});
