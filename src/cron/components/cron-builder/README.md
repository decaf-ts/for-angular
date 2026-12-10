# DcfCronBuilderComponent (`ngx-decaf-cron-builder`)

Standalone cron expression editor with quick presets and raw field controls. `cron` seeds the
initial expression, `describeCron` controls natural-language output, and `changeEvent` emits each
edited expression. `value` is the writable expression model. The locale-aware `cronstrue/i18n`
module loads only when the builder needs a description; accumulated chips show their raw expression
until that load finishes.

The `handlers` and `events` writable models are callback registries for Decaf model rendering.
The rendering engine writes resolved callbacks there before invoking `@uionrender`; ordinary
consumers do not need to set them. This keeps direct use unchanged while allowing a model route to
subscribe to `changeEvent` from its render hook.

Specs: `cron-builder.component.spec.ts` covers the registry contract, editor behavior and locale
changes. `cron-builder.lazy.spec.ts` covers deferred loading, stale-result rejection, import retry
and accumulated-chip updates.
