#!/usr/bin/env node
/**
 * @module workdocs/ai/specs/.history/gantt-visual-alignment/check-gantt-visual-alignment-contract
 * @description Mechanical gate for the gantt visual alignment spec and the code contract it
 * freezes. Run from the repository root. Archived with its spec folder; resolves the spec folder
 * from `workdocs/ai/specs/features/gantt-visual-alignment` first and
 * `workdocs/ai/specs/.history/gantt-visual-alignment` second (`POLICY.md`, "Archived gates").
 * @summary Default mode validates the spec folder (plan, checks, report, evidence, no committed
 * screenshot). `--contract` validates the implementation contract: metrics in the vendor style
 * options and in the CSS variables, bar radius, today/now markers, scrollbar rules, the theme
 * slot set, the `hour` scale, the locale keys, palette purity, the contrast floors computed
 * from the palette tokens and the eight `Event`-suffixed outputs (`taskSelectedEvent` through
 * `retryRequestedEvent`). `--contract` is expected to fail before the implementation and to pass
 * at the reviewed head. No screenshot is produced or inspected (`plan.md`, "Evidence policy").
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const SPEC_ROOTS = ['workdocs/ai/specs/features', 'workdocs/ai/specs/.history'];
const GANTT = 'src/gantt/components/gantt';
const METRICS = [
  { key: 'headerHeight', variable: '--gantt-header-height', value: 36 },
  { key: 'rowHeight', variable: '--gantt-row-height', value: 32 },
  { key: 'barHeight', variable: '--gantt-bar-height', value: 22 },
];
const NEW_SLOTS = ['tableDot', 'tableRange', 'barDuration', 'barMilestoneDate', 'groupRow', 'groupTitle', 'groupCount'];
const LABELS = ['task_column', 'progress_column', 'toolbar', 'keyboard_help', 'close', 'bar_label', 'empty', 'loading', 'retry'];
const HOOKS = ['view_hour', 'duration_days', 'duration_hours'];
const OUTPUTS = [
  'taskSelectedEvent',
  'taskEditRequestedEvent',
  'taskDateChangedEvent',
  'taskDateChangeRejectedEvent',
  'taskProgressChangedEvent',
  'taskProgressChangeRejectedEvent',
  'modelIssuesChangeEvent',
  'retryRequestedEvent',
];
// Documented approximations of the Tailwind v4 grays the `--dcf-color-gray-*` variables resolve
// to (`--color-gray-900` is oklch(21% 0.034 264.665); the three literals below are the sRGB
// renderings used for the contrast floors).
const DARK_SURFACE = '#101828';
const LIGHT_SURFACE = '#f9fafb';
const GRAY_700 = '#374151';
const GRAY_100 = '#f3f4f6';
const CONTRAST = { graphical: 3, text: 4.5 };

const errors = [];
const fail = (message) => errors.push(message);
const abs = (p) => path.join(ROOT, p);
const read = (p) => fs.readFileSync(abs(p), 'utf8');
const exists = (p) => fs.existsSync(abs(p));

/**
 * Resolves the spec folder from the active root first, then the archive root (`POLICY.md`,
 * "Archived gates"), so the gate keeps reading its spec artifacts after archival.
 * @param {string} spec - Spec folder name under `workdocs/ai/specs/`.
 * @returns {string} First existing root path, preferring `features/` over `.history/`.
 */
function resolveSpec(spec) {
  return (
    SPEC_ROOTS.map((root) => `${root}/${spec}`).find((p) => fs.existsSync(path.join(ROOT, p))) ??
    `${SPEC_ROOTS[0]}/${spec}`
  );
}

const SPEC = resolveSpec('gantt-visual-alignment');

function listFiles(dir) {
  const out = [];
  const walk = (rel) => {
    for (const name of fs.readdirSync(abs(rel))) {
      const p = path.join(rel, name);
      if (fs.statSync(abs(p)).isDirectory()) walk(p);
      else out.push(p);
    }
  };
  if (exists(dir)) walk(dir);
  return out;
}

function tokenSource() {
  return read('src/assets/theme/variables.scss');
}

function token(text, name) {
  const m = new RegExp(`\\$${name}:\\s*(#[0-9a-fA-F]{6})`).exec(text);
  return m ? m[1].toLowerCase() : null;
}

