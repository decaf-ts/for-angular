import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.join(__dirname, '..');
const SCRIPT_PATH = path.join(REPO_ROOT, 'bin/patch-env.mjs');
const TEMPLATE_PATH = path.join(REPO_ROOT, 'envs/env.template');
const OUTPUT_RELATIVE = 'src/environments/environment.ts';
let importId = 0;

/**
 * Runs the real patch-env.mjs script against an isolated temp project dir,
 * so tests never touch the repo's own envs/ or src/environments/ files.
 */
async function runPatchEnv({ envFile = {}, contextFile, contextName } = {}) {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'patch-env-test-'));
  fs.mkdirSync(path.join(tmpDir, 'envs'), { recursive: true });
  fs.mkdirSync(path.join(tmpDir, 'src/environments'), { recursive: true });
  fs.copyFileSync(TEMPLATE_PATH, path.join(tmpDir, 'envs/env.template'));

  const toEnvContent = (vars) =>
    Object.entries(vars)
      .map(([key, value]) => `${key}=${value}`)
      .join('\n');

  fs.writeFileSync(path.join(tmpDir, 'envs/.env'), toEnvContent(envFile));

  const configFileName = contextName ? `.env.${contextName}` : '.env.local';
  fs.writeFileSync(path.join(tmpDir, 'envs', configFileName), toEnvContent(contextFile || {}));

  const cwd = process.cwd();
  const originalEnv = { ...process.env };
  try {
    if (contextName) process.env.ENV_CONTEXT = contextName;
    else delete process.env.ENV_CONTEXT;
    process.chdir(tmpDir);
    await import(`${pathToFileURL(SCRIPT_PATH).href}?test=${importId++}`);
    return fs.readFileSync(path.join(tmpDir, OUTPUT_RELATIVE), 'utf8');
  } finally {
    process.chdir(cwd);
    for (const key of Object.keys(process.env)) {
      if (!(key in originalEnv)) delete process.env[key];
    }
    Object.assign(process.env, originalEnv);
  }
}

const FULL_VARS = {
  ENV: 'development',
  APP_NAME: 'saaskit',
  API_HOST: 'localhost',
  API_PROTOCOL: 'http',
};

describe('patch-env.mjs', () => {
  it('replaces every placeholder in the template with the matching env value', async () => {
    const output = await runPatchEnv({ envFile: FULL_VARS });

    expect(output).toContain("app: 'saaskit'");
    expect(output).toContain("env: 'development'");
    expect(output).toContain("host: 'localhost'");
    expect(output).toContain("protocol: 'http'");
    expect(output).not.toMatch(/\$\{[A-Z0-9_]+\}/);
  });

  it('coerces purely numeric values into unquoted numbers', async () => {
    const output = await runPatchEnv({ envFile: { ...FULL_VARS, API_HOST: '3000' } });

    expect(output).toContain('host: 3000');
  });

  it('leaves the placeholder literal when the env var is missing', async () => {
    const { APP_NAME, ...withoutAppName } = FULL_VARS;
    const output = await runPatchEnv({ envFile: withoutAppName });

    expect(output).toContain("app: '${APP_NAME}'");
  });

  it('replaces a value containing "$" with an empty string', async () => {
    const output = await runPatchEnv({
      envFile: { ...FULL_VARS, API_HOST: '$secret' },
    });

    expect(output).toContain("host: ''");
  });

  it('loads the ENV_CONTEXT-specific file and lets it override envs/.env', async () => {
    const output = await runPatchEnv({
      envFile: FULL_VARS,
      contextName: 'prod',
      contextFile: { ENV: 'production', API_HOST: 'api.example.com' },
    });

    expect(output).toContain("env: 'production'");
    expect(output).toContain("host: 'api.example.com'");
    // untouched var from the base .env still applies
    expect(output).toContain("app: 'saaskit'");
  });

  it('falls back to envs/.env.local when ENV_CONTEXT is not set', async () => {
    const output = await runPatchEnv({
      envFile: FULL_VARS,
      contextFile: { ENV: 'localhost' },
    });

    expect(output).toContain("env: 'localhost'");
  });
});
