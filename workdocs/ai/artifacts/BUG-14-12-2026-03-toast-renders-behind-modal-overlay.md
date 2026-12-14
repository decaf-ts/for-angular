---
author: claude/glm-5.3-flash
date: 2026-12-14
---

# BUG-14-12-2026-03 - toast renders behind the modal overlay

## Context

Found on 2026-12-14 by the owner of a consumer application, in the real browser, while testing a modal flow: a toast raised while a modal is open appears BEHIND the modal overlay — the element is in the DOM but visually hidden by Ionic's overlay backdrop/z-index stacking, so the user never sees the feedback.

## Symptom and evidence

The `ngx-decaf-toast` element exists in the DOM (created via `getNgxToast().create(...)`, `src/lib/utils/NgxToast.ts`) but renders underneath the `ion-modal` overlay.

Outside modal contexts the same pipeline renders visibly. This reconciles an earlier consumer-side report that toasts "never render": they render, but are occluded whenever a modal overlay is up.

## Suspected cause (starting point)

Stacking order/z-index between the library's toast host and Ionic overlays (`ion-modal` backdrop). Check how `getNgxToast`/`DcfToastComponent` (`src/lib/utils/NgxToast.ts`, `src/lib/components/toast/toast.component.ts`) attaches to the DOM (element placement relative to the ion-app overlay container, CSS `z-index`, or Ionic's `present` order).

## Suggested fix

- Present toasts through Ionic's overlay controller with a top-most z-index / append to the right overlay container so toasts always stack above modals, or
- expose a `zIndex`/container option on `getNgxToast().create()`.

## Blocked by its absence

Every modal flow of a consuming app that shows success/error feedback via toasts gives users no visible feedback from inside modals.

**The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.**
