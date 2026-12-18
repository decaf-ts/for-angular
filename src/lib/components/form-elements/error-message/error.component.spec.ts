import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DcfFieldErrorComponent } from './error.component';
import { errorMessageTheme } from './theme';

describe('DcfFieldErrorComponent', () => {
  let fixture: ComponentFixture<DcfFieldErrorComponent>;
  let component: DcfFieldErrorComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DcfFieldErrorComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(DcfFieldErrorComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('error', 'This field is required');
    fixture.detectChanges();
  });

  it('creates', () => expect(component).toBeTruthy());

  it('renders the error message text', () => {
    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('This field is required');
  });

  it('applies caller-supplied classes to the error message container', () => {
    fixture.componentRef.setInput('className', 'custom-error');
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('div').classList.contains('custom-error')).toBe(true);
  });

  describe('errorMessageTheme contract', () => {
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

    it('renders the wrapper and error text slots', () => {
      fixture.detectChanges();
      expectSlotRendered(errorMessageTheme.wrapper);
      expectSlotRendered(errorMessageTheme.text);
    });
  });

  it('DcfFieldErrorComponent theme input overrides every theme slot one level deep', () => {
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
