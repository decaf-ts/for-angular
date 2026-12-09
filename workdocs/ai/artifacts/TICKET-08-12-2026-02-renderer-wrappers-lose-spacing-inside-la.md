---
author: codex/gpt-6
session: 01a255c2-0823-7811-b7c7-83056b361d2f
date: 2026-12-08
---

# Renderer wrappers lose spacing inside layouts

## Found while

While resolving the logo sizing ticket on 2026-12-08.

## Missing behavior

[layout.component.scss](file:///home/demerson/development/saaskit/angular/src/lib/components/layout/layout.component.scss#L79) applies `margin-bottom: 0 !important` to every rendered direct `div` wrapper. The existing logo ticket says consumers need a forced margin utility to space the logo within a layout grid. Since the reset is outside the logo component, any rendered component with this wrapper shape is affected. The current workaround is consumer-level `mb-8!`.

Consumers need a layout-level way for their spacing to survive without a global override. Until then, consumers cannot rely on wrapper element margins in this layout. This remains separate from the logo API task.

## Suggested starting point

Trace the actual renderer wrapper and layout grid CSS. Scope the reset to the form case it serves, or add an explicit spacing contract. Cover last-child and multiple-child rows with tests.

The agent that resolves this MUST move this file to `<bugs-history-dir>` in the same change that completes it.
