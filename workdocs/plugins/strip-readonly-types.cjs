'use strict';

const path = require('path');

let catharsis = null;
try {
  catharsis = require('catharsis');
} catch (error) {
  try {
    catharsis = require(
      require.resolve('catharsis', {
        paths: [path.dirname(require.resolve('jsdoc/package.json'))],
      })
    );
  } catch (innerError) {
    catharsis = null;
  }
}

const TYPE_TAG_PATTERN =
  /@(?:param|returns?|type|typedef|property|prop|throws?|exception|augments|extends|implements|template|enum|callback|this|class|constructor|interface)\s*\{/g;

function isParseable(expression) {
  if (!catharsis) {
    return !/[&[\]{}`]|=>/.test(expression);
  }
  try {
    catharsis.parse(expression, { jsdoc: true, useCache: false });
    return true;
  } catch (error) {
    return false;
  }
}

function replaceObjectLiterals(expression) {
  let current = expression;
  for (;;) {
    const next = current.replace(/\{[^{}]*\}/g, 'Object');
    if (next === current) return current;
    current = next;
  }
}

function replacePostfixArrays(expression) {
  let current = expression;
  for (;;) {
    const next = current
      .replace(/\(([^()]*)\)\[\]/g, 'Array<$1>')
      .replace(/([A-Za-z_$][\w$.]*(?:<[^<>]*>)?)\[\]/g, 'Array<$1>');
    if (next === current) return current;
    current = next;
  }
}

function sanitizeType(rawType) {
  const original = rawType.trim();
  let fixed = original
    .replace(/^[A-Za-z_$][\w$.]*\s+is\s+/, '')
    .replace(
      /([A-Za-z_$][\w$.]*)\[("([^"\]]+)"|'([^'\]]+)')\]/g,
      '$1.$3$4'
    )
    .replace(/`[^`]*`/g, 'string')
    .replace(/\breadonly\s+/g, '')
    .replace(/typeof import\([^)]*\)/g, 'object')
    .replace(/\btypeof\s+[A-Za-z_$][\w$.]*/g, 'object')
    .replace(/\bkeyof\s+[A-Za-z_$][\w$.]*/g, 'string')
    .replace(/\(string\s*&\s*\{\s*\}\)/g, 'string');

  fixed = replaceObjectLiterals(fixed);
  fixed = fixed.replace(
    /\[([^[\]]*,[^[\]]*)\]/g,
    (_match, items) =>
      'Array<' +
      items
        .split(',')
        .map((item) => item.trim())
        .join('|') +
      '>'
  );
  fixed = replacePostfixArrays(fixed);
  fixed = fixed.replace(/\s*&\s*/g, ' | ');
  fixed = fixed.replace(/\[[^[\]]*\]/g, '');
  fixed = fixed.replace(/\s+/g, ' ').trim();

  if (isParseable(fixed)) return fixed;
  if (isParseable(original)) return original;
  return '*';
}

function rewriteTypes(source) {
  let output = '';
  let lastIndex = 0;
  let match;
  TYPE_TAG_PATTERN.lastIndex = 0;

  while ((match = TYPE_TAG_PATTERN.exec(source))) {
    const open = match.index + match[0].length - 1;
    let depth = 0;
    let close = -1;
    for (let index = open; index < source.length; index += 1) {
      const char = source[index];
      if (char === '\\') {
        index += 1;
        continue;
      }
      if (char === '{') depth += 1;
      else if (char === '}') {
        depth -= 1;
        if (depth === 0) {
          close = index;
          break;
        }
      }
    }
    if (close === -1) break;

    const rawType = source.slice(open + 1, close);
    const fixed = sanitizeType(rawType);
    output += source.slice(lastIndex, open + 1) + fixed + '}';
    lastIndex = close + 1;
    TYPE_TAG_PATTERN.lastIndex = lastIndex;
  }

  output += source.slice(lastIndex);
  return output;
}

exports.handlers = {
  beforeParse: function (e) {
    if (typeof e.source !== 'string') {
      return;
    }
    e.source = rewriteTypes(e.source);
  },
};
