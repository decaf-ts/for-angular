/**
 * @module lib/engine
 * @description Angular rendering engine for Decaf applications.
 * @summary The engine module provides core functionality for rendering Angular components
 * in Decaf applications. It includes decorators, rendering engines, db adapter providers and
 * repository resolution helpers that enable dynamic component creation, property mapping and
 * component lifecycle management. Key exports include {@link NgxRenderingEngine},
 * {@link getModelAndRepository} and the `provideDecaf*` provider factories.
 */
export * from '../shared/dynamic-components';
export * from '../shared/providers';
export * from '../shared/SessionRamAdapter';
export { RamAdapter, RamFlavour } from '@decaf-ts/core/ram';
export * from '../shared/ValidatorFactory';
export * from './decorators';
export * from './helpers';
export * from './interfaces';
export * from './NgxRenderingEngine';
export * from './routes';
export * from './types';
export * from './uidecorators';

