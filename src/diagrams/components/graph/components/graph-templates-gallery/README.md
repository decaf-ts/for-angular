# `ngx-decaf-graph-templates-gallery`

Dismissible templates dialog listing starter workflow templates and offering a JSON
import action. Presentational: the host owns the document store.

## Consumer API

```html
<ngx-decaf-graph-templates-gallery
  [open]="galleryOpen()"
  (templateSelectedEvent)="useTemplate($event)"
  (importRequestedEvent)="openImport()"
  (dismissedEvent)="galleryOpen.set(false)"
/>
```

Inputs: `open` (default `false`), `templates` (default `GRAPH_WORKFLOW_TEMPLATES`).
Outputs: `templateSelectedEvent` (`GraphWorkflowTemplate`), `importRequestedEvent`,
`dismissedEvent`.

## Behaviour contracts

- The dialog renders only while `open()` is true.
- Choosing a template emits it; choosing Import emits `importRequestedEvent`; the close
  button, backdrop and Escape (only while open) emit `dismissedEvent`.
- Labels resolve through `GraphTranslateService` keys under `graph.editor.templates.*`
  with English fallbacks.
- The headerbar embeds this component and applies the template to the document store.

## Gotchas (do not regress)

- The gallery never mutates the document store; the host applies the selected template.
- Focus is not moved into the dialog nor trapped, and Escape handling is a document
  listener active only while `open()` is true.

## Accessibility

The dialog is `role="dialog"` with `aria-modal="true"` and an `aria-label` from the
translated title; the backdrop is a labelled button with `tabindex="-1"`; the close
button is labelled; template actions include the template name and description in their
`aria-label`. The host must provide initial focus, focus trap and focus return.

## Spec

`graph-templates-gallery.component.spec.ts` and `graph-templates-gallery.stories.spec.ts`
beside this file.
