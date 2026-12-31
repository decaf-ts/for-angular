import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const PROJECT_ROOT = fileURLToPath(new URL('../../', import.meta.url));

const SOURCE_EXTENSIONS = new Set(['.ts', '.js', '.mjs', '.cjs', '.json']);
const DEPENDENCY_SECTIONS = [
  'dependencies',
  'devDependencies',
  'peerDependencies',
  'optionalDependencies',
] as const;

const SENTRY_SPECIFIER = /@sentry\/|@decaf-ts\/integrations\/sentry/;
const SENTRY_IMPORT =
  /(?:from\s*|import\s*\(\s*|require\s*\(\s*|import\s*)['"](?:@sentry\/|@decaf-ts\/integrations\/sentry)[^'"]*['"]/;
const SENTRY_API_CALL =
  /\b(?:captureException|captureMessage|addBreadcrumb|startSpan|startInactiveSpan|startSpanManual|provideDecafSentryAngular|DecafSentryErrorHandler|SentryNavigationInstrumentation|setSentryAngularRuntime|setSentryRuntime|installSentry|SentryFactory|SentryTransport)\s*\(/;
const SENTRY_NAMESPACE_CALL = /\bSentry\s*\./;

function collectFiles(root: string): string[] {
  const files: string[] = [];
  for (const entry of readdirSync(root, { withFileTypes: true })) {
    const full = join(root, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectFiles(full));
    } else if (entry.isFile() && SOURCE_EXTENSIONS.has(entry.name.slice(entry.name.lastIndexOf('.')))) {
      files.push(full);
    }
  }
  return files;
}

function relativeToProject(file: string): string {
  return file.slice(PROJECT_ROOT.length).replace(/^\/+/, '');
}

function sentryReferences(root: string): string[] {
  return collectFiles(root)
    .flatMap((file) => {
      const content = readFileSync(file, 'utf8');
      return SENTRY_SPECIFIER.test(content) ? [relativeToProject(file)] : [];
    })
    .sort();
}

function sentryApiCalls(root: string): string[] {
  return collectFiles(root)
    .filter((file) => file.endsWith('.ts'))
    .flatMap((file) => {
      const content = readFileSync(file, 'utf8');
      const matches = SENTRY_IMPORT.test(content) || SENTRY_API_CALL.test(content) || SENTRY_NAMESPACE_CALL.test(content);
      return matches ? [relativeToProject(file)] : [];
    })
    .sort();
}

describe('Sentry boundary and unchanged-app contracts', () => {
  it('keeps @sentry/* and the Sentry integration out of for-angular library source', () => {
    expect(sentryReferences(join(PROJECT_ROOT, 'src', 'lib'))).toEqual([]);
  });

  it('keeps @sentry/* and the Sentry integration out of for-angular package.json dependencies', () => {
    const manifestPath = join(PROJECT_ROOT, 'package.json');
    const raw = readFileSync(manifestPath, 'utf8');
    const manifest = JSON.parse(raw) as Record<string, unknown>;

    expect(raw).not.toMatch(/@sentry\//);
    expect(raw).not.toMatch(/@decaf-ts\/integrations\/sentry/);

    const offenders: string[] = [];
    for (const section of DEPENDENCY_SECTIONS) {
      const entries = manifest[section];
      if (!entries || typeof entries !== 'object') continue;
      for (const name of Object.keys(entries as Record<string, unknown>)) {
        if (name.startsWith('@sentry/') || name.startsWith('@decaf-ts/integrations/sentry')) {
          offenders.push(`${section}:${name}`);
        }
      }
    }
    expect(offenders).toEqual([]);
  });

  it('keeps Sentry imports and API calls out of the existing app route and config files', () => {
    const keyFiles = ['src/app/AppRoutes.ts', 'src/app/app.config.ts', 'src/main.ts'];
    for (const relativePath of keyFiles) {
      const content = readFileSync(join(PROJECT_ROOT, relativePath), 'utf8');
      expect(SENTRY_SPECIFIER.test(content), relativePath).toBe(false);
      expect(SENTRY_IMPORT.test(content), relativePath).toBe(false);
      expect(SENTRY_API_CALL.test(content), relativePath).toBe(false);
      expect(SENTRY_NAMESPACE_CALL.test(content), relativePath).toBe(false);
    }
    expect(sentryApiCalls(join(PROJECT_ROOT, 'src', 'app'))).toEqual([]);
  });
});
