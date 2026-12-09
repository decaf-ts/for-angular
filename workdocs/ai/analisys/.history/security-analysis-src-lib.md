# Security Analysis — `src/lib` (ngx-decaf/angular, branch `refs1_engineBugFixes`)

Read-only review of `src/lib/**` (components, directives, services, pipes, utils, engine, handlers, i18n). Scope follows the sibling review of ngx-decaf/for-angular: DOM injection sinks, `DomSanitizer` bypasses, fetch-then-inject patterns, URL sinks, misleading security docs, and the seed greps (innerHTML, bypassSecurityTrust, ElementRef.nativeElement, setProperty, iframe, srcdoc, eval, new Function, document.write, outerHTML, appendChild, localStorage/sessionStorage, console.log of sensitive data).

All line numbers are from the current working tree of `refs1_engineBugFixes`.

## Findings

### S1 — P1 — `NgxMediaService.loadSvg`: fetch-then-inject with no sanitizer at all

- **Where:** `src/lib/services/media/media.service.ts:540-573` (`loadSvg`), consumed by `src/lib/directives/svg/svg.directive.ts:43`.
- **Data flow:** caller-supplied `source` (or the host element's `src` attribute, read at `svg.directive.ts:41`, a DOM-sourceable value) → raw markup branch (`trimmed.startsWith('<svg') || trimmed.includes('<svg')` → `bypassSecurityTrustHtml(trimmed)` at line 548 and `target.innerHTML = trimmed` at line 550) or HTTP branch (`http.get(source, {responseType:'text'})` → `bypassSecurityTrustHtml(svg)` at 562 and `target.innerHTML = svg` at 565).
- **Why it matters:** the JSDoc claims "sanitizing it for safe rendering", but there is **no sanitization anywhere in the method** — every path is a raw `bypassSecurityTrustHtml` plus a direct `innerHTML` write outside Angular's binding pipeline. This is exactly checklist item 3 (fetch-then-inject with no allowlist) and item 5 (misleading security doc) combined. SVG content can carry `onload`, `animate`+`attributeName=href`, `foreignObject`, and namespace-breakout elements; `bypassSecurityTrustHtml` renders all of it. The raw-markup branch also means any string that merely *contains* `<svg` is trusted wholesale — no HTTP fetch required, so any caller that passes user/remote data (icon name from a config/API, content field) gets stored/reflected XSS.
- **Exploitability:** any component or app code calling `loadSvg`/`loadSvgObserver` with non-constant input, or any DOM where `<elem ngx-decaf-svg]="...">` receives dynamic data. Library-wide reach because this is the shared media service.
- **Fix direction (proven pattern from the sibling review):** implement the allowlist sanitizer at the service — keep only structural/presentational SVG tags and attributes (svg, g, path, circle, rect, line, polyline, polygon, ellipse, title, defs, use, symbol; fill, stroke, d, viewBox, class, width, height, transform, aria-*); strip `style`, `script`, `foreignObject`, `iframe`/`embed`/`object`/`meta`, any `on*` attribute, and any `href`/`xlink:href` whose scheme is not relative, `http(s)`, or a same-document fragment; fail closed on parse errors. Simpler and safer still: drop both `bypassSecurityTrustHtml` calls and the `target.innerHTML` writes and return the plain string — `[innerHTML]` bindings then run Angular's sanitizer, which the repo's own audit test proves strips scripts/handlers. Correct the JSDoc either way.

### S2 — P2 — `DcfSafeHtmlPipe` is a raw bypass whose safety is convention-only

- **Where:** `src/lib/pipes/safe-html/safe-html.pipe.ts:51-53`.
- **Data flow:** any string → `bypassSecurityTrustHtml(value)` → `[innerHTML]`.
- **Why it matters:** the pipe bypasses Angular's sanitizer with zero filtering and relies on (a) a WARNING in the docs, (b) a template-usage restriction enforced only by `src/lib/pipes/safe-html/inner-html.audit.spec.ts` (restricts `safeHtml` to button/badge `startIcon`/`endIcon` bindings), and (c) developers never passing non-constant data into the `startIcon`/`endIcon` inputs — which are public `input<string>()`. One caller passing user data into an icon input converts this into a direct XSS sink with no code-level defense. This is the "enabler" pattern from the sibling review (checklist item 5): the bypass exists, is documented as dangerous, and survives because an audit test pins current usage rather than preventing future misuse.
- **Exploitability:** requires a future caller to pipe user/remote data into `startIcon`/`endIcon` (or any new `safeHtml` binding the audit test would flag). Not exploitable today with developer-constant icons.
- **Fix direction:** default-sanitize inside the pipe (run an allowlist sanitizer and only bypass the result), or change the icon inputs to accept `SafeHtml` so the trust decision is explicit at the type level. Keep the audit test as a regression gate either way.

### S3 — P2 — Destructive-action confirm code generated with `Math.random` (CWE-338)

- **Where:** `src/lib/components/modal/modal-confirm.component.ts:197` and `:222` call `generateRandomValue(6)`, defined at `src/lib/shared/helpers.ts:334-344`.
- **Data flow:** `Math.random()` → 6-character alphanumeric code → the only gate a user must type to confirm a destructive operation (`requireConfirmCode()`).
- **Why it matters:** `Math.random` is not a CSPRNG; its internal state can be reconstructed from a handful of observed outputs, making confirm codes predictable. The helper's own docs advertise it for "temporary passwords", which invites further insecure use. An attacker who can observe codes (same page, shared logs, or reconstructed PRNG state) can guess the gate for delete operations.
- **Exploitability:** destructive-action confirmation flows using `requireConfirmCode`; impact scales with the backend's authorization behind the confirm.
- **Fix direction:** generate with `crypto.getRandomValues` (the codebase already reaches `globalThis`/`window` safely elsewhere); keep the 6-char charset. Optionally fix the JSDoc to stop suggesting password use.

### S4 — P3 — Debug `console.log` of record/item data and leftover dev messages

- **Where:** `src/lib/directives/list/list.directive.ts:306-307` (`console.log(this.initialized())`, `console.log(this.item())`), `src/lib/directives/model/model.directive.ts:176` (`console.log(record)`), `src/lib/components/page/page.component.ts:128-129` (`console.log(this.operation())`, `console.log(this.modelId())`), plus dev noise at `src/lib/components/page/page.component.ts:158` and `src/lib/engine/NgxRenderingEngine.ts:935` (Portuguese debug string "Contexto de injeção executado…").
- **Data flow:** model records/items (potentially PII) → browser console in production builds.
- **Exploitability:** information disclosure via console/devtools; also leaks the confirm-flow context. Low direct impact, but violates the "no sensitive data to logs" rule and pollutes production consoles.
- **Fix direction:** delete the statements or route through the library's logging service behind a debug level flag.

### S5 — P3 — `SessionRamAdapter` persists full record snapshots to `localStorage` in cleartext

- **Where:** `src/lib/engine/SessionRamAdapter.ts:89-105` (hydrate at 89, `JSON.stringify` snapshot at 105).
- **Data flow:** all records of the configured model collection → `localStorage.setItem(dbName, snapshot)`.
- **Why it is only P3:** the feature is opt-in via `SessionRamConfig.dbName`, stores application data (no tokens/credentials found in `src/lib` storage usage), and is standard for RAM adapters. Remaining risk: any XSS in the host app can exfiltrate the whole collection from one well-known key, and nothing documents which models are safe to persist.
- **Fix direction:** document the sensitivity expectation in the config docs, and consider a size/sensitivity guard or session-scoped `sessionStorage` default. Verified: theme (`media.service.ts:215-276`) and language (`i18n/Loader.ts:257`, `lang-toggle-button.component.ts:176`) storage keys are non-sensitive preferences.

### S6 — P3 — User search term interpolated into HTML-destined strings without escaping (defense-in-depth)

- **Where:** `src/lib/components/list/list.component.ts:408-410` (`searchSubtitle()` does `raw.replace('{0}', this.parseSearchValue())`) bound at `src/lib/components/list/list.component.html:127` `[innerHTML]="searchSubtitle()"`; and `src/lib/components/empty-state/empty-state.component.html:36` `[innerHTML]="subtitle() | translate: { '0': searchValue() }"`.
- **Data flow:** user-typed search term / filter query values → `replace` or ngx-translate `{0}` interpolation → `[innerHTML]`.
- **Why it is only P3:** both bindings are plain `[innerHTML]`, so Angular's sanitizer runs — the repo's own `inner-html.audit.spec.ts` proves `<script>` and `onerror` payloads are stripped. This is the sibling's "empty-state XSS" pattern *minus the bypass*: no exploit today, but one careless switch to `safeHtml` (or a sanitizer-mistrusting refactor) reintroduces reflected XSS, and the raw-markup-rendering is still a UI-spoofing vector within the sanitizer's allowlist.
- **Fix direction:** escape before interpolate — reuse the exact `escapeHtml` entity map already implemented at `src/lib/components/file-upload/file-upload.component.ts:837` before substituting into `{0}` (or move to text interpolation `{{ }}` when markup is not needed).

## Verified safe

Every sink checked and found clean, with reasons:

- **`table.component.html:63` `[innerHTML]="cell?.value"`** — plain innerHTML; Angular sanitizer strips scripts/handlers (proven by `inner-html.audit.spec.ts`). Renders stripped user markup (cosmetic only).
- **`modal.component.html:128,148` `[innerHTML]="inlineContent()"`** — `parseInlineContent()` (`modal.component.ts:365-373`) converts `HTMLElement` to `outerHTML` string; string/SafeHtml pass through. Strings hit the sanitizing binding; SafeHtml requires explicit caller trust. `src/lib/components/file-upload/file-upload.component.ts:786-804` feeds it only (a) `<img src="data:image/*;base64,...">` matching a strict charset allowlist regex, and (b) `<pre>${escapeHtml(decoded)}</pre>` with a correct 5-entity escape map (line 837-845). No injection path found.
- **`modal-confirm.component.html:19,26,32` title/message innerHTML** — plain innerHTML, sanitized; content is developer i18n or caller strings.
- **`checkbox.component.html:9,54,98,243,322`, `radio.component.html:264,338`, `label.component.html:6` `[innerHTML]="label() | translate"`** — plain innerHTML over developer i18n catalogs; sanitized.
- **`file-upload.component.html:80` `[innerHTML]="getErrors(container)"`** — `getErrors` (`src/lib/directives/form-field/form-field.directive.ts:604-623`) returns developer validator/translation strings; sanitized binding.
- **`pagination.component.html:7`** — translate with numeric `{0}/{1}`; sanitized.
- **`list-item.component.html:40` title innerHTML** — plain innerHTML over data (`resolved().title`); sanitized. Cosmetic HTML-in-data remains possible (same note as table cells).
- **`tooltip.directive.ts`** — no HTML sink: tooltip text rendered via `renderer.createText` (auto-escaped), tag-stripping `DcfTruncatePipe.sanitize` (`truncate.pipe.ts:38`) runs first; the only `setProperty(innerHTML)` call (line 80) sets `''`. Note (non-security, correctness): the truncation branch replaces the host element's entire content with the truncated text.
- **`builder-dashboard.component.ts:1014-1107`** — all DOM built with `createElement`/`createElementNS` and fixed asset fragment `href`s (`assets/icons-sprites.svg#tabler-*`, lines 1054/1081/1096); labels are text nodes; no innerHTML with dynamic data.
- **`card.component.ts:436-458`** — `[href]` binding is Angular URL-sanitized; `isInternalHref` requires leading `/` and rejects `//` (protocol-relative) before router navigation.
- **`button.component.html:5` + `button.component.ts`** — `[href]`/`[target]`/`[rel]` caller inputs; Angular URL sanitization covers `javascript:`/`data:`/`vbscript:`; modern browsers imply `noopener` for `target=_blank`.
- **`icon.component.html` `<use [attr.href]="spriteHref()">`** — `spritePath` defaults to the same-origin `assets/icons-sprites.svg`; `cleanName` only strips a `ti-` prefix; `attr.href` is URL-sanitized by Angular; `<use>` cannot execute scripts.
- **`file-upload.component.html:160,282` `[src]="previewUrls[...]"`** — data URLs built from the user's own locally selected files via `getDataURLs`; Angular resource-URL sanitization applies.
- **`logo` / `image` / `image-grid` `[src]` bindings** — caller image URLs; Angular URL sanitizer.
- **`helpers.ts:838-864` clipboard textarea** — element created via `createElement`, value set via `textarea.value`, no HTML sink.
- **`generateRandomValue` callers other than the confirm code** — `uid` inputs (`base.directive.ts:196`, `list-item.component.ts:268`, `cron-builder.component.ts:87`) are DOM/track IDs, not security tokens; `Math.random` acceptable there (covered by S3 only for the confirm code).
- **`engine/NgxRenderingEngine.ts`** — no HTML sinks; dynamic component creation only.
- **`handlers/`, `utils/`, `i18n/`** — grep for innerHTML/bypass/eval found nothing.
- **`media.service.ts` empty-string bypasses (542/557/570)** — `bypassSecurityTrustHtml('')` of a constant empty string; harmless.

## Summary table

| ID | Severity | Title | Location |
|----|----------|-------|----------|
| S1 | P1 | `loadSvg` fetch-then-inject with no sanitizer, raw `innerHTML` writes, false "sanitizing" doc | `media.service.ts:540-573` |
| S2 | P2 | `DcfSafeHtmlPipe` raw bypass, safety by convention + audit test only | `safe-html.pipe.ts:51-53` |
| S3 | P2 | Confirm code for destructive ops from `Math.random` (CWE-338) | `modal-confirm.component.ts:197,222` |
| S4 | P3 | Debug `console.log` of records/items/ids in production paths | `list.directive.ts:306-307`, `model.directive.ts:176`, `page.component.ts:128-129,158`, `NgxRenderingEngine.ts:935` |
| S5 | P3 | `SessionRamAdapter` cleartext full-collection snapshots in `localStorage` | `SessionRamAdapter.ts:89-105` |
| S6 | P3 | Search term interpolated into HTML strings unescaped (mitigated by Angular sanitizer) | `list.component.ts:408-410` + `list.component.html:127`, `empty-state.component.html:36` |

**Totals:** 6 findings — 1x P1, 2x P2, 3x P3. No destructive testing performed; no source files modified.
