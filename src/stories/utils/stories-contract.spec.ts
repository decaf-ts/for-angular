/**
 * @module stories/utils/stories-contract.spec
 * @summary Where a story lives and which frame it has.
 * @description A story sits beside its component and takes the frame of `getStoryMeta`. `src/stories`
 * keeps only the stories that show no single component, listed in `STAYS`.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join, posix } from 'node:path';

/** Stories of `src/stories` that show no single component. */
const STAYS_FOR_GOOD = [
  'configure.stories.ts',
  'dashboard.page.stories.ts',
  'form-elements-gallery.stories.ts',
  'model-builder.page.stories.ts',
];

/** Stories and areas that did not move yet. The commit that moves them takes them out. */
const PENDING = [
  'agent/',
  'barcode/',
  'builders/',
  'calendar/',
  'camera/',
  'charts/',
  'code-editor/',
  'cron/',
  'diagrams/',
  'gantt/',
  'kanban/',
  'math/',
  'scanner/',
  'scrum/',
  'storyboard/',
  'terminal/',
  'add-properties.stories.ts',
  'alert.stories.ts',
  'badge.stories.ts',
  'button.stories.ts',
  'card.stories.ts',
  'checkbox.stories.ts',
  'container.stories.ts',
  'crud-field.stories.ts',
  'crud-form.stories.ts',
  'crud-wizard.stories.ts',
  'date-picker.stories.ts',
  'dropdown.stories.ts',
  'editable-table.stories.ts',
  'empty-state.stories.ts',
  'error-message.stories.ts',
  'fieldset.stories.ts',
  'file-input.stories.ts',
  'file-upload.stories.ts',
  'filter.stories.ts',
  'flex.stories.ts',
  'grid.stories.ts',
  'header.stories.ts',
  'icon.stories.ts',
  'image.stories.ts',
  'imenu.stories.ts',
  'input-field.stories.ts',
  'label.stories.ts',
  'lang-toggle.stories.ts',
  'layout.stories.ts',
  'link.stories.ts',
  'list-item.stories.ts',
  'list.stories.ts',
  'loading.stories.ts',
  'login.page.stories.ts',
  'logo.stories.ts',
  'menu.stories.ts',
  'modal.stories.ts',
  'model-builder.stories.ts',
  'model.page.stories.ts',
  'multi-input.stories.ts',
  'multi-select.stories.ts',
  'not-found.stories.ts',
  'offcanvas.stories.ts',
  'page.stories.ts',
  'pagination.stories.ts',
  'password-field.stories.ts',
  'pin.stories.ts',
  'progress.stories.ts',
  'radio.stories.ts',
  'range.stories.ts',
  'renderer.stories.ts',
  'searchbar.stories.ts',
  'select.stories.ts',
  'shell.stories.ts',
  'spinner.stories.ts',
  'svg.directive.stories.ts',
  'tab.stories.ts',
  'table.stories.ts',
  'text-area.stories.ts',
  'text.stories.ts',
  'theme-toggle.stories.ts',
  'time-picker.stories.ts',
  'toast.stories.ts',
  'tooltip.stories.ts',
  'translate.pipe.stories.ts',
  'truncate.pipe.stories.ts',
];

const STAYS = [...STAYS_FOR_GOOD, ...PENDING];

/** Stories outside `src/stories` that draw no frame, each with the reason. */
const NO_FRAME: Record<string, string> = {};

const STORIES_ROOT = 'src/stories/';

/** Every story file under one folder, as paths relative to the package root. */
function storiesUnder(dir: string): string[] {
  return readdirSync(join(process.cwd(), dir), { withFileTypes: true }).flatMap((entry) => {
    const path = `${dir}/${entry.name}`;
    if (entry.isDirectory()) return storiesUnder(path);
    return entry.name.endsWith('.stories.ts') ? [path] : [];
  });
}

