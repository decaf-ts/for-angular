import { strings } from '@angular-devkit/core';
import type { Tree } from '@angular-devkit/schematics';
import * as path from 'path';
import * as ts from 'typescript';

import type { IComponentDeclaration, IParsedThemeResult, IResolvedSlot, IUnresolvedSlot } from './interfaces';

function resolveTypeNode(
  tree: Tree,
  currentFilePath: string,
  typeNode: ts.TypeNode,
  sourceFile: ts.SourceFile,
  visited: Set<string>
): { resolved: true; options: string[] } | { resolved: false; typeName: string } {
  // Unwrap parenthesized type
  while (ts.isParenthesizedTypeNode(typeNode)) {
    typeNode = typeNode.type;
  }

  // 1. Literal type node ('a')
  if (ts.isLiteralTypeNode(typeNode)) {
    if (ts.isStringLiteral(typeNode.literal)) {
      return { resolved: true, options: [typeNode.literal.text] };
    }
    return { resolved: false, typeName: typeNode.getText(sourceFile) };
  }

  // 2. Union type node ('a' | 'b' | ...)
  if (ts.isUnionTypeNode(typeNode)) {
    const options: string[] = [];
    for (const member of typeNode.types) {
      const res = resolveTypeNode(tree, currentFilePath, member, sourceFile, new Set(visited));
      if (res.resolved) {
        options.push(...res.options);
      } else {
        return { resolved: false, typeName: typeNode.getText(sourceFile) };
      }
    }
    const deduplicated = Array.from(new Set(options));
    return { resolved: true, options: deduplicated };
  }

  // 3. Type reference node (Identifier, Extract<...>, etc.)
  if (ts.isTypeReferenceNode(typeNode)) {
    const typeName = typeNode.typeName.getText(sourceFile);
    const key = `${currentFilePath}#${typeName}`;

    if (visited.has(key)) {
      // Circular reference detected!
      return { resolved: false, typeName };
    }
    visited.add(key);

    // Check Extract<Type, Union>
    const unionArg = typeNode.typeArguments?.[1];
    if (typeName === 'Extract' && unionArg) {
      const res = resolveTypeNode(tree, currentFilePath, unionArg, sourceFile, new Set(visited));
      if (res.resolved) {
        return res;
      }
      return { resolved: false, typeName: typeNode.getText(sourceFile) };
    }

    // Look for type alias declaration in current file
    for (const stmt of sourceFile.statements) {
      if (ts.isTypeAliasDeclaration(stmt) && stmt.name.text === typeName) {
        return resolveTypeNode(tree, currentFilePath, stmt.type, sourceFile, visited);
      }
    }

    // Look for imports in current file
    for (const stmt of sourceFile.statements) {
      if (ts.isImportDeclaration(stmt) && stmt.importClause?.namedBindings) {
        const moduleSpecifier = (stmt.moduleSpecifier as ts.StringLiteral).text;

        if (ts.isNamedImports(stmt.importClause.namedBindings)) {
          for (const spec of stmt.importClause.namedBindings.elements) {
            if (spec.name.text === typeName) {
              // Check if import is relative
              if (!moduleSpecifier.startsWith('.')) {
                // Non-relative import -> cannot resolve
                return { resolved: false, typeName };
              }

              const currentDir = path.posix.dirname(currentFilePath);
              const targetBase = path.posix.normalize(path.posix.join(currentDir, moduleSpecifier));

              let targetFilePath: string | null = null;
              const candidates = [
                targetBase + '.ts',
                targetBase + '.d.ts',
                path.posix.join(targetBase, 'index.ts'),
                targetBase,
              ];

              for (const c of candidates) {
                if (tree.exists(c)) {
                  targetFilePath = c;
                  break;
                }
              }

              if (!targetFilePath) {
                return { resolved: false, typeName };
              }

              const targetContent = tree.read(targetFilePath)?.toString('utf-8');
              if (!targetContent) {
                return { resolved: false, typeName };
              }

              const targetSource = ts.createSourceFile(targetFilePath, targetContent, ts.ScriptTarget.Latest, true);

              // Find type alias in target file
              for (const targetStmt of targetSource.statements) {
                if (ts.isTypeAliasDeclaration(targetStmt) && targetStmt.name.text === typeName) {
                  return resolveTypeNode(tree, targetFilePath, targetStmt.type, targetSource, visited);
                }
              }

              return { resolved: false, typeName };
            }
          }
        }
      }
    }

    return { resolved: false, typeName };
  }

  // 4. Indexed access type node: (typeof OBJ)[keyof typeof OBJ] or (typeof ARR)[number]
  if (ts.isIndexedAccessTypeNode(typeNode)) {
    let objType = typeNode.objectType;
    while (ts.isParenthesizedTypeNode(objType)) {
      objType = objType.type;
    }

    if (ts.isTypeQueryNode(objType)) {
      const objName = objType.exprName.getText(sourceFile);
      for (const stmt of sourceFile.statements) {
        if (ts.isVariableStatement(stmt)) {
          for (const decl of stmt.declarationList.declarations) {
            if (decl.name.getText(sourceFile) === objName && decl.initializer) {
              let init: ts.Expression = decl.initializer;
              while (ts.isAsExpression(init) || ts.isSatisfiesExpression(init)) {
                init = init.expression;
              }
              if (ts.isObjectLiteralExpression(init)) {
                const options: string[] = [];
                for (const prop of init.properties) {
                  if (ts.isPropertyAssignment(prop)) {
                    if (ts.isStringLiteral(prop.initializer)) {
                      options.push(prop.initializer.text);
                    } else if (ts.isIdentifier(prop.name) || ts.isStringLiteral(prop.name)) {
                      options.push(prop.name.text);
                    }
                  }
                }
                if (options.length > 0) {
                  return { resolved: true, options };
                }
              } else if (ts.isArrayLiteralExpression(init)) {
                const options: string[] = [];
                for (const elem of init.elements) {
                  if (ts.isStringLiteral(elem)) {
                    options.push(elem.text);
                  }
                }
                if (options.length > 0) {
                  return { resolved: true, options };
                }
              }
            }
          }
        }
      }
    }
    return { resolved: false, typeName: typeNode.getText(sourceFile) };
  }

  // 5. Unresolved (generics like T, keywords, etc.)
  return { resolved: false, typeName: typeNode.getText(sourceFile) };
}

