/**
 * Shared transform from the library Tailwind entry to the consumer entry.
 *
 * `bin/build-consumer-tailwind.mjs` writes the result to
 * `src/assets/tailwind.consumer.css`; `bin/check-lib-css.mjs` compares the
 * committed copy against it, so both derive it from this one place.
 */
import { readFile } from 'node:fs/promises';

/** Library Tailwind entry that the consumer sheet is derived from. */
export const LIBRARY_ENTRY = 'src/lib/tailwind.lib.css';

/**
 * Reads the library entry and rewrites it for consumers: the theme import
 * becomes a sibling path and the source scan targets the built `fesm2022` bundle.
 *
 * @returns {Promise<string>} the consumer entry contents.
 * @throws {Error} when the transform no longer matches the library entry.
 */
export async function readConsumerEntry() {
  const libraryCss = await readFile(LIBRARY_ENTRY, 'utf8');
  const consumerCss = libraryCss
    .replace('@import "../tailwind.theme.css";', '@import "./tailwind.theme.css";')
    .replace('@source "./**/*.{html,ts}";', '@source "../fesm2022/**/*.mjs";');

  if (consumerCss === libraryCss) {
    throw new Error(`Could not transform ${LIBRARY_ENTRY} into consumer entry`);
  }

  return consumerCss;
}
