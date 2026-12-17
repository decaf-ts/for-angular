---
author: claude/neutron-1m
session: not-available
date: 2026-12-17
---

# TICKET-17-12-2026-02 — the settings story indexes the stub export as an inert story

## Where it was found

While assembling the root component checklist (`COMPONENTS-TO-CHECK.md`, lane R of the wave-4
session, commit `79c7c56`) on 2026-12-17: every story file was read to derive the Storybook story
ids from its `title` and its `export const X: Story` names.

## What is wrong

`src/stories/files/at-file-settings.stories.ts:33` also exports the helper `atFileServiceStub`:

```ts
export const atFileServiceStub = {
  getSettings: () => of(SETTINGS),
  ...
};
```

The file's `meta` (`src/stories/files/at-file-settings.stories.ts:44`) declares no
`excludeStories`, so Storybook treats every named export as a story. The real stories are
`Default`, `Workspace` and `DarkMode`; `atFileServiceStub` becomes an inert fourth entry with the id
`libraries-files-at-file-settings--at-file-service-stub` — a sidebar entry with no story content,
whose id leaks into the built index and into any consumer enumerating the file's stories. The file's
own story spec (`src/stories/files/at-file-settings.stories.spec.ts`) imports the stub by name, so
the export itself must stay.

Why it matters: it violates the story contract the `decaf-angular-storybook` skill enforces (every
named export in a `*.stories.ts` is a story), it adds a dead entry to the owner-facing Storybook
tree, and it makes mechanical id checks in checklist work (like `COMPONENTS-TO-CHECK.md`) harder to
keep exact.

Nothing blocks on its absence: the three real stories render and the story spec is green. This was
found in a documentation task and deliberately not fixed there, because the file belongs to the
`files` entry lane.

## Suggested fix

In `src/stories/files/at-file-settings.stories.ts`, add the stub to the meta's exclusion list:

```ts
const meta: Meta<AtFileSettingsComponent> = {
  title: 'Libraries/Files/At File Settings',
  component: AtFileSettingsComponent,
  excludeStories: ['atFileServiceStub'],
  ...
};
```

The same pattern already exists in the repository at
`src/stories/diagrams/graph-node-configs.stories.ts:3502` (`excludeStories: [...]`). Then confirm
the index no longer contains `libraries-files-at-file-settings--at-file-service-stub` (a
`npm run storybook:build` index or a small story-spec assertion over the module's exports), update
`COMPONENTS-TO-CHECK.md` only if its rows change, and rerun
`npm run test:fast -- --include='**/at-file-settings.stories.spec.ts'`.

Where to start: the generator output for this ticket names the file; read the settings story and the
graph story's `excludeStories` entry side by side.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same
change that completes it; in a team-mode session the orchestrator's closing commit does it, after the
reviewer approves.
