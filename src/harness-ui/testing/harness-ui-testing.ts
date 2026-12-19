import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { Component, EventEmitter, Input, Output, Provider, Type } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import axe from 'axe-core';
import type { Observable } from 'rxjs';
import { of } from 'rxjs';
import type { Mock } from 'vitest';
import { expect, vi } from 'vitest';

import { HarnessUiApi } from '@decaf-ts/for-angular/harness-ui';
import type { TaskView } from '../api/types';
import { createHarnessApi } from './harness-fixtures';
import type { HarnessApiMethod } from './harness-fixtures';

export * from './harness-fixtures';

/**
 * Test-only harness helpers for the `@decaf-ts/for-angular/harness-ui`
 * secondary entrypoint.
 *
 * This module is the `vitest` adapter: the pure data builders and the
 * `HarnessUiApi` fake factory live in the framework-agnostic
 * `harness-fixtures.ts` (also consumable by Storybook) and are re-exported
 * here. What stays here needs a test runtime: a `vi.fn` wrapper over the fake
 * API, a key-returning translation stub (no network loader), component stubs
 * for the CodeMirror/Ionic children of the workspaces screen, and a thin
 * `axe-core` wrapper that only runs the WCAG A/AA tags (component-level tests
 * cannot satisfy page-level landmark best-practice rules).
 */

/**
 * @description A synchronous fake of the full harness API.
 * @summary Every {@link HarnessApiMethod} maps to a vitest `Mock`, so specs
 * can assert calls or override return values per test.
 * @typedef {Object} FakeHarnessApi
 */
export type FakeHarnessApi = Record<HarnessApiMethod, Mock>;

/**
 * Translation stub: returns the key itself, with any interpolation params
 * appended in a stable `key param=value` shape.
 * @description Build a deterministic `TranslateService` stub for specs.
 * @summary Returns the key itself, with interpolation params appended in a
 * stable `key param=value` shape, so every rendered label stays non-empty for
 * axe while remaining fully deterministic. The language-change observables
 * complete the surface {@link DcfTranslatePipe} subscribes to.
 * @return {Object} A minimal `TranslateService`-shaped stub.
 * @function createTranslateStub
 */
export function createTranslateStub(): {
  instant: Mock;
  get: Mock;
  getCurrentLang: () => string;
  getFallbackLang: () => string;
  onLangChange: Observable<unknown>;
  onTranslationChange: Observable<unknown>;
  onDefaultLangChange: Observable<unknown>;
  onFallbackLangChange: Observable<unknown>;
} {
  return {
    instant: vi.fn((key: string, params?: Record<string, unknown>) => {
      if (!key) return key;
      if (!params) return key;
      const rendered = Object.keys(params)
        .sort()
        .map((name) => `${name}=${String(params[name])}`)
        .join(' ');
      return rendered ? `${key} ${rendered}` : key;
    }),
    get: vi.fn((key: string) => of(key)),
    getCurrentLang: () => 'en',
    getFallbackLang: () => 'en',
    // DcfTranslatePipe subscribes to these in its constructor; ngx-translate's
    // own pipe reads getFallbackLang on default-lang events.
    onLangChange: of({ lang: 'en' }),
    onTranslationChange: of({}),
    onDefaultLangChange: of({}),
    onFallbackLangChange: of({}),
  };
}

/**
 * Builds a fully stubbed `HarnessUiApi`.
 * @description Create a synchronous fake of the whole harness API.
 * @summary Every method is a `vi.fn` returning a synchronous `of(...)` value
 * (empty for collections, a representative view for single reads) unless the
 * caller overrides it, so no test reaches the network and no observable timing
 * is involved. Delegates to the agnostic {@link createHarnessApi} with
 * `vi.fn` as the spy factory.
 * @param {Partial<Record<HarnessApiMethod, Mock>>} [overrides] Per-method mock overrides.
 * @return {FakeHarnessApi} The fake API.
 * @function createFakeHarnessApi
 */
export function createFakeHarnessApi(overrides: Partial<Record<HarnessApiMethod, Mock>> = {}): FakeHarnessApi {
  const base = createHarnessApi<Mock>((implementation) => vi.fn(implementation));

  for (const [method, override] of Object.entries(overrides)) {
    if (!override) continue;
    (base as unknown as Record<string, Mock>)[method] = override;
  }

  return base;
}

/**
 * @description TestBed providers shared by the harness component specs.
 * @summary Supplies the fake {@link HarnessUiApi}, a deterministic translate
 * stub, and inert `Router`/`ActivatedRoute` stand-ins for the services the
 * harness pages inject (`NgxRouterService`).
 * @param {FakeHarnessApi} api The fake API returned by {@link createFakeHarnessApi}.
 * @return {Array<Provider>} The provider list.
 * @function harnessTestProviders
 */
