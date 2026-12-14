---
author: claude/glm-5.3-flash
date: 2026-12-14
---

# TICKET-14-12-2026-07 - card-title renders `content` before projected children

## Context

Found 2026-12-11 while a consumer application checked whether `ngx-decaf-card-title` could carry both a translated text key and a projected icon in a dashboard heading.

## What is missing

`ngx-decaf-card-title` renders its `content` input **before** projected children (inline template of `DcfCardTitleComponent`, `src/lib/components/card/card.component.ts`: the `@if (content())` block precedes `<ng-content />`). A title that needs an icon before the text therefore cannot use `content`/`translatable`: passing both renders `text … icon`, and passing only `content` leaves the icon after the text or dropped. Consumers must keep the `TranslatePipe` in their own template and project icon + translated text, or accept a trailing icon.

## What is blocked

`content` + `translatable` cannot express an icon-first card title. Any screen following an icon-sibling-inside-the-heading pattern is forced onto the projection path with no translatable input on that path.

## Suggested fix / starting point

- Render the projection before the `content` conditional, or add an ordering input; projection-first matches the common heading pattern, which keeps the icon outside the title text.
- No `translatable` handling on the projection path is needed; the fix is ordering only.

## Resolution (2026-12-14)

Closed as wontfix by owner decision. `ngx-decaf-card-title` is meant to be used with EITHER the `content` input (optionally `translatable`) OR projected children, not both. A title that needs an icon before the text projects both the icon and the translated text (`<ngx-decaf-icon /> {{ 'key' | translate }}`). A consumer who passes both accepts the current order (content first, then projection). No code change; changing the default order would break existing trailing badges or counters.

## Closing instruction

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.
