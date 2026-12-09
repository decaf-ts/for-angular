/** Ionic package whose presence in `package.json` makes a workspace an Ionic project. */
export const IONIC_PACKAGE = '@ionic/angular';

/** `package.json` sections that count as listing a dependency. */
export const DEPENDENCY_SECTIONS = ['dependencies', 'devDependencies', 'peerDependencies'] as const;
