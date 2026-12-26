/**
 * @module builders/public-api.spec
 * @description Contract spec of the Builders secondary entry point exports.
 * @summary Fails when the model builder or the dashboard builder stops being exported, proves the
 * two consumer registrations of the model builder, and types one theme override with the exported
 * theme contract.
 */
import { Component, input, reflectComponentType } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { Model, model, type ModelArg } from '@decaf-ts/decorator-validation';
import { uimodel } from '@decaf-ts/ui-decorators';
import { DcfPageComponent } from '@decaf-ts/for-angular';
import {
  DcfBuilderDashboardComponent,
  DcfModelBuilderComponent,
  ModelBuilderBlacklist,
  modelBuilderTheme,
} from '@decaf-ts/for-angular/builders';
import type {
  IModelBuilderTheme,
  InnerModelErrors,
  ModelBuilderBlacklistKey,
  ModelConfig,
} from '@decaf-ts/for-angular/builders';
import { GRAPH_MODEL_BUILDER_COMPONENT } from '../diagrams/components/graph/components/feature-host/graph-feature-components';
import { GraphModelBuilderHostComponent } from '../diagrams/components/graph/components/feature-host/graph-model-builder-host.component';
import { provideTestEngine } from '../tests/TestEngine';

/** @description Stub declaring the optional host inputs, proving declared inputs still forward. */
@Component({ selector: 'spec-declared-model-builder', standalone: true, template: '' })
class SpecDeclaredModelBuilderComponent {
  readonly definition = input<Record<string, unknown> | null>(null);
  readonly structuredOutputMode = input(false);
}

/** @description Page model fixture registering the builder the way a lazy route model does. */
@model()
@uimodel('ngx-decaf-model-builder')
class SpecModelBuilderPageModel extends Model {
  static ngxProviders = [DcfModelBuilderComponent];

  constructor(args: ModelArg<SpecModelBuilderPageModel> = {}) {
    super(args);
  }
}

describe('builders entry point', () => {
  it('exports the dashboard builder and the model builder with its theme and types', () => {
    expect(DcfBuilderDashboardComponent).toBeTypeOf('function');
    expect(reflectComponentType(DcfModelBuilderComponent)?.selector).toBe('ngx-decaf-model-builder');
    expect(modelBuilderTheme).toBeTypeOf('object');
    expect(ModelBuilderBlacklist).toBeTypeOf('object');
    const override: Partial<IModelBuilderTheme> = { root: modelBuilderTheme.root };
    const blacklist: ModelBuilderBlacklistKey[] = [ModelBuilderBlacklist.HIDEON];
    const config: ModelConfig = {
      name: 'Spec',
      description: '',
      renderTag: 'ngx-decaf-crud-form',
      layoutTag: '',
      renderProps: {},
      layoutCols: 1,
      layoutRows: 1,
      listModelTag: '',
    };
    const errors: InnerModelErrors = { errors: [], modelName: '' };
    expect(override.root).toBe(modelBuilderTheme.root);
    expect(blacklist).toEqual(['hideOn']);
    expect(config.name).toBe('Spec');
    expect(errors.modelName).toBe('');
  });

  it('renders inside the diagrams host when registered under GRAPH_MODEL_BUILDER_COMPONENT', () => {
    TestBed.configureTestingModule({
      imports: [GraphModelBuilderHostComponent, TranslateModule.forRoot()],
      providers: [
        provideRouter([]),
        ...provideTestEngine(),
        { provide: GRAPH_MODEL_BUILDER_COMPONENT, useValue: DcfModelBuilderComponent },
      ],
    });
    const fixture = TestBed.createComponent(GraphModelBuilderHostComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('ngx-decaf-button')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('ion-textarea')).toBeNull();
    fixture.destroy();
  });

  it('forwards host inputs only to a registered component that declares them', () => {
    TestBed.configureTestingModule({
      imports: [GraphModelBuilderHostComponent],
      providers: [{ provide: GRAPH_MODEL_BUILDER_COMPONENT, useValue: SpecDeclaredModelBuilderComponent }],
    });
    const declaration = { model: 'Spec' };
    const fixture = TestBed.createComponent(GraphModelBuilderHostComponent);
    fixture.componentInstance.definition = declaration;
    fixture.componentInstance.structuredOutputMode = true;
    expect(fixture.componentInstance.outletInputs()).toEqual({
      structuredOutputMode: true,
      definition: declaration,
    });
    fixture.destroy();

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      imports: [GraphModelBuilderHostComponent],
      providers: [{ provide: GRAPH_MODEL_BUILDER_COMPONENT, useValue: DcfModelBuilderComponent }],
    });
    const builderFixture = TestBed.createComponent(GraphModelBuilderHostComponent);
    expect(builderFixture.componentInstance.outletInputs()).toEqual({});
    builderFixture.destroy();
  });

  it('a page model registers the builder through static ngxProviders', async () => {
    expect(SpecModelBuilderPageModel.ngxProviders).toEqual([DcfModelBuilderComponent]);
    await TestBed.configureTestingModule({
      imports: [DcfPageComponent, TranslateModule.forRoot()],
      providers: [...provideTestEngine(), ...SpecModelBuilderPageModel.ngxProviders],
    }).compileComponents();
    const fixture = TestBed.createComponent(DcfPageComponent);
    fixture.componentRef.setInput('modelName', SpecModelBuilderPageModel.name);
    fixture.componentRef.setInput('props', { preview: false });
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('ngx-decaf-model-builder')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('ngx-decaf-button')).not.toBeNull();
    fixture.destroy();
  });
});
