'use strict';

/*
 * jsdoc 4.x builds its Babel parser options with the TC39 "decorators"
 * proposal pinned to `2022-03`, which rejects TypeScript *parameter*
 * decorators (e.g. `constructor(@Inject(TOKEN) arg: string)`). Several Angular
 * directives in this repo rely on constructor parameter decorators, so those
 * files fail to parse and jsdoc exits non-zero.
 *
 * This plugin runs at jsdoc plugin-install time (before any source file is
 * parsed) and swaps the modern decorators proposal for `decorators-legacy`,
 * which accepts both class and parameter decorators. It only touches the
 * documentation toolchain and never the runtime code.
 */
let parserOptions;
try {
  parserOptions = require('jsdoc/src/astbuilder').parserOptions;
} catch (error) {
  parserOptions = null;
}

if (parserOptions && Array.isArray(parserOptions.plugins)) {
  const plugins = parserOptions.plugins;
  const decoratorsIndex = plugins.findIndex(
    (plugin) => Array.isArray(plugin) && plugin[0] === 'decorators'
  );
  if (decoratorsIndex !== -1) {
    plugins[decoratorsIndex] = 'decorators-legacy';
  }
  const autoAccessorsIndex = plugins.indexOf('decoratorAutoAccessors');
  if (autoAccessorsIndex !== -1) {
    plugins.splice(autoAccessorsIndex, 1);
  }
}

exports.handlers = {};
