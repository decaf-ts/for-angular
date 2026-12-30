/**
 * @module bin/build-ui-skill
 * @description Generates the machine-owned parts of the `decaf-angular-ui` skill from the library
 * source: `api.json`, `INDEX.md` and the API sections inside every component guide.
 * @summary Reads every `@Component` class exported by the library entry points with the TypeScript
 * compiler, merges the hand-written guide front matter and writes the result deterministically.
 * @memberOf module:bin
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const REPO_ROOT = path.resolve(__dirname, '..');
export const DEFAULT_SKILL_DIR = 'skills/decaf-angular-ui';

const API_START = '<!-- api:start -->';
const API_END = '<!-- api:end -->';

/**
 * Lists the library entry files (the main entry first, then each secondary entry alphabetically).
 * @param {string} [rootDir] Repository root.
 * @returns {string[]} Repository-relative entry file paths.
 */
export function entryFiles(rootDir = REPO_ROOT) {
  const srcDir = path.join(rootDir, 'src');
  const secondary = fs
    .readdirSync(srcDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && fs.existsSync(path.join(srcDir, entry.name, 'public-api.ts')))
    .map((entry) => `src/${entry.name}/public-api.ts`)
    .sort();
  return ['src/lib/public-apis.ts', ...secondary];
}

/**
 * Returns the entry name for an entry file: `lib` for the main entry, the folder name otherwise.
 * @param {string} entryFile Repository-relative entry file path.
 * @returns {string} Entry name.
 */
export function entryName(entryFile) {
  const parts = entryFile.split('/');
  return parts[0] === 'src' ? parts[1] : entryFile;
}

/**
 * Returns the entry root folder a repository-relative file belongs to.
 * @param {string} entryNameValue Entry name as returned by {@link entryName}.
 * @returns {string} Repository-relative folder path.
 */
export function entryRoot(entryNameValue) {
  return entryNameValue === 'lib' ? 'src/lib' : `src/${entryNameValue}`;
}

function loadProgram(rootDir) {
  const entries = entryFiles(rootDir);
  const configPath = path.join(rootDir, 'tsconfig.json');
  const configFile = ts.readConfigFile(configPath, ts.sys.readFile);
  const parsed = ts.parseJsonConfigFileContent(configFile.config, ts.sys, rootDir, {}, configPath);
  const options = { ...parsed.options, noEmit: true, skipLibCheck: true };
  delete options.composite;
  delete options.incremental;
  return ts.createProgram(
    entries.map((entry) => path.join(rootDir, entry)),
    options,
  );
}

function decoratorsOf(node) {
  if (ts.canHaveDecorators && ts.canHaveDecorators(node)) {
    return ts.getDecorators(node) || [];
  }
  return node.decorators || [];
}

function decoratorCall(node, name) {
  for (const decorator of decoratorsOf(node)) {
    const expression = decorator.expression;
    if (ts.isCallExpression(expression) && ts.isIdentifier(expression.expression) && expression.expression.text === name) {
      return expression;
    }
    if (ts.isIdentifier(expression) && expression.text === name) {
      return expression;
    }
  }
  return null;
}

function unwrapExpression(node) {
  let current = node;
  while (
    current &&
    (ts.isParenthesizedExpression(current) || ts.isAsExpression(current) || ts.isSatisfiesExpression(current) || ts.isNonNullExpression(current))
  ) {
    current = current.expression;
  }
  return current;
}

function stringValue(node) {
  const value = unwrapExpression(node);
  if (!value) return null;
  if (ts.isStringLiteral(value) || ts.isNoSubstitutionTemplateLiteral(value)) return value.text;
  return null;
}

function booleanValue(node) {
  const value = unwrapExpression(node);
  if (value && value.kind === ts.SyntaxKind.TrueKeyword) return true;
  if (value && value.kind === ts.SyntaxKind.FalseKeyword) return false;
  return null;
}

function propertyAssignment(objectLiteral, name) {
  if (!objectLiteral || !ts.isObjectLiteralExpression(objectLiteral)) return null;
  for (const property of objectLiteral.properties) {
    if (ts.isPropertyAssignment(property)) {
      const key = property.name;
      const text = ts.isIdentifier(key) || ts.isStringLiteral(key) ? key.text : null;
      if (text === name) return property.initializer;
    }
  }
  return null;
}

function cleanText(text) {
  return String(text).replace(/\s+/g, ' ').trim();
}

function collapseType(text) {
  return cleanText(text).replace(/\s*\|\s*/g, ' | ').replace(/\s*,\s*/g, ', ').replace(/<\s+/g, '<').replace(/\s+>/g, '>');
}

function signalCall(initializer) {
  const expression = unwrapExpression(initializer);
  if (!expression || !ts.isCallExpression(expression)) return null;
  const callee = expression.expression;
  if (ts.isIdentifier(callee) && ['input', 'model', 'output', 'ngModel'].includes(callee.text)) {
    const kind = callee.text === 'ngModel' ? 'model' : callee.text;
    return { kind, required: false, call: expression };
  }
  if (
    ts.isPropertyAccessExpression(callee) &&
    ts.isIdentifier(callee.expression) &&
    ['input', 'model'].includes(callee.expression.text) &&
    callee.name.text === 'required'
  ) {
    return { kind: callee.expression.text, required: true, call: expression };
  }
  return null;
}

