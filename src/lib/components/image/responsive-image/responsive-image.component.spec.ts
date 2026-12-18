import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DcfResponsiveImageComponent } from './responsive-image.component';
import { responsiveImageTheme } from './theme';
import { expectThemeOverrideRendered } from '../../../shared/theme-testing';

describe('DcfResponsiveImageComponent', () => {
  let fixture: ComponentFixture<DcfResponsiveImageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DcfResponsiveImageComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(DcfResponsiveImageComponent);
    fixture.detectChanges();
  });

  it('renders', () => {
    expect(fixture.nativeElement.querySelector('img')).toBeTruthy();
  });

  describe('responsiveImageTheme contract', () => {
    /**
     * @description Finds the rendered element carrying every class token of a theme slot.
     * @summary Scans the fixture subtree for an element whose class list contains all tokens
     * of the given class string, proving the slot renders token-complete through the DOM.
     * @param {string} classes - The theme slot class string.
     * @return {HTMLElement | null} The matching element, or null when absent.
     */
    function elementWithClasses(classes: string): HTMLElement | null {
      const tokens = classes.split(' ');
      const all = Array.from(fixture.nativeElement.querySelectorAll('*')) as HTMLElement[];
      return all.find((el) => tokens.every((token) => el.classList.contains(token))) ?? null;
    }

    /**
     * @description Asserts a theme slot renders token-complete on a single element.
     * @param {string} classes - The theme slot class string.
     * @return {void} Throws when no element carries every token.
     */
    function expectSlotRendered(classes: string): void {
      const el = elementWithClasses(classes);
      expect(el, `slot not rendered: "${classes}"`).toBeTruthy();
      for (const token of classes.split(' ')) {
        expect(el?.classList.contains(token)).toBe(true);
      }
    }

    it('renders every theme slot', () => {
      expectSlotRendered(responsiveImageTheme.wrap);
      expectSlotRendered(responsiveImageTheme.frame);
      expectSlotRendered(responsiveImageTheme.image);
    });
  });

  it('DcfResponsiveImageComponent theme input overrides every theme slot', () => {
    expectThemeOverrideRendered(fixture);
  });
});
