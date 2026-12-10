---
author: claude/sonnet-5.5
session: 46f6a4e5-bc6c-4e53-baf0-9e0d022b9ce1
date: 2026-12-10
---

# BUG-10-12-2026-01 - agent chat empty-rail action button label overflows its fixed-height pill

## Context

Found in the before/after Storybook screenshots of the upstream merge. `src/agent` is identical in this repo and in
upstream `for-angular` (only the gen-ui hooks of `chat-message` differ), so the defect exists on both sides and is fixed here first.

## Symptom

Story `components-agent-agent-chat--dark-mode` at 1280x800 (also `--default` and `--backend-unavailable`, both palettes):
the history rail empty card shows "No chats found" and a purple pill "Start new chat". The label wraps to 3 lines and the
fixed-height pill paints the first and third lines outside its top and bottom edges. The header "New chat" button is fine.

## Root cause (verified in the sources)

1. `src/agent/components/chat-history/chat-history.component.html:33-42` renders `ngx-decaf-empty-state` with
   `buttonText="component.agent.history.empty_action"`.
2. `src/lib/components/empty-state/empty-state.component.html:49-65` renders `ngx-decaf-button` with the default size and
   no class passthrough.
3. `src/lib/components/button/theme.ts:106`: size `default` is `h-10 px-4 py-2 text-sm`, a fixed 40px height.
4. `src/agent/components/agent-chat/theme.ts:25`: grid `minmax(12rem,0.28fr)` plus the card padding leaves about 100px
   for the button at 1280x800, so the label wraps and overflows the fixed box.

## Suggested fix (not applied)

Forward a button class from chat-history through empty-state (new `buttonClass` input on `DcfEmptyStateComponent`,
bound as `[className]` at `empty-state.component.html:49`) and add a chat-history theme slot such as
`emptyButton: 'w-full min-h-10 h-auto px-3'`, like the sibling rail buttons `newChat` and `loadMore`
(`src/agent/components/chat-history/theme.ts:38,51`). Changing the button size presets to `min-h-*` is the alternative but
changes the whole kit. When fixed, add a story or spec that renders the empty rail at the narrow width, then carry the files to upstream.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.
