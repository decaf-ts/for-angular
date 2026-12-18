import { isSignal } from '@angular/core';
import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { readFileSync } from 'fs';
import { join } from 'path';
import { NgxRenderingEngine } from '../../engine/NgxRenderingEngine';
import { NgxMediaService } from '../../services/media/media.service';
import { WindowColorSchemes } from '../../shared/constants';
import libEn from '../../i18n/data/en.json';
import libPt from '../../i18n/data/pt.json';
import { DcfAddPropertiesComponent } from './add-properties.component';
import { addPropertiesTheme } from './theme';

describe('DcfAddPropertiesComponent', () => {
  let fixture: ComponentFixture<DcfAddPropertiesComponent>;
  let component: DcfAddPropertiesComponent;

  const host = (): HTMLElement => fixture.nativeElement as HTMLElement;
  const rows = (): HTMLElement[] => Array.from(host().querySelectorAll<HTMLElement>('.dcf-add-properties-row'));
  const rowInputs = (row: HTMLElement): HTMLInputElement[] =>
    Array.from(row.querySelectorAll<HTMLInputElement>('input'));
  const rowButtons = (row: HTMLElement): HTMLButtonElement[] =>
    Array.from(row.querySelectorAll<HTMLButtonElement>('button'));
  const addRow = (): HTMLElement => host().querySelector<HTMLElement>('.dcf-add-properties-add') as HTMLElement;
  const addInputs = (): HTMLInputElement[] => Array.from(addRow().querySelectorAll<HTMLInputElement>('input'));
  const addButtons = (): HTMLButtonElement[] => Array.from(addRow().querySelectorAll<HTMLButtonElement>('button'));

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
      imports: [DcfAddPropertiesComponent, TranslateModule.forRoot()],
    }).compileComponents();
    const translate = TestBed.inject(TranslateService);
    translate.setTranslation('en', libEn, true);
    translate.use('en');
    fixture = TestBed.createComponent(DcfAddPropertiesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    TestBed.inject(NgxMediaService).setColorScheme(WindowColorSchemes.light);
    vi.restoreAllMocks();
  });

  it('should create and render the add row with no properties', () => {
    expect(component).toBeTruthy();
    expect(rows()).toHaveLength(0);
    expect(addRow()).toBeTruthy();
    expect(addInputs()).toHaveLength(2);
  });

  it('renders one row per inputObject key with translated labels and placeholders', () => {
    fixture.componentRef.setInput('inputObject', { name: 'Alice', role: 'admin' });
    fixture.detectChanges();

    expect(rows()).toHaveLength(2);
    expect(rowInputs(rows()[0]).map((input) => input.value)).toEqual(['name', 'Alice']);
    expect(rowInputs(rows()[1]).map((input) => input.value)).toEqual(['role', 'admin']);

    const text = host().textContent ?? '';
    expect(text).toContain('Prop name');
    expect(text).toContain('Prop value');
    expect(text).toContain('New Prop name');
    expect(text).toContain('New Prop value');
    expect(rowInputs(rows()[0])[0].placeholder).toBe('property name');
    expect(rowInputs(rows()[0])[1].placeholder).toBe('property value');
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
      component.elementClass,
    ]) {
      expect(isSignal(value)).toBe(true);
    }
    expect(component.objectBuildEvent).toBeTruthy();
  });

  it('renders every theme slot through the component and appends className to the root', () => {
    fixture.componentRef.setInput('inputObject', { name: 'Alice' });
    fixture.componentRef.setInput('className', 'custom-root');
    fixture.detectChanges();
    component.newKey.set('age');
    fixture.detectChanges();

    expectSlotRendered(addPropertiesTheme.root);
    expectSlotRendered(addPropertiesTheme.row);
    expectSlotRendered(addPropertiesTheme.field);
    expectSlotRendered(addPropertiesTheme.label);
    expectSlotRendered(addPropertiesTheme.input);
    expectSlotRendered(addPropertiesTheme.actions);
    expectSlotRendered(addPropertiesTheme.saveButton);
    expectSlotRendered(addPropertiesTheme.removeButton);
    expectSlotRendered(addPropertiesTheme.addRow);
    expect(host().querySelector('.dcf-add-properties')?.classList.contains('custom-root')).toBe(true);
    expect(component.elementClass()).toContain('custom-root');
  });

  it('defect 1: modifies the row by key using the value input only, never the row index', () => {
    fixture.componentRef.setInput('inputObject', { name: 'Alice', role: 'user' });
    fixture.detectChanges();
    const emitted: Record<string, unknown>[] = [];
    component.objectBuildEvent.subscribe((value) => emitted.push(value));

    rowInputs(rows()[0])[1].value = 'Bob';
    rowButtons(rows()[0])[0].click();
    fixture.detectChanges();

    expect(emitted).toHaveLength(1);
    expect(emitted[0]).toEqual({ name: 'Bob', role: 'user' });
    expect(Object.keys(emitted[0])).toEqual(['name', 'role']);

    rowInputs(rows()[1])[1].value = 'admin';
    rowButtons(rows()[1])[0].click();
    fixture.detectChanges();

    expect(emitted[1]).toEqual({ name: 'Bob', role: 'admin' });
    expect(Object.keys(emitted[1])).toEqual(['name', 'role']);
    expect(rowInputs(rows()[0])[1].value).toBe('Bob');
  });

  it('defect 2: deleting a key inherited from inputObject removes it from the list and the emitted object', () => {
    fixture.componentRef.setInput('inputObject', { a: '1', b: '2' });
    fixture.detectChanges();
    const emitted: Record<string, unknown>[] = [];
    component.objectBuildEvent.subscribe((value) => emitted.push(value));

    rowButtons(rows()[0])[1].click();
    fixture.detectChanges();

    expect(emitted).toEqual([{ b: '2' }]);
    expect(component.objectKeys()).toEqual(['b']);
    expect(rows()).toHaveLength(1);
    expect(rowInputs(rows()[0]).map((input) => input.value)).toEqual(['b', '2']);
  });

  it('defect 3: readonly keys cannot be edited or deleted through the methods', () => {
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

    const readonlyRow = rows()[0];
    expect(rowInputs(readonlyRow).every((input) => input.hasAttribute('readonly'))).toBe(true);
    expect(rowButtons(readonlyRow).every((button) => button.disabled)).toBe(true);

    component.modifyProperty('editable', '3');
    expect(emitted).toEqual([{ a: '1', editable: '3' }]);

    component.deleteProperty('editable');
    expect(emitted[1]).toEqual({ a: '1' });
  });

  it('adds a new property through the new-property row and clears the draft', () => {
    fixture.componentRef.setInput('inputObject', { name: 'Alice' });
    fixture.detectChanges();
    const emitted: Record<string, unknown>[] = [];
    component.objectBuildEvent.subscribe((value) => emitted.push(value));

    expect(addButtons()).toHaveLength(0);
    typeInto(addInputs()[0], 'age');
    typeInto(addInputs()[1], '30');

    expect(addButtons()).toHaveLength(2);
    expect(addButtons()[0].getAttribute('aria-label')).toBe('Add property');
    expect(addButtons()[1].getAttribute('aria-label')).toBe('Discard new property');

    addButtons()[0].click();
    fixture.detectChanges();

    expect(emitted).toEqual([{ name: 'Alice', age: '30' }]);
    expect(rows()).toHaveLength(2);
    expect(component.newKey()).toBeUndefined();
    expect(component.newValue()).toBeUndefined();
    expect(addInputs().map((input) => input.value)).toEqual(['', '']);
    expect(addButtons()).toHaveLength(0);
  });

  it('discards the new-property draft through the cancel action', () => {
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

  it('exposes translated accessible names on icon-only buttons and labels every input', () => {
    fixture.componentRef.setInput('inputObject', { name: 'Alice' });
    fixture.detectChanges();
    typeInto(addInputs()[0], 'age');

    const buttons = Array.from(host().querySelectorAll<HTMLButtonElement>('button'));
    expect(buttons.length).toBeGreaterThanOrEqual(4);
    for (const button of buttons) {
      expect(button.getAttribute('aria-label')?.trim()).toBeTruthy();
    }
    expect(rowButtons(rows()[0])[0].getAttribute('aria-label')).toBe('Save property');
    expect(rowButtons(rows()[0])[1].getAttribute('aria-label')).toBe('Delete property');

    const inputs = Array.from(host().querySelectorAll<HTMLInputElement>('input'));
    for (const input of inputs) {
      expect(input.closest('label')).toBeTruthy();
      expect(input.closest('label')?.textContent?.trim()).toBeTruthy();
    }

    const ownedElements = Array.from(host().querySelectorAll<HTMLElement>('*')).filter(
      (element) => element.closest('ngx-decaf-icon') === null
    );
    expect(ownedElements.filter((element) => element.hasAttribute('style'))).toHaveLength(0);
    expect(host().querySelectorAll('[id]')).toHaveLength(0);
  });

  it('declares every static component.add_properties key in both locale catalogs', () => {
    const source = readFileSync(
      join(process.cwd(), 'src/lib/components/add-properties/add-properties.component.html'),
      'utf8'
    );
    const keys = new Set(
      [...source.matchAll(/component\.add_properties\.[\w.]+/g)].map(([key]) => key).filter((key) => !key.endsWith('.'))
    );
    expect(keys.size).toBeGreaterThan(0);
    for (const key of keys) {
      expect(resolveKey(libEn, key), `English catalog: ${key}`).toBeTypeOf('string');
      expect(resolveKey(libPt, key), `Portuguese catalog: ${key}`).toBeTypeOf('string');
    }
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

  it('DcfAddPropertiesComponent theme input overrides every theme slot one level deep', () => {
    const read = (): Record<string, unknown> =>
      (component as unknown as { resolvedTheme: () => Record<string, unknown> }).resolvedTheme();
    expect(typeof (component as unknown as { theme: unknown }).theme).toBe('function');
    const defaults = read();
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
    for (const path of leaves) {
      const override: Record<string, unknown> = {};
      let cursor = override;
      path.forEach((key, index) => {
        if (index === path.length - 1) {
          cursor[key] = 'theme-probe-slot';
        } else {
          cursor[key] = {};
          cursor = cursor[key] as Record<string, unknown>;
        }
      });
      fixture.componentRef.setInput('theme', override);
      fixture.detectChanges();
      expect(valueAt(read(), path), path.join('.')).toBe('theme-probe-slot');
      for (const other of leaves.filter((p) => p.join('.') !== path.join('.') && !(path.length > 2 && p.slice(0, 2).join('.') === path.slice(0, 2).join('.')))) {
        expect(valueAt(read(), other), `sibling ${other.join('.')}`).toBe(valueAt(defaults, other));
      }
    }
    fixture.componentRef.setInput('theme', undefined);
    fixture.detectChanges();
    expect(read()).toEqual(defaults);
  });
})
