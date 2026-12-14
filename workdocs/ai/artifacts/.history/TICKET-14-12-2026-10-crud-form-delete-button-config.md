---
author: claude/claude-haiku-5-5
session: unknown
date: 2026-12-14
---

# TICKET-14-12-2026-10 - crud-form buttons config: delete entry and button props (expand, color, fill)

## Context

Found 2026-12-14 while closing BUG-14-12-2026-02 (crud-form now renders `buttons.submit.icon` and `buttons.clear.icon`). Owner decision: open a ticket for the delete button.

Widened on 2026-12-14 at the owner's request during the BUG-14-12-2026-02 recap: the ticket now also covers the button props `expand`, `color` and `fill` for all crud-form buttons (submit, clear, delete), not only the delete entry.

## What is missing

`ICrudFormButtons` (`src/lib/shared/interfaces.ts`) has only `submit` and `clear`. There is no `delete` entry, so a consumer cannot configure the text or icon of the delete button.

## What stands in its place

In `src/lib/components/crud-form/crud-form.component.html` (read/delete branch, around lines 151-159) the delete button is hardcoded:

- `<ngx-decaf-button color="danger" type="button" data-testid="delete-btn" (clickEvent)="handleDelete()">`
- fixed label `{{ 'common.delete' | translate }}`
- no icon

The template before merge `c116919a` reused `buttons.submit.icon` on the delete button. BUG-14-12-2026-02 deliberately did not restore that, because a submit icon on a destructive action misleads.

## Blocked by its absence

Consumers cannot brand or localize the delete action, and cannot give it an icon, without forking the template.

## Gap: button props are hardcoded

Verified facts:

- `ngx-decaf-button` has inputs `expand` (type `ButtonExpand`, default `'default'`, `src/lib/components/button/button.component.ts:71`), `color` and `fill`.
- `ICrudFormButtons` (`src/lib/shared/interfaces.ts:763-787`) exposes only `icon`, `iconSlot` and `label`/`text`.
- The crud-form template hard-codes the rest:
  - Submit: `[expand]="action() ? 'block' : 'default'"` (`src/lib/components/crud-form/crud-form.component.html:82`) and `color="primary"`.
  - Clear/back: `fill="clear"`.
  - Delete: `color="danger"`.

So a consumer cannot set `expand`, `color` or `fill` through `buttons`.

## Wanted (owner)

Add a `delete` entry to `ICrudFormButtons` (`text`, `icon`, `iconSlot`), mirroring `submit` and `clear`, and render it the same way.

Also, `submit`, `clear` and the new `delete` entry each accept optional `expand`, `color` and `fill`, typed with the types `ngx-decaf-button` already declares for those inputs.

OWNER RULE: when a prop is absent, the current value stays the default:

- submit: color `primary`, fill `solid`; expand keeps `action() ? 'block' : 'default'`; icon and label as today;
- clear: fill `clear`, color `default`;
- delete: color `danger`, fill `solid`, label `common.delete`, icon `trash`.

Value check (`src/lib/shared/types.ts:74-95`, `src/lib/components/button/theme.ts:194-195`, `:219`): `default` is a valid `ElementColor`, `solid` and `clear` are valid `ElementFill`, and `danger` is a legacy alias key in the button color map. No invalid value; nothing invented.

Note: the clear default `color` `default` differs from today's rendering. The template sets no `color` on clear, so it inherits the `ngx-decaf-button` input default `primary` (`src/lib/components/button/button.component.ts:51`). Setting `default` changes the clear button's current look. RESOLVED by the owner on 2026-12-14: clear keeps color `default`, so the change from primary to neutral is accepted. Owner rule: if the button does not accept `default` when this is implemented, omit `color` on clear instead.

Defaults:

- keep the current label `common.delete`;
- use the `trash` icon by default, so the delete button shows a trash icon with no config;
- icon at `start` unless `iconSlot` is `end`.

Before implementing, check the sprite name that `ngx-decaf-icon` uses for trash (Tabler naming, e.g. `ti-trash` or `tabler-trash`). Sprite ids in `src/lib/components/icon/icon.component.spec.ts` follow the `tabler-<name>` pattern.

## Suggested fix or starting point

- `src/lib/shared/interfaces.ts`: add `delete` to `ICrudFormButtons`.
- `src/lib/components/crud-form/crud-form.component.ts`: add a `deleteIcon` / `deleteIconEnd` computed, paired with the existing `submitIcon` / `clearIcon` computeds.
- `src/lib/components/crud-form/crud-form.component.html`: paired `@if` blocks on the delete button, as for submit and clear (both the read/delete branch and any other branch that renders it).
- `src/lib/components/crud-form/crud-form.component.spec.ts`: spec cases for default, custom text, custom icon, and `iconSlot` end, following the cases added in commit `05ef0db1`.
- `src/lib/components/crud-form/README.md`: document the `delete` button config.
- `theme.ts` contract: confirm whether the delete button class map is affected; if so, cover it per the `theme.ts` contract rule.

Analog: the submit/clear icon rendering added in commit `05ef0db1`.

## Acceptance criteria

- Delete entry: `buttons.delete` accepts `text`, `icon`, `iconSlot`.
- Defaults: with no `buttons` config, each of submit, clear and delete renders with the defaults in the OWNER RULE above (submit `primary`/`solid`, clear `default`/`clear`, delete `danger`/`solid`, plus their expand, label and icon). Specs prove each default is unchanged when the prop is absent.
- Overrides: when `expand`, `color` or `fill` is set, it overrides the default for that button. Specs prove each prop overrides its default, for all three buttons (submit, clear, delete).
- `src/lib/components/crud-form/README.md` documents the `delete` entry and the `expand`, `color`, `fill` props for each button.

---

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.
