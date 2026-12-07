/**
 * @module for-angular/app/pages/feature-flags/feature-flags.page.spec
 * @summary SAA-2446 `/feature-flags` demo page contract (manifest v6.5).
 * @description Proves the page drives real rendering-engine decisions: feature
 * gates (`@featureFlag`, `@featureRender`, `@featureHide`) always render-deny the
 * host, while the baseline `@hideFor`/`@hideOn` gates stay DOM-hide and keep the
 * control, validator and submitted value. The spec also covers stacked-gate order
 * independence, `match:"any"`/`match:"all"` composition, unknown-flag and
 * not-ready evaluation details, and the in-memory provider identity.
 */
import { TestBed } from '@angular/core/testing';
import { OperationKeys } from '@decaf-ts/db-decorators';
import { FeatureFlagRuntime } from '@decaf-ts/integrations/feature-flags';
import { RenderingEngine } from '@decaf-ts/ui-decorators';
import { FeatureFlagsFormDemoModel } from './feature-flags.models';
import { FeatureFlagsPage } from './feature-flags.page';
import type { FeatureFlagDemoKey } from 'src/app/services/feature-flag-demo.service';

interface VisibilityDecision {
  hidden?: boolean;
}

interface ChildDefinition {
  props?: Record<string, unknown> & { visibility?: VisibilityDecision };
  children?: ChildDefinition[];
}

