# WRITER REPORT — BUG-11-12-2026-05

Classification: **bug** (fix route, rule 3 of the orchestrated flow; the open artifact is the source and was not
duplicated). Source files the planned delivery touches: **1 production file at most**
(`src/lib/directives/form-field/form-field.directive.ts`), plus 2 existing spec files (1 optional app spec); at the
base commit the evidence shows **0** production files need changing.

## Cause found

The shown field error is the **first key of `formControl.errors`**, formatted by
`DcfFormFieldDirective.getErrors()` (`src/lib/directives/form-field/form-field.directive.ts:686-703`) and cached in
`errorMessage`. The error object's key order follows the validator order built by
`NgxFormService.validatorsFromProps` from `Object.keys(props)` (`src/lib/services/NgxFormService/NgxFormService.ts:775-788`,
composed at `:825-826`).

The symptom the artifact describes is produced by the **cache-first** error binding: `[error]="errorMessage || getErrors() || ''"`
stops calling `getErrors()` once a message exists, so the text freezes. A user who types a short password gets the
single `password` error (pattern message); when the value becomes empty again the control then has `required` +
`password`, but the cached pattern text stays on screen — "empty password shows the pattern message".

At the base commit every local renderer already recomputes first (`getErrors() || errorMessage`), e.g.
`src/lib/components/crud-field/crud-field.component.html:201-206` and
`src/lib/components/form-elements/password-field/password-field.component.html:97`, landed in commits `6362c39e`,
`55ccd7f0`, `157467b8` (after the artifact was written). The read-only reference
`/home/demerson/development/saaskit/angular/.../crud-field/crud-field.component.html:193-198` still uses the
cache-first order, which is the mechanism of the reported bug — it must NOT be copied back.

Live verification at the base commit (dev server on http://localhost:8110, confirmed to serve HEAD; playwright MCP
tools only, per the owner's instruction): `/login` and `/login-form` submitted empty show one `ngx-decaf-field-error`
per field with `* This field is required.`; typing `abc` shows the password pattern message; emptying it returns to
`* This field is required.` The same holds on `/features/form-elements` (wrapped and unwrapped password). **The
artifact's repro does not reproduce at the base commit.**

## Files written

- `workdocs/ai/tasks/BUG-11-12-2026-05-login-password/IMPLEMENTER-PROMPT.md`
- `workdocs/ai/tasks/BUG-11-12-2026-05-login-password/REVIEWER-PROMPT.md`
- `workdocs/ai/tasks/BUG-11-12-2026-05-login-password/REPORT.md` (base commit + `## Complexity` score 2)
- `workdocs/ai/tasks/BUG-11-12-2026-05-login-password/evidence/.gitkeep`
- `workdocs/ai/tasks/BUG-11-12-2026-05-login-password/WRITER-REPORT.md` (this file)

No source file, artifact, template, story, model or service was edited. `PERMISSION-ALLOW-CANDIDATES.md` untouched.

## Open questions for the owner

1. **Commit rule conflict.** The writer task says "no commit, no push, no remote git, no installs" in BOTH prompts,
   while `orchestrated.md` has the implementer commit per slice. I followed the task text: both prompts forbid git
   writes, and the implementer leaves its work uncommitted for the orchestrator. Confirm if the implementer should
   instead commit its slice.
2. **Repro.** The artifact's situation does not reproduce at `c2b6efe2` on `/login`, `/login-form` or
   `/features/form-elements`. If you hold another repro (another app, another route, an older build), attach it;
   otherwise the delivery is the regression pin, and the artifact can close as already resolved by the error-display
   rework. The prompts tell the implementer to fix at the root only if a proof actually fails.
3. **Parity with the reference.** The reference's cache-first binding is the bug's mechanism. The prompts keep the
   local recompute-first order; confirm no future sync should restore `errorMessage || getErrors()`.
4. A stray `ng serve --port=4300` process (2026-12-11 23:39) is running beside the repo's `npm start` on 8110. Not
   ours; both prompts tell the delegates to leave it alone and never start a second server.

STATUS: DONE
