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

    it('renders the figure and figcaption slots when a caption is set', () => {
      fixture.componentRef.setInput('caption', 'Caption');
      fixture.detectChanges();
      expectSlotRendered(imageTheme.figure);
      expectSlotRendered(imageTheme.figcaption);
    });
  });

  describe('caption', () => {
    it('renders no figure or figcaption without a caption', () => {
      expect(fixture.nativeElement.querySelector('figure')).toBeNull();
      expect(fixture.nativeElement.querySelector('figcaption')).toBeNull();
    });

    it('wraps the unchanged image markup in a figure with a figcaption', () => {
      fixture.componentRef.setInput('alt', 'Test alt');
      fixture.componentRef.setInput('caption', 'A caption');
      fixture.detectChanges();
      const figure = fixture.nativeElement.querySelector('figure') as HTMLElement;
      expect(figure).toBeTruthy();
      const wrap = figure.querySelector('div') as HTMLElement;
      for (const token of imageTheme.wrap.split(' ')) {
        expect(wrap.classList.contains(token)).toBe(true);
      }
      expect(figure.querySelector('figcaption')?.textContent?.trim()).toBe('A caption');
      const img = figure.querySelector('img') as HTMLImageElement;
      expect(img.alt).toBe('Test alt');
      expect(img.src).toContain('example.com/image.jpg');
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

    it('renders the figure and figcaption slots on a captioned cell', () => {
      fixture.componentRef.setInput('images', [{ src: 'https://example.com/a.jpg', alt: 'A', caption: 'Cap A' }]);
      fixture.detectChanges();
      expectSlotRendered(imageGridTheme.figure);
      expectSlotRendered(imageGridTheme.figcaption);
    });
  });

  describe('captions', () => {
    it('keeps a captionless cell as the plain div and img', () => {
      expect(fixture.nativeElement.querySelector('figure')).toBeNull();
      const img = fixture.nativeElement.querySelector('img') as HTMLImageElement;
      const cell = img.parentElement as HTMLElement;
      expect(cell.tagName).toBe('DIV');
      expect(cell.children.length).toBe(1);
      expect(cell.parentElement?.children.length).toBe(2);
    });

    it('wraps a captioned cell as figure > ngx-decaf-image + figcaption', () => {
      fixture.componentRef.setInput('images', [{ src: 'https://example.com/a.jpg', alt: 'A', caption: 'Cap A' }]);
      fixture.detectChanges();
      const figure = fixture.nativeElement.querySelector('figure') as HTMLElement;
      expect(figure).toBeTruthy();
      expect(figure.querySelector('ngx-decaf-image')).toBeTruthy();
      expect(figure.querySelector('figcaption')?.textContent?.trim()).toBe('Cap A');
      const img = figure.querySelector('img') as HTMLImageElement;
      expect(img.alt).toBe('A');
      for (const token of imageGridTheme.image.split(' ')) {
        expect(img.classList.contains(token)).toBe(true);
      }
    });

    it('renders a mixed grid with a figure only for the captioned entry', () => {
      fixture.componentRef.setInput('images', [
        { src: 'https://example.com/a.jpg', alt: 'A', caption: 'Cap A' },
        { src: 'https://example.com/b.jpg', alt: 'B' },
      ]);
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelectorAll('figure').length).toBe(1);
      expect(fixture.nativeElement.querySelectorAll('img').length).toBe(2);
      const plainCell = fixture.nativeElement.querySelectorAll('div > div')[1] as HTMLElement;
      expect(plainCell.firstElementChild?.tagName).toBe('IMG');
    });

    it('tracks cells by image.src so a caption change keeps the same img element', () => {
      // Entry b (src unchanged, no caption) must keep its img element across the change.
      const before = fixture.nativeElement.querySelectorAll('img')[1] as HTMLImageElement;
      fixture.componentRef.setInput('images', [
        { src: 'https://example.com/a.jpg', alt: 'A', caption: 'Now captioned' },
        { src: 'https://example.com/b.jpg', alt: 'B' },
      ]);
      fixture.detectChanges();
      const after = fixture.nativeElement.querySelectorAll('img')[1] as HTMLImageElement;
      expect(after).toBe(before);
    });
  });

  it('DcfImageComponent theme input overrides every theme slot one level deep', () => {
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
