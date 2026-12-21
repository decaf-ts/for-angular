import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { GRAPH_DESIGN_TOKEN_VALUES } from 'src/diagrams/components/graph/tokens/graph-design.tokens';
import { getStoryMeta } from '../utils/story-meta';

@Component({
  selector: 'story-graph-design-foundation',
  standalone: true,
  imports: [CommonModule],
  template: `
    <article class="gx-story" aria-labelledby="gx-story-title">
      <header class="gx-story__header">
        <p class="gx-story__eyebrow">Graph editor · P0-05</p>
        <h1 id="gx-story-title">Design foundation tokens</h1>
        <p class="gx-story__lede">
          One accent, an 8-point spacing scale, two body sizes plus one label size, one border per surface, compact
          density, and 120–160ms motion that collapses under
          <code>prefers-reduced-motion</code>. Category colour is an encoding token only.
        </p>
      </header>

      <section class="gx-story__section" aria-labelledby="gx-spacing">
        <h2 id="gx-spacing">Spacing — 8-point scale</h2>
        <ul class="gx-story__spacing">
          @for (step of tokens.spacing.scale; track step) {
            <li>
              <span class="gx-story__spacing-bar" [style.width.px]="step" aria-hidden="true"></span>
              <code>{{ step }}px</code>
            </li>
          }
        </ul>
        <p class="gx-story__meta">
          Section rhythm {{ tokens.spacing.sectionRhythm }}px · control padding {{ tokens.spacing.controlPadding }}px
        </p>
      </section>

      <section class="gx-story__section" aria-labelledby="gx-type">
        <h2 id="gx-type">Type — two body sizes, one label</h2>
        <p class="gx-story__body">Body {{ tokens.typography.body }} — the default inspector and canvas text.</p>
        <p class="gx-story__body-sm">Body {{ tokens.typography.bodySmall }} — dense metadata and field values.</p>
        <p class="gx-story__label">Label {{ tokens.typography.label }} · section and field labels</p>
      </section>

      <section class="gx-story__section" aria-labelledby="gx-colour">
        <h2 id="gx-colour">Colour — one accent, semantic statuses</h2>
        <ul class="gx-story__swatches">
          <li class="gx-story__swatch gx-story__swatch--accent">
            <span aria-hidden="true"></span>
            <div>
              <strong>Accent</strong><code>{{ tokens.accent.primary }}</code>
            </div>
          </li>
          <li class="gx-story__swatch gx-story__swatch--success">
            <span aria-hidden="true"></span>
            <div><strong>Success</strong><code>status token</code></div>
          </li>
          <li class="gx-story__swatch gx-story__swatch--warning">
            <span aria-hidden="true"></span>
            <div><strong>Warning</strong><code>status token</code></div>
          </li>
          <li class="gx-story__swatch gx-story__swatch--danger">
            <span aria-hidden="true"></span>
            <div><strong>Danger</strong><code>status token</code></div>
          </li>
          <li class="gx-story__swatch gx-story__swatch--info">
            <span aria-hidden="true"></span>
            <div><strong>Info</strong><code>status token</code></div>
          </li>
        </ul>
        <p class="gx-story__meta">
          Category colour never decorates node chrome on its own; it is paired with a category icon/label so colour is
          not the only signal.
        </p>
      </section>

      <section class="gx-story__section" aria-labelledby="gx-focus">
        <h2 id="gx-focus">Focus and aria primitives</h2>
        <div class="gx-story__row">
          <button type="button" class="gx-focus-ring gx-story__button">Focus ring</button>
          <input
            type="text"
            class="gx-field-focus gx-story__field"
            placeholder="Field focus"
            aria-label="Field focus example"
          />
          <button type="button" class="gx-icon-button" aria-label="Add node">
            <span aria-hidden="true">+</span>
            <span class="gx-visually-hidden">Add node</span>
          </button>
          <span class="gx-story__meta">
            Text fields use one indicator — an accent focus border with a soft glow and a transparent
            forced-colors outline; other controls keep the accent ring. Icon-only controls carry an
            accessible name and a {{ tokens.density.touchTarget }}px minimum target.
          </span>
        </div>
      </section>

      <section class="gx-story__section" aria-labelledby="gx-density">
        <h2 id="gx-density">Density — compact desktop, comfortable touch</h2>
        <div class="gx-story__row">
          <button type="button" class="gx-story__control">Compact {{ tokens.density.compactControlHeight }}px</button>
          <div data-gx-density="comfortable">
            <button type="button" class="gx-story__control">
              Comfortable {{ tokens.density.comfortableControlHeight }}px
            </button>
          </div>
        </div>
      </section>

      <section class="gx-story__section" aria-labelledby="gx-motion">
        <h2 id="gx-motion">Motion — 120–160ms, reduced-motion aware</h2>
        <div class="gx-story__motion" tabindex="0">
          <span aria-hidden="true"></span>
          <p>
            Hover or focus this panel; the transition is {{ tokens.motion.fastMs }}–{{ tokens.motion.baseMs }}ms and
            becomes instant when the OS asks for reduced motion.
          </p>
        </div>
      </section>
    </article>
  `,
  styles: [
    `
      :host {
        display: block;
        background: var(--gx-surface-page);
        color: var(--gx-text);
        font-family: var(--gx-font-sans);
        font-size: var(--gx-font-size-body);
        line-height: var(--gx-line-height-body);
      }

      .gx-story {
        max-width: 960px;
        margin: 0 auto;
        padding: var(--gx-space-5);
        display: grid;
        gap: var(--gx-space-5);
      }

      .gx-story__header {
        display: grid;
        gap: var(--gx-space-2);
        padding-bottom: var(--gx-rhythm-section);
        border-bottom: var(--gx-border-surface);
      }

      .gx-story__eyebrow {
        margin: 0;
        font-size: var(--gx-font-size-label);
        font-weight: var(--gx-font-weight-semibold);
        text-transform: var(--gx-label-text-transform);
        letter-spacing: var(--gx-label-letter-spacing);
        color: var(--gx-text-muted);
      }

      h1 {
        margin: 0;
        font-size: var(--gx-font-size-body);
        font-weight: var(--gx-font-weight-semibold);
        line-height: var(--gx-line-height-body);
      }

      h2 {
        margin: 0 0 var(--gx-space-3);
        font-size: var(--gx-font-size-body);
        font-weight: var(--gx-font-weight-semibold);
        line-height: var(--gx-line-height-body);
      }

      .gx-story__lede,
      .gx-story__meta {
        margin: 0;
        font-size: var(--gx-font-size-body-sm);
        line-height: var(--gx-line-height-body-sm);
        color: var(--gx-text-muted);
      }

      .gx-story__section {
        padding-bottom: var(--gx-rhythm-section);
        border-bottom: var(--gx-border-surface);
      }

      .gx-story__spacing {
        margin: 0;
        padding: 0;
        list-style: none;
        display: grid;
        gap: var(--gx-space-1);
      }

      .gx-story__spacing li {
        display: flex;
        align-items: center;
        gap: var(--gx-space-3);
        font-size: var(--gx-font-size-body-sm);
      }

      .gx-story__spacing-bar {
        display: inline-block;
        height: var(--gx-space-2);
        border-radius: var(--gx-radius-sm);
        background: var(--gx-accent);
      }

      .gx-story__body {
        margin: 0 0 var(--gx-space-2);
        font-size: var(--gx-font-size-body);
      }

      .gx-story__body-sm {
        margin: 0 0 var(--gx-space-2);
        font-size: var(--gx-font-size-body-sm);
      }

      .gx-story__label {
        margin: 0;
        font-size: var(--gx-font-size-label);
        font-weight: var(--gx-font-weight-semibold);
        text-transform: var(--gx-label-text-transform);
        letter-spacing: var(--gx-label-letter-spacing);
        color: var(--gx-text-muted);
      }

      .gx-story__swatches {
        margin: 0;
        padding: 0;
        list-style: none;
        display: flex;
        flex-wrap: wrap;
        gap: var(--gx-space-2);
      }

      .gx-story__swatch {
        display: flex;
        align-items: center;
        gap: var(--gx-space-2);
        min-width: 150px;
        padding: var(--gx-space-1) var(--gx-space-2);
        border: var(--gx-border-surface);
        border-radius: var(--gx-radius-md);
        background: var(--gx-surface);
      }

      .gx-story__swatch > span {
        width: var(--gx-space-6);
        height: var(--gx-space-6);
        border-radius: var(--gx-radius-sm);
        background: var(--gx-text-muted);
      }

      .gx-story__swatch--accent > span {
        background: var(--gx-accent);
      }
      .gx-story__swatch--success > span {
        background: var(--gx-status-success);
      }
      .gx-story__swatch--warning > span {
        background: var(--gx-status-warning);
      }
      .gx-story__swatch--danger > span {
        background: var(--gx-status-danger);
      }
      .gx-story__swatch--info > span {
        background: var(--gx-status-info);
      }

      .gx-story__swatch div {
        display: grid;
        gap: var(--gx-space-1);
        font-size: var(--gx-font-size-body-sm);
      }

      .gx-story__row {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--gx-space-3);
      }

      .gx-story__button,
      .gx-story__control {
        min-height: var(--gx-control-height);
        padding: var(--gx-control-padding-y) var(--gx-control-padding-x);
        border: var(--gx-border-surface);
        border-radius: var(--gx-radius-md);
        background: var(--gx-surface-input);
        color: var(--gx-text);
        font-family: var(--gx-font-sans);
        font-size: var(--gx-font-size-body-sm);
        font-weight: var(--gx-font-weight-semibold);
        cursor: pointer;
      }

      .gx-story__field {
        min-height: var(--gx-control-height);
        width: 160px;
        padding: var(--gx-control-padding-y) var(--gx-control-padding-x);
        border: var(--gx-border-surface);
        border-radius: var(--gx-radius-md);
        background: var(--gx-surface-input);
        color: var(--gx-text);
        font-family: var(--gx-font-sans);
        font-size: var(--gx-font-size-body-sm);
      }

      .gx-story__motion {
        display: flex;
        align-items: center;
        gap: var(--gx-space-3);
        padding: var(--gx-space-3);
        border: var(--gx-border-surface);
        border-radius: var(--gx-radius-lg);
        background: var(--gx-surface);
        transition:
          background var(--gx-motion-base) var(--gx-easing-standard),
          border-color var(--gx-motion-base) var(--gx-easing-standard);
      }

      .gx-story__motion > span {
        width: var(--gx-space-6);
        height: var(--gx-space-6);
        border-radius: var(--gx-radius-pill);
        background: var(--gx-accent);
        transition: transform var(--gx-motion-base) var(--gx-easing-standard);
      }

      .gx-story__motion:hover,
      .gx-story__motion:focus-visible {
        background: var(--gx-accent-soft);
        border-color: var(--gx-accent);
      }

      .gx-story__motion:hover > span,
      .gx-story__motion:focus-visible > span {
        transform: translateX(var(--gx-space-4));
      }

      .gx-story__motion:focus-visible {
        outline: var(--gx-focus-ring-width) solid var(--gx-focus-ring-color);
        outline-offset: var(--gx-focus-ring-offset);
      }

      .gx-story__motion p {
        margin: 0;
        font-size: var(--gx-font-size-body-sm);
        line-height: var(--gx-line-height-body-sm);
        color: var(--gx-text-muted);
      }

      @media (prefers-reduced-motion: reduce) {
        .gx-story__motion,
        .gx-story__motion > span {
          transition-duration: 0.01ms;
        }
      }
    `,
  ],
})
class GraphDesignFoundationStoryComponent {
  readonly tokens = GRAPH_DESIGN_TOKEN_VALUES;
}

const component = getStoryMeta<GraphDesignFoundationStoryComponent>([]);
const meta: Meta<GraphDesignFoundationStoryComponent> = {
  title: 'Libraries/Diagrams/Foundation/Design Tokens',
  component: GraphDesignFoundationStoryComponent,
  ...component,
  parameters: {
    ...component.parameters,
    layout: 'fullscreen',
  },
};
export default meta;
type Story = StoryObj<GraphDesignFoundationStoryComponent>;

export const tokens: Story = {};
