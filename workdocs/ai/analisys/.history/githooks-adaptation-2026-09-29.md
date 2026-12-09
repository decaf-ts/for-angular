# Proposta de Adaptação de Git Hooks (`.githooks`)

Data: 2026-09-29  
Origem: `/home/demerson/development/cmx/wkworkspace/.githooks/`  
Destino: `/home/demerson/development/saaskit/angular/.githooks/`  
Repositório: `@decaf-ts/for-angular` (Angular 21 + Ionic 9 + Vitest + ng-packagr)

---

## 1. Visão Geral

Os hooks originais foram importados do projeto `cmx/wkworkspace` (stack PHP / CodeIgniter / PHPUnit / MySQL / Submódulos).  
Os arquivos foram copiados integralmente para `.githooks/` neste repositório sem alterações:
- `.githooks/pre-commit` (bash wrapper)
- `.githooks/pre-commit.mjs` (Node runner)
- `.githooks/pre-push` (bash wrapper)
- `.githooks/pre-push.mjs` (Node runner)

Abaixo é apresentado o diagnóstico detalhado de compatibilidade e a proposta concreta de adaptação para a realidade deste repositório Angular 21.

---

## 2. Hook `pre-commit`

### O que faz hoje
Invoca o script Node `pre-commit.mjs` a partir do diretório do hook via bash wrapper:
```bash
#!/usr/bin/env bash
node "$(dirname "$0")/pre-commit.mjs"
```

### O que funciona as-is
- A sintaxe e estrutura do bash wrapper funcionam perfeitamente no ambiente Linux / macOS / Git.

### O que quebra ou não faz sentido aqui
- Nada no wrapper bash em si quebra.

### Ajuste proposto
Manter o arquivo sem alterações:
```bash
#!/usr/bin/env bash
node "$(dirname "$0")/pre-commit.mjs"
```

---

## 3. Hook `pre-commit.mjs`

### O que faz hoje
1. Importa funções auxiliares de log (`info`, `success`) de `../bin/command.mjs`.
2. Remove diretórios temporários do Playwright (`.playwright-cli`, `.playwright-mcp`, `playwright-report`).
3. Limpa arquivos dentro de `workdocs/reports/playwright`, `workdocs/reports/screenshots` e `workdocs/reports/evidences/tests`, preservando `.gitkeep`.

### O que funciona as-is
- A lógica de remoção recursiva e limpeza de relatórios temporários de teste/playwright (`fs.rmSync`, `cleanDirectoryContents`).

### O que quebra ou não faz sentido aqui
1. **Import inexistente (`../bin/command.mjs`)**:
   - *Motivo*: O arquivo `bin/command.mjs` não existe neste repositório. Executar o script dispara `ERR_MODULE_NOT_FOUND`.
2. **Diretórios de relatórios inexistentes**:
   - *Motivo*: A estrutura de `workdocs/reports/` no repositório atual contém `coverage/`, `data/`, `html/`, `images/`, `junit/`. As pastas `playwright`, `screenshots` e `evidences/tests` não existem por padrão (embora a limpeza preventiva com `fs.existsSync` não gere erro).
3. **Ausência de validação de staged files**:
   - *Motivo*: Um hook de `pre-commit` em Angular tipicamente valida formatação rápida ou arquivos staged para evitar commit acidental de arquivos inválidos ou lints óbvios.

### Ajuste proposto (Código de Substituição)
Eliminar a dependência externa de `bin/command.mjs`, embutir utilitários de log simples e adicionar limpeza adequada para caches/relatórios locais:

