---
author: claude/sonnet-5.5
date: 2026-12-14
---

# TICKET: `ngx-decaf-tab` empty focusable panel and clipped focus ring

Found 2026-12-08 while a consumer application used the tab widget as a plain view switcher.

1. Without a projected panel template, the component still renders a visible, empty `section[role="tabpanel"]` with `tabindex="0"` and vertical padding (`src/lib/components/tab/tab.component.html`, the fallback panel section). Keyboard users get an empty tab stop after the tab list, and the layout gets 32px of blank space. No consumer workaround.
2. The tab list uses `overflow-x-auto overflow-y-clip` (`src/lib/components/tab/theme.ts`, `tabList`), so the outer `focus-visible:ring-2` of a tab is cut to two side bars. Consumer apps currently patch this with an inset ring override in their own theme; that override comes out when this is fixed.

Done when: a tab widget used only as a switcher adds no empty tab stop or space, and the focus ring shows complete.

Start at the tab component template (`src/lib/components/tab/tab.component.html`) and `tabTheme.tabList` (`src/lib/components/tab/theme.ts`).

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.