function typeFromCall(checker, call, propertyNode, fallbackIndex = 0) {
  if (call.typeArguments && call.typeArguments.length > 0) {
    return collapseType(call.typeArguments[fallbackIndex].getText());
  }
  if (propertyNode.type) {
    return collapseType(propertyNode.type.getText());
  }
  const inferred = checker.getTypeAtLocation(propertyNode.name);
  return unwrapSignalType(checker.typeToString(inferred));
}

function unwrapSignalType(raw) {
  const text = cleanText(raw);
  const patterns = [
    /^InputSignalWithTransform<(.+)>$/,
    /^InputSignal<(.+)>$/,
    /^ModelSignal<(.+)>$/,
    /^OutputEmitterRef<(.+)>$/,
    /^EventEmitter<(.+)>$/,
    /^OutputRef<(.+)>$/,
  ];
  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match) return collapseType(stripTopGenericTail(match[1], pattern === patterns[0] ? 'transform' : 'none'));
  }
  return text;
}

function stripTopGenericTail(inner, mode) {
  // InputSignalWithTransform<T, TransformT>: keep the first top-level type argument.
  let depth = 0;
  for (let index = 0; index < inner.length; index += 1) {
    const char = inner[index];
    if (char === '<' || char === '(' || char === '[' || char === '{') depth += 1;
    else if (char === '>' || char === ')' || char === ']' || char === '}') depth -= 1;
    else if (char === ',' && depth === 0) {
      if (mode === 'transform') return inner.slice(0, index).trim();
    }
  }
  return inner.trim();
}

function outputTypeFromNode(checker, propertyNode, initializer) {
  if (propertyNode.type) {
    return unwrapSignalType(propertyNode.type.getText());
  }
  if (initializer) {
    const call = signalCall(initializer);
    if (call && call.kind === 'output') {
      if (call.call.typeArguments && call.call.typeArguments.length > 0) {
        return collapseType(call.call.typeArguments[0].getText());
      }
      return unwrapSignalType(checker.typeToString(checker.getTypeAtLocation(initializer)));
    }
    const type = checker.typeToString(checker.getTypeAtLocation(propertyNode.name));
    return unwrapSignalType(type);
  }
  return 'unknown';
}

function extractClassMembers(classDecl, checker, seen) {
  const result = { inputs: {}, outputs: {} };
  if (!classDecl) return result;
  if (seen.has(classDecl)) return result;
  seen.add(classDecl);

  for (const clause of classDecl.heritageClauses || []) {
    if (clause.token !== ts.SyntaxKind.ExtendsKeyword) continue;
    for (const expressionWithTypeArguments of clause.types) {
      let symbol = checker.getSymbolAtLocation(expressionWithTypeArguments.expression);
      if (symbol && symbol.flags & ts.SymbolFlags.Alias) {
        try {
          symbol = checker.getAliasedSymbol(symbol);
        } catch {
          // keep the original symbol when alias resolution fails
        }
      }
      const baseDecl =
        symbol?.valueDeclaration && ts.isClassDeclaration(symbol.valueDeclaration)
          ? symbol.valueDeclaration
          : symbol?.declarations?.find((decl) => ts.isClassDeclaration(decl));
      if (baseDecl) {
        const base = extractClassMembers(baseDecl, checker, seen);
        Object.assign(result.inputs, base.inputs);
        Object.assign(result.outputs, base.outputs);
      }
    }
  }

  for (const member of classDecl.members) {
    // `@Input() set name(value)` declares an input too.
    if (!ts.isPropertyDeclaration(member) && !ts.isSetAccessorDeclaration(member)) continue;
    const memberName = member.name && ts.isIdentifier(member.name) ? member.name.text : null;
    if (!memberName) continue;
    const initializer = member.initializer ? unwrapExpression(member.initializer) : null;
    const signal = initializer ? signalCall(initializer) : null;

    if (signal && (signal.kind === 'input' || signal.kind === 'model')) {
      const options = signal.call.arguments[1];
      const alias = stringValue(propertyAssignment(options, 'alias'));
      const publicName = alias || memberName;
      const args = signal.call.arguments;
      let defaultValue = null;
      if (!signal.required && args.length > 0) {
        // The default is the first argument, except when the first argument is the options object
        // (requires `input()` without default). Options object is argument index 1 in that form.
        const first = args[0];
        if (args.length >= 2 || !ts.isObjectLiteralExpression(unwrapExpression(first))) {
          defaultValue = cleanText(first.getText());
        }
      }
      const type = typeFromCall(checker, signal.call, member, 0);
      const required = signal.required || booleanValue(propertyAssignment(options, 'required')) === true;
      result.inputs[publicName] = { type, default: required ? null : defaultValue, required };
      if (signal.kind === 'model') {
        result.outputs[`${publicName}Change`] = { type };
      }
      continue;
    }

    const inputDecorator = decoratorCall(member, 'Input');
    if (inputDecorator) {
      let alias = null;
      let required = false;
      if (ts.isCallExpression(inputDecorator)) {
        const arg = inputDecorator.arguments[0];
        const literal = stringValue(arg);
        if (literal) alias = literal;
        else if (arg && ts.isObjectLiteralExpression(unwrapExpression(arg))) {
          alias = stringValue(propertyAssignment(arg, 'alias'));
          required = booleanValue(propertyAssignment(arg, 'required')) === true;
        }
      }
      const publicName = alias || memberName;
      const declared = ts.isSetAccessorDeclaration(member) ? member.parameters[0]?.type : member.type;
      const type = declared ? collapseType(declared.getText()) : unwrapSignalType(checker.typeToString(checker.getTypeAtLocation(member.name)));
      const defaultValue = initializer && !ts.isObjectLiteralExpression(initializer) ? cleanText(initializer.getText()) : null;
      result.inputs[publicName] = { type, default: required ? null : defaultValue, required };
      continue;
    }

    const outputDecorator = decoratorCall(member, 'Output');
    if (outputDecorator) {
      let alias = null;
      if (ts.isCallExpression(outputDecorator)) {
        const arg = outputDecorator.arguments[0];
        const literal = stringValue(arg);
        if (literal) alias = literal;
        else if (arg && ts.isObjectLiteralExpression(unwrapExpression(arg))) {
          alias = stringValue(propertyAssignment(arg, 'alias'));
        }
      }
      const publicName = alias || memberName;
      const type = outputTypeFromNode(checker, member, initializer);
      result.outputs[publicName] = { type };
      continue;
    }

    if (signal && signal.kind === 'output') {
      result.outputs[memberName] = { type: outputTypeFromNode(checker, member, initializer) };
    }
  }

  return result;
}

