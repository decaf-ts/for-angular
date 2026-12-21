/**
 * @module for-angular/agent/i18n/agent-translate-fallback.pipe
 * @summary Re-exports {@link AgentTranslateFallbackPipe}, now owned by the
 * primary library i18n entry so importing the pipe does not pull the `/agent`
 * barrel or the `/diagrams` entry into the bundle.
 * @description Public compatibility module; the pipe lives at
 * `@decaf-ts/for-angular` (`src/lib/i18n/agent-translate-fallback.pipe.ts`).
 */
export { AgentTranslateFallbackPipe } from '@decaf-ts/for-angular';
