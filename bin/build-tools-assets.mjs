import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const srcDir = path.resolve('tools');
const destDir = path.resolve('dist/lib/tools');
const binDir = path.dirname(fileURLToPath(import.meta.url));

fs.mkdirSync(destDir, { recursive: true });

// The UI skill generator ships under tools/ui-skill so consumers of the package (the harness) can
// run it from node_modules/@decaf-ts/for-angular/tools/ui-skill/build-ui-skill.mjs.
const generatorSource = path.join(binDir, 'build-ui-skill.mjs');
if (fs.existsSync(generatorSource)) {
  const generatorDest = path.join(destDir, 'ui-skill', 'build-ui-skill.mjs');
  fs.mkdirSync(path.dirname(generatorDest), { recursive: true });
  fs.copyFileSync(generatorSource, generatorDest);
}

// Copy collection.json
if (fs.existsSync(path.join(srcDir, 'collection.json'))) {
  fs.copyFileSync(path.join(srcDir, 'collection.json'), path.join(destDir, 'collection.json'));
}

// Copy package.json (forces type: commonjs inside dist tools/)
if (fs.existsSync(path.join(srcDir, 'package.json'))) {
  fs.copyFileSync(path.join(srcDir, 'package.json'), path.join(destDir, 'package.json'));
}

// Copy schema.json and files directories recursively
function copyAssets(dir) {
  if (!fs.existsSync(dir)) {
    return;
  }
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullSrc = path.join(dir, entry.name);
    const relPath = path.relative(srcDir, fullSrc);
    const fullDest = path.join(destDir, relPath);

    if (entry.isDirectory()) {
      if (entry.name === 'files') {
        fs.mkdirSync(fullDest, { recursive: true });
        fs.cpSync(fullSrc, fullDest, { recursive: true });
      } else if (entry.name !== 'node_modules' && entry.name !== 'tests') {
        copyAssets(fullSrc);
      }
    } else if (entry.name.endsWith('schema.json')) {
      fs.mkdirSync(path.dirname(fullDest), { recursive: true });
      fs.copyFileSync(fullSrc, fullDest);
    }
  }
}

copyAssets(path.join(srcDir, 'src'));

// The decaf binary only discovers `cli-module.cjs` / `cli-module.mjs`; tools/package.json keeps the emitted .js as commonjs
const cliModule = path.join(destDir, 'src/cli/cli-module.js');
if (fs.existsSync(cliModule)) {
  fs.renameSync(cliModule, cliModule.replace(/\.js$/, '.cjs'));
}

// ng-packagr ignores every nested package.json (`**/package.json`); re-include the tools one so its `"type": "commonjs"` ships
const npmignore = path.join(destDir, '..', '.npmignore');
if (fs.existsSync(npmignore)) {
  const content = fs.readFileSync(npmignore, 'utf8');
  const line = '!tools/package.json';
  if (!content.split(/\r?\n/).includes(line)) {
    const separator = content.length && !content.endsWith('\n') ? '\n' : '';
    fs.writeFileSync(npmignore, `${content}${separator}${line}\n`);
  }
}
