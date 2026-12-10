/**
 * @module lib/directives/parent-component.directive
 * @description Directive base for parent container components used by the rendering system.
 * @summary Provides {@link DcfParentComponentDirective} which offers signal inputs for children metadata,
 * column/row configuration and parent component wiring used by layout and container components.
 */
import { Directive, input, OnDestroy } from '@angular/core';
import { Model } from '@decaf-ts/decorator-validation';
import {
  FieldDefinition,
  IPagedComponentProperties,
  UIMediaBreakPoints,
  UIMediaBreakPointsType,
  UIModelMetadata,
} from '@decaf-ts/ui-decorators';
import { Subscription, timer } from 'rxjs';
import { IComponentProperties } from '../../shared/interfaces';
import { FormParent, KeyValue } from '../../shared/types';
import { DcfBaseDirective } from '../base/base.directive';

/**
 * @description Abstract base directive for container components coordinating child layouts and pagination.
 * @summary Extends {@link DcfBaseDirective} with reactive pagination signals, active step resolution, and layout dimensions.
 * @class DcfParentComponentDirective
 * @extends {DcfBaseDirective}
 */
@Directive()
export abstract class DcfParentComponentDirective extends DcfBaseDirective implements OnDestroy {
  /**
   * @description Currently selected page number.
   */
  readonly page = input<number>(1);

  /**
   * @description Total pages or paged step definitions array.
   */
  readonly pages = input<number | IPagedComponentProperties[]>(1);

  /**
   * @description Parent form container context.
   */
  readonly parentForm = input<FormParent | undefined>(undefined);

  /**
   * @description Array of UI model metadata or child component properties.
   */
  readonly children = input<UIModelMetadata[] | IComponentProperties[] | FieldDefinition[] | KeyValue[] | undefined>(
    []
  );

  /**
   * @description Number of columns or array of column specifications.
   */
  readonly cols = input<number | string[]>(1);

  /**
   * @description Number of rows or array of row specifications.
   */
  readonly rows = input<number | KeyValue[] | string[]>(1);

  /**
   * @description Card body styling variant.
   */
  readonly cardBody = input<'default' | 'small' | 'blank'>('default');

  /**
   * @description Card visual elevation style.
   */
  readonly cardType = input<'clear' | 'shadow'>('clear');

  /**
   * @description Responsive media breakpoint.
   */
  readonly breakpoint = input<UIMediaBreakPointsType | string | undefined>(UIMediaBreakPoints.MEDIUM);

  /**
   * @description Whether container dimensions should match parent dimensions.
   */
  readonly match = input<boolean>(false);

  /**
   * @description Active page field definition or metadata.
   */
  activePage: UIModelMetadata | UIModelMetadata[] | FieldDefinition | FieldDefinition[] | undefined = undefined;

  /**
   * @description Currently active page index.
   */
  activeIndex: number = 1;

  /**
   * @description Preload cards placeholder array.
   */
  preloadCards: string[] = new Array(1);

  /**
   * @description Active timer subscription for step transitions.
   */
  protected timerSubscription?: Subscription;

  /** @description Initializes inherited parent-component state.
   * @param {Model | string} [model] - Optional model or registered model name forwarded to the base directive.
   * @return {Promise<void>} Resolves when base initialization completes.
   */
  override async initialize(model?: Model | string): Promise<void> {
    await super.initialize();

    // if (model && model instanceof Model) {
    //   this.model.set(model);
    // }
  }

  /** @description Releases the page-transition timer and inherited resources.
   * @return {Promise<void>} Resolves after inherited teardown completes.
   */
  override async ngOnDestroy(): Promise<void> {
    if (this.timerSubscription) {
      this.timerSubscription.unsubscribe();
    }
    await super.ngOnDestroy();
  }

  /**
   * @description Resolves the active child metadata for a given page index.
   * @param {number} page - Target page index.
   * @param {boolean} [firstClick=true] - Whether this is the initial selection.
   * @return {UIModelMetadata | UIModelMetadata[] | FieldDefinition | undefined} Resolved page content.
   */
  getActivePage(
    page: number,
    firstClick: boolean = true
  ): UIModelMetadata | UIModelMetadata[] | FieldDefinition | undefined {
    const childrenList = (this.children() || []) as unknown[];
    if (firstClick || this.activeIndex !== page) {
      const content = childrenList[page] as FieldDefinition;
      this.activePage = undefined;
      this.preloadCards = [...new Array(1)];
      this.timerSubscription = timer(25).subscribe(() => {
        this.activePage = { ...(childrenList[page] as FieldDefinition) };
      });
      this.activeIndex = page;
      if (content) {
        return content;
      }
      return undefined;
    }
    return this.activePage as FieldDefinition;
  }
}
