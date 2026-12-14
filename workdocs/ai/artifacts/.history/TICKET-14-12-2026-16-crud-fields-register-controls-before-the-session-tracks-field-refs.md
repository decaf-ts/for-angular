---
author: claude/sonnet-5.5
date: 2026-12-14
---

# TICKET-14-12-2026-16 - crud fields register controls before the session tracks field refs

## Context

Found 2026-12-14 while confirming gaps reported by a consumer application driving the library's forms from handlers. A handler that feeds a field through its rendered `ComponentRef` raced against the render session.

## What is missing

The two halves of a rendered field become visible at different times:

- The reactive control is registered during the prepare phase: `NgxRenderingEngine.prepareChildren` calls `NgxFormService.addControlFromProps` (`src/lib/engine/NgxRenderingEngine.ts:853`, `src/lib/services/NgxFormService/NgxFormService.ts:434`, reaching `NgxFormService.addFormControl` at `src/lib/services/NgxFormService/NgxFormService.ts:344`), so the control exists in the form group before the field component is even created.
- The field's `ComponentRef` is tracked later, when the node is materialized: `session.track(componentRef)` in `NgxRenderingEngine.materializeDefinition` (`src/lib/engine/NgxRenderingEngine.ts:973`). The session exposes refs only as the flat `componentRefs` array (`src/lib/engine/NgxRenderingEngine.ts:179`), filled progressively during the async tree walk.

So the control for a field exists in the form group before the session exposes that field's ref, and the session does not provide a lookup joining the two. A handler holding the session that feeds a field by ref must poll — a `waitForControl` with a timeout — to avoid reading `componentRefs` before the wanted ref lands, even though the control it wants to reach is already registered.

## Expected

By the time the session exposes a field's ref, the matching control is already registered and reachable — or the session offers an API that returns the ref and its control atomically (for example a per-field-name accessor returning both), instead of a bare flat array the handler must scan and poll.

## Notes

`DcfCrudFieldComponent` resolves its own control only after creation, via `this.session()?.formGroup ?? this.parentForm()` (`src/lib/components/crud-field/crud-field.component.ts:242`); the gap above concerns handlers outside the component reaching the same pair through the session.

**The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.**
