---
name: decaf-code-smells
description: Catalog of recurring code smells in this repository and the preferred fix for each, starting with hand-rolled card surfaces that should use ngx-decaf-card. Use when reviewing or writing templates and theme.ts files (kanban, scrum, pages, any component), when a diff adds a bordered/rounded/background box by hand, or when the user says "code smell", "smell", "estilo de card", "reaproveita nosso componente". Do NOT use for component structure and theme.ts layout (use decaf-angular-component) or for general Tailwind and dark-mode rules (use decaf-angular-styling).
---

# decaf-code-smells

A smell is a pattern that works but costs us later. Each entry has a **signal** (how to spot it), the
**fix** (what we prefer) and a **reference** with the worked example from this repository. Check this
list before adding a new class string or a wrapper element, and again when reviewing a diff.

This skill only lists smells. How to build a component lives in `decaf-angular-component`, how to
style it in `decaf-angular-styling`.

## Catalog

| ID  | Smell                                                         | Fix                                                                                              | Reference                                                         |
| --- | ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------- |
| S1  | Hand-rolled card surface (border + radius + background by hand) | Wrap the content in `ngx-decaf-card`; change the surface through the card inputs or `className` | [`references/card-surfaces.md`](./references/card-surfaces.md)    |
| S2  | Double space inside a `theme.ts` class string                 | Single-space every slot; the contract spec splits on spaces and an empty token never matches (L-048) | [`references/card-surfaces.md`](./references/card-surfaces.md#s2) |
| S3  | Literal bound with brackets: `[size]="sm"`                    | A literal is `size="small"`; brackets read a component property named `sm`, which is `undefined` | [`references/card-surfaces.md`](./references/card-surfaces.md#s3) |
| S4  | Theme property named `<x>Theme` (`mathInputTheme`, `inputFieldTheme`) instead of `theme` | The property is the public input `readonly theme = input<Partial<I<X>Theme>>()` plus the protected `resolvedTheme` computed; only the exported const keeps `<x>Theme` | [`references/card-surfaces.md`](./references/card-surfaces.md#s4) |

## How to use

1. Review the touched `.html` and `theme.ts` against the signals above.
2. For S1 prefer our component over a new style. Do not invent a card style; if the card cannot express
   what is needed, say so and propose changing the card, not a local copy.
3. Fix the smell in the file you are already editing; a smell found elsewhere becomes a ticket or a
   line to the owner, not an unrequested rewrite.
4. Add a new smell only after it was seen and agreed, with the signal, the fix and a worked example
   taken from a real file. Keep the table one row per smell and put the detail in `references/`.
