import { builtinEnvironments } from 'vitest/runtime';

const jsdom = builtinEnvironments.jsdom;

export default {
  name: 'jsdom-node-builtins',
  viteEnvironment: 'ssr',
  setup: jsdom.setup,
  setupVM: jsdom.setupVM,
};
