/**
 * @module app/pages/feature-flags/feature-flags.page.spec
 * @description `/feature-flags` demo page contract aligned with our boolean `hidden`/`includeHidden`
 * visibility contract (`@decaf-ts/ui-decorators` 1.4.0 + `resolveDefinitionVisibility`).
 */
import { readFileSync } from 'fs';
import { join } from 'path';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { OperationKeys } from '@decaf-ts/db-decorators';
import { FeatureFlagRuntime } from '@decaf-ts/integrations/feature-flags';
import { TranslateLoader, TranslateModule } from '@ngx-translate/core';
import { I18nFakeLoader } from '../../../lib/i18n';
import type { KeyValue } from '../../../lib/shared/types';
import type { FeatureFlagDemoKey } from '../../services/feature-flag-demo.service';
import { FeatureFlagsFormDemoModel } from './feature-flags.models';
import { FeatureFlagsPage } from './feature-flags.page';

interface ChildDefinition {
  props?: Record<string, unknown> & { visibility?: { hidden?: boolean } };
  children?: ChildDefinition[];
}

interface FieldDefinitionLike {
  renderSatisfied?: boolean;
  props?: Record<string, unknown>;
  children?: ChildDefinition[];
}

interface FormStateLike {
  form: { controls: Record<string, unknown>; value: Record<string, unknown>; valid: boolean };
  controls: string[];
  value: Record<string, unknown>;
  valid: boolean;
}

interface EvaluationRowLike {
  key: string;
  value: boolean | undefined;
  reason: string;
  errorCode: string;
}

interface BooleanDetailsLike {
  value: boolean;
  reason?: string;
  errorCode?: string;
}

interface VisibleResultLike {
  visible: Array<{ child: KeyValue; hidden: boolean }>;
  skippedCount: number;
}

interface FeatureFlagsPageInternals {
  engine: {
    getDecorators(model: unknown, globals: Record<string, unknown>): FieldDefinitionLike;
  };
  ready(): boolean;
  baselineDenied(): boolean;
  operationIsDelete(): boolean;
  includeHidden(): boolean;
  flags(): Record<FeatureFlagDemoKey, boolean>;
  providerName: string;
  defaultProviderName: string;
  classDef(): FieldDefinitionLike;
  fieldDef(): FieldDefinitionLike;
  stackDef(): FieldDefinitionLike;
  composeDef(): FieldDefinitionLike;
  baselineDef(): FieldDefinitionLike;
  operationDef(): FieldDefinitionLike;
  baselineVisible(): VisibleResultLike;
  operationVisible(): VisibleResultLike;
  formState(): FormStateLike;
  evaluationDetails(): EvaluationRowLike[];
  unknownFlagDetails(): BooleanDetailsLike | undefined;
  notReadyDetails: BooleanDetailsLike;
  submitted(): { valid: boolean; payload: Record<string, unknown> } | null;
  ngOnInit(): Promise<void>;
  toggleFlag(key: FeatureFlagDemoKey): Promise<void>;
  toggleBaseline(): void;
  toggleOperation(): void;
  toggleIncludeHidden(): void;
  submitForm(): void;
  isHidden(child: ChildDefinition, operation?: string): boolean;
}

const FEATURE_FLAG_GLOBALS = {
  operation: OperationKeys.CREATE,
  namespaces: ['feature-demo:hide'],
};

function childNamed(def: FieldDefinitionLike | undefined, name: string): ChildDefinition | undefined {
  return (def?.children ?? []).find((child) => child?.props?.['name'] === name);
}

function childNames(def: FieldDefinitionLike | undefined): string[] {
  return (def?.children ?? []).map((child) => `${child?.props?.['name'] ?? ''}`).filter((name) => name.length > 0);
}

async function applyFlags(
  page: FeatureFlagsPageInternals,
  desired: Partial<Record<FeatureFlagDemoKey, boolean>>
): Promise<void> {
  for (const [key, value] of Object.entries(desired) as Array<[FeatureFlagDemoKey, boolean]>) {
    if (page.flags()[key] !== value) {
      await page.toggleFlag(key);
    }
  }
}

