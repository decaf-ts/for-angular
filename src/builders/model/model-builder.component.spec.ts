/**
 * @module builders/model/model-builder.component.spec
 * @description Behaviour contracts of the model builder component.
 * @summary Covers the full parity surface: property reordering (drag and keyboard, order
 * numbers in lockstep with the built model's explicit `@uiorder` decorators), the
 * `structuredOutputChangeEvent` emit contract, the primary-key semantics (P1-P3), per-property
 * default values (D1-D3), the decorator toggles and metadata cleanup (T1-T5), the
 * model-settings parity (M1-M4), the input model loading (L1-L3) and the child models
 * (C1-C3), plus the a11y contracts (C20-C23) and the i18n key contract.
 */

import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import type { ComponentFixture } from '@angular/core/testing';
import { vi } from 'vitest';
import { readFileSync } from 'fs';
import { join } from 'path';
import { provideRouter } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { provideTestEngine, useEnglishTranslations } from '../../tests/TestEngine';
import { Model } from '@decaf-ts/decorator-validation';
import { email, model, required } from '@decaf-ts/decorator-validation';
import { type ModelArg } from '@decaf-ts/decorator-validation';
import { pk } from '@decaf-ts/core';
import type { Constructor } from '@decaf-ts/decoration';
import { DecorationKeys, Metadata } from '@decaf-ts/decoration';
import { DBKeys, OperationKeys } from '@decaf-ts/db-decorators';
import { hideOn, uielement, uilayoutprop, uilistprop, uimodel, UIKeys, uiorder } from '@decaf-ts/ui-decorators';
import { DcfModelBuilderComponent } from './model-builder.component';
import { ModelBuilderBlacklist } from './theme';
import {
  DcfCardComponent,
  DcfCheckboxComponent,
  DcfCrudFieldComponent,
  DcfCrudFormComponent,
  DcfCrudWizardComponent,
  DcfFieldsetComponent,
  DcfFileUploadComponent,
  DcfInputFieldComponent,
  DcfListComponent,
  DcfSearchbarComponent,
  DcfSelectComponent,
  DcfTextAreaComponent,
} from '@decaf-ts/for-angular';
import libEn from '../../lib/i18n/data/en.json';
import libPt from '../../lib/i18n/data/pt.json';
import { expectThemeOverrideRendered } from '../../lib/shared/theme-testing';

/**
 * Reads the explicit `@uiorder` value the built model carries for one property.
 * @param model - Built model instance.
 * @param propName - Property name.
 * @return The order value (`number`, `'first'`, `'last'`) or undefined when no uiorder exists.
 */
function uiOrderOf(model: Model, propName: string): unknown {
  // uiDecorationOf is declared on Model by the ui-decorators module augmentation;
  // with the explicit 'order' key it returns the raw order value
  const reader = (
    Model as unknown as {
      uiDecorationOf: (ctor: unknown, prop: string, key?: string) => unknown;
    }
  ).uiDecorationOf;
  return reader(model.constructor, propName, 'order');
}

function reorderEvent(
  from: number,
  to: number
): CustomEvent<{ from: number; to: number; complete(): void }> & {
  detail: { from: number; to: number; complete(): void };
} {
  return {
    detail: { from, to, complete: () => undefined },
  } as CustomEvent<{ from: number; to: number; complete(): void }> & {
    detail: { from: number; to: number; complete(): void };
  };
}

/** @description Decorated model fixture the input-loading tests read back into the editor. */
@model()
@uimodel('ngx-decaf-crud-form')
class SpecLoadModel extends Model {
  @pk({ type: Number })
  id!: number;

  @required()
  @uielement('ngx-decaf-crud-field', { label: 'Login', type: 'text' })
  @uilistprop('title', { custom: 'slot' })
  @uiorder(2)
  username!: string;

  @email()
  @hideOn(OperationKeys.CREATE)
  @uilayoutprop(2, 1)
  email!: string;

  constructor(args: ModelArg<SpecLoadModel> = {}) {
    super(args);
  }
}

