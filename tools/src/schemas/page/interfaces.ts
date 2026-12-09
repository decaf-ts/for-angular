/** Options of the `page` schematic. */
export interface IPageSchema {
  name: string;
  path?: string;
  project?: string;
  routePath?: string;
  skipRoute?: boolean;
}

/** The parts of a `package.json` the page schematic reads. */
export interface IPackageManifest {
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
  peerDependencies?: Record<string, string>;
}
