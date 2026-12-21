import { isSignal } from '@angular/core';
import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import axe from 'axe-core';
import { TranslateModule, TranslateParser, TranslateService } from '@ngx-translate/core';
import { readFileSync } from 'fs';
import { join } from 'path';
import { I18nParser } from '../../i18n/Loader';
import { NgxRenderingEngine } from '../../engine/NgxRenderingEngine';
import { NgxMediaService } from '../../services/media/media.service';
import { WindowColorSchemes } from '../../shared/constants';
import libEn from '../../i18n/data/en.json';
import libPt from '../../i18n/data/pt.json';
import { DcfAddPropertiesComponent } from './add-properties.component';
import type { IAddPropertiesTheme } from './theme';
import { addPropertiesTheme } from './theme';
import { expectThemeOverrideRendered } from '../../shared/theme-testing';

describe('DcfAddPropertiesComponent', () => {
  let fixture: ComponentFixture<DcfAddPropertiesComponent>;
  let component: DcfAddPropertiesComponent;

  const source = readFileSync(
    join(process.cwd(), 'src/lib/components/add-properties/add-properties.component.html'),
    'utf8'
  );
  const componentSource = readFileSync(
    join(process.cwd(), 'src/lib/components/add-properties/add-properties.component.ts'),
    'utf8'
  );

  const host = (): HTMLElement => fixture.nativeElement as HTMLElement;
  const rows = (): HTMLElement[] => Array.from(host().querySelectorAll<HTMLElement>('[data-add-properties-key]'));
  const row = (key: string): HTMLElement => {
    const found = rows().find((candidate) => candidate.getAttribute('data-add-properties-key') === key);
    expect(found, `row not found: ${key}`).toBeTruthy();
    return found as HTMLElement;
  };
  const addRow = (): HTMLElement => host().querySelector<HTMLElement>('[data-add-properties-add-row]') as HTMLElement;
  const fieldHosts = (scope: HTMLElement): HTMLElement[] =>
    Array.from(scope.querySelectorAll<HTMLElement>('ngx-decaf-input'));
  const editableInputs = (scope: HTMLElement): HTMLInputElement[] =>
    Array.from(scope.querySelectorAll<HTMLInputElement>('ngx-decaf-input input'));
  const rowValueInput = (scope: HTMLElement): HTMLInputElement =>
    scope.querySelector<HTMLInputElement>('[data-add-properties-value] input') as HTMLInputElement;
  const actionButton = (scope: HTMLElement, action: string): HTMLButtonElement | null =>
    scope.querySelector<HTMLButtonElement>(`[data-add-properties-action="${action}"] button`);
  const addInputs = (): HTMLInputElement[] => editableInputs(addRow());
  const addButtons = (): HTMLButtonElement[] =>
    Array.from(addRow().querySelectorAll<HTMLButtonElement>('[data-add-properties-action] button'));

  function expectSlotRendered(classes: string): void {
    const tokens = classes.split(' ').filter(Boolean);
    const elements = Array.from<HTMLElement>(host().querySelectorAll('*'));
    const element = elements.find((candidate) => tokens.every((token) => candidate.classList.contains(token)));
    expect(element, `slot not rendered: "${classes}"`).toBeTruthy();
    for (const token of tokens) expect(element?.classList.contains(token)).toBe(true);
  }

  function typeInto(input: HTMLInputElement, value: string): void {
    input.value = value;
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  }

  function resolveKey(catalog: unknown, key: string): unknown {
    return key.split('.').reduce<unknown>((value, part) => {
      if (!value || typeof value !== 'object') return undefined;
      return (value as Record<string, unknown>)[part];
    }, catalog);
  }

  beforeEach(async () => {
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      providers: [provideRouter([])],
      imports: [
        DcfAddPropertiesComponent,
        TranslateModule.forRoot({ parser: { provide: TranslateParser, useClass: I18nParser } }),
      ],
    }).compileComponents();
    const translate = TestBed.inject(TranslateService);
    translate.setTranslation('en', libEn, true);
    translate.setTranslation('pt', libPt, true);
    translate.use('en');
    fixture = TestBed.createComponent(DcfAddPropertiesComponent);
    component = fixture.componentInstance;
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
  });

  afterEach(() => {
    if (fixture) {
      fixture.nativeElement.remove();
      fixture.destroy();
    }
    TestBed.inject(NgxMediaService).setColorScheme(WindowColorSchemes.light);
    vi.restoreAllMocks();
  });

  it('should create and render the add row with no properties', () => {
    expect(component).toBeTruthy();
    expect(rows()).toHaveLength(0);
    expect(addRow()).toBeTruthy();
    expect(addInputs()).toHaveLength(2);
  });

  it('composes four ngx-decaf-input and four round clear ngx-decaf-button actions with no raw controls', () => {
    expect(source).not.toMatch(/<(input|button)\b/i);
    // Five ngx-decaf-input tags cover the four field positions: the row value field has the
    // read-only and the editable branch side by side in the template.
    expect((source.match(/<ngx-decaf-input\b/g) ?? []).length).toBe(5);
    expect((source.match(/<ngx-decaf-button\b/g) ?? []).length).toBe(4);
    expect((source.match(/shape="round"/g) ?? []).length).toBe(4);
    expect((source.match(/fill="clear"/g) ?? []).length).toBe(4);

    fixture.componentRef.setInput('inputObject', { name: 'Alice' });
    fixture.detectChanges();
    typeInto(addInputs()[0], 'age');

    expect(host().querySelectorAll('ngx-decaf-input')).toHaveLength(4);
    const buttons = Array.from(host().querySelectorAll<HTMLElement>('ngx-decaf-button'));
    expect(buttons).toHaveLength(4);
    for (const buttonHost of buttons) {
      const native = buttonHost.querySelector('button') as HTMLButtonElement;
      expect(native).toBeTruthy();
      expect(native.getAttribute('type')).toBe('button');
      expect(native.classList.contains('rounded-full')).toBe(true);
      expect(native.classList.contains('w-(--dcf-control-height)')).toBe(true);
      expect(native.classList.contains('h-(--dcf-control-height)')).toBe(true);
      const icon = buttonHost.querySelector('ngx-decaf-icon');
      expect(icon?.getAttribute('aria-hidden')).toBe('true');
    }
  });

  it('declares exactly the five layout theme slots and removes the control-owned slots', () => {
    const keys: (keyof IAddPropertiesTheme)[] = ['root', 'row', 'field', 'actions', 'addRow'];
    expect(Object.keys(addPropertiesTheme).sort()).toEqual([...keys].sort());
    for (const removed of ['label', 'input', 'saveButton', 'removeButton']) {
      expect(removed in addPropertiesTheme).toBe(false);
      expect(source).not.toContain(`resolvedTheme().${removed}`);
    }
    // Compile-time proof the removed slots are not part of the public interface.
    // @ts-expect-error removed control-owned slot
    const removedLabel: keyof IAddPropertiesTheme = 'label';
    // @ts-expect-error removed control-owned slot
    const removedInput: keyof IAddPropertiesTheme = 'input';
    // @ts-expect-error removed control-owned slot
    const removedSave: keyof IAddPropertiesTheme = 'saveButton';
    // @ts-expect-error removed control-owned slot
    const removedRemove: keyof IAddPropertiesTheme = 'removeButton';
    expect([removedLabel, removedInput, removedSave, removedRemove]).toHaveLength(4);
  });

  it('renders one row per inputObject key with library controls and translated labels and placeholders', () => {
    fixture.componentRef.setInput('inputObject', { name: 'Alice', role: 'admin' });
    fixture.detectChanges();

    expect(rows()).toHaveLength(2);
    expect(fieldHosts(row('name'))).toHaveLength(2);
    expect(editableInputs(row('name'))).toHaveLength(1);
    expect(rowValueInput(row('name')).value).toBe('Alice');
    expect(rowValueInput(row('role')).value).toBe('admin');

    const nameHosts = fieldHosts(row('name'));
    expect(nameHosts[0].querySelector('input')).toBeNull();
    expect(nameHosts[0].textContent).toContain('name');

    const text = host().textContent ?? '';
    expect(text).toContain('Prop name');
    expect(text).toContain('Prop value');
    expect(text).toContain('New Prop name');
    expect(text).toContain('New Prop value');
    expect(rowValueInput(row('name')).placeholder).toBe('property value');
    expect(addInputs()[0].placeholder).toBe('property name');
    expect(addInputs()[1].placeholder).toBe('property value');
  });

  it('registers with NgxRenderingEngine through @Dynamic and is exported from both barrels', async () => {
    expect(NgxRenderingEngine.components('ngx-decaf-add-properties').constructor).toBe(DcfAddPropertiesComponent);
    const components = await import('../index');
    const publicApis = await import('../../public-apis');
    expect(components.DcfAddPropertiesComponent).toBe(DcfAddPropertiesComponent);
    expect(publicApis.DcfAddPropertiesComponent).toBe(DcfAddPropertiesComponent);
  });

  it('exposes the inputs as signals and the IDecafComponent members', () => {
    for (const value of [
      component.className,
      component.enableDarkMode,
      component.uid,
      component.locale,
      component.refreshing,
      component.inputObject,
      component.readonlyProperties,
      component.newKey,
      component.newValue,
      component.builtObject,
      component.rowDrafts,
      component.rows,
      component.elementClass,
    ]) {
      expect(isSignal(value)).toBe(true);
    }
    expect(component.objectBuildEvent).toBeTruthy();
  });

  it('renders every surviving theme slot through the component and appends className to the root', () => {
    fixture.componentRef.setInput('inputObject', { name: 'Alice' });
    fixture.componentRef.setInput('className', 'custom-root');
    fixture.detectChanges();
    component.newKey.set('age');
    fixture.detectChanges();

    expectSlotRendered(addPropertiesTheme.root);
    expectSlotRendered(addPropertiesTheme.row);
    expectSlotRendered(addPropertiesTheme.field);
    expectSlotRendered(addPropertiesTheme.actions);
    expectSlotRendered(addPropertiesTheme.addRow);
    expect(host().querySelector('.dcf-add-properties')?.classList.contains('custom-root')).toBe(true);
    expect(component.elementClass()).toContain('custom-root');
  });

  it('DcfAddPropertiesComponent theme input overrides every theme slot and restores on undefined', () => {
    fixture.componentRef.setInput('inputObject', { name: 'Alice' });
    fixture.detectChanges();
    component.newKey.set('age');
    fixture.detectChanges();
    expectThemeOverrideRendered(fixture);

    fixture.componentRef.setInput('theme', {
      root: 'probe-root',
      row: 'probe-row',
      field: 'probe-field',
      actions: 'probe-actions',
      addRow: 'probe-add-row',
    });
    fixture.detectChanges();
    for (const probe of ['probe-root', 'probe-row', 'probe-field', 'probe-actions', 'probe-add-row']) {
      expect(host().querySelector(`.${probe}`), probe).toBeTruthy();
    }
    fixture.componentRef.setInput('theme', undefined);
    fixture.detectChanges();
    for (const probe of ['probe-root', 'probe-row', 'probe-field', 'probe-actions', 'probe-add-row']) {
      expect(host().querySelector(`.${probe}`), probe).toBeNull();
    }
    expectSlotRendered(addPropertiesTheme.root);
    expectSlotRendered(addPropertiesTheme.row);
    expectSlotRendered(addPropertiesTheme.addRow);
  });

  it('defect 1: edits an existing row through its draft and commits it by key, never entering the name field', () => {
    fixture.componentRef.setInput('inputObject', { name: 'Alice', role: 'user' });
    fixture.detectChanges();
    const emitted: Record<string, unknown>[] = [];
    component.objectBuildEvent.subscribe((value) => emitted.push(value));

    expect(source).not.toContain('#propValue');
    expect(source).not.toContain('propValue.value');

    typeInto(rowValueInput(row('name')), 'Bob');
    expect(rowValueInput(row('name')).value).toBe('Bob');
    expect(component.builtObjectValue('name')).toBe('Alice');
    expect(component.rowDrafts()).toEqual({ name: 'Bob' });
    expect(emitted).toHaveLength(0);

    actionButton(row('name'), 'save')?.click();
    fixture.detectChanges();

    expect(emitted).toHaveLength(1);
    expect(emitted[0]).toEqual({ name: 'Bob', role: 'user' });
    expect(Object.keys(emitted[0])).toEqual(['name', 'role']);
    expect(component.rowDrafts()).toEqual({});
    expect(rowValueInput(row('name')).value).toBe('Bob');

    typeInto(rowValueInput(row('role')), 'admin');
    actionButton(row('role'), 'save')?.click();
    fixture.detectChanges();

    expect(emitted[1]).toEqual({ name: 'Bob', role: 'admin' });
    expect(Object.keys(emitted[1])).toEqual(['name', 'role']);
    expect(rowValueInput(row('name')).value).toBe('Bob');
  });

  it('defect 2: deleting a key inherited from inputObject removes it from the list and the emitted object', () => {
    fixture.componentRef.setInput('inputObject', { a: '1', b: '2' });
    fixture.detectChanges();
    const emitted: Record<string, unknown>[] = [];
    component.objectBuildEvent.subscribe((value) => emitted.push(value));

    actionButton(row('a'), 'delete')?.click();
    fixture.detectChanges();

    expect(emitted).toEqual([{ b: '2' }]);
    expect(component.objectKeys()).toEqual(['b']);
    expect(rows()).toHaveLength(1);
    expect(rowValueInput(row('b')).value).toBe('2');

    component.buildObject();
    component.constructObject('c', '3');
    expect(component.objectKeys()).toEqual(['b', 'c']);
    expect(component.objectKeys()).not.toContain('a');

    component.newKey.set('a');
    component.newValue.set('9');
    component.buildObject();
    expect(component.objectKeys().sort()).toEqual(['a', 'b', 'c']);
    expect(component.builtObjectValue('a')).toBe('9');
  });

  it('defect 3: readonly keys render the library read-only view, disable actions and are guarded in code', () => {
    fixture.componentRef.setInput('inputObject', { a: '1', editable: '2' });
    fixture.componentRef.setInput('readonlyProperties', ['a']);
    fixture.detectChanges();
    const emitted: Record<string, unknown>[] = [];
    component.objectBuildEvent.subscribe((value) => emitted.push(value));

    component.modifyProperty('a', 'changed');
    component.deleteProperty('a');
    fixture.detectChanges();

    expect(emitted).toHaveLength(0);
    expect(component.builtObjectValue('a')).toBe('1');
    expect(component.objectKeys()).toEqual(['a', 'editable']);

    const readonlyRow = row('a');
    expect(editableInputs(readonlyRow)).toHaveLength(0);
    expect(fieldHosts(readonlyRow)[1].textContent).toContain('1');
    expect(fieldHosts(readonlyRow)[0].textContent).toContain('a');
    expect((actionButton(readonlyRow, 'save') as HTMLButtonElement).disabled).toBe(true);
    expect((actionButton(readonlyRow, 'delete') as HTMLButtonElement).disabled).toBe(true);
    expect(editableInputs(row('editable'))).toHaveLength(1);
    expect((actionButton(row('editable'), 'save') as HTMLButtonElement).disabled).toBe(false);

    component.modifyProperty('editable', '3');
    expect(emitted).toEqual([{ a: '1', editable: '3' }]);

    component.deleteProperty('editable');
    expect(emitted[1]).toEqual({ a: '1' });
  });

  it('adds a new property through the library fields and clears the draft', () => {
    fixture.componentRef.setInput('inputObject', { name: 'Alice' });
    fixture.detectChanges();
    const emitted: Record<string, unknown>[] = [];
    component.objectBuildEvent.subscribe((value) => emitted.push(value));

    expect(addButtons()).toHaveLength(0);
    typeInto(addInputs()[0], 'age');
    typeInto(addInputs()[1], '30');

    expect(addButtons()).toHaveLength(2);

    addButtons()[0].click();
    fixture.detectChanges();

    expect(emitted).toEqual([{ name: 'Alice', age: '30' }]);
    expect(rows()).toHaveLength(2);
    expect(component.newKey()).toBeUndefined();
    expect(component.newValue()).toBeUndefined();
    expect(addInputs().map((input) => input.value)).toEqual(['', '']);
    expect(addButtons()).toHaveLength(0);
  });

  it('discards the new-property draft through the discard action', () => {
    typeInto(addInputs()[0], 'temp');
    typeInto(addInputs()[1], 'value');
    expect(addButtons()).toHaveLength(2);

    addButtons()[1].click();
    fixture.detectChanges();

    expect(component.newKey()).toBeUndefined();
    expect(component.newValue()).toBeUndefined();
    expect(addInputs().map((input) => input.value)).toEqual(['', '']);
    expect(addButtons()).toHaveLength(0);
  });

  it('declares every component.add_properties key in both locale catalogs', () => {
    const templateKeys = new Set(
      [...source.matchAll(/component\.add_properties\.[\w.]+/g)].map(([key]) => key).filter((key) => !key.endsWith('.'))
    );
    const scriptKeys = new Set(
      [...componentSource.matchAll(/component\.add_properties\.[\w.]+/g)]
        .map(([key]) => key)
        .filter((key) => !key.endsWith('.'))
    );
    const keys = new Set([...templateKeys, ...scriptKeys]);
    expect(keys.size).toBeGreaterThan(0);
    for (const key of keys) {
      const en = resolveKey(libEn, key);
      const pt = resolveKey(libPt, key);
      expect(en, `English catalog: ${key}`).toBeTypeOf('string');
      expect(pt, `Portuguese catalog: ${key}`).toBeTypeOf('string');
      expect((en as string).trim().length, `English catalog empty: ${key}`).toBeGreaterThan(0);
      expect((pt as string).trim().length, `Portuguese catalog empty: ${key}`).toBeGreaterThan(0);
    }
  });

  it('associates every editable label with its input id, captions read-only fields and keeps ids unique and resolved', () => {
    fixture.componentRef.setInput('inputObject', { name: 'Alice', role: 'admin' });
    fixture.componentRef.setInput('readonlyProperties', ['name']);
    fixture.detectChanges();
    typeInto(addInputs()[0], 'age');
    typeInto(addInputs()[1], '30');

    const editable = Array.from(host().querySelectorAll<HTMLInputElement>('ngx-decaf-input input'));
    expect(editable).toHaveLength(3);
    const labels = Array.from(host().querySelectorAll<HTMLLabelElement>('label[for]'));
    const labelText = new Map(labels.map((label) => [label.getAttribute('for'), label.textContent?.trim() ?? '']));
    for (const input of editable) {
      expect(input.id, 'editable input id').toBeTruthy();
      expect(labelText.get(input.id), `label for ${input.id}`).toBeTruthy();
    }
    expect(editable.map((input) => labelText.get(input.id))).toEqual([
      'Prop value',
      'New Prop name',
      'New Prop value',
    ]);

    const readonlyRow = row('name');
    expect(editableInputs(readonlyRow)).toHaveLength(0);
    const captions = Array.from(readonlyRow.querySelectorAll('label')).filter((label) => !label.hasAttribute('for'));
    expect(captions.map((label) => label.textContent?.trim())).toEqual(['Prop name', 'Prop value']);
    expect(((readonlyRow.querySelectorAll('ngx-decaf-label')[0] as HTMLElement).querySelector('label') as HTMLElement).textContent?.trim()).toBe('Prop name');

    const ids = Array.from(host().querySelectorAll<HTMLElement>('[id]')).map((element) => element.id);
    expect(new Set(ids).size, 'duplicate ids').toBe(ids.length);
    const idSet = new Set(ids);
    for (const label of labels) {
      expect(idSet.has(label.getAttribute('for') as string), `dangling for=${label.getAttribute('for')}`).toBe(true);
    }
    for (const refAttr of ['aria-describedby', 'aria-labelledby']) {
      for (const element of Array.from(host().querySelectorAll(`[${refAttr}]`))) {
        for (const ref of (element.getAttribute(refAttr) ?? '').split(/\s+/).filter(Boolean)) {
          expect(idSet.has(ref), `dangling ${refAttr}=${ref}`).toBe(true);
        }
      }
    }
    for (const rowEl of rows()) expect(rowEl.hasAttribute('id'), 'static id on a repeatable row').toBe(false);
  });

  it('gives every icon action a unique row-specific translated name and hides its icon from assistive tech', () => {
    fixture.componentRef.setInput('inputObject', { name: 'Alice', role: 'admin' });
    fixture.componentRef.setInput('readonlyProperties', ['name']);
    fixture.detectChanges();
    typeInto(addInputs()[0], 'age');

    const nameOf = (scope: HTMLElement, action: string): string | null =>
      actionButton(scope, action)?.getAttribute('aria-label') ?? null;
    expect(nameOf(row('name'), 'save')).toBe('Save property name');
    expect(nameOf(row('name'), 'delete')).toBe('Delete property name');
    expect(nameOf(row('role'), 'save')).toBe('Save property role');
    expect(nameOf(row('role'), 'delete')).toBe('Delete property role');
    expect(nameOf(addRow(), 'add')).toBe('Add property age');
    expect(nameOf(addRow(), 'discard')).toBe('Discard new property age');

    const buttonHosts = Array.from(host().querySelectorAll<HTMLElement>('ngx-decaf-button'));
    expect(buttonHosts).toHaveLength(6);
    const names = buttonHosts.map((buttonHost) => buttonHost.querySelector('button')?.getAttribute('aria-label') ?? '');
    for (const name of names) expect(name.trim()).toBeTruthy();
    expect(new Set(names).size, `duplicate accessible names: ${names.join(', ')}`).toBe(names.length);
    for (const buttonHost of buttonHosts) {
      expect(buttonHost.querySelector('ngx-decaf-icon')?.getAttribute('aria-hidden')).toBe('true');
    }

    TestBed.inject(TranslateService).use('pt');
    fixture.detectChanges();
    expect(nameOf(row('role'), 'save')).toBe('Salvar propriedade role');
    expect(nameOf(row('role'), 'delete')).toBe('Excluir propriedade role');
    expect(nameOf(addRow(), 'add')).toBe('Adicionar propriedade age');
    expect(nameOf(addRow(), 'discard')).toBe('Descartar nova propriedade age');
  });

  it('renders every action as a native button in DOM order with the library focus indicator', () => {
    fixture.componentRef.setInput('inputObject', { name: 'Alice' });
    fixture.detectChanges();
    typeInto(addInputs()[0], 'age');

    const actions = Array.from(host().querySelectorAll<HTMLElement>('[data-add-properties-action]'));
    expect(actions).toHaveLength(4);
    for (const actionHost of actions) {
      const native = actionHost.querySelector('button') as HTMLButtonElement;
      expect(native).toBeTruthy();
      expect(native.getAttribute('type')).toBe('button');
      expect(native.disabled).toBe(false);
      expect(native.classList.contains('focus-visible:outline-none')).toBe(true);
      expect(native.classList.contains('focus-visible:ring-2')).toBe(true);
    }
    for (const input of Array.from(host().querySelectorAll<HTMLInputElement>('ngx-decaf-input input'))) {
      expect(input.classList.contains('focus:outline-hidden')).toBe(true);
      expect(input.classList.contains('focus:ring-3')).toBe(true);
      expect(input.tabIndex).toBe(0);
    }

    const order = (a: Node, b: Node): boolean => Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
    const rowValue = rowValueInput(row('name'));
    expect(order(rowValue, actionButton(row('name'), 'save') as HTMLElement)).toBe(true);
    expect(order(actionButton(row('name'), 'save') as HTMLElement, actionButton(row('name'), 'delete') as HTMLElement)).toBe(true);
    expect(order(actionButton(row('name'), 'delete') as HTMLElement, addInputs()[0])).toBe(true);
    expect(order(addInputs()[0], addInputs()[1])).toBe(true);
    expect(order(addInputs()[1], actionButton(addRow(), 'add') as HTMLElement)).toBe(true);
    expect(order(actionButton(addRow(), 'add') as HTMLElement, actionButton(addRow(), 'discard') as HTMLElement)).toBe(true);

    const emitted: Record<string, unknown>[] = [];
    component.objectBuildEvent.subscribe((value) => emitted.push(value));
    typeInto(addInputs()[1], '30');
    // A native button emits the same click for pointer and keyboard (Enter/Space) activation.
    actionButton(addRow(), 'add')?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    fixture.detectChanges();
    expect(emitted).toEqual([{ name: 'Alice', age: '30' }]);
  });

  it('moves focus and announces add and delete through the polite live region', async () => {
    fixture.componentRef.setInput('inputObject', { a: '1', b: '2', c: '3' });
    fixture.detectChanges();
    const region = (): HTMLElement => host().querySelector<HTMLElement>('[aria-live="polite"]') as HTMLElement;
    expect(region()).toBeTruthy();
    expect(region().getAttribute('aria-live')).toBe('polite');
    expect(region().classList.contains('sr-only')).toBe(true);
    expect(region().textContent?.trim()).toBe('');

    const settle = async (assertion: () => void): Promise<void> => {
      await vi.waitFor(() => {
        TestBed.tick();
        fixture.detectChanges();
        assertion();
      });
    };

    actionButton(row('b'), 'delete')?.click();
    fixture.detectChanges();
    expect(region().textContent?.trim(), 'cleared before announcing').toBe('');
    await settle(() => {
      expect(region().textContent?.trim()).toBe('Property b removed');
      expect(document.activeElement).toBe(actionButton(row('c'), 'delete'));
    });

    actionButton(row('c'), 'delete')?.click();
    fixture.detectChanges();
    await settle(() => {
      expect(region().textContent?.trim()).toBe('Property c removed');
      expect(document.activeElement).toBe(actionButton(row('a'), 'delete'));
    });

    actionButton(row('a'), 'delete')?.click();
    fixture.detectChanges();
    await settle(() => {
      expect(region().textContent?.trim()).toBe('Property a removed');
      expect(document.activeElement).toBe(host().querySelector('[data-add-properties-new-key] input'));
    });

    typeInto(addInputs()[0], 'x');
    typeInto(addInputs()[1], '9');
    addButtons()[0].click();
    fixture.detectChanges();
    expect(region().textContent?.trim(), 'cleared before the add announcement').toBe('');
    await settle(() => {
      expect(region().textContent?.trim()).toBe('Property x added');
      expect(document.activeElement).toBe(rowValueInput(row('x')));
    });

    typeInto(addInputs()[0], 'x');
    typeInto(addInputs()[1], '10');
    addButtons()[0].click();
    fixture.detectChanges();
    expect(region().textContent?.trim(), 'repeated action clears before re-announcing').toBe('');
    await settle(() => {
      expect(region().textContent?.trim()).toBe('Property x added');
    });
  });

  it('moves focus after delete skipping read-only rows whose delete action is disabled', async () => {
    fixture.componentRef.setInput('inputObject', { a: '1', b: '2', c: '3' });
    fixture.componentRef.setInput('readonlyProperties', ['b']);
    fixture.detectChanges();
    const settle = async (assertion: () => void): Promise<void> => {
      await vi.waitFor(() => {
        TestBed.tick();
        fixture.detectChanges();
        assertion();
      });
    };

    const delA = actionButton(row('a'), 'delete') as HTMLButtonElement;
    delA.focus();
    delA.click();
    fixture.detectChanges();
    await settle(() => {
      expect(document.activeElement).toBe(actionButton(row('c'), 'delete'));
    });

    const delC = actionButton(row('c'), 'delete') as HTMLButtonElement;
    delC.focus();
    delC.click();
    fixture.detectChanges();
    await settle(() => {
      expect(document.activeElement).toBe(host().querySelector('[data-add-properties-new-key] input'));
    });
  });

  it('moves focus to the previous focusable delete action when the next row is read-only', async () => {
    fixture.componentRef.setInput('inputObject', { a: '1', b: '2', c: '3' });
    fixture.componentRef.setInput('readonlyProperties', ['b']);
    fixture.detectChanges();
    const delC = actionButton(row('c'), 'delete') as HTMLButtonElement;
    delC.focus();
    delC.click();
    fixture.detectChanges();
    await vi.waitFor(() => {
      TestBed.tick();
      fixture.detectChanges();
      expect(document.activeElement).toBe(actionButton(row('a'), 'delete'));
    });
  });

  it('falls back to the add-row name input when every remaining row after a delete is read-only', async () => {
    fixture.componentRef.setInput('inputObject', { id: '42', name: 'Alice', role: 'admin' });
    fixture.componentRef.setInput('readonlyProperties', ['id', 'name']);
    fixture.detectChanges();
    const delRole = actionButton(row('role'), 'delete') as HTMLButtonElement;
    delRole.focus();
    delRole.click();
    fixture.detectChanges();
    await vi.waitFor(() => {
      TestBed.tick();
      fixture.detectChanges();
      expect(document.activeElement).toBe(host().querySelector('[data-add-properties-new-key] input'));
    });
  });

  it('falls back to the add-row name input when an added key collides with a read-only key', async () => {
    fixture.componentRef.setInput('inputObject', { name: 'Alice' });
    fixture.componentRef.setInput('readonlyProperties', ['name']);
    fixture.detectChanges();
    typeInto(addInputs()[0], 'name');
    typeInto(addInputs()[1], 'Bob');
    addButtons()[0].click();
    fixture.detectChanges();
    await vi.waitFor(() => {
      TestBed.tick();
      fixture.detectChanges();
      expect(document.activeElement).toBe(host().querySelector('[data-add-properties-new-key] input'));
    });
  });

  it('moves focus to the add-row name input after discarding the draft', async () => {
    typeInto(addInputs()[0], 'temp');
    const discard = addButtons()[1];
    discard.focus();
    discard.click();
    fixture.detectChanges();
    await vi.waitFor(() => {
      TestBed.tick();
      fixture.detectChanges();
      expect(document.activeElement).toBe(host().querySelector('[data-add-properties-new-key] input'));
    });
  });

  it('clears both add-row fields when add activates before change detection renders the typed value', async () => {
    fixture.componentRef.setInput('inputObject', { name: 'Alice' });
    fixture.detectChanges();
    const emitted: Record<string, unknown>[] = [];
    component.objectBuildEvent.subscribe((value) => emitted.push(value));

    typeInto(addInputs()[0], 'alpha');
    // Typed value and activation happen in the same turn, before any change detection renders it.
    addInputs()[1].value = '1';
    addInputs()[1].dispatchEvent(new Event('input'));
    addButtons()[0].click();
    fixture.detectChanges();

    await vi.waitFor(() => {
      TestBed.tick();
      fixture.detectChanges();
      expect(addInputs().map((input) => input.value)).toEqual(['', '']);
    });
    expect(emitted).toEqual([{ name: 'Alice', alpha: '1' }]);
    expect(component.newKey()).toBeUndefined();
    expect(component.newValue()).toBeUndefined();
  });

  it('clears both add-row fields on discard when triggered before change detection renders the typed value', async () => {
    typeInto(addInputs()[0], 'temp');
    addInputs()[1].value = 'x';
    addInputs()[1].dispatchEvent(new Event('input'));
    addButtons()[1].click();
    fixture.detectChanges();

    await vi.waitFor(() => {
      TestBed.tick();
      fixture.detectChanges();
      expect(addInputs().map((input) => input.value)).toEqual(['', '']);
    });
    expect(component.newKey()).toBeUndefined();
    expect(component.newValue()).toBeUndefined();
  });

  it('derives every field and round action box from --dcf-control-height without dcf-touch-target', () => {
    fixture.componentRef.setInput('inputObject', { name: 'Alice' });
    fixture.detectChanges();
    typeInto(addInputs()[0], 'age');

    const inputs = Array.from(host().querySelectorAll<HTMLInputElement>('ngx-decaf-input input'));
    expect(inputs.length).toBeGreaterThanOrEqual(2);
    for (const input of inputs) {
      expect(input.classList.contains('h-(--dcf-control-height)'), input.className).toBe(true);
      expect(input.closest('.dcf-touch-target')).toBeNull();
    }
    const buttons = Array.from(host().querySelectorAll<HTMLElement>('ngx-decaf-button button'));
    expect(buttons).toHaveLength(4);
    for (const button of buttons) {
      expect(button.classList.contains('rounded-full')).toBe(true);
      expect(button.classList.contains('w-(--dcf-control-height)')).toBe(true);
      expect(button.classList.contains('h-(--dcf-control-height)')).toBe(true);
      expect(button.closest('.dcf-touch-target')).toBeNull();
    }
    expect(host().querySelectorAll('.dcf-touch-target')).toHaveLength(0);
    expect(source).not.toContain('dcf-touch-target');
  });

  it('passes axe in light and dark palettes with editable and readonly rows, a draft and the live region', async () => {
    fixture.componentRef.setInput('inputObject', { id: '42', name: 'Alice', role: 'admin' });
    fixture.componentRef.setInput('readonlyProperties', ['id', 'name']);
    fixture.detectChanges();
    typeInto(addInputs()[0], 'age');
    typeInto(addInputs()[1], '30');

    const runAxe = async (): Promise<void> => {
      const target = host();
      const results = await axe.run(target, {
        runOnly: {
          type: 'tag',
          values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'],
        },
        rules: { 'color-contrast': { enabled: false } },
      });
      const serious = results.violations
        .filter((violation) => violation.impact === 'serious' || violation.impact === 'critical')
        .map((violation) => ({
          id: violation.id,
          impact: violation.impact,
          nodes: violation.nodes.map((node) => node.target),
        }));
      expect(serious).toEqual([]);
    };

    await runAxe();
    TestBed.inject(NgxMediaService).setColorScheme(WindowColorSchemes.dark);
    fixture.detectChanges();
    expect(host().classList.contains('dcf-palette-dark')).toBe(true);
    await runAxe();
  });

  it('follows the dark palette from NgxMediaService and honors enableDarkMode', () => {
    const mediaService = TestBed.inject(NgxMediaService);
    mediaService.setColorScheme(WindowColorSchemes.light);
    fixture.detectChanges();
    expect(host().classList.contains('dcf-palette-dark')).toBe(false);

    mediaService.setColorScheme(WindowColorSchemes.dark);
    fixture.detectChanges();
    expect(host().classList.contains('dcf-palette-dark')).toBe(true);

    fixture.componentRef.setInput('enableDarkMode', false);
    mediaService.setColorScheme(WindowColorSchemes.light);
    fixture.detectChanges();
    mediaService.setColorScheme(WindowColorSchemes.dark);
    fixture.detectChanges();
    expect(host().classList.contains('dcf-palette-dark')).toBe(true);
  });
});
