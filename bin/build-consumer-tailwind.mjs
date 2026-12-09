import { copyFile, readFile, writeFile } from 'node:fs/promises';

const themeSource = 'src/tailwind.theme.css';
const themeAsset = 'src/assets/tailwind.theme.css';
const libraryEntry = 'src/lib/tailwind.lib.css';
const consumerEntry = 'src/assets/tailwind.consumer.css';

const libraryCss = await readFile(libraryEntry, 'utf8');
const consumerCss = libraryCss
  .replace('@import "../tailwind.theme.css";', '@import "./tailwind.theme.css";')
  .replace('@source "./**/*.{html,ts}";', '@source "../fesm2022/**/*.mjs";');

if (consumerCss === libraryCss) {
  throw new Error(`Could not transform ${libraryEntry} into consumer entry`);
}

await copyFile(themeSource, themeAsset);
await writeFile(consumerEntry, consumerCss);