/**
 * Extracts every exported `@Component` class from the library entry points.
 * @param {string} [rootDir] Repository root.
 * @returns {Map<string, {selector: string, class: string, entry: string, file: string, inputs: Record<string, {type: string, default: string|null, required: boolean}>, outputs: Record<string, {type: string}>}>} Components keyed by selector.
 */
export function extractComponents(rootDir = REPO_ROOT) {
  const program = loadProgram(rootDir);
  const checker = program.getTypeChecker();
  const entries = entryFiles(rootDir);
  const components = new Map();

  for (const entry of entries) {
    const sourceFile = program.getSourceFile(path.join(rootDir, entry));
    if (!sourceFile) continue;
    const moduleSymbol = checker.getSymbolAtLocation(sourceFile);
    if (!moduleSymbol) continue;
    for (let symbol of checker.getExportsOfModule(moduleSymbol)) {
      if (symbol.flags & ts.SymbolFlags.Alias) {
        try {
          symbol = checker.getAliasedSymbol(symbol);
        } catch {
          continue;
        }
      }
      const declaration = symbol.valueDeclaration || symbol.declarations?.[0];
      if (!declaration || !ts.isClassDeclaration(declaration)) continue;
      const componentCall = decoratorCall(declaration, 'Component');
      if (!componentCall || !ts.isCallExpression(componentCall)) continue;
      const metadata = componentCall.arguments[0] ? unwrapExpression(componentCall.arguments[0]) : null;
      const selector = stringValue(propertyAssignment(metadata, 'selector'));
      if (!selector) continue;
      if (components.has(selector)) continue;
      const file = path.relative(rootDir, declaration.getSourceFile().fileName).split(path.sep).join('/');
      const ifInternal = file.includes('/node_modules/');
      if (ifInternal) continue;
      const { inputs, outputs } = extractClassMembers(declaration, checker, new Set());
      const sortedInputs = {};
      for (const key of Object.keys(inputs).sort()) sortedInputs[key] = inputs[key];
      const sortedOutputs = {};
      for (const key of Object.keys(outputs).sort()) sortedOutputs[key] = outputs[key];
      components.set(selector, {
        selector,
        class: declaration.name ? declaration.name.text : symbol.name,
        entry: entryName(entry),
        file,
        inputs: sortedInputs,
        outputs: sortedOutputs,
      });
    }
  }
  return components;
}

/**
 * Minimal YAML-subset parser for the guide and block front matter: nested maps, lists of maps,
 * inline lists and quoted or bare scalars.
 * @param {string} text Front matter body (without the `---` fences).
 * @returns {Record<string, unknown>} Parsed object.
 */