describe('FeatureFlagsPage — Page contract', () => {
  let fixture: ComponentFixture<FeatureFlagsPage>;
  let page: FeatureFlagsPageInternals;
  let host: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        FeatureFlagsPage,
        TranslateModule.forRoot({ loader: { provide: TranslateLoader, useClass: I18nFakeLoader } }),
      ],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(FeatureFlagsPage);
    page = fixture.componentInstance as unknown as FeatureFlagsPageInternals;
    host = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
    await vi.waitFor(() => {
      expect(page.ready()).toBe(true);
    });
    fixture.detectChanges();
  });

  afterEach(() => {
    FeatureFlagRuntime.reset();
    TestBed.resetTestingModule();
  });

  describe('initialization and provider', () => {
    it('initializes the builtin in-memory provider and renders the page shell', () => {
      expect(page.ready()).toBe(true);
      expect(page.providerName).toBe('decaf-in-memory');
      expect(page.defaultProviderName).toBe('decaf-environment');
      expect(page.baselineDenied()).toBe(true);
      expect(page.operationIsDelete()).toBe(false);
      expect(page.includeHidden()).toBe(false);
      expect(Object.values(page.flags()).every((value) => value === true)).toBe(true);
      expect(host.querySelector('[data-testid="feature-flags-page"]')).not.toBeNull();
      expect(host.querySelector('[data-testid="feature-flags-title"]')).not.toBeNull();
      expect(host.querySelector('[data-testid="ff-panel"]')).not.toBeNull();
    });
  });

  describe('class-level @featureFlag gate', () => {
    it('render-denies the whole class when demo.class is off and restores it when on', async () => {
      expect(page.classDef().renderSatisfied).toBe(true);
      expect(childNames(page.classDef())).toEqual(['classField']);

      await page.toggleFlag('demo.class');
      fixture.detectChanges();
      expect(page.classDef().renderSatisfied).toBe(false);
      expect(page.classDef().children).toBeUndefined();
      expect(host.querySelector('[data-testid="ff-class-host"]')).toBeNull();

      await page.toggleFlag('demo.class');
      fixture.detectChanges();
      expect(page.classDef().renderSatisfied).toBe(true);
      expect(childNames(page.classDef())).toEqual(['classField']);
      expect(host.querySelector('[data-testid="ff-class-host"]')).not.toBeNull();
    });
  });

  describe('field-level feature gates are render gates', () => {
    it('removes and restores each gated field independently while keeping the ungated field', async () => {
      expect(childNames(page.fieldDef())).toEqual(['flagField', 'renderField', 'hideAliasField', 'alwaysField']);

      const gated: Array<[FeatureFlagDemoKey, string]> = [
        ['demo.field', 'flagField'],
        ['demo.render', 'renderField'],
        ['demo.hideAlias', 'hideAliasField'],
      ];

      for (const [key, field] of gated) {
        await page.toggleFlag(key);
        fixture.detectChanges();
        expect(childNamed(page.fieldDef(), field)).toBeUndefined();
        expect(host.querySelector(`[data-testid="ff-field-${field}"]`)).toBeNull();
        expect(childNamed(page.fieldDef(), 'alwaysField')).toBeDefined();

        await page.toggleFlag(key);
        fixture.detectChanges();
        expect(childNamed(page.fieldDef(), field)).toBeDefined();
        expect(host.querySelector(`[data-testid="ff-field-${field}"]`)).not.toBeNull();
      }
    });
  });

  describe('stacked feature gates are order independent (AND)', () => {
    const combos: Array<{ a: boolean; b: boolean; present: boolean }> = [
      { a: true, b: true, present: true },
      { a: false, b: false, present: false },
      { a: false, b: true, present: false },
      { a: true, b: false, present: false },
    ];

    it.each(combos)(
      'stack.a=$a / stack.b=$b keeps forwardStack and reverseStack in lockstep',
      async ({ a, b, present }) => {
        await applyFlags(page, { 'demo.stack.a': a, 'demo.stack.b': b });

        const def = page.stackDef();
        expect(childNamed(def, 'forwardStack') !== undefined).toBe(present);
        expect(childNamed(def, 'reverseStack') !== undefined).toBe(present);
        expect(childNamed(def, 'alwaysField')).toBeDefined();
      }
    );
  });

  describe('composition — match any vs match all', () => {
    const combos: Array<{ a: boolean; b: boolean; any: boolean; all: boolean }> = [
      { a: true, b: true, any: true, all: true },
      { a: true, b: false, any: true, all: false },
      { a: false, b: true, any: true, all: false },
      { a: false, b: false, any: false, all: false },
    ];

    it.each(combos)('compose.a=$a / compose.b=$b => anyField=$any allField=$all', async ({ a, b, any, all }) => {
      await applyFlags(page, { 'demo.compose.a': a, 'demo.compose.b': b });

      const def = page.composeDef();
      expect(childNamed(def, 'anyField') !== undefined).toBe(any);
      expect(childNamed(def, 'allField') !== undefined).toBe(all);
      expect(childNamed(def, 'alwaysField')).toBeDefined();
    });
  });

  describe('baseline boolean hidden and includeHidden contract', () => {
    it('omits boolean props.hidden fields from DOM and form by default when includeHidden is false', () => {
      expect(page.baselineDenied()).toBe(true);
      expect(page.includeHidden()).toBe(false);

      const def = page.baselineDef();
      const hiddenChild = childNamed(def, 'hiddenRequired');
      expect(hiddenChild).toBeDefined();
      // @hideFor is a visibility gate; authored `hidden` is never emitted.
      expect(hiddenChild?.props?.visibility?.hidden).toBe(true);
      expect(hiddenChild?.props?.['hidden']).toBeUndefined();
      expect(page.isHidden(hiddenChild!)).toBe(true);
      expect(childNamed(def, 'renderRequired')).toBeUndefined();
      expect(childNamed(def, 'alwaysField')).toBeDefined();

      expect(page.baselineVisible().skippedCount).toBe(1);
      expect(host.querySelector('[data-testid="ff-baseline-hiddenRequired"]')).toBeNull();
      expect(host.querySelector('[data-testid="ff-baseline-alwaysField"]')).not.toBeNull();

      const formState = page.formState();
      expect(formState.controls).not.toContain('hiddenRequired');
      expect(formState.controls).not.toContain('renderRequired');
      expect(formState.value).not.toHaveProperty('hiddenRequired');
      expect(formState.value).not.toHaveProperty('renderRequired');
    });

    it('creates hidden DOM nodes with dcf-hidden and includes form participation when includeHidden is true', () => {
      page.toggleIncludeHidden();
      fixture.detectChanges();
      expect(page.includeHidden()).toBe(true);

      const hiddenEl = host.querySelector('[data-testid="ff-baseline-hiddenRequired"]') as HTMLElement | null;
      expect(hiddenEl).not.toBeNull();
      expect(hiddenEl?.hasAttribute('hidden')).toBe(true);
      expect(hiddenEl?.classList.contains('dcf-hidden')).toBe(true);

      const formState = page.formState();
      expect(formState.controls).toContain('hiddenRequired');
      expect(formState.controls).not.toContain('renderRequired');
      expect(formState.value['hiddenRequired']).toBe('kept-hidden-value');
    });

    it('restores the render-denied field and un-hides the hidden field when the baseline is allowed', () => {
      page.toggleBaseline();
      fixture.detectChanges();
      expect(page.baselineDenied()).toBe(false);

      const def = page.baselineDef();
      const hiddenChild = childNamed(def, 'hiddenRequired');
      expect(hiddenChild).toBeDefined();
      expect(hiddenChild?.props?.visibility?.hidden).toBe(false);
      expect(hiddenChild?.props?.['hidden']).toBeUndefined();
      expect(page.isHidden(hiddenChild!)).toBe(false);
      expect(childNamed(def, 'renderRequired')).toBeDefined();

      const formState = page.formState();
      expect(formState.controls).toEqual(expect.arrayContaining(['hiddenRequired', 'renderRequired']));
    });

    it('applies boolean props.hidden on @hideOn when the operation is DELETE', () => {
      const create = page.operationDef();
      const createField = childNamed(create, 'operationField');
      expect(createField).toBeDefined();
      expect(createField?.props?.visibility?.hidden).toBe(false);
      expect(page.isHidden(createField!, OperationKeys.CREATE)).toBe(false);
      expect(host.querySelector('[data-testid="ff-operation-operationField"]')).not.toBeNull();

      page.toggleOperation();
      fixture.detectChanges();
      expect(page.operationIsDelete()).toBe(true);

      const del = page.operationDef();
      const deleteField = childNamed(del, 'operationField');
      expect(deleteField).toBeDefined();
      // @hideOn resolves into visibility.hidden; authored `hidden` is never emitted.
      expect(deleteField?.props?.['hidden']).toBeUndefined();
      expect(deleteField?.props?.visibility?.hidden).toBe(true);
      expect(page.isHidden(deleteField!, OperationKeys.DELETE)).toBe(true);
      expect(page.operationVisible().skippedCount).toBe(1);
      expect(host.querySelector('[data-testid="ff-operation-operationField"]')).toBeNull();
    });
  });

  describe('feature-flag form field participation', () => {
    it('removes the flag-gated control, value and submitted payload when demo.form.flag is off', async () => {
      expect(page.formState().controls).toContain('flagRequired');

      await page.toggleFlag('demo.form.flag');

      const def = page.engine.getDecorators(new FeatureFlagsFormDemoModel(), FEATURE_FLAG_GLOBALS);
      expect(childNames(def)).not.toContain('flagRequired');

      const formState = page.formState();
      expect(formState.controls).not.toContain('flagRequired');
      expect(formState.value).not.toHaveProperty('flagRequired');

      page.submitForm();
      fixture.detectChanges();
      expect(page.submitted()?.payload).not.toHaveProperty('flagRequired');
      expect(host.querySelector('[data-testid="ff-form-payload"]')).not.toBeNull();
    });
  });

  describe('submission drops hidden and render-gated controls unless includeHidden', () => {
    it('submits a payload without hiddenRequired or renderRequired by default', () => {
      page.submitForm();
      const submitted = page.submitted();
      expect(submitted).not.toBeNull();
      expect(submitted?.valid).toBe(true);

      const payload = submitted?.payload ?? {};
      expect(payload).not.toHaveProperty('hiddenRequired');
      expect(payload).not.toHaveProperty('renderRequired');
      expect(payload).toHaveProperty('flagRequired', 'flagged-value');
      expect(payload).toHaveProperty('alwaysField', 'always-value');
    });

    it('submits hiddenRequired when includeHidden is enabled', () => {
      page.toggleIncludeHidden();
      page.submitForm();
      const payload = page.submitted()?.payload ?? {};
      expect(payload).toHaveProperty('hiddenRequired', 'kept-hidden-value');
      expect(payload).not.toHaveProperty('renderRequired');
    });
  });

  describe('evaluation details', () => {
    it('reports FLAG_NOT_FOUND for an unknown key with its default value', () => {
      const details = page.unknownFlagDetails();
      expect(details?.value).toBe(true);
      expect(details?.errorCode).toBe('FLAG_NOT_FOUND');
    });

    it('reports PROVIDER_NOT_READY for an uninitialised engine', () => {
      expect(page.notReadyDetails.errorCode).toBe('PROVIDER_NOT_READY');
      expect(page.notReadyDetails.value).toBe(false);
    });

    it('exposes a live evaluation row per demo flag that tracks the current value', async () => {
      const before = page.evaluationDetails().find((row) => row.key === 'demo.class');
      expect(before?.value).toBe(true);

      await page.toggleFlag('demo.class');
      const after = page.evaluationDetails().find((row) => row.key === 'demo.class');
      expect(after?.value).toBe(false);
    });
  });

  describe('accessibility contract', () => {
    it('avoids nested main landmarks inside ion-content and preserves sequential heading levels', () => {
      expect(host.querySelector('ion-content main')).toBeNull();
      const headings = Array.from(host.querySelectorAll('[role="heading"]')).map((el) => el.getAttribute('aria-level'));
      expect(headings[0]).toBe('1');
      expect(headings.slice(1).every((level) => level === '2')).toBe(true);
    });

    it('uses core.css-safe dark surfaces and default AA light-fill badges across themes', async () => {
      const fieldItems = Array.from(host.querySelectorAll('[data-testid^="ff-field-"]'));
      expect(fieldItems.length).toBeGreaterThan(0);
      for (const item of fieldItems) {
        expect(item.classList.contains('dark:bg-gray-800')).toBe(true);
        expect(item.classList.contains('dark:bg-white/[0.04]')).toBe(false);
      }

      const valueBadgeSpan = host.querySelector('[data-testid="ff-value-demo-class"] span');
      expect(valueBadgeSpan?.classList.contains('bg-success-50')).toBe(true);
      expect(valueBadgeSpan?.classList.contains('text-success-700')).toBe(true);

      const skippedBadgeSpan = host.querySelector('[data-testid="ff-baseline-skipped"] span');
      expect(skippedBadgeSpan?.classList.contains('bg-warning-50')).toBe(true);
      expect(skippedBadgeSpan?.classList.contains('text-warning-700')).toBe(true);

      await page.toggleFlag('demo.class');
      fixture.detectChanges();
      const classRenderSpan = host.querySelector('[data-testid="ff-class-render"] span');
      expect(classRenderSpan?.classList.contains('bg-error-50')).toBe(true);
      expect(classRenderSpan?.classList.contains('text-error-600')).toBe(true);
    });

    it('exposes live regions and table header scopes with an accessible table label', () => {
      const classRenderSpan = host.querySelector('[data-testid="ff-class-render"] span');
      expect(classRenderSpan?.getAttribute('aria-live')).toBe('polite');
      expect(host.querySelectorAll('[aria-live="polite"]').length).toBeGreaterThanOrEqual(5);

      const table = host.querySelector('table[data-testid="ff-eval-details"]');
      expect(table?.getAttribute('aria-labelledby')).toBe('ff-eval-heading');
      expect(host.querySelector('#ff-eval-heading')).not.toBeNull();

      const colHeaders = Array.from(table?.querySelectorAll('thead th') ?? []);
      expect(colHeaders).toHaveLength(4);
      expect(colHeaders.every((th) => th.getAttribute('scope') === 'col')).toBe(true);

      const rowHeaders = Array.from(table?.querySelectorAll('tbody th') ?? []);
      expect(rowHeaders.length).toBeGreaterThan(0);
      expect(rowHeaders.every((th) => th.getAttribute('scope') === 'row')).toBe(true);
    });

    it('keeps @decaf-ts/integrations out of the dev-server prebundle so feature-flag gates share one metadata registry (BUG-08-12-2026-07)', () => {
      const angularJson = JSON.parse(
        readFileSync(join(process.cwd(), 'angular.json'), 'utf8').replace(/^\s*\/\/.*$/gm, '')
      ) as {
        projects: Record<string, { architect: Record<string, { options?: { prebundle?: { exclude?: string[] } } }> }>;
      };
      const exclude = angularJson.projects['for-angular-app']?.architect['serve']?.options?.prebundle?.exclude ?? [];
      // A prebundled integrations copy inlines its own @decaf-ts/decoration, so @featureFlag writes gates
      // into a registry that ui-decorators never reads and the toggled gate never changes.
      expect(exclude).toContain('@decaf-ts/integrations');
      expect(exclude).toContain('@decaf-ts/decoration');
    });

    it('loads prebuilt main.scss (core.css) before live tailwind.css so dark-only app utilities win (BUG-08-12-2026-05)', () => {
      const angularJson = JSON.parse(
        readFileSync(join(process.cwd(), 'angular.json'), 'utf8').replace(/^\s*\/\/.*$/gm, '')
      ) as {
        projects: Record<string, { architect: Record<string, { options?: { styles?: string[] } }> }>;
      };
      const targets: Array<[string, string[] | undefined]> = [
        ['for-angular-app:build', angularJson.projects['for-angular-app']?.architect['build']?.options?.styles],
        ['for-angular:storybook', angularJson.projects['for-angular']?.architect['storybook']?.options?.styles],
        [
          'for-angular:build-storybook',
          angularJson.projects['for-angular']?.architect['build-storybook']?.options?.styles,
        ],
      ];

      for (const [name, styles] of targets) {
        expect(styles, name).toBeDefined();
        const mainIdx = styles!.indexOf('src/assets/main.scss');
        const tailwindIdx = styles!.indexOf('src/tailwind.css');
        expect(mainIdx, `${name} includes main.scss`).toBeGreaterThanOrEqual(0);
        expect(tailwindIdx, `${name} includes tailwind.css`).toBeGreaterThan(mainIdx);
      }

      // core.css repeats base utilities such as .bg-gray-50; with it loaded first the live compile wins.
      const coreCss = readFileSync(join(process.cwd(), 'src/assets/core.css'), 'utf8');
      expect(coreCss).toContain('.bg-gray-50{');
    });
  });
});
