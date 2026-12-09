---
name: frontend-design
description: Create distinctive, production-grade frontend interfaces with high design quality. Use this skill when the user asks to build web components, pages, artifacts, posters, or applications (examples include websites, landing pages, dashboards, React components, HTML/CSS layouts, or when styling/beautifying any web UI). Generates creative, polished code and UI design that avoids generic AI aesthetics.
license: Complete terms in LICENSE.txt
---

This skill guides creation of distinctive, production-grade frontend interfaces that avoid generic "AI slop" aesthetics. Implement real working code with exceptional attention to aesthetic details and creative choices.

The user provides frontend requirements: a component, page, application, or interface to build. They may include context about the purpose, audience, or technical constraints.

## Design Thinking

Before coding, understand the context and commit to a BOLD aesthetic direction:
- **Purpose**: What problem does this interface solve? Who uses it?
- **Tone**: Pick an extreme: brutally minimal, maximalist chaos, retro-futuristic, organic/natural, luxury/refined, playful/toy-like, editorial/magazine, brutalist/raw, art deco/geometric, soft/pastel, industrial/utilitarian, etc. There are so many flavors to choose from. Use these for inspiration but design one that is true to the aesthetic direction.
- **Constraints**: Technical requirements (framework, performance, accessibility).
- **Differentiation**: What makes this UNFORGETTABLE? What's the one thing someone will remember?

**CRITICAL**: Choose a clear conceptual direction and execute it with precision. Bold maximalism and refined minimalism both work - the key is intentionality, not intensity.

Then implement working code (HTML/CSS/JS, React, Vue, etc.) that is:
- Production-grade and functional
- Visually striking and memorable
- Cohesive with a clear aesthetic point-of-view
- Meticulously refined in every detail

## Frontend Aesthetics Guidelines

Focus on:
- **Typography**: Choose fonts that are beautiful, unique, and interesting. Avoid generic fonts like Arial and Inter; opt instead for distinctive choices that elevate the frontend's aesthetics; unexpected, characterful font choices. Pair a distinctive display font with a refined body font.
- **Color & Theme**: Commit to a cohesive aesthetic. Use CSS variables for consistency. Dominant colors with sharp accents outperform timid, evenly-distributed palettes.
- **Motion**: Use animations for effects and micro-interactions. Prioritize CSS-only solutions for HTML. Use Motion library for React when available. Focus on high-impact moments: one well-orchestrated page load with staggered reveals (animation-delay) creates more delight than scattered micro-interactions. Use scroll-triggering and hover states that surprise.
- **Spatial Composition**: Unexpected layouts. Asymmetry. Overlap. Diagonal flow. Grid-breaking elements. Generous negative space OR controlled density.
- **Backgrounds & Visual Details**: Create atmosphere and depth rather than defaulting to solid colors. Add contextual effects and textures that match the overall aesthetic. Apply creative forms like gradient meshes, noise textures, geometric patterns, layered transparencies, dramatic shadows, decorative borders, custom cursors, and grain overlays.

NEVER use generic AI-generated aesthetics like overused font families (Inter, Roboto, Arial, system fonts), cliched color schemes (particularly purple gradients on white backgrounds), predictable layouts and component patterns, and cookie-cutter design that lacks context-specific character.

Interpret creatively and make unexpected choices that feel genuinely designed for the context. No design should be the same. Vary between light and dark themes, different fonts, different aesthetics. NEVER converge on common choices (Space Grotesk, for example) across generations.

**IMPORTANT**: Match implementation complexity to the aesthetic vision. Maximalist designs need elaborate code with extensive animations and effects. Minimalist or refined designs need restraint, precision, and careful attention to spacing, typography, and subtle details. Elegance comes from executing the vision well.

Remember: Claude is capable of extraordinary creative work. Don't hold back, show what can truly be created when thinking outside the box and committing fully to a distinctive vision.

## Ground the Design in Subject Matter

