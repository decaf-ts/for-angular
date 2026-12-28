/**
 * @module lib/components/section/section.component
 * @description Section component that wraps a layout without form semantics.
 * @summary {@link DcfSectionComponent} reuses the {@link DcfCrudFormComponent} child pipeline (decorated
 * children, session, events) but renders only a themed `<section>` around one {@link DcfLayoutComponent}:
 * no form group, no helper text and no button bar. Use it as the root or as a `@uichild` of a
 * layout-only model.
 */
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { Dynamic } from '../../engine/decorators';
import { FormLayoutGaps } from '../../shared/constants';
import type { FormLayoutGap } from '../../shared/types';
import { DcfCrudFormComponent } from '../crud-form/crud-form.component';
import { DcfLayoutComponent } from '../layout/layout.component';
import type { ISectionTheme, SectionPadding } from './theme';
import { sectionTheme } from './theme';
import { mergeTheme } from '../../shared/helpers';
import type { InputSignal } from '@angular/core';
import { crudFormTheme } from '../crud-form/theme';
import type { ICrudFormTheme } from '../crud-form/theme';

/**
 * @description Layout wrapper rendered by the tag `ngx-decaf-section`.
 * @summary Inputs reach it as `@uilayout` or `@uichild` props. A `@uichild` replaces the linked
 * model's class props wholesale, so `className`, `flexMode`, `match` and `framed` of a child section
 * must be declared on the `@uichild` props, not on the child model's `@uilayout`.
 * @class DcfSectionComponent
 * @extends {DcfCrudFormComponent}
 * @memberOf module:lib/components/section/section.component
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-section',
  standalone: true,
  templateUrl: './section.component.html',
  styleUrl: './section.component.scss',
  imports: [DcfLayoutComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfSectionComponent extends DcfCrudFormComponent {
  /** @description Consumer theme override input. */
  // DECISION FLAGGED FOR REVIEW: InputSignal is invariant in its write type; a subclass whose
  // theme interface differs from the parent component's cannot narrow the inherited input.
  // The runtime input accepts the component's own partial theme; the static type matches the parent.
  override readonly theme = input<Partial<ISectionTheme>>() as unknown as InputSignal<Partial<ICrudFormTheme> | undefined>;

  /** @description Effective theme map: component default merged with the `theme` override. */
  protected override readonly resolvedTheme = computed<ISectionTheme & ICrudFormTheme>(() =>
    mergeTheme<ISectionTheme & ICrudFormTheme>({ ...crudFormTheme, ...sectionTheme } as ISectionTheme & ICrudFormTheme, this.theme() as Partial<ISectionTheme & ICrudFormTheme>)
  );

  /** @description Whether the layout columns match the height of the tallest one. */
  override match = input<boolean>(false);

  /** @description Whether the layout rows render bordered. */
  override borders = input<boolean | undefined>(false);

  /**
   * @description Master switch of the frame.
   * @summary Turns `outline`, `rounded` and the default padding on together; each of them can still be
   * forced on or off on its own, like the card `borders` knob.
   */
  readonly framed = input<boolean>(false);

  /** @description Outer border. `undefined` follows `framed`; an explicit value forces it. */
  readonly outline = input<boolean | undefined>(undefined);

  /** @description Rounded corners. `undefined` follows `framed`; an explicit value forces it. */
  readonly rounded = input<boolean | undefined>(undefined);

  /** @description Padding scale. `undefined` is `default` when framed and `blank` otherwise. */
  readonly padding = input<SectionPadding | undefined>(undefined);

  /** @description Whether the layout columns are vertically centered. */
  readonly centered = input<boolean>(true);

  /**
   * @description Gap between the layout columns, in the form gap vocabulary of the inherited crud
   * form (`default | small | medium | large | none`); the section defaults to `small`. The row
   * gap between wrapped columns stays the section theme `layout` slot.
   */
  override readonly gap = input<FormLayoutGap | undefined>(FormLayoutGaps.small);

  /** @description Root classes: theme root, enabled frame parts and the caller `className`. */
  protected readonly sectionClass = computed(() => {
    const framed = this.framed();
    return [
      this.resolvedTheme().root,
      (this.outline() ?? framed) && this.resolvedTheme().outline,
      (this.rounded() ?? framed) && this.resolvedTheme().rounded,
      this.resolvedTheme().padding(this.padding() ?? (framed ? 'default' : 'blank')),
      this.className(),
    ]
      .filter(Boolean)
      .join(' ');
  });

  /** @description Classes forwarded to the inner layout rows. */
  protected readonly layoutClass = computed(() =>
    [
      this.resolvedTheme().layout,
      this.match() ? this.resolvedTheme().match && this.resolvedTheme().match : this.centered() && this.resolvedTheme().centered,
      this.layoutFlexMode() && this.resolvedTheme().flex,
    ]
      .filter(Boolean)
      .join(' ')
  );
}
