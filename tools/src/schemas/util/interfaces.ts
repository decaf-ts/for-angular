/** Name and optional explicit prefix of a resource whose selector is being built. */
export interface ISelectorOptions {
  name: string;
  prefix?: string;
}

/** What `resolveTarget` needs to know to place a resource. */
export interface ITargetRequest {
  /** Resource type, the key suffix of the project `schematics` block (`component`, `page`). */
  type: string;
  /** Resource name, optionally prefixed by folders: `some/feature/my-card`. */
  name: string;
  /** Full path from the workspace root. Used literally, nothing is stripped from it. */
  path?: string | undefined;
  project?: string | undefined;
  /** Picks one of the project names when none can be resolved. Defaults to a terminal prompt when stdin is a TTY. */
  ask?: (names: string[]) => Promise<string>;
}

/** Where a resource goes and which project owns it. */
export interface IResolvedTarget {
  project: string;
  prefix: string;
  sourceRoot: string;
  /** Folder that receives the resource folder, relative to the workspace root, no leading slash. */
  dir: string;
  /** Dasherized last segment of the requested name. */
  name: string;
}
