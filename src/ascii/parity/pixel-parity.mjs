#!/usr/bin/env node
import { existsSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as esbuild from 'esbuild';

const HERE = dirname(fileURLToPath(import.meta.url));
const ASCII_DIR = resolve(HERE, '..');
const REPO_ROOT = resolve(HERE, '../../..');
const DEFAULT_UPSTREAM = '/tmp/ascii';
const CASES = [
  { id: 'text-donut', piece: 'donut' },
  { id: 'text-big-text', piece: 'big-text' },
  { id: 'canvas-autumn', piece: 'autumn' },
  { id: 'canvas-scala', piece: 'scala' },
  { id: 'canvas-black-prism', piece: 'black-prism' },
];

function findChromium() {
  const override = process.env['PLAYWRIGHT_CHROMIUM_EXECUTABLE'];
  if (override && existsSync(override)) return override;
  const cache = join(homedir(), '.cache', 'ms-playwright');
  if (existsSync(cache)) {
    const dirs = readdirSync(cache).filter((d) => d.startsWith('chromium-')).sort().reverse();
    for (const dir of dirs) {
      for (const rel of ['chrome-linux64/chrome', 'chrome-linux/chrome']) {
        const bin = join(cache, dir, rel);
        if (existsSync(bin)) return bin;
      }
    }
  }
  return undefined;
}

function fontconfigEnv() {
  const file = '/paperclip/.config/fontconfig/fonts.conf';
  if (existsSync(file)) {
    return { FONTCONFIG_FILE: file, FONTCONFIG_PATH: dirname(file) };
  }
  return {};
}

function pieceImports(root, ext) {
  const names = CASES.map((c) => c.piece);
  const lines = names.map((name, i) => {
    const ident = 'piece' + i;
    return `import * as ${ident} from ${JSON.stringify(join(root, 'src', ext === '.ts' ? 'pieces' : 'ascii/pieces', `${name}.ts`))};`;
  });
  const map = names.map((name, i) => `${JSON.stringify(name)}: piece${i}`).join(', ');
  return { imports: lines.join('\n'), map };
}

async function buildUpstreamBundle(root, dir) {
  const { imports, map } = pieceImports(root, '.ts');
  const entry = join(dir, 'upstream-entry.mjs');
  writeFileSync(
    entry,
    `${imports}
import { mount } from ${JSON.stringify(join(root, 'src/mount.ts'))};
window.__ASCII_UPSTREAM__ = { mount, pieces: { ${map} } };
`
  );
  const outfile = join(dir, 'upstream.js');
  await esbuild.build({
    entryPoints: [entry],
    bundle: true,
    format: 'iife',
    platform: 'browser',
    outfile,
    resolveExtensions: ['.ts', '.mjs', '.js'],
    logLevel: 'silent',
  });
  return outfile;
}

async function buildPortBundle(root, dir) {
  const names = CASES.map((c) => c.piece);
  const imports = names
    .map(
      (name, i) =>
        `import * as piece${i} from ${JSON.stringify(join(ASCII_DIR, 'pieces', `${name}.ts`))};`
    )
    .join('\n');
  const map = names.map((name, i) => `${JSON.stringify(name)}: piece${i}`).join(', ');
  const entry = join(dir, 'port-entry.mjs');
  writeFileSync(entry, `${imports}\nwindow.__ASCII_PORT__ = { pieces: { ${map} } };\n`);
  const outfile = join(dir, 'port.js');
  await esbuild.build({
    entryPoints: [entry],
    bundle: true,
    format: 'iife',
    platform: 'browser',
    outfile,
    resolveExtensions: ['.ts', '.mjs', '.js'],
    logLevel: 'silent',
  });
  return outfile;
}

async function buildAngularBundle(root, dir) {
  const distEntry = join(root, 'dist/lib/fesm2022/decaf-ts-for-angular-ascii.mjs');
  if (!existsSync(distEntry)) {
    throw new Error(`missing ${distEntry}: run npm run build:lib before pixel-parity`);
  }
  const shim = join(dir, 'for-angular-shim.mjs');
  writeFileSync(
    shim,
    `import { signal } from '@angular/core';
export const AngularEngineKeys = { DARK_PALETTE_CLASS: 'dcf-palette-dark' };
export const Dynamic = () => (cls) => cls;
export const generateRandomValue = () => Math.random().toString(36).slice(2);
export const mergeTheme = (base, over) => ({ ...base, ...(over || {}) });
export class NgxMediaService {
  isDarkModeSignal = signal(false);
  toggleClass(host, cls, add) {
    const el = host?.nativeElement ?? host;
    if (el?.classList) el.classList[add ? 'add' : 'remove'](cls);
  }
}
`
  );
  const outfile = join(dir, 'angular.js');
  await esbuild.build({
    stdin: {
      contents: `import '@angular/compiler';
export * from '@angular/core';
export { createApplication } from '@angular/platform-browser';
export { NgxMediaService } from '@decaf-ts/for-angular';
export { DcfAsciiComponent } from ${JSON.stringify(distEntry)};
`,
      resolveDir: root,
      loader: 'js',
    },
    bundle: true,
    format: 'iife',
    globalName: 'AngularAscii',
    platform: 'browser',
    outfile,
    alias: { '@decaf-ts/for-angular': shim },
    nodePaths: [join(root, 'node_modules')],
    define: { ngDevMode: 'false' },
    resolveExtensions: ['.mjs', '.js', '.ts'],
    logLevel: 'silent',
  });
  return outfile;
}

const PAGE = `<!doctype html>
<html>
<head>
<meta charset="utf-8">
<style>
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; }
  body { background: #ffffff; color: #1f2328; font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }
  #root { padding: 16px; }
  .stage { width: 480px; background: #ffffff; }
  pre { margin: 0; white-space: pre; font-family: inherit; font-size: 16px; line-height: 1.2; }
  canvas { display: block; width: 100%; }
  ngx-decaf-ascii { display: block; }
</style>
</head>
<body><div id="root"></div></body>
</html>`;

async function compareShots(page, aBuffer, bBuffer) {
  return page.evaluate(
    async ({ a, b }) => {
      const load = (data) =>
        new Promise((resolveImage, rejectImage) => {
          const img = new Image();
          img.onload = () => resolveImage(img);
          img.onerror = () => rejectImage(new Error('could not decode screenshot'));
          img.src = 'data:image/png;base64,' + data;
        });
      const [ia, ib] = await Promise.all([load(a), load(b)]);
      if (ia.width !== ib.width || ia.height !== ib.height) {
        return {
          widthA: ia.width,
          heightA: ia.height,
          widthB: ib.width,
          heightB: ib.height,
          differentPixels: -1,
          totalPixels: Math.max(ia.width * ia.height, ib.width * ib.height),
          maxChannelDelta: 255,
          message: 'dimensions differ',
        };
      }
      const canvas = document.createElement('canvas');
      canvas.width = ia.width;
      canvas.height = ia.height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(ia, 0, 0);
      const da = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(ib, 0, 0);
      const db = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      let differentPixels = 0;
      let maxChannelDelta = 0;
      for (let i = 0; i < da.length; i += 4) {
        const delta = Math.max(
          Math.abs(da[i] - db[i]),
          Math.abs(da[i + 1] - db[i + 1]),
          Math.abs(da[i + 2] - db[i + 2]),
          Math.abs(da[i + 3] - db[i + 3])
        );
        if (delta) {
          differentPixels++;
          if (delta > maxChannelDelta) maxChannelDelta = delta;
        }
      }
      return {
        width: ia.width,
        height: ia.height,
        differentPixels,
        totalPixels: ia.width * ia.height,
        maxChannelDelta,
      };
    },
    { a: aBuffer.toString('base64'), b: bBuffer.toString('base64') }
  );
}

async function main() {
  const args = process.argv.slice(2);
  const root = resolve(args[0] ?? DEFAULT_UPSTREAM);
  if (!existsSync(join(root, 'src/mount.ts'))) {
    throw new Error(`upstream clone not found at ${root}: run git clone https://github.com/bas3line/ascii.git ${root}`);
  }
  const chromiumPath = findChromium();
  if (!chromiumPath) {
    console.error(
      `pixel-parity: Chromium unavailable (checked PLAYWRIGHT_CHROMIUM_EXECUTABLE and ${join(
        homedir(),
        '.cache',
        'ms-playwright',
        'chromium-*',
        'chrome-linux64/chrome'
      )}); deterministic canvas trace fixtures remain the browser-parity evidence.`
    );
    process.exitCode = 2;
    return;
  }
  let playwright;
  try {
    playwright = await import('playwright');
  } catch (error) {
    console.error(`pixel-parity: playwright not installed: ${error}`);
    process.exitCode = 2;
    return;
  }
  const dir = mkdtempSync(join(tmpdir(), 'ascii-pixel-parity-'));
  let browser;
  try {
    const [upstreamBundle, portBundle, angularBundle] = await Promise.all([
      buildUpstreamBundle(root, dir),
      buildPortBundle(REPO_ROOT, dir),
      buildAngularBundle(REPO_ROOT, dir),
    ]);
    browser = await playwright.chromium.launch({
      executablePath: chromiumPath,
      headless: true,
      args: ['--no-sandbox'],
      env: { ...process.env, ...fontconfigEnv() },
    });
    const context = await browser.newContext({
      viewport: { width: 900, height: 700 },
      deviceScaleFactor: 1,
    });
    const page = await context.newPage();
    const pageErrors = [];
    page.on('pageerror', (error) => pageErrors.push(String(error)));
    page.on('console', (message) => {
      if (message.type() === 'error') pageErrors.push(message.text());
    });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setContent(PAGE);
    await page.addScriptTag({ path: upstreamBundle });
    await page.addScriptTag({ path: portBundle });
    await page.addScriptTag({ path: angularBundle });
    await page.evaluate(async () => {
      const A = window.AngularAscii;
      window.__ANGULAR_APP__ = await A.createApplication({ providers: [A.NgxMediaService] });
      await document.fonts.ready;
    });

    const results = [];
    for (const testCase of CASES) {
      await page.evaluate((pieceName) => {
        const stage = document.createElement('div');
        stage.className = 'stage';
        stage.id = 'stage-upstream';
        const piece = window.__ASCII_UPSTREAM__.pieces[pieceName];
        const el = document.createElement(piece.meta.palette ? 'canvas' : 'pre');
        el.id = 'surface-upstream';
        stage.appendChild(el);
        document.getElementById('root').appendChild(stage);
        window.__STOP_UPSTREAM__ = window.__ASCII_UPSTREAM__.mount(el, piece);
      }, testCase.piece);
      await page.evaluate(
        () => new Promise((resolveFrame) => requestAnimationFrame(() => requestAnimationFrame(resolveFrame)))
      );
      const upstreamShot = await page.locator('#stage-upstream').screenshot();
      await page.evaluate(() => {
        if (window.__STOP_UPSTREAM__) window.__STOP_UPSTREAM__();
        document.getElementById('stage-upstream')?.remove();
      });

      await page.evaluate((pieceName) => {
        const A = window.AngularAscii;
        const app = window.__ANGULAR_APP__;
        const stage = document.createElement('div');
        stage.className = 'stage';
        stage.id = 'stage-angular';
        document.getElementById('root').appendChild(stage);
        const ref = A.createComponent(A.DcfAsciiComponent, { environmentInjector: app.injector });
        app.attachView(ref.hostView);
        stage.appendChild(ref.location.nativeElement);
        const piece = window.__ASCII_PORT__.pieces[pieceName];
        ref.setInput('piece', piece);
        ref.setInput('label', piece.meta.name);
        ref.changeDetectorRef.detectChanges();
        window.__NG_REF__ = ref;
      }, testCase.piece);
      await page.waitForFunction(
        (pieceName) => {
          const piece = window.__ASCII_PORT__.pieces[pieceName];
          const stage = document.getElementById('stage-angular');
          if (!stage) return false;
          if (piece.meta.palette) {
            const canvas = stage.querySelector('canvas');
            return Boolean(canvas && canvas.width > 0 && canvas.height > 0);
          }
          const pre = stage.querySelector('pre');
          return Boolean(pre && pre.textContent && pre.textContent.length > 0);
        },
        testCase.piece,
        { timeout: 5000 }
      );
      await page.evaluate(
        () => new Promise((resolveFrame) => requestAnimationFrame(() => requestAnimationFrame(resolveFrame)))
      );
      await page.evaluate(() => {
        window.__NG_REF__?.changeDetectorRef.detectChanges();
      });
      const angularShot = await page.locator('#stage-angular').screenshot();
      await page.evaluate(() => {
        const ref = window.__NG_REF__;
        try {
          window.__ANGULAR_APP__.detachView(ref.hostView);
          ref.destroy();
        } catch {}
        window.__NG_REF__ = undefined;
        document.getElementById('stage-angular')?.remove();
      });
      const diff = await compareShots(page, upstreamShot, angularShot);
      results.push({ ...testCase, ...diff });
    }
    await browser.close();
    browser = undefined;

    console.log(`pixel-parity: chromium ${chromiumPath}`);
    console.log('pixel-parity: upstream mount() vs Angular DcfAsciiComponent, viewport 900x700 @ DPR 1, reduced motion, shared monospace stack');
    for (const result of results) {
      const percent =
        result.differentPixels >= 0 && result.totalPixels
          ? ((result.differentPixels / result.totalPixels) * 100).toFixed(4)
          : 'n/a';
      console.log(
        `pixel-parity: ${result.id} ${result.width ?? result.widthA}x${result.height ?? result.heightA} differentPixels=${result.differentPixels} totalPixels=${result.totalPixels} (${percent}%) maxChannelDelta=${result.maxChannelDelta}`
      );
    }
    const bad = results.filter((r) => r.differentPixels !== 0);
    if (pageErrors.length) console.error(`pixel-parity: page errors: ${pageErrors.join(' | ')}`);
    if (bad.length || pageErrors.length) {
      console.error(`pixel-parity: FAILED (${bad.length} cases differ, ${pageErrors.length} page errors)`);
      process.exitCode = 1;
    } else {
      console.log(`pixel-parity: OK (${results.length} cases, 0 pixel differences)`);
    }
  } finally {
    if (browser) await browser.close();
    rmSync(dir, { recursive: true, force: true });
  }
}

try {
  await main();
} catch (error) {
  console.error(`pixel-parity: ${error?.message ?? error}`);
  process.exitCode = 1;
}
