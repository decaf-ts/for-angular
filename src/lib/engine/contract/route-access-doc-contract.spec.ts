/**
 * @module lib/engine/contract/route-access-doc-contract.spec
 * @description Documentation contract for smart route guard decorators.
 * @summary Keeps the route-access skill, its numbered examples, and the route decorator README
 * aligned with the emitted decorator and inheritance contract.
 */
import { existsSync, readFileSync } from 'fs';
import { join } from 'path';

// Optional folder: the check runs only where it exists.
const skillFolder = join(process.cwd(), 'workdocs/ai/skills/decaf-angular-route-access');
const hasSkill = existsSync(skillFolder);
const read = (file: string): string => (hasSkill ? readFileSync(join(skillFolder, file), 'utf8') : '');
const skill = read('SKILL.md');
const examples = read('references/examples.md');
const readme = readFileSync(join(process.cwd(), 'src/lib/engine/uidecorators/README.md'), 'utf8');

function numberedExamples(source: string): Map<number, string> {
  const sections = new Map<number, string>();
  const headings = [...source.matchAll(/^## (\d+)\. .+$/gm)];
  headings.forEach((heading, index) => {
    const start = heading.index ?? 0;
    const end = headings[index + 1]?.index ?? source.length;
    sections.set(Number(heading[1]), source.slice(start, end));
  });
  return sections;
}

describe('route access documentation contract', () => {
  it.skipIf(!hasSkill)('C20: route access guidance contains the new contract', () => {
    const exampleSections = numberedExamples(examples);
    expect(exampleSections.size).toBe(22);
    expect([...exampleSections.keys()]).toEqual(Array.from({ length: 22 }, (_, index) => index + 1));

    for (const decorator of ['uicanactivate', 'uicanactivatechild', 'uicanmatch', 'uicandeactivate']) {
      expect(skill).toContain(`@${decorator}`);
    }
    for (const mode of ['`inheritKeys` omitted means `true`', 'an array adds named keys', '`true`', '`false`']) {
      expect(skill).toContain(mode);
    }
    expect(skill).toContain('resets before this route receives parent keys');
    expect(skill).toContain('throws `InternalError` naming the invalid key');
    expect(skill).toContain('The app guard remains the decision maker');
    expect(skill).toContain('`route.data.blockOperations`');
    expect(skill).toContain('the page hides blocked operations');

    const affected = [1, 3, 8, 9, 10, 11, 12, 13, 14, 15, 16, 18, 19, 22];
    const legacyGuardProps =
      /@uiguard\s*\(\s*\{[^}]*\b(?:canActivate|canActivateChild|canMatch|canDeactivate|inheritKeys)\s*:/s;
    for (const number of affected) {
      const section = exampleSections.get(number);
      expect(section, `numbered example ${number} exists`).toBeDefined();
      expect(section, `numbered example ${number} uses the new declaration contract`).not.toMatch(legacyGuardProps);
    }

    const declarations = [
      [1, '@uicanactivate(appGuard)'],
      [3, '@uicanactivate(appGuard)'],
      [8, '@uicanactivatechild(appGuard)'],
      [9, '@uicandeactivate(unsavedChangesGuard)'],
      [10, "@uiguard({ runGuardsAndResolvers: 'always' })\n@uicanactivate(appGuard)"],
      [
        11,
        "@uiguard({ namespaces: [AppNamespaces.UNIT], roles: [AppRoles.UNIT_READER, AppRoles.UNIT_WRITER] }, ['roles', 'namespaces'])",
      ],
      [12, "@uiguard({ roles: [AppRoles.UNIT_READER] }, ['roles'])"],
      [13, "@uiguard({ namespaces: [AppNamespaces.COMPANY] }, ['namespaces'])\n@uicanactivate(companyGuard)"],
      [14, '@uiguard({}, false)'],
      [15, "@uiguard({ namespaces: ['company'] }, ['namespaces'])"],
      [16, "@uiguard({ namespaces: ['company'] }, ['namespaces'])"],
      [18, '@uicanactivatechild(unitGuard)'],
      [19, '@uicanactivate(appGuard)'],
      [22, '@uicanactivatechild(appGuard)'],
    ] as const;
    for (const [number, declaration] of declarations) {
      expect(exampleSections.get(number), `numbered example ${number} shows its migrated declaration`).toContain(
        declaration
      );
    }
  });

  it('C21: route decorator README matches emitted contract', () => {
    expect(readme).toContain('`@uiguard(config?, inheritKeys?, handler?)`');
    expect(readme).toContain('a bare function or guard class (recorded as `canActivate`)');
    expect(readme).toContain('each slot decorator delegates to `@uiguard(undefined, true, { slot: fn })`');
    for (const decorator of [
      '@uicanactivate(fn)',
      '@uicanactivatechild(fn)',
      '@uicanmatch(fn)',
      '@uicandeactivate(fn)',
    ]) {
      expect(readme).toContain(decorator);
    }
    for (const excluded of [
      '`loadChildren`',
      '`outlet`',
      '`canActivate`',
      '`canActivateChild`',
      '`canMatch`',
      '`canDeactivate`',
      '`children`',
      '`loadComponent`',
      '`component`',
      '`resolve`',
      '`menu`',
      '`data`',
      '`redirectTo`',
      '`pathMatch`',
      '`providers`',
    ]) {
      expect(readme).toContain(excluded);
    }
    expect(readme).toContain('An array: add the named keys');
    expect(readme).toContain('`false`: reset before the route receives parent keys');
    expect(readme).toContain('Arrays accumulate down the current branch');
    expect(readme).toContain('`route.data.blockOperations`');
    expect(readme).toContain('the page hides blocked operations');

    const legacyGuardProps =
      /@uiguard\s*\(\s*\{[^}]*\b(?:canActivate|canActivateChild|canMatch|canDeactivate|inheritKeys)\s*:/s;
    expect(readme).not.toMatch(legacyGuardProps);
  });
});
