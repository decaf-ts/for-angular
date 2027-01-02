import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import {
  DEFAULT_SKILL_DIR,
  REPO_ROOT,
  buildSkill,
  defaultConfig,
  entryFiles,
  extractComponents,
  loadConfig,
  renderIndex,
  renderSkill,
  replaceGuideApi,
  splitFrontMatter,
  writeExamples,
} from './build-ui-skill.mjs';
import {
  REQUIRED_BLOCKS,
  checkPaths,
  scanHtml,
  scanTs,
  validateSkill,
} from '../skills/decaf-angular-ui/scripts/check.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const tempDirs = [];

function makeTempDir(prefix = 'ui-skill-test-') {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  tempDirs.push(dir);
  return dir;
}

afterEach(() => {
  while (tempDirs.length) {
    const dir = tempDirs.pop();
    try {
      fs.rmSync(dir, { recursive: true, force: true });
    } catch {
      // best-effort cleanup of a temp fixture
    }
  }
});

function writeFile(root, relative, content) {
  const file = path.join(root, relative);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content, 'utf8');
  return file;
}

function fakeExtracted() {
  const component = (selector, className, entry, file, inputs, outputs) => [
    selector,
    {
      selector,
      class: className,
      entry,
      file,
      inputs,
      outputs,
    },
  ];
  return new Map([
    component(
      'ngx-decaf-alpha',
      'DcfAlphaComponent',
      'lib',
      'src/lib/components/alpha/alpha.component.ts',
      {
        label: { type: 'string', default: "''", required: false },
        disabled: { type: 'boolean', default: 'false', required: false },
      },
      { clickEvent: { type: 'MouseEvent' }, disabledChange: { type: 'boolean' } }
    ),
    component(
      'ngx-decaf-alpha-part',
      'DcfAlphaPartComponent',
      'lib',
      'src/lib/components/alpha/alpha-part.component.ts',
      { value: { type: 'string', default: "''", required: false } },
      {}
    ),
    component(
      'ngx-decaf-beta',
      'DcfBetaComponent',
      'lib',
      'src/lib/components/beta/beta.component.ts',
      { value: { type: 'string', default: "''", required: false } },
      { valueChange: { type: 'string' } }
    ),
    component(
      'ngx-decaf-gamma',
      'DcfGammaComponent',
      'charts',
      'src/charts/components/gamma/gamma.component.ts',
      { theme: { type: 'Partial<IGammaTheme>', default: 'undefined', required: false } },
      { drawnEvent: { type: 'void' } }
    ),
  ]);
}

function writeValidSkillFixture() {
  const root = makeTempDir('ui-skill-fixture-');
  const skillDir = path.join(root, 'skills/decaf-angular-ui');
  const extracted = fakeExtracted();
  writeFile(
    root,
    'src/lib/components/alpha/README.md',
    '# alpha\n\n`ngx-decaf-alpha` and `ngx-decaf-alpha-part`.\n'
  );
  writeFile(root, 'src/lib/components/beta/README.md', '# beta\n\n`ngx-decaf-beta`.\n');
  writeFile(root, 'src/charts/components/gamma/README.md', '# gamma\n\n`ngx-decaf-gamma`.\n');

  const guideFooter = `## Example

\`\`\`html
<ngx-decaf-alpha label="Save" (clickEvent)="save()"></ngx-decaf-alpha>
\`\`\`

## Common mistakes

Binding a model without its change output.

## Accessibility

Built in: focus ring. You must provide: a label.

## API

<!-- api:start -->
<!-- api:end -->

## More

See the component README.
`;
  writeFile(
    skillDir,
    'components/alpha.md',
    `---
components:
  - selector: ngx-decaf-alpha
    intent: First fixture widget.
    triggers: [first widget, primeiro widget]
    notFor:
      - when: the second use case
        use: ngx-decaf-beta
  - selector: ngx-decaf-alpha-part
    internal: true
---

# alpha

${guideFooter}`
  );
  writeFile(
    skillDir,
    'components/beta.md',
    `---
components:
  - selector: ngx-decaf-beta
    intent: Second fixture widget.
    triggers: [second widget, segundo widget]
    notFor:
      - when: the first use case
        use: ngx-decaf-alpha
---

# beta

${guideFooter}`
  );
  writeFile(
    skillDir,
    'components/gamma.md',
    `---
components:
  - selector: ngx-decaf-gamma
    intent: Chart fixture widget.
    triggers: [gamma chart, gráfico gama]
---

# gamma

${guideFooter}`
  );
  for (const slug of REQUIRED_BLOCKS) {
    writeFile(
      skillDir,
      `blocks/${slug}/block.md`,
      `---
block: ${slug}
intent: Fixture block ${slug}.
triggers: [fixture ${slug}, fixture bloco ${slug}]
uses: [ngx-decaf-alpha]
editable: [label]
leaveAlone: [clickEvent]
---

# ${slug}

Fixture block.
`
    );
    writeFile(skillDir, `blocks/${slug}/index.ts`, `export const blockName = '${slug}';\n`);
  }
  writeFile(
    skillDir,
    'SKILL.md',
    `---
name: decaf-angular-ui
description: Fixture skill.
---

# decaf-angular-ui

1. Look for a block first in \`INDEX.md\` (\`blocks/\`), then open a guide in \`components/\`.
2. Pages, models, forms and routes belong to the \`decaf-angular\` skill.
3. Creating or editing a library component belongs to \`decaf-angular-component\`.
`
  );
  writeFile(
    skillDir,
    'guidelines.md',
    `# Guidelines

## Heading order
Use one h1 and ordered headings.

## Translated text
Every visible string goes through translation.

## Contrast
Text must meet WCAG AA contrast.

## Focus
Move focus on open and restore it on close.

## Not colour alone
Show state with text or icons too, never colour alone.

## Control size tokens
Use --dcf-control-height and derived text sizes.

## Spacing
Use the shared spacing scale.
`
  );
  const expectedValues = [
    'ngx-decaf-alpha',
    'ngx-decaf-beta',
    'ngx-decaf-gamma',
    'list-with-filters',
  ];
  const prompts = [];
  for (let i = 0; i < 60; i += 1) {
    prompts.push({
      id: `p${i + 1}`,
      lang: i < 35 ? 'pt' : 'en',
      lookalike: i < 20,
      prompt: `Fixture request ${i + 1}`,
      expected: expectedValues[i % expectedValues.length],
    });
  }
  writeFile(skillDir, 'evals/prompts.json', JSON.stringify(prompts, null, 2) + '\n');

  const rendered = renderSkill({ rootDir: root, skillDir, extracted });
  writeFile(skillDir, 'api.json', rendered.apiText);
  writeFile(skillDir, 'INDEX.md', rendered.indexText);
  for (const guide of rendered.guides) {
    fs.writeFileSync(
      guide.file,
      replaceGuideApi(guide.text, rendered.guideSections.get(guide.file)),
      'utf8'
    );
  }
  return { root, skillDir, extracted };
}

