/**
 * GENERATED FILE — do not edit by hand.
 * Produced by `bin/patch-env.mjs` from this template plus `envs/.env` and the
 * `envs/.env.<context>` file selected by ENV_CONTEXT (`npm run patch-env:<context>`;
 * `npm start`, `npm run build:app` and `postinstall` already run it). Edit the env
 * files instead.
 */
import { LogLevel, LoggedEnvironment } from '@decaf-ts/logging';
import { DecafEnvConfig } from '../lib/engine/types';

export const Environment = LoggedEnvironment.accumulate({
  app: 'for-angular',
  env: 'production',
  api: {
    host: 'localhost:3000',
    protocol: 'http',
  },
  level: LogLevel.debug,
} as DecafEnvConfig);

/*
 * For easier debugging in development mode, you can import the following file
 * to ignore zone related error stack frames such as `zone.run`, `zoneDelegate.invokeTask`.
 *
 * This import should be commented out in production mode because it will have a negative impact
 * on performance if an error is thrown.
 */
// import 'zone.js/plugins/zone-error';  // Included with Angular CLI.