function extractKeyType(typeNode: ts.TypeNode): ts.TypeNode {
  while (ts.isParenthesizedTypeNode(typeNode)) {
    typeNode = typeNode.type;
  }
  // Check Readonly<Record<Key, Val>> or Record<Key, Val>
  if (ts.isTypeReferenceNode(typeNode)) {
    const typeName = typeNode.typeName.getText();
    const [firstArgument] = typeNode.typeArguments ?? [];
    if (typeName === 'Readonly' && typeNode.typeArguments?.length === 1 && firstArgument) {
      return extractKeyType(firstArgument);
    }
    if (typeName === 'Record' && firstArgument) {
      return firstArgument;
    }
  }
  return typeNode;
}

function readInputs(tree: Tree, componentPath: string): Map<string, ts.Expression | undefined> | null {
  const buffer = tree.read(componentPath);
  if (!buffer) {
    return null;
  }
  const source = ts.createSourceFile(componentPath, buffer.toString('utf-8'), ts.ScriptTarget.Latest, true);
  const inputs = new Map<string, ts.Expression | undefined>();
  const isSignalInput = (expr: ts.Expression): expr is ts.CallExpression => {
    const callee = ts.isCallExpression(expr) ? expr.expression : null;
    if (!callee) {
      return false;
    }
    const root = ts.isPropertyAccessExpression(callee) ? callee.expression : callee;
    return ts.isIdentifier(root) && (root.text === 'input' || root.text === 'model');
  };
  const visit = (node: ts.Node): void => {
    if (ts.isPropertyDeclaration(node) && node.initializer && isSignalInput(node.initializer)) {
      inputs.set(node.name.getText(source), node.initializer.arguments[0]);
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return inputs.size > 0 ? inputs : null;
}

function readComponentDeclaration(
  tree: Tree,
  componentPath: string,
  componentName: string
): IComponentDeclaration | null {
  const buffer = tree.read(componentPath);
  if (!buffer) {
    return null;
  }
  const source = ts.createSourceFile(componentPath, buffer.toString('utf-8'), ts.ScriptTarget.Latest, true);
  const components: IComponentDeclaration[] = [];
  for (const stmt of source.statements) {
    if (!ts.isClassDeclaration(stmt) || !stmt.name) {
      continue;
    }
    const exported = stmt.modifiers?.some((modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword);
    if (!exported) {
      continue;
    }
    let selector: string | undefined;
    for (const decorator of ts.getDecorators(stmt) ?? []) {
      const expression = decorator.expression;
      if (!ts.isCallExpression(expression) || expression.expression.getText(source) !== 'Component') {
        continue;
      }
      const [argument] = expression.arguments;
      if (!argument || !ts.isObjectLiteralExpression(argument)) {
        continue;
      }
      for (const property of argument.properties) {
        if (
          ts.isPropertyAssignment(property) &&
          property.name.getText(source) === 'selector' &&
          ts.isStringLiteralLike(property.initializer)
        ) {
          selector = property.initializer.text;
        }
      }
    }
    if (selector) {
      components.push({ selector, className: stmt.name.text });
    }
  }
  if (components.length === 0) {
    return null;
  }
  const classified = strings.classify(componentName);
  const matched = components.find(
    (component) =>
      component.className === classified ||
      component.className === `${classified}Component` ||
      component.className.endsWith(`${classified}Component`)
  );
  return matched ?? components[0] ?? null;
}

export function parseThemeFile(tree: Tree, themePath: string, componentName: string): IParsedThemeResult {
  const contentBuffer = tree.read(themePath);
  if (!contentBuffer) {
    throw new Error(`Cannot read ${themePath}`);
  }

  const content = contentBuffer.toString('utf-8');
  const sourceFile = ts.createSourceFile(themePath, content, ts.ScriptTarget.Latest, true);

  let themeInterface: ts.InterfaceDeclaration | null = null;
  for (const stmt of sourceFile.statements) {
    if (ts.isInterfaceDeclaration(stmt)) {
      if (stmt.name.text.endsWith('Theme') || stmt.name.text === `I${strings.classify(componentName)}Theme`) {
        themeInterface = stmt;
        break;
      }
    }
  }

  const resolvedSlots: IResolvedSlot[] = [];
  const unresolvedSlots: IUnresolvedSlot[] = [];
  let hasInteraction = false;
  const componentPath = path.posix.join(
    path.posix.dirname(themePath),
    `${strings.dasherize(componentName)}.component.ts`
  );
  const inputs = readInputs(tree, componentPath);
  const declaration = readComponentDeclaration(tree, componentPath, componentName);

  if (themeInterface) {
    for (const member of themeInterface.members) {
      if (ts.isPropertySignature(member) && member.type && member.name) {
        const slotName = member.name.getText(sourceFile);
        if (slotName === 'base') {
          continue;
        }

        const keyTypeNode = extractKeyType(member.type);
        const resolved = resolveTypeNode(tree, themePath, keyTypeNode, sourceFile, new Set());

        if (resolved.resolved) {
          if (slotName === 'interaction') {
            hasInteraction = resolved.options.includes('disabled');
          } else if (inputs && !inputs.has(slotName)) {
            unresolvedSlots.push({ name: slotName, reason: 'no-input' });
          } else {
            const initial = inputs?.get(slotName);
            const slot: IResolvedSlot = { name: slotName, options: resolved.options };
            if (initial && ts.isStringLiteralLike(initial)) slot.initial = initial.text;
            resolvedSlots.push(slot);
          }
        } else {
          unresolvedSlots.push({ name: slotName, typeName: resolved.typeName });
        }
      }
    }
  }

  const classifiedName = strings.classify(componentName);
  return {
    componentName,
    componentClassName: declaration?.className ?? `Dcf${classifiedName}Component`,
    ...(declaration && { componentSelector: declaration.selector }),
    title: storyTitle(themePath, componentName),
    resolvedSlots,
    unresolvedSlots,
    hasInteraction,
  };
} /** `form-elements` as `Form Elements`. */
const words = (value: string): string => strings.dasherize(value).split('-').map(strings.capitalize).join(' ');

/**
 * @description Storybook title of a component, from where it lives.
 * @summary `src/lib/components/form-elements/pin` gives `For Angular/Form Elements/Pin` and `src/gantt/components/gantt`
 * gives `Libraries/Gantt/Gantt`. Any other place has no group.
 * @param {string} themePath - Path of the `theme.ts` of the component.
 * @param {string} componentName - Name of the component.
 * @return {string} The title.
 */
function storyTitle(themePath: string, componentName: string): string {
  const folders = path.posix.normalize(themePath).replace(/^\//, '').split('/').slice(0, -2);
  const [root, entry] = folders;
  const components = folders.indexOf('components');
  const category = components === -1 ? [] : folders.slice(components + 1);
  const isEntry = root === 'src' && entry && entry !== 'app' && entry !== 'components';
  const group = !isEntry ? [] : entry === 'lib' ? ['For Angular'] : ['Libraries', words(entry)];
  return [...group, ...category.map(words), words(componentName)].join('/');
}
