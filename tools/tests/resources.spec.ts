import { describe, expect, it } from 'vitest';
import { APP, IONIC_PACKAGE, LIB, ROUTES, createWorkspace, runner, snapshot } from './helpers';

const THEME = `export interface IButtonTheme { readonly base: string }\nexport const buttonTheme = {} as const satisfies IButtonTheme;\n`;
const STORY_HELPERS = {
  '/src/stories/utils/story-meta.ts': '',
  '/src/stories/utils/story-frame.ts': '',
  '/src/stories/utils/dark-mode.ts': '',
};

describe('never overwrite', () => {
  it('every failing run leaves the tree with no new file', async () => {
    const scenarios: Array<[string, Record<string, unknown>, Record<string, string>, Record<string, unknown>]> = [
      ['component', { name: '../outside/x', project: 'lib' }, {}, { lib: LIB }],
      ['component', { name: 'x', path: 'docs' }, {}, { lib: LIB, app: APP }],
      [
        'component',
        { name: 'test', project: 'lib' },
        { '/src/lib/components/test/test.component.ts': 'X' },
        { lib: LIB },
      ],
      [
        'storybook',
        { name: 'button', project: 'lib' },
        {
          ...STORY_HELPERS,
          '/src/lib/components/button/theme.ts': THEME,
          '/src/lib/components/button/button.stories.ts': 'X',
        },
        { lib: LIB },
      ],
      [
        'page',
        { name: 'my-card', project: 'app' },
        { '/package.json': IONIC_PACKAGE, '/src/app/app.routes.ts': ROUTES, '/src/app/my-card/my-card.page.ts': 'X' },
        { app: APP },
      ],
      [
        'page',
        { name: 'my-card', project: 'app' },
        { '/package.json': '{}', '/src/app/app.routes.ts': ROUTES },
        { app: APP },
      ],
    ];

    for (const [schematic, options, files, projects] of scenarios) {
      const tree = createWorkspace(projects, files);
      const before = snapshot(tree);
      await expect(
        runner.runSchematic(schematic, options, tree),
        `${schematic} ${JSON.stringify(options)}`
      ).rejects.toThrow();
      expect(snapshot(tree), `${schematic} ${JSON.stringify(options)}`).toEqual(before);
    }
  });

  it('no schematic touches a barrel', async () => {
    const barrels = {
      '/src/lib/components/index.ts': "export * from './a/a.component';\n",
      '/src/lib/index.ts': "export * from './components';\n",
      // Joined so that the scan for `src/stories/` paths does not read a fixture as a file of the repository.
      [['', 'src', 'stories', 'index.ts'].join('/')]: "export * from './a.stories';\n",
    };
    const files = {
      ...barrels,
      ...STORY_HELPERS,
      '/package.json': IONIC_PACKAGE,
      '/src/app/app.routes.ts': ROUTES,
      '/src/lib/components/button/theme.ts': THEME,
    };
    const tree = createWorkspace({ lib: LIB, app: APP }, files);

    let current = await runner.runSchematic('component', { name: 'test', project: 'lib' }, tree);
    current = await runner.runSchematic('page', { name: 'my-card', project: 'app' }, current);
    current = await runner.runSchematic('storybook', { name: 'button', project: 'lib' }, current);

    for (const [file, content] of Object.entries(barrels)) {
      expect(current.readContent(file), file).toBe(content);
    }
  });
});
