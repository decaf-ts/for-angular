// No server: requests are fulfilled from the already-built www folders.
import { chromium } from 'playwright';
import fs from 'node:fs'; import path from 'node:path';
const OUT = '/tmp/claude-1000/s/053484957420/scratchpad/layout';
const SITES = {
  main: { root: '/home/demerson/development/_outros/for-angular/www', pages: { dashboard: '/dashboard', fieldset: '/fieldset', steps: '/steps-form' } },
  here: { root: '/home/demerson/development/pdm/decaf/decaf-ts/for-angular/www', pages: { dashboard: '/dashboard', fieldset: '/demos/fieldset/create', steps: '/features/steps-form', layoutgrid: '/layouts/grid/create', layoutgridroot: '/layouts/grid', layoutflex: '/layouts/flex/create' } },
};
const types = { '.js':'text/javascript','.css':'text/css','.html':'text/html','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.woff2':'font/woff2' };
const dump = () => {
  const out = [];
  const px = (s, p) => ['Top','Right','Bottom','Left'].map(d => parseFloat(s[p + d])).join(',');
  const keep = (e) => /^(ngx-|app-|form$|section$|main$|fieldset$|h3$)/.test(e.localName) || /dcf-(grid|width|layout|col|form|fieldset|card|container|buttons)|decaf-empty/.test(e.getAttribute('class')||'') || /^ngx-decaf-(component-)?renderer$/.test(e.parentElement?.localName) || /^ngx-/.test(e.parentElement?.parentElement?.localName === 'ngx-decaf-renderer' ? 'ngx-' : '') || e.parentElement?.parentElement?.localName === 'ngx-decaf-component-renderer';
  const walk = (e, depth) => {
    let d = depth;
    if (keep(e)) {
      const r = e.getBoundingClientRect(), s = getComputedStyle(e);
      out.push(`${'  '.repeat(depth)}${e.localName}.${(e.getAttribute('class')||'').replace(/\s+/g,'.').slice(0,150)} [x${Math.round(r.x)} y${Math.round(r.y)} w${Math.round(r.width)} h${Math.round(r.height)}] d=${s.display} m=${px(s,'margin')} p=${px(s,'padding')}`);
      d = depth + 1;
    }
    if (/^(ngx-decaf-(crud-field|button|icon)|ion-(input|select|button|textarea|checkbox)|svg)$/.test(e.localName)) return;
    for (const c of e.children) walk(c, d);
  };
  const pages = [...document.querySelectorAll('ion-content')].filter(c => c.offsetParent !== null && !c.closest('ion-menu'));
  pages.forEach(p => walk(p, 0));
  return out.join('\n');
};
const only = process.argv[2];
const browser = await chromium.launch({ channel: 'chrome' });
for (const [site, cfg] of Object.entries(SITES)) {
  for (const scheme of ['light', 'dark']) {
    for (const [name, url] of Object.entries(cfg.pages)) {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, colorScheme: scheme });
      const page = await ctx.newPage();
      const errors = [];
      page.on('pageerror', e => errors.push(e.message.slice(0,200)));
      await page.route(`http://${site}.local/**`, async route => {
        let f = path.join(cfg.root, decodeURIComponent(new URL(route.request().url()).pathname));
        if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.extname(f) ? null : path.join(cfg.root, 'index.html');
        if (!f) return route.fulfill({ status: 404, body: '' });
        await route.fulfill({ body: fs.readFileSync(f), contentType: types[path.extname(f)] || 'application/octet-stream' });
      });
      await page.goto(`http://${site}.local${url}`, { waitUntil: 'networkidle' });
      await page.waitForTimeout(2500);
      const dark = await page.evaluate(() => [document.documentElement.className, document.body.className]);
      await page.screenshot({ path: `${OUT}/shots/${site}-${name}-${scheme}.png` });
      await page.setViewportSize({ width: 1280, height: 2200 });
      await page.waitForTimeout(500);
      await page.screenshot({ path: `${OUT}/shots/${site}-${name}-${scheme}-tall.png` });
      if (scheme === 'light') { await page.setViewportSize({ width: 1280, height: 800 }); await page.waitForTimeout(400); fs.writeFileSync(`${OUT}/dom/${site}-${name}.txt`, await page.evaluate(dump)); }
      console.log(site, name, scheme, new URL(page.url()).pathname, JSON.stringify(dark), errors.slice(0,2).join(' | '));
      await ctx.close();
    }
  }
}
await browser.close();
