import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DcfThreeColumnImageGridComponent } from './three-column-image-grid.component';
import { threeColumnImageGridTheme } from './theme';
import { expectThemeOverrideRendered } from '../../../shared/theme-testing';

describe('DcfThreeColumnImageGridComponent', () => {
  let fixture: ComponentFixture<DcfThreeColumnImageGridComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DcfThreeColumnImageGridComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(DcfThreeColumnImageGridComponent);
    fixture.detectChanges();
  });

  it('renders', () => {
    expect(fixture.nativeElement.querySelectorAll('img').length).toBe(3);
  });

  describe('threeColumnImageGridTheme contract', () => {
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

    it('renders the grid slot', () => {
      expectSlotRendered(threeColumnImageGridTheme.grid);
    });

    it('renders the image slot on every grid image', () => {
      expectSlotRendered(threeColumnImageGridTheme.image);
      const imgs = fixture.nativeElement.querySelectorAll('img');
      for (const img of imgs) {
        for (const token of threeColumnImageGridTheme.image.split(' ')) {
          expect(img.classList.contains(token)).toBe(true);
        }
      }
    });
  });

  it('DcfThreeColumnImageGridComponent theme input overrides every theme slot', () => {
    expectThemeOverrideRendered(fixture);
  });
});
