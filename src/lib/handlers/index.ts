/**
 * @module lib/handlers
 * @description Event and transaction handler classes for Decaf components.
 * @summary Barrel for the library's handler family: the base Angular event handler
 * ({@link NgxEventHandler}) and the default persistence pipeline ({@link NgxTransactionHandler}).
 * Applications extend these to customize submit/event behavior and hand instances to the
 * directives through their `handler`/`transactionHandler` props.
 */
export * from './NgxEventHandler';
export * from './NgxTransactionHandler';
