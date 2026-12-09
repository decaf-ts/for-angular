import { execSync } from 'child_process';
import { fileURLToPath } from 'url';
import path from 'path';
import fs from 'fs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function run(cmd) {
  console.log(`[dev-server] ${cmd}`);
  execSync(cmd, { stdio: 'inherit', cwd: root });
}

// 1. clear the Angular CLI cache
fs.rmSync(path.join(root, '.angular'), { recursive: true, force: true });

// 2. patch env (local)
run('npm run patch-env:local');

// 3. serve the app
run('ng serve for-angular-app');
