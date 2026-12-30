/**
 * @module lib/components/form-elements/folder-input/paths
 * @description Folder path helpers for the folder input, whatever the system of the server:
 * `/home/ana`, `C:\Users\Ana` and `\\server\share\docs`.
 * @summary A path tells its own kind (POSIX, drive or UNC), so the helpers work on the string
 * alone. Nothing here decides whether a folder exists or is allowed: the server does.
 */

/**
 * @description One clickable step of a folder path
 * @property {string} label - Text shown for the step.
 * @property {string} path - Absolute path the step points at.
 * @interface FolderStep
 * @memberOf module:lib/components/form-elements/folder-input/paths
 */
export interface FolderStep {
  /** Text shown for the step: the root, or the folder name. */
  readonly label: string;
  /** Absolute path the step points at. */
  readonly path: string;
}

/**
 * @description Root of an absolute path, with its separator at the end
 * @param {string} path - Path given by the server or typed by the user.
 * @return {string} `/`, `C:\` or `\\server\share\`; `""` when the path is not absolute.
 * @function folderRoot
 * @memberOf module:lib/components/form-elements/folder-input/paths
 */
export function folderRoot(path: string): string {
  const share = /^\\\\([^\\/]+)[\\/]([^\\/]+)/.exec(path);
  if (share) return `\\\\${share[1]}\\${share[2]}\\`;
  const drive = /^[A-Za-z]:(?=[\\/]|$)/.exec(path);
  if (drive) return `${drive[0]}\\`;
  return path.startsWith('/') ? '/' : '';
}

/** Whether a root uses the Windows separator. */
function isWindowsRoot(root: string): boolean {
  return root.endsWith('\\');
}

/** Separator that belongs to the root of the path. */
function separatorOf(root: string): string {
  return isWindowsRoot(root) ? '\\' : '/';
}

/** Names between the root and the folder; only a Windows path is also split at `\`. */
function folderParts(path: string): string[] {
  const root = folderRoot(path);
  return path
    .slice(root.length)
    .split(isWindowsRoot(root) ? /[\\/]+/ : '/')
    .filter(Boolean);
}

function joinFolder(root: string, parts: readonly string[]): string {
  return `${root}${parts.join(separatorOf(root))}`;
}

/**
 * @description Separator used by the path
 * @param {string} path - Absolute or relative path.
 * @return {string} `\` for a drive or UNC path, `/` for every other path.
 * @function folderSeparator
 * @memberOf module:lib/components/form-elements/folder-input/paths
 */
export function folderSeparator(path: string): string {
  return separatorOf(folderRoot(path));
}

/**
 * @description Canonical form of a path: separators of its kind, without a trailing separator
 * (except at a root) and without repeated separators
 * @param {string} path - Path given by the server or typed by the user.
 * @return {string} The canonical path; `""` stays empty and a relative path keeps its segments.
 * @function normalizeFolderPath
 * @memberOf module:lib/components/form-elements/folder-input/paths
 */
export function normalizeFolderPath(path: string): string {
  if (!path) return '';
  const root = folderRoot(path);
  if (!root) {
    const relative = path.replace(/^\/+|\/+$/g, '').replace(/\/{2,}/g, '/');
    return relative;
  }
  return joinFolder(root, folderParts(path));
}

/**
 * @description Whether nothing is above the folder
 * @param {string} path - Absolute path, or `""` before the first answer.
 * @return {boolean} `true` for `/`, a drive, a network share and an empty path.
 * @function isRootFolder
 * @memberOf module:lib/components/form-elements/folder-input/paths
 */
export function isRootFolder(path: string): boolean {
  return folderParts(path).length === 0;
}

/**
 * @description Path of a folder inside another
 * @param {string} parent - Absolute path of the folder that holds it.
 * @param {string} name - Name of the child folder.
 * @return {string} The path of the child, with the separator of the parent.
 * @function childFolder
 * @memberOf module:lib/components/form-elements/folder-input/paths
 */
export function childFolder(parent: string, name: string): string {
  const root = folderRoot(parent);
  const base = normalizeFolderPath(parent);
  if (!base) return name;
  return `${base.endsWith(separatorOf(root)) ? base : `${base}${separatorOf(root)}`}${name}`;
}

/**
 * @description Folder that holds another
 * @param {string} path - Absolute path.
 * @return {string | null} The path of the parent; `null` at a root and for a path that is not
 * absolute.
 * @function parentFolder
 * @memberOf module:lib/components/form-elements/folder-input/paths
 */
export function parentFolder(path: string): string | null {
  const root = folderRoot(path);
  const parts = folderParts(path);
  return root && parts.length ? joinFolder(root, parts.slice(0, -1)) : null;
}

/**
 * @description Display name of a folder
 * @param {string} path - Absolute path.
 * @return {string} The last folder name; for a root, the root itself (`/`, `C:\`, `\\server\share\`).
 * @function folderName
 * @memberOf module:lib/components/form-elements/folder-input/paths
 */
export function folderName(path: string): string {
  if (!path) return '';
  const parts = folderParts(path);
  if (parts.length) return parts[parts.length - 1];
  const root = folderRoot(path);
  return root || path;
}

/**
 * @description The way from the root to a folder, one step per folder
 * @param {string} path - Absolute or relative path.
 * @return {FolderStep[]} The steps, the folder itself last; empty for an empty path.
 * @function folderSteps
 * @memberOf module:lib/components/form-elements/folder-input/paths
 */
export function folderSteps(path: string): FolderStep[] {
  if (!path) return [];
  const root = folderRoot(path);
  const parts = folderParts(path);
  if (!root) {
    const steps: FolderStep[] = [];
    for (const name of parts) {
      const previous = steps.length ? steps[steps.length - 1].path : '';
      steps.push({ label: name, path: previous ? `${previous}/${name}` : name });
    }
    return steps;
  }
  const steps: FolderStep[] = [{ label: root, path: root }];
  let current = root;
  for (const name of parts) {
    current = childFolder(current, name);
    steps.push({ label: name, path: current });
  }
  return steps;
}

/** Comparable form of a path: Windows paths compare without case, POSIX paths with it. */
function comparable(path: string): string {
  const normalized = normalizeFolderPath(path);
  return normalized && isWindowsRoot(folderRoot(normalized)) ? normalized.toLowerCase() : normalized;
}

/**
 * @description Whether a folder is another folder or lives inside it
 * @param {string} path - Path being tested.
 * @param {string} root - Path expected to hold it.
 * @return {boolean} `true` when both paths are valid and `path` equals `root` or is under it.
 * @function isInsideFolder
 * @memberOf module:lib/components/form-elements/folder-input/paths
 */
export function isInsideFolder(path: string, root: string): boolean {
  const target = comparable(path);
  const base = comparable(root);
  if (!target || !base) return false;
  if (target === base) return true;
  const separator = separatorOf(folderRoot(base));
  return target.startsWith(base.endsWith(separator) ? base : `${base}${separator}`);
}