export function harnessTestProviders(api: FakeHarnessApi): Provider[] {
  // Components reachable from the harness pages inject NgxRouterService,
  // which requires Router and ActivatedRoute. `Router` stays the real
  // `providedIn: 'root'` instance so `provideRouter`-based specs route for
  // real; `ActivatedRoute` has no root provider, so a routeless stand-in
  // supplies the param maps pages subscribe to.
  const routeStub = {
    snapshot: {
      params: {},
      queryParams: {},
      paramMap: convertToParamMap({}),
      queryParamMap: convertToParamMap({}),
    },
    paramMap: of(convertToParamMap({})),
    queryParamMap: of(convertToParamMap({})),
  };
  return [
    { provide: ActivatedRoute, useValue: routeStub },
    { provide: HarnessUiApi, useValue: api },
    { provide: TranslateService, useValue: createTranslateStub() },
  ];
}

/**
 * @description Mount a component under test with its inputs.
 * @summary Creates the fixture through `TestBed`, sets every entry of
 * `inputs` with `setInput`, and runs one change detection before returning.
 * @template T The component type.
 * @param {Type<T>} type The component class.
 * @param {Record<string, unknown>} [inputs] Input values set before the first detection.
 * @return {ComponentFixture<T>} The mounted fixture.
 * @function mountHarness
 */
