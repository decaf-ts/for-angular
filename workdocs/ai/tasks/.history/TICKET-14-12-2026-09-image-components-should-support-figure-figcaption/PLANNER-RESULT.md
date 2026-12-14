route=ticket playbook=feature outcome=planned files=5 score=4

Questions for the owner: none.

DECISION FLAGGED FOR REVIEW: caption rendered literally vs caption as a translatable locale key — the dispatch said "translatable if it fits the library's i18n conventions"; verified convention at base 20baab2a is that only fixed internal labels translate (alert.component.html:82, empty-state.component.ts:53-62) while consumer data props (alt, title, subtitle, buttonText) render literally, and a photo caption in the grid `images` array is consumer data. Chosen: literal.

Tokens: not available.

STATUS: DONE
