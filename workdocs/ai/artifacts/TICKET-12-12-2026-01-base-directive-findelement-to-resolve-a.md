---
author: claude-code/glm-5.3-flash
session: 0572224a-0541-473c-84c1-8483052d4402
date: 2026-12-12
---

# TICKET-12-12-2026-01 - `DcfBaseDirective` lacks a supported way to resolve a rendered component's host DOM element

1. **Context.** Found on 2026-12-12 while wiring a `@uionrender` render hook in a consumer app (LavCarpet / cleancrew): the hook handler receives the rendered component instance and needs its host DOM element. Repository: `/home/demerson/development/pdm/decaf/decaf-ts/for-angular`.

2. **What is missing and what stands in its place.** `DcfBaseDirective` (`src/lib/directives/base/`) exposes `viewComponent = viewChild('component')`, but a `viewChild` only searches the view of the class that declares the template — so it resolves only in engine-host components whose own templates declare a `#component` ref (renderer, page, shell). Leaf presentation components that inherit the directive (`ngx-decaf-card-description`, `ngx-decaf-crud-field`, `ngx-decaf-badge`, logo, etc.) never declare `#component`, so `viewComponent()` stays `undefined` forever and there is no supported way to reach the host element from the instance. What stands in its place today: consumers dig engine internals — `directive.session?.()?.componentRefs?.find((ref) => ref.instance === instance)?.location.nativeElement` (identity match) or `(ref.instance as DcfBaseDirective).name() === nodeName` (name match). Both verified working in a real browser session; both are internal plumbing repeated in app code.

3. **Suggested implementation.** Add to `DcfBaseDirective` a method `findElement(target: string | unknown): HTMLElement | undefined`:
   - `target` is a string: return the `location.nativeElement` of the first session `componentRefs` entry whose instance `name()` signal equals the string (the engine sets the node name from the model property key).
   - `target` is an object: return the `location.nativeElement` of the entry whose `instance === target`.
   - Return `undefined` when the session is empty or nothing matches (document the render-hook timing caveat: at `@uionrender` hook time the session/componentRefs may not be populated yet — callers retry or wait a tick; keep the method synchronous).
   - Unit tests in the existing contract specs: lookup by name, lookup by instance, empty-session case, non-matching target.
   - Export the method signature through the public types (`angular-lib/types` output mirrors `src`).

4. The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.