export function parseFrontMatter(text) {
  const lines = text.split(/\r?\n/);
  let index = 0;

  function parseScalar(raw) {
    const value = raw.trim();
    if (value === '') return '';
    if (value === 'true') return true;
    if (value === 'false') return false;
    if (value.startsWith('[') && value.endsWith(']')) {
      return splitInlineList(value.slice(1, -1)).map((item) => parseScalar(item));
    }
    if ((value.startsWith("'") && value.endsWith("'")) || (value.startsWith('"') && value.endsWith('"'))) {
      const quote = value[0];
      const inner = value.slice(1, -1);
      return quote === "'" ? inner.replace(/''/g, "'") : inner.replace(/\\"/g, '"').replace(/\\\\/g, '\\');
    }
    return value;
  }

  function splitInlineList(inner) {
    const items = [];
    let current = '';
    let quote = null;
    let depth = 0;
    for (let i = 0; i < inner.length; i += 1) {
      const char = inner[i];
      if (quote) {
        current += char;
        if (char === quote && inner[i - 1] !== '\\') quote = null;
        continue;
      }
      if (char === '"' || char === "'") {
        quote = char;
        current += char;
      } else if (char === '[' || char === '{') {
        depth += 1;
        current += char;
      } else if (char === ']' || char === '}') {
        depth -= 1;
        current += char;
      } else if (char === ',' && depth === 0) {
        items.push(current);
        current = '';
      } else {
        current += char;
      }
    }
    if (current.trim() !== '') items.push(current);
    return items.map((item) => item.trim()).filter((item) => item !== '');
  }

  function indentOf(line) {
    return line.match(/^ */)[0].length;
  }

  function nextContentIndex(from) {
    let i = from;
    while (i < lines.length && (lines[i].trim() === '' || lines[i].trim().startsWith('#'))) i += 1;
    return i;
  }

  function parseBlock(minIndent) {
    const start = nextContentIndex(index);
    if (start >= lines.length) return { value: null, index };
    const line = lines[start];
    const indent = indentOf(line);
    if (indent < minIndent) return { value: null, index };
    if (line.trim().startsWith('- ')) return parseList(indent);
    return parseMap(indent);
  }

  function parseList(indent) {
    const list = [];
    while (true) {
      const i = nextContentIndex(index);
      if (i >= lines.length) break;
      const line = lines[i];
      if (indentOf(line) !== indent || !line.trim().startsWith('- ')) break;
      index = i + 1;
      const rest = line.trim().slice(2);
      const colon = findTopLevelColon(rest);
      if (colon === -1) {
        list.push(parseScalar(rest));
        continue;
      }
      const item = {};
      const key = rest.slice(0, colon).trim();
      const valueText = rest.slice(colon + 1).trim();
      if (valueText !== '') {
        item[key] = parseScalar(valueText);
      } else {
        const nested = parseBlock(indent + 2);
        item[key] = nested.value;
      }
      // Continuation keys of this list item are indented deeper than the dash.
      while (true) {
        const j = nextContentIndex(index);
        if (j >= lines.length) break;
        const follow = lines[j];
        const followIndent = indentOf(follow);
        if (followIndent <= indent || follow.trim().startsWith('- ')) break;
        index = j + 1;
        const followRest = follow.trim();
        const followColon = findTopLevelColon(followRest);
        if (followColon === -1) continue;
        const followKey = followRest.slice(0, followColon).trim();
        const followValue = followRest.slice(followColon + 1).trim();
        if (followValue !== '') {
          item[followKey] = parseScalar(followValue);
        } else {
          const nested = parseBlock(followIndent + 1);
          item[followKey] = nested.value;
        }
        if (followKey === 'triggers' && followValue === '') {
          // triggers written as a block list under the key
          item[followKey] = item[followKey] || [];
        }
      }
      list.push(item);
    }
    return { value: list, index };
  }

  function parseMap(indent) {
    const map = {};
    while (true) {
      const i = nextContentIndex(index);
      if (i >= lines.length) break;
      const line = lines[i];
      if (indentOf(line) !== indent) break;
      const trimmed = line.trim();
      if (trimmed.startsWith('- ')) break;
      const colon = findTopLevelColon(trimmed);
      if (colon === -1) break;
      index = i + 1;
      const key = trimmed.slice(0, colon).trim();
      const valueText = trimmed.slice(colon + 1).trim();
      if (valueText !== '') {
        map[key] = parseScalar(valueText);
      } else {
        const j = nextContentIndex(index);
        if (j < lines.length && indentOf(lines[j]) > indent) {
          const nested = parseBlock(indent + 1);
          map[key] = nested.value;
        } else {
          map[key] = null;
        }
      }
    }
    return { value: map, index };
  }

  function findTopLevelColon(text) {
    let quote = null;
    let depth = 0;
    for (let i = 0; i < text.length; i += 1) {
      const char = text[i];
      if (quote) {
        if (char === quote && text[i - 1] !== '\\') quote = null;
        continue;
      }
      if (char === '"' || char === "'") quote = char;
      else if (char === '[' || char === '{') depth += 1;
      else if (char === ']' || char === '}') depth -= 1;
      else if (char === ':' && depth === 0) return i;
    }
    return -1;
  }

  index = nextContentIndex(0);
  const result = parseBlock(0);
  return result.value || {};
}

/**
 * Splits a Markdown file with YAML front matter into its parsed front matter and body.
 * @param {string} text File contents.
 * @returns {{frontMatter: Record<string, unknown>, body: string, rawFrontMatter: string}} Parts of the file.
 */
export function splitFrontMatter(text) {
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!match) return { frontMatter: {}, body: text, rawFrontMatter: '' };
  return {
    frontMatter: parseFrontMatter(match[1]),
    body: text.slice(match[0].length),
    rawFrontMatter: match[1],
  };
}

