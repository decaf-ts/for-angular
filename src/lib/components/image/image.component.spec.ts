import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DcfImageComponent, DcfImageGridComponent } from './image.component';
import { imageTheme } from './image.theme';
import { imageGridTheme } from './image-grid.theme';

describe('DcfImageComponent', () => {
  let fixture: ComponentFixture<DcfImageComponent>;
  let component: DcfImageComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DcfImageComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(DcfImageComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('src', 'https://example.com/image.jpg');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render img with correct src', () => {
    const img = fixture.nativeElement.querySelector('img');
    expect(img.src).toContain('example.com/image.jpg');
  });

  it('should set alt text', () => {
    fixture.componentRef.setInput('alt', 'Test alt');
    fixture.detectChanges();
    const img = fixture.nativeElement.querySelector('img');
    expect(img.alt).toBe('Test alt');
  });

  it('should append className to img', () => {
    fixture.componentRef.setInput('className', 'extra-class');
    fixture.detectChanges();
    const img = fixture.nativeElement.querySelector('img');
    expect(img.className).toContain('extra-class');
  });

  describe('imageTheme contract', () => {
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

    it('renders the wrapper slot', () => {
      expectSlotRendered(imageTheme.wrap);
    });

    it('renders the fluid fallback and base rounding without an explicit width', () => {
      expectSlotRendered(`${imageTheme.imageFluid} ${imageTheme.imageBase}`);
    });

    it('renders the base rounding when an explicit width is set', () => {
      fixture.componentRef.setInput('width', 320);
      fixture.detectChanges();
      expectSlotRendered(imageTheme.imageBase);
    });
  });
});

describe('DcfImageGridComponent', () => {
  let fixture: ComponentFixture<DcfImageGridComponent>;
  let component: DcfImageGridComponent;

  const images = [
    { src: 'https://example.com/a.jpg', alt: 'A' },
    { src: 'https://example.com/b.jpg', alt: 'B' },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DcfImageGridComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(DcfImageGridComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('images', images);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render all images', () => {
    const imgs = fixture.nativeElement.querySelectorAll('img');
    expect(imgs.length).toBe(2);
  });

  it('should apply 2-column grid class by default', () => {
    const div = fixture.nativeElement.querySelector('div');
    expect(div.className).toContain('grid-cols-1 sm:grid-cols-2');
  });

  it('should apply 3-column grid class', () => {
    fixture.componentRef.setInput('columns', 3);
    fixture.detectChanges();
    const div = fixture.nativeElement.querySelector('div');
    expect(div.className).toContain('xl:grid-cols-3');
  });

  describe('imageGridTheme contract', () => {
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

    it('renders the image slot on every grid image', () => {
      expectSlotRendered(imageGridTheme.image);
      const imgs = fixture.nativeElement.querySelectorAll('img');
      for (const img of imgs) {
        for (const token of imageGridTheme.image.split(' ')) {
          expect(img.classList.contains(token)).toBe(true);
        }
      }
    });
  });
});