function skillOptions(fixture) {
  return { rootDir: fixture.root, skillDir: fixture.skillDir, extracted: fixture.extracted };
}

let realExtracted;
beforeAll(() => {
  realExtracted = extractComponents(ROOT);
});

describe('decaf-angular-ui generator', () => {
  it('api.json holds every exported component once', () => {
    const entries = entryFiles(ROOT);
    expect(entries).toHaveLength(19);
    expect(realExtracted.size).toBe(155);
    const classes = new Set([...realExtracted.values()].map((record) => record.class));
    expect(classes.size).toBe(155);

    // A class exported by two entries keeps one record; directives and pipes stay out.
    const fixture = makeTempDir('ui-skill-extract-');
    writeFile(
      fixture,
      'tsconfig.json',
      JSON.stringify({
        compilerOptions: { target: 'ES2022', module: 'preserve', experimentalDecorators: true },
      })
    );
    writeFile(
      fixture,
      'src/lib/public-apis.ts',
      `export { AComponent } from './a.component';\nexport { DupComponent } from './dup.component';\nexport { SomeDirective } from './dir.directive';\nexport { SomePipe } from './pipe.pipe';\n`
    );
    writeFile(
      fixture,
      'src/charts/public-api.ts',
      `export { DupComponent } from './dup.component';\n`
    );
    writeFile(
      fixture,
      'src/lib/a.component.ts',
      `@Component({ selector: 'ngx-decaf-a', template: '' }) export class AComponent {}\n`
    );
    writeFile(
      fixture,
      'src/lib/dup.component.ts',
      `@Component({ selector: 'ngx-decaf-dup', template: '' }) export class DupComponent {}\n`
    );
    writeFile(
      fixture,
      'src/lib/dir.directive.ts',
      `@Directive({ selector: 'ngx-decaf-dir' }) export class SomeDirective {}\n`
    );
    writeFile(
      fixture,
      'src/lib/pipe.pipe.ts',
      `@Pipe({ name: 'somePipe' }) export class SomePipe {}\n`
    );
    writeFile(
      fixture,
      'src/charts/dup.component.ts',
      `@Component({ selector: 'ngx-decaf-dup', template: '' }) export class DupComponent {}\n`
    );
    const fixtureExtracted = extractComponents(fixture);
    expect([...fixtureExtracted.keys()].sort()).toEqual(['ngx-decaf-a', 'ngx-decaf-dup']);
    expect(fixtureExtracted.get('ngx-decaf-dup').entry).toBe('lib');

    const skillDir = path.join(makeTempDir('ui-skill-gen-'), 'skills/decaf-angular-ui');
    writeFile(skillDir, 'components/.keep', '');
    const rendered = renderSkill({ rootDir: ROOT, skillDir, extracted: realExtracted });
    expect(Object.keys(JSON.parse(rendered.apiText))).toHaveLength(155);
    expect(rendered.api.has('ngx-decaf-button')).toBe(true);
    expect([...rendered.api.values()].every((record) => typeof record.class === 'string')).toBe(
      true
    );
  });

  it('api lists inherited, model and aliased members', () => {
    const tab = realExtracted.get('ngx-decaf-tab');
    expect(tab.outputs.tabChangeEvent).toBeTruthy();
    expect(tab.outputs.tabChange).toBeUndefined();
    expect(tab.inputs.activeIndex).toBeTruthy();
    expect(tab.outputs.activeIndexChange).toBeTruthy();
    // inherited from DcfBaseDirective
    expect(tab.inputs.uid).toBeTruthy();

    const button = realExtracted.get('ngx-decaf-button');
    expect(button.inputs['aria-label']).toBeTruthy();
    expect(button.inputs.ariaLabelAttribute).toBeUndefined();
    expect(button.inputs.disabled).toBeTruthy();
    expect(button.outputs.disabledChange).toBeTruthy();

    const kanbanBoard = realExtracted.get('ngx-decaf-kanban-board');
    expect(kanbanBoard.inputs.readonly).toBeTruthy();
    expect(kanbanBoard.outputs.readonlyChange).toBeTruthy();
  });

  it('a second build changes no byte', () => {
    const { root, skillDir, extracted } = writeValidSkillFixture();
    const first = buildSkill({ rootDir: root, skillDir, extracted, logger: null });
    const snapshot = new Map();
    for (const file of [
      'api.json',
      'INDEX.md',
      'components/alpha.md',
      'components/beta.md',
      'components/gamma.md',
    ]) {
      snapshot.set(file, fs.readFileSync(path.join(skillDir, file), 'utf8'));
    }
    const second = buildSkill({ rootDir: root, skillDir, extracted, logger: null });
    expect(second.changed).toEqual([]);
    expect(first.changed).toEqual([]);
    for (const [file, previous] of snapshot) {
      expect(fs.readFileSync(path.join(skillDir, file), 'utf8')).toBe(previous);
    }
  });

  it('hand-written text survives a build', () => {
    const { root, skillDir, extracted } = writeValidSkillFixture();
    const file = path.join(skillDir, 'components/alpha.md');
    const outside = (text) => [
      text.slice(0, text.indexOf('<!-- api:start -->')),
      text.slice(text.indexOf('<!-- api:end -->')),
    ];
    // Text a generator could be tempted to normalise: trailing blanks and repeated empty lines.
    const before =
      fs
        .readFileSync(file, 'utf8')
        .replace('# alpha\n', '# alpha  \n\n\n\n')
        .replace('| `label` |', '| `stale` |') + '\n\n';
    fs.writeFileSync(file, before, 'utf8');
    expect(buildSkill({ rootDir: root, skillDir, extracted, logger: null }).changed).toContain(
      file
    );
    const after = fs.readFileSync(file, 'utf8');
    expect(after).not.toContain('`stale`');
    expect(outside(after)).toEqual(outside(before));
  });

  it('an accessor input is part of the api', () => {
    expect(realExtracted.get('ngx-decaf-graph-condition-editor').inputs.portDelegated).toBeTruthy();
  });

  it('writes one compilable host per guide example, on the guide line', async () => {
    const { root, skillDir, extracted } = writeValidSkillFixture();
    buildSkill({ rootDir: root, skillDir, extracted, logger: null });
    expect(await writeExamples({ rootDir: root, skillDir })).toBe(3);
    const out = path.join(root, 'skills/.ui-examples');
    const guide = fs.readFileSync(path.join(skillDir, 'components/alpha.md'), 'utf8').split('\n');
    const line = guide.findIndex((text) => text.startsWith('<ngx-decaf-alpha ')) + 1;
    const html = fs.readdirSync(out).find((name) => name.startsWith('alpha-'));
    expect(fs.readFileSync(path.join(out, html), 'utf8').split('\n')[line - 1]).toContain(
      '<ngx-decaf-alpha '
    );
    const host = fs.readFileSync(path.join(out, 'examples.ts'), 'utf8');
    expect(host).toContain("import { DcfAlphaComponent } from '@decaf-ts/for-angular';");
    expect(host).toContain('  save: any;');
  });
});

