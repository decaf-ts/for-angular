import { Command } from '@decaf-ts/cli';
import { spawnSync } from 'child_process';
import { packageName } from '../schemas/util/package-name';
import { GENERATE_TYPES } from './constants';
import { generateIconSprite, SPRITE_FILE_NAME } from './icons';
import type { IIconsOptions } from './icons';
import type { IGenerateOptions } from './interfaces';

/**
 * The `decaf` binary registers a module under the name of this function and loads the default export, so this is the
 * one default export of the package.
 * `generate` is built with `.command()` on purpose: `.action` called directly on the `@decaf-ts/cli` Command never runs its callback.
 */
export default function angular(): Command {
  const root = new Command('angular').description('Angular tooling of this package');

  root
    .command('generate <type> <name>')
    .description(`Run an ng generate schematic of this package (${GENERATE_TYPES.join(', ')})`)
    .option('--project <project>', 'project to generate into')
    .option('--path <path>', 'folder to generate into')
    .option('--dry-run', 'show what would be generated without writing files')
    .action((type: string, name: string, options: IGenerateOptions, command: Command) => {
      if (!GENERATE_TYPES.includes(type)) {
        command.error(`unknown type "${type}". Use one of: ${GENERATE_TYPES.join(', ')}.`);
      }

      let ng: string;
      try {
        ng = require.resolve('@angular/cli/bin/ng.js', { paths: [process.cwd()] });
      } catch {
        command.error(`could not resolve @angular/cli from ${process.cwd()}. Run this inside an Angular workspace.`);
      }

      const args = ['generate', `${packageName()}:${type}`, name];
      if (options.project) args.push('--project', options.project);
      if (options.path) args.push('--path', options.path);
      if (options.dryRun) args.push('--dry-run');

      process.exitCode = spawnSync(process.execPath, [ng, ...args], { stdio: 'inherit' }).status ?? 1;
    });

  root
    .command('icons')
    .description(
      `Write a trimmed copy of the Tabler sprite (${SPRITE_FILE_NAME}) with only the scanned app, library and --keep icons`
    )
    .requiredOption('--scan <dirs...>', 'folders to scan for icon names')
    .option('--out <file>', `output sprite file (must be named ${SPRITE_FILE_NAME})`, `src/assets/${SPRITE_FILE_NAME}`)
    .option('--keep <file>', 'file listing icon names generated at run time')
    .action((options: IIconsOptions, command: Command) => {
      try {
        const result = generateIconSprite({
          scan: options.scan,
          out: options.out,
          ...(options.keep ? { keep: options.keep } : {}),
        });
        console.log(`${SPRITE_FILE_NAME} written to ${result.out} (${result.kept} of ${result.total} icons).`);
      } catch (e) {
        command.error(e instanceof Error ? e.message : String(e));
      }
    });

  return root;
}