```javascript
#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';

const ROOT_DIR = process.cwd();

// Cores ANSI para terminal
const colors = {
  reset: '\x1b[0m',
  cyan: '\x1b[36m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
};

function info(msg, tag = 'pre-commit') {
  console.log(`${colors.cyan}[${tag}]${colors.reset} ${msg}`);
}

function success(msg, tag = 'pre-commit') {
  console.log(`${colors.green}[${tag}]${colors.reset} ${msg}`);
}

// Pastas a serem completamente removidas se existirem
const DIRS_TO_REMOVE = [
  path.join(ROOT_DIR, '.playwright-cli'),
  path.join(ROOT_DIR, '.playwright-mcp'),
  path.join(ROOT_DIR, 'playwright-report'),
  path.join(ROOT_DIR, '.angular/cache'),
];

// Pastas cujos conteúdos devem ser limpos (mantendo .gitkeep)
const DIRS_TO_CLEAN_CONTENTS = [
  path.join(ROOT_DIR, 'workdocs/reports/playwright'),
  path.join(ROOT_DIR, 'workdocs/reports/screenshots'),
  path.join(ROOT_DIR, 'workdocs/reports/evidences/tests'),
];

function removeDirectory(dirPath) {
  if (fs.existsSync(dirPath)) {
    fs.rmSync(dirPath, { recursive: true, force: true });
    const relativePath = path.relative(ROOT_DIR, dirPath);
    info(`Pasta removida: ${relativePath}`, 'pre-commit');
  }
}

function cleanDirectoryContents(dirPath) {
  if (!fs.existsSync(dirPath)) {
    return;
  }

  const entries = fs.readdirSync(dirPath);
  let cleanedCount = 0;

  for (const entry of entries) {
    if (entry === '.gitkeep') {
      continue;
    }

    const fullPath = path.join(dirPath, entry);
    fs.rmSync(fullPath, { recursive: true, force: true });
    cleanedCount += 1;
  }

  if (cleanedCount > 0) {
    const relativePath = path.relative(ROOT_DIR, dirPath);
    info(`Limpos ${cleanedCount} item(ns) em: ${relativePath}`, 'pre-commit');
  }
}

function main() {
  info('Executando limpeza pré-commit...', 'pre-commit');

  for (const dir of DIRS_TO_REMOVE) {
    removeDirectory(dir);
  }

  for (const dir of DIRS_TO_CLEAN_CONTENTS) {
    cleanDirectoryContents(dir);
  }

  success('Limpeza pré-commit concluída com sucesso.', 'pre-commit');
}

main();
```

---

## 4. Hook `pre-push`

### O que faz hoje
Invoca o script Node `pre-push.mjs` a partir do diretório do hook via bash wrapper:
```bash
#!/usr/bin/env bash
node "$(dirname "$0")/pre-push.mjs"
```

### O que funciona as-is
- O wrapper bash padrão funciona perfeitamente.

### O que quebra ou não faz sentido aqui
- Nada no wrapper bash em si quebra.

### Ajuste proposto
Manter o arquivo sem alterações:
```bash
#!/usr/bin/env bash
node "$(dirname "$0")/pre-push.mjs"
```

---

## 5. Hook `pre-push.mjs`

### O que faz hoje
1. Evita loops de execução via flag de ambiente `GIT_PRE_PUSH_RUNNING`.
2. Permite pular testes via `SKIP_TESTS=1` ou `CMX_SKIP_TESTS=1`.
3. Lê os commits e referências via `process.stdin` enviados pelo Git durante o push.
4. Identifica arquivos modificados entre `remoteSha` e `localSha`.
5. Inspeciona alterações no submódulo `modules/`.
6. Extrai nomes de módulos PHP via regex (`modules/<ModName>`, `database/Migrations/`).
7. Executa testes PHPUnit por módulo via `node bin/phpunit-runner.mjs --fast <ModName>`.
8. Executa testes de banco de dados se houver migrações (`node bin/phpunit-runner.mjs --fast Database`).
9. Se testes falharem, solicita confirmação interativa do usuário via `@inquirer/prompts` conectado ao `/dev/tty` (`askProceedAnyway`).
10. Se houver migrações, executa `npm run db:export`, sincroniza `codegraph` e `graphify`, e faz auto-commit do dump `database/_base_*.sql`.

### O que funciona as-is
1. **Prevenção de recursão**: `GIT_PRE_PUSH_RUNNING` é excelente para evitar loop em hooks que possam invocar comandos git.
2. **Leitura de referências via stdin**: `readStdinLines()` e cálculo de diff com `git diff --name-only --diff-filter=ACMR` identificam com precisão apenas o que está sendo empurrado.
3. **Prompt interativo em caso de falha**: Uso de `@inquirer/prompts` lendo de `/dev/tty` funciona muito bem no terminal interativo (o pacote `@inquirer/prompts` e `inquirer` estão no `package.json`).
4. **Sincronização de CodeGraph e Graphify**:
   - `codegraph sync` (se `.codegraph` existir e ferramenta estiver no PATH).
   - `graphify update .` (se `graphify-out` existir e ferramenta estiver no PATH).
   - Ambas as ferramentas e pastas existem e são utilizadas neste repositório.