describe('decaf-angular-ui skill validation', () => {
  it('check rejects an uncovered and a duplicated component', () => {
    const uncovered = writeValidSkillFixture();
    const alphaFile = path.join(uncovered.skillDir, 'components/alpha.md');
    fs.writeFileSync(
      alphaFile,
      fs.readFileSync(alphaFile, 'utf8').replace('  - selector: ngx-decaf-alpha\n', ''),
      'utf8'
    );
    const uncoveredResult = validateSkill(skillOptions(uncovered));
    expect(
      uncoveredResult.errors.some(
        (entry) => entry.selector === 'ngx-decaf-alpha' && /in no guide/.test(entry.message)
      )
    ).toBe(true);

    const duplicated = writeValidSkillFixture();
    const gammaFile = path.join(duplicated.skillDir, 'components/gamma.md');
    fs.writeFileSync(
      gammaFile,
      fs
        .readFileSync(gammaFile, 'utf8')
        .replace(
          '  - selector: ngx-decaf-gamma\n',
          '  - selector: ngx-decaf-gamma\n  - selector: ngx-decaf-beta\n'
        ),
      'utf8'
    );
    const duplicatedResult = validateSkill(skillOptions(duplicated));
    expect(
      duplicatedResult.errors.some(
        (entry) => entry.selector === 'ngx-decaf-beta' && /in 2 guides/.test(entry.message)
      )
    ).toBe(true);
  });

  it('check rejects an unknown selector in each place', () => {
    const guideUnknown = writeValidSkillFixture();
    const alphaFile = path.join(guideUnknown.skillDir, 'components/alpha.md');
    fs.writeFileSync(
      alphaFile,
      fs
        .readFileSync(alphaFile, 'utf8')
        .replace(
          '    intent: First fixture widget.',
          '    intent: First fixture widget.\n  - selector: ngx-decaf-ghost'
        ),
      'utf8'
    );
    const guideResult = validateSkill(skillOptions(guideUnknown));
    expect(
      guideResult.errors.some((entry) =>
        /unknown selector 'ngx-decaf-ghost' in guide front matter/.test(entry.message)
      )
    ).toBe(true);
    expect(guideResult.errors.some((entry) => entry.file.endsWith('components/alpha.md'))).toBe(
      true
    );

    const notForUnknown = writeValidSkillFixture();
    const notForFile = path.join(notForUnknown.skillDir, 'components/beta.md');
    fs.writeFileSync(
      notForFile,
      fs.readFileSync(notForFile, 'utf8').replace('use: ngx-decaf-alpha', 'use: ngx-decaf-missing'),
      'utf8'
    );
    const notForResult = validateSkill(skillOptions(notForUnknown));
    expect(
      notForResult.errors.some((entry) =>
        /unknown selector 'ngx-decaf-missing' in notFor\.use/.test(entry.message)
      )
    ).toBe(true);
    expect(notForResult.errors.some((entry) => entry.file.endsWith('components/beta.md'))).toBe(
      true
    );

    const blockUnknown = writeValidSkillFixture();
    const blockFile = path.join(blockUnknown.skillDir, 'blocks/dashboard/block.md');
    fs.writeFileSync(
      blockFile,
      fs
        .readFileSync(blockFile, 'utf8')
        .replace('uses: [ngx-decaf-alpha]', 'uses: [ngx-decaf-nowhere]'),
      'utf8'
    );
    const blockResult = validateSkill(skillOptions(blockUnknown));
    expect(
      blockResult.errors.some((entry) =>
        /unknown selector 'ngx-decaf-nowhere' in uses of block/.test(entry.message)
      )
    ).toBe(true);
    expect(
      blockResult.errors.some((entry) => entry.file.endsWith('blocks/dashboard/block.md'))
    ).toBe(true);
  });

  it('check rejects each stale file and writes nothing', () => {
    const { root, skillDir, extracted } = writeValidSkillFixture();
    const targets = [
      { file: 'api.json', mutate: (text) => text + '\n' },
      { file: 'INDEX.md', mutate: (text) => text + '\nstale\n' },
      {
        file: 'components/alpha.md',
        mutate: (text) => text.replace('| `label` |', '| `labell` |'),
      },
    ];
    for (const target of targets) {
      const file = path.join(skillDir, target.file);
      const original = fs.readFileSync(file, 'utf8');
      fs.writeFileSync(file, target.mutate(original), 'utf8');
      const before = new Map();
      for (const candidate of ['api.json', 'INDEX.md', 'components/alpha.md']) {
        before.set(candidate, fs.readFileSync(path.join(skillDir, candidate), 'utf8'));
      }
      const result = validateSkill({ rootDir: root, skillDir, extracted });
      expect(
        result.errors.some(
          (entry) => entry.file.endsWith(target.file) && /stale/.test(entry.message)
        )
      ).toBe(true);
      for (const [candidate, content] of before) {
        expect(fs.readFileSync(path.join(skillDir, candidate), 'utf8')).toBe(content);
      }
      fs.writeFileSync(file, original, 'utf8');
    }
  });

  it('check rejects each missing part of a guide', () => {
    const cases = [
      {
        name: 'missing intent',
        edit: (text) => text.replace('    intent: First fixture widget.\n', ''),
        pattern: /missing intent for 'ngx-decaf-alpha'/,
      },
      {
        name: 'one trigger',
        edit: (text) =>
          text.replace('triggers: [first widget, primeiro widget]', 'triggers: [first widget]'),
        pattern: /'ngx-decaf-alpha' has fewer than 2 triggers/,
      },
      {
        name: 'missing Example',
        edit: (text) => text.replace('## Example', '## Usage'),
        pattern: /missing the Example section/,
      },
      {
        name: 'missing Accessibility',
        edit: (text) => text.replace('## Accessibility', '## A11y'),
        pattern: /missing the Accessibility section/,
      },
    ];
    for (const item of cases) {
      const { root, skillDir, extracted } = writeValidSkillFixture();
      const file = path.join(skillDir, 'components/alpha.md');
      fs.writeFileSync(file, item.edit(fs.readFileSync(file, 'utf8')), 'utf8');
      const result = validateSkill({ rootDir: root, skillDir, extracted });
      expect(result.errors.some((entry) => item.pattern.test(entry.message))).toBe(true);
    }
  });

  it('index has blocks first, groups, live links and no internal part', () => {
    const { root, skillDir, extracted } = writeValidSkillFixture();
    const rendered = renderSkill({ rootDir: root, skillDir, extracted });
    const index = rendered.indexText;
    const blocksIndex = index.indexOf('## Blocks');
    const libIndex = index.indexOf('## lib (@decaf-ts/for-angular)');
    const chartsIndex = index.indexOf('## @decaf-ts/for-angular/charts');
    expect(blocksIndex).toBeGreaterThan(-1);
    expect(libIndex).toBeGreaterThan(blocksIndex);
    expect(chartsIndex).toBeGreaterThan(libIndex);
    expect(index).not.toContain('ngx-decaf-alpha-part');
    expect(index).toContain('`ngx-decaf-alpha`');
    expect(index).toContain('`ngx-decaf-gamma`');
    for (const match of index.matchAll(/\]\(([^)]+)\)/g)) {
      expect(fs.existsSync(path.join(skillDir, match[1].split('#')[0]))).toBe(true);
    }
    for (const slug of REQUIRED_BLOCKS) {
      expect(index).toContain(`blocks/${slug}/block.md`);
    }
    const again = renderIndex(rendered.api, rendered.guides, rendered.blocks);
    expect(again).toBe(index);
  });

  it('check rejects an unresolved shared trigger', () => {
    const { root, skillDir, extracted } = writeValidSkillFixture();
    const betaFile = path.join(skillDir, 'components/beta.md');
    fs.writeFileSync(
      betaFile,
      fs
        .readFileSync(betaFile, 'utf8')
        .replace(
          'triggers: [second widget, segundo widget]',
          'triggers: [first widget, segundo widget]'
        )
        .replace('use: ngx-decaf-alpha', 'use: ngx-decaf-gamma'),
      'utf8'
    );
    const result = validateSkill({ rootDir: root, skillDir, extracted });
    expect(
      result.errors.some((entry) =>
        /trigger 'first widget' is shared by 'ngx-decaf-alpha' and 'ngx-decaf-beta'/.test(
          entry.message
        )
      )
    ).toBe(true);

    // With mutual notFor the same shared trigger is allowed.
    const allowed = writeValidSkillFixture();
    const allowedBeta = path.join(allowed.skillDir, 'components/beta.md');
    fs.writeFileSync(
      allowedBeta,
      fs
        .readFileSync(allowedBeta, 'utf8')
        .replace(
          'triggers: [second widget, segundo widget]',
          'triggers: [first widget, segundo widget]'
        ),
      'utf8'
    );
    expect(
      validateSkill({
        rootDir: allowed.root,
        skillDir: allowed.skillDir,
        extracted: allowed.extracted,
      }).errors.some((entry) => /is shared/.test(entry.message))
    ).toBe(false);
  });

  it('check rejects an internal alternative and a missing skill link', () => {
    const internal = writeValidSkillFixture();
    const beta = path.join(internal.skillDir, 'components/beta.md');
    fs.writeFileSync(
      beta,
      fs.readFileSync(beta, 'utf8').replace('use: ngx-decaf-alpha', 'use: ngx-decaf-alpha-part'),
      'utf8'
    );
    expect(
      validateSkill(skillOptions(internal)).errors.some((entry) =>
        /internal component 'ngx-decaf-alpha-part'/.test(entry.message)
      )
    ).toBe(true);

    const linked = writeValidSkillFixture();
    const skills = path.join(linked.root, 'workdocs/ai/skills');
    fs.mkdirSync(skills, { recursive: true });
    expect(
      validateSkill(skillOptions(linked)).errors.some((entry) =>
        /link to the skill folder is missing/.test(entry.message)
      )
    ).toBe(true);
    fs.symlinkSync('../../../skills/decaf-angular-ui', path.join(skills, 'decaf-angular-ui'));
    expect(validateSkill(skillOptions(linked)).errors).toEqual([]);
  });

  it('SKILL.md keeps its size, flow and hand-offs', () => {
    const { root, skillDir, extracted } = writeValidSkillFixture();
    expect(validateSkill({ rootDir: root, skillDir, extracted }).errors).toEqual([]);

    const tooLong = writeValidSkillFixture();
    const skillFile = path.join(tooLong.skillDir, 'SKILL.md');
    fs.writeFileSync(skillFile, fs.readFileSync(skillFile, 'utf8') + '\n'.repeat(130), 'utf8');
    expect(
      validateSkill(skillOptions(tooLong)).errors.some((entry) =>
        /SKILL\.md has \d+ lines/.test(entry.message)
      )
    ).toBe(true);

    const noHandoff = writeValidSkillFixture();
    const handoffFile = path.join(noHandoff.skillDir, 'SKILL.md');
    fs.writeFileSync(
      handoffFile,
      fs.readFileSync(handoffFile, 'utf8').replace('decaf-angular-component', 'other-skill'),
      'utf8'
    );
    expect(
      validateSkill(skillOptions(noHandoff)).errors.some((entry) =>
        /decaf-angular-component/.test(entry.message)
      )
    ).toBe(true);

    const wrongName = writeValidSkillFixture();
    const nameFile = path.join(wrongName.skillDir, 'SKILL.md');
    fs.writeFileSync(
      nameFile,
      fs.readFileSync(nameFile, 'utf8').replace('name: decaf-angular-ui', 'name: another-skill'),
      'utf8'
    );
    expect(
      validateSkill(skillOptions(wrongName)).errors.some((entry) =>
        /does not match folder/.test(entry.message)
      )
    ).toBe(true);
  });

  it('guidelines cover the seven topics', () => {
    const { root, skillDir, extracted } = writeValidSkillFixture();
    expect(validateSkill({ rootDir: root, skillDir, extracted }).errors).toEqual([]);
    const guidelinesFile = path.join(skillDir, 'guidelines.md');
    fs.writeFileSync(
      guidelinesFile,
      fs
        .readFileSync(guidelinesFile, 'utf8')
        .replace('## Contrast\nText must meet WCAG AA contrast.\n', ''),
      'utf8'
    );
    const result = validateSkill({ rootDir: root, skillDir, extracted });
    expect(result.errors.some((entry) => /no section for contrast/.test(entry.message))).toBe(true);
  });

  it('the six blocks exist with metadata and code', () => {
    const { root, skillDir, extracted } = writeValidSkillFixture();
    expect(REQUIRED_BLOCKS).toHaveLength(6);
    expect(validateSkill({ rootDir: root, skillDir, extracted }).errors).toEqual([]);
    fs.rmSync(path.join(skillDir, 'blocks/dashboard/index.ts'));
    const result = validateSkill({ rootDir: root, skillDir, extracted });
    expect(
      result.errors.some((entry) => /block 'dashboard' has no TypeScript file/.test(entry.message))
    ).toBe(true);
  });

  it('every component is documented by a README', () => {
    const { root, skillDir, extracted } = writeValidSkillFixture();
    expect(validateSkill({ rootDir: root, skillDir, extracted }).errors).toEqual([]);
    fs.rmSync(path.join(root, 'src/charts/components/gamma/README.md'));
    const result = validateSkill({ rootDir: root, skillDir, extracted });
    expect(
      result.errors.some(
        (entry) => entry.selector === 'ngx-decaf-gamma' && /no README/.test(entry.message)
      )
    ).toBe(true);
  });

  it('check rejects a README binding that does not exist', () => {
    const { root, skillDir, extracted } = writeValidSkillFixture();
    const readme = path.join(root, 'src/lib/components/beta/README.md');
    fs.writeFileSync(
      readme,
      '# beta\n\n```html\n<ngx-decaf-beta [ghostInput]="x" (valueChange)="onValue($event)"></ngx-decaf-beta>\n```\n',
      'utf8'
    );
    const result = validateSkill({ rootDir: root, skillDir, extracted });
    expect(
      result.errors.some(
        (entry) =>
          entry.file.endsWith('src/lib/components/beta/README.md') &&
          entry.line === 4 &&
          /unknown input 'ghostInput'/.test(entry.message)
      )
    ).toBe(true);
  });

  it('the README audit has a row for every README', () => {
    const reportFile = path.join(ROOT, 'workdocs/ai/reports/component-readme-audit-2026-12-24.md');
    expect(fs.existsSync(reportFile)).toBe(true);
    const report = fs.readFileSync(reportFile, 'utf8');
    const readmes = [];
    const walk = (dir) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        if (entry.isDirectory()) {
          if (['node_modules', '.git', 'app', 'assets'].includes(entry.name)) continue;
          walk(path.join(dir, entry.name));
        } else if (entry.name === 'README.md') {
          readmes.push(path.relative(ROOT, path.join(dir, entry.name)).split(path.sep).join('/'));
        }
      }
    };
    walk(path.join(ROOT, 'src'));
    expect(readmes.length).toBeGreaterThan(0);
    const rows = new Map();
    for (const line of report.split(/\r?\n/)) {
      if (!line.startsWith('|')) continue;
      const cells = line.split('|').map((cell) => cell.trim());
      if (cells.length < 5) continue;
      const pathCell = cells[1].replace(/`/g, '');
      if (!pathCell.endsWith('README.md')) continue;
      rows.set(pathCell, cells[2]);
    }
    for (const readme of readmes) {
      expect(rows.has(readme), `missing audit row for ${readme}`).toBe(true);
      expect(['ok', 'fixed', 'created']).toContain(rows.get(readme));
    }
  });

  it('eval prompts meet the counts and point at the index', () => {
    const { root, skillDir, extracted } = writeValidSkillFixture();
    expect(validateSkill({ rootDir: root, skillDir, extracted }).errors).toEqual([]);
    const promptsFile = path.join(skillDir, 'evals/prompts.json');
    const prompts = JSON.parse(fs.readFileSync(promptsFile, 'utf8'));
    prompts[0].expected = 'ngx-decaf-not-in-index';
    fs.writeFileSync(promptsFile, JSON.stringify(prompts, null, 2), 'utf8');
    const result = validateSkill({ rootDir: root, skillDir, extracted });
    expect(
      result.errors.some((entry) =>
        /expects 'ngx-decaf-not-in-index', which is not in INDEX\.md/.test(entry.message)
      )
    ).toBe(true);

    const copied = writeValidSkillFixture();
    const copiedFile = path.join(copied.skillDir, 'evals/prompts.json');
    const requests = JSON.parse(fs.readFileSync(copiedFile, 'utf8'));
    requests[2].prompt = 'Preciso de um GRAFICO GAMA aqui';
    requests[1].prompt = 'the second widgets';
    fs.writeFileSync(copiedFile, JSON.stringify(requests), 'utf8');
    expect(validateSkill(skillOptions(copied)).errors.map((entry) => entry.message)).toEqual([
      "prompt 'p3' contains the trigger 'gráfico gama' of 'ngx-decaf-gamma'",
    ]);

    const fewer = writeValidSkillFixture();
    const fewerFile = path.join(fewer.skillDir, 'evals/prompts.json');
    fs.writeFileSync(
      fewerFile,
      JSON.stringify(JSON.parse(fs.readFileSync(fewerFile, 'utf8')).slice(0, 20)),
      'utf8'
    );
    expect(
      validateSkill(skillOptions(fewer)).errors.some((entry) =>
        /at least 60 are required/.test(entry.message)
      )
    ).toBe(true);
  });
});

describe('decaf-angular-ui checker', () => {
  it('checker reports unknown names and accepts native bindings', () => {
    const api = Object.fromEntries(realExtracted);
    const badHtml = `<ngx-decaf-tab (tabChange)="x()"></ngx-decaf-tab>
<ngx-decaf-tab [ghostInput]="1"></ngx-decaf-tab>
<ngx-decaf-tab (ghostOutput)="x()"></ngx-decaf-tab>
<ngx-decaf-ghost></ngx-decaf-ghost>
`;
    const htmlErrors = scanHtml(badHtml, { file: 'bad.html', api });
    expect(
      htmlErrors.some(
        (entry) =>
          entry.line === 1 && /unknown output 'tabChange' on 'ngx-decaf-tab'/.test(entry.message)
      )
    ).toBe(true);
    expect(
      htmlErrors.some(
        (entry) =>
          entry.line === 2 && /unknown input 'ghostInput' on 'ngx-decaf-tab'/.test(entry.message)
      )
    ).toBe(true);
    expect(
      htmlErrors.some(
        (entry) =>
          entry.line === 3 && /unknown output 'ghostOutput' on 'ngx-decaf-tab'/.test(entry.message)
      )
    ).toBe(true);
    expect(
      htmlErrors.some(
        (entry) => entry.line === 4 && /unknown tag 'ngx-decaf-ghost'/.test(entry.message)
      )
    ).toBe(true);

    const goodHtml = `<ngx-decaf-tab [attr.id]="'x'" [class.x]="true" [style.width.px]="1" (click)="go()" *ngIf="ok" id="x" #tab></ngx-decaf-tab>
<ngx-decaf-tab [ngClass]="c" [ngStyle]="s" (keydown.enter)="go()" (window:resize)="go()" (@fade.done)="go()" [@fade]="state"></ngx-decaf-tab>
<ngx-decaf-tab routerLink="/a" formControlName="a" [(ngModel)]="v" cdkDrag (cdkDragEnded)="go()" [animate.enter]="'in'"></ngx-decaf-tab>
<ngx-decaf-tab class="a" role="tablist" [attr.aria-label]="l" aria-label="x" data-testid="t" [title]="t" [hidden]="h"></ngx-decaf-tab>
<ngx-decaf-tab [activeIndex]="1" (tabChangeEvent)="x($event)" [(activeIndex)]="idx"></ngx-decaf-tab>
`;
    expect(scanHtml(goodHtml, { file: 'good.html', api })).toEqual([]);

    // Native form attributes mean nothing on a component that has no such input.
    const native = scanHtml(`<ngx-decaf-badge [value]="1" placeholder="x"></ngx-decaf-badge>\n`, {
      file: 'n.html',
      api,
    });
    expect(native.map((entry) => entry.message)).toEqual([
      "unknown input 'placeholder' on 'ngx-decaf-badge'",
      "unknown input 'value' on 'ngx-decaf-badge'",
    ]);
    const blocks = scanHtml(
      `@if (ok) {\n  <ngx-decaf-ghost />\n}\n<ng-template><ngx-decaf-tab [nope]="1" /></ng-template>\n`,
      { file: 'c.html', api }
    );
    expect(blocks.map((entry) => entry.line)).toEqual([2, 4]);

    const inline = `@Component({\n  template: \`\n    <ngx-decaf-tab (tabChange)="x()">\n      \${['a'].map((v) => { return v; })}\n    </ngx-decaf-tab>\n    <ngx-decaf-ghost/>\`,\n})\nclass C {}\n`;
    expect(scanTs(inline, { file: 'i.ts', api }).map((entry) => entry.line)).toEqual([3, 6]);
    const child = scanTs(
      `class C {\n  @uichild(Other.name, 'ngx-decaf-ghost', {})\n  other;\n}\n`,
      { file: 'u.ts', api }
    );
    expect(child.map((entry) => entry.message)).toEqual(["unknown tag 'ngx-decaf-ghost'"]);

    const badTs = `@uielement('ngx-decaf-tab', { ghostInput: 1 })\n@uimodel('ngx-decaf-ghost', {})\nclass Example {}\n`;
    const tsErrors = scanTs(badTs, { file: 'bad.ts', api });
    expect(
      tsErrors.some(
        (entry) =>
          entry.line === 1 && /unknown input 'ghostInput' on 'ngx-decaf-tab'/.test(entry.message)
      )
    ).toBe(true);
    expect(
      tsErrors.some(
        (entry) => entry.line === 2 && /unknown tag 'ngx-decaf-ghost'/.test(entry.message)
      )
    ).toBe(true);

    const dir = makeTempDir('ui-skill-paths-');
    writeFile(dir, 'bad.html', `<ngx-decaf-tab (tabChange)="x()"></ngx-decaf-tab>\n`);
    writeFile(dir, 'good.html', goodHtml);
    writeFile(
      dir,
      'good.ts',
      `@uielement('ngx-decaf-tab', { activeIndex: 0 })\nclass Example {}\n`
    );
    const pathErrors = checkPaths(['bad.html'], { api, rootDir: dir });
    expect(pathErrors.some((entry) => entry.file === 'bad.html' && entry.line === 1)).toBe(true);
    expect(checkPaths(['good.html', 'good.ts'], { api, rootDir: dir })).toEqual([]);
  });

  it('checker reports an unnamed icon button', () => {
    const api = Object.fromEntries(realExtracted);
    const unnamed = scanHtml(`<ngx-decaf-button startIcon="ti ti-x"></ngx-decaf-button>\n`, {
      file: 'a.html',
      api,
    });
    expect(
      unnamed.some((entry) => /icon-only 'ngx-decaf-button' has no ariaLabel/.test(entry.message))
    ).toBe(true);

    const iconChild = scanHtml(
      `<ngx-decaf-button><ngx-decaf-icon name="ti ti-x"></ngx-decaf-icon></ngx-decaf-button>\n`,
      {
        file: 'a.html',
        api,
      }
    );
    expect(
      iconChild.some((entry) => /icon-only 'ngx-decaf-button' has no ariaLabel/.test(entry.message))
    ).toBe(true);

    expect(
      scanHtml(`<ngx-decaf-button startIcon="ti ti-x" ariaLabel="Close"></ngx-decaf-button>\n`, {
        file: 'a.html',
        api,
      })
    ).toEqual([]);
    expect(
      scanHtml(`<ngx-decaf-button startIcon="ti ti-x">Close</ngx-decaf-button>\n`, {
        file: 'a.html',
        api,
      })
    ).toEqual([]);
    expect(
      scanHtml(`<ngx-decaf-button startIcon="ti ti-x" label="actions.save" />\n`, {
        file: 'a.html',
        api,
      })
    ).toEqual([]);
    // The host attribute never reaches the native button.
    const host = scanHtml(
      `<ngx-decaf-button [attr.aria-label]="'Close'" startIcon="ti ti-x"></ngx-decaf-button>\n`,
      { file: 'a.html', api }
    );
    expect(host).toHaveLength(1);
  });

  it('default configuration keeps the library entries, folders and required blocks', () => {
    const config = defaultConfig(ROOT);
    expect(config.tsconfig).toBe('tsconfig.json');
    expect(config.entries.map((entry) => entry.file)).toEqual(entryFiles(ROOT));
    expect(config.entries[0]).toMatchObject({ name: 'lib', root: 'src/lib', package: '@decaf-ts/for-angular' });
    expect(config.guides.form).toBe('frontmatter');
    expect(config.guides.dir).toBe('components');
    expect(config.requiredBlocks).toEqual(REQUIRED_BLOCKS);
  });

  it('a configuration file drives entries, exclusions, packages and README guides', () => {
    const root = makeTempDir('ui-skill-config-');
    writeFile(
      root,
      'tsconfig.json',
      JSON.stringify({ compilerOptions: { target: 'ES2022', module: 'preserve', experimentalDecorators: true } }),
    );
    writeFile(root, 'plugins/alpha/src/ui/public-api.ts', `export { AlphaComponent } from './components/alpha/alpha.component';\n`);
    writeFile(
      root,
      'plugins/alpha/src/ui/components/alpha/alpha.component.ts',
      `@Component({ selector: 'ngx-decaf-harness-alpha', template: '' })\nexport class AlphaComponent {\n  readonly label = input<string>('');\n  readonly saved = output<string>();\n}\n`,
    );
    writeFile(
      root,
      'plugins/alpha/src/ui/components/alpha/README.md',
      `# alpha (ngx-decaf-harness-alpha)\n\nHand-written text.\n\n<!-- api:start -->\nold table\n<!-- api:end -->\n\nTrailing text.\n`,
    );
    writeFile(root, 'plugins/beta/src/ui/public-api.ts', `export { BetaComponent } from './components/beta/beta.component';\n`);
    writeFile(
      root,
      'plugins/beta/src/ui/components/beta/beta.component.ts',
      `@Component({ selector: 'ngx-decaf-harness-beta', template: '' })\nexport class BetaComponent {}\n`,
    );
    writeFile(root, 'plugins/beta/src/ui/components/beta/README.md', `# beta\n\n<ngx-decaf-harness-beta></ngx-decaf-harness-beta>\n`);
    const skillDir = path.join(root, 'workdocs/ai/skills/harness-ui');
    const configPath = path.join(skillDir, 'config.json');
    writeFile(
      root,
      'workdocs/ai/skills/harness-ui/config.json',
      JSON.stringify({
        rootDir: '../../../..',
        skillDir: 'workdocs/ai/skills/harness-ui',
        tsconfig: 'tsconfig.json',
        entries: [
          { name: 'alpha', file: 'plugins/alpha/src/ui/public-api.ts', package: '@scope/alpha/ui' },
          { name: 'beta', file: 'plugins/beta/src/ui/public-api.ts', package: '@scope/beta/ui' },
        ],
        exclude: ['plugins/beta/**'],
        guides: {
          form: 'readme',
          selectors: ['ngx-decaf-harness-alpha'],
          start: '<!-- api:start -->',
          end: '<!-- api:end -->',
          heading: '## API',
        },
        requiredBlocks: ['only-this'],
        indexTitle: 'fixture ui index',
      }),
    );
    const config = loadConfig(configPath);
    expect(config.rootDir).toBe(root);
    expect(config.skillDir).toBe(skillDir);

    const rendered = renderSkill({ configPath });
    expect([...rendered.api.keys()]).toEqual(['ngx-decaf-harness-alpha']);
    expect(rendered.api.get('ngx-decaf-harness-alpha').internal).toBe(false);
    expect(rendered.guides).toHaveLength(1);
    expect(rendered.guides[0].file).toBe(path.join(root, 'plugins/alpha/src/ui/components/alpha/README.md'));
    expect(rendered.config.requiredBlocks).toEqual(['only-this']);
    expect(rendered.indexText).toContain('# fixture ui index');
    expect(rendered.indexText).toContain('## @scope/alpha/ui');
    expect(rendered.indexText).not.toContain('@scope/beta/ui');
    expect(rendered.indexText).toContain('`ngx-decaf-harness-alpha`');
    expect(rendered.guideSections.get(rendered.guides[0].file)).toContain('| `label` | `string` |');
    expect(rendered.guideSections.get(rendered.guides[0].file)).toContain('| `saved` | `string` |');

    const summary = buildSkill({ configPath, logger: null });
    expect(summary.components).toBe(1);
    expect(summary.guides).toBe(1);
    const readme = fs.readFileSync(rendered.guides[0].file, 'utf8');
    expect(readme).toContain('# alpha (ngx-decaf-harness-alpha)\n\nHand-written text.');
    expect(readme).toContain('\n\nTrailing text.');
    expect(readme).not.toContain('old table');
    expect(readme).toContain('| `label` | `string` |');
    expect(fs.readFileSync(rendered.apiPath, 'utf8')).toBe(rendered.apiText);
    expect(fs.readFileSync(rendered.indexPath, 'utf8')).toBe(rendered.indexText);
  });

  it('the command line accepts --config', () => {
    const root = makeTempDir('ui-skill-config-cli-');
    writeFile(root, 'tsconfig.json', JSON.stringify({ compilerOptions: { target: 'ES2022', module: 'preserve' } }));
    writeFile(root, 'src/lib/public-apis.ts', `export { AComponent } from './a.component';\n`);
    writeFile(root, 'src/lib/a.component.ts', `@Component({ selector: 'ngx-decaf-a', template: '' })\nexport class AComponent {}\n`);
    writeFile(root, 'workdocs/ai/skills/readme-ui/components/a.md', `---\ncomponents:\n  - selector: ngx-decaf-a\n---\n\n# a\n`);
    writeFile(
      root,
      'workdocs/ai/skills/readme-ui/config.json',
      JSON.stringify({
        rootDir: '../../../..',
        skillDir: 'workdocs/ai/skills/readme-ui',
        tsconfig: 'tsconfig.json',
      }),
    );
    const run = spawnSync(process.execPath, [path.join(ROOT, 'bin/build-ui-skill.mjs'), '--config', 'workdocs/ai/skills/readme-ui/config.json'], {
      cwd: root,
      encoding: 'utf8',
    });
    expect(run.status, run.stderr).toBe(0);
    expect(run.stdout).toContain('ui-skill: 1 components, 1 guides');
    expect(fs.existsSync(path.join(root, 'workdocs/ai/skills/readme-ui/api.json'))).toBe(true);
  });

  it('pre-commit job is skipped without the skill folder', () => {
    const lefthook = fs.readFileSync(path.join(ROOT, 'lefthook.yml'), 'utf8');
    const start = lefthook.indexOf('- name: ui-skill');
    expect(start).toBeGreaterThan(-1);
    const rest = lefthook.slice(start);
    const nextJob = rest.slice(1).search(/\n\s+- name:/);
    const jobBlock = nextJob === -1 ? rest : rest.slice(0, nextJob + 1);
    const skipMatch = jobBlock.match(/skip:\s*\n\s*-\s*run:\s*'([^']+)'/);
    expect(skipMatch).toBeTruthy();
    const skipCommand = skipMatch[1];
    const temp = makeTempDir('ui-skill-hook-');
    const absent = spawnSync('sh', ['-c', skipCommand], { cwd: temp });
    expect(absent.status).toBe(0);
    fs.mkdirSync(path.join(temp, 'skills/decaf-angular-ui'), { recursive: true });
    const present = spawnSync('sh', ['-c', skipCommand], { cwd: temp });
    expect(present.status).not.toBe(0);
    expect(jobBlock).toContain('check:ui-skill');

    // The real lefthook runner skips the job and lets the hook succeed in a repo without the folder.
    const gitRepo = makeTempDir('ui-skill-hook-repo-');
    fs.writeFileSync(
      path.join(gitRepo, 'lefthook.yml'),
      "pre-commit:\n  jobs:\n    - name: ui-skill\n      skip:\n        - run: '[ ! -d skills/decaf-angular-ui ]'\n      run: exit 1\n"
    );
    spawnSync('git', ['init', '-q'], { cwd: gitRepo });
    const lefthookBin = path.join(ROOT, 'node_modules/.bin/lefthook');
    if (fs.existsSync(lefthookBin)) {
      const run = spawnSync(lefthookBin, ['run', 'pre-commit'], { cwd: gitRepo, encoding: 'utf8' });
      expect(run.status).toBe(0);
    }
  });
});