function channels(hex) {
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
}

function mix(fg, bg, weight) {
  const f = channels(fg);
  const b = channels(bg);
  return (
    '#' +
    f.map((value, i) => Math.round(value * weight + b[i] * (1 - weight)).toString(16).padStart(2, '0')).join('')
  );
}

function luminance(hex) {
  const linear = channels(hex).map((value) => {
    const c = value / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}

function contrast(a, b) {
  const la = luminance(a);
  const lb = luminance(b);
  const hi = Math.max(la, lb);
  const lo = Math.min(la, lb);
  return (hi + 0.05) / (lo + 0.05);
}

function offPalette(text) {
  const hexes = [...text.matchAll(/#[0-9a-fA-F]{3,8}\b/g)]
    .map((m) => m[0].toLowerCase())
    .filter((h) => !['#fff', '#ffffff', '#000', '#000000'].includes(h));
  const functional = [...text.matchAll(/(?:rgba?|hsla?)\(([^)]*)\)/g)]
    .map((m) => m[0])
    .filter((value) => {
      const numbers = (value.match(/\d+(?:\.\d+)?/g) ?? []).slice(0, 3).map(Number);
      return !(numbers.length === 3 && numbers.every((n) => n === 0 || n === 255));
    });
  return [...new Set([...hexes, ...functional])];
}

function checkSpecState() {
  for (const file of ['plan.md', 'checks.md', 'REPORT.md', 'check-gantt-visual-alignment-contract.mjs']) {
    if (!exists(`${SPEC}/${file}`)) fail(`state: missing ${SPEC}/${file}`);
  }
  if (!exists(`${SPEC}/evidence/index.md`)) fail(`state: missing ${SPEC}/evidence/index.md`);
  if (exists(`${SPEC}/evidence`) && fs.statSync(abs(`${SPEC}/evidence`)).isDirectory()) {
    for (const p of listFiles(`${SPEC}/evidence`)) {
      if (/\.(png|jpe?g)$/i.test(p)) fail(`state: evidence holds a bitmap, which the policy forbids: ${p}`);
    }
  }
  for (const p of listFiles(SPEC)) {
    if (/\.(png|jpe?g|webp)$/i.test(p)) fail(`state: spec folder holds a screenshot: ${p}`);
  }
  if (exists(`${SPEC}/plan.md`)) {
    const plan = read(`${SPEC}/plan.md`);
    if (!/\*\*Approved\*\*:\s*\d{4}-\d{2}-\d{2}\s*-\s*user:/.test(plan))
      fail('state: plan.md has no `**Approved**: <date> - user: "<their words>"` line');
    for (const section of ['## Problem', '## Shape', '## Surface', '## Landing', '## Criteria', '## Out of scope', '## Assumptions'])
      if (!plan.includes(section)) fail(`state: plan.md lacks ${section}`);
    if (!/feasibility/i.test(plan)) fail('state: plan.md has no feasibility table');
  }
  if (exists(`${SPEC}/checks.md`)) {
    const checks = read(`${SPEC}/checks.md`);
    if (!/^Build:/m.test(checks)) fail('state: checks.md has no Build line');
    for (const section of ['## Checks', '## Coverage', '## Swept']) {
      if (!checks.includes(section)) fail(`state: checks.md lacks ${section}`);
    }
    if (!/check-gantt-visual-alignment-contract\.mjs/.test(checks))
      fail('state: checks.md never runs the contract gate');
  }
  if (exists(`${SPEC}/REPORT.md`)) {
    const report = read(`${SPEC}/REPORT.md`);
    if (!/\*\*Base commit:\*\*\s*`?[0-9a-f]{7,40}/.test(report)) fail('state: REPORT.md has no base commit line');
    for (const section of ['## Playbook', '## Decision', '## Throughput', '## Complexity']) {
      if (!report.includes(section)) fail(`state: REPORT.md lacks ${section}`);
    }
  }
}

function checkContract() {
  const ts = exists(`${GANTT}/gantt.component.ts`) ? read(`${GANTT}/gantt.component.ts`) : '';
  const html = exists(`${GANTT}/gantt.component.html`) ? read(`${GANTT}/gantt.component.html`) : '';
  const scss = exists(`${GANTT}/gantt.component.scss`) ? read(`${GANTT}/gantt.component.scss`) : '';
  const themeScss = exists(`${GANTT}/gantt-theme.scss`) ? read(`${GANTT}/gantt-theme.scss`) : '';
  const themeTs = exists(`${GANTT}/theme.ts`) ? read(`${GANTT}/theme.ts`) : '';
  const mapping = exists(`${GANTT}/gantt-mapping.ts`) ? read(`${GANTT}/gantt-mapping.ts`) : '';
  for (const [name, text] of Object.entries({ ts, html, scss, themeScss, themeTs, mapping })) {
    if (!text) fail(`contract: missing or empty ${GANTT}/${name}`);
  }

  // 1. Metrics declared in both places and agreeing.
  for (const { key, variable, value } of METRICS) {
    const cssRe = new RegExp(`${variable}:\\s*${value}px`);
    if (!cssRe.test(themeScss)) fail(`contract: gantt-theme.scss lacks \`${variable}: ${value}px\``);
    const optionRe = new RegExp(`\\b${key}:\\s*${value}\\b`);
    if (!optionRe.test(ts)) fail(`contract: gantt.component.ts style options lack ${key}: ${value}`);
  }

  // 2. Bar radius and the progress/track pair.
  const barBlock = /\.dcf-gantt \.gantt-bar-content\s*\{[^}]*\}/s.exec(scss)?.[0] ?? '';
  if (!/border-radius:\s*6px/.test(barBlock)) fail('contract: .dcf-gantt .gantt-bar-content has no 6px radius');
  if (!/color-mix\(in srgb,\s*var\(--gantt-color-primary\)\s+16%,\s*var\(--gantt-color-background\)\)/.test(themeScss))
    fail('contract: the bar track is not the 16% primary tint over the background');
  if (!/\.dcf-gantt \.gantt-bar-content-progress\s*\{[^}]*background:\s*color-mix\(in srgb,\s*var\(--gantt-color-primary\)\s+30%,\s*transparent\)\s*!important/s.test(scss))
    fail('contract: the progress fill is not the 30% primary over transparent');
  if (!/\.dcf-palette-dark[^{]*\.gantt-bar-content-progress[^{]*\{[^}]*background:\s*color-mix\(in srgb,\s*var\(--gantt-color-primary\)\s+80%,\s*var\(--dcf-color-contrast-white\)\)\s*!important/s.test(scss))
    fail('contract: the dark progress fill is not the 80% primary / contrast-white mix');

  // 3. Today marker, now line and dot.
  if (!/\.dcf-gantt\s+\.today-rect\s*\{[^}]*height:\s*3px/s.test(scss))
    fail('contract: .dcf-gantt .today-rect is not the 3px underline marker');
  if (!/\.dcf-gantt\s+\.today-line\s*\{[^}]*width:\s*2px/s.test(scss))
    fail('contract: .dcf-gantt .today-line is not 2px wide (1px after scaleX(0.5))');
  if (!/\.dcf-gantt\s+\.today-line::before\s*\{[^}]*6px/s.test(scss))
    fail('contract: .dcf-gantt .today-line::before is not the 6px now dot');
  if (!/text\.today/.test(scss) || !/text\.weekend/.test(scss))
    fail('contract: the axis tick `.today`/`.weekend` states are not styled');

  // 4. Discreet scrollbar.
  if (!/scrollbar-width:\s*thin/.test(scss)) fail('contract: no `scrollbar-width: thin` scrollbar');
  if (!/\.gantt-main-scrollbar::-webkit-scrollbar\s*\{[^}]*height:\s*6px/s.test(scss))
    fail('contract: .gantt-main-scrollbar has no 6px webkit scrollbar');

  // 5. Theme slot join: interface members === const keys === required set.
  const themeInterface = /export interface IGanttTheme\s*\{([\s\S]*?)\n\}/.exec(themeTs)?.[1] ?? '';
  if (!themeInterface) fail('contract: theme.ts has no IGanttTheme interface block');
  const members = new Set((themeInterface.match(/readonly\s+(\w+):\s*string;/g) ?? []).map((m) => /readonly\s+(\w+)/.exec(m)[1]));
  const constBlock = /export const ganttTheme\s*=\s*\{([\s\S]*?)\}\s*as const/s.exec(themeTs)?.[1] ?? '';
  const keys = new Set((constBlock.match(/^\s{2}(\w+):/gm) ?? []).map((m) => m.trim().replace(':', '')));
  if (members.size === 0 || keys.size === 0) fail('contract: theme.ts interface or const not parseable');
  for (const slot of members) if (!keys.has(slot)) fail(`contract: theme const lacks the interface slot '${slot}'`);
  for (const slot of keys) if (!members.has(slot)) fail(`contract: theme interface lacks the const slot '${slot}'`);
  for (const slot of NEW_SLOTS) {
    if (!keys.has(slot)) fail(`contract: theme.ts lacks the '${slot}' slot`);
    if (!new RegExp(`ganttTheme\\.${slot}\\b`).test(html)) fail(`contract: the template never renders ganttTheme.${slot}`);
  }

  // 6. Hour scale, mapping and locales.
  if (!/GANTT_VIEW_SCALES[^;]*'hour'/.test(themeTs)) fail("contract: GANTT_VIEW_SCALES has no 'hour' scale");
  if (!/\bhour:\s*GanttViewType\.hour\b/.test(mapping)) fail('contract: gantt-mapping.ts has no hour view mapping');
  for (const locale of ['en', 'pt']) {
    const file = `src/lib/i18n/data/${locale}.json`;
    if (!exists(file)) {
      fail(`contract: missing ${file}`);
      continue;
    }
    const data = JSON.parse(read(file));
    const gantt = data?.component?.gantt ?? {};
    for (const key of LABELS) if (!(key in gantt)) fail(`contract: ${locale}.json lost component.gantt.${key}`);
    for (const key of HOOKS) if (!(key in gantt)) fail(`contract: ${locale}.json lacks component.gantt.${key}`);
  }

  // 7. Palette purity in every gantt source file.
  for (const file of [`${GANTT}/gantt.component.ts`, `${GANTT}/gantt.component.html`, `${GANTT}/gantt.component.scss`, `${GANTT}/theme.ts`, `${GANTT}/gantt-theme.scss`]) {
    for (const literal of offPalette(read(file))) fail(`contract: off-palette literal ${literal} in ${file}`);
  }
  for (const block of themeScss.matchAll(/color-mix\([^)]*\)/g)) {
    if (!block[0].includes('var(')) fail(`contract: a color-mix without a token in gantt-theme.scss: ${block[0]}`);
  }

  // 8. Contrast floors from the palette tokens.
  const tokens = tokenSource();
  const primary = token(tokens, 'dcf-color-primary');
  const warning = token(tokens, 'dcf-color-warning');
  const white = '#ffffff';
  const black = '#000000';
  if (!primary || !warning) {
    fail('contract: palette tokens not parseable from src/assets/theme/variables.scss');
  } else {
    const trackLight = mix(primary, LIGHT_SURFACE, 0.16);
    const trackDark = mix(primary, DARK_SURFACE, 0.16);
    const fillLight = mix(primary, trackLight, 0.30);
    const fillDark = mix(primary, white, 0.80);
    const diamond = mix(warning, black, 0.75);
    const floor = (name, fg, bg, min) => {
      const value = contrast(fg, bg);
      if (value < min) fail(`contract: contrast ${name} = ${value.toFixed(2)}:1, floor ${min}:1`);
    };
    floor('progress track/fill light', trackLight, fillLight, 1.1);
    floor('progress boundary light', mix(primary, DARK_SURFACE, 0.6), fillLight, CONTRAST.graphical);
    floor('progress fill dark vs surface', fillDark, DARK_SURFACE, CONTRAST.graphical);
    floor('progress fill dark vs track', fillDark, trackDark, CONTRAST.graphical);
    floor('bar title on track light', DARK_SURFACE, trackLight, CONTRAST.text);
    floor('bar title on fill light', DARK_SURFACE, fillLight, CONTRAST.text);
    floor('bar title on track dark', white, trackDark, CONTRAST.text);
    floor('bar title on fill dark', white, fillDark, CONTRAST.text);
    floor('bar duration on track light', GRAY_700, trackLight, CONTRAST.text);
    floor('bar duration on fill light', GRAY_700, fillLight, CONTRAST.text);
    floor('bar duration on track dark', GRAY_100, trackDark, CONTRAST.text);
    floor('bar duration on fill dark', GRAY_100, fillDark, CONTRAST.text);
    floor('track border light', mix(primary, white, 0.6), white, CONTRAST.graphical);
    floor('milestone diamond light', diamond, white, CONTRAST.graphical);
    floor('milestone diamond dark', diamond, DARK_SURFACE, CONTRAST.graphical);
    floor('muted row text light', GRAY_700, white, CONTRAST.text);
    floor('muted row text dark', GRAY_100, DARK_SURFACE, CONTRAST.text);
  }

  // 9. Behaviour surface preserved.
  if (!/selector:\s*'ngx-decaf-gantt'/.test(ts)) fail('contract: the selector changed');
  if (!ts.includes('@Dynamic')) fail('contract: @Dynamic() removed');
  if (!ts.includes('implements IDecafComponent')) fail('contract: IDecafComponent removed');
  for (const output of OUTPUTS) if (!new RegExp(`readonly ${output}\\s*=\\s*output<`).test(ts)) fail(`contract: output ${output} removed`);
  for (const input of ['items', 'config', 'selectedId', 'loading', 'error', 'showTodayLine', 'sideWidth', 'draggable', 'selectable']) {
    if (!new RegExp(`readonly ${input}\\s*=\\s*(input|model)`).test(ts)) fail(`contract: input ${input} removed`);
  }
  // 10. The today marker input, its off state and the group mode are present; the holiday band stays out.
  if (!/readonly\s+showTodayMarker\s*=\s*input\(true\)/.test(ts))
    fail('contract: the component has no `showTodayMarker = input(true)`');
  if (!html.includes('showTodayMarker')) fail('contract: the template never binds showTodayMarker');
  if (!ts.includes('dcf-gantt-today-marker-off')) fail('contract: the component never emits dcf-gantt-today-marker-off');
  if (!/\.dcf-gantt-today-marker-off\s+\.today-rect\s*\{[^}]*display:\s*none/s.test(scss))
    fail('contract: no hide rule for .dcf-gantt-today-marker-off .today-rect');
  if (!/GanttGroupTemplateContext/.test(themeTs))
    fail('contract: theme.ts has no GanttGroupTemplateContext');
  if (!/GanttGroupTemplateContext/.test(read('src/gantt/public-api.ts')))
    fail('contract: the entry public-api does not export GanttGroupTemplateContext');
  if (!/\[groups\]/.test(html)) fail('contract: the template never binds the vendor [groups] input');
  if (!/#group\b/.test(html) || !/#groupHeader\b/.test(html))
    fail('contract: the template lacks the #group/#groupHeader contents');
  if (!/group_id/.test(mapping)) fail('contract: gantt-mapping.ts never sets item.group_id');
  if (!/\bgroup\??:/.test(themeTs)) fail('contract: GanttConfig has no optional `group` accessor');
  for (const [name, text] of Object.entries({ ts, html, scss, themeTs })) {
    if (/\bholiday\b/i.test(text)) fail(`contract: ${name} reaches the vendor holiday/weekend band, which is out of scope`);
  }
  const componentSpec = exists(`${GANTT}/gantt.component.spec.ts`) ? read(`${GANTT}/gantt.component.spec.ts`) : '';
  const testCount = (componentSpec.match(/\bit\(/g) ?? []).length;
  if (testCount < 60) fail(`contract: gantt.component.spec.ts keeps only ${testCount} tests, floor 60`);
  if (/from\s+['"](?:\.\.\/)+lib\//.test(ts)) fail('contract: the gantt imports src/lib relatively');
}

function main() {
  const contract = process.argv.includes('--contract');
  if (contract) {
    checkContract();
    if (errors.length) {
      process.stderr.write(`check-gantt-visual-alignment-contract: contract failed\n`);
      for (const message of errors) process.stderr.write(`  - ${message}\n`);
      process.exit(1);
    }
    console.log('check-gantt-visual-alignment-contract: metrics, markers, slots, hour scale, locales, palette and contrast green, contract green');
    return;
  }
  checkSpecState();
  if (errors.length) {
    process.stderr.write(`check-gantt-visual-alignment-contract: state failed\n`);
    for (const message of errors) process.stderr.write(`  - ${message}\n`);
    process.exit(1);
  }
  console.log('check-gantt-visual-alignment-contract: spec artifacts present, state green');
}

main();