function listDir(dir, filter) {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter(filter)
    .map((entry) => entry.name)
    .sort();
}

/**
 * Reads every guide under `components/`.
 * @param {string} skillDir Skill folder (absolute or repository-relative).
 * @param {string} [rootDir] Repository root used to resolve a relative skill folder.
 * @returns {Array<{file: string, name: string, components: Array<Record<string, unknown>>, text: string, frontMatter: Record<string, unknown>, body: string}>} Guides in file-name order.
 */
export function readGuides(skillDir, rootDir = REPO_ROOT) {
  const dir = path.isAbsolute(skillDir) ? skillDir : path.resolve(rootDir, skillDir);
  const componentsDir = path.join(dir, 'components');
  return listDir(componentsDir, (entry) => entry.isFile() && entry.name.endsWith('.md')).map((name) => {
    const file = path.join(componentsDir, name);
    const text = fs.readFileSync(file, 'utf8');
    const { frontMatter, body } = splitFrontMatter(text);
    return {
      file,
      name: name.replace(/\.md$/, ''),
      text,
      frontMatter,
      body,
      components: Array.isArray(frontMatter.components) ? frontMatter.components : [],
    };
  });
}

/**
 * Reads every block under `blocks/<name>/block.md`.
 * @param {string} skillDir Skill folder (absolute or repository-relative).
 * @param {string} [rootDir] Repository root used to resolve a relative skill folder.
 * @returns {Array<{name: string, file: string, frontMatter: Record<string, unknown>, body: string, text: string}>} Blocks in folder-name order.
 */
export function readBlocks(skillDir, rootDir = REPO_ROOT) {
  const dir = path.isAbsolute(skillDir) ? skillDir : path.resolve(rootDir, skillDir);
  const blocksDir = path.join(dir, 'blocks');
  return listDir(blocksDir, (entry) => entry.isDirectory()).map((name) => {
    const file = path.join(blocksDir, name, 'block.md');
    if (!fs.existsSync(file)) {
      return { name, file, frontMatter: {}, body: '', text: '' };
    }
    const text = fs.readFileSync(file, 'utf8');
    const { frontMatter, body } = splitFrontMatter(text);
    return { name, file, frontMatter, body, text };
  });
}

function escapeCell(text) {
  return String(text).replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
}

