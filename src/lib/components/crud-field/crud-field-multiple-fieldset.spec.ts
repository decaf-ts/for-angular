/**
 * @module lib/components/crud-field/crud-field-multiple-fieldset.spec
 * @description Regression spec for BUG-22-12-2026-06.
 * @summary Proves a fieldset array-item marker never overwrites a child field's declared
 * `multiple` intent: a single select/file declared inside an array fieldset keeps rendering
 * its single variant, explicit `multiple: true` fields keep rendering the multi variant, and
 * a declared `multiple: true` child inside a single-mode fieldset keeps rendering multi.
 */
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslateModule } from '@ngx-translate/core';
import { list, model, Model, type ModelArg } from '@decaf-ts/decorator-validation';
import { uichild, uielement, uimodel } from '@decaf-ts/ui-decorators';
import { provideIonicAngular } from '@ionic/angular';
import { describe, expect, it, vi } from 'vitest';
import { provideTestEngine, registerProductionRendererComponents } from '../../../tests/TestEngine';
import { DcfRendererComponent } from '../renderer/renderer.component';

/** @description Select options shared by the fixture fields. */
const OPTIONS = [
  { text: 'One', value: 'one' },
  { text: 'Two', value: 'two' },
];

/** @description Array-item row fixture: select and file fields with mixed `multiple` intents. */
@uimodel('', {})
@model()
class ArrayRowModel extends Model {
  /** @description Single select declared `multiple: false`. */
  @uielement('ngx-decaf-crud-field', { label: 'Market', type: 'select', multiple: false, options: OPTIONS })
  market!: string;

  /** @description Multi-select declared `multiple: true`. */
  @uielement('ngx-decaf-crud-field', { label: 'Tags', type: 'select', multiple: true, options: OPTIONS })
  tags!: string[];

  /** @description Single file with no declared `multiple`. */
  @uielement('ngx-decaf-crud-field', { label: 'Doc', type: 'file' })
  doc!: string;

  /** @description Multi-file declared `multiple: true`. */
  @uielement('ngx-decaf-crud-field', { label: 'Docs', type: 'file', multiple: true })
  docs!: string[];

  /**
   * @description Creates the fixture row.
   * @param {ModelArg<ArrayRowModel>} [args] - Optional initial values.
   */
  constructor(args?: ModelArg<ArrayRowModel>) {
    super(args);
  }
}

/** @description Array fieldset root fixture wrapping the row as a multiple `@uichild`. */
@uimodel('ngx-decaf-crud-form', {})
@model()
class ArrayRootModel extends Model {
  /** @description Array-valued fieldset child (`multiple: true`). */
  @list(ArrayRowModel, 'Array')
  @uichild(ArrayRowModel.name, 'ngx-decaf-fieldset', { required: true, multiple: true }, true)
  rows!: ArrayRowModel;

  /**
   * @description Creates the fixture root.
   * @param {ModelArg<ArrayRootModel>} [args] - Optional initial values.
   */
  constructor(args?: ModelArg<ArrayRootModel>) {
    super(args);
  }
}

/** @description Single-row fixture: one select declared `multiple: true`. */
@uimodel('', {})
@model()
class SingleRowModel extends Model {
  /** @description Multi-select declared `multiple: true` inside a single-mode fieldset. */
  @uielement('ngx-decaf-crud-field', { label: 'Tags', type: 'select', multiple: true, options: OPTIONS })
  tags!: string[];

  /**
   * @description Creates the fixture row.
   * @param {ModelArg<SingleRowModel>} [args] - Optional initial values.
   */
  constructor(args?: ModelArg<SingleRowModel>) {
    super(args);
  }
}

/** @description Single-mode fieldset root fixture (`multiple: false`). */
@uimodel('ngx-decaf-crud-form', {})
@model()
class SingleRootModel extends Model {
  /** @description Non-array fieldset child with `multiple: false`. */
  @uichild(SingleRowModel.name, 'ngx-decaf-fieldset', { required: true, multiple: false })
  row!: SingleRowModel;

  /**
   * @description Creates the fixture root.
   * @param {ModelArg<SingleRootModel>} [args] - Optional initial values.
   */
  constructor(args?: ModelArg<SingleRootModel>) {
    super(args);
  }
}

/** @description Host rendering the renderer for a fixture model. */
@Component({
  selector: 'ngx-decaf-multiple-fieldset-host',
  standalone: true,
  imports: [DcfRendererComponent],
  template: `<ngx-decaf-renderer [model]="model()" [operation]="'create'" />`,
})
class MultipleFieldsetHost {
  /** @description Active model rendered by the host. */
  readonly model = signal<Model>(new ArrayRootModel());
}

/**
 * @description Maps rendered crud-field hosts to their `data-name` and child element tag.
 * @param {HTMLElement} root - Fixture root element.
 * @return {Record<string, string | undefined>} Field name to rendered child tag.
 */
function renderedChildTags(root: HTMLElement): Record<string, string | undefined> {
  const fields = Array.from(root.querySelectorAll('ngx-decaf-crud-field [data-name]')) as HTMLElement[];
  const summary = fields.map((host) => {
    const tag = host.querySelector('ngx-decaf-select, ngx-decaf-multi-select, ngx-decaf-file-input, ngx-decaf-file-upload');
    return `${host.getAttribute('data-name')}=${tag?.tagName?.toLowerCase()}`;
  });
  return Object.fromEntries(summary.map((entry) => entry.split('=') as [string, string | undefined]));
}

describe('crud-field inside a fieldset keeps its declared multiple intent', () => {
  it('renders single select/file when declared single and multi when declared multiple inside an array fieldset', async () => {
    registerProductionRendererComponents();
    await TestBed.configureTestingModule({
      imports: [MultipleFieldsetHost, TranslateModule.forRoot()],
      providers: [...provideTestEngine(), provideIonicAngular()],
    }).compileComponents();
    const fixture = TestBed.createComponent(MultipleFieldsetHost);
    fixture.detectChanges();
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelectorAll('ngx-decaf-crud-field').length).toBe(4);
    });

    const byName = renderedChildTags(fixture.nativeElement);
    expect(byName['market']).toBe('ngx-decaf-select');
    expect(byName['tags']).toBe('ngx-decaf-multi-select');
    expect(byName['doc']).toBe('ngx-decaf-file-input');
    expect(byName['docs']).toBe('ngx-decaf-file-upload');
  });

  it('keeps a declared multiple: true select as multi-select inside a single-mode fieldset', async () => {
    registerProductionRendererComponents();
    await TestBed.configureTestingModule({
      imports: [MultipleFieldsetHost, TranslateModule.forRoot()],
      providers: [...provideTestEngine(), provideIonicAngular()],
    }).compileComponents();
    const fixture = TestBed.createComponent(MultipleFieldsetHost);
    fixture.componentInstance.model.set(new SingleRootModel());
    fixture.detectChanges();
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelectorAll('ngx-decaf-crud-field').length).toBe(1);
    });

    const byName = renderedChildTags(fixture.nativeElement);
    expect(byName['tags']).toBe('ngx-decaf-multi-select');
  });
});
