/**
 * @module stories/utils/stories-contract.spec
 * @summary Where a story lives and which frame it has.
 * @description A story sits beside its component and takes the frame of `getStoryMeta`. `src/stories`
 * keeps only the stories that show no single component, listed in `STAYS`.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join, posix } from 'node:path';

/** Stories of `src/stories` that show no single component. */
const STAYS = [
  'configure.stories.ts',
  'dashboard.page.stories.ts',
  'form-elements-gallery.stories.ts',
  'model-builder.page.stories.ts',
];

/** Stories outside `src/stories` that draw no frame, each with the reason. */
const NO_FRAME: Record<string, string> = {
  'src/agent/components/agent-chat/agent-chat.stories.ts': 'the chat surface fills the page',
  'src/agent/components/agent-chat/agent-chat-fake.stories.ts': 'the chat surface fills the page',
  'src/agent/components/chat-conversation/chat-conversation.stories.ts': 'the transcript fills the page',
  'src/agent/components/dsw-settings-drawer/dsw-settings-drawer.stories.ts': 'it opens over the page',
  'src/storyboard/components/storyboard-tutorial/storyboard-tutorial.stories.ts': 'it opens over the page',
  'src/diagrams/components/graph/components/graph-node-edit-modal/graph-node-configs.stories.ts':
    'it opens over the page',
  'src/diagrams/components/graph/components/graph-node-edit-modal/graph-node-edit-modal.stories.ts':
    'it opens over the page',
  'src/diagrams/components/graph/components/graph-switch-edit-modal/graph-switch-edit-modal.stories.ts':
    'it opens over the page',
  'src/app/pages/graph/executions/workflow-execution-list.stories.ts': 'it is a whole page',
  'src/app/pages/graph/graph-node-workflows.stories.ts': 'it is a whole page',
  'src/app/pages/graph/graph-workflow-create-modal.stories.ts': 'it opens over the page',
  'src/app/pages/graph/graph.page.stories.ts': 'it is a whole page',
  'src/app/pages/graph/list/workflow-list.stories.ts': 'it is a whole page',
  'src/app/pages/login/login.page.stories.ts': 'it is a whole page',
  'src/app/pages/model/model.page.stories.ts': 'it is a whole page',
  'src/lib/components/imenu/imenu.stories.ts': 'a whole application layout with its menu',
  'src/lib/components/menu/menu.stories.ts': 'a whole application layout with its menu',
  'src/lib/components/structure/shell/shell.stories.ts': 'it is the application shell',
  'src/lib/components/page/page.stories.ts': 'it is a whole page',
  'src/lib/components/modal/modal.stories.ts': 'it opens over the page',
  'src/lib/components/offcanvas/offcanvas.stories.ts': 'it opens over the page',
  'src/lib/components/toast/toast.stories.ts': 'it opens over the page',
  'src/lib/components/loading/loading.stories.ts': 'it opens over the page',
};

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
  for (const [, specifier] of content.matchAll(/(?:from|import\(|import)\s*['"]([^'"]+)['"]/g)) {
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
    const path = `${STORIES_ROOT}x.stories.ts`;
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
    expect(findingsOf(path, `${framed} import '../../../app/seed';`)).toEqual([
      `${path}: imports src/app by ../../../app/seed`,
    ]);
    expect(findingsOf(path, `${framed} import '../../../lib/x';`)).toEqual([
      `${path}: enters src/lib by ../../../lib/x`,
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

  it('keeps the infinite list and table stories on the page shell', () => {
    for (const name of ['list', 'table']) {
      expect(read(`src/lib/components/${name}/${name}.stories.ts`)).toMatch(/['"]page['"],?\s*\)/);
    }
  });

  it('keeps the overlay stories without a frame', () => {
    for (const name of ['modal', 'offcanvas', 'toast', 'loading']) {
      const path = `src/lib/components/${name}/${name}.stories.ts`;
      expect(Object.keys(NO_FRAME)).toContain(path);
      expect(read(path)).not.toContain('dcfFrame');
    }
  });

  it('keeps stories out of the app build and inside the Storybook type check', () => {
    const config = (path: string) => JSON.parse(read(path).replace(/^\/\*.*\*\/$/m, ''));
    expect(config('tsconfig.app.json').exclude).toContain('src/**/*.stories.ts');
    const storybook = config('.storybook/tsconfig.json');
    expect(storybook.include).toContain('../src/**/*.stories.*');
    expect(storybook.exclude.join()).not.toContain('stories');
  });
});
