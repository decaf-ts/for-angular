/**
 * @module lib/utils
 * @description Utility wrappers around Ionic overlay controllers and in-app guidance.
 * @summary Provides {@link NgxSpinner} and {@link NgxToast}, thin facades over the Ionic
 * loading and toast controllers so components can raise overlays without wiring the
 * controllers themselves.
 *
 * {@link DecafFakerRepository} is deliberately NOT exported here (upstream parity): it
 * statically imports `@faker-js/faker`, and a public export would pull that import into
 * the built FESM, forcing every consumer to install faker. Tree-shaking keeps the class
 * out of the bundle while it stays internal.
 */
export * from './NgxSpinner';
export * from './NgxToast';
