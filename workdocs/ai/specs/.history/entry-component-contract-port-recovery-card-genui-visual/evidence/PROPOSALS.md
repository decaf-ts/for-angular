# Theme shape proposals — `GenuiVisualComponent` port

One open shape decision: how `GenuiVisualComponent` expresses its theme after the port. Binding
constraints from `plan.md`: AC14 names the exact published hooks and puts them in `theme.ts`
(plan.md:233-239); AC15 requires every colour to resolve through the entry token chain and adds the
component to the palette spec (plan.md:240-245); the kept-hooks assumption (plan.md:307, 309) and the
Out of scope row forbidding a rename (plan.md:294) are both binding. Constraints from the skills:
`theme.ts` shape (component SKILL.md:77), Tailwind-only class strings (component SKILL.md:82),
template/style separation (component SKILL.md:51), `dcf-` selector prefix (styling SKILL.md:25).

## Proposal 1 — Minimal and local

**Shape.** `theme.ts` holds `IGenuiVisualTheme` with five string slots and `genuiVisualTheme`
(`as const satisfies`) whose values are the published hooks byte for byte: `genui-visual`,
`genui-visual__title`, `genui-visual__frame`, `genui-visual__error`, `genui-visual__invalid`. The
component exposes `protected readonly theme` and an `elementClass` computed joining the root slot with
`className`. The template (moved from `genui-visual.component.ts:77-100`) binds the slots. The `.scss`
takes the inline block at `genui-visual.component.ts:101-128` verbatim and starts with
`@use "../genui-palette";` + `@include genui-palette.dark-palette;`, the exact shape of
`genui-block.component.scss:1-3`. The `#b42318` fallback (`genui-visual.component.ts:126`) becomes a
palette-token fallback in the existing chain; the dark mixin's 12 tokens (`genui-palette.spec.ts:20-33`)
carry no danger entry, so the exact token is resolved against the repo palette during S2.

**Changes.** New `theme.ts`, `.html`, `.scss`; component class gains `IDecafComponent` members,
`@Dynamic()` and the dark-palette effect; folder move plus the three import updates (plan.md:211-219);
one row added to the palette component table (`genui-palette.spec.ts:35-44`); one theme-contract test.
No consumer or test class query changes.

**Preserves.** The published hook set, queried verbatim at `genui-visual-wiring.spec.ts:72,76,84,85,94,108`
and `genui-visual.component.spec.ts:90,100,106,116,137,207`; the sandbox/bridge behavior; every colour
rule.

**Cost.** Lowest: a stylesheet move plus a small theme module; palette spec gains one parameterized
test (10 → 11).

**Test risk.** Low. The only new failure surface is the `#b42318` token replacement and the palette row.
23 component tests, 4 wiring tests and the 10 existing palette tests stay unedited; 3 story tests stay
green because play functions query unchanged hooks.

**Satisfies.** POLICY: yes — no screenshots, OnPush untouched (the component has none, plan.md:293,
POLICY.md:40), palette-only through the token chain, no relative `src/lib` imports. Component skill:
yes — `theme.ts` per component, README, `@Dynamic()`, `IDecafComponent`; one deliberate deviation:
class strings are stable hooks, not Tailwind utilities (component SKILL.md:82), overridden by binding
AC14 and the entry's token-SCSS vocabulary (plan.md:307). Palette contract spec: yes — the compiled
stylesheet defines all 12 dark tokens under `.dcf-palette-dark` (`genui-palette.spec.ts:56-63`).

## Proposal 2 — At the boundary

**Shape.** `theme.ts` holds Tailwind utility strings per slot, the harness-ui convention
(`harness-session-activities/theme.ts:57-88`); the class hooks are renamed `dcf-genui-visual*`
(styling SKILL.md:25); the component `.scss` is reduced to a host rule.

**Changes.** Every query moves: six class assertions in `genui-visual.component.spec.ts:90,100,106,116,137,207`,
five in `genui-visual-wiring.spec.ts:72,76,84,85,94,108`, plus the story play functions that query the
hooks (plan.md:294, 309); the published selector contract breaks; README documents the new hooks.

**Preserves.** The harness-ui class convention and the `dcf-` prefix rule; component behavior.

**Cost.** Highest churn for zero behavior change: rewriting 11 spec queries, story play functions and
the public hook contract.

**Test risk.** High. 23 component tests: six class queries fail until rewritten. 4 wiring tests: five
queries fail. Palette spec: a host-only `.scss` compiles no `.dcf-palette-dark` rule, so the new
component-table row fails `genui-palette.spec.ts:56-63` unless the mixin stays, contradicting "reduced
to a host rule". 3 story tests depend on the renamed hooks.

**Satisfies.** POLICY: no screenshots, OnPush untouched, Tailwind palette utilities are palette-only,
no `src/lib` imports — but it violates binding AC14 (plan.md:233-239) and the Out of scope rename ban
(plan.md:294), so the plan itself fails. Component skill: conforms to the Tailwind class-string shape
and `dcf-` prefix. Palette contract spec: no, per the host-only stylesheet above.

## Proposal 3 — Structural

**Shape.** Split colour into `theme.ts` token strings (CSS custom-property names) consumed by the
`.scss`; class names stay in the template. Variant judged more structural: `theme.ts` keeps the five
hooks plus a `tokens` record that the `.scss` reads.

**Changes.** The theme interface grows beyond AC14's five slots; the `.scss` must obtain the token
names somehow; the README and theme-contract test cover the token record.

**Preserves.** The published hooks and the palette mixin output.

**Cost.** Highest design cost and duplicated vocabulary: the tokens already live in
`_genui-palette.scss:14-34`. SCSS cannot import a TS constant, so "consumed by the `.scss`" has no
mechanism.

**Test risk.** Medium. Existing 23 and 4 tests unchanged; the palette spec passes only because the
`.scss` still owns and defines the tokens, which makes the `theme.ts` token strings dead constants
that the theme-contract test can only assert by type, never through rendered CSS.

**Satisfies.** POLICY: wording-wise yes (no screenshots, OnPush untouched, palette tokens, no `src/lib`
imports). Component skill: no — `theme.ts` must hold class strings per slot (component SKILL.md:77),
and consuming TS token values requires template style bindings the skill forbids (component SKILL.md:51).
Palette contract spec: yes only because the `.scss` keeps the mixin, independent of the proposed split.

## Recommendation

**Proposal 1** (minimal and local). The deciding property: it is the only shape that simultaneously
keeps the AC14 published hooks (plan.md:233-239), satisfies AC15's compiled token chain and the palette
contract spec, which asserts the 12 tokens inside the compiled stylesheet
(`genui-palette.spec.ts:56-63`), and leaves the 23 component, 4 wiring and 10 existing palette tests
unedited.

**Rejected — Proposal 2:** disqualified by the binding published-hook contract (AC14, plan.md:233-239;
Out of scope, plan.md:294) and by a host-only stylesheet compiling no `.dcf-palette-dark` rule, which
fails the palette contract (`genui-palette.spec.ts:56-63`).

**Rejected — Proposal 3:** disqualified because SCSS cannot consume TS token constants without
forbidden template style bindings (component SKILL.md:51) and the skill's `theme.ts` shape holds class
strings only (component SKILL.md:77); the token split would be duplicated dead constants next to
`_genui-palette.scss`.