### O que quebra ou não faz sentido aqui
1. **Import de `../bin/command.mjs`**:
   - *Motivo*: Arquivo inexistente no repo; causa crash imediato.
2. **Submódulo `modules/.git`**:
   - *Motivo*: Este repositório não utiliza submódulo `modules/`.
3. **Módulos PHP e Migrations SQL (`database/Migrations`)**:
   - *Motivo*: Repositório não contém código PHP nem diretório `database/`.
4. **Runner `node bin/phpunit-runner.mjs`**:
   - *Motivo*: Não existe PHPUnit nem `bin/phpunit-runner.mjs`.
5. **Comando `npm run db:export` e auto-commit de dump SQL**:
   - *Motivo*: Não existe banco de dados SQL local nem script `db:export` no `package.json`.
6. **Falta das validações reais do Angular**:
   - *Motivo*: O repositório precisa validar:
     - Typecheck TypeScript (`tsc -p tsconfig.json --noEmit`, `tsc -p tsconfig.lib.json --noEmit`, etc.)
     - Linting da biblioteca (`ng lint lib` / `npm run lint`)
     - Testes unitários com Vitest (`ng test app --watch=false` / `npm test`)
     - Testes de patch de ambiente (`npm run test:patch-env`) se aplicável
     - Build da biblioteca (`npm run build:lib`) para garantir que o pacote ng-packagr compila perfeitamente antes de ser publicado/empurrado.

### Mapeamento de Validações no Angular

| Alteração Detectada no Push | Comandos Reais a Executar |
| --------------------------- | ------------------------- |
| `src/lib/**`                | `npm run lint` (`ng lint lib`), `npx tsc -p tsconfig.lib.json --noEmit`, `npm run build:lib` |
| `src/app/**`                | `npx tsc -p tsconfig.app.json --noEmit`, `npm test` (`ng test app --watch=false`) |
| `tools/**`                  | `npx tsc -p tools/tsconfig.json --noEmit`, `npm run test:tools` |
| `bin/patch-env.*`           | `npm run test:patch-env` |
| Qualquer arquivo `.ts`      | `npx tsc -p tsconfig.json --noEmit` |
| Qualquer push (se sem filtro específico) | Pipeline completa ou sob demanda |

### Ajuste proposto (Código de Substituição)

Abaixo está o código completo adaptado para a arquitetura do repositório:

