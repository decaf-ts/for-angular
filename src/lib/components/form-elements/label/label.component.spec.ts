import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { firstValueFrom } from 'rxjs';
import { DcfLabelComponent } from './label.component';
import { labelTheme } from './theme';

@Component({
  standalone: true,
  imports: [DcfLabelComponent],
  template: `<ngx-decaf-label [for]="'projected-id'"><span>Projected Text</span></ngx-decaf-label>`,
})
class TestHostComponent {}

describe('DcfLabelComponent', () => {
  let fixture: ComponentFixture<DcfLabelComponent>;
  let component: DcfLabelComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DcfLabelComponent, TestHostComponent, TranslateModule.forRoot()],
    }).compileComponents();

    fixture = TestBed.createComponent(DcfLabelComponent);
    component = fixture.componentInstance;
  });

  it('creates', () => {
    expect(component).toBeTruthy();
  });

  it('renders label text', () => {
    fixture.componentRef.setInput('label', 'Username');
    fixture.detectChanges();

    const labelEl = fixture.nativeElement.querySelector('label');
    expect(labelEl.textContent).toContain('Username');
  });

  it('renders label text as text and never as markup', () => {
    fixture.componentRef.setInput('for', 'project-name');
    fixture.componentRef.setInput('label', '<em>Project name</em>');
    fixture.detectChanges();

    const control = document.createElement('input');
    control.id = 'project-name';
    fixture.nativeElement.append(control);
    const labelEl = fixture.nativeElement.querySelector('label') as HTMLLabelElement;
    expect(labelEl.textContent).toContain('<em>Project name</em>');
    expect(labelEl.querySelector('em')).toBeNull();
    expect(control.labels?.[0]?.textContent).toContain('<em>Project name</em>');
  });

  it('still resolves a translation key', async () => {
    const translate = TestBed.inject(TranslateService);
    translate.setTranslation('en', { 'form.project_name': 'Project name' });
    await firstValueFrom(translate.use('en'));
    fixture.componentRef.setInput('label', 'form.project_name');
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('label')?.textContent).toContain('Project name');
  });

  it('supports fallback text input when label is empty', () => {
    fixture.componentRef.setInput('text', 'Fallback Label');
    fixture.detectChanges();

    const labelEl = fixture.nativeElement.querySelector('label');
    expect(labelEl.textContent).toContain('Fallback Label');
  });

  it('sets the for attribute when for input is provided', () => {
    fixture.componentRef.setInput('for', 'username-field');
    fixture.detectChanges();

    const labelEl = fixture.nativeElement.querySelector('label');
    expect(labelEl.getAttribute('for')).toBe('username-field');
  });

  it('omits the for attribute when for is empty', () => {
    fixture.detectChanges();

    const labelEl = fixture.nativeElement.querySelector('label');
    expect(labelEl.getAttribute('for')).toBeNull();
  });

  it('renders a required asterisk when required is true', () => {
    fixture.componentRef.setInput('label', 'Password');
    fixture.componentRef.setInput('required', true);
    fixture.detectChanges();

    const asterisk = fixture.nativeElement.querySelector('.text-error-600');
    expect(asterisk).toBeTruthy();
    expect(asterisk.textContent).toBe('*');
  });

  it('does not render a required asterisk when required is false', () => {
    fixture.componentRef.setInput('label', 'Password');
    fixture.componentRef.setInput('required', false);
    fixture.detectChanges();

    const asterisk = fixture.nativeElement.querySelector('.text-error-600');
    expect(asterisk).toBeNull();
  });

  it('applies caller-supplied className to elementClass and DOM', () => {
    fixture.componentRef.setInput('className', 'custom-label-class');
    fixture.detectChanges();

    const labelEl = fixture.nativeElement.querySelector('label');
    expect(component.elementClass).toContain('custom-label-class');
    expect(labelEl.classList.contains('custom-label-class')).toBe(true);
  });

  it('supports transcluded content projection', () => {
    const hostFixture = TestBed.createComponent(TestHostComponent);
    hostFixture.detectChanges();

    const span = hostFixture.nativeElement.querySelector('span');
    expect(span).toBeTruthy();
    expect(span.textContent).toBe('Projected Text');
  });

  describe('labelTheme contract', () => {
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

    it('renders the required mark slot when required is true', () => {
      fixture.componentRef.setInput('label', 'Password');
      fixture.componentRef.setInput('required', true);
      fixture.detectChanges();
      expectSlotRendered(labelTheme.requiredMark);
    });
  });

  it('DcfLabelComponent theme input overrides every theme slot one level deep', () => {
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
