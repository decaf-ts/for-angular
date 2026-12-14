/**
 * @module for-angular/primitives/primitive-stack.component
 * @description Layout stack primitive for decorated-model rendering.
 * @summary A thin flexbox wrapper with row/column direction, gap and alignment
 * inputs. Layout primitives keep the decorated-model renderer free of ad-hoc
 * style objects and let scoped themes override spacing via CSS custom
 * properties.
 *
 * @link {@link PrimitiveStackComponent}
 */

import { ChangeDetectionStrategy, Component, Input } from "@angular/core";

/**
 * @description Directional flex stack primitive.
 * @class PrimitiveStackComponent
 * @example
 * <ngx-decaf-primitive-stack direction="column" gap="0.5rem">
 *   <ngx-decaf-primitive-text label="Name" value="Ada" />
 * </ngx-decaf-primitive-stack>
 */
@Component({
  selector: "ngx-decaf-primitive-stack",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="dcf-primitive-stack"
      [style.flex-direction]="direction"
      [style.gap]="gap"
      [style.align-items]="align"
      [style.justify-content]="justify"
      [style.flex-wrap]="wrap ? 'wrap' : 'nowrap'"
    >
      <ng-content></ng-content>
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
      }
      .dcf-primitive-stack {
        display: flex;
        min-width: 0;
      }
    `,
  ],
})
export class PrimitiveStackComponent {
  /**
   * @description Flex direction.
   * @type {('row'|'column')}
   */
  @Input() direction: "row" | "column" = "column";

  /**
   * @description CSS gap between children.
   * @type {string}
   */
  @Input() gap: string = "0.375rem";

  /**
   * @description Cross-axis alignment.
   * @type {string}
   */
  @Input() align: string = "stretch";

  /**
   * @description Main-axis justification.
   * @type {string}
   */
  @Input() justify: string = "flex-start";

  /**
   * @description Whether children may wrap.
   * @type {boolean}
   */
  @Input() wrap: boolean = false;
}
