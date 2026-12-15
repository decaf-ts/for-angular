**Base commit:** b35cdfe9f45c74974065e949de5e68099d231232

## Playbook

feature

## Throughput

- Blocking first steps: Wave 3 (story-side harness fake-API data) must land before Waves 4-7 harness page stories; Waves 10-14 wait for their host-component story waves.
- Independent workstreams: Waves 1, 2, 8 and 9 touch disjoint files and may run in parallel; Waves 4-7 may run after Wave 3 on disjoint story files. Gate runs (`npm run test:fast`, `npm run test:app`, `npm run storybook:build`) serialize because they share build output and caches.
- Shared mutable state: `src/app/AppRoutes.ts`, `src/assets/i18n/en.json` and `src/assets/i18n/pt.json` are shared by Waves 10-14, so page waves run sequentially; `src/stories/utils/harness-story-data.ts` is written only by Wave 3 and read-only afterwards; generated `dist/storybook/for-angular` and Angular/Vitest caches are shared and serialized.
- Smallest safe decomposition: one implementer and one reviewer per wave; each wave is 6-12 stories or 3-4 demo pages, fitting one review round. Only the Wave 1 prompts are written now; later-wave prompts are written when that wave starts.

## Decision

One obvious shape: the owner prompt and verified coverage report fix the ordering, artifact types and coverage obligations, so the roadmap is 14 waves (9 story/data waves, then 5 demo-page waves), with one framework-agnostic story-data helper in `src/stories/utils/harness-story-data.ts`, stories flat under `src/stories/<package>/`, and 18 demo pages under a `/harness` route group. No fix-proposal subagent was dispatched; no alternative shape was needed.

## Complexity

- Score: 7
- Justification: 14 checks over 14 waves and 0 one-way doors, covering 61 story/upgrade components plus 18 demo pages for 22 page-candidate components; each wave fits one implementer round, but the full roadmap exceeds a single 150k-token build budget and requires wave-by-wave handoff.

## Tokens

- planner: not available