interface FieldDefinitionLike {
  renderSatisfied?: boolean;
  hideSatisfied?: boolean;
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

interface FeatureFlagsPageInternals {
  engine: {
    getDecorators(model: unknown, globals: Record<string, unknown>): FieldDefinitionLike;
  };
  ready(): boolean;
  baselineDenied(): boolean;
  operationIsDelete(): boolean;
  flags(): Record<FeatureFlagDemoKey, boolean>;
  providerName: string;
  defaultProviderName: string;
  classDef(): FieldDefinitionLike;
  fieldDef(): FieldDefinitionLike;
  stackDef(): FieldDefinitionLike;
  composeDef(): FieldDefinitionLike;
  baselineDef(): FieldDefinitionLike;
  operationDef(): FieldDefinitionLike;
  formState(): FormStateLike;
  evaluationDetails(): EvaluationRowLike[];
  unknownFlagDetails(): BooleanDetailsLike | undefined;
  notReadyDetails: BooleanDetailsLike;
  submitted(): { valid: boolean; payload: Record<string, unknown> } | null;
  ngOnInit(): Promise<void>;
  toggleFlag(key: FeatureFlagDemoKey): Promise<void>;
  toggleBaseline(): void;
  toggleOperation(): void;
  submitForm(): void;
  childrenOf(def: FieldDefinitionLike | undefined): ChildDefinition[];
  childName(child: ChildDefinition): string;
  isHidden(child: ChildDefinition): boolean;
}

const FEATURE_FLAG_GLOBALS = {
  operation: OperationKeys.CREATE,
  namespaces: ['feature-demo:hide'],
};

// Every `new NgxRenderingEngine()` registers under the "angular" flavour and the
// base engine throws on a duplicate registration. The page constructs its own
// engine, so tests that build more than one page must drop the cached instance
// between cases.
function resetRenderingEngineCache(): void {
  const cache = (RenderingEngine as unknown as { cache: Record<string, unknown> }).cache;
  for (const key of Object.keys(cache)) delete cache[key];
}

function createPage(): FeatureFlagsPageInternals {
  return TestBed.runInInjectionContext(
    () => new FeatureFlagsPage()
  ) as unknown as FeatureFlagsPageInternals;
}

async function createInitializedPage(): Promise<FeatureFlagsPageInternals> {
  const page = createPage();
  await page.ngOnInit();
  return page;
}

function childNamed(def: FieldDefinitionLike | undefined, name: string): ChildDefinition | undefined {
  return (def?.children ?? []).find((child) => child?.props?.['name'] === name);
}

function childNames(def: FieldDefinitionLike | undefined): string[] {
  return (def?.children ?? [])
    .map((child) => `${child?.props?.['name'] ?? ''}`)
    .filter((name) => name.length > 0);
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

describe('FeatureFlagsPage — manifest v6.5 demo contract (SAA-2446)', () => {
  beforeEach(() => {
    resetRenderingEngineCache();
    TestBed.configureTestingModule({});
  });

  afterEach(() => {
    FeatureFlagRuntime.reset();
    TestBed.resetTestingModule();
  });

  describe('initialization and provider', () => {
    it('initializes the builtin in-memory provider and turns ready on', async () => {
      const page = createPage();
      expect(page.ready()).toBe(false);

      await page.ngOnInit();

      expect(page.ready()).toBe(true);
      expect(page.providerName).toBe('decaf-in-memory');
      expect(page.defaultProviderName).toBe('decaf-environment');
      expect(page.baselineDenied()).toBe(true);
      expect(page.operationIsDelete()).toBe(false);
      expect(Object.values(page.flags()).every((value) => value === true)).toBe(true);
    });
  });

  describe('class-level @featureFlag gate', () => {
    it('render-denies the whole class when demo.class is off and restores it when on', async () => {
      const page = await createInitializedPage();
      expect(page.classDef().renderSatisfied).toBe(true);
      expect(childNames(page.classDef())).toEqual(['classField']);

      await page.toggleFlag('demo.class');
      expect(page.classDef().renderSatisfied).toBe(false);
      expect(page.classDef().children).toBeUndefined();

      await page.toggleFlag('demo.class');
      expect(page.classDef().renderSatisfied).toBe(true);
      expect(childNames(page.classDef())).toEqual(['classField']);
    });
  });

  describe('field-level feature gates are render gates', () => {
    it('removes and restores each gated field independently while keeping the ungated field', async () => {
      const page = await createInitializedPage();
      expect(childNames(page.fieldDef())).toEqual([
        'flagField',
        'renderField',
        'hideAliasField',
        'alwaysField',
      ]);

      const gated: Array<[FeatureFlagDemoKey, string]> = [
        ['demo.field', 'flagField'],
        ['demo.render', 'renderField'],
        ['demo.hideAlias', 'hideAliasField'],
      ];

      for (const [key, field] of gated) {
        await page.toggleFlag(key);
        expect(childNamed(page.fieldDef(), field)).toBeUndefined();
        expect(childNamed(page.fieldDef(), 'alwaysField')).toBeDefined();

        await page.toggleFlag(key);
        expect(childNamed(page.fieldDef(), field)).toBeDefined();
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
        const page = await createInitializedPage();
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

    it.each(combos)(
      'compose.a=$a / compose.b=$b => anyField=$any allField=$all',
      async ({ a, b, any, all }) => {
        const page = await createInitializedPage();
        await applyFlags(page, { 'demo.compose.a': a, 'demo.compose.b': b });

        const def = page.composeDef();
        expect(childNamed(def, 'anyField') !== undefined).toBe(any);
        expect(childNamed(def, 'allField') !== undefined).toBe(all);
        expect(childNamed(def, 'alwaysField')).toBeDefined();
      }
    );
  });

  describe('baseline hide vs render', () => {
    it('keeps the hide-denied required field in the tree but out of the form, and removes the render-denied field', async () => {
      const page = await createInitializedPage();
      expect(page.baselineDenied()).toBe(true);

      const def = page.baselineDef();
      const hiddenChild = childNamed(def, 'hiddenRequired');
      expect(hiddenChild).toBeDefined();
      // Contract v2: @hideFor is a visibility gate, never an authored `hidden`.
      expect(hiddenChild?.props?.visibility?.hidden).toBe(true);
      expect(hiddenChild?.props?.['hidden']).toBeUndefined();
      expect(childNamed(def, 'renderRequired')).toBeUndefined();
      expect(childNamed(def, 'alwaysField')).toBeDefined();

      const formState = page.formState();
      expect(formState.controls).not.toContain('hiddenRequired');
      expect(formState.controls).not.toContain('renderRequired');
      expect(formState.value).not.toHaveProperty('hiddenRequired');
      expect(formState.value).not.toHaveProperty('renderRequired');
    });

    it('restores the render-denied field and un-hides the hidden field when the baseline is allowed', async () => {
      const page = await createInitializedPage();

      page.toggleBaseline();
      expect(page.baselineDenied()).toBe(false);

      const def = page.baselineDef();
      const hiddenChild = childNamed(def, 'hiddenRequired');
      expect(hiddenChild).toBeDefined();
      expect(hiddenChild?.props?.visibility?.hidden).toBe(false);
      expect(hiddenChild?.props?.['hidden']).toBeUndefined();
      expect(childNamed(def, 'renderRequired')).toBeDefined();

      const formState = page.formState();
      expect(formState.controls).toEqual(
        expect.arrayContaining(['hiddenRequired', 'renderRequired'])
      );
    });

    it('stays a DOM-hide for @hideOn when the operation is DELETE', async () => {
      const page = await createInitializedPage();

      const create = page.operationDef();
      const createField = childNamed(create, 'operationField');
      expect(createField).toBeDefined();
      expect(createField?.props?.visibility?.hidden).toBe(false);

      page.toggleOperation();
      expect(page.operationIsDelete()).toBe(true);

      const del = page.operationDef();
      const deleteField = childNamed(del, 'operationField');
      expect(deleteField).toBeDefined();
      // Contract v2: @hideOn keeps the authored operations array verbatim on
      // props.hidden; the resolved decision is props.visibility.hidden.
      expect(deleteField?.props?.['hidden']).toEqual(['delete']);
      expect(deleteField?.props?.visibility?.hidden).toBe(true);
    });
  });

  describe('feature-flag form field participation', () => {
    it('removes the flag-gated control, value and submitted payload when demo.form.flag is off', async () => {
      const page = await createInitializedPage();
      expect(page.formState().controls).toContain('flagRequired');

      await page.toggleFlag('demo.form.flag');

      const def = page.engine.getDecorators(
        new FeatureFlagsFormDemoModel(),
        FEATURE_FLAG_GLOBALS
      );
      expect(childNames(def)).not.toContain('flagRequired');

      const formState = page.formState();
      expect(formState.controls).not.toContain('flagRequired');
      expect(formState.value).not.toHaveProperty('flagRequired');

      page.submitForm();
      expect(page.submitted()?.payload).not.toHaveProperty('flagRequired');
    });
  });

  describe('submission drops hidden and render-gated controls', () => {
    it('submits a payload without hiddenRequired or renderRequired', async () => {
      const page = await createInitializedPage();

      page.submitForm();
      const submitted = page.submitted();
      expect(submitted).not.toBeNull();
      expect(typeof submitted?.valid).toBe('boolean');

      const payload = submitted?.payload ?? {};
      // Option B: the hide-gated required control is rendered hidden but does not
      // participate; the render-gated control contributes no key at all.
      expect(payload).not.toHaveProperty('hiddenRequired');
      expect(payload).not.toHaveProperty('renderRequired');
      expect(payload).toHaveProperty('flagRequired');
      expect(payload).toHaveProperty('alwaysField');
    });
  });

  describe('evaluation details', () => {
    it('reports FLAG_NOT_FOUND for an unknown key with its default value', async () => {
      const page = await createInitializedPage();

      const details = page.unknownFlagDetails();
      expect(details?.value).toBe(true);
      expect(details?.errorCode).toBe('FLAG_NOT_FOUND');
    });

    it('reports PROVIDER_NOT_READY for an uninitialised engine', async () => {
      const page = await createInitializedPage();

      expect(page.notReadyDetails.errorCode).toBe('PROVIDER_NOT_READY');
      expect(page.notReadyDetails.value).toBe(false);
    });

    it('exposes a live evaluation row per demo flag that tracks the current value', async () => {
      const page = await createInitializedPage();
      const before = page.evaluationDetails().find((row) => row.key === 'demo.class');
      expect(before?.value).toBe(true);

      await page.toggleFlag('demo.class');
      const after = page.evaluationDetails().find((row) => row.key === 'demo.class');
      expect(after?.value).toBe(false);
    });
  });
});
