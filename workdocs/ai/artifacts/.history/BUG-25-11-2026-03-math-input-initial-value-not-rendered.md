---
author: claude/sonnet-5.5
session: aeb54831-cdc3-49aa-992a-d1d80061a86f
date: 2026-11-25
resolved_by: "claude-code/claude-sonnet-5-5"
resolved_session: "74127b4e-e42c-4afa-a9bc-3cb1f5c4f2c3"
resolved_at: "2026-11-26"
resolution: "duplicate"
resolution_note: "duplicate of BUG-26-11-2026-04; fixed by the forced initial sync"
---

# Math input shows placeholder on load although its value is set

Found while verifying the KaTeX font fix (BUG-25-11-2026-02) in the browser, 2026-11-25.

- Symptom: on `/models/math-model` and `/features/math`, right after load, the math field shows the placeholder. The `math-field` element's value is already `\frac{1}{2} x^{2} + 3` (checked on the model route), and the page shows that same LaTeX beside it. Clicking an example button renders the formula correctly.
- Reproduce: open `/models/math-model` in the dev server, wait for load, and compare the rendered field with the `math-field` value.
- Not verified: whether this predates the KaTeX font fix (BUG-25-11-2026-02).
- Starting point (hypothesis, not verified): in [math-input.component.ts](file:///home/demerson/development/saaskit/angular/src/math/components/math-input/math-input.component.ts), `syncValue` (line 240) returns early when `field.value === next` (line 250). If the element already holds the LaTeX value without MathLive having rendered it, the command path (`selectAll` / `insert`, lines 261-266) never runs. `ngAfterViewInit` (line 192) calls `syncValue` only after the MathLive import settles, and the effect at line 140 calls it earlier, when `field()` may still be unset. The comment at lines 257-260 says a bare `.value =` does not re-render the view in this MathLive version.
- Check first: compare the `field.value` guard with the rendered content on the first sync, and check whether the template binds `value` onto the element directly.

**The agent that resolves this MUST move this file to `<bugs-history-dir>` in the same change that completes it.**