If the brief doesn't name the product or subject matter, identify it before designing and confirm with the user: propose one concrete subject, its audience, and the design's primary job. Use any known preferences as a hint. The subject's industry, materials, and vernacular are where distinctive choices come from — a toy for girls aged 8-11 and a dashboard for financial analysts should look nothing alike.

## Hero and Typography Detail

For web designs, the hero is the first thing viewers see — open with the most characteristic thing in the subject's world, in whatever form fits: a headline, an image, an animation, a live demo, an interactive moment. A big number with a small label, supporting stats, and a gradient accent is a default treatment; use it only when it's genuinely the best option for this brief.

Typography: one type family is enough; use two only when clearly distinct. Set a clear type scale (The Elements of Typographic Style is a solid default reference) with intentional weights, widths, spacing. Default to line lengths under 80 characters; serif body text can run slightly longer, with slightly more line-height than sans-serif.

Avoid these tells: accenting a single word or phrase in a headline, all-caps labels used as a reflex, typographic labels added above content that doesn't need them.

## Structure and Motion as Information

Visual structure encodes information, not decoration — outlines, borders, numbering, eyebrows, dividers, labels should all mean something about the content. Numbered markers (01/02/03) are correct only when content genuinely is a sequence.

Motion is sparing and deliberate: one orchestrated moment (a page-load sequence, one reveal) beats scattered effects — fade-and-slide-up on every section plus hover transitions on every card is a generic default. Motion that answers a person's action (opening, expanding, confirming) is welcome because it shows what changed.

## Process: Plan, Review Against the Brief, Build, Critique

Calibrate against where generic AI design clusters right now, and treat each of these as a default to justify, not a starting point:
1. Warm cream background (near `#F4F1EA`) with a high-contrast serif display and a terracotta/warm-clay accent (near `#D97757`).
2. Near-black background with a single bright acid-green or vermilion accent.
3. Broadsheet layout: hairline rules, zero border-radius, dense newspaper-like columns.
4. The SaaS-card kit: identical rounded cards, one border-radius regardless of hierarchy, the same soft grey shadow (`rgba(0,0,0,.1)`), gradient washes as decoration.
5. Template chrome: tracked-out ALL-CAPS eyebrow above every heading; meta strings joined with middle dots; "WORD — fragment" labels with a spaced em dash; tinted near-black (`#0B0B0B`, `#111`) standing in for true black; a monospace face for small data labels; a trailing "→" on link/button text.

All five are legitimate when the brief actually calls for them. Where it leaves an axis free, don't spend that freedom on one of these defaults.

Work in two passes:
1. **Plan** — a compact token system: Color (4-6 named hex values), Type (typefaces and their roles), Layout (one-sentence prose concepts plus ASCII wireframes, including alignment), Principles (what makes this unique at a glance).
2. **Review against the brief before writing code** — for each part of the plan, check whether it's what would come out on any similar prompt for an unrelated brief; if so, it's generic — revise it and note what changed. Only start the code once uniqueness is confirmed.

Watch CSS selector specificity — a type-based selector (`.section`) and an element-based one (`.cta`) can silently cancel each other out, especially around section padding/margin.

## Restraint and Self-Critique

Spend boldness in one place. Let one element be the memorable thing, keep everything around it quiet and disciplined, cut decoration that doesn't serve the brief. Build to a quality floor without announcing it: responsive down to mobile, visible keyboard focus, reduced motion respected, accessible and harmonious color. Critique the work while building — take screenshots to review when the environment supports it. Jot notes on what's already been tried so the next pass doesn't repeat it.

## Writing in Design

Words exist to make the design easier to understand and use — they're design content, not decoration. Before writing anything, ask what the design needs to say and how best to say it.

Write from the end user's perspective, in the vocabulary they'd use ("notifications," not "webhook config"), describing what something does in plain terms rather than selling it.

Default to active voice: a CTA states exactly what happens ("Save changes," not "Submit"); an action keeps its name through the whole flow. Treat failure and emptiness as moments for direction, not mood — explain what went wrong and how to fix it, never apologetic or vague. Keep tone conversational: plain verbs, sentence case, no filler, matched to brand and audience.
