/**
 * @module for-angular/feature-flags
 * @description Public API for the `@decaf-ts/for-angular/feature-flags` secondary entry point.
 * @summary Exposes the frontend-safe adapter contract and client bridge, Angular providers,
 * injection tokens, reactive {@link FeatureFlagsService}, the `[dcfFeatureFlag]` directive and the
 * loading component/theme used by gated templates.
 */
export * from './contract';
export * from './adapter';
export * from './tokens';
export * from './feature-flags.service';
export * from './providers';
export * from './feature-flag.directive';
export * from './components/feature-flag-loading/theme';
export * from './components/feature-flag-loading/feature-flag-loading.component';