```javascript
#!/usr/bin/env node

import { execSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import readline from 'node:readline';
import { confirm } from '@inquirer/prompts';

if (process.env.GIT_PRE_PUSH_RUNNING === 'true') {
  process.exit(0);
}
process.env.GIT_PRE_PUSH_RUNNING = 'true';

const colors = {
  reset: '\x1b[0m',
  cyan: '\x1b[36m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  bold: '\x1b[1m',
};

function info(msg, tag = 'pre-push') {
  console.log(`${colors.cyan}[${tag}]${colors.reset} ${msg}`);
}

function success(msg, tag = 'pre-push') {
  console.log(`${colors.green}[${tag}]${colors.reset} ${msg}`);
}

function warn(msg, tag = 'pre-push') {
  console.log(`${colors.yellow}[${tag}]${colors.reset} ${msg}`);
}

function error(msg, tag = 'pre-push') {
  console.log(`${colors.red}[${tag}]${colors.reset} ${msg}`);
}

const shouldSkipTests =
  process.env.SKIP_TESTS === '1' ||
  process.env.SKIP_TESTS === 'true' ||
  process.env.SKIP_VALIDATION === '1' ||
  process.env.SKIP_VALIDATION === 'true';

async function readStdinLines() {
  return new Promise((resolve) => {
    const rl = readline.createInterface({
      input: process.stdin,
      terminal: false,
    });
    const lines = [];
    rl.on('line', (line) => {
      if (line.trim()) lines.push(line.trim());
    });
    rl.on('close', () => resolve(lines));
  });
}

function execQuiet(cmd, cwd = process.cwd()) {
  try {
    return execSync(cmd, { cwd, stdio: ['ignore', 'pipe', 'ignore'], encoding: 'utf8' }).trim();
  } catch {
    return '';
  }
}

function execInherit(cmd, cwd = process.cwd()) {
  execSync(cmd, { cwd, stdio: ['ignore', 'inherit', 'inherit'] });
}

function runCommand(command, args = [], description = '') {
  if (description) {
    info(`Executando: ${description} (${command} ${args.join(' ')})`, 'pre-push');
  }
  const result = spawnSync(command, args, { stdio: 'inherit', shell: true });
  return result.status === 0;
}

async function askProceedAnyway(failedChecksList) {
  console.log('\n');
  error('As seguintes validações falharam durante o pré-push:', 'pre-push');
  failedChecksList.forEach((t) => error(`  ❌ ${t}`, 'pre-push'));

  info(
    'Dica: você pode usar "SKIP_TESTS=1 git push" ou "git push --no-verify" para ignorar as validações.',
    'pre-push'
  );

  let ttyIn = null;
  try {
    if (fs.existsSync('/dev/tty')) {
      ttyIn = fs.createReadStream('/dev/tty');
    }
  } catch {
    // Ignora erro ao tentar abrir /dev/tty
  }

  if (!ttyIn && !process.stdin.isTTY) {
    error('Ambiente não interativo. Push abortado devido a falhas.', 'pre-push');
    return false;
  }

  try {
    const answer = await confirm(
      {
        message: 'Realizar push mesmo assim?',
        default: false,
      },
      ttyIn ? { input: ttyIn, output: process.stdout } : {}
    );
    return Boolean(answer);
  } catch {
    return false;
  }
}

async function main() {
  const pushLines = await readStdinLines();
  const allChangedFiles = [];

  for (const line of pushLines) {
    const [, localSha, , remoteSha] = line.split(/\s+/);
    if (!localSha || localSha === '0000000000000000000000000000000000000000') {
      continue;
    }

    const hasOriginHead = execQuiet('git rev-parse --verify origin/HEAD');
    const diffRange =
      !remoteSha || remoteSha === '0000000000000000000000000000000000000000'
        ? hasOriginHead
          ? `origin/HEAD..${localSha}`
          : `HEAD~1..${localSha}`
        : `${remoteSha}..${localSha}`;

    const rawDiff = execQuiet(`git diff --name-only --diff-filter=ACMR "${diffRange}"`);
    if (rawDiff) {
      allChangedFiles.push(...rawDiff.split('\n').map((f) => f.trim()).filter(Boolean));
    }
  }

  const uniqueFiles = [...new Set(allChangedFiles)];
  const failedChecks = [];

  if (shouldSkipTests) {
    warn('Validações e testes ignorados devido à flag SKIP_TESTS ativa.', 'pre-push');
  } else if (uniqueFiles.length > 0) {
    info(`Arquivos modificados no push (${uniqueFiles.length}):`, 'pre-push');
    uniqueFiles.slice(0, 10).forEach((f) => info(`  • ${f}`, 'diff'));
    if (uniqueFiles.length > 10) {
      info(`  ... e mais ${uniqueFiles.length - 10} arquivo(s)`, 'diff');
    }

    const hasLibChanges = uniqueFiles.some((f) => f.startsWith('src/lib/'));
    const hasAppChanges = uniqueFiles.some((f) => f.startsWith('src/app/'));
    const hasToolsChanges = uniqueFiles.some((f) => f.startsWith('tools/'));
    const hasPatchEnvChanges = uniqueFiles.some((f) => f.startsWith('bin/patch-env'));
    const hasTsChanges = uniqueFiles.some((f) => f.endsWith('.ts'));

    // 1. Typecheck geral se houver arquivos TS
    if (hasTsChanges) {
      const ok = runCommand('npx', ['tsc', '-p', 'tsconfig.json', '--noEmit'], 'Typecheck Geral (tsconfig.json)');
      if (!ok) failedChecks.push('Typecheck Geral (tsconfig.json)');
    }

    // 2. Linting da lib se houver alterações na lib
    if (hasLibChanges) {
      const ok = runCommand('npm', ['run', 'lint'], 'Linting da Library (ng lint lib)');
      if (!ok) failedChecks.push('Linting Library (ng lint lib)');
    }

    // 3. Testes unitários do app / componentes
    if (hasAppChanges || hasLibChanges) {
      const ok = runCommand('npm', ['test'], 'Testes Unitários Vitest (ng test app)');
      if (!ok) failedChecks.push('Testes Unitários (ng test app)');
    }

    // 4. Testes do patch-env se modificado
    if (hasPatchEnvChanges) {
      const ok = runCommand('npm', ['run', 'test:patch-env'], 'Testes de Patch-Env (vitest)');
      if (!ok) failedChecks.push('Testes de Patch-Env');
    }

    // 5. Testes e build de tools se modificado
    if (hasToolsChanges) {
      const ok = runCommand('npm', ['run', 'test:tools'], 'Testes de Schematics/Tools');
      if (!ok) failedChecks.push('Testes de Tools');
    }

    // 6. Build da Library (ng-packagr)
    if (hasLibChanges) {
      const ok = runCommand('npm', ['run', 'build:lib'], 'Build da Library (@decaf-ts/for-angular)');
      if (!ok) failedChecks.push('Build da Library');
    }

    // Se houve falhas, pergunta se deseja prosseguir
    if (failedChecks.length > 0) {
      const proceed = await askProceedAnyway(failedChecks);
      if (!proceed) {
        error('Push abortado pelo usuário devido a falhas na validação.', 'pre-push');
        process.exit(1);
      }
      warn('Prosseguindo com o push por decisão do usuário apesar das falhas.', 'pre-push');
    } else {
      success('Todas as validações do push foram concluídas com sucesso!', 'pre-push');
    }
  } else {
    info('Nenhum arquivo relevante modificado no intervalo do push.', 'pre-push');
  }

  // ==========================================
  // SINCRONIZAÇÃO DE ÍNDICES E GRAFOS
  // ==========================================
  const hasCodegraph = execQuiet('which codegraph');
  if (hasCodegraph && fs.existsSync('.codegraph')) {
    info('Atualizando índice do CodeGraph (codegraph sync)...', 'pre-push');
    try {
      execInherit('codegraph sync');
    } catch (e) {
      warn(`Falha ao sincronizar CodeGraph: ${e.message}`, 'pre-push');
    }
  }

  const hasGraphify = execQuiet('which graphify');
  if (hasGraphify && fs.existsSync('graphify-out')) {
    info('Atualizando grafo de conhecimento do Graphify (graphify update .)...', 'pre-push');
    try {
      execInherit('graphify update .');
    } catch (e) {
      warn(`Falha ao atualizar Graphify: ${e.message}`, 'pre-push');
    }
  }

  success('Pré-validações concluídas com sucesso. Continuando push...', 'pre-push');
}

main().catch((err) => {
  error(`Erro no hook pre-push: ${err.message}`, 'pre-push');
  process.exit(1);
});
```

---

## 6. Como Ativar os Hooks no Git (Opcional)

Para configurar o Git local para usar estes hooks sem mexer em `.git/hooks`:
```bash
git config core.hooksPath .githooks
```
*(Nota: Conforme as diretrizes de escopo, esta configuração NÃO foi executada automaticamente).*

---

## 7. Questões Abertas para o Usuário

1. **Prettier no Pre-commit**: Deseja adicionar verificação de formatação rápida (`npx prettier --check` apenas nos arquivos staged) no `pre-commit` ou prefere manter o `pre-commit` apenas limpando artefatos e cache?
2. **Granularidade do Pre-push**: A validação condicional proposta (Typecheck + Lint da lib + Testes do app + Build da lib se `src/lib` for alterada) atende o tempo de resposta desejado para o `git push`, ou prefere que o `pre-push` execute sempre o comando completo `npm run test:all`?
3. **Sincronização de Índices**: A execução automática de `codegraph sync` e `graphify update .` no `pre-push` deve ser mantida ou preferida sob demanda manual?
4. **Aplicação das Mudanças**: Deseja que apliquemos as substituições propostas diretamente nos arquivos `.githooks/pre-commit.mjs` e `.githooks/pre-push.mjs`?