export function mountHarness<T>(type: Type<T>, inputs: Record<string, unknown> = {}): ComponentFixture<T> {
  const fixture = TestBed.createComponent(type);
  for (const [key, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(key, value);
  }
  fixture.detectChanges();
  return fixture;
}

/**
 * @description The rendered root element of a mounted fixture.
 * @summary Casts `fixture.nativeElement` to `HTMLElement` for queries.
 * @template T The component type.
 * @param {ComponentFixture<T>} fixture The mounted fixture.
 * @return {HTMLElement} The fixture's host element.
 * @function harnessRoot
 */
export function harnessRoot<T>(fixture: ComponentFixture<T>): HTMLElement {
  return fixture.nativeElement as HTMLElement;
}

/**
 * Flushes the microtask that Angular 21's signal/`ngModel` pipeline schedules
 * and runs one more change detection.
 * @description Settle a fixture after mounting or dispatching an event.
 * @summary Awaits `whenStable` plus one microtask and runs change detection.
 * TestBed-based component specs that read `ngModel`-bound DOM values or
 * subscribe-then-render status text need this after mounting or dispatching
 * an event.
 * @template T The component type.
 * @param {ComponentFixture<T>} fixture The mounted fixture.
 * @return {Promise<void>} Resolves once the fixture is settled.
 * @function settleFixture
 */
export async function settleFixture<T>(fixture: ComponentFixture<T>): Promise<void> {
  await fixture.whenStable();
  await Promise.resolve();
  fixture.detectChanges();
}

/**
 * @description Collapse whitespace in a text node for assertions.
 * @summary Replaces every whitespace run with one space and trims the ends,
 * so assertions survive template line breaks.
 * @param {string|null|undefined} value The raw text.
 * @return {string} The normalized text.
 * @function normalizeText
 */
export function normalizeText(value: string | null | undefined): string {
  return (value ?? '').replace(/\s+/g, ' ').trim();
}

/**
 * Reads a component's declared source (including its inline `styles` block).
 *
 * jsdom does not apply Angular's emulated-encapsulation stylesheet to the
 * rendered tree and the jest preset drops inline `styles` from the compiled
 * component definition, so specs that need to assert a visual contract which
 * cannot be measured in jsdom (dash patterns, minimum heights, font floors)
 * read the component source instead of `getComputedStyle`.
 *
 * @param relativePath - repository-relative path to the `.component.ts` file.
 * @description Read a component's declared source, styles included.
 * @summary jsdom does not apply Angular's emulated-encapsulation stylesheet
 * to the rendered tree and the jest preset drops inline `styles` from the
 * compiled component definition, so specs that need to assert a visual
 * contract which cannot be measured in jsdom (dash patterns, minimum heights,
 * font floors) read the component source instead of `getComputedStyle`.
 * @return {string} The component source text.
 * @function componentStyles
 */
export function componentStyles(relativePath: string): string {
  return readFileSync(join(process.cwd(), relativePath), 'utf8');
}

/**
 * @description Find a button by its exact visible text.
 * @summary Queries every `button` under the fixture root and returns the one
 * whose normalized text equals `text`, or `null`.
 * @template T The component type.
 * @param {ComponentFixture<T>} fixture The mounted fixture.
 * @param {string} text The expected visible label.
 * @return {HTMLButtonElement|null} The button, or `null` when absent.
 * @function buttonByText
 */
export function buttonByText<T>(fixture: ComponentFixture<T>, text: string): HTMLButtonElement | null {
  return (
    (Array.from(harnessRoot(fixture).querySelectorAll('button')) as HTMLButtonElement[]).find(
      (button) => normalizeText(button.textContent) === text
    ) ?? null
  );
}

/**
 * Runs the WCAG A/AA axe rules against the mounted component and asserts there
 * are no violations.
 * @description Assert a mounted component passes axe-core WCAG A/AA.
 * @summary `color-contrast` is disabled because jsdom cannot resolve computed
 * colours; every other accessibility rule relevant to a component is
 * exercised for real. The host is temporarily attached to `document.body`
 * when it is not already in the document.
 * @param {HTMLElement} host The rendered component host.
 * @return {Promise<void>} Rejects the assertion when violations exist.
 * @function expectNoAxeViolations
 */
export async function expectNoAxeViolations(host: HTMLElement): Promise<void> {
  const attached = !document.body.contains(host);
  if (attached) document.body.appendChild(host);
  try {
    const results = await axe.run(host, {
      runOnly: {
        type: 'tag',
        values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'],
      },
      rules: { 'color-contrast': { enabled: false } },
    });
    const violations = results.violations.map((violation) => ({
      id: violation.id,
      impact: violation.impact,
      nodes: violation.nodes.map((node) => node.target),
    }));
    expect(violations).toEqual([]);
  } finally {
    if (attached) host.remove();
  }
}

/**
 * Lightweight stand-in for the CodeMirror-backed editor.
 * @description Stub of the code editor child used by the workspaces spec.
 * @summary Renders the current code and its aria label in a `pre` so specs
 * can assert editor state without loading CodeMirror.
 * @class StubCodeEditorComponent
 */
@Component({
  selector: 'ngx-decaf-code-editor',
  standalone: true,
  template: `<pre class="stub-code-editor" [attr.aria-label]="ariaLabel">{{ code }}</pre>`,
})
export class StubCodeEditorComponent {
  @Input() mode = 'code';
  @Input() code = '';
  @Input() ariaLabel: string | null = null;
  @Input() placeholder: string | null = null;
}

/**
 * Lightweight stand-in for the Ionic terminal surface.
 * @description Stub of the terminal surface child used by the workspaces spec.
 * @summary Renders the title in a `role="log"` element, mirroring the real
 * surface's disabled and aria-label wiring.
 * @class StubTerminalSurfaceComponent
 */
@Component({
  selector: 'ngx-decaf-terminal-surface',
  standalone: true,
  template: `<div class="stub-terminal" role="log" [attr.aria-label]="title" [attr.aria-disabled]="disabled">
    {{ title }}
  </div>`,
})
export class StubTerminalSurfaceComponent {
  @Input() interactions: unknown[] = [];
  @Input() title = '';
  @Input() disabled = false;
}

/**
 * Lightweight stand-in for `ngx-decaf-kanban-board` used only where the real CDK
 * drag-drop surface is irrelevant to the page shell under test.
 * @description Stub of the kanban board child used by the harness board spec.
 * @summary Renders the columns' tasks as buttons, keeps the loading/empty
 * states, and re-emits `taskSelectedEvent` so the page shell's selection wiring is
 * exercised without the CDK drag-drop surface.
 * @class StubKanbanBoardComponent
 */
@Component({
  selector: 'ngx-decaf-kanban-board',
  standalone: true,
  template: `
    <div class="stub-kanban" [attr.aria-busy]="loading" [attr.aria-label]="label">
      @if (loading) {
        <p class="stub-kanban__loading" role="status">{{ loadingMessage }}</p>
      } @else if (!items.length) {
        <p class="stub-kanban__empty" role="status">{{ emptyMessage }}</p>
      } @else {
        <ul class="stub-kanban__items" role="list">
          @for (item of items; track $index) {
            <li class="stub-kanban__item">
              <button type="button" class="stub-kanban__card" (click)="select(item)">
                {{ titleOf(item) }}
              </button>
            </li>
          }
        </ul>
      }
    </div>
  `,
})
export class StubKanbanBoardComponent {
  @Input() items: TaskView[] = [];
  @Input() config: { title?: (task: TaskView) => string } | null = null;
  @Input() selectedId: string | null = null;
  @Input() loading = false;
  @Input() disabled = false;
  @Input() emptyMessage = '';
  @Input() loadingMessage = '';
  @Input() label = '';
  @Output() taskSelectedEvent = new EventEmitter<{ task: TaskView }>();
  @Output() selectionClearedEvent = new EventEmitter<void>();
  @Output() taskMovedEvent = new EventEmitter<unknown>();
  @Output() taskMoveRejectedEvent = new EventEmitter<unknown>();

  titleOf(item: TaskView): string {
    return this.config?.title?.(item) ?? item.title;
  }

  select(item: TaskView): void {
    this.taskSelectedEvent.emit({ task: item });
  }
}
