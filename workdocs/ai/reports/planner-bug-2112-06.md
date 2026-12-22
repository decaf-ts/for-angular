# Planner report — BUG-21-12-2026-06 (code editor shows CodeMirror focus outline)

Route: bug (open BUG-21-12-2026-06 is source). Playbook: small-fix. Cause: CodeMirror's base
theme injects `.cm-editor.cm-focused { outline: 1px dotted #212121 }` and the component stylesheet
never reset it. Decision: reset the outline under `.dcf-code-editor-host .cm-editor.cm-focused`
with a transparent forced-colors-visible outline (flagged: vs `outline: none`). Files: 3
(`src/code-editor/components/code-editor/code-editor.component.scss`,
`code-editor.component.spec.ts`, `README.md`). Score: 2/10. Commits: `f0a78681` (test),
`2d758a83` (fix). Tokens: planner not available.

STATUS: DONE