function codeCell(value) {
  if (value === null || value === undefined || value === '') return '—';
  return '`' + String(value).replace(/`/g, "'").replace(/\|/g, '\\|').replace(/\r?\n/g, ' ') + '`';
}

function readmeLink(component) {
  const root = entryRoot(component.entry);
  const componentDir = path.posix.dirname(component.file);
  for (let current = componentDir; current.length >= root.length; current = path.posix.dirname(current)) {
    if (fs.existsSync(path.join(current, 'README.md'))) {
      return path.posix.relative(root, current) || '.';
    }
    if (current === root) break;
    if (path.posix.dirname(current) === current) break;
  }
  return null;
}

/**
 * Renders the generated API section for one guide.
 * @param {Map<string, object>} api API records keyed by selector.
 * @param {{components: Array<Record<string, unknown>>}} guide Guide as returned by {@link readGuides}.
 * @returns {string} Markdown block including the `api:start` / `api:end` markers.
 */
export function renderGuideApi(api, guide) {
  const lines = [API_START];
  for (const entry of guide.components) {
    const selector = entry.selector;
    const record = api.get(selector);
    if (!record) continue;
    const entryPackage = record.entry === 'lib' ? '@decaf-ts/for-angular' : `@decaf-ts/for-angular/${record.entry}`;
    const internal = entry.internal === true || record.internal === true;
    lines.push(`### \`${selector}\``, '');
    lines.push(`Class \`${record.class}\` · entry \`${entryPackage}\`${internal ? ' · internal part' : ''}.`, '');
    const inputNames = Object.keys(record.inputs);
    if (inputNames.length > 0) {
      lines.push('**Inputs**', '', '| Input | Type | Default | Required |', '| --- | --- | --- | --- |');
      for (const inputName of inputNames) {
        const input = record.inputs[inputName];
        lines.push(
          `| \`${inputName}\` | ${codeCell(input.type)} | ${codeCell(input.default)} | ${input.required ? 'yes' : 'no'} |`,
        );
      }
      lines.push('');
    }
    const outputNames = Object.keys(record.outputs);
    if (outputNames.length > 0) {
      lines.push('**Outputs**', '', '| Output | Type |', '| --- | --- |');
      for (const outputName of outputNames) {
        lines.push(`| \`${outputName}\` | ${codeCell(record.outputs[outputName].type)} |`);
      }
      lines.push('');
    }
    if (inputNames.length === 0 && outputNames.length === 0) {
      lines.push('No inputs or outputs.', '');
    }
  }
  lines.push(API_END);
  return lines.join('\n');
}

/**
 * Replaces the `api:start` / `api:end` block of a guide, keeping every byte outside it.
 * @param {string} text Guide file contents.
 * @param {string} apiSection Rendered section including the markers.
 * @returns {string} Updated contents.
 */
export function replaceGuideApi(text, apiSection) {
  const start = text.indexOf(API_START);
  const end = text.indexOf(API_END);
  if (start !== -1 && end !== -1 && end > start) {
    return text.slice(0, start) + apiSection + text.slice(end + API_END.length);
  }
  if (start !== -1 || end !== -1) {
    throw new Error('guide has an unbalanced api:start/api:end marker');
  }
  return text.replace(/\s*$/, '') + '\n\n## API\n\n' + apiSection + '\n';
}

/**
 * Renders `INDEX.md`: blocks first, then the placed components grouped by entry point.
 * @param {Map<string, object>} api API records keyed by selector.
 * @param {Array<object>} guides Guides as returned by {@link readGuides}.
 * @param {Array<object>} blocks Blocks as returned by {@link readBlocks}.
 * @returns {string} Index markdown.
 */
export function renderIndex(api, guides, blocks) {
  const guideBySelector = new Map();
  const metaBySelector = new Map();
  for (const guide of guides) {
    for (const entry of guide.components) {
      if (!entry || !entry.selector) continue;
      if (!guideBySelector.has(entry.selector)) guideBySelector.set(entry.selector, guide.name);
      metaBySelector.set(entry.selector, entry);
    }
  }
  const lines = ['# decaf-angular-ui index', '', '<!-- generated by bin/build-ui-skill.mjs; do not edit by hand -->', ''];
  lines.push('## Blocks', '', 'Look here before composing components by hand.', '');
  if (blocks.length === 0) {
    lines.push('No blocks.', '');
  } else {
    lines.push('| Block | Intent | Triggers | Uses |', '| --- | --- | --- | --- |');
    for (const block of blocks) {
      const fm = block.frontMatter;
      const triggers = Array.isArray(fm.triggers) ? fm.triggers.join(', ') : String(fm.triggers || '');
      const uses = Array.isArray(fm.uses) ? fm.uses.map((value) => `\`${value}\``).join(', ') : String(fm.uses || '');
      lines.push(
        `| [\`${block.name}\`](blocks/${block.name}/block.md) | ${escapeCell(fm.intent || '')} | ${escapeCell(triggers)} | ${escapeCell(uses)} |`,
      );
    }
    lines.push('');
  }
  const entries = [...new Set([...api.values()].map((record) => record.entry))].sort((a, b) => {
    if (a === 'lib') return -1;
    if (b === 'lib') return 1;
    return a.localeCompare(b);
  });
  for (const entry of entries) {
    lines.push(`## ${entry === 'lib' ? 'lib (@decaf-ts/for-angular)' : `@decaf-ts/for-angular/${entry}`}`, '');
    lines.push('| Tag | Triggers | Not for | Guide |', '| --- | --- | --- | --- |');
    const selectors = [...api.values()]
      .filter((record) => record.entry === entry && !record.internal)
      .map((record) => record.selector)
      .sort();
    for (const selector of selectors) {
      const record = api.get(selector);
      const meta = metaBySelector.get(selector) || {};
      const triggers = Array.isArray(meta.triggers) ? meta.triggers.join(', ') : '';
      const notFor = Array.isArray(meta.notFor)
        ? meta.notFor
            .map((item) => (item && item.when ? `${item.when} -> ${item.use}` : item && item.use ? item.use : ''))
            .filter(Boolean)
            .join('; ')
        : '';
      const guide = guideBySelector.get(selector);
      const link = guide ? `[${guide}](components/${guide}.md)` : '—';
      lines.push(`| \`${selector}\` | ${escapeCell(triggers)} | ${escapeCell(notFor)} | ${link} |`);
    }
    lines.push('');
  }
  return lines.join('\n').replace(/\n+$/, '\n');
}

/**
 * Builds the API record map, merging guide ownership and `internal` flags.
 * @param {Map<string, object>} extracted Extracted components as returned by {@link extractComponents}.
 * @param {Array<object>} guides Guides as returned by {@link readGuides}.
 * @returns {Map<string, object>} API records keyed by selector in sorted order.
 */
export function buildApi(extracted, guides) {
  const metadata = new Map();
  for (const guide of guides) {
    for (const entry of guide.components) {
      if (!entry || !entry.selector) continue;
      const previous = metadata.get(entry.selector);
      metadata.set(entry.selector, {
        internal: (previous && previous.internal) || entry.internal === true,
      });
    }
  }
  const api = new Map();
  for (const selector of [...extracted.keys()].sort()) {
    const record = extracted.get(selector);
    const meta = metadata.get(selector);
    api.set(selector, {
      selector,
      class: record.class,
      entry: record.entry,
      file: record.file,
      inputs: record.inputs,
      outputs: record.outputs,
      internal: Boolean(meta && meta.internal),
    });
  }
  return api;
}

function serializeApi(api) {
  const object = {};
  for (const [selector, record] of api) {
    object[selector] = {
      class: record.class,
      entry: record.entry,
      file: record.file,
      inputs: record.inputs,
      outputs: record.outputs,
      internal: record.internal,
    };
  }
  return JSON.stringify(object, null, 2) + '\n';
}

/**
 * Computes every generated artifact without writing anything.
 * @param {{rootDir?: string, skillDir?: string, extracted?: Map<string, object>}} [options] Options.
 * @returns {{api: Map<string, object>, apiText: string, indexText: string, guideSections: Map<string, string>, apiPath: string, indexPath: string, guides: Array<object>, blocks: Array<object>, extracted: Map<string, object>}} Generated content.
 */
export function renderSkill({ rootDir = REPO_ROOT, skillDir = DEFAULT_SKILL_DIR, extracted } = {}) {
  const absoluteSkillDir = path.isAbsolute(skillDir) ? skillDir : path.resolve(rootDir, skillDir);
  const components = extracted || extractComponents(rootDir);
  const guides = readGuides(absoluteSkillDir, rootDir);
  const blocks = readBlocks(absoluteSkillDir, rootDir);
  const api = buildApi(components, guides);
  const guideSections = new Map();
  for (const guide of guides) {
    guideSections.set(guide.file, renderGuideApi(api, guide));
  }
  return {
    api,
    apiText: serializeApi(api),
    indexText: renderIndex(api, guides, blocks),
    guideSections,
    apiPath: path.join(absoluteSkillDir, 'api.json'),
    indexPath: path.join(absoluteSkillDir, 'INDEX.md'),
    guides,
    blocks,
    extracted: components,
  };
}

/**
 * Writes `api.json`, `INDEX.md` and every guide's API section.
 * @param {{rootDir?: string, skillDir?: string, logger?: Pick<Console, 'log'>}} [options] Options.
 * @returns {{changed: string[], components: number, guides: number, blocks: number}} Write summary.
 */
export function buildSkill({ rootDir = REPO_ROOT, skillDir = DEFAULT_SKILL_DIR, extracted, logger = console } = {}) {
  const rendered = renderSkill({ rootDir, skillDir, extracted });
  const changed = [];
  const writeIfChanged = (file, content) => {
    const current = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null;
    if (current !== content) {
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, content, 'utf8');
      changed.push(file);
    }
  };
  writeIfChanged(rendered.apiPath, rendered.apiText);
  writeIfChanged(rendered.indexPath, rendered.indexText);
  for (const guide of rendered.guides) {
    const section = rendered.guideSections.get(guide.file);
    const updated = replaceGuideApi(guide.text, section);
    writeIfChanged(guide.file, updated);
  }
  const summary = {
    changed,
    components: rendered.api.size,
    guides: rendered.guides.length,
    blocks: rendered.blocks.length,
  };
  if (logger && logger.log) {
    logger.log(
      `ui-skill: ${summary.components} components, ${summary.guides} guides, ${summary.blocks} blocks; ${changed.length} file(s) written`,
    );
    for (const file of changed) logger.log(`  wrote ${path.relative(rootDir, file)}`);
  }
  return summary;
}