/**
 * Checks one story file against the placement and frame rules.
 *
 * @param path - File path relative to the package root.
 * @param content - File source.
 * @returns One finding per broken rule; empty when the file follows them.
 */
function findingsOf(path: string, content: string): string[] {
  if (path.startsWith(STORIES_ROOT)) {
    const name = path.slice(STORIES_ROOT.length);
    const stays = STAYS.some((item) => (item.endsWith('/') ? name.startsWith(item) : name === item));
    return stays ? [] : [`${path}: not in STAYS`];
  }
  const findings: string[] = [];
  if (!NO_FRAME[path] && !/dcfFrame: '(small|default|full)'/.test(content)) findings.push(`${path}: no dcfFrame`);
  if (content.includes('darkModeTemplate(')) findings.push(`${path}: calls darkModeTemplate`);
  const inApp = path.startsWith('src/app/');
  const inEntry = !inApp && !path.startsWith('src/lib/');
  for (const [, specifier] of content.matchAll(/(?:from|import\()\s*['"]([^'"]+)['"]/g)) {
    const relative = specifier.startsWith('.');
    const target = relative ? posix.join(posix.dirname(path), specifier) : specifier;
    if (inEntry && relative && target.startsWith('src/lib/')) findings.push(`${path}: enters src/lib by ${specifier}`);
    if (!inApp && /^(src\/)?app\//.test(target)) findings.push(`${path}: imports src/app by ${specifier}`);
  }
  return findings;
}

const read = (path: string): string => readFileSync(join(process.cwd(), path), 'utf8');

describe('stories-contract', () => {
  const framed = "parameters: { dcfFrame: 'small' }";

  it('reports a story without a frame outside src/stories', () => {
    const path = 'src/lib/components/x/x.stories.ts';
    expect(findingsOf(path, '')).toEqual([`${path}: no dcfFrame`]);
    expect(findingsOf(path, framed)).toEqual([]);
  });

  it('reports a story of src/stories that is not in STAYS', () => {
    const path = 'src/stories/x.stories.ts';
    expect(findingsOf(path, '')).toEqual([`${path}: not in STAYS`]);
    expect(findingsOf('src/stories/configure.stories.ts', '')).toEqual([]);
  });

  it('reports darkModeTemplate, a relative path into src/lib and an import of src/app', () => {
    const path = 'src/agent/components/x/x.stories.ts';
    const source = `${framed}
      import { A } from '../../../lib/a';
      import { B } from '../../../app/models/B';
      darkModeTemplate('');`;
    expect(findingsOf(path, source)).toEqual([
      `${path}: calls darkModeTemplate`,
      `${path}: enters src/lib by ../../../lib/a`,
      `${path}: imports src/app by ../../../app/models/B`,
    ]);
    expect(findingsOf('src/app/pages/x/x.stories.ts', `${framed} import { B } from '../../models/B';`)).toEqual([]);
  });

  it('keeps every story of the repository in place', () => {
    expect(storiesUnder('src').flatMap((path) => findingsOf(path, read(path)))).toEqual([]);
  });

  it('lists in STAYS and NO_FRAME only what exists', () => {
    const files = storiesUnder('src');
    const stale = [...STAYS.map((item) => `${STORIES_ROOT}${item}`), ...Object.keys(NO_FRAME)].filter(
      (item) => !files.some((file) => (item.endsWith('/') ? file.startsWith(item) : file === item))
    );
    expect(stale).toEqual([]);
  });

  it('keeps stories out of the app build and inside the Storybook type check', () => {
    const config = (path: string) => JSON.parse(read(path).replace(/^\/\*.*\*\/$/m, ''));
    expect(config('tsconfig.app.json').exclude).toContain('src/**/*.stories.ts');
    const storybook = config('.storybook/tsconfig.json');
    expect(storybook.include).toContain('../src/**/*.stories.*');
    expect(storybook.exclude.join()).not.toContain('stories');
  });
});
