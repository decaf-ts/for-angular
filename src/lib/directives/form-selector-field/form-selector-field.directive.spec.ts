import { Component, computed, input } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { DcfFormSelectorFieldDirective } from './form-selector-field.directive';

@Component({
  selector: 'ngx-decaf-test-selector',
  template: `<div></div>`,
})
class TestSelectorComponent extends DcfFormSelectorFieldDirective {
  /** @description Theme input (fixture shim). */
  readonly theme = input<Partial<object>>();
  /** @description Effective theme map (fixture shim). */
  protected readonly resolvedTheme = computed<object>(() => this.theme() ?? {});
}

describe('DcfFormSelectorFieldDirective', () => {
  let fixture: ComponentFixture<TestSelectorComponent>;
  let component: TestSelectorComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideRouter([])],
      imports: [TestSelectorComponent, TranslateModule.forRoot()],
    }).compileComponents();

    fixture = TestBed.createComponent(TestSelectorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('creates instance', () => {
    expect(component).toBeTruthy();
  });

  describe('handleSelect', () => {
    it('selects option value', () => {
      component.handleSelect('option-1');
      expect(component.value()).toBe('option-1');
    });

    it('ignores selection when disabled', () => {
      fixture.componentRef.setInput('disabled', true);
      fixture.detectChanges();
      component.handleSelect('option-1');
      expect(component.value()).toBeUndefined();
    });
  });

  describe('compareValues & isSelected', () => {
    it('compares with strict equality by default', () => {
      expect(component.compareValues('a', 'a')).toBe(true);
      expect(component.compareValues('a', 'b')).toBe(false);
    });

    it('compares using custom comparator function', () => {
      fixture.componentRef.setInput('compareWith', (a: any, b: any) => a?.id === b?.id);
      fixture.detectChanges();

      expect(component.compareValues({ id: 1, name: 'First' }, { id: 1, name: 'Other' })).toBe(true);
      expect(component.compareValues({ id: 1 }, { id: 2 })).toBe(false);
    });

    it('compares using property name string', () => {
      fixture.componentRef.setInput('compareWith', 'code');
      fixture.detectChanges();

      expect(component.compareValues({ code: 'US' }, { code: 'US', extra: true })).toBe(true);
      expect(component.compareValues({ code: 'US' }, { code: 'BR' })).toBe(false);
    });

    it('checks isSelected for scalar value', () => {
      component.value.set('selected-item');
      expect(component.isSelected('selected-item')).toBe(true);
      expect(component.isSelected('other-item')).toBe(false);
    });

    it('checks isSelected for array value', () => {
      component.value.set(['item-1', 'item-2']);
      expect(component.isSelected('item-1')).toBe(true);
      expect(component.isSelected('item-3')).toBe(false);
    });
  });

  describe('getSelectedOptionLabel', () => {
    it('resolves option label from options array', () => {
      fixture.componentRef.setInput('options', [
        { text: 'United States', value: 'us' },
        { text: 'Brazil', value: 'br' },
      ]);
      fixture.detectChanges();

      expect(component.getSelectedOptionLabel('br')).toBe('Brazil');
      expect(component.getSelectedOptionLabel('unknown')).toBe('unknown');
      expect(component.getSelectedOptionLabel('')).toBe('');
    });
  });

  describe('hasSelectedOption', () => {
    it('is true only for a value matching an option that has a label', () => {
      fixture.componentRef.setInput('options', [{ text: 'Brazil', value: 'br' }, { value: 'us' }]);
      fixture.detectChanges();

      expect(component.hasSelectedOption('br')).toBe(true);
      expect(component.hasSelectedOption('us')).toBe(false);
      expect(component.hasSelectedOption('unknown')).toBe(false);
      expect(component.hasSelectedOption('')).toBe(false);
    });
  });
});