/** Where the guide examples are compiled from: git-ignored and outside the skill folder. */
const EXAMPLES_DIR = 'skills/.ui-examples';
const EXAMPLE_MODULES = [
  ['CommonModule', '@angular/common', /./],
  ['FormsModule', '@angular/forms', /./],
  ['ReactiveFormsModule', '@angular/forms', /./],
  ['RouterLink', '@angular/router', /routerLink/],
  ['TranslatePipe', '@ngx-translate/core', /\|\s*translate/],
  ['DragDropModule', '@angular/cdk/drag-drop', /\scdk|\[cdk|\(cdk/],
];

/** Names an Angular template reads from its component, so the generated host can declare them. */
function templateNames(nodes) {
  const names = new Set();
  const seen = new Set();
  const walk = (node) => {
    if (!node || typeof node !== 'object' || seen.has(node)) return;
    seen.add(node);
    if (node.receiver?.constructor?.name === 'ImplicitReceiver' && typeof node.name === 'string') names.add(node.name);
    for (const [key, value] of Object.entries(node)) if (!/[sS]pan$/.test(key)) walk(value);
  };
  walk(nodes);
  return [...names].sort();
}

/**
 * Writes one component per HTML example of the guides, so `check:ui-blocks` compiles them with
 * strict templates. Names the template reads are declared as `any`: their types are not checked,
 * while every literal, bare attribute and binding name is. A template file is padded so that a
 * compiler error reports the line of the guide.
 * @param {{rootDir?: string, skillDir?: string, outDir?: string}} [options] Options.
 * @returns {Promise<number>} Number of examples written.
 */
export async function writeExamples({ rootDir = REPO_ROOT, skillDir = DEFAULT_SKILL_DIR, outDir = EXAMPLES_DIR } = {}) {
  const { parseTemplate } = await import('@angular/compiler');
  const skill = path.resolve(rootDir, skillDir);
  const out = path.resolve(rootDir, outDir);
  const api = JSON.parse(fs.readFileSync(path.join(skill, 'api.json'), 'utf8'));
  const imports = new Map();
  const classes = [];
  fs.mkdirSync(out, { recursive: true });
  for (const guide of readGuides(skill, rootDir)) {
    for (const match of guide.text.matchAll(/^```html[^\n]*\n([\s\S]*?)^```/gm)) {
      const line = guide.text.slice(0, match.index).split('\n').length + 1;
      const html = match[1];
      const file = `${guide.name}-${line}.html`;
      fs.writeFileSync(path.join(out, file), '\n'.repeat(line - 1) + html);
      const used = new Set();
      for (const [selector, record] of Object.entries(api)) {
        if (!new RegExp(`<${selector}[\\s/>]`).test(html)) continue;
        used.add(record.class);
        imports.set(record.class, record.entry === 'lib' ? '@decaf-ts/for-angular' : `@decaf-ts/for-angular/${record.entry}`);
      }
      for (const [, tag] of html.matchAll(/<(ion-[a-z-]+)/g)) {
        const name = tag.replace(/(^|-)(\w)/g, (_, _dash, letter) => letter.toUpperCase());
        used.add(name);
        imports.set(name, '@ionic/angular');
      }
      for (const [name, from, pattern] of EXAMPLE_MODULES) {
        if (!pattern.test(html)) continue;
        used.add(name);
        imports.set(name, from);
      }
      const fields = templateNames(parseTemplate(html, file).nodes).map((name) => `  ${name}: any;\n`);
      classes.push(
        `@Component({ selector: 'ex-${classes.length}', imports: [${[...used].join(', ')}], templateUrl: './${file}' })\n` +
          `export class Example${classes.length} {\n${fields.join('')}}\n`,
      );
    }
  }
  if (classes.length === 0) throw new Error('no HTML example found in the guides');
  const byModule = new Map();
  for (const [name, from] of imports) byModule.set(from, [...(byModule.get(from) || []), name]);
  const header = [...byModule].map(([from, names]) => `import { ${names.sort().join(', ')} } from '${from}';\n`);
  fs.writeFileSync(
    path.join(out, 'examples.ts'),
    `// Generated by bin/build-ui-skill.mjs --examples.\n/* eslint-disable */\nimport { Component } from '@angular/core';\n${header.join('')}\n${classes.join('\n')}`,
  );
  return classes.length;
}

/**
 * Compiles the blocks and the guide examples with strict templates. Only diagnostics of skill files
 * count: the library sources join the program as dependencies and are gated by their own build.
 * @param {string} [rootDir] Repository root.
 * @returns {Promise<string[]>} Formatted diagnostics.
 */
export async function compileSkill(rootDir = REPO_ROOT) {
  const { performCompilation, readConfiguration, formatDiagnostics, EmitFlags } = await import('@angular/compiler-cli');
  const config = readConfiguration(path.join(rootDir, 'tsconfig.ui-blocks.json'));
  const stages = [
    'getTsOptionDiagnostics',
    'getNgOptionDiagnostics',
    'getTsSyntacticDiagnostics',
    'getTsSemanticDiagnostics',
    'getNgStructuralDiagnostics',
    'getNgSemanticDiagnostics',
  ];
  const { diagnostics } = performCompilation({
    rootNames: config.rootNames,
    options: config.options,
    emitFlags: EmitFlags.DTS,
    // The default gatherer stops at the first failing stage, which would hide template errors.
    gatherDiagnostics: (program) => stages.flatMap((stage) => [...program[stage]()]),
    emitCallback: () => ({ diagnostics: [], emitSkipped: true, emittedFiles: [] }),
  });
  const library = path.join(rootDir, 'src') + path.sep;
  const own = [...config.errors, ...diagnostics].filter(
    (diagnostic) => diagnostic.category === ts.DiagnosticCategory.Error && !diagnostic.file?.fileName.startsWith(library),
  );
  return own.map((diagnostic) => formatDiagnostics([diagnostic]).trim());
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === __filename) {
  const args = process.argv.slice(2);
  let rootDir = REPO_ROOT;
  let skillDir = DEFAULT_SKILL_DIR;
  for (let i = 0; i < args.length; i += 1) {
    if (args[i] === '--root') rootDir = path.resolve(args[++i]);
    else if (args[i] === '--skill') skillDir = args[++i];
  }
  if (args.includes('--check-blocks')) {
    const examples = await writeExamples({ rootDir, skillDir });
    const errors = await compileSkill(rootDir);
    for (const message of errors) console.error(message);
    console.log(`ui-skill: blocks and ${examples} guide examples compiled, ${errors.length} error(s)`);
    process.exitCode = errors.length === 0 ? 0 : 1;
  } else {
    buildSkill({ rootDir, skillDir });
  }
}
