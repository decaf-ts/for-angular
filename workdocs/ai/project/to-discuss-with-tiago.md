# To discuss with Tiago

Items that need a conversation with Tiago before they can be settled. Newest first: add the new
item at the top of the table.

| Date | Item | Why it exists today | What to decide |
| --- | --- | --- | --- |
| 2026-12-17 | `gen-ui -> charts` cross-entry dependency | `gen-ui` renders chart surfaces (the `type: 'echart'` node, `GenuiEchartComponent`) through the `@decaf-ts/for-angular/charts` entry — presets, option builders and the sanitizer live there. The Apex migration keeps the edge while the Apex family stays in `charts`. Since 2026-12-17 it is an explicit allowlist row (`CROSS_ENTRY_SPECIFIERS['./gen-ui'] = ['@decaf-ts/for-angular/charts']` in `tests/package/bundle-isolation.spec.ts`), owner decision, instead of a wall violation. | Whether to move the Apex family into the root `src/lib` (which every entry may import) and keep the `charts` wrappers as re-exports, removing the cross-entry edge. Input: `workdocs/ai/analisys/apex-vs-echarts-2026-12-16.md` (the FESM consequence in §4.6, the migration shape in §4.7, risk 4 in §5). |
