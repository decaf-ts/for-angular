import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const pageTemplate = readFileSync(join(process.cwd(), 'src/app/pages/calendar/calendar.page.html'), 'utf8');
const pageStyles = readFileSync(join(process.cwd(), 'src/app/pages/calendar/calendar.page.scss'), 'utf8');

describe('CalendarPage muted text', () => {
  it('uses the light/dark pairing for page text and keeps gray-6 only for the input border', () => {
    expect(pageTemplate.match(/text-gray-500 dark:text-gray-100/g)?.length).toBe(7);
    expect(pageStyles).not.toMatch(/\bcolor\s*:\s*var\(--dcf-color-gray-6/);
    expect(pageStyles).toContain('border: 1px solid var(--dcf-color-gray-6, #6b7580)');
  });
});
