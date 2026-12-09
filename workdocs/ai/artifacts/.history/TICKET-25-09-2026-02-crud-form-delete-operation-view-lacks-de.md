---
generated_at: 2026-09-25T00:00:00Z
goal: "crud-form DELETE operation view lacks a delete action"
---

# TICKET-25-09-2026-02 — crud-form DELETE operation view lacks a delete action

## What was being done

On 2026-09-25, while rebuilding the Pages/Model Storybook stories (list + create/read/update/delete views) in `src/stories/model.page.stories.ts` and checking each CRUD view live against the seeded CategoryModel.

## What is missing

The `ngx-decaf-crud-form` component renders NO delete action when `operation` is DELETE. In DELETE mode the template takes the read-only branch (`src/lib/components/crud-form/crud-form.component.html` — the `@else` branch renders the children layout plus only a back button; there is no submit/delete control). Consequence: `DcfModelDirective`'s DELETE submit pipeline (repository transaction hooks) is unreachable from the form view — deletion can only be triggered from the list-item trash action (`ngx-decaf-list` items), not from the delete view itself.

## What currently stands in its place

The list-item inline/popover delete actions perform `repository.delete` and refresh the list; the form-level DELETE view is effectively a read-only visualization.

## What is blocked by its absence

A form-driven delete flow (open record in DELETE mode → confirm → repository delete → navigate back), which upstream `NgxModelPageDirective`/form pipelines support.

## Suggested starting point

Extend the read-only branch of `src/lib/components/crud-form/crud-form.component.html` to render a danger delete button when `operation() === 'delete'`, wired to the existing submit pipeline (confirm modal first — see `presentModalConfirm` usage in fieldset), then cover it in the crud-form spec + a ModelPage delete-story interaction test. Verify the intended upstream behavior in the reference repo before implementing.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.
