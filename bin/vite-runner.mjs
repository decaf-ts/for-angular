/**
 * Runs the `lib` (default) or `app` tests with one Vitest worker per 5 GB of free memory, at most 8,
 * then prints the memory used by the run. `lib` runs `npm run test:all`; `app` runs the
 * `src/app` specs. Extra arguments go to the test command.
 */
import { spawn } from 'child_process';
import { readdirSync, readFileSync } from 'fs';
import { freemem } from 'os';

const GB = 1024 ** 3;
const affordable = Math.max(1, Math.floor(freemem() / (5 * GB)));
const workers = Math.min(8, affordable);

const args = process.argv.slice(2);
const target = ['lib', 'app'].includes(args[0]) ? args.shift() : 'lib';
const command =
  target === 'app'
    ? ['exec', '--', 'ng', 'test', 'for-angular-app', '--watch=false', '--include=src/app/**/*.spec.ts']
    : ['run', 'test:all', '--'];

/**
 * Summed RSS, in GB, of every descendant of `root`.
 * ponytail: Linux only (/proc), shared pages count once per process; use a ps library if other OSes need it.
 */
function treeMemory(root) {
  const procs = [];
  for (const pid of readdirSync('/proc').filter((name) => /^\d+$/.test(name))) {
    try {
      const status = readFileSync(`/proc/${pid}/status`, 'utf8');
      procs.push({
        pid: Number(pid),
        parent: Number(/^PPid:\s+(\d+)/m.exec(status)[1]),
        kb: Number(/^VmRSS:\s+(\d+)/m.exec(status)?.[1] ?? 0),
      });
    } catch {
      // the process ended while being read
    }
  }
  const tree = new Set([root]);
  for (let size = 0; size !== tree.size;) {
    size = tree.size;
    for (const proc of procs) if (tree.has(proc.parent)) tree.add(proc.pid);
  }
  return (
    procs.reduce((sum, proc) => sum + (tree.has(proc.pid) && proc.pid !== root ? proc.kb : 0), 0) /
    1024 ** 2
  );
}

console.log(
  `vite-runner: ${target}, ${(freemem() / GB).toFixed(1)} GB free, ${workers} worker(s)`
);

const samples = [];
const child = spawn(
  process.execPath,
  [process.env.npm_execpath, ...command, ...args],
  {
    stdio: 'inherit',
    env: { ...process.env, VITEST_MAX_WORKERS: String(workers) },
  }
);
const timer =
  process.platform === 'linux'
    ? setInterval(() => samples.push(treeMemory(process.pid)), 1000)
    : undefined;

// Ctrl+C reaches the child too: stay alive to print the report.
process.on('SIGINT', () => {});

child.on('close', (code) => {
  clearInterval(timer);
  if (samples.length) {
    const avg = samples.reduce((sum, value) => sum + value, 0) / samples.length;
    const [min, max] = [Math.min(...samples), Math.max(...samples)];
    console.log(
      `\nvite-runner memory (${workers} workers): min: ${min.toFixed(1)} GB, avg: ${avg.toFixed(1)} GB, max: ${max.toFixed(1)} GB`
    );
  }
  process.exitCode = code ?? 1;
});
