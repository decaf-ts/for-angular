/**
 * @module lib/components/dropdown/item/dropdown-item.component.spec
 * @description Contract tests for {@link DcfDropdownItemComponent}.
 */
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { expectThemeOverrideRendered } from '../../../shared/theme-testing';
import { DcfDropdownItemComponent } from './dropdown-item.component';

describe('DcfDropdownItemComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DcfDropdownItemComponent],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('renders a menuitem button with the themed classes', () => {
    const fixture = TestBed.createComponent(DcfDropdownItemComponent);
    fixture.detectChanges();
    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    expect(button.getAttribute('role')).toBe('menuitem');
    expect(button.classList.contains('block')).toBe(true);
  });

  it('DcfDropdownItemComponent theme input overrides every theme slot', () => {
    const fixture = TestBed.createComponent(DcfDropdownItemComponent);
    fixture.detectChanges();
    expectThemeOverrideRendered(fixture);
  });
});
