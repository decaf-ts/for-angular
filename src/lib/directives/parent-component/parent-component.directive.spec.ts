import { Component, isSignal, computed, input } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { DcfBaseDirective } from '../base/base.directive';
import { DcfParentComponentDirective } from './parent-component.directive';

@Component({
  template: '',
  standalone: true,
})
class TestParentDirectiveComponent extends DcfParentComponentDirective {
  /** @description Theme input (fixture shim). */
  readonly theme = input<Partial<object>>();
  /** @description Effective theme map (fixture shim). */
  protected readonly resolvedTheme = computed<object>(() => this.theme() ?? {});
}

describe('parent-component.directive', () => {
  let fixture: ComponentFixture<TestParentDirectiveComponent>;
  let component: TestParentDirectiveComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestParentDirectiveComponent],
      providers: [
        provideRouter([]),
        {
          provide: TranslateService,
          useValue: { instant: (k: string) => k, get: (k: string) => k },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(TestParentDirectiveComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('extends DcfBaseDirective', () => {
    expect(component).toBeInstanceOf(DcfBaseDirective);
  });

  it('declares signal inputs for pagination and parent form', () => {
    expect(component.page()).toBe(1);
    expect(component.pages()).toBe(1);
    expect(component.cols()).toBe(1);
    expect(component.rows()).toBe(1);
    expect(isSignal(component.match)).toBe(true);
    expect(component.match()).toBe(false);
    expect(component.parentForm()).toBeUndefined();
  });

  it('computes activePage and activeIndex on page transition', async () => {
    const mockChildren = [
      { name: 'step0', label: 'Step 0' },
      { name: 'step1', label: 'Step 1' },
    ];
    fixture.componentRef.setInput('children', mockChildren);
    fixture.detectChanges();

    const pageContent = component.getActivePage(1, true);
    expect(pageContent).toEqual(mockChildren[1]);
    expect(component.activeIndex).toBe(1);

    await vi.waitFor(() => expect(component.activePage).toEqual(mockChildren[1]));
  });

  it('updates layout matrix when children change', () => {
    const mockChildren = [{ name: 'field1' }, { name: 'field2' }];
    fixture.componentRef.setInput('children', mockChildren);
    fixture.componentRef.setInput('cols', 2);
    fixture.detectChanges();

    expect(component.children()).toEqual(mockChildren);
    expect(component.cols()).toBe(2);
  });
});
