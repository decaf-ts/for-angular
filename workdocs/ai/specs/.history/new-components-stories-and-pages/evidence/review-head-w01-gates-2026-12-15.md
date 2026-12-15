# Review evidence — Wave 1 reviewer at commit 03bc25d1 (2026-12-15)

Reviewer gates re-run at the head under review (working tree also carries uncommitted
files from parallel Waves 4/5/6 implementers; Wave 1 files verified untouched:
`git diff 03bc25d1 -- src/stories/agent/ src/lib/i18n/` is empty).

## Gate 1 — scoped specs (ONE call, package script)

```
npm run test:fast -- --include='stories/agent/**/*.stories.spec.ts' --include='lib/i18n/**/*.spec.ts'
Test Files  51 passed (51)
     Tests  174 passed (174)
```

JUnit report confirms the six Wave 1 companion specs and the i18n spec ran:
`stories/agent/chat-reference-text.stories.spec.ts`, `stories/agent/chat-skill-row.stories.spec.ts`,
`stories/agent/dsw-composer-shell.stories.spec.ts`, `stories/agent/dsw-session-header.stories.spec.ts`,
`stories/agent/dsw-settings-drawer.stories.spec.ts`, `stories/agent/dsw-sidebar.stories.spec.ts`,
`src/lib/i18n/Loader.spec.ts`.

## Gate 2 — app typecheck

```
./node_modules/.bin/tsc -p tsconfig.app.json --noEmit  → exit 0 (TSC-APP OK)
```

## Gate 3 — spec typecheck

```
./node_modules/.bin/tsc -p tsconfig.spec.json --noEmit  → exit 2
```

All 7 TS2351 errors are in files that do NOT belong to this commit and are untracked
(`git status --porcelain` shows `?? src/stories/harness-ui/harness-board-page.stories.ts`,
`harness-graph-canvas.stories.ts`, `harness-project-settings.stories.ts`,
`harness-projects-page.stories.ts`, `harness-run-graph-mini.stories.ts`,
`harness-scoped-credentials.stories.ts` and companions — parallel Wave 6 implementer
half-done files). No Wave 1 file appears in the error list. Per the wave-1 reviewer
brief: failing only because of other implementers' half-done files is rerun later and
does not block this review.

## Gate 4 — lint

```
rtk proxy npm run lint  → 0 errors, 2 pre-existing warnings in
src/gen-ui/components/genui-node/genui-node.component.ts (110:23, 111:5),
tracked by workdocs/ai/artifacts/TICKET-15-12-2026-06-genui-node-component-lint-warnings-no-ex.md
```

## Gate 5 — Storybook build + index entries

```
npm run storybook:build  → "Storybook build completed successfully"
```

`dist/storybook/for-angular/index.json` — one entry set per new story file:

| Title | Stories |
| --- | --- |
| Components/Agent/Chat Reference Text | Default, Reference chips, Plain text, Long content, Empty, Dark mode |
| Components/Agent/Chat Skill Row | Default, Statuses, Expanded, Error, No output, Long content, Dark mode |
| Components/Agent/DSW Composer Shell | Default, Running, Disabled, Permissions, Permissions active, Notice, Notice key, Composed content, Long content, Dark mode |
| Components/Agent/DSW Session Header | Default, Statuses, Without status, Without menu, i18n keys, Fallback title, Composed content, Long content, Dark mode |
| Components/Agent/DSW Settings Drawer | Default, Drawer variant, Panel variant, Empty, Closed, Projected content, Custom labels, Dark mode |
| Components/Agent/DSW Sidebar | Default, Collapsed, Not collapsible, New session disabled, Plugin states, No plugins, Hidden plugin status, Fallback title, Long content, Composed content, Dark mode |

## i18n keys analysis (commit point 1)

- 29 new leaf keys under `agent.chat.skill.*` (6), `agent.dsw.composer.*` (2),
  `agent.dsw.session.*` (6), `agent.dsw.settings.*` (6), `agent.dsw.sidebar.*` (10).
- All 29 absent at base `b35cdfe9` (script compared flattened key sets: "already at base: []",
  "missing in pt: []", "dup check en: none"). en/pt in sync, no duplicates.
- Every key family is referenced by a Wave 1 component template or story args
  (`grep translateFallback` over the six component templates shows the
  `agent.chat.skill.title/instructions/state.*`, `agent.dsw.composer.permissions/notice`,
  `agent.dsw.session.menu/status.*`, `agent.dsw.settings.title/empty/close/fields.*`,
  `agent.dsw.sidebar.title/sessions/plugins/collapse/expand/newSession/plugin.*` usages).
  `agent.dsw.session.title` and `agent.dsw.composer.notice` are exercised by the
  `I18n keys` / `Notice key` stories.
- Only `agent.chat.skill.state.stopped` never resolves today: `resolveSkillState`
  (src/agent/components/chat-skill-row/skill-row.model.ts:111) maps no
  `AgentChatToolPartStatus` value to `'stopped'` — the key is defensive for the
  documented `SkillRowView.state` union member.

## Coverage check (commit point 2)

No state/input/output named in the plan's Wave 1 table lacks a story or
companion-spec assertion. Full mapping in the review report. The two
`chat-message` clauses ("renders no user reference text", "tool part is not skill")
describe the pre-existing `src/stories/agent/chat-message.stories.ts` —
`grep -n "reference-text\|skill-row\|skill"` over that file returns nothing,
consistent with the plan's wording; the file was not touched by this commit.
