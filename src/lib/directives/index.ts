/**
 * @module lib/directives
 * @description Base directives shared by Decaf Angular components.
 * @summary Exposes the abstract directives every library component derives from:
 * {@link DcfRepositoryDirective}, which carries the data layer, and {@link DcfBaseDirective},
 * which adds props mapping, event routing, dark mode and lifecycle hooks on top of it, plus the
 * `*visibleWhen` structural directive gating elements through app-provided access rules, and the
 * `*dcfVirtualFor` structural directive windowing long variable-height lists.
 */
export * from './animation/animation.directive';
export * from './animation/config';
export * from './base/base.directive';
export * from './form/form.directive';
export * from './form-field/form-field.directive';
export * from './form-selector-field/form-selector-field.directive';
export * from './grid/grid.directive';
export * from './list/list.directive';
export * from './model/model.directive';
export * from './overlay-panel/overlay-panel.directive';
export * from './page/page.directive';
export * from './parent-component/parent-component.directive';
export * from './renderable-component/renderable-component.directive';
export * from './repository/repository.directive';
export * from './svg/svg.directive';
export * from './tooltip/tooltip.directive';
export * from './virtual-for/config';
export * from './virtual-for/virtual-for.directive';
export * from './virtual-for/virtual-list';
export * from './visible-when/visible-when.directive';
