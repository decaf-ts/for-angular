/**
 * @module app/declarations
 * @description Ambient module declarations for non-TypeScript assets imported by specs and tests.
 * @summary TS 6 bundler resolution requires declarations for side-effect asset imports such as the
 * Tailwind core stylesheet loaded by component specs.
 */
declare module '*.css';
