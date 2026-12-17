import { copyFile, writeFile } from 'node:fs/promises';
import { readConsumerEntry } from './tailwind-consumer-entry.mjs';

const themeSource = 'src/tailwind.theme.css';
const themeAsset = 'src/assets/tailwind.theme.css';
const consumerEntry = 'src/assets/tailwind.consumer.css';

// Transform first so a broken transform throws before any asset is touched.
const consumerCss = await readConsumerEntry();

await copyFile(themeSource, themeAsset);
await writeFile(consumerEntry, consumerCss);
