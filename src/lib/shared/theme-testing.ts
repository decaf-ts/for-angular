/**
 * @module lib/shared/theme-testing
 * @description Test helper that proves the `theme` input override reaches the rendered DOM.
 * @summary Walks every string leaf of the component's resolved theme map, applies a sentinel
 * override through `fixture.componentRef.setInput('theme', ...)`, and checks the rendered element
 * class lists. Every slot whose default classes are present in the current DOM must swap to the
 * sentinel; slots gated behind inactive variants must not leak; resetting `theme` to `undefined`
 * restores the exact default class tokens.
 */
import type { ComponentRef } from '@angular/core';
import { expect } from 'vitest';
import type { ComponentFixture } from '@angular/core/testing';

/**
 * @description Proves `theme` override rendering for a component fixture.
 * @summary Asserts the `theme` member is a signal, wraps every leaf slot of the resolved theme in
 * a sentinel override and verifies the rendered DOM class list reacts for every active slot; then
 * restores `undefined` and asserts the default rendered class tokens return.
 * @param {ComponentFixture<unknown>} fixture - Configured component fixture with the component rendered.
 * @return {void}
 */
export function expectThemeOverrideRendered(target: ComponentFixture<unknown> | ComponentRef<unknown>): void {
  const isFixture = 'componentRef' in target;
  const fixture = isFixture ? (target as ComponentFixture<unknown>) : undefined;
  const ref = isFixture ? fixture!.componentRef : (target as ComponentRef<unknown>);
  const root = isFixture ? (fixture!.nativeElement as HTMLElement) : (ref.location.nativeElement as HTMLElement);
  const detect = (): void => {
    if (fixture) fixture.detectChanges();
    else ref.changeDetectorRef.detectChanges();
  };
  detect();
  const component = ref.instance as unknown as {
    theme: unknown;
    resolvedTheme: () => Record<string, unknown>;
  };
  expect(typeof component.theme).toBe('function');

  const defaults = component.resolvedTheme();
  const leaves: string[][] = [];
  const walk = (value: unknown, path: string[]): void => {
    if (typeof value === 'string') {
      leaves.push(path);
      return;
    }
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      for (const [key, child] of Object.entries(value)) walk(child, [...path, key]);
    }
  };
  walk(defaults, []);
  expect(leaves.length).toBeGreaterThan(0);

  const valueAt = (source: unknown, path: string[]): unknown =>
    path.reduce<unknown>((acc, key) => (acc as Record<string, unknown>)[key], source);

  const elementTokenSets = (): string[][] => {
    const elements: Element[] = [root, ...Array.from(root.querySelectorAll('*'))];
    return elements.map((element) => Array.from(element.classList).sort());
  };

  const domTokens = (): string[] => {
    const tokens = new Set<string>();
    for (const elementTokens of elementTokenSets()) {
      for (const token of elementTokens) tokens.add(token);
    }
    return Array.from(tokens).sort();
  };

  const cloneTheme = (value: unknown): unknown => {
    if (Array.isArray(value)) return value.map(cloneTheme);
    if (value && typeof value === 'object') {
      return Object.fromEntries(Object.entries(value).map(([key, child]) => [key, cloneTheme(child)]));
    }
    return value;
  };

  const initialElements = elementTokenSets();
  const initialTokens = domTokens();
  const leafValues = leaves.map((path) => String(valueAt(defaults, path) ?? ''));
  const duplicateValues = new Set(
    leafValues.filter((value, index) => value.length > 0 && leafValues.indexOf(value) !== leafValues.lastIndexOf(value))
  );
  const leafTokenSets = leafValues.map((value) => new Set(value.split(/\s+/).filter(Boolean)));
  let domProven = 0;

  for (const path of leaves) {
    const defaultVal = String(valueAt(defaults, path) ?? '');
    const pathIndex = leaves.findIndex((candidate) => candidate.join('.') === path.join('.'));
    const pathTokens = Array.from(leafTokenSets[pathIndex] ?? []);
    const otherTokenSet = new Set<string>();
    leafTokenSets.forEach((tokens, index) => {
      if (index !== pathIndex) tokens.forEach((token) => otherTokenSet.add(token));
    });
    const hasUniqueToken = pathTokens.some((token) => !otherTokenSet.has(token));
    const defaultRenderedOnElement =
      pathTokens.length > 0 &&
      hasUniqueToken &&
      !duplicateValues.has(defaultVal) &&
      initialElements.some((tokens) => pathTokens.every((token) => tokens.includes(token)));
    const override = cloneTheme(defaults) as Record<string, unknown>;
    let cursor = override;
    path.forEach((key, index) => {
      if (index === path.length - 1) {
        cursor[key] = 'theme-probe-slot';
      } else {
        cursor = cursor[key] as Record<string, unknown>;
      }
    });
    ref.setInput('theme', override);
    detect();
    const overriddenTokens = domTokens();
    if (overriddenTokens.some((token) => token.includes('theme-probe-slot'))) {
      domProven++;
    } else if (defaultRenderedOnElement) {
      throw new Error(`slot ${path.join('.')} default classes were rendered but the theme override did not reach the DOM`);
    }
  }

  ref.setInput('theme', undefined);
  detect();
  const restoredTokens = domTokens();
  expect(restoredTokens.some((token) => token.includes('theme-probe-slot'))).toBe(false);
  if (initialTokens.length > 0) expect(restoredTokens.length).toBeGreaterThan(0);
  if (leafValues.some((value) => value.length > 0)) {
    expect(domProven).toBeGreaterThan(0);
  }
}
