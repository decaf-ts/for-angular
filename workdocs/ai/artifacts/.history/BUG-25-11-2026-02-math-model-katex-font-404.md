---
author: claude/sonnet-5.5
session: aeb54831-cdc3-49aa-992a-d1d80061a86f
date: 2026-11-25
resolved_by: "claude/sonnet-5.5"
resolved_session: "aeb54831-cdc3-49aa-992a-d1d80061a86f"
resolved_at: "2026-11-25"
resolution: "fixed"
resolution_note: "MathLive fonts loaded as static CSS; dev server verified with 0 console errors"
---

# Math model route: KaTeX font files return 404

Found during a browser probe while verifying the cron selector model route.

- Symptom: visiting `/models/math-model` logged console 404 errors for KaTeX font files (21 console errors in that probe).
- Reproduce: open the route in the dev server and read the console.
- Cause (hypothesis, not verified): the KaTeX fonts are not copied as app assets. A text search found no KaTeX css or font entry in `angular.json` or `src`. Start there.

**The agent that resolves this MUST move this file to `<bugs-history-dir>` in the same change that completes it.**