describe('DcfModelBuilderComponent — property reordering', () => {
  it('keeps every static model-builder translation key in both catalogs', () => {
    const sourceFiles = [
      'src/builders/model/model-builder.component.html',
      'src/builders/model/model-builder.component.ts',
      'src/builders/model/theme.ts',
    ];
    const keys = new Set(
      sourceFiles.flatMap((file) =>
        [...readFileSync(join(process.cwd(), file), 'utf8').matchAll(/component\.model_builder\.[\w.]+/g)]
          .map(([key]) => key)
          .filter((key) => !key.endsWith('.'))
      )
    );
    const resolve = (catalog: unknown, key: string): unknown =>
      key.split('.').reduce<unknown>((value, part) => {
        if (!value || typeof value !== 'object') return undefined;
        return (value as Record<string, unknown>)[part];
      }, catalog);

    expect(keys.size).toBeGreaterThan(0);
    for (const key of keys) {
      const enValue = resolve(libEn, key);
      const ptValue = resolve(libPt, key);
      if (enValue && typeof enValue === 'object') continue;
      expect(enValue, `English catalog: ${key}`).toBeTypeOf('string');
      expect(ptValue, `Portuguese catalog: ${key}`).toBeTypeOf('string');
    }
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        DcfModelBuilderComponent,
        DcfCardComponent,
        DcfCrudFieldComponent,
        DcfCrudFormComponent,
        DcfCrudWizardComponent,
        DcfFieldsetComponent,
        DcfFileUploadComponent,
        DcfCheckboxComponent,
        DcfInputFieldComponent,
        DcfSelectComponent,
        DcfTextAreaComponent,
        DcfListComponent,
        DcfSearchbarComponent,
        TranslateModule.forRoot(),
      ],
      providers: [provideRouter([]), ...provideTestEngine()],
    }).compileComponents();
  });

  function builderWithExampleProperties(): DcfModelBuilderComponent {
    const builder = TestBed.createComponent(DcfModelBuilderComponent).componentInstance;
    builder.loadExample();
    return builder;
  }

  it('emits the trimmed model name exactly once after a successful build', () => {
    const builder = builderWithExampleProperties();
    builder.modelConfig.update((config) => ({ ...config, name: '  ParityModel  ' }));
    const emitted: Record<string, unknown>[] = [];
    builder.structuredOutputChangeEvent.subscribe((value) => emitted.push(value));

    builder.buildModel();

    expect(emitted).toEqual([{ model: 'ParityModel' }]);
  });

  it('does not emit when the model name is empty', () => {
    const builder = TestBed.createComponent(DcfModelBuilderComponent).componentInstance;
    const emitted: Record<string, unknown>[] = [];
    builder.structuredOutputChangeEvent.subscribe((value) => emitted.push(value));

    builder.buildModel();

    expect(emitted).toEqual([]);
  });

  it('C1: reordering by drag repositions the list and renumbers the custom order field', () => {
    const builder = builderWithExampleProperties();
    const names = builder.properties().map((p) => p.name);
    expect(names.length).toBeGreaterThanOrEqual(3);

    builder.handleReorderProperties(reorderEvent(0, 2));
    const reordered = builder.properties().map((p) => p.name);
    expect(reordered[2]).toBe(names[0]);
    expect(reordered.filter((n) => n !== names[0])).toEqual(names.filter((n) => n !== names[0]));

    // the custom order number reflects the listed order: 1..n in list positions
    builder.properties().forEach((prop, index) => {
      expect(prop.layout.orderNum).toBe(index + 1);
    });
  });

  it('C2: reordering with the same from/to is a no-op that keeps order numbers', () => {
    const builder = builderWithExampleProperties();
    const before = builder.properties().map((p) => [p.name, p.layout.orderNum]);
    builder.handleReorderProperties(reorderEvent(1, 1));
    const after = builder.properties().map((p) => [p.name, p.layout.orderNum]);
    expect(after).toEqual(before);
  });

  it('C3: moving by the up/down buttons keeps orderNum in lockstep with the list', () => {
    const builder = builderWithExampleProperties();
    builder.moveProperty(2, -1);
    const names = builder.properties().map((p) => p.name);
    expect(names[1]).not.toBe(names[0]);
    builder.properties().forEach((prop, index) => {
      expect(prop.layout.orderNum).toBe(index + 1);
    });
  });

  it('C4: the built model carries the dragged order as explicit uiorder decorators', () => {
    const builder = builderWithExampleProperties();
    // move the first listed property to the end, then build
    builder.handleReorderProperties(reorderEvent(0, builder.properties().length - 1));
    builder.buildModel();

    const model = builder.builtModel();
    expect(model).toBeTruthy();
    builder.properties().forEach((prop, index) => {
      expect(uiOrderOf(model as Model, prop.name)).toBe(index + 1);
    });
  });

  it('C5: a property left with a manual numeric order renders that exact order in the model', () => {
    const builder = builderWithExampleProperties();
    const first = builder.properties()[0].name;
    builder.handlePropertyField(0, 'layout', 'orderNum', 7);
    builder.buildModel();
    expect(uiOrderOf(builder.builtModel() as Model, first)).toBe(7);
  });

  it('P1: selecting a primary key deselects every other property (one pk per model)', () => {
    const builder = builderWithExampleProperties();
    expect(builder.properties().some((p) => p.primaryKey)).toBe(true);

    // checking the second property moves the pk flag off the first one
    builder.handlePrimaryKeyChange(1, true);
    expect(builder.properties().map((p) => p.primaryKey)).toEqual(builder.properties().map((_, i) => i === 1));

    // unchecking leaves the rest untouched
    builder.handlePrimaryKeyChange(1, false);
    expect(builder.properties().some((p) => p.primaryKey)).toBe(false);
  });

  it('P2: building without any primary key fails and does not build', () => {
    const builder = builderWithExampleProperties();
    builder.properties.update((props) => props.map((prop) => ({ ...prop, primaryKey: false })));
    const emitted: Record<string, unknown>[] = [];
    builder.structuredOutputChangeEvent.subscribe((value) => emitted.push(value));

    builder.buildModel();

    expect(builder.buildError()).toBeTruthy();
    expect(builder.builtModel()).toBeNull();
    expect(emitted).toEqual([]);
  });

  it('P3: a built model carries the pk decorator on the flagged property', () => {
    const builder = builderWithExampleProperties();
    // move the pk from the example's `id` to `username`, then build
    builder.handlePrimaryKeyChange(1, true);
    builder.buildModel();

    const model = builder.builtModel() as Model;
    expect(model).toBeTruthy();
    const pkMeta = Metadata.get(model.constructor as unknown as Constructor, Metadata.key(DBKeys.ID, 'username'));
    expect(pkMeta).toBeTruthy();
  });

  it('D1: default values land on the built instance with per-type coercion', () => {
    const builder = builderWithExampleProperties();
    // example order: id(0), username(1), email(2), age(3), ... createdAt(7)
    builder.handleDefaultValue(1, 'guest'); // string stays raw
    builder.handleDefaultValue(3, '42'); // number input arrives as a string and coerces
    builder.handleDefaultValue(7, '2024-01-15'); // date parses into a real Date
    builder.buildModel();

    const model = builder.builtModel() as Model & Record<string, unknown>;
    expect(model).toBeTruthy();
    expect(model['username']).toBe('guest');
    expect(model['age']).toBe(42);
    expect(model['createdAt']).toBeInstanceOf(Date);
    expect((model['createdAt'] as Date).getFullYear()).toBe(2024);
    // the generated class keeps the model name
    expect(model.constructor.name).toBe('User');
  });

  it('D2: an invalid number default fails the build with a localized error', () => {
    const builder = builderWithExampleProperties();
    builder.handleDefaultValue(3, 'not-a-number');
    const emitted: Record<string, unknown>[] = [];
    builder.structuredOutputChangeEvent.subscribe((value) => emitted.push(value));

    builder.buildModel();

    expect(builder.buildError()).toBeTruthy();
    expect(builder.builtModel()).toBeNull();
    expect(emitted).toEqual([]);
  });

  it('D3: a boolean default lands as a real boolean and a non-boolean default fails', () => {
    const builder = builderWithExampleProperties();
    builder.handlePropertyType(6, 'boolean'); // avatar becomes boolean
    builder.handleDefaultValue(6, 'true'); // select speaks in strings
    builder.buildModel();
    expect((builder.builtModel() as Model & Record<string, unknown>)['avatar']).toBe(true);

    builder.properties.update((props) =>
      props.map((prop, i) => (i === 6 ? { ...prop, defaultValue: 'x' as unknown as boolean } : prop))
    );
    builder.buildModel();
    expect(builder.buildError()).toBeTruthy();
    expect(builder.builtModel()).toBeNull();
  });

  /**
   * Reads one property's UI reflect bucket from the built model constructor.
   */
  function uiPropMetadata(model: Model, propName: string, decoratorKey: string): unknown {
    return Metadata.get(
      model.constructor as unknown as Constructor,
      Metadata.key(UIKeys.REFLECT, DecorationKeys.PROPERTIES, propName, decoratorKey)
    );
  }

  it('T1: toggling uielement off yields a built model without uielement metadata and resets hideOn', () => {
    const builder = builderWithExampleProperties();
    builder.toggleExpanded(1);
    builder.handleUiElementToggle(1, false); // username: uielement off
    builder.buildModel();

    const model = builder.builtModel() as Model;
    expect(model).toBeTruthy();
    expect(uiPropMetadata(model, 'username', 'uielement')).toBeUndefined();
    // uielement stays on the untouched property
    expect(uiPropMetadata(model, 'id', 'uielement')).toBeTruthy();
    // toggling off reset the hide-on operations of that property
    expect(builder.properties().find((p) => p.name === 'username')?.layout.hideOn).toEqual([]);
  });

  it('T2: a filled description decorates the property and an empty one clears it', () => {
    const builder = builderWithExampleProperties();
    builder.handlePropertyDescription(1, 'The login name');
    builder.buildModel();
    let model = builder.builtModel() as Model;
    expect(Metadata.description(model.constructor as unknown as Constructor, 'username' as never)).toBe(
      'The login name'
    );

    builder.handlePropertyDescription(1, '');
    builder.buildModel();
    model = builder.builtModel() as Model;
    expect(Metadata.description(model.constructor as unknown as Constructor, 'username' as never)).toBeUndefined();
  });

  it('T3: renaming a property sweeps the old name metadata out of the built model', () => {
    const builder = builderWithExampleProperties();
    builder.handlePropertyName(1, 'loginName'); // username -> loginName
    builder.buildModel();

    const model = builder.builtModel() as Model;
    expect(model).toBeTruthy();
    const uiBucket = Metadata.get(
      model.constructor as unknown as Constructor,
      Metadata.key(UIKeys.REFLECT, DecorationKeys.PROPERTIES)
    ) as Record<string, unknown> | undefined;
    expect(uiBucket).toBeTruthy();
    expect(uiBucket!['username']).toBeUndefined();
    expect(uiBucket!['loginName']).toBeTruthy();
  });

  it('T4: the uilayoutprop toggle applies or clears the decorator metadata', () => {
    const builder = builderWithExampleProperties();
    builder.handleUiLayoutPropToggle(1, false);
    builder.buildModel();
    let model = builder.builtModel() as Model;
    expect(uiPropMetadata(model, 'username', 'uilayoutprop')).toBeUndefined();

    builder.handleUiLayoutPropToggle(1, true);
    builder.buildModel();
    model = builder.builtModel() as Model;
    expect(uiPropMetadata(model, 'username', 'uilayoutprop')).toBeTruthy();
  });

  it('T5: the uilistprop toggle applies the slot name and extra props, or clears them', () => {
    const builder = builderWithExampleProperties();
    builder.handleUiListPropToggle(1, false);
    builder.buildModel();
    let model = builder.builtModel() as Model;
    expect(uiPropMetadata(model, 'username', 'uilistprop')).toBeUndefined();

    builder.handleUiListPropToggle(1, true);
    builder.handleUiListPropProps(1, { custom: 'slot' });
    builder.buildModel();
    model = builder.builtModel() as Model;
    const listProp = uiPropMetadata(model, 'username', 'uilistprop') as {
      name?: string;
      props?: Record<string, unknown>;
    };
    expect(listProp).toBeTruthy();
    expect(listProp.name).toBe('title'); // the select slot feeds the decorator name
    expect(listProp.props).toEqual({ custom: 'slot' });
  });

  it('M1: the hasUilayout toggle applies or clears the class uilayout metadata', () => {
    const builder = builderWithExampleProperties(); // example sets hasUilayout: true
    builder.buildModel();
    let model = builder.builtModel() as Model;
    expect(
      Metadata.get(model.constructor as unknown as Constructor, Metadata.key(UIKeys.REFLECT, 'uilayout'))
    ).toBeTruthy();

    builder.handleModelConfigToggle('hasUilayout', false);
    builder.buildModel();
    model = builder.builtModel() as Model;
    expect(
      Metadata.get(model.constructor as unknown as Constructor, Metadata.key(UIKeys.REFLECT, 'uilayout'))
    ).toBeUndefined();
  });

  it('M2: the flavour input registers the flavour on the built class', () => {
    const fixture = TestBed.createComponent(DcfModelBuilderComponent);
    fixture.componentRef.setInput('flavour', 'ram');
    const builder = fixture.componentInstance;
    builder.loadExample();
    builder.buildModel();

    expect(Metadata.flavourOf((builder.builtModel() as Model).constructor as unknown as Constructor)).toBe('ram');
  });

  it('M3: the blacklist input hides its builder sections but keeps the translated labels', async () => {
    const fixture = TestBed.createComponent(DcfModelBuilderComponent);
    const translate = TestBed.inject(TranslateService);
    translate.setTranslation('en', libEn);
    translate.use('en');
    fixture.componentRef.setInput('blacklist', [ModelBuilderBlacklist.UILAYOUT, ModelBuilderBlacklist.UIELEMENT]);
    fixture.componentInstance.loadExample();
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    fixture.componentInstance.toggleExpanded(0);
    fixture.detectChanges();

    // hidden sections stay in the DOM with their translated labels intact
    const boxes = Array.from(fixture.nativeElement.querySelectorAll('ngx-decaf-checkbox')) as (HTMLElement & {
      hidden: boolean;
    })[];
    const hiddenBoxes = boxes.filter((b) => b.hidden);
    expect(hiddenBoxes.length).toBeGreaterThan(0);
    const hiddenLabels = hiddenBoxes.map((b) => (b.textContent ?? '').trim());
    expect(hiddenLabels.join(' ')).toContain('Uielement');
    expect(hiddenLabels.join(' ')).toContain('Uilayout');
  });

  it('M4: the build button lists the build errors while the model is not buildable', () => {
    const fixture = TestBed.createComponent(DcfModelBuilderComponent);
    const translate = TestBed.inject(TranslateService);
    translate.setTranslation('en', libEn);
    translate.use('en');
    const builder = fixture.componentInstance;
    builder.loadExample();
    builder.modelConfig.update((cfg) => ({ ...cfg, name: '' }));
    builder.properties.update((props) => props.map((p) => ({ ...p, primaryKey: false })));
    fixture.detectChanges();

    const spans = Array.from(fixture.nativeElement.querySelectorAll('button span')) as HTMLElement[];
    const label = spans.map((s) => (s.textContent ?? '').trim()).find((text) => text.length > 20);
    expect(label).toContain('Model name is required');
    expect(label).toContain('primary key');
  });

  it('L1: an input model constructor populates the editor from its metadata', async () => {
    const fixture = TestBed.createComponent(DcfModelBuilderComponent);
    fixture.componentRef.setInput('inputModelConstructor', SpecLoadModel);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const builder = fixture.componentInstance;
    expect(builder.modelConfig().name).toBe('SpecLoadModel');
    expect(builder.modelConfig().renderTag).toBe('ngx-decaf-crud-form');
    expect(builder.modelConfig().hasUilayout).toBe(false);
    const props = builder.properties();
    expect(props.map((p) => p.name)).toEqual(['id', 'username', 'email']);
    expect(props.find((p) => p.name === 'id')!.primaryKey).toBe(true);
    const username = props.find((p) => p.name === 'username')!;
    expect(username.primaryKey).toBe(false);
    expect(username.ui.uielement).toBe(true);
    expect(username.ui.tag).toBe('ngx-decaf-crud-field');
    expect(username.ui.label).toBe('Login');
    expect(username.listProp).toBe('title');
    expect(username.ui.uilistpropProps).toEqual({ custom: 'slot' });
    expect(username.layout.orderNum).toBe(2);
    const emailProp = props.find((p) => p.name === 'email')!;
    expect(emailProp.validators.email).toBe(true);
    expect(emailProp.layout.hideOn).toEqual(['create']);
    expect(emailProp.ui.uilayoutprop).toBe(true);
  });

  it('L2: a rebuilt model with the matching name merges its metadata into the input class', async () => {
    const fixture = TestBed.createComponent(DcfModelBuilderComponent);
    fixture.componentRef.setInput('inputModelConstructor', SpecLoadModel);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const builder = fixture.componentInstance;
    builder.handlePropertyField(1, 'ui', 'label', 'Changed Label'); // username label edit
    builder.buildModel();

    const uiElement = Metadata.get(
      SpecLoadModel,
      Metadata.key(UIKeys.REFLECT, DecorationKeys.PROPERTIES, 'username', 'uielement')
    ) as { props?: Record<string, unknown> } | undefined;
    expect(uiElement?.props?.['label']).toBe('Changed Label');
  });

  it('L3: re-setting the same input instance preserves the user edits', async () => {
    const fixture = TestBed.createComponent(DcfModelBuilderComponent);
    const instance = new SpecLoadModel();
    fixture.componentRef.setInput('inputModel', instance);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const builder = fixture.componentInstance;
    expect(builder.properties().map((p) => p.name)).toEqual(['id', 'username', 'email']);
    builder.handlePropertyName(1, 'renamed');

    fixture.componentRef.setInput('inputModel', instance); // same instance again
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(builder.properties()[1].name).toBe('renamed');
  });

  it('C1: a model property with a built child produces a built model carrying the child constructor', () => {
    const builder = builderWithExampleProperties();
    builder.addProperty();
    const index = builder.properties().length - 1;
    builder.handlePropertyName(index, 'profile');
    builder.handlePropertyType(index, 'model');
    // simulate the nested builder emitting its built child model
    builder.updatedChild(index, new SpecLoadModel());
    builder.buildModel();

    const model = builder.builtModel() as Model;
    expect(model).toBeTruthy();
    const childCtor = Metadata.get(
      model.constructor as unknown as Constructor,
      Metadata.key(DecorationKeys.PROPERTIES, 'profile')
    ) as Constructor | undefined;
    // compared by name: the test bundle may hold a duplicate of the fixture class
    expect(childCtor?.name).toBe('SpecLoadModel');
    const uiChildMeta = Metadata.get(
      model.constructor as unknown as Constructor,
      Metadata.key(UIKeys.REFLECT, DecorationKeys.PROPERTIES, 'profile', 'uichild')
    ) as { props?: { name?: string } } | undefined;
    expect(uiChildMeta?.props?.['name']).toBe('SpecLoadModel');
  });

  it('C2: child errors join canBuild and the error list until the child builds cleanly', () => {
    const builder = builderWithExampleProperties();
    expect(builder.canBuild()).toBe(true);

    builder.setInnerBuildErrors({ errors: ['bad child'], modelName: 'Child' });
    expect(builder.canBuild()).toBe(false);
    expect(builder.getErrors()).toContain('Child Child: [ bad child ]');

    builder.setInnerBuildErrors({ errors: [], modelName: 'Child' });
    expect(builder.canBuild()).toBe(true);
  });

  it('C3: a child builder auto-builds on configuration changes', async () => {
    const fixture = TestBed.createComponent(DcfModelBuilderComponent);
    const builder = fixture.componentInstance;
    builder.loadExample();
    builder.isChildBuilder = true;
    const spy = vi.spyOn(builder, 'buildModel').mockImplementation(() => undefined);
    fixture.detectChanges();

    builder.addProperty();
    await vi.waitFor(() => expect(spy).toHaveBeenCalledTimes(1), { timeout: 2000 });

    builder.handleModelConfigField('name', 'Again');
    await vi.waitFor(() => expect(spy).toHaveBeenCalledTimes(2), { timeout: 2000 });
  });

  it('C4: reset clears the child build errors so they stop gating the build (review fix B2)', () => {
    const builder = builderWithExampleProperties();
    builder.setInnerBuildErrors({ errors: ['bad child'], modelName: 'Child' });
    expect(builder.getErrors()).toContain('Child Child');

    builder.reset();
    expect(builder.innerModelErrors()).toEqual([]);
    expect(builder.getErrors()).not.toContain('Child Child');
  });

  describe('DcfModelBuilderComponent — S7 a11y contract', () => {
    beforeEach(async () => {
      await TestBed.configureTestingModule({
        imports: [
          DcfModelBuilderComponent,
          DcfCardComponent,
          DcfCrudFieldComponent,
          DcfCrudFormComponent,
          DcfCrudWizardComponent,
          DcfFieldsetComponent,
          DcfFileUploadComponent,
          DcfCheckboxComponent,
          DcfInputFieldComponent,
          DcfSelectComponent,
          DcfTextAreaComponent,
          DcfListComponent,
          DcfSearchbarComponent,
          TranslateModule.forRoot(),
        ],
        providers: [provideRouter([]), ...provideTestEngine()],
      }).compileComponents();
    });

    it('toggle name and expanded: the property toggle carries an accessible name and aria-expanded (C20)', async () => {
      const fixture = TestBed.createComponent(DcfModelBuilderComponent);
      fixture.componentInstance.loadExample();
      fixture.detectChanges();
      await fixture.whenStable();
      fixture.detectChanges();

      const toggle = fixture.nativeElement.querySelector('button[aria-expanded]') as HTMLButtonElement | null;
      expect(toggle).toBeTruthy();
      expect((toggle!.getAttribute('aria-label') ?? '').length).toBeGreaterThan(0);
      expect(toggle!.getAttribute('aria-expanded')).toBe('false');
      toggle!.click();
      fixture.detectChanges();
      expect(toggle!.getAttribute('aria-expanded')).toBe('true');
    });

    it('composes the property disclosure toggle from ngx-decaf-button (C22)', async () => {
      const fixture = TestBed.createComponent(DcfModelBuilderComponent);
      fixture.componentInstance.loadExample();
      fixture.detectChanges();
      await fixture.whenStable();
      fixture.detectChanges();

      const toggle = fixture.nativeElement.querySelector('button[aria-expanded]') as HTMLButtonElement | null;
      expect(toggle).toBeTruthy();
      expect(toggle!.closest('ngx-decaf-button')).toBeTruthy();
    });

    it('reorder keyboard: ArrowUp/ArrowDown on a focused handle moves the item and focus follows (C21)', async () => {
      const fixture = TestBed.createComponent(DcfModelBuilderComponent);
      fixture.componentInstance.loadExample();
      fixture.detectChanges();
      await fixture.whenStable();
      fixture.detectChanges();

      const handles = () =>
        Array.from(fixture.nativeElement.querySelectorAll('[data-prop-handle] button')) as HTMLButtonElement[];
      expect(handles().length).toBeGreaterThanOrEqual(3);
      const namesBefore = fixture.componentInstance.properties().map((p) => p.name);

      handles()[1].focus();
      handles()[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }));
      fixture.detectChanges();
      const namesAfter = fixture.componentInstance.properties().map((p) => p.name);
      expect(namesAfter[0]).toBe(namesBefore[1]);
      expect(document.activeElement).toBe(handles()[0]);

      handles()[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
      fixture.detectChanges();
      expect(fixture.componentInstance.properties().map((p) => p.name)).toEqual(namesBefore);
      expect(document.activeElement).toBe(handles()[1]);

      for (const handle of handles()) {
        expect((handle.getAttribute('aria-label') ?? '').length).toBeGreaterThan(0);
      }
    });

    it('names every per-property action button with its row property (C23)', async () => {
      const fixture = TestBed.createComponent(DcfModelBuilderComponent);
      useEnglishTranslations(TestBed.inject(TranslateService));
      fixture.componentInstance.loadExample();
      fixture.detectChanges();
      await fixture.whenStable();
      fixture.detectChanges();

      const rows = Array.from<Element>(fixture.nativeElement.querySelectorAll('[data-prop-handle]')).map(
        (handle) => handle.parentElement as HTMLElement
      );
      const actionName = (row: HTMLElement, icon: string): string | null => {
        const button = Array.from(row.querySelectorAll('button')).find((candidate) =>
          candidate.querySelector(`.ti-${icon}`)
        );
        return button ? button.getAttribute('aria-label') : null;
      };
      const properties = fixture.componentInstance.properties();
      expect(rows.length).toBe(properties.length);
      properties.forEach((property, index) => {
        const row = rows[index];
        expect(actionName(row, 'arrow-up'), `move up ${property.name}`).toBe(`Move up ${property.name}`);
        expect(actionName(row, 'arrow-down'), `move down ${property.name}`).toBe(`Move down ${property.name}`);
        expect(actionName(row, 'x'), `remove ${property.name}`).toBe(`Remove property ${property.name}`);
      });
    });
  });

  describe('child builder detection', () => {
    it('keeps a standalone builder as a root builder and marks only a builder nested inside another one as a child', async () => {
      const root = TestBed.createComponent(DcfModelBuilderComponent);
      root.detectChanges();
      await root.whenStable();
      root.detectChanges();
      expect(root.componentInstance.isChildBuilder).toBe(false);

      root.componentInstance.loadExample();
      root.componentInstance.handlePropertyType(0, 'model');
      root.componentInstance.toggleExpanded(0);
      root.detectChanges();
      await root.whenStable();
      root.detectChanges();
      const nested = root.debugElement.query(By.directive(DcfModelBuilderComponent));
      expect(nested).toBeTruthy();
      expect((nested.componentInstance as DcfModelBuilderComponent).isChildBuilder).toBe(true);
    });
  });

  describe('saved structured-output definition', () => {
    function mountBuilder(
      definition?: unknown,
      structuredOutputMode = false
    ): ComponentFixture<DcfModelBuilderComponent> {
      const fixture = TestBed.createComponent(DcfModelBuilderComponent);
      fixture.componentRef.setInput('preview', false);
      fixture.componentRef.setInput('structuredOutputMode', structuredOutputMode);
      if (definition !== undefined) fixture.componentRef.setInput('definition', definition);
      fixture.detectChanges();
      return fixture;
    }

    it('round trips: build emits model plus editor state and reopening with it shows the saved definition', () => {
      const source = mountBuilder(undefined, true);
      source.componentInstance.loadExample();
      source.componentInstance.handlePropertyName(1, 'login');
      source.detectChanges();
      const emitted: Record<string, unknown>[] = [];
      source.componentInstance.structuredOutputChangeEvent.subscribe((value) => emitted.push(value));

      source.componentInstance.buildModel();

      expect(emitted).toHaveLength(1);
      const definition = emitted[0];
      expect(definition['model']).toBe('User');
      expect(definition['modelConfig']).toMatchObject({ name: 'User', layoutCols: 2 });
      expect(Array.isArray(definition['properties'])).toBe(true);
      expect((definition['properties'] as Array<{ name: string }>).map((prop) => prop.name)).toContain('login');

      const reopened = mountBuilder(definition, true);
      expect(reopened.componentInstance.modelConfig()).toEqual(source.componentInstance.modelConfig());
      expect(reopened.componentInstance.properties()).toEqual(source.componentInstance.properties());
      const nameInput = reopened.nativeElement.querySelector('ngx-decaf-input input') as HTMLInputElement;
      expect(nameInput.value).toBe('User');
    });

    it('loads a definition saved by the fallback textarea and keeps its extra fields on the next build', () => {
      const fixture = mountBuilder({ model: 'Order', instructions: 'Keep it short' }, true);
      expect(fixture.componentInstance.modelConfig().name).toBe('Order');
      expect(fixture.componentInstance.properties()).toEqual([]);

      fixture.componentInstance.addProperty();
      fixture.componentInstance.handlePropertyName(0, 'id');
      fixture.componentInstance.handlePrimaryKeyChange(0, true);
      const emitted: Record<string, unknown>[] = [];
      fixture.componentInstance.structuredOutputChangeEvent.subscribe((value) => emitted.push(value));
      fixture.componentInstance.buildModel();

      expect(emitted).toHaveLength(1);
      expect(emitted[0]['model']).toBe('Order');
      expect(emitted[0]['instructions']).toBe('Keep it short');
      expect((emitted[0]['properties'] as Array<{ name: string }>).map((prop) => prop.name)).toEqual(['id']);
    });

    it('ignores invalid or empty definitions without throwing or emitting', () => {
      for (const definition of [null, '', '   ', 'not json', '{}', '{"model":""}', '[]', '{"model": 42}', {}]) {
        const fixture = mountBuilder();
        const emitted: Record<string, unknown>[] = [];
        fixture.componentInstance.structuredOutputChangeEvent.subscribe((value) => emitted.push(value));

        expect(() => {
          fixture.componentRef.setInput('definition', definition);
          fixture.detectChanges();
        }).not.toThrow();
        expect(fixture.componentInstance.modelConfig().name).toBe('');
        expect(fixture.componentInstance.properties()).toEqual([]);
        expect(fixture.componentInstance.buildError()).toBeNull();
        expect(emitted).toEqual([]);
      }
    });

    it('does not emit when a saved definition loads, and skips its own emitted echo', () => {
      const fixture = mountBuilder(undefined, true);
      fixture.componentInstance.loadExample();
      const emitted: Record<string, unknown>[] = [];
      fixture.componentInstance.structuredOutputChangeEvent.subscribe((value) => {
        emitted.push(value);
        fixture.componentRef.setInput('definition', value);
      });

      fixture.componentInstance.buildModel();
      fixture.detectChanges();
      fixture.detectChanges();

      expect(emitted).toHaveLength(1);
      expect(fixture.componentInstance.properties().map((prop) => prop.name)).toContain('username');

      fixture.componentInstance.toggleExpanded(0);
      fixture.detectChanges();
      fixture.componentRef.setInput('definition', emitted[0]);
      fixture.detectChanges();
      expect(fixture.componentInstance.properties()[0].expanded).toBe(true);
    });
  });

  it('DcfModelBuilderComponent theme input overrides every theme slot', () => {
    const fixture = TestBed.createComponent(DcfModelBuilderComponent);
    fixture.detectChanges();
    expectThemeOverrideRendered(fixture);
  });
});
